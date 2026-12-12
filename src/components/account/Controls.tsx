'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { secondaryButton } from '@/components/account/ui';
import { cn } from '@/lib/cn';
import { BASE_PATH } from '@/lib/route';

/** Copies text to the clipboard and says so for a moment. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Without clipboard access (an insecure page or a refusal) the text stays on screen to copy by hand.
    }
  };
  return (
    <button type="button" onClick={copy} className={cn(secondaryButton, className)} aria-live="polite">
      {copied ? 'کپی شد' : label}
    </button>
  );
}

/** A submit button that asks first, for actions that are hard to take back. */
export function ConfirmSubmit({ question, children, className }: { question: string; children: ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

/** The address where a wholesale client's sub-clients register, with the code already filled in. */
export function RegisterLink({ code }: { code: string }) {
  // The site's own address is only known in the browser; the page is first drawn without it.
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const link = `${origin}${BASE_PATH}/register/?code=${code}`;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span dir="ltr" className="min-w-0 flex-1 truncate rounded-xl border border-line bg-white px-4 py-2.5 text-[0.875rem] text-taupe">
        {link}
      </span>
      <CopyButton text={link} label="کپی پیوند" />
    </div>
  );
}
