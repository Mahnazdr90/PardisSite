import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useMemo, useRef, type MouseEvent, type PointerEvent } from 'react';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { ArrowUpRightIcon } from '@/components/ui/icons';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MaskedText } from '@/components/ui/MaskedText';
import { findProduct, HERO_PRODUCT_ID } from '@/data/products';
import { formatPrice, pictureLabel, shotFor } from '@/data/shop';
import type { Product } from '@/data/types';
import { cn } from '@/lib/cn';
import { usePieceNav, visualId } from '@/state/PieceNav';
import { useShop } from '@/state/ShopProvider';
import { ProductVisual, type ProductVisualHandle } from '@/studio/ProductVisual';
import type { Pose } from '@/studio/types';
import { EASE, TIMING } from '@/theme/motion';

const HEADLINE = ['Fine jewelry,', 'made slowly,', 'worn every day.'];

/** Stepped indents, so the three lines read as a staircase rather than a block. */
const INDENTS = [undefined, 'pl-[1.15em]', 'pl-[0.4em]'];

/** The stage: 28px corners, except a long sweep at the top left that opens toward the headline. */
const STAGE_SHAPE = '46% 28px 28px 28px / 34% 28px 28px 28px';

export function HeroSection() {
  const product = findProduct(HERO_PRODUCT_ID)!;
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const scrollTo = useScrollTo();

  // Cursor position across the hero, -1..1 on each axis, eased so nothing snaps.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const driftX = useSpring(pointerX, { stiffness: 50, damping: 16 });
  const driftY = useSpring(pointerY, { stiffness: 50, damping: 16 });
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });

  const track = (event: PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - box.left) / box.width) * 2 - 1);
    pointerY.set(((event.clientY - box.top) / box.height) * 2 - 1);
  };

  const rest = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const toAtelier = (event: MouseEvent) => {
    event.preventDefault();
    scrollTo('#atelier');
  };

  return (
    <section
      id="top"
      ref={section}
      onPointerMove={track}
      onPointerLeave={rest}
      className="relative overflow-x-clip pt-24 md:pt-28"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-y-14 px-5 pb-20 md:px-10 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-12 lg:gap-x-10 lg:pb-24">
        <div className="relative z-10 lg:col-span-7">
          <MaskedText as="h1" lines={HEADLINE} className="type-hero" lineClassName={(i) => INDENTS[i]} delay={0.25} />

          <motion.p
            className="mt-9 max-w-[30rem] text-[1.0625rem] text-taupe lg:mt-12"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...TIMING.enter, delay: 0.8 }}
          >
            Each piece is cast, set and polished by hand in our Lyon atelier, in recycled 18k gold and stones we can
            trace to the mine.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...TIMING.enter, delay: 0.92 }}
          >
            <MagneticButton onClick={() => scrollTo('#collection')}>Explore Collection</MagneticButton>
            <a href="#atelier" onClick={toAtelier} className="link-underline text-[0.9375rem] font-medium">
              How it is made
            </a>
          </motion.div>
        </div>

        <HeroStage product={product} driftX={driftX} driftY={driftY} progress={scrollYProgress} />
      </div>
    </section>
  );
}

interface HeroStageProps {
  product: Product;
  driftX: MotionValue<number>;
  driftY: MotionValue<number>;
  progress: MotionValue<number>;
}

/**
 * The burgundy stage and the piece floating over it. The panel tilts with the
 * cursor; the piece itself is re-photographed every frame, so its turn and the
 * light sliding across it are real rather than a flat image being skewed.
 */
function HeroStage({ product, driftX, driftY, progress }: HeroStageProps) {
  const nav = usePieceNav();
  const { bagOpen } = useShop();
  const reduced = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const visual = useRef<ProductVisualHandle>(null);
  const inView = useInView(frame, { margin: '15% 0px' });

  const base = product.views[0];
  const still = useMemo(() => shotFor(product, product.defaults, base, 'burgundy'), [product, base]);
  const pose = useRef<Pose>(base);
  const idle = !inView || nav.activeId !== null || bagOpen || reduced;

  useAnimationFrame((time) => {
    if (idle) return;
    const yaw = base.yaw + Math.sin(time / 2400) * 6 + driftX.get() * 13;
    const pitch = base.pitch - driftY.get() * 7;
    pose.current = { yaw, pitch, zoom: base.zoom, panY: base.panY };
    visual.current?.draw({ ...still, yaw, pitch, glintX: driftX.get() * 0.9, glintY: -driftY.get() * 0.9 });
  });

  const rotateX = useTransform(driftY, [-1, 1], [3.5, -3.5]);
  const rotateY = useTransform(driftX, [-1, 1], [-4.5, 4.5]);
  const panelY = useTransform(progress, [0, 1], [0, 64]);
  const sheenX = useTransform(driftX, [-1, 1], ['-28%', '28%']);
  const sheenY = useTransform(driftY, [-1, 1], ['-18%', '18%']);
  const pieceX = useTransform(driftX, [-1, 1], [-16, 16]);
  const pieceY = useTransform([driftY, progress], ([y, p]: number[]) => y * 10 - p * 72);
  const captionX = useTransform(driftX, [-1, 1], [9, -9]);
  const captionY = useTransform(driftY, [-1, 1], [6, -6]);

  const pick = () => nav.open(product.id, 'hero', pose.current);

  return (
    <div
      ref={frame}
      className="relative mx-auto w-full max-w-[26rem] sm:max-w-[30rem] lg:col-span-5 lg:mr-0 lg:max-w-[34rem]"
      style={{ perspective: 1400 }}
    >
      <motion.div
        className="relative aspect-[4/5]"
        style={{ rotateX, rotateY, y: panelY, transformStyle: 'preserve-3d' }}
      >
        <motion.div
          aria-hidden
          className="absolute inset-0 translate-x-3 translate-y-4 bg-camel md:translate-x-5 md:translate-y-6"
          style={{ borderRadius: STAGE_SHAPE }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.7 }}
        />

        <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: STAGE_SHAPE }}>
          <motion.div
            className="absolute inset-0 bg-burgundy"
            initial={{ y: '101%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
          >
            <motion.div
              aria-hidden
              className="absolute -inset-1/4 bg-[radial-gradient(closest-side,rgb(250_246_240/0.17),transparent)]"
              style={{ x: sheenX, y: sheenY }}
            />
          </motion.div>
        </div>

        <motion.div
          className="absolute top-[44%] left-1/2 aspect-square w-[112%] -translate-1/2"
          style={{ x: pieceX, y: pieceY, z: 60 }}
        >
          <motion.div
            className="relative size-full"
            initial={{ opacity: 0, scale: 0.86, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.4, ease: EASE, delay: 0.75 }}
          >
            <span
              aria-hidden
              className={cn(
                'absolute inset-x-[30%] bottom-[9%] h-[6%] rounded-[50%] bg-black/45 blur-xl',
                !reduced && 'animate-ground',
              )}
            />
            <div className={cn('size-full', !reduced && 'animate-levitate')}>
              <motion.div layoutId={visualId(product.id, 'hero')} className="size-full" transition={TIMING.layout}>
                <ProductVisual ref={visual} shot={still} label={pictureLabel(product, product.defaults)} />
              </motion.div>
            </div>
            {/* A second, pointer-only way in. Keyboard and screen-reader users have the button in the caption. */}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={pick}
              className="absolute inset-[20%] cursor-pointer rounded-full"
            />
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute bottom-6 -left-2 md:bottom-10 md:-left-10"
          style={{ x: captionX, y: captionY, z: 90 }}
        >
          <motion.div
            className="flex items-center gap-5 rounded-chip bg-ivory py-3 pr-3 pl-5 shadow-float hairline"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...TIMING.enter, delay: 1.35 }}
          >
            <div>
              <p className="font-display text-[1.125rem] leading-tight font-medium">{product.name}</p>
              <p className="type-label mt-0.5">From {formatPrice(product.basePrice)}</p>
            </div>
            <button
              type="button"
              onClick={pick}
              aria-label={`View ${product.name}`}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-ivory transition-transform duration-500 ease-lux hover:scale-110"
            >
              <ArrowUpRightIcon />
            </button>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
