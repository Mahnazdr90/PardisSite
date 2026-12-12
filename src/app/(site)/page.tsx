import type { Metadata } from 'next';
import { pageMetadata, SITE_DESCRIPTION } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: '/' });

/** The homepage. The storefront in the root layout draws it; there is nothing to add here. */
export default function HomePage() {
  return null;
}
