'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { FormState } from '@/lib/forms';
import {
  AccountError,
  createUser,
  getUser,
  regenerateCode,
  ROLES,
  setActive,
  setPassword,
  updateUser,
  type Role,
} from '@/server/core/accounts';
import { currentToken, requireUser } from '@/server/session';
import { FormReader, LIMITS, MESSAGES } from '@/server/validate';

/** Administrators' work on accounts. Every action checks again that an administrator sent it. */

function problemMessage(fields: FormReader, error: unknown): FormState {
  if (error instanceof AccountError) {
    if (error.problem === 'mobile-taken') fields.errors.mobile = MESSAGES.mobileTaken;
    else if (error.problem === 'referrer-invalid') fields.errors.referrerId = MESSAGES.referrer;
    else return fields.failed('این کاربر پیدا نشد.');
    return fields.failed();
  }
  throw error;
}

/** The details every level shares, plus each level's own, from the account form. */
function readDetails(fields: FormReader, role: Role) {
  const details = {
    fullName: fields.fullName(),
    mobile: fields.mobile(),
    city: fields.text('city', LIMITS.city),
    notes: fields.text('notes', LIMITS.notes),
    shopName: role === 'wholesale' ? fields.text('shopName', LIMITS.shop, MESSAGES.shopName) : undefined,
    address: role === 'wholesale' ? fields.text('address', LIMITS.address) : undefined,
    referrerId: role === 'subclient' ? fields.id('referrerId') : undefined,
  };
  fields.raw('referrerId');
  if (role === 'subclient' && !details.referrerId) fields.errors.referrerId = MESSAGES.referrer;
  return details;
}

export async function createAccount(_: FormState, form: FormData): Promise<FormState> {
  await requireUser('admin');
  const fields = new FormReader(form);
  const role = fields.raw('role') as Role;
  if (!ROLES.includes(role)) return fields.failed('سطح کاربر را انتخاب کنید.');
  const details = readDetails(fields, role);
  const password = fields.newPassword();
  if (!fields.ok) return fields.failed();

  let id: number;
  try {
    id = (await createUser({ role, password, ...details })).id;
  } catch (error) {
    return problemMessage(fields, error);
  }
  revalidatePath('/panel', 'layout');
  redirect(`/panel/users/${id}/?created=1`);
}

export async function updateAccount(_: FormState, form: FormData): Promise<FormState> {
  await requireUser('admin');
  const fields = new FormReader(form);
  const user = getUser(fields.id('id'));
  if (!user) return fields.failed('این کاربر پیدا نشد.');
  const details = readDetails(fields, user.role);
  if (!fields.ok) return fields.failed();
  try {
    updateUser(user.id, details);
  } catch (error) {
    return problemMessage(fields, error);
  }
  revalidatePath('/panel', 'layout');
  return { values: fields.values, notice: MESSAGES.saved };
}

/** Gives an account a new password and signs it out everywhere (except the administrator's own session). */
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireUser('admin');
  const fields = new FormReader(form);
  const user = getUser(fields.id('id'));
  if (!user) return fields.failed('این کاربر پیدا نشد.');
  const password = fields.newPassword();
  if (!fields.ok) return fields.failed();
  await setPassword(user.id, password, user.id === admin.id ? await currentToken() : undefined);
  return { notice: 'رمز عبور تازه ثبت شد. این کاربر باید با رمز تازه وارد شود.' };
}

/** Turns an account on or off. Administrators cannot turn off their own account. */
export async function toggleActive(form: FormData): Promise<void> {
  const admin = await requireUser('admin');
  const user = getUser(Number(form.get('id')));
  if (!user || user.id === admin.id) return;
  setActive(user.id, !user.active);
  revalidatePath('/panel', 'layout');
}

/** A wholesale client's new referral code. The old code stops working; their sub-clients stay theirs. */
export async function issueNewCode(form: FormData): Promise<void> {
  await requireUser('admin');
  const user = getUser(Number(form.get('id')));
  if (!user || user.role !== 'wholesale') return;
  regenerateCode(user.id);
  revalidatePath('/panel', 'layout');
}
