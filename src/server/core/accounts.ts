import { createHash, randomBytes } from 'node:crypto';
import type { SQLInputValue } from 'node:sqlite';
import { database, isUniqueViolation, transaction } from './database.ts';
import { hashPassword } from './password.ts';
import { cleanText, normalizeCode, toLatinDigits } from './text.ts';

/**
 * Accounts at three levels, their sign-in sessions, and the counters that slow
 * down repeated attempts.
 *
 * - Administrators can do everything.
 * - Wholesale clients are added by an administrator and each holds a referral code.
 * - Sub-clients register with a wholesale client's code and belong to that client.
 */

export type Role = 'admin' | 'wholesale' | 'subclient';
export const ROLES: readonly Role[] = ['admin', 'wholesale', 'subclient'];

export interface User {
  id: number;
  role: Role;
  fullName: string;
  /** 09xxxxxxxxx; also what the person signs in with. */
  mobile: string;
  shopName: string | null;
  city: string | null;
  address: string | null;
  notes: string | null;
  /** Wholesale clients only. */
  referralCode: string | null;
  /** Sub-clients only: the wholesale client they belong to. */
  referrerId: number | null;
  /** Sub-clients only: that wholesale client's shop name, or their own name if they have none. */
  referrerName: string | null;
  active: boolean;
  /** ISO 8601, UTC. */
  createdAt: string;
}

/** Why a change to an account was refused. The forms turn each into a message beside the right field. */
export type AccountProblem = 'mobile-taken' | 'referrer-invalid' | 'not-found';

export class AccountError extends Error {
  // A plain field rather than a constructor parameter property: the administrator script runs this file
  // in Node.js directly, which strips types but does not rewrite TypeScript-only syntax.
  readonly problem: AccountProblem;

  constructor(problem: AccountProblem) {
    super(problem);
    this.problem = problem;
  }
}

interface UserRow {
  id: number;
  role: Role;
  full_name: string;
  mobile: string;
  shop_name: string | null;
  city: string | null;
  address: string | null;
  notes: string | null;
  referral_code: string | null;
  referrer_id: number | null;
  referrer_name: string | null;
  active: number;
  created_at: string;
  password_hash?: string;
}

const FIELDS = `u.id, u.role, u.full_name, u.mobile, u.shop_name, u.city, u.address, u.notes, u.referral_code,
  u.referrer_id, COALESCE(r.shop_name, r.full_name) AS referrer_name, u.active, u.created_at`;
const FROM = 'FROM users u LEFT JOIN users r ON r.id = u.referrer_id';
const SELECT = `SELECT ${FIELDS} ${FROM}`;

function toUser(row: UserRow): User {
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    mobile: row.mobile,
    shopName: row.shop_name,
    city: row.city,
    address: row.address,
    notes: row.notes,
    referralCode: row.referral_code,
    referrerId: row.referrer_id,
    referrerName: row.referrer_name,
    active: row.active === 1,
    createdAt: row.created_at,
  };
}

/** One row, typed. node:sqlite types rows loosely; these queries name their columns above. */
function one(sql: string, ...values: SQLInputValue[]): UserRow | undefined {
  return database().prepare(sql).get(...values) as unknown as UserRow | undefined;
}

export function getUser(id: number): User | null {
  const row = one(`${SELECT} WHERE u.id = ?`, id);
  return row ? toUser(row) : null;
}

/** For signing in: the account with this number, and its password hash. */
export function findUserForSignIn(mobile: string): (User & { passwordHash: string }) | null {
  const row = one(`SELECT ${FIELDS}, u.password_hash ${FROM} WHERE u.mobile = ?`, mobile);
  return row ? { ...toUser(row), passwordHash: row.password_hash ?? '' } : null;
}

export function mobileInUse(mobile: string, exceptId?: number): boolean {
  return database().prepare('SELECT 1 FROM users WHERE mobile = ? AND id IS NOT ?').get(mobile, exceptId ?? null) !== undefined;
}

/** The active wholesale client holding this code, if any. */
export function findWholesaleByCode(code: string): User | null {
  const normalized = normalizeCode(code);
  if (!normalized) return null;
  const row = one(`${SELECT} WHERE u.referral_code = ? AND u.role = 'wholesale' AND u.active = 1`, normalized);
  return row ? toUser(row) : null;
}

/** Every wholesale client, by shop name, for choosing a sub-client's referrer. */
export function listWholesale(): User[] {
  const rows = database()
    .prepare(`${SELECT} WHERE u.role = 'wholesale' ORDER BY COALESCE(u.shop_name, u.full_name)`)
    .all() as unknown as UserRow[];
  return rows.map(toUser);
}

export function countUsers(): Record<Role, number> {
  const counts: Record<Role, number> = { admin: 0, wholesale: 0, subclient: 0 };
  const rows = database().prepare('SELECT role, COUNT(*) AS total FROM users GROUP BY role').all() as unknown as Array<{
    role: Role;
    total: number;
  }>;
  for (const row of rows) counts[row.role] = row.total;
  return counts;
}

export interface UserQuery {
  role?: Role;
  /** Only the sub-clients of this wholesale client. */
  referrerId?: number;
  /** Matched against names, shop names, mobile numbers and referral codes. */
  search?: string;
  limit: number;
  offset: number;
}

const escapeLike = (text: string) => text.replace(/[\\%_]/g, (character) => `\\${character}`);

export function listUsers(query: UserQuery): { users: User[]; total: number } {
  const where: string[] = [];
  const values: SQLInputValue[] = [];
  if (query.role) {
    where.push('u.role = ?');
    values.push(query.role);
  }
  if (query.referrerId) {
    where.push('u.referrer_id = ?');
    values.push(query.referrerId);
  }
  const search = cleanText(query.search, 80);
  if (search) {
    const text = `%${escapeLike(search)}%`;
    const digits = `%${escapeLike(toLatinDigits(search).replace(/\s/g, ''))}%`;
    const matches = [
      "u.full_name LIKE ? ESCAPE '\\'",
      "u.shop_name LIKE ? ESCAPE '\\'",
      "u.mobile LIKE ? ESCAPE '\\'",
    ];
    values.push(text, text, digits);

    const code = normalizeCode(search);
    if (code && [...code].every((character) => CODE_ALPHABET.includes(character))) {
      matches.push("u.referral_code LIKE ? ESCAPE '\\'");
      values.push(`%${code}%`);
    }
    where.push(`(${matches.join(' OR ')})`);
  }
  const filter = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const db = database();
  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM users u ${filter}`).get(...values) as { total: number };
  const rows = db
    .prepare(`${SELECT} ${filter} ORDER BY u.created_at DESC, u.id DESC LIMIT ? OFFSET ?`)
    .all(...values, query.limit, query.offset) as unknown as UserRow[];
  return { users: rows.map(toUser), total };
}

// Referral codes: six characters from an alphabet without look-alikes (no I, O, 0 or 1).
// 32 letters, so each random byte maps evenly onto one.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function freshCode(): string {
  const db = database();
  for (;;) {
    const code = Array.from(randomBytes(6), (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('');
    if (!db.prepare('SELECT 1 FROM users WHERE referral_code = ?').get(code)) return code;
  }
}

export interface NewUser {
  role: Role;
  fullName: string;
  mobile: string;
  password: string;
  shopName?: string | null;
  city?: string | null;
  address?: string | null;
  notes?: string | null;
  /** Required for sub-clients: an active or inactive wholesale client. */
  referrerId?: number | null;
}

function checkReferrer(role: Role, referrerId: number | null | undefined): number | null {
  if (role !== 'subclient') return null;
  const referrer = referrerId ? getUser(referrerId) : null;
  if (!referrer || referrer.role !== 'wholesale') throw new AccountError('referrer-invalid');
  return referrer.id;
}

export async function createUser(input: NewUser): Promise<User> {
  const passwordHash = await hashPassword(input.password);
  const db = database();
  const id = transaction(db, () => {
    const referrerId = checkReferrer(input.role, input.referrerId);
    if (mobileInUse(input.mobile)) throw new AccountError('mobile-taken');
    try {
      const result = db
        .prepare(
          `INSERT INTO users (role, full_name, mobile, password_hash, shop_name, city, address, notes, referral_code, referrer_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          input.role,
          input.fullName,
          input.mobile,
          passwordHash,
          input.shopName || null,
          input.city || null,
          input.address || null,
          input.notes || null,
          input.role === 'wholesale' ? freshCode() : null,
          referrerId,
        );
      return Number(result.lastInsertRowid);
    } catch (error) {
      if (isUniqueViolation(error)) throw new AccountError('mobile-taken');
      throw error;
    }
  });
  return getUser(id)!;
}

export interface UserChanges {
  fullName?: string;
  mobile?: string;
  shopName?: string | null;
  city?: string | null;
  address?: string | null;
  notes?: string | null;
  /** Sub-clients only: move them to another wholesale client. */
  referrerId?: number;
}

const COLUMNS: Record<keyof UserChanges, string> = {
  fullName: 'full_name',
  mobile: 'mobile',
  shopName: 'shop_name',
  city: 'city',
  address: 'address',
  notes: 'notes',
  referrerId: 'referrer_id',
};

export function updateUser(id: number, changes: UserChanges): User {
  const db = database();
  transaction(db, () => {
    const user = getUser(id);
    if (!user) throw new AccountError('not-found');
    if (changes.mobile !== undefined && mobileInUse(changes.mobile, id)) throw new AccountError('mobile-taken');
    // Only sub-clients have a referrer to move.
    const pending: UserChanges = { ...changes, referrerId: user.role === 'subclient' ? changes.referrerId : undefined };
    if (pending.referrerId !== undefined) checkReferrer('subclient', pending.referrerId);
    const entries = Object.entries(pending).filter(([, value]) => value !== undefined) as Array<[keyof UserChanges, SQLInputValue]>;
    if (entries.length === 0) return;
    const assignments = entries.map(([field]) => `${COLUMNS[field]} = ?`).join(', ');
    try {
      db.prepare(`UPDATE users SET ${assignments}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`).run(
        ...entries.map(([, value]) => (value === '' ? null : value)),
        id,
      );
    } catch (error) {
      if (isUniqueViolation(error)) throw new AccountError('mobile-taken');
      throw error;
    }
  });
  return getUser(id)!;
}

/** Sets a new password and signs the account out everywhere, except the session given, if any. */
export async function setPassword(id: number, password: string, keepToken?: string): Promise<void> {
  const passwordHash = await hashPassword(password);
  database()
    .prepare(`UPDATE users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`)
    .run(passwordHash, id);
  deleteSessions(id, keepToken);
}

/** Turns an account on or off. An account turned off is signed out everywhere and cannot sign in. */
export function setActive(id: number, active: boolean): void {
  database()
    .prepare(`UPDATE users SET active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`)
    .run(active ? 1 : 0, id);
  if (!active) deleteSessions(id);
}

/** Gives a wholesale client a new referral code; the old one stops working. Existing sub-clients stay theirs. */
export function regenerateCode(id: number): string {
  const db = database();
  return transaction(db, () => {
    const user = getUser(id);
    if (!user || user.role !== 'wholesale') throw new AccountError('not-found');
    const code = freshCode();
    db.prepare(`UPDATE users SET referral_code = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`).run(code, id);
    return code;
  });
}

// Sessions. The browser keeps a random token; the database keeps only its hash,
// so a copy of the database cannot be used to sign in as anyone.

const SESSION_DAYS = 30;
export const SESSION_SECONDS = SESSION_DAYS * 24 * 60 * 60;

const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url');

export function createSession(userId: number): string {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  const db = database();
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(new Date().toISOString());
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(hashToken(token), userId, expires);
  return token;
}

/** The active account a session token belongs to, while the session lasts. */
export function sessionUser(token: string): User | null {
  const row = one(
    `${SELECT} JOIN sessions s ON s.user_id = u.id WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1`,
    hashToken(token),
    new Date().toISOString(),
  );
  return row ? toUser(row) : null;
}

export function deleteSession(token: string): void {
  database().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export function deleteSessions(userId: number, exceptToken?: string): void {
  database()
    .prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash IS NOT ?')
    .run(userId, exceptToken ? hashToken(exceptToken) : null);
}

// Throttling: how many attempts a key (a mobile number, an address) has made in the current window.

function attempts(key: string, windowMs: number, now: number): number {
  const row = database().prepare('SELECT hits, window_start FROM throttle WHERE key = ?').get(key) as
    | { hits: number; window_start: number }
    | undefined;
  return row && now - row.window_start < windowMs ? row.hits : 0;
}

export function isThrottled(key: string, limit: number, windowMs: number): boolean {
  return attempts(key, windowMs, Date.now()) >= limit;
}

export function recordAttempt(key: string, windowMs: number): void {
  const now = Date.now();
  const db = database();
  transaction(db, () => {
    const hits = attempts(key, windowMs, now);
    if (hits === 0) {
      db.prepare('INSERT INTO throttle (key, hits, window_start) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET hits = 1, window_start = excluded.window_start').run(key, now);
    } else {
      db.prepare('UPDATE throttle SET hits = hits + 1 WHERE key = ?').run(key);
    }
  });
}

export function clearAttempts(key: string): void {
  database().prepare('DELETE FROM throttle WHERE key = ?').run(key);
}
