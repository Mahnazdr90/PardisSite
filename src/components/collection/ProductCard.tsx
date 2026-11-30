import { motion } from 'motion/react';
import { useMemo, type Ref } from 'react';
import { FavoriteButton } from '@/components/ui/FavoriteButton';
import { EyeIcon } from '@/components/ui/icons';
import { pictureLabel, shotFor } from '@/data/shop';
import type { Product, Tint } from '@/data/types';
import { cn } from '@/lib/cn';
import { pieceHref } from '@/lib/route';
import { tileId, usePieceNav, visualId, type Origin } from '@/state/PieceNav';
import { ProductVisual } from '@/studio/ProductVisual';
import { EASE, TIMING } from '@/theme/motion';

/** The pastel behind a piece on its own page. */
export const TINT_BACKGROUND: Record<Tint, string> = {
  blush: 'bg-blush',
  sage: 'bg-sage',
  cream: 'bg-cream',
};

interface ProductCardProps {
  product: Product;
  /** Position in the list, used to stagger the reveal along a row. */
  index: number;
  /** Which page the card is on. The piece's page grows out of this card and returns to it. */
  origin?: Extract<Origin, 'grid' | 'collection'>;
  className?: string;
  ref?: Ref<HTMLLIElement>;
}

/**
 * A piece in "تازه‌های پردیس" or on a collection's page, drawn the way the
 * design draws its new pieces: the piece on a sand tile, its name in crimson
 * beneath, no price. The piece is rendered live by the studio. Its picture and
 * tile are shared elements: opening the piece carries both into the product stage.
 */
export function ProductCard({ product, index, origin = 'grid', className, ref }: ProductCardProps) {
  const nav = usePieceNav();
  const shot = useMemo(() => shotFor(product, product.defaults, product.views[0]), [product]);
  const hangs = product.category === 'necklaces';

  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: TIMING.quick }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay: (index % 4) * 0.06, layout: TIMING.enter }}
      className={cn('group relative', className)}
    >
      <article className="relative flex h-full flex-col">
        <div className="relative aspect-[4/5]">
          <motion.div
            layoutId={tileId(product.id, origin)}
            className="absolute inset-0 bg-linen"
            style={{ borderRadius: 6 }}
            transition={TIMING.layout}
          />
          {!hangs && (
            <span
              aria-hidden
              className="absolute inset-x-[28%] bottom-[12%] h-[5%] rounded-[50%] bg-ink/20 blur-md transition-[scale,opacity] duration-700 ease-lux group-hover:scale-[0.8] group-hover:opacity-60"
            />
          )}
          <div className="absolute inset-[5%] transition-transform duration-700 ease-lux group-focus-within:-translate-y-1.5 group-focus-within:scale-[1.04] group-hover:-translate-y-1.5 group-hover:scale-[1.04]">
            <motion.div layoutId={visualId(product.id, origin)} className="size-full" transition={TIMING.layout}>
              <ProductVisual shot={shot} label={pictureLabel(product, product.defaults)} />
            </motion.div>
          </div>

          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 hidden justify-center md:flex">
            <span className="flex h-8 translate-y-2 items-center gap-1.5 rounded-full bg-parchment-light/90 px-3.5 text-[0.8125rem] font-medium text-crimson opacity-0 shadow-ambient backdrop-blur-sm transition-[translate,opacity] duration-500 ease-lux group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100">
              <EyeIcon width={14} height={14} />
              دیدن قطعه
            </span>
          </span>
        </div>

        <h3 className="mt-3 text-center text-[1rem] font-semibold text-crimson md:mt-4 md:text-[1.0625rem]">{product.name}</h3>

        {/* A real link, so search engines find every piece's page and it can open in a new tab. */}
        <a
          href={pieceHref(product.id)}
          onClick={(event) => {
            // A click that asks for a new tab or window keeps the link's own behaviour.
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            nav.open(product.id, origin);
          }}
          aria-label={`دیدن ${product.name}`}
          aria-current={nav.activeId === product.id ? 'page' : undefined}
          className="absolute inset-0 z-10 rounded-md"
        />
        <FavoriteButton product={product} className="absolute end-1 top-1 z-20" />
      </article>
    </motion.li>
  );
}
