import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { SPRING } from '@/theme/motion';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface RollingNumberProps {
  value: number;
  format?: (value: number) => string;
  className?: string;
  /** Announce changes to screen readers. */
  live?: boolean;
}

/**
 * A number whose digits roll like an odometer when it changes. Each digit is a
 * column of 0–9 moved with a transform; punctuation stays put. Screen readers
 * get the plain formatted value.
 */
export function RollingNumber({ value, format = String, className, live = false }: RollingNumberProps) {
  const text = format(value);
  const characters = [...text];

  return (
    <span className={cn('inline-flex tabular-nums', className)}>
      <span className="sr-only" aria-live={live ? 'polite' : undefined}>
        {text}
      </span>
      <span aria-hidden className="inline-flex h-[1.15em] leading-[1.15]">
        {characters.map((character, index) => {
          // Keyed from the right, so the units column stays the units column when a digit is added.
          const place = characters.length - index;
          return /\d/.test(character) ? (
            <span key={`digit-${place}`} className="inline-block h-[1.15em] overflow-hidden">
              <motion.span
                className="flex flex-col"
                initial={false}
                animate={{ y: `${-Number(character) * 10}%` }}
                transition={{ ...SPRING.roll, delay: place * 0.025 }}
              >
                {DIGITS.map((digit) => (
                  <span key={digit} className="block h-[1.15em] text-center">
                    {digit}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={`mark-${place}`} className="block h-[1.15em]">
              {character}
            </span>
          );
        })}
      </span>
    </span>
  );
}
