import type { ReactNode } from 'react';
import { Storefront } from '@/components/Storefront';

/**
 * Every storefront page renders the same storefront; the address decides which
 * pages lie open over the homepage (see src/lib/route.ts). The pages
 * themselves only describe themselves to search engines and link previews.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Storefront />
      {children}
    </>
  );
}
