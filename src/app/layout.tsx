import '@fontsource-variable/vazirmatn/wght.css';
import 'lenis/dist/lenis.css';
import '@/styles/index.css';

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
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
 * The document every page shares: language, direction, fonts and styles. The
 * storefront pages, (site), and the account pages, (account), each bring their
 * own layout inside it.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
