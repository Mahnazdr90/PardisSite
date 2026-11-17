import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { RollingNumber } from '@/components/ui/RollingNumber';
import { formatPrice } from '@/data/shop';
import { cn } from '@/lib/cn';
import { SPRING } from '@/theme/motion';

type Phase = 'idle' | 'working' | 'done';

interface AddToBagButtonProps {
  price: number;
  /** Called once the button confirms, just before the bag opens. */
  onAdd(): void;
  className?: string;
}

const WORKING_MS = 650;
const DONE_MS = 1700;

const swap = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.2 },
};

/**
 * The pill that adds a piece. Pressed, it draws in to a circle while it
 * works, then opens back out with a tick drawn across it.
 */
export function AddToBagButton({ price, onAdd, className }: AddToBagButtonProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const press = () => {
    if (phase !== 'idle') return;
    setPhase('working');
    timers.current = [
      window.setTimeout(() => {
        setPhase('done');
        onAdd();
      }, WORKING_MS),
      window.setTimeout(() => setPhase('idle'), WORKING_MS + DONE_MS),
    ];
  };

  return (
    <div className={cn('flex h-14 justify-center', className)}>
      <motion.button
        layout
        type="button"
        onClick={press}
        aria-disabled={phase !== 'idle'}
        whileTap={phase === 'idle' ? { scale: 0.97 } : undefined}
        transition={SPRING.pill}
        style={{ borderRadius: 28 }}
        className={cn(
          'relative h-14 overflow-hidden text-[0.9375rem] font-medium text-ivory transition-colors duration-500',
          phase === 'working' ? 'w-14' : 'w-full',
          phase === 'done' ? 'bg-burgundy' : 'bg-ink',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'idle' && (
            <motion.span key="idle" layout {...swap} className="absolute inset-0 flex items-center justify-between px-7">
              <span>Add to Bag</span>
              <RollingNumber value={price} format={formatPrice} className="type-price text-[1.0625rem]" />
            </motion.span>
          )}
          {phase === 'working' && (
            <motion.span key="working" layout {...swap} className="absolute inset-0 grid place-items-center">
              <svg viewBox="0 0 24 24" className="size-5 animate-spin-slow" aria-hidden>
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.6" />
                <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span className="sr-only">Adding to your bag</span>
            </motion.span>
          )}
          {phase === 'done' && (
            <motion.span key="done" layout {...swap} className="absolute inset-0 flex items-center justify-center gap-2.5">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
                <motion.path
                  d="M5.5 12.5l4.3 4.3l8.7-9.3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                />
              </svg>
              Added to Bag
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
