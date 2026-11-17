import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/lib/cn';

interface WaveProps {
  /** Background and text colour classes: the wave is drawn in the text colour over the background. */
  className: string;
  /** Hang the wave from the top edge instead of raising it from the bottom. */
  flip?: boolean;
}

/**
 * An organic edge between two sections. The curve is wider than the page and
 * drifts sideways as it passes through the viewport.
 */
export function Wave({ className, flip = false }: WaveProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);

  return (
    <div ref={ref} aria-hidden className={cn('relative h-[clamp(3rem,7vw,7.5rem)] overflow-hidden', className)}>
      <motion.svg
        viewBox="0 0 1600 120"
        preserveAspectRatio="none"
        className={cn('absolute top-0 left-0 h-full w-[114%]', flip && '-scale-y-100')}
        style={reduced ? undefined : { x }}
      >
        <path
          fill="currentColor"
          d="M0 70C140 24 300 6 480 34s330 86 520 78s300-84 470-92c50-2 92 2 130 10V121H0Z"
        />
      </motion.svg>
    </div>
  );
}
