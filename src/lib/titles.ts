import { BRAND } from '@/data/brand';
import type { Collection } from '@/data/collections';

/**
 * Page titles, shared by the pages built ahead of time and by the browser tab
 * as pages open over the homepage.
 */
export const SITE_TITLE = `${BRAND.name} | جواهر ناب، با حوصله ساخته`;

export const collectionTitle = (collection: Collection) => `مجموعهٔ ${collection.name}`;

/** A page's title as the browser tab shows it; the homepage's when there is none. */
export const fullTitle = (title?: string) => (title ? `${title} | ${BRAND.name}` : SITE_TITLE);
