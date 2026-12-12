'use server';

import { cookies, headers } from 'next/headers';
import type { FormState } from '@/lib/forms';
import { isThrottled, recordAttempt } from '@/server/core/accounts';
import {
  completePasswordReset,
  discardPasswordResetCode,
  hasActivePasswordResetGrant,
  issuePasswordResetCode,
  verifyPasswordResetCode,
} from '@/server/core/password-reset';
import { spendVerifyTime } from '@/server/core/password';
import { normalizeMobile, toLatinDigits } from '@/server/core/text';
import { sendPasswordResetSms, smsGatewayIsConfigured } from '@/server/sms';
import { clientAddress } from '@/server/session';
import { FormReader, MESSAGES } from '@/server/validate';

const RESET_COOKIE = 'pardis_password_reset';
const HOUR = 60 * 60 * 1000;
const QUARTER_HOUR = 15 * 60 * 1000;
const NEUTRAL_NOTICE = 'اگر شمارهٔ واردشده در سامانه فعال باشد، کد بازیابی برای آن فرستاده می‌شود. اگر پیامک نرسید، کمی بعد دوباره تلاش کنید.';

async function secureCookie(): Promise<boolean> {
  const request = await headers();
  const forwarded = request.get('x-forwarded-proto')?.split(',')[0]?.trim();
  return forwarded ? forwarded === 'https' : request.get('origin')?.startsWith('https:') ?? false;
}

export async function passwordReset(_: FormState, form: FormData): Promise<FormState> {
  const phase = String(form.get('phase') ?? 'mobile');
  const intent = String(form.get('intent') ?? '');

  if (phase === 'mobile' || (phase === 'code' && intent === 'resend')) {
    const typed = String(form.get('mobile') ?? '').slice(0, 60);
    const mobile = normalizeMobile(typed);
    if (!mobile) return { phase: 'mobile', values: { mobile: typed }, fieldErrors: { mobile: MESSAGES.mobile } };

    const cookieStore = await cookies();
    cookieStore.delete(RESET_COOKIE);
    const smsReady = smsGatewayIsConfigured();
    const browserFallback = process.env.NODE_ENV === 'development' && !smsReady;
    if (!smsReady && !browserFallback) {
      return {
        phase: 'mobile',
        values: { mobile: typed },
        error: 'ارسال پیامک هنوز تنظیم نشده است. پس از اتصال سرویس پیامک دوباره تلاش کنید.',
      };
    }

    const address = await clientAddress();
    const phoneKey = `password-reset-send:${mobile}`;
    const addressKey = `password-reset-send-from:${address}`;
    const limited = isThrottled(phoneKey, 3, HOUR) || isThrottled(addressKey, 10, HOUR);
    recordAttempt(phoneKey, HOUR);
    recordAttempt(addressKey, HOUR);
    if (limited) {
      return { phase: 'code', values: { mobile }, error: 'درخواست‌های پیاپی زیاد است. کمی بعد دوباره تلاش کنید.' };
    }

    const issued = await issuePasswordResetCode(mobile);
    if (!issued) await spendVerifyTime(mobile);
    else if (browserFallback) {
      return {
        phase: 'code',
        values: { mobile },
        notice: 'کد بازیابی در اعلان مرورگر نمایش داده می‌شود.',
        recoveryCode: issued.code,
      };
    } else {
      try {
        await sendPasswordResetSms(mobile, issued.code);
      } catch {
        discardPasswordResetCode(issued.userId, issued.codeHash);
        return { phase: 'code', values: { mobile }, notice: NEUTRAL_NOTICE };
      }
    }
    return { phase: 'code', values: { mobile }, notice: NEUTRAL_NOTICE };
  }

  if (phase === 'code') {
    const typedMobile = String(form.get('mobile') ?? '').slice(0, 60);
    const mobile = normalizeMobile(typedMobile);
    if (!mobile) return { phase: 'mobile', values: { mobile: typedMobile }, fieldErrors: { mobile: MESSAGES.mobile } };

    const code = toLatinDigits(String(form.get('code') ?? '').slice(0, 12)).replace(/[\s-]/g, '');
    const address = await clientAddress();
    const phoneKey = `password-reset-code:${mobile}`;
    const addressKey = `password-reset-code-from:${address}`;
    const limited = isThrottled(phoneKey, 10, QUARTER_HOUR) || isThrottled(addressKey, 30, QUARTER_HOUR);
    recordAttempt(phoneKey, QUARTER_HOUR);
    recordAttempt(addressKey, QUARTER_HOUR);
    if (limited) {
      return { phase: 'code', values: { mobile }, fieldErrors: { code: 'تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.' } };
    }

    const grant = await verifyPasswordResetCode(mobile, code);
    if (!grant) return { phase: 'code', values: { mobile }, fieldErrors: { code: 'کد واردشده معتبر نیست یا مهلتش تمام شده است.' } };

    (await cookies()).set(RESET_COOKIE, grant, {
      httpOnly: true,
      sameSite: 'strict',
      secure: await secureCookie(),
      path: '/forgot-password/',
      maxAge: 10 * 60,
    });
    return { phase: 'password', values: { mobile }, notice: 'کد تأیید شد. رمز تازه را انتخاب کنید.' };
  }

  if (phase === 'password') {
    const fields = new FormReader(form);
    const mobile = fields.mobile();
    const password = fields.newPassword();
    if (!fields.ok) return { ...fields.failed(), phase: 'password' };

    const cookieStore = await cookies();
    const token = cookieStore.get(RESET_COOKIE)?.value;
    if (!token || !hasActivePasswordResetGrant(token)) {
      cookieStore.delete(RESET_COOKIE);
      return { phase: 'mobile', values: { mobile }, error: 'زمان تأیید تمام شده است. دوباره کد بازیابی بگیرید.' };
    }

    const changed = await completePasswordReset(token, password);
    cookieStore.delete(RESET_COOKIE);
    if (!changed) return { phase: 'mobile', values: { mobile }, error: 'کد بازیابی منقضی شده است. دوباره درخواست کد کنید.' };
    return { phase: 'done', notice: 'رمز عبور تازه ثبت شد. اکنون می‌توانید وارد شوید.' };
  }

  return { phase: 'mobile' };
}
