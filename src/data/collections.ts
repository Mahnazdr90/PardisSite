import belts from '@/assets/collections/belts.jpg';
import beltsLarge from '@/assets/collections/belts-large.jpg';
import bracelets from '@/assets/collections/bracelets.jpg';
import braceletsLarge from '@/assets/collections/bracelets-large.jpg';
import earrings from '@/assets/collections/earrings.jpg';
import earringsLarge from '@/assets/collections/earrings-large.jpg';
import necklaces from '@/assets/collections/necklaces.jpg';
import necklacesLarge from '@/assets/collections/necklaces-large.jpg';
import rings from '@/assets/collections/rings.jpg';
import ringsLarge from '@/assets/collections/rings-large.jpg';
import sets from '@/assets/collections/sets.jpg';
import setsLarge from '@/assets/collections/sets-large.jpg';
import tiaras from '@/assets/collections/tiaras.jpg';
import tiarasLarge from '@/assets/collections/tiaras-large.jpg';
import type { Category } from './types';

export interface Collection {
  /** Names the collection's page in the address: /collections/rings/. */
  id: string;
  name: string;
  /** The cover photograph at card size, 640 pixels wide. */
  image: string;
  /** The same photograph for the collection's page, up to 1280 pixels wide. */
  imageLarge: string;
  /** What the photograph shows, read out on the collection's page. */
  alt: string;
  /** Where the subject sits, as a CSS object-position. Cards and the page both frame the photograph at 5:7. */
  focus?: string;
  /** The kind of piece in the 3D catalogue that belongs to this collection, where the catalogue has one. */
  category?: Category;
}

/**
 * "مجموعه‌های پردیس", from the company's folders of photographs: each folder
 * is a collection, named as the folder is, with the folder's photograph as its
 * cover. They run in the folders' alphabetical order, from the start side.
 */
export const COLLECTIONS: Collection[] = [
  {
    id: 'rings',
    name: 'انگشتر',
    image: rings.src,
    imageLarge: ringsLarge.src,
    alt: 'سه انگشتر طلای مشبک در کف دست',
    category: 'rings',
  },
  {
    id: 'tiaras',
    name: 'تاج',
    image: tiaras.src,
    imageLarge: tiarasLarge.src,
    alt: 'تاجی طلایی با گل‌های مشبک بر موهای یک بانو',
  },
  {
    id: 'bracelets',
    name: 'دستبند',
    image: bracelets.src,
    imageLarge: braceletsLarge.src,
    alt: 'دستبند پهن و مشبک طلا بر مچ، روی شالی زرشکی',
    category: 'bracelets',
  },
  {
    id: 'sets',
    name: 'سرویس',
    image: sets.src,
    imageLarge: setsLarge.src,
    alt: 'گردنبند و گوشوارهٔ طلای مشبک با آویزهای ریز',
  },
  {
    id: 'belts',
    name: 'کمربند',
    image: belts.src,
    imageLarge: beltsLarge.src,
    alt: 'کمربند و گردنبند بلند طلا با مدال‌های گرد، روی پیراهنی مشکی',
    // The photograph is square; the belt and the long necklace sit right of its middle.
    focus: '58% 50%',
  },
  {
    id: 'necklaces',
    name: 'گردنبند',
    image: necklaces.src,
    imageLarge: necklacesLarge.src,
    alt: 'گردنبند بزرگ طلا با گل‌های برجسته، میان دو دست',
    category: 'necklaces',
  },
  {
    id: 'earrings',
    name: 'گوشواره',
    image: earrings.src,
    imageLarge: earringsLarge.src,
    alt: 'گوشوارهٔ آویز طلای مشبک',
    category: 'earrings',
  },
];

/** The row opens on the middle card of the seven: سرویس. */
export const FEATURED_COLLECTION = 3;

/**
 * The collection the hero photograph shows. Its name sits above the headline,
 * and "مشاهده مجموعه" opens its page. Change it along with the photograph.
 */
export const HERO_COLLECTION = 'necklaces';

export function findCollection(id: string | null | undefined): Collection | undefined {
  return id ? COLLECTIONS.find((collection) => collection.id === id) : undefined;
}
