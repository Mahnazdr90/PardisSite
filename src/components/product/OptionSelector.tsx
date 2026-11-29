import { AnimatePresence, motion } from 'motion/react';
import { useId, useRef, type KeyboardEvent } from 'react';
import type { OptionGroup } from '@/data/types';
import { cn } from '@/lib/cn';
import { RTL } from '@/lib/locale';
import { METALS } from '@/studio/metals';
import type { MetalId } from '@/studio/types';
import { SPRING, TIMING } from '@/theme/motion';

interface OptionSelectorProps {
  group: OptionGroup;
  value: string | undefined;
  onChange(valueId: string): void;
  /** Keeps this group's sliding pill separate from other groups on the page. */
  scope: string;
}

/**
 * Metal, size and stone selectors: a row of pills with one dark pill that
 * slides to the chosen value. It behaves as a radio group, arrow keys included.
 */
export function OptionSelector({ group, value, onChange, scope }: OptionSelectorProps) {
  const labelId = useId();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const current = group.values.find((option) => option.id === value) ?? group.values[0];
  const currentIndex = group.values.indexOf(current);

  const onKeyDown = (event: KeyboardEvent) => {
    // Left and right follow the row as it reads: in Persian the next pill is to the left.
    const next = RTL ? 'ArrowLeft' : 'ArrowRight';
    const previous = RTL ? 'ArrowRight' : 'ArrowLeft';
    const step =
      event.key === next || event.key === 'ArrowDown' ? 1 : event.key === previous || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const target = (currentIndex + step + group.values.length) % group.values.length;
    onChange(group.values[target].id);
    buttons.current[target]?.focus();
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span id={labelId} className="text-[0.9375rem] font-medium">
          {group.label}
        </span>
        <span className="type-label text-end">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={current.id}
              className="block"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={TIMING.quick}
            >
              {current.detail}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>

      <motion.div layoutScroll className="no-scrollbar -mx-5 mt-3 overflow-x-auto px-5 lg:mx-0 lg:px-0">
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          onKeyDown={onKeyDown}
          className="inline-flex rounded-full bg-stone p-1 hairline"
        >
          {group.values.map((option, index) => {
            const active = option === current;
            return (
              <button
                key={option.id}
                ref={(node) => {
                  buttons.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => onChange(option.id)}
                className="relative h-11 min-w-11 shrink-0 rounded-full px-4 text-[0.875rem] font-medium whitespace-nowrap"
              >
                {active && (
                  <motion.span
                    layoutId={`option:${scope}:${group.id}`}
                    className="absolute inset-0 bg-ink"
                    style={{ borderRadius: 9999 }}
                    transition={SPRING.pill}
                  />
                )}
                <span
                  className={cn(
                    'relative z-10 flex items-center justify-center gap-2 transition-colors duration-300',
                    active ? 'text-ivory' : 'text-ink/75 hover:text-ink',
                  )}
                >
                  {group.id === 'metal' && (
                    <span
                      aria-hidden
                      className="size-3 rounded-full ring-1 ring-ink/10"
                      style={{ background: METALS[option.id as MetalId]?.swatch }}
                    />
                  )}
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
