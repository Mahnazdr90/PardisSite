import { motion } from 'motion/react';
import { useMemo, type Ref } from 'react';
import { FavoriteButton } from '@/components/ui/FavoriteButton';
import { EyeIcon } from '@/components/ui/icons';
import { formatPrice, hasPriceRange, pictureLabel, shotFor } from '@/data/shop';
import type { Product, Tint } from '@/data/types';
import { cn } from '@/lib/cn';
import { tileId, usePieceNav, visualId } from '@/state/PieceNav';
import { ProductVisual } from '@/studio/ProductVisual';
import { EASE, TIMING } from '@/theme/motion';

export const TINT_BACKGROUND: Record<Tint, string> = {
  blush: 'bg-blush',
  sage: 'bg-sage',
  cream: 'bg-cream',
};

interface ProductCardProps {
  product: Product;
  /** Position in the grid, used to stagger the reveal along a row. */
  index: number;
  ref?: Ref<HTMLLIElement>;
}

/**
 * A piece in the grid. Hovering lifts the piece off its shadow, warms the card
 * to its tint and brings up the quick-view pill. Its picture and its tile are
 * shared elements: opening the piece carries both into the product stage.
 */
export function ProductCard({ product, index, ref }: ProductCardProps) {
  const nav = usePieceNav();
  const shot = useMemo(() => shotFor(product, product.defaults, product.views[0]), [product]);
  const price = `${hasPriceRange(product) ? 'From ' : ''}${formatPrice(product.basePrice)}`;
  const hangs = product.category === 'necklaces';

  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: TIMING.quick }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay: (index % 4) * 0.07, layout: TIMING.enter }}
      className="group relative"
    >
      <article className="relative flex h-full flex-col p-2.5 md:p-4">
        <motion.div
          layoutId={tileId(product.id, 'grid')}
          className="absolute inset-0 bg-stone hairline"
          style={{ borderRadius: 24 }}
          transition={TIMING.layout}
        >
          <span
            aria-hidden
            className={cn(
              'absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-700 ease-lux group-focus-within:opacity-100 group-hover:opacity-100',
              TINT_BACKGROUND[product.tint],
            )}
          />
        </motion.div>

        <div className="relative aspect-square">
          {!hangs && (
            <span
              aria-hidden
              className="absolute inset-x-[27%] bottom-[8%] h-[6%] rounded-[50%] bg-ink/20 blur-md transition-[scale,opacity] duration-700 ease-lux group-hover:scale-[0.8] group-hover:opacity-60"
            />
          )}
          <div className="size-full transition-transform duration-700 ease-lux group-focus-within:-translate-y-2 group-focus-within:scale-[1.05] group-hover:-translate-y-2 group-hover:scale-[1.05]">
            <motion.div layoutId={visualId(product.id, 'grid')} className="size-full" transition={TIMING.layout}>
              <ProductVisual shot={shot} label={pictureLabel(product, product.defaults)} />
            </motion.div>
          </div>

          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2 hidden justify-center md:flex">
            <span className="flex h-9 translate-y-3 items-center gap-2 rounded-full bg-ivory/90 px-4 text-[0.8125rem] font-medium opacity-0 shadow-ambient backdrop-blur-sm transition-[translate,opacity] duration-500 ease-lux group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100">
              <EyeIcon width={16} height={16} />
              Quick View
            </span>
          </span>
        </div>

        <div className="relative mt-auto px-1.5 pt-3 pb-1.5 md:px-1 md:pt-4 md:pb-1">
          <h3 className="font-display text-[1.0625rem] leading-[1.15] font-medium tracking-[-0.01em] md:text-[1.3125rem]">
            {product.name}
          </h3>
          <p className="type-label mt-1 hidden md:block">{product.summary}</p>
          <p className="type-price mt-2 text-[1.0625rem] md:mt-3 md:text-[1.1875rem]">{price}</p>
        </div>

        <button
          type="button"
          onClick={() => nav.open(product.id, 'grid')}
          aria-label={`Quick view: ${product.name}, ${price}`}
          aria-current={nav.activeId === product.id ? 'true' : undefined}
          className="absolute inset-0 z-10 rounded-card"
        />
        <FavoriteButton product={product} className="absolute top-1.5 right-1.5 z-20 md:top-3 md:right-3" />
      </article>
    </motion.li>
  );
}
