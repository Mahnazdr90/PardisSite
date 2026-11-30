import type { MetadataRoute } from 'next';
import { indexing, siteUrl } from '@/lib/metadata';

export const dynamic = 'force-static';

/**
 * Crawlers may always read the pages: until launch, each page itself asks not
 * to be listed (see src/lib/metadata.ts), which a crawler can only see if it
 * is allowed in. After launch, this also points them to the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(indexing && siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
