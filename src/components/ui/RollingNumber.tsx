import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/locale';
import { SPRING } from '@/theme/motion';

const WESTERN = [...'0123456789'];
const PERSIAN = [...'۰۱۲۳۴۵۶۷۸۹'];

interface RollingNumberProps {
  value: number;
  format?: (value: number) => string;
  /** A word after the number, such as a currency. It sits in the line's own direction and does not roll. */
  unit?: string;
  className?: string;
  /** Announce changes to screen readers. */
  live?: boolean;
}

/**
 * A number whose digits roll like an odometer when it changes. Each digit is a
 * column of 0–9 (in whichever script the formatted number uses) moved with a
 * transform; separators stay put. Screen readers get the plain formatted value.
 */
export function RollingNumber({ value, format = formatNumber, unit, className, live = false }: RollingNumberProps) {
  const text = format(value);
  const characters = [...text];

  return (
    <span className={cn('inline-flex items-baseline tabular-nums', className)}>
      <span className="sr-only" aria-live={live ? 'polite' : undefined}>
        {unit ? `${text} ${unit}` : text}
      </span>
      {/* Digits always run left to right, Persian ones included; as boxes they would otherwise follow the page's direction. */}
      <span aria-hidden dir="ltr" className="inline-flex h-[1.15em] leading-[1.15]">
        {characters.map((character, index) => {
          // Keyed from the right, so the units column stays the units column when a digit is added.
          const place = characters.length - index;
          const glyphs = PERSIAN.includes(character) ? PERSIAN : WESTERN;
          const digit = glyphs.indexOf(character);
          return digit >= 0 ? (
            <span key={`digit-${place}`} className="inline-block h-[1.15em] overflow-hidden">
              <motion.span
                className="flex flex-col"
                initial={false}
                animate={{ y: `${-digit * 10}%` }}
                transition={{ ...SPRING.roll, delay: place * 0.025 }}
              >
                {glyphs.map((glyph) => (
                  <span key={glyph} className="block h-[1.15em] text-center">
                    {glyph}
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
      {unit && (
        <span aria-hidden className="ms-[0.3em]">
          {unit}
        </span>
      )}
    </span>
  );
}
