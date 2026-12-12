import type { ReactNode } from 'react';
import type { Role } from '@/server/core/accounts';
import { cn } from '@/lib/cn';
import { persianDigits } from '@/lib/locale';

/**
 * The account pages' building blocks: cards, labelled fields, badges and
 * buttons, in the storefront's colours and type.
 */

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'مدیر',
  wholesale: 'مشتری عمده',
  subclient: 'زیرمجموعه',
};

export const inputClass =
  'h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-[1rem] text-ink outline-none transition-colors duration-200 placeholder:text-taupe/60 focus:border-crimson focus-visible:outline-2 focus-visible:outline-offset-0 aria-invalid:border-rust disabled:bg-stone disabled:text-taupe';

export const textareaClass = cn(inputClass, 'h-auto min-h-24 py-3 leading-relaxed');

export const primaryButton =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-crimson px-7 text-[0.9375rem] font-medium text-petal transition-colors duration-300 hover:bg-ink disabled:cursor-default disabled:opacity-60';

export const secondaryButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-[0.9375rem] font-medium text-ink transition-colors duration-300 hover:bg-white disabled:opacity-60';

export function Card({ title, description, children, className }: { title?: string; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-2xl border border-line bg-ivory p-5 shadow-ambient md:p-7', className)}>
      {title && <h2 className="text-[1.1875rem] font-semibold text-ink">{title}</h2>}
      {description && <p className="mt-1 text-[0.9375rem] text-taupe">{description}</p>}
      <div className={cn(title && 'mt-5')}>{children}</div>
    </section>
  );
}

interface FieldProps {
  label: string;
  name: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A label, its control, and either a hint or the error the server gave for it. */
export function Field({ label, name, error, hint, children, className }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-[0.875rem] text-rust" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-taupe">{hint}</p>
      )}
    </div>
  );
}

/** The attributes that tie a control to its error message. */
export const invalid = (name: string, error?: string) =>
  error ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-error` } : {};

export function FormMessage({ error, notice }: { error?: string; notice?: string }) {
  if (error) {
    return (
      <p className="rounded-xl bg-rust/10 px-4 py-3 text-[0.9375rem] text-rust" role="alert">
        {error}
      </p>
    );
  }
  if (notice) {
    return (
      <p className="rounded-xl bg-sage/60 px-4 py-3 text-[0.9375rem] text-ink" role="status">
        {notice}
      </p>
    );
  }
  return null;
}

const ROLE_STYLES: Record<Role, string> = {
  admin: 'bg-crimson text-petal',
  wholesale: 'bg-bronze/15 text-bronze',
  subclient: 'bg-stone text-taupe',
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={cn('inline-flex h-7 items-center rounded-full px-3 text-[0.8125rem] font-medium whitespace-nowrap', ROLE_STYLES[role])}>
      {ROLE_LABELS[role]}
    </span>
  );
}

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] whitespace-nowrap',
        active ? 'bg-sage/70 text-ink' : 'bg-rust/10 text-rust',
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', active ? 'bg-ink/60' : 'bg-rust')} />
      {active ? 'فعال' : 'غیرفعال'}
    </span>
  );
}

/** A mobile number in Persian digits, kept in reading order inside right-to-left text. */
export function Phone({ mobile }: { mobile: string }) {
  return (
    <span dir="ltr" className="tabular-nums">
      {persianDigits(mobile)}
    </span>
  );
}

/** A referral code: Latin capitals, spaced for reading aloud over the phone. */
export function Code({ code, className }: { code: string; className?: string }) {
  return (
    <span dir="ltr" className={cn('font-semibold tracking-[0.18em] tabular-nums', className)}>
      {code}
    </span>
  );
}
