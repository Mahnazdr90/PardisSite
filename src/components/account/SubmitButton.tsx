'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { cn } from '@/lib/cn';
import { primaryButton } from '@/components/account/ui';

/** A form's submit button, which says it is working and cannot be pressed twice while the form is sent. */
export function SubmitButton({
  children,
  pending: pendingLabel,
  className,
  name,
  value,
}: {
  children: ReactNode;
  pending: string;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return <button type="submit" name={name} value={value} disabled={pending} aria-busy={pending} className={cn(primaryButton, className)}>{pending ? pendingLabel : children}</button>;
}
