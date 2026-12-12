'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState, type FormEvent } from 'react';
import type { FormState } from '@/lib/forms';
import { EMPTY_FORM } from '@/lib/forms';
import { Field, FormMessage, inputClass, invalid, secondaryButton } from '@/components/account/ui';
import { SubmitButton } from '@/components/account/SubmitButton';
import { passwordReset } from '@/server/actions/password-reset';

export function PasswordResetForm({ initialPhase = 'mobile' }: { initialPhase?: FormState['phase'] }) {
  const [state, action] = useActionState(passwordReset, EMPTY_FORM);
  const permissionRequest = useRef<Promise<NotificationPermission> | null>(null);
  const [inlineCode, setInlineCode] = useState<string | null>(null);
  const phase = state.phase ?? initialPhase ?? 'mobile';
  const values = state.values ?? {};
  const errors = state.fieldErrors ?? {};
  const mobile = values.mobile ?? '';

  function prepareBrowserNotification(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const requestingCode = phase === 'mobile' || (phase === 'code' && submitter instanceof HTMLButtonElement && submitter.value === 'resend');
    if (!requestingCode) return;
    setInlineCode(null);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        // Ask during the user's submit gesture so browsers can show the permission prompt.
        permissionRequest.current = Notification.requestPermission();
      } catch {
        permissionRequest.current = null;
      }
    }
  }

  useEffect(() => {
    const code = state.recoveryCode;
    if (!code) return;
    let cancelled = false;
    void (async () => {
      try {
        if ('Notification' in window) {
          const permission = permissionRequest.current
            ? await permissionRequest.current
            : Notification.permission;
          permissionRequest.current = null;
          if (!cancelled && permission === 'granted') {
            new Notification('کد بازیابی رمز عبور', {
              body: `کد شما: ${code}`,
              tag: 'pardis-password-reset',
            });
            return;
          }
        }
      } catch {
        permissionRequest.current = null;
      }
      if (!cancelled) setInlineCode(code);
    })();
    return () => {
      cancelled = true;
    };
  }, [state.recoveryCode]);

  return (
    <form action={action} onSubmit={prepareBrowserNotification} className="space-y-5" noValidate>
      <input type="hidden" name="phase" value={phase} />
      <FormMessage error={state.error} notice={state.notice} />
      {inlineCode && phase === 'code' && (
        <p className="rounded-xl border border-line bg-white px-4 py-3 text-center text-[0.9375rem] text-ink" role="status">
          کد بازیابی موقت: <strong dir="ltr" className="mx-1 font-semibold tracking-[0.2em]">{inlineCode}</strong>
        </p>
      )}

      {phase === 'mobile' && (
        <Field label="شمارهٔ همراه" name="mobile" error={errors.mobile} hint="کد بازیابی به همین شماره پیامک می‌شود.">
          <input
            id="mobile"
            name="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="09123456789"
            required
            defaultValue={mobile}
            className={inputClass}
            {...invalid('mobile', errors.mobile)}
          />
        </Field>
      )}

      {phase === 'code' && (
        <>
          <input type="hidden" name="mobile" value={mobile} />
          <Field label="کد بازیابی" name="code" error={errors.code} hint="کد شش‌رقمی تا پنج دقیقه اعتبار دارد.">
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              maxLength={12}
              required
              className={`${inputClass} text-center tracking-[0.35em] tabular-nums`}
              {...invalid('code', errors.code)}
            />
          </Field>
          <button type="submit" name="intent" value="resend" className={`${secondaryButton} w-full`}>
            ارسال دوبارهٔ کد
          </button>
        </>
      )}

      {phase === 'password' && (
        <>
          <input type="hidden" name="mobile" value={mobile} />
          <Field label="رمز عبور تازه" name="password" error={errors.password} hint="دست‌کم ۸ نویسه.">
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
          <Field label="تکرار رمز عبور تازه" name="confirm" error={errors.confirm}>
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
        </>
      )}

      {phase === 'done' ? (
        <Link href="/login/" className={`${secondaryButton} w-full`}>
          رفتن به صفحهٔ ورود
        </Link>
      ) : (
        <SubmitButton
          pending={phase === 'mobile' ? 'در حال ارسال کد…' : phase === 'code' ? 'در حال بررسی کد…' : 'در حال ثبت رمز…'}
          className="w-full"
        >
          {phase === 'mobile' ? 'دریافت کد بازیابی' : phase === 'code' ? 'تأیید کد' : 'ثبت رمز تازه'}
        </SubmitButton>
      )}

      {phase !== 'done' && (
        <p className="text-center text-[0.9375rem] text-taupe">
          <Link href="/login/" className="font-medium text-crimson underline-offset-4 hover:underline">
            بازگشت به صفحهٔ ورود
          </Link>
        </p>
      )}
    </form>
  );
}
