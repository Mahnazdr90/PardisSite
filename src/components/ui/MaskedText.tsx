import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { TIMING } from '@/theme/motion';

interface MaskedTextProps {
  as?: 'h1' | 'h2' | 'p';
  /** One entry per line. Each line rises from behind its own mask. */
  lines: ReactNode[];
  className?: string;
  /** Extra classes per line, by index: used for stepped indents. */
  lineClassName?: (index: number) => string | undefined;
  delay?: number;
  stagger?: number;
  /** Reveal when scrolled into view instead of on mount. */
  inView?: boolean;
  id?: string;
}

const line = {
  hidden: { y: '112%' },
  show: { y: '0%', transition: TIMING.reveal },
};

/**
 * Kinetic type: lines slide up from behind invisible masks, one after another.
 * The masks are padded so descenders and italics are not clipped at rest.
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
      className={className}
      initial="hidden"
      {...(inView ? { whileInView: 'show', viewport: { once: true, amount: 0.6 } } : { animate: 'show' })}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {lines.map((content, index) => (
        <span key={index} className={cn('-mb-[0.14em] block overflow-hidden pr-[0.06em] pb-[0.14em]', lineClassName?.(index))}>
          <motion.span className="block will-change-transform" variants={line}>
            {content}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
