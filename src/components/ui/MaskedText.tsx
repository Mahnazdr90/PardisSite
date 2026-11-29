import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { MASKED_LINE } from '@/theme/motion';

interface MaskedTextProps {
  as?: 'h1' | 'h2' | 'p';
  /** One entry per line. Each line rises from behind its own mask. */
  lines: ReactNode[];
  className?: string;
  /** Extra classes per line, by index: used for stepped indents (as `indent-*`, which leaves the mask's padding alone). */
  lineClassName?: (index: number) => string | undefined;
  delay?: number;
  stagger?: number;
  /** Reveal when scrolled into view instead of on mount. */
  inView?: boolean;
  id?: string;
}

/**
 * Kinetic type: lines slide up from behind invisible masks, one after another.
 * The masks are padded so dots and descenders are not clipped at rest.
 */
export function MaskedText({
  as = 'h2',
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  inView = false,
  id,
}: MaskedTextProps) {
  const Tag = motion[as];
  return (
    <Tag
      id={id}
      className={cn('flex flex-col', className)}
      initial="hidden"
      {...(inView ? { whileInView: 'show', viewport: { once: true, amount: 0.6 } } : { animate: 'show' })}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {lines.map((content, index) => (
        <span key={index} className={cn('line-mask', lineClassName?.(index))}>
          <motion.span className="block will-change-transform" variants={MASKED_LINE}>
            {content}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
