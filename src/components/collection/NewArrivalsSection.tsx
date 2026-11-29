import { AnimatePresence, motion } from 'motion/react';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { FilterPills } from '@/components/collection/FilterPills';
import { ProductCard } from '@/components/collection/ProductCard';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { CATEGORIES, findProduct, PRODUCTS } from '@/data/products';
import type { Product } from '@/data/types';
import { formatNumber } from '@/lib/locale';
import { useShop } from '@/state/ShopProvider';
import { TIMING } from '@/theme/motion';

/**
 * The four newest pieces, one of each kind the design shows, in its order:
 * a pendant, earrings, a bracelet, a necklace.
 */
const NEWEST = ['rosee', 'boucle', 'arc', 'aube'].map((id) => findProduct(id)).filter((product): product is Product => !!product);

/**
 * "تازه‌های پردیس", and the whole catalogue behind it. At first it shows the
 * four newest pieces in a row, as the design does. "مشاهدهٔ همهٔ محصولات" opens
 * every piece, with the filters. Each card opens the piece's own page.
 */
export function NewArrivalsSection() {
  const { filter, setFilter, saved, showAll, setShowAll } = useShop();
  const rail = useRef<HTMLUListElement>(null);

  const pieces = useMemo(() => {
    if (!showAll) return NEWEST;
    return PRODUCTS.filter((product) => {
      if (filter === 'all') return true;
      if (filter === 'saved') return saved.has(product.id);
      return product.category === filter;
    });
  }, [showAll, filter, saved]);

  // On phones the pieces sit in one row that swipes sideways; a new list starts it again from the first piece.
  // The jump back happens before the cards measure their new places, so each glides straight to where it belongs.
  useLayoutEffect(() => {
    rail.current?.scrollTo({ left: 0, behavior: 'instant' });
  }, [filter, showAll]);

  // Persian keeps the noun singular after a number: "۱۲ قطعه", "۴ انگشتر".
  const noun =
    filter === 'all'
      ? 'قطعه'
      : filter === 'saved'
        ? 'قطعه پسندیده'
        : (CATEGORIES.find((category) => category.id === filter)?.label ?? 'قطعه');

  const toggle = () => {
    if (showAll) setFilter('all');
    setShowAll(!showAll);
  };

  return (
    <section id="new" aria-labelledby="new-title" className="bg-parchment text-crimson">
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-12 md:py-20 lg:px-24">
        {/* On a narrow screen the link drops under the title rather than squeezing it onto two lines. */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h2 id="new-title" className="type-section whitespace-nowrap">
            تازه‌های پردیس
          </h2>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={showAll}
            aria-controls="new-list"
            className="group inline-flex shrink-0 items-center gap-2 text-[0.9375rem] font-medium text-crimson/85 transition-colors duration-300 hover:text-crimson"
          >
            <span className="link-underline">{showAll ? 'تنها تازه‌ها' : 'مشاهدهٔ همهٔ محصولات'}</span>
            <ArrowLeftIcon width={18} height={18} className="transition-transform duration-500 ease-lux group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1" />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showAll && (
            <motion.div
              key="filters"
              className="overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={TIMING.enter}
            >
              <div className="flex flex-col gap-3 pt-7 md:flex-row md:items-center md:justify-between">
                <FilterPills />
                <p className="type-label text-bronze tabular-nums" role="status">
                  {formatNumber(pieces.length)} {noun}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/*
          Phones: one row that swipes sideways, running to the screen's edges and snapping to each card,
          with the next card peeking in. From tablets up: four to a row, as in the design.
          The row deliberately has no `layoutScroll`. With it, Motion measures cards as if the row were not
          swiped, and the picture flying back from a piece's page aims for the wrong place. The row never
          scrolls while a card is moving, so plain on-screen positions are the right ones.
        */}
        <ul
          id="new-list"
          ref={rail}
          className="no-scrollbar relative -mx-5 mt-7 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 py-1.5 md:mx-0 md:mt-9 md:grid md:snap-none md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0 md:py-0"
        >
          <AnimatePresence mode="popLayout">
            {pieces.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                // In the phone row each card is a little under half the width, so the next one peeks in.
                className="w-[44%] max-w-[15rem] shrink-0 snap-start md:w-auto md:max-w-none"
              />
            ))}
          </AnimatePresence>
        </ul>

        {showAll && pieces.length === 0 && (
          <div className="mt-2 rounded-md bg-parchment-light px-6 py-14 text-center">
            <p className="text-[1.375rem] font-semibold">هنوز چیزی نپسندیده‌اید</p>
            <p className="mx-auto mt-2 max-w-[24rem] text-crimson/75">روی قلب هر قطعه بزنید تا این‌جا برایتان نگه داشته شود.</p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-7 h-11 rounded-full border border-crimson/25 px-6 text-[0.9375rem] font-medium transition-colors duration-300 hover:bg-crimson hover:text-petal"
            >
              نمایش همه قطعه‌ها
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
