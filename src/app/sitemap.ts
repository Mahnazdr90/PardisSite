import type { MetadataRoute } from 'next';
import { COLLECTIONS } from '@/data/collections';
import { PRODUCTS } from '@/data/products';
import { siteUrl } from '@/lib/metadata';

export const dynamic = 'force-static';

/** The pages for search engines to list. Empty until SITE_URL gives the site's address. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return [
    { url: `${siteUrl}/` },
    ...COLLECTIONS.map((collection) => ({ url: `${siteUrl}/collections/${collection.id}/` })),
    ...PRODUCTS.map((product) => ({ url: `${siteUrl}/pieces/${product.id}/` })),
  ];
}
