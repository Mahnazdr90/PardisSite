import Link from 'next/link';
import type { ReactNode } from 'react';
import { Brand } from '@/components/layout/Brand';

/** A narrow page with the company's mark above one card, for signing in and registering. */
export function AuthShell({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[30rem] flex-col justify-center px-5 py-10">
      <Link href="/" className="mx-auto mb-8 rounded-lg" aria-label="بازگشت به صفحهٔ اصلی پردیس جواهریان">
        <Brand />
      </Link>
      <div className="rounded-2xl border border-line bg-ivory p-6 shadow-float md:p-8">
        <h1 className="text-[1.5rem] font-semibold text-ink">{title}</h1>
        {description && <p className="mt-2 text-[0.9375rem] leading-relaxed text-taupe">{description}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}
