import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Account pages are private: never listed by search engines, whatever the site's own setting.
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Signing in, registering, and the user panel: plain pages on stone, without the storefront around them. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-svh bg-stone text-ink">{children}</div>;
}
