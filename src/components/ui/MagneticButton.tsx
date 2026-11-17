import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useMediaQuery } from '@/lib/hooks';
import { EASE } from '@/theme/motion';

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

/**
 * The primary pill. Near the cursor it leans toward it, the label leaning a
 * little further than the pill; on hover a burgundy fill grows from the point
 * where the cursor came in. Touch and reduced-motion users get a plain pill.
 */
export function MagneticButton({ children, onClick, className }: MagneticButtonProps) {
  const field = useRef<HTMLSpanElement>(null);
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  const magnetic = fine && !reduced;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const pullX = useSpring(x, { stiffness: 230, damping: 17, mass: 0.6 });
  const pullY = useSpring(y, { stiffness: 230, damping: 17, mass: 0.6 });
  const labelX = useTransform(pullX, (value) => value * 0.4);
  const labelY = useTransform(pullY, (value) => value * 0.4);

  const [fill, setFill] = useState({ x: 50, y: 50, on: false });

  const track = (event: PointerEvent) => {
    const box = field.current?.getBoundingClientRect();
    if (!magnetic || !box) return;
    x.set((event.clientX - (box.left + box.width / 2)) * 0.3);
    y.set((event.clientY - (box.top + box.height / 2)) * 0.4);
  };

  const release = () => {
    x.set(0);
    y.set(0);
  };

  const pour = (event: PointerEvent<HTMLButtonElement>, on: boolean) => {
    const box = event.currentTarget.getBoundingClientRect();
    setFill({
      x: ((event.clientX - box.left) / box.width) * 100,
      y: ((event.clientY - box.top) / box.height) * 100,
      on,
    });
  };

  return (
    <span ref={field} className="-m-5 inline-block p-5" onPointerMove={track} onPointerLeave={release}>
      <motion.button
        type="button"
        onClick={onClick}
        style={{ x: pullX, y: pullY }}
        whileTap={{ scale: 0.96 }}
        onPointerEnter={(event) => pour(event, true)}
        onPointerLeave={(event) => pour(event, false)}
        onFocus={() => setFill({ x: 50, y: 50, on: true })}
        onBlur={() => setFill((current) => ({ ...current, on: false }))}
        className={cn(
          'relative inline-flex h-14 items-center overflow-hidden rounded-full bg-ink px-8 text-[0.9375rem] font-medium text-ivory',
          className,
        )}
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute aspect-square w-[260%] rounded-full bg-burgundy"
          style={{ left: `${fill.x}%`, top: `${fill.y}%`, x: '-50%', y: '-50%' }}
          initial={false}
          animate={{ scale: fill.on ? 1 : 0 }}
          transition={{ duration: fill.on ? 0.7 : 0.5, ease: EASE }}
        />
        <motion.span className="relative flex items-center gap-3" style={{ x: labelX, y: labelY }}>
          {children}
        </motion.span>
      </motion.button>
    </span>
  );
}
