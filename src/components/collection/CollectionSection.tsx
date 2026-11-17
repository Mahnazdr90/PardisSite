import { AnimatePresence } from 'motion/react';
import { useMemo } from 'react';
import { FilterPills } from '@/components/collection/FilterPills';
import { ProductCard } from '@/components/collection/ProductCard';
import { MaskedText } from '@/components/ui/MaskedText';
import { CATEGORIES, PRODUCTS } from '@/data/products';
import { useShop } from '@/state/ShopProvider';

export function CollectionSection() {
  const { filter, setFilter, saved } = useShop();

  const pieces = useMemo(
    () =>
      PRODUCTS.filter((product) => {
        if (filter === 'all') return true;
        if (filter === 'saved') return saved.has(product.id);
        return product.category === filter;
      }),
    [filter, saved],
  );

  const noun =
    filter === 'all' || filter === 'saved'
      ? `${filter === 'saved' ? 'saved ' : ''}${pieces.length === 1 ? 'piece' : 'pieces'}`
      : (CATEGORIES.find((category) => category.id === filter)?.label.toLowerCase() ?? 'pieces');

  return (
    <section
      id="collection"
      aria-labelledby="collection-title"
      className="mx-auto max-w-[1440px] px-5 pt-10 pb-24 md:px-10 md:pt-16 md:pb-36"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <MaskedText as="h2" id="collection-title" lines={['The collection']} className="type-section" inView />
          <p className="mt-5 max-w-[28rem] text-taupe">
            Twelve pieces, each made to order. Choose your metal and we start at the bench.
          </p>
        </div>
        <FilterPills />
      </div>

      <p className="type-label mt-10 tabular-nums" role="status">
        {pieces.length} {noun}
      </p>

      <ul className="relative mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {pieces.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </AnimatePresence>
      </ul>

      {pieces.length === 0 && (
        <div className="rounded-card bg-stone px-6 py-16 text-center hairline">
          <p className="font-display text-[1.5rem] font-medium">Nothing saved yet</p>
          <p className="mx-auto mt-2 max-w-[24rem] text-taupe">
            Tap the heart on any piece and it will be kept here for you.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-7 h-11 rounded-full border border-line-strong px-6 text-[0.9375rem] font-medium transition-colors duration-300 hover:bg-ink hover:text-ivory"
          >
            Show all pieces
          </button>
        </div>
      )}
    </section>
  );
}
