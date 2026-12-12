'use server';

import { redirect } from 'next/navigation';
import type { FormState } from '@/lib/forms';
import {
  AccountError,
  clearAttempts,
  createUser,
  findUserForSignIn,
  findWholesaleByCode,
  isThrottled,
  mobileInUse,
  recordAttempt,
} from '@/server/core/accounts';
import { spendVerifyTime, verifyPassword } from '@/server/core/password';
import { normalizeCode, normalizeMobile, normalizePassword } from '@/server/core/text';
import { clientAddress, endSession, startSession } from '@/server/session';
import { FormReader, MESSAGES } from '@/server/validate';

const QUARTER_HOUR = 15 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** Signing in with a mobile number and password. Five wrong passwords for a number pause it for fifteen minutes. */
export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const typed = String(form.get('mobile') ?? '');
  const values = { mobile: typed };
  const mobile = normalizeMobile(typed);
  if (!mobile) return { values, fieldErrors: { mobile: MESSAGES.mobile } };

  const password = normalizePassword(form.get('password'));
  const byNumber = `sign-in:${mobile}`;
  const byAddress = `sign-in-from:${await clientAddress()}`;
  if (isThrottled(byNumber, 5, QUARTER_HOUR) || isThrottled(byAddress, 30, QUARTER_HOUR)) {
    return { values, error: 'تلاش‌های ناموفق زیاد بود. پانزده دقیقهٔ دیگر دوباره امتحان کنید.' };
  }

  const user = findUserForSignIn(mobile);
  const matches = user ? await verifyPassword(password, user.passwordHash) : (await spendVerifyTime(password), false);
  if (!user || !matches) {
    recordAttempt(byNumber, QUARTER_HOUR);
    recordAttempt(byAddress, QUARTER_HOUR);
    return { values, error: 'شمارهٔ همراه یا رمز عبور درست نیست.' };
  }
  if (!user.active) return { values, error: 'این حساب غیرفعال است. برای فعال شدن با پشتیبانی تماس بگیرید.' };

  clearAttempts(byNumber);
  await startSession(user.id, form.get('remember') === 'on');
  redirect('/panel/');
}

/** A sub-client registering with their wholesale client's referral code. */
export async function register(_: FormState, form: FormData): Promise<FormState> {
  const fields = new FormReader(form);
  const fullName = fields.fullName();
  const mobile = fields.mobile();
  const password = fields.newPassword();
  const code = normalizeCode(fields.raw('code'));

  const address = await clientAddress();
  const byAddress = `register-from:${address}`;
  const codeGuesses = `code-from:${address}`;
  if (isThrottled(byAddress, 10, HOUR) || isThrottled(codeGuesses, 30, HOUR)) {
    return fields.failed('تلاش‌های پیاپی از این دستگاه زیاد بود. یک ساعت دیگر دوباره امتحان کنید.');
  }

  const referrer = code ? findWholesaleByCode(code) : null;
  if (!code) fields.errors.code = MESSAGES.code;
  else if (!referrer) {
    fields.errors.code = MESSAGES.codeInvalid;
    recordAttempt(codeGuesses, HOUR);
  }
  if (mobile && mobileInUse(mobile)) fields.errors.mobile = 'این شمارهٔ همراه پیش‌تر ثبت شده است؛ از صفحهٔ ورود وارد شوید.';
  if (!fields.ok || !referrer) return fields.failed();

  recordAttempt(byAddress, HOUR);
  try {
    const user = await createUser({ role: 'subclient', fullName, mobile, password, referrerId: referrer.id });
    await startSession(user.id);
  } catch (error) {
    if (error instanceof AccountError && error.problem === 'mobile-taken') {
      fields.errors.mobile = MESSAGES.mobileTaken;
      return fields.failed();
    }
    throw error;
  }
  redirect('/panel/');
}

/**
 * The name behind a referral code, shown under the code while someone
 * registers so they can see they have the right one. Wrong codes count
 * toward the same limit as registering with them.
 */
export async function lookUpReferrer(code: string): Promise<string | null> {
  const normalized = normalizeCode(code);
  if (normalized.length !== 6) return null;
  const codeGuesses = `code-from:${await clientAddress()}`;
  if (isThrottled(codeGuesses, 30, HOUR)) return null;
  const referrer = findWholesaleByCode(normalized);
  if (!referrer) recordAttempt(codeGuesses, HOUR);
  return referrer ? (referrer.shopName ?? referrer.fullName) : null;
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect('/login/');
}
