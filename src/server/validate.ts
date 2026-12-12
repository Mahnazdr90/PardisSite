import 'server-only';
import { cleanText, normalizeMobile, normalizePassword } from '@/server/core/text';

/**
 * Reading and checking what a form sent. Each check returns the cleaned value
 * and records a message, in Persian, beside the field when it fails.
 */

export const MESSAGES = {
  fullName: 'نام و نام خانوادگی را بنویسید.',
  mobile: 'شمارهٔ همراه را به شکل ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.',
  mobileTaken: 'این شمارهٔ همراه پیش‌تر ثبت شده است.',
  password: 'رمز عبور دست‌کم ۸ نویسه باشد.',
  confirm: 'تکرار رمز عبور با خودش یکی نیست.',
  shopName: 'نام فروشگاه را بنویسید.',
  referrer: 'مشتری عمده‌ای را که این زیرمجموعه به او تعلق دارد انتخاب کنید.',
  code: 'کد معرف را بنویسید.',
  codeInvalid: 'این کد معرف معتبر نیست. آن را از معرف خود بپرسید.',
  saved: 'تغییرات ذخیره شد.',
} as const;

export const LIMITS = { name: 80, shop: 80, city: 60, address: 300, notes: 1000, password: 128 } as const;

export class FormReader {
  readonly errors: Record<string, string> = {};
  readonly values: Record<string, string> = {};

  constructor(private readonly form: FormData) {}

  /** The field as typed, kept to put back into the form. */
  raw(name: string): string {
    const value = String(this.form.get(name) ?? '');
    this.values[name] = value;
    return value;
  }

  text(name: string, max: number, required?: string): string {
    const value = cleanText(this.raw(name), max);
    if (required && !value) this.errors[name] = required;
    return value;
  }

  fullName(name = 'fullName'): string {
    const value = this.text(name, LIMITS.name);
    if (value.length < 2) this.errors[name] = MESSAGES.fullName;
    return value;
  }

  mobile(name = 'mobile'): string {
    const value = normalizeMobile(this.raw(name));
    if (!value) this.errors[name] = MESSAGES.mobile;
    return value ?? '';
  }

  /** A new password and its repetition. Never kept to be sent back. */
  newPassword(name = 'password', confirmName = 'confirm'): string {
    const value = normalizePassword(this.form.get(name));
    if (value.length < 8 || value.length > LIMITS.password) this.errors[name] = MESSAGES.password;
    else if (normalizePassword(this.form.get(confirmName)) !== value) this.errors[confirmName] = MESSAGES.confirm;
    return value;
  }

  id(name: string): number {
    const value = Number(this.form.get(name));
    return Number.isInteger(value) && value > 0 ? value : 0;
  }

  get ok(): boolean {
    return Object.keys(this.errors).length === 0;
  }

  /** The answer for a form that did not pass its checks. */
  failed(error?: string) {
    return { values: this.values, fieldErrors: this.errors, ...(error ? { error } : {}) };
  }
}
