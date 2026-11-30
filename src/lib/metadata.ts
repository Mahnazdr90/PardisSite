import type { Metadata } from 'next';
import { BRAND } from '@/data/brand';
import { SITE_TITLE } from '@/lib/titles';

/**
 * What each page tells search engines and link previews. Two settings, read
 * when the site is built (see the README, "Hosting"):
 *
 * SITE_URL        The site's own address, such as https://pardis.example (with
 *                 the subfolder, if any). Link previews and the addresses
 *                 search engines should list need it; without it they are left out.
 * ALLOW_INDEXING  "true" once the site launches. Until then every page asks
 *                 search engines not to list it.
 */
const SITE_URL = process.env.SITE_URL?.replace(/\/$/, '');
const INDEXING = process.env.ALLOW_INDEXING === 'true';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const SITE_DESCRIPTION = 'پردیس جواهریان؛ میراث هنر پارسی، بازآفریده برای امروز.';

const openGraph = { siteName: BRAND.name, locale: 'fa_IR', type: 'website' } as const;

export const siteMetadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(`${SITE_URL}/`) } : {}),
  title: { default: SITE_TITLE, template: `%s | ${BRAND.name}` },
  description: SITE_DESCRIPTION,
  applicationName: BRAND.name,
  robots: INDEXING ? { index: true, follow: true } : { index: false, follow: false },
  openGraph,
};

interface PageInfo {
  title?: string;
  description: string;
  /** The page's own address within the site, such as /collections/rings/. */
  path: string;
  /** A photograph for link previews, as imported (its address includes the subfolder). */
  image?: string;
}

export function pageMetadata({ title, description, path, image }: PageInfo): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    ...(SITE_URL
      ? {
          alternates: { canonical: path },
          openGraph: {
            ...openGraph,
            title: title ?? SITE_TITLE,
            description,
            url: path,
            // Addresses here are read against SITE_URL, which already holds the subfolder.
            ...(image ? { images: [image.startsWith(BASE_PATH) ? image.slice(BASE_PATH.length) : image] } : {}),
          },
        }
      : {}),
  };
}

/** The site's own address, for the sitemap; undefined until SITE_URL is set. */
export const siteUrl = SITE_URL;
export const indexing = INDEXING;
