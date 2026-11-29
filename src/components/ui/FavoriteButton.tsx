import { AnimatePresence, motion, useAnimate } from 'motion/react';
import { HeartIcon } from '@/components/ui/icons';
import type { Product } from '@/data/types';
import { cn } from '@/lib/cn';
import { useShop } from '@/state/ShopProvider';
import { EASE, SPRING } from '@/theme/motion';

interface FavoriteButtonProps {
  product: Product;
  /** Size, position and surface. The button sets no position of its own. */
  className?: string;
}

/** Saves a piece to the shopper's favourites (پسندیده‌ها). The heart springs when pressed and throws off a ring when it fills. */
export function FavoriteButton({ product, className }: FavoriteButtonProps) {
  const { saved, toggleSaved } = useShop();
  const [heart, animate] = useAnimate<HTMLSpanElement>();
  const on = saved.has(product.id);

  const toggle = () => {
    toggleSaved(product);
    void animate(heart.current, { scale: [0.55, 1] }, SPRING.pop);
  };

  return (
    <motion.button
      type="button"
      aria-pressed={on}
      aria-label={on ? `برداشتن ${product.name} از پسندیده‌ها` : `افزودن ${product.name} به پسندیده‌ها`}
      onClick={toggle}
      whileTap={{ scale: 0.88 }}
      className={cn(
        'size-11 rounded-full transition-colors duration-300',
        on ? 'text-rust' : 'text-ink/55 hover:text-ink',
        className,
      )}
    >
      <span className="relative grid size-full place-items-center">
        <AnimatePresence>
          {on && (
            <motion.span
              key="ring"
              aria-hidden
              className="absolute size-7 rounded-full border border-rust"
              initial={{ scale: 0.5, opacity: 0.8 }}
              animate={{ scale: 1.9, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
            />
          )}
        </AnimatePresence>
        <span ref={heart} className="grid place-items-center">
          <HeartIcon filled={on} />
        </span>
      </span>
    </motion.button>
  );
}
