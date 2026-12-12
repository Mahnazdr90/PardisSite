import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createSession, deleteSession, SESSION_SECONDS, sessionUser, type Role, type User } from '@/server/core/accounts';

/**
 * Who is signed in. A session is a random token in a cookie that page scripts
 * cannot read (httpOnly); the database keeps only its hash.
 */

const COOKIE = 'pardis_session';

/** The signed-in account for this request, or null. Looked up once per request. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? sessionUser(token) : null;
});

/**
 * The signed-in account. Anyone signed out is sent to sign in; anyone whose
 * level is not among `roles` is sent to their own panel.
 */
export async function requireUser(...roles: Role[]): Promise<User> {
  const user = await currentUser();
  if (!user) redirect('/login/');
  if (roles.length > 0 && !roles.includes(user.role)) redirect('/panel/');
  return user;
}

export async function currentToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

/** Whether the visitor reached the site over HTTPS (directly or through the host's proxy). */
async function overHttps(): Promise<boolean> {
  const request = await headers();
  const forwarded = request.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (forwarded) return forwarded === 'https';
  return request.get('origin')?.startsWith('https:') ?? false;
}

export async function startSession(userId: number, remember = true): Promise<void> {
  const token = createSession(userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    // Sent only over HTTPS wherever the site has it; on this computer (http://127.0.0.1) it has not.
    secure: await overHttps(),
    path: '/',
    ...(remember ? { maxAge: SESSION_SECONDS } : {}),
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) deleteSession(token);
  store.delete(COOKIE);
}

/** The visitor's network address, for slowing down repeated attempts from one place. */
export async function clientAddress(): Promise<string> {
  const request = await headers();
  return request.get('x-forwarded-for')?.split(',')[0]?.trim() || request.get('x-real-ip') || 'unknown';
}
