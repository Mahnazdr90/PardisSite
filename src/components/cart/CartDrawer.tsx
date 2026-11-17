import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type Ref } from 'react';
import { TINT_BACKGROUND } from '@/components/collection/ProductCard';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { CloseIcon, MinusIcon, PlusIcon } from '@/components/ui/icons';
import { RollingNumber } from '@/components/ui/RollingNumber';
import { describeSelection, formatPrice, pictureLabel, shotFor } from '@/data/shop';
import { cn } from '@/lib/cn';
import { useEscape, useOverlayFocus } from '@/lib/hooks';
import { usePieceNav } from '@/state/PieceNav';
import { MAX_QUANTITY, useShop, type BagLine } from '@/state/ShopProvider';
import { ProductVisual } from '@/studio/ProductVisual';
import { SPRING, TIMING } from '@/theme/motion';

const scrim: Variants = {
  closed: { opacity: 0 },
  open: { opacity: 1 },
};

const drawer: Variants = {
  closed: { x: '104%', transition: { duration: 0.45, ease: [0.4, 0, 0.6, 1] } },
  open: { x: '0%', transition: { ...SPRING.drawer, staggerChildren: 0.07, delayChildren: 0.2 } },
};

const entry: Variants = {
  closed: { opacity: 0, x: 32 },
  open: { opacity: 1, x: 0, transition: TIMING.enter },
};

/**
 * The bag: a frosted ivory drawer from the right. Lines arrive one after
 * another, quantities and totals roll, and removing a line closes the gap.
 */
export function CartDrawer() {
  const { lines, count, subtotal, bagOpen, closeBag, setFilter } = useShop();
  const nav = usePieceNav();
  const scrollTo = useScrollTo();
  const panel = useRef<HTMLElement>(null);
  const [halted, setHalted] = useState(false);

  useOverlayFocus(panel, bagOpen);
  useEscape(closeBag, bagOpen);

  useEffect(() => {
    if (!bagOpen) setHalted(false);
  }, [bagOpen]);

  const browse = () => {
    closeBag();
    if (nav.activeId) nav.close();
    setFilter('all');
    window.setTimeout(() => scrollTo('#collection'), 80);
  };

  return (
    <AnimatePresence>
      {bagOpen && (
        <motion.div key="bag" className="fixed inset-0 z-[70]" initial="closed" animate="open" exit="closed">
          <motion.div
            aria-hidden
            onClick={closeBag}
            variants={scrim}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]"
          />

          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bag-title"
            tabIndex={-1}
            variants={drawer}
            className="absolute inset-y-0 right-0 flex w-full max-w-[29rem] flex-col bg-ivory/90 shadow-float outline-none backdrop-blur-2xl sm:rounded-l-panel"
          >
            <motion.header variants={entry} className="flex items-center justify-between px-6 pt-6 pb-4 md:px-8 md:pt-8">
              <h2 id="bag-title" className="font-display text-[2rem] leading-none tracking-[-0.02em]">
                Your bag
                {count > 0 && <span className="ml-2 align-top font-sans text-sm tracking-normal text-taupe tabular-nums">{count}</span>}
              </h2>
              <button
                type="button"
                onClick={closeBag}
                aria-label="Close bag"
                className="-mr-2 grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-ink/5"
              >
                <CloseIcon />
              </button>
            </motion.header>

            {lines.length === 0 ? (
              <motion.div variants={entry} className="flex flex-1 flex-col items-start justify-center px-6 pb-24 md:px-8">
                <p className="font-display text-[1.75rem] leading-tight">Nothing in here yet</p>
                <p className="mt-3 max-w-[20rem] text-taupe">
                  Pieces you add wait here while you decide. Each one is made after you order.
                </p>
                <button
                  type="button"
                  onClick={browse}
                  className="mt-8 h-12 rounded-full bg-ink px-7 text-[0.9375rem] font-medium text-ivory transition-colors duration-300 hover:bg-burgundy"
                >
                  Browse the collection
                </button>
              </motion.div>
            ) : (
              <>
                <ul data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 md:px-8">
                  <AnimatePresence initial={false} mode="popLayout">
                    {lines.map((line) => (
                      <Line key={line.key} line={line} />
                    ))}
                  </AnimatePresence>
                </ul>

                <motion.footer variants={entry} className="border-t border-line-strong px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-8">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[0.9375rem] font-medium">Subtotal</span>
                    <RollingNumber value={subtotal} format={formatPrice} live className="type-price text-[1.75rem] leading-none" />
                  </div>
                  <p className="type-label mt-2">Taxes included. Insured delivery is on us.</p>

                  <AnimatePresence initial={false}>
                    {halted && (
                      <motion.p
                        role="status"
                        className="overflow-hidden text-[0.9375rem] text-burgundy"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={TIMING.enter}
                      >
                        <span className="block pt-4">
                          This is a concept store, so checkout stops here. Nothing has been charged.
                        </span>
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={() => setHalted(true)}
                    className="mt-5 h-14 w-full rounded-full bg-ink text-[0.9375rem] font-medium text-ivory transition-colors duration-300 hover:bg-burgundy"
                  >
                    Checkout
                  </button>
                </motion.footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Line({ line, ref }: { line: BagLine; ref?: Ref<HTMLLIElement> }) {
  const { setQuantity, remove } = useShop();
  const { product, selection, quantity } = line;
  const shot = useMemo(() => shotFor(product, selection, product.views[0]), [product, selection]);

  return (
    <motion.li
      ref={ref}
      layout
      variants={entry}
      exit={{ opacity: 0, x: 48, transition: TIMING.quick }}
      transition={{ layout: TIMING.enter }}
      className="flex gap-4 border-b border-line py-5 last:border-b-0"
    >
      <div className={cn('size-24 shrink-0 rounded-chip', TINT_BACKGROUND[product.tint])}>
        <ProductVisual shot={shot} label={pictureLabel(product, selection)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.1875rem] leading-tight font-medium tracking-[-0.01em]">{product.name}</h3>
          <RollingNumber value={line.unitPrice * quantity} format={formatPrice} className="type-price text-[1.0625rem]" />
        </div>
        <p className="type-label mt-1">{describeSelection(product, selection)}</p>

        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="inline-flex items-center rounded-full hairline">
            <button
              type="button"
              onClick={() => setQuantity(line.key, quantity - 1)}
              disabled={quantity <= 1}
              aria-label={`One fewer ${product.name}`}
              className="grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-ink/5 disabled:opacity-30"
            >
              <MinusIcon width={16} height={16} />
            </button>
            <RollingNumber value={quantity} className="min-w-6 justify-center text-[0.9375rem] font-medium" live />
            <button
              type="button"
              onClick={() => setQuantity(line.key, quantity + 1)}
              disabled={quantity >= MAX_QUANTITY}
              aria-label={`One more ${product.name}`}
              className="grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-ink/5 disabled:opacity-30"
            >
              <PlusIcon width={16} height={16} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => remove(line)}
            aria-label={`Remove ${product.name} from your bag`}
            className="-mr-2 flex h-11 items-center px-2 text-[0.8125rem] text-taupe underline-offset-4 transition-colors duration-300 hover:text-ink hover:underline"
          >
            Remove
          </button>
        </div>
      </div>
    </motion.li>
  );
}
