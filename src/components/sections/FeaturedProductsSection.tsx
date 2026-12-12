import Image from 'next/image';
import { type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { COLLECTIONS } from '@/data/collections';
import { PHOTO_PRODUCTS } from '@/data/photo-products';
import { BASE_PATH, collectionHref } from '@/lib/route';
import { useCollectionNav } from '@/state/CollectionNav';

const FEATURED_PRODUCT_IDS: Record<string, string> = {
  rings: 'rings:all:R1262-4.3g',
  tiaras: 'tiaras:all:C9855-31g',
  bracelets: 'bracelets:tamimeh:W9721-A-27.5g',
  sets: 'sets:all:7S152-20g',
  belts: 'belts:all:BE9799-108g',
  necklaces: 'necklaces:all:N9898-199g',
  earrings: 'earrings:all:E4005-26g',
};

const FEATURED = COLLECTIONS.map((collection) => ({
  collection,
  product: PHOTO_PRODUCTS.find((product) => product.id === FEATURED_PRODUCT_IDS[collection.id]) ?? null,
}));

function openCollection(event: MouseEvent<HTMLAnchorElement>, collectionId: string, open: (id: string) => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  open(collectionId);
}

export function FeaturedProductsSection() {
  const nav = useCollectionNav();

  return (
    <section id="featured" aria-labelledby="featured-products-title" className="bg-parchment-light text-crimson">
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-12 md:py-20 lg:px-24 lg:py-24">
        <div className="mx-auto mb-9 max-w-[42rem] text-center md:mb-12">
          <h2 id="featured-products-title" className="type-section">
            محصولات برگزیده
          </h2>
        </div>

        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4 md:gap-5 lg:grid-cols-4">
          {FEATURED.map(({ collection, product }) => (
            <li key={collection.id} className="min-w-0">
              <motion.a
                href={collectionHref(collection.id)}
                onClick={(event) => openCollection(event, collection.id, nav.open)}
                className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-4 focus-visible:ring-offset-parchment-light"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
                aria-label={`دیدن مجموعهٔ ${collection.name}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-crimson/10 bg-crimson shadow-ambient">
                  <Image
                    src={product ? BASE_PATH + product.image : collection.imageLarge}
                    alt={`محصول منتخب از مجموعهٔ ${collection.name}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    loading="lazy"
                    unoptimized
                    className={product ? 'object-contain transition-transform duration-700 group-hover:scale-[1.035]' : 'object-cover transition-transform duration-700 group-hover:scale-[1.035]'}
                  />
                </div>
              </motion.a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
