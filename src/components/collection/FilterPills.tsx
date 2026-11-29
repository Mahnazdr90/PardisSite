import { motion } from 'motion/react';
import { CATEGORIES } from '@/data/products';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/locale';
import { useShop, type Filter } from '@/state/ShopProvider';
import { SPRING } from '@/theme/motion';

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'همه' },
  ...CATEGORIES.map(({ id, label }) => ({ id, label })),
  { id: 'saved', label: 'پسندیده‌ها' },
];

/**
 * Category filter. One crimson pill sits behind the active choice and slides
 * to whichever is picked next (a shared layout element, so it also stretches
 * to the new label's width on the way).
 */
export function FilterPills() {
  const { filter, setFilter, saved } = useShop();

  return (
    <motion.div
      layoutScroll
      role="group"
      aria-label="فیلتر کردن قطعه‌ها"
      className="no-scrollbar -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0"
    >
      <div className="inline-flex rounded-full border border-crimson/10 bg-parchment-light p-1">
        {FILTERS.map(({ id, label }) => {
          const active = id === filter;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(id)}
              className="relative h-11 shrink-0 rounded-full px-4 text-[0.875rem] font-medium whitespace-nowrap md:px-5"
            >
              {active && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 bg-crimson"
                  style={{ borderRadius: 9999 }}
                  transition={SPRING.pill}
                />
              )}
              <span
                className={cn(
                  'relative z-10 flex items-center gap-1.5 transition-colors duration-300',
                  active ? 'text-petal' : 'text-crimson/70 hover:text-crimson',
                )}
              >
                {label}
                {id === 'saved' && saved.size > 0 && (
                  <span className="tabular-nums opacity-60">{formatNumber(saved.size)}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
