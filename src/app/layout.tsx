import '@fontsource-variable/vazirmatn/wght.css';
import 'lenis/dist/lenis.css';
import '@/styles/index.css';

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Storefront } from '@/components/Storefront';
import { siteMetadata } from '@/lib/metadata';

export const metadata: Metadata = siteMetadata;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // The browser's own bar on phones takes the crimson of the header and hero.
  themeColor: '#570003',
  colorScheme: 'light',
};

/**
 * Every page renders the same storefront; the address decides which pages lie
 * open over the homepage (see src/lib/route.ts). The pages themselves only
 * describe themselves to search engines and link previews.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Storefront />
        {children}
      </body>
    </html>
  );
}
