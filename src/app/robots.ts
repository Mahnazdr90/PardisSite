import type { MetadataRoute } from 'next';
import { indexing, siteUrl } from '@/lib/metadata';

export const dynamic = 'force-static';

/**
 * Crawlers may read the storefront: until launch, each page itself asks not to
 * be listed (see src/lib/metadata.ts), which a crawler can only see if it is
 * allowed in. The account pages are private and kept out. After launch, this
 * also points crawlers to the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/panel/', '/login/', '/register/'] },
    ...(indexing && siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
