import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { TINT_BACKGROUND } from '@/components/collection/ProductCard';
import { TurnIcon } from '@/components/ui/icons';
import { metalOf, paramsOf, pictureLabel } from '@/data/shop';
import type { Product, Selection } from '@/data/types';
import { cn } from '@/lib/cn';
import { clamp, useOnFrameChange } from '@/lib/hooks';
import { TOWARD_END } from '@/lib/locale';
import { tileId, visualId, type Origin } from '@/state/PieceNav';
import { ProductVisual, type ProductVisualHandle } from '@/studio/ProductVisual';
import type { Pose, Shot } from '@/studio/types';
import { EASE, SPRING, TIMING } from '@/theme/motion';

interface ProductStageProps {
  product: Product;
  selection: Selection;
  origin: Origin;
  /** How the piece was sitting where it was picked up; it turns from there to its first view. */
  startPose: Pose | null;
  desktop: boolean;
}

/** Degrees of turn per pixel dragged. */
const TURN = 0.42;
/** A drag longer than this moves to the next view; a shorter one springs back. */
const SWIPE = 56;

const chrome: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, delay: 0.35 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/**
 * The studio-lit stage. The piece arrives here as a shared element, then can
 * be turned by dragging (or with the view buttons). The cursor leans it a few
 * degrees and carries a light across it, and a change of metal blends through.
 */
export function ProductStage({ product, selection, origin, startPose, desktop }: ProductStageProps) {
  const reduced = useReducedMotion();
  const visual = useRef<ProductVisualHandle>(null);
  const views = product.views;
  const [index, setIndex] = useState(0);
  const [turning, setTurning] = useState(false);
  const [handled, setHandled] = useState(false);

  // The pose on the turntable.
  const first = startPose ?? views[0];
  const yaw = useMotionValue(first.yaw);
  const pitch = useMotionValue(first.pitch);
  const zoom = useMotionValue(first.zoom);
  const panY = useMotionValue(first.panY);

  // Cursor position over the stage, -1..1, eased.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const leanX = useSpring(pointerX, { stiffness: 70, damping: 18 });
  const leanY = useSpring(pointerY, { stiffness: 70, damping: 18 });

  /** A light that crosses the piece whenever the view or the metal changes. */
  const sweep = useMotionValue(0);
  /** Progress of a metal change, 0..1. */
  const blend = useMotionValue(1);
  /** A small breath when the piece itself changes shape. */
  const pulse = useMotionValue(1);

  const metal = metalOf(selection);
  const params = useMemo(() => paramsOf(product, selection), [product, selection]);
  const look = useRef({ metal, from: metal, params });

  const compose = useCallback(
    (): Shot => ({
      model: product.model,
      params: look.current.params,
      metal: look.current.metal,
      metalFrom: look.current.from,
      metalMix: blend.get(),
      floor: 'light',
      yaw: yaw.get() + leanX.get() * 7,
      pitch: pitch.get() - leanY.get() * 5,
      zoom: zoom.get(),
      panY: panY.get(),
      glintX: clamp(leanX.get() + sweep.get(), -1.4, 1.4),
      glintY: -leanY.get(),
    }),
    [product.model, yaw, pitch, zoom, panY, leanX, leanY, sweep, blend],
  );

  const [firstShot] = useState(compose);
  const redraw = useCallback(() => visual.current?.draw(compose()), [compose]);
  useOnFrameChange([yaw, pitch, zoom, panY, leanX, leanY, sweep, blend], redraw);

  const glint = useCallback(
    (delay = 0) => {
      if (!reduced) void animate(sweep, [-1.2, 1.2, 0], { duration: 1.5, times: [0, 0.65, 1], ease: 'easeInOut', delay });
    },
    [reduced, sweep],
  );

  const go = useCallback(
    (target: number) => {
      const next = ((target % views.length) + views.length) % views.length;
      const view = views[next];
      const turn = reduced ? { duration: 0 } : SPRING.turn;
      // Take the short way round.
      const from = yaw.get();
      const delta = ((((view.yaw - from) % 360) + 540) % 360) - 180;
      setIndex(next);
      void animate(yaw, from + delta, turn);
      void animate(pitch, view.pitch, turn);
      void animate(zoom, view.zoom, turn);
      void animate(panY, view.panY, turn);
      glint();
    },
    [views, reduced, yaw, pitch, zoom, panY, glint],
  );

  // On arrival: settle into the first view if it came in at another angle, and let the light cross it once.
  // Deliberately run once: the piece arrives once.
  useEffect(() => {
    if (startPose) go(0);
    else glint(0.55);
  }, []);

  // Follow the chosen options.
  useEffect(() => {
    const previous = look.current;
    if (previous.metal === metal && previous.params === params) return;
    const recoloured = previous.metal !== metal;
    const reshaped = JSON.stringify(previous.params) !== JSON.stringify(params);
    look.current = { metal, from: recoloured ? previous.metal : metal, params };

    if (recoloured && !reduced) {
      blend.set(0);
      void animate(blend, 1, { duration: 0.7, ease: EASE });
      glint();
    } else {
      blend.set(1);
      redraw();
    }
    if (reshaped && !reduced) void animate(pulse, [0.955, 1], SPRING.pop);
  }, [metal, params, reduced, blend, pulse, glint, redraw]);

  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number; mouse: boolean } | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    yaw.stop();
    pitch.stop();
    pointerX.set(0);
    pointerY.set(0);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      yaw: yaw.get(),
      pitch: pitch.get(),
      mouse: event.pointerType === 'mouse',
    };
    setTurning(true);
    setHandled(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const held = drag.current;
    if (held) {
      yaw.set(held.yaw + (event.clientX - held.x) * TURN);
      // On touch, vertical movement belongs to scrolling.
      if (held.mouse) pitch.set(clamp(held.pitch + (event.clientY - held.y) * 0.22, -25, 85));
      return;
    }
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - box.left) / box.width) * 2 - 1);
    pointerY.set(((event.clientY - box.top) / box.height) * 2 - 1);
  };

  const release = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const held = drag.current;
    if (!held) return;
    drag.current = null;
    setTurning(false);
    const travelled = event.clientX - held.x;
    // Like a carousel: dragging toward where reading starts brings on the next view, whose dot sits further along.
    const forward = travelled * TOWARD_END < 0;
    go(!cancelled && Math.abs(travelled) > SWIPE ? index + (forward ? 1 : -1) : index);
  };

  const rest = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const glowX = useTransform(leanX, [-1, 1], ['-30%', '30%']);
  const glowY = useTransform(leanY, [-1, 1], ['-22%', '22%']);

  const radius = desktop ? 28 : 0;
  // From search there is no tile to grow out of, so the stage's own tile fades in instead.
  const standalone =
    origin === 'search'
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.5, ease: EASE } }
      : { transition: TIMING.layout };

  return (
    <div
      className={cn(
        'relative h-[60svh] min-h-[23rem] touch-pan-y select-none lg:h-[calc(100svh-8.5rem)] lg:min-h-[32rem]',
        turning ? 'cursor-grabbing' : 'cursor-grab',
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => release(event, false)}
      onPointerCancel={(event) => release(event, true)}
      onPointerLeave={rest}
    >
      <motion.div
        layoutId={tileId(product.id, origin)}
        className={cn('absolute inset-0', TINT_BACKGROUND[product.tint])}
        style={{ borderRadius: radius }}
        {...standalone}
      />

      <motion.div
        aria-hidden
        variants={chrome}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ borderRadius: radius }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_26%_16%,rgb(255_255_255/0.62),transparent_60%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(to_top,rgb(26_17_16/0.08),transparent)]" />
        <motion.div
          className="absolute -inset-1/3 bg-[radial-gradient(closest-side,rgb(255_255_255/0.55),transparent)] mix-blend-soft-light"
          style={{ x: glowX, y: glowY }}
        />
      </motion.div>

      <div className="absolute top-[45%] left-1/2 aspect-square h-[min(84%,96vw)] -translate-1/2 lg:top-[46%] lg:h-[min(80%,48vw)]">
        {product.category !== 'necklaces' && (
          <motion.span
            aria-hidden
            variants={chrome}
            className="absolute inset-x-[27%] bottom-[7%] h-[6%] rounded-[50%] bg-ink/25 blur-lg"
          />
        )}
        <motion.div layoutId={visualId(product.id, origin)} className="size-full" transition={TIMING.layout}>
          <motion.div className="size-full" style={{ scale: pulse }}>
            <ProductVisual
              ref={visual}
              shot={firstShot}
              label={pictureLabel(product, selection, views[index].label)}
              instant
            />
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        variants={chrome}
        className="absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-12 lg:px-7 lg:pb-5"
      >
        <span className="type-label w-36 text-ink/70" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={views[index].id}
              className="block"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={TIMING.quick}
            >
              {views[index].label}
            </motion.span>
          </AnimatePresence>
        </span>

        <div role="group" aria-label="نماهای این قطعه" className="flex items-center">
          {views.map((view, i) => (
            <button
              key={view.id}
              type="button"
              aria-label={`نمای ${view.label}`}
              aria-pressed={i === index}
              onClick={() => go(i)}
              className="group grid h-11 cursor-pointer place-items-center px-2"
            >
              <motion.span
                layout
                transition={SPRING.pill}
                style={{ borderRadius: 2 }}
                className={cn(
                  'block h-[3px] transition-colors duration-300',
                  i === index ? 'w-8 bg-ink' : 'w-2 bg-ink/25 group-hover:bg-ink/55',
                )}
              />
            </button>
          ))}
        </div>

        <span
          className={cn(
            'type-label flex w-36 items-center justify-end gap-1.5 whitespace-nowrap text-ink/70 transition-opacity duration-700',
            handled && 'opacity-0',
          )}
        >
          <TurnIcon width={16} height={16} className="shrink-0" />
          بکشید و بچرخانید
        </span>
      </motion.div>
    </div>
  );
}
