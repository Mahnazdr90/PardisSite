'use client';

import { useActionState, useState, type ReactNode } from 'react';
import { Field, FormMessage, inputClass, invalid, ROLE_LABELS, textareaClass } from '@/components/account/ui';
import { SubmitButton } from '@/components/account/SubmitButton';
import { cn } from '@/lib/cn';
import { EMPTY_FORM, type FormState } from '@/lib/forms';
import { changePassword, updateProfile } from '@/server/actions/profile';
import { createAccount, resetPassword, updateAccount } from '@/server/actions/users';
import type { Role, User } from '@/server/core/accounts';

/** A wholesale client as the sub-client form's list shows them. */
export interface ReferrerOption {
  id: number;
  label: string;
  active: boolean;
}

function text(state: FormState, name: string, fallback?: string | number | null): string {
  return state.values?.[name] ?? (fallback === null || fallback === undefined ? '' : String(fallback));
}

function DetailFields({ role, state, user, referrers }: { role: Role; state: FormState; user?: User; referrers: ReferrerOption[] }) {
  const errors = state.fieldErrors ?? {};
  return (
    <>
      {role === 'wholesale' && (
        <Field label="نام فروشگاه" name="shopName" error={errors.shopName}>
          <input id="shopName" name="shopName" required defaultValue={text(state, 'shopName', user?.shopName)} className={inputClass} {...invalid('shopName', errors.shopName)} />
        </Field>
      )}
      {role === 'subclient' && (
        <Field label="معرف (مشتری عمده)" name="referrerId" error={errors.referrerId}>
          <select
            id="referrerId"
            name="referrerId"
            required
            defaultValue={text(state, 'referrerId', user?.referrerId)}
            className={inputClass}
            {...invalid('referrerId', errors.referrerId)}
          >
            <option value="">انتخاب کنید</option>
            {referrers.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
                {option.active ? '' : ' (غیرفعال)'}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={role === 'wholesale' ? 'نام صاحب فروشگاه' : 'نام و نام خانوادگی'} name="fullName" error={errors.fullName}>
          <input id="fullName" name="fullName" required defaultValue={text(state, 'fullName', user?.fullName)} className={inputClass} {...invalid('fullName', errors.fullName)} />
        </Field>
        <Field label="شمارهٔ همراه" name="mobile" error={errors.mobile} hint="با این شماره وارد حساب می‌شود.">
          <input
            id="mobile"
            name="mobile"
            type="tel"
            inputMode="tel"
            dir="ltr"
            required
            defaultValue={text(state, 'mobile', user?.mobile)}
            className={inputClass}
            {...invalid('mobile', errors.mobile)}
          />
        </Field>
      </div>
      <Field label="شهر" name="city">
        <input id="city" name="city" defaultValue={text(state, 'city', user?.city)} className={inputClass} />
      </Field>
      {role === 'wholesale' && (
        <Field label="نشانی" name="address">
          <textarea id="address" name="address" rows={2} defaultValue={text(state, 'address', user?.address)} className={textareaClass} />
        </Field>
      )}
      <Field label="یادداشت" name="notes" hint="فقط مدیران این را می‌بینند.">
        <textarea id="notes" name="notes" rows={3} defaultValue={text(state, 'notes', user?.notes)} className={textareaClass} />
      </Field>
    </>
  );
}

function PasswordFields({ state, label = 'رمز عبور', hint }: { state: FormState; label?: string; hint?: ReactNode }) {
  const errors = state.fieldErrors ?? {};
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={label} name="password" error={errors.password} hint={hint ?? 'دست‌کم ۸ نویسه.'}>
        <input id="password" name="password" type="password" autoComplete="new-password" dir="ltr" required className={inputClass} {...invalid('password', errors.password)} />
      </Field>
      <Field label="تکرار رمز عبور" name="confirm" error={errors.confirm}>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" dir="ltr" required className={inputClass} {...invalid('confirm', errors.confirm)} />
      </Field>
    </div>
  );
}

const ROLE_CHOICES: Array<{ role: Role; description: string }> = [
  { role: 'wholesale', description: 'کد معرف می‌گیرد و زیرمجموعه‌های خود را می‌بیند.' },
  { role: 'subclient', description: 'به یکی از مشتریان عمده تعلق دارد.' },
  { role: 'admin', description: 'به همه چیز دسترسی کامل دارد.' },
];

/** An administrator adding an account at any level. */
export function CreateAccountForm({ initialRole, referrers }: { initialRole: Role; referrers: ReferrerOption[] }) {
  const [state, action] = useActionState(createAccount, EMPTY_FORM);
  const [role, setRole] = useState<Role>((state.values?.role as Role | undefined) ?? initialRole);

  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage error={state.error} />
      <fieldset>
        <legend className="mb-2 text-[0.9375rem] font-medium text-ink">سطح کاربر</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {ROLE_CHOICES.map((choice) => (
            <label
              key={choice.role}
              className={cn(
                'cursor-pointer rounded-xl border p-4 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-crimson',
                role === choice.role ? 'border-crimson bg-white' : 'border-line-strong hover:bg-white/70',
              )}
            >
              <input
                type="radio"
                name="role"
                value={choice.role}
                checked={role === choice.role}
                onChange={() => setRole(choice.role)}
                className="sr-only"
              />
              <span className="block font-semibold text-ink">{ROLE_LABELS[choice.role]}</span>
              <span className="mt-1 block text-[0.8125rem] leading-relaxed text-taupe">{choice.description}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <DetailFields role={role} state={state} referrers={referrers} />
      <PasswordFields state={state} label="رمز عبور اولیه" hint="آن را به خود کاربر بدهید؛ بعداً از پروفایلش عوضش می‌کند." />
      <SubmitButton pending="در حال ساختن حساب…">ساختن حساب</SubmitButton>
    </form>
  );
}

/** An administrator editing an account's details. The level stays as it was created. */
export function EditAccountForm({ user, referrers }: { user: User; referrers: ReferrerOption[] }) {
  const [state, action] = useActionState(updateAccount, EMPTY_FORM);
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="id" value={user.id} />
      <FormMessage error={state.error} notice={state.notice} />
      <DetailFields role={user.role} state={state} user={user} referrers={referrers} />
      <SubmitButton pending="در حال ذخیره…">ذخیرهٔ تغییرات</SubmitButton>
    </form>
  );
}

/** An administrator giving an account a new password. */
export function ResetPasswordForm({ userId }: { userId: number }) {
  const [state, action] = useActionState(resetPassword, EMPTY_FORM);
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="id" value={userId} />
      <FormMessage error={state.error} notice={state.notice} />
      <PasswordFields state={state} label="رمز عبور تازه" />
      <SubmitButton pending="در حال ثبت…">ثبت رمز تازه</SubmitButton>
    </form>
  );
}

/** Anyone editing their own details. */
export function ProfileForm({ user }: { user: User }) {
  const [state, action] = useActionState(updateProfile, EMPTY_FORM);
  const errors = state.fieldErrors ?? {};
  const wholesale = user.role === 'wholesale';
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} notice={state.notice} />
      {wholesale && (
        <Field label="نام فروشگاه" name="shopName" error={errors.shopName}>
          <input id="shopName" name="shopName" required defaultValue={text(state, 'shopName', user.shopName)} className={inputClass} {...invalid('shopName', errors.shopName)} />
        </Field>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={wholesale ? 'نام صاحب فروشگاه' : 'نام و نام خانوادگی'} name="fullName" error={errors.fullName}>
          <input id="fullName" name="fullName" autoComplete="name" required defaultValue={text(state, 'fullName', user.fullName)} className={inputClass} {...invalid('fullName', errors.fullName)} />
        </Field>
        <Field label="شمارهٔ همراه" name="mobile" hint="برای تغییر آن با مدیر سایت تماس بگیرید.">
          <input id="mobile" type="tel" dir="ltr" disabled value={user.mobile} className={inputClass} />
        </Field>
      </div>
      <Field label="شهر" name="city">
        <input id="city" name="city" autoComplete="address-level2" defaultValue={text(state, 'city', user.city)} className={inputClass} />
      </Field>
      {wholesale && (
        <Field label="نشانی" name="address">
          <textarea id="address" name="address" rows={2} defaultValue={text(state, 'address', user.address)} className={textareaClass} />
        </Field>
      )}
      <SubmitButton pending="در حال ذخیره…">ذخیرهٔ تغییرات</SubmitButton>
    </form>
  );
}

/** Anyone changing their own password, given the current one. */
export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, EMPTY_FORM);
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} notice={state.notice} />
      <Field label="رمز عبور فعلی" name="current" error={errors.current}>
        <input id="current" name="current" type="password" autoComplete="current-password" dir="ltr" required className={inputClass} {...invalid('current', errors.current)} />
      </Field>
      <PasswordFields state={state} label="رمز عبور تازه" />
      <SubmitButton pending="در حال تغییر…">تغییر رمز عبور</SubmitButton>
    </form>
  );
}
