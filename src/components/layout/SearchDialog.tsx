import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TINT_BACKGROUND } from '@/components/collection/ProductCard';
import { CloseIcon, SearchIcon } from '@/components/ui/icons';
import { CATEGORIES, PRODUCTS } from '@/data/products';
import { pictureLabel, shotFor } from '@/data/shop';
import type { Product } from '@/data/types';
import { cn } from '@/lib/cn';
import { useEscape, useOverlayFocus } from '@/lib/hooks';
import { usePieceNav } from '@/state/PieceNav';
import { ProductVisual } from '@/studio/ProductVisual';
import { EASE, TIMING } from '@/theme/motion';

interface SearchDialogProps {
  open: boolean;
  onClose(): void;
}

/** Folds the ways the same Persian word can be typed into one: Arabic yeh and kaf, half-spaces, case. */
function fold(text: string): string {
  return text.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

const INDEX = PRODUCTS.map((product) => ({
  product,
  // Made once, so typing never asks the studio to draw a thumbnail again.
  shot: shotFor(product, product.defaults, product.views[0]),
  label: pictureLabel(product, product.defaults),
  text: fold(
    [
      product.name,
      product.summary,
      CATEGORIES.find((category) => category.id === product.category)?.label ?? '',
      ...product.options.flatMap((group) => group.values.map((value) => value.label)),
    ].join(' '),
  ),
}));

/** Every word typed has to appear somewhere in the piece's name, summary, kind or options. */
function search(query: string) {
  const words = fold(query).split(' ').filter(Boolean);
  if (words.length === 0) return INDEX;
  return INDEX.filter((entry) => words.every((word) => entry.text.includes(word)));
}

/**
 * The search behind the header's magnifier: a panel that drops from the top,
 * lists every piece until something is typed, and narrows as you type. Picking
 * a piece opens its page.
 */
export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const nav = usePieceNav();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const results = useMemo(() => search(query), [query]);

  useOverlayFocus(input, open);
  useEscape(onClose, open);

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const pick = (product: Product) => {
    onClose();
    nav.open(product.id, 'search');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search"
          className="fixed inset-0 z-[60]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div aria-hidden onClick={onClose} className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="جستجو در قطعه‌ها"
            className="relative mx-auto mt-3 w-[min(42rem,calc(100%-1.5rem))] overflow-hidden rounded-2xl bg-ivory text-ink shadow-float md:mt-6"
            initial={{ y: -18, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: 0.45, ease: EASE } }}
            exit={{ y: -12, opacity: 0, transition: { duration: 0.2 } }}
          >
            <div className="flex items-center gap-3 border-b border-line ps-5 pe-2">
              <SearchIcon className="shrink-0 text-taupe" />
              <input
                ref={input}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="نام قطعه، سنگ یا فلز"
                aria-label="جستجو در قطعه‌ها"
                className="h-16 min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-taupe/70"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن جستجو"
                className="grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300 hover:bg-ink/5"
              >
                <CloseIcon />
              </button>
            </div>

            <ul data-lenis-prevent className="max-h-[min(30rem,62svh)] overflow-y-auto overscroll-contain p-2">
              {results.map(({ product, shot, label }) => (
                <motion.li key={product.id} layout="position" transition={TIMING.quick}>
                  <button
                    type="button"
                    onClick={() => pick(product)}
                    className="flex w-full items-center gap-4 rounded-xl p-2 text-start transition-colors duration-200 hover:bg-stone focus-visible:bg-stone"
                  >
                    <span className={cn('size-14 shrink-0 rounded-lg', TINT_BACKGROUND[product.tint])}>
                      <ProductVisual shot={shot} label={label} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{product.name}</span>
                      <span className="type-label block truncate">{product.summary}</span>
                    </span>
                  </button>
                </motion.li>
              ))}
              {results.length === 0 && (
                <li className="px-4 py-10 text-center text-taupe" role="status">
                  قطعه‌ای با «{query}» پیدا نشد.
                </li>
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
