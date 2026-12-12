'use client';

import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { Field, FormMessage, inputClass, invalid } from '@/components/account/ui';
import { SubmitButton } from '@/components/account/SubmitButton';
import { EMPTY_FORM } from '@/lib/forms';
import { lookUpReferrer, register, signIn } from '@/server/actions/auth';

export function SignInForm() {
  const [state, action] = useActionState(signIn, EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} />
      <Field label="شمارهٔ همراه" name="mobile" error={errors.mobile}>
        <input
          id="mobile"
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="09123456789"
          required
          defaultValue={state.values?.mobile}
          className={inputClass}
          {...invalid('mobile', errors.mobile)}
        />
      </Field>
      <Field label="رمز عبور" name="password">
        <input
          id="password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          dir="ltr"
          required
          className={inputClass}
        />
        <label htmlFor="show-password" className="mt-3 inline-flex cursor-pointer items-center gap-2 text-[0.875rem] text-taupe">
          <input
            id="show-password"
            type="checkbox"
            checked={showPassword}
            onChange={(event) => setShowPassword(event.target.checked)}
            className="size-4 cursor-pointer accent-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
          />
          نمایش رمز عبور
        </label>
        {state.error === 'شمارهٔ همراه یا رمز عبور درست نیست.' && (
          <Link href="/forgot-password/" className="mt-3 block text-[0.875rem] font-medium text-crimson underline-offset-4 hover:underline">
            رمز عبور خود را فراموش کرده‌اید؟
          </Link>
        )}
      </Field>
      <label htmlFor="remember" className="inline-flex cursor-pointer items-center gap-2 text-[0.9375rem] text-ink">
        <input
          id="remember"
          name="remember"
          type="checkbox"
          className="size-4 cursor-pointer accent-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
        />
        مرا به خاطر بسپار
      </label>
      <SubmitButton pending="در حال ورود…" className="w-full">
        ورود
      </SubmitButton>
      <p className="text-center text-[0.9375rem] text-taupe">
        حساب ندارید؟{' '}
        <Link href="/register/" className="font-medium text-crimson underline-offset-4 hover:underline">
          با کد معرف ثبت‌نام کنید
        </Link>
      </p>
    </form>
  );
}

/** While a full code is typed, the name of its wholesale client appears under it. */
function useReferrerName(code: string): string | null | undefined {
  const [found, setFound] = useState<{ code: string; name: string | null }>();
  const normalized = code.replace(/[\s-]/g, '').toUpperCase();
  useEffect(() => {
    if (normalized.length !== 6) return;
    let current = true;
    const timer = setTimeout(() => {
      void lookUpReferrer(normalized).then((name) => {
        if (current) setFound({ code: normalized, name });
      });
    }, 350);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [normalized]);
  // undefined: nothing to say yet; null: no such code.
  return found?.code === normalized ? found.name : undefined;
}

export function RegisterForm({ initialCode }: { initialCode?: string }) {
  const [state, action] = useActionState(register, EMPTY_FORM);
  const errors = state.fieldErrors ?? {};
  const [code, setCode] = useState(state.values?.code ?? initialCode ?? '');
  const referrer = useReferrerName(code);

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} />
      <Field
        label="کد معرف"
        name="code"
        error={errors.code}
        hint={
          referrer ? (
            <span className="text-ink">
              معرف شما: <strong className="font-semibold">{referrer}</strong>
            </span>
          ) : referrer === null ? (
            <span className="text-rust">این کد پیدا نشد؛ دوباره نگاه کنید.</span>
          ) : (
            'کد شش‌حرفی‌ای که مشتری عمدهٔ معرف به شما داده است.'
          )
        }
      >
        <input
          id="code"
          name="code"
          dir="ltr"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={12}
          required
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className={`${inputClass} font-semibold tracking-[0.2em] uppercase`}
          {...invalid('code', errors.code)}
        />
      </Field>
      <Field label="نام و نام خانوادگی" name="fullName" error={errors.fullName}>
        <input
          id="fullName"
          name="fullName"
          autoComplete="name"
          required
          defaultValue={state.values?.fullName}
          className={inputClass}
          {...invalid('fullName', errors.fullName)}
        />
      </Field>
      <Field label="شمارهٔ همراه" name="mobile" error={errors.mobile} hint="با این شماره وارد حساب خود می‌شوید.">
        <input
          id="mobile"
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="09123456789"
          required
          defaultValue={state.values?.mobile}
          className={inputClass}
          {...invalid('mobile', errors.mobile)}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="رمز عبور" name="password" error={errors.password} hint="دست‌کم ۸ نویسه.">
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            dir="ltr"
            required
            className={inputClass}
            {...invalid('password', errors.password)}
          />
        </Field>
        <Field label="تکرار رمز عبور" name="confirm" error={errors.confirm}>
          <input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            dir="ltr"
            required
            className={inputClass}
            {...invalid('confirm', errors.confirm)}
          />
        </Field>
      </div>
      <SubmitButton pending="در حال ثبت‌نام…" className="w-full">
        ثبت‌نام
      </SubmitButton>
      <p className="text-center text-[0.9375rem] text-taupe">
        پیش‌تر ثبت‌نام کرده‌اید؟{' '}
        <Link href="/login/" className="font-medium text-crimson underline-offset-4 hover:underline">
          وارد شوید
        </Link>
      </p>
    </form>
  );
}
