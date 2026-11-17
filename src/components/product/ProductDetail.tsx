import { AnimatePresence, motion, useIsPresent, type Variants } from 'motion/react';
import { useMemo, useRef, useState, type UIEvent } from 'react';
import { AddToBagButton } from '@/components/product/AddToBagButton';
import { OptionSelector } from '@/components/product/OptionSelector';
import { ProductStage } from '@/components/product/ProductStage';
import { SpecAccordion } from '@/components/product/SpecAccordion';
import { FavoriteButton } from '@/components/ui/FavoriteButton';
import { Hallmark } from '@/components/ui/Hallmark';
import { ArrowLeftIcon, BagIcon } from '@/components/ui/icons';
import { RollingNumber } from '@/components/ui/RollingNumber';
import { CATEGORIES } from '@/data/products';
import { formatPrice, metalOf, priceOf, specsOf } from '@/data/shop';
import type { Product, Selection } from '@/data/types';
import { cn } from '@/lib/cn';
import { useEscape, useMediaQuery, useOverlayFocus } from '@/lib/hooks';
import type { Origin } from '@/state/PieceNav';
import { useShop } from '@/state/ShopProvider';
import { METALS } from '@/studio/metals';
import type { Pose } from '@/studio/types';
import { EASE, STAGGER, TIMING } from '@/theme/motion';

interface ProductDetailProps {
  product: Product;
  origin: Origin;
  startPose: Pose | null;
  onClose(): void;
  /** True while the bag is open on top of this view. */
  covered: boolean;
}

const backdrop: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.45, ease: EASE, delay: 0.12 } },
};

const bar: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, delay: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/** The content sheet slides up, then its children cascade in one after another. */
const sheet: Variants = {
  hidden: { opacity: 0, y: 44 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE, delay: 0.12, staggerChildren: STAGGER, delayChildren: 0.42 },
  },
  exit: { opacity: 0, y: 20, transition: { duration: 0.24 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: TIMING.enter },
};

const titleLine: Variants = {
  hidden: { y: '112%' },
  show: { y: '0%', transition: TIMING.reveal },
};

/**
 * ProductDetailPage: a full-screen view that opens over the storefront. The
 * piece's picture and tile travel here from the card that was pressed, the
 * rest of the page cross-fades, and Back (or Escape) sends everything home.
 */
export function ProductDetail({ product, origin, startPose, onClose, covered }: ProductDetailProps) {
  const { add, openBag, count } = useShop();
  const [selection, setSelection] = useState<Selection>(product.defaults);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const present = useIsPresent();
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  /** True once content has scrolled up under the top bar, which then needs a backing. */
  const [raised, setRaised] = useState(false);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const scrolled = event.currentTarget.scrollTop;
    // On small screens the stage sits under the bar first; the sheet arrives once it has scrolled away.
    const threshold = desktop ? 8 : (stage.current?.offsetHeight ?? 0) - 104;
    setRaised(scrolled > threshold);
  };

  useOverlayFocus(panel, true);
  useEscape(onClose, present && !covered);

  const price = priceOf(product, selection);
  const metal = METALS[metalOf(selection)];
  const specs = useMemo(() => specsOf(product, selection), [product, selection]);
  const category = CATEGORIES.find((candidate) => candidate.id === product.category);

  const choose = (groupId: string, valueId: string) => setSelection((current) => ({ ...current, [groupId]: valueId }));

  const addToBag = () => {
    add(product, selection);
    window.setTimeout(openBag, 420);
  };

  return (
    // No `layoutScroll` here on purpose. Motion treats a fixed scroll container as its own coordinate
    // space, which would put the stage and the card it came from a page-scroll apart.
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="piece-title"
      tabIndex={-1}
      inert={covered}
      data-lenis-prevent
      onScroll={onScroll}
      className={cn(
        'no-scrollbar fixed inset-0 z-50 overflow-x-clip overflow-y-auto overscroll-contain outline-none',
        !present && 'pointer-events-none',
      )}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div aria-hidden className="fixed inset-0 bg-ivory" variants={backdrop} />

      <motion.header variants={bar} className="pointer-events-none sticky top-0 z-30">
        <span
          aria-hidden
          className={cn(
            'absolute inset-0 border-b border-line bg-ivory/85 backdrop-blur-xl transition-opacity duration-300',
            raised ? 'opacity-100' : 'opacity-0',
          )}
        />
        <div className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-3 md:h-20 lg:px-10">
          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto flex h-11 items-center gap-2 rounded-full bg-ivory/80 pr-5 pl-3.5 text-[0.9375rem] font-medium backdrop-blur-md transition-colors duration-300 hairline hover:bg-ivory"
          >
            <ArrowLeftIcon />
            Back
          </button>
          <span className="hidden font-display text-[1.375rem] font-medium tracking-[-0.01em] lg:block">
            Maison Aurèle
          </span>
          <button
            type="button"
            onClick={openBag}
            aria-label={`Open your bag (${count})`}
            className="pointer-events-auto flex h-11 items-center gap-1.5 rounded-full bg-ivory/80 px-4 text-[0.9375rem] font-medium backdrop-blur-md transition-colors duration-300 hairline hover:bg-ivory"
          >
            <BagIcon />
            <span aria-hidden className="tabular-nums">
              {count}
            </span>
          </button>
        </div>
      </motion.header>

      <div className="relative mx-auto -mt-16 max-w-[1440px] md:-mt-20 lg:mt-0 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:px-10 lg:pb-24">
        <div ref={stage} className="lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <ProductStage
              product={product}
              selection={selection}
              origin={origin}
              startPose={startPose}
              desktop={desktop}
            />
          </div>
        </div>

        <motion.div
          variants={sheet}
          className="relative z-10 -mt-8 bg-ivory px-5 pt-2 pb-32 before:absolute before:inset-x-0 before:-top-8 before:h-8 before:[border-radius:50%_50%_0_0/100%_100%_0_0] before:bg-ivory lg:col-span-5 lg:mt-0 lg:bg-transparent lg:px-0 lg:pt-4 lg:pb-0 lg:before:hidden"
        >
          <motion.p variants={rise} className="type-label relative">
            {category?.label}
          </motion.p>

          <h1 id="piece-title" className="type-title relative mt-2">
            <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
              <motion.span className="block" variants={titleLine}>
                {product.name}
              </motion.span>
            </span>
          </h1>

          <motion.div variants={rise} className="mt-5 flex items-baseline gap-3">
            <RollingNumber value={price} format={formatPrice} live className="type-price text-[2rem] leading-none" />
            <span className="type-label">Taxes included</span>
          </motion.div>

          <motion.div variants={rise} className="mt-6 flex items-center gap-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={metal.fineness}
                className="flex text-burgundy"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={TIMING.quick}
              >
                <Hallmark fineness={metal.fineness} />
              </motion.span>
            </AnimatePresence>
            <span className="type-label">Hand-finished in Lyon and hallmarked</span>
          </motion.div>

          <motion.p variants={rise} className="mt-7 max-w-[31rem] text-[1.0625rem] leading-relaxed">
            {product.description}
          </motion.p>

          <div className="mt-9 space-y-7">
            {product.options.map((group) => (
              <motion.div key={group.id} variants={rise}>
                <OptionSelector
                  group={group}
                  value={selection[group.id]}
                  onChange={(valueId) => choose(group.id, valueId)}
                  scope={product.id}
                />
              </motion.div>
            ))}
          </div>

          <motion.div variants={rise} className="mt-10 hidden items-center gap-3 lg:flex">
            <AddToBagButton price={price} onAdd={addToBag} className="flex-1" />
            <FavoriteButton product={product} className="size-14 hairline" />
          </motion.div>

          <motion.p variants={rise} className="type-label mt-6 lg:mt-4">
            Made to order, ready in {product.leadTime}. Insured delivery is on us.
          </motion.p>

          <motion.div variants={rise} className="mt-9">
            <SpecAccordion sections={specs} />
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        variants={bar}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory/85 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
      >
        <div className="flex items-center gap-3">
          <AddToBagButton price={price} onAdd={addToBag} className="flex-1" />
          <FavoriteButton product={product} className="size-14 bg-ivory hairline" />
        </div>
      </motion.div>
    </motion.div>
  );
}
