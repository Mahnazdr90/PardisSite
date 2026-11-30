import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { ArrowLeftIcon, PauseIcon, PlayIcon } from '@/components/ui/icons';
import { MaskedText } from '@/components/ui/MaskedText';
import { cn } from '@/lib/cn';
import { BASE_PATH } from '@/lib/route';
import { useCollectionNav } from '@/state/CollectionNav';
import { usePieceNav } from '@/state/PieceNav';

/**
 * The atelier film: a pencil sketch becomes a wax model, then the finished
 * piece. 20 seconds, 16:9, looped. The poster is its first frame.
 */
const FILM = {
  src: `${BASE_PATH}/media/atelier-film.mp4`,
  poster: `${BASE_PATH}/media/atelier-film-poster.webp`,
};

/** Seconds spent fading to dark before the loop point and back up after it, so the jump back to the sketch is not a hard cut. */
const DIP_OUT = 0.8;
const DIP_IN = 0.6;

/**
 * "هنر، در جزئیات شکل می‌گیرد.": a full-width band, as in the design, with the
 * atelier film running behind the words in place of the design's still of a
 * craftsman's hands. A shade on the start side keeps the words readable.
 */
export function ArtSection() {
  const frame = useRef<HTMLDivElement>(null);
  const film = useFilm(frame);
  const scrollTo = useScrollTo();

  const toStory = (event: MouseEvent) => {
    event.preventDefault();
    scrollTo('#story');
  };

  return (
    <section
      aria-labelledby="art-title"
      className="on-dark relative isolate h-[30rem] overflow-hidden bg-[#0f0603] text-petal md:h-[min(38rem,72svh)]"
    >
      <div ref={frame} className="absolute inset-0">
        <video
          ref={film.video}
          src={FILM.src}
          poster={FILM.poster}
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          aria-hidden
          onPlaying={() => film.setPlaying(true)}
          onPause={() => film.setPlaying(false)}
          className="absolute inset-0 size-full object-cover"
        />
        <motion.div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: film.dip }} />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 from-black/85 via-black/50 via-35% to-transparent to-75% ltr:bg-linear-to-r rtl:bg-linear-to-l"
      />

      <div className="relative mx-auto flex h-full max-w-[1440px] items-center px-6 md:px-12 lg:px-24">
        <div>
          <MaskedText as="h2" id="art-title" lines={['هنر،', 'در جزئیات شکل می‌گیرد.']} className="type-statement font-medium" inView />
          <a href="#story" onClick={toStory} className="group mt-8 inline-flex items-center gap-3 text-[1.0625rem] font-medium">
            <span className="link-underline">روایت پردیس</span>
            <ArrowLeftIcon className="transition-transform duration-500 ease-lux group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1" />
          </a>
        </div>
      </div>

      <FilmToggle
        playing={film.playing}
        progress={film.progress}
        onToggle={film.toggle}
        className="absolute end-4 bottom-4 md:end-8 md:bottom-6"
      />
    </section>
  );
}

interface Film {
  video: RefObject<HTMLVideoElement | null>;
  playing: boolean;
  setPlaying(playing: boolean): void;
  toggle(): void;
  /** Opacity of the dark veil drawn over the loop point. */
  dip: MotionValue<number>;
  /** How far through the film it is, 0..1. */
  progress: MotionValue<number>;
}

/**
 * Plays the film while most of it is on screen and no piece or collection
 * page covers it. It starts on its own unless the visitor prefers reduced
 * motion; the button overrides either way.
 */
function useFilm(frame: RefObject<HTMLElement | null>): Film {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const pieces = usePieceNav();
  const collections = useCollectionNav();
  const onScreen = useInView(frame, { amount: 0.35 });
  /** The visitor's own choice from the button. Until they make one, the default applies. */
  const [choice, setChoice] = useState<'play' | 'pause' | null>(null);
  const [playing, setPlaying] = useState(false);
  const dip = useMotionValue(0);
  const progress = useMotionValue(0);
  const last = useRef(0);
  const wrapped = useRef(false);

  const wanted = choice ? choice === 'play' : !reduced;
  const run = wanted && onScreen && pieces.activeId === null && collections.activeId === null;

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!run) {
      element.pause();
      return;
    }
    element.play().catch((error: unknown) => {
      // Autoplay refused (an iPhone in Low Power Mode, for one): keep the poster and show the play button.
      if (error instanceof DOMException && error.name === 'NotAllowedError') setChoice('pause');
    });
  }, [run]);

  useAnimationFrame(() => {
    const element = video.current;
    if (!element || element.paused || !element.duration) return;
    const time = element.currentTime;
    const length = element.duration;
    if (time + 1 < last.current) wrapped.current = true;
    last.current = time;
    progress.set(time / length);
    if (time > length - DIP_OUT) dip.set((time - (length - DIP_OUT)) / DIP_OUT);
    else if (wrapped.current && time < DIP_IN) dip.set(1 - time / DIP_IN);
    else {
      dip.set(0);
      wrapped.current = false;
    }
  });

  return { video, playing, setPlaying, toggle: () => setChoice(playing ? 'pause' : 'play'), dip, progress };
}

interface FilmToggleProps {
  playing: boolean;
  progress: MotionValue<number>;
  onToggle(): void;
  className?: string;
}

/** Pause and play, with the film's progress drawn round the edge. Dark, so it reads on the bright and the dark half. */
function FilmToggle({ playing, progress, onToggle, className }: FilmToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'توقف ویدیو' : 'پخش ویدیو'}
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full bg-black/45 text-petal backdrop-blur-md transition-colors duration-300 hover:bg-black/65',
        className,
      )}
    >
      <svg aria-hidden viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90">
        <circle cx="22" cy="22" r="21" fill="none" stroke="currentColor" strokeOpacity="0.25" />
        <motion.circle cx="22" cy="22" r="21" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ pathLength: progress }} />
      </svg>
      {playing ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
    </button>
  );
}
