'use server';

import { revalidatePath } from 'next/cache';
import type { FormState } from '@/lib/forms';
import { clearAttempts, findUserForSignIn, isThrottled, recordAttempt, setPassword, updateUser } from '@/server/core/accounts';
import { verifyPassword } from '@/server/core/password';
import { normalizePassword } from '@/server/core/text';
import { currentToken, requireUser } from '@/server/session';
import { FormReader, LIMITS, MESSAGES } from '@/server/validate';

/** Everyone's own account: their details and their password. The mobile number is changed by an administrator. */

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const fields = new FormReader(form);
  const fullName = fields.fullName();
  const city = fields.text('city', LIMITS.city);
  const wholesale = user.role === 'wholesale';
  const shopName = wholesale ? fields.text('shopName', LIMITS.shop, MESSAGES.shopName) : undefined;
  const address = wholesale ? fields.text('address', LIMITS.address) : undefined;
  if (!fields.ok) return fields.failed();
  updateUser(user.id, { fullName, city, shopName, address });
  revalidatePath('/panel', 'layout');
  return { values: fields.values, notice: MESSAGES.saved };
}

const QUARTER_HOUR = 15 * 60 * 1000;

/** A new password, given the current one. Other devices are signed out; this one stays in. */
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const fields = new FormReader(form);
  const attempts = `password:${user.id}`;
  if (isThrottled(attempts, 5, QUARTER_HOUR)) return fields.failed('تلاش‌های ناموفق زیاد بود. پانزده دقیقهٔ دیگر دوباره امتحان کنید.');

  const stored = findUserForSignIn(user.mobile);
  if (!stored || !(await verifyPassword(normalizePassword(form.get('current')), stored.passwordHash))) {
    recordAttempt(attempts, QUARTER_HOUR);
    fields.errors.current = 'رمز عبور فعلی درست نیست.';
    return fields.failed();
  }
  const password = fields.newPassword();
  if (!fields.ok) return fields.failed();

  clearAttempts(attempts);
  await setPassword(user.id, password, await currentToken());
  return { notice: 'رمز عبور تغییر کرد. دستگاه‌های دیگر از حساب خارج شدند.' };
}
