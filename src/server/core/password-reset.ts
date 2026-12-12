import { createHash, randomBytes, randomInt } from 'node:crypto';
import { database, transaction } from './database.ts';
import { hashPassword, spendVerifyTime, verifyPassword } from './password.ts';

const CODE_LIFETIME_MS = 5 * 60 * 1000;
const GRANT_LIFETIME_MS = 10 * 60 * 1000;

const expiresAfter = (milliseconds: number) => new Date(Date.now() + milliseconds).toISOString();
const tokenHash = (token: string) => createHash('sha256').update(token).digest('base64url');

/** Create and persist a short-lived code for an active account, if the mobile belongs to one. */
export async function issuePasswordResetCode(mobile: string): Promise<{ userId: number; code: string; codeHash: string } | null> {
  const db = database();
  const user = db.prepare('SELECT id FROM users WHERE mobile = ? AND active = 1').get(mobile) as { id: number } | undefined;
  db.prepare('DELETE FROM password_reset_codes WHERE expires_at <= ?').run(new Date().toISOString());
  db.prepare('DELETE FROM password_reset_grants WHERE expires_at <= ?').run(new Date().toISOString());
  if (!user) return null;

  const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
  const codeHash = await hashPassword(code);
  transaction(db, () => {
    db.prepare('DELETE FROM password_reset_grants WHERE user_id = ?').run(user.id);
    db.prepare(
      `INSERT INTO password_reset_codes (user_id, code_hash, expires_at, attempts)
       VALUES (?, ?, ?, 0)
       ON CONFLICT (user_id) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, created_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
    ).run(user.id, codeHash, expiresAfter(CODE_LIFETIME_MS));
  });
  return { userId: user.id, code, codeHash };
}

/** Remove a code only if it is still the one whose delivery failed. */
export function discardPasswordResetCode(userId: number, codeHash: string): void {
  database().prepare('DELETE FROM password_reset_codes WHERE user_id = ? AND code_hash = ?').run(userId, codeHash);
}

/** Verify a one-time code, consume it, and return a short-lived password-change token. */
export async function verifyPasswordResetCode(mobile: string, code: string): Promise<string | null> {
  const db = database();
  const user = db.prepare('SELECT id FROM users WHERE mobile = ? AND active = 1').get(mobile) as { id: number } | undefined;
  if (!user) {
    await spendVerifyTime(code);
    return null;
  }

  const now = new Date().toISOString();
  const claimed = db
    .prepare('UPDATE password_reset_codes SET attempts = attempts + 1 WHERE user_id = ? AND expires_at > ? AND attempts < 5')
    .run(user.id, now);
  if (claimed.changes !== 1) {
    await spendVerifyTime(code);
    return null;
  }

  const saved = db.prepare('SELECT code_hash, expires_at FROM password_reset_codes WHERE user_id = ?').get(user.id) as
    | { code_hash: string; expires_at: string }
    | undefined;
  if (!saved || saved.expires_at <= now || !(await verifyPassword(code, saved.code_hash))) return null;

  const token = randomBytes(32).toString('base64url');
  const digest = tokenHash(token);
  const consumed = transaction(db, () => {
    const current = db
      .prepare('SELECT code_hash, expires_at FROM password_reset_codes WHERE user_id = ?')
      .get(user.id) as { code_hash: string; expires_at: string } | undefined;
    if (!current || current.code_hash !== saved.code_hash || current.expires_at <= new Date().toISOString()) return false;
    db.prepare('DELETE FROM password_reset_codes WHERE user_id = ?').run(user.id);
    db.prepare('DELETE FROM password_reset_grants WHERE user_id = ?').run(user.id);
    db.prepare('INSERT INTO password_reset_grants (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
      digest,
      user.id,
      expiresAfter(GRANT_LIFETIME_MS),
    );
    return true;
  });
  return consumed ? token : null;
}

/** True only while the browser's reset token maps to an unexpired grant. */
export function hasActivePasswordResetGrant(token: string): boolean {
  if (!token || token.length > 128) return false;
  return (
    database()
      .prepare('SELECT 1 FROM password_reset_grants WHERE token_hash = ? AND expires_at > ?')
      .get(tokenHash(token), new Date().toISOString()) !== undefined
  );
}

/** Set the new password once, then remove the grant and all existing sign-in sessions. */
export async function completePasswordReset(token: string, password: string): Promise<boolean> {
  if (!token || token.length > 128) return false;
  const db = database();
  const digest = tokenHash(token);
  const available = db
    .prepare(
      `SELECT g.user_id FROM password_reset_grants g JOIN users u ON u.id = g.user_id
       WHERE g.token_hash = ? AND g.expires_at > ? AND u.active = 1`,
    )
    .get(digest, new Date().toISOString()) as { user_id: number } | undefined;
  if (!available) return false;

  const passwordHash = await hashPassword(password);
  return transaction(db, () => {
    const grant = db
      .prepare(
        `SELECT g.user_id FROM password_reset_grants g JOIN users u ON u.id = g.user_id
         WHERE g.token_hash = ? AND g.expires_at > ? AND u.active = 1`,
      )
      .get(digest, new Date().toISOString()) as { user_id: number } | undefined;
    if (!grant) return false;

    const updated = db
      .prepare("UPDATE users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND active = 1")
      .run(passwordHash, grant.user_id);
    if (updated.changes !== 1) return false;
    db.prepare('DELETE FROM password_reset_grants WHERE user_id = ?').run(grant.user_id);
    db.prepare('DELETE FROM password_reset_codes WHERE user_id = ?').run(grant.user_id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(grant.user_id);
    return true;
  });
}
