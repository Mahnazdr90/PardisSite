import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { cn } from '@/lib/cn';
import { Glyph } from './Glyph';
import type { Shot } from './types';
import { useStudio } from './useStudio';

export interface ProductVisualHandle {
  /** Redraws immediately at draft quality; a final-quality pass follows once the motion settles. */
  draw(shot: Shot): void;
}

interface ProductVisualProps {
  shot: Shot;
  /** Read out in place of the picture. */
  label: string;
  className?: string;
  /** Skip the fade-in and draw on the first frame. For pictures that continue a transition. */
  instant?: boolean;
  ref?: Ref<ProductVisualHandle>;
}

const SETTLE_MS = 140;

/**
 * One product picture: a canvas the studio draws into. It fills its parent,
 * redraws when its size or shot changes, and can be driven frame by frame
 * through its handle while a piece is being turned.
 */
export function ProductVisual({ shot, label, className, instant = false, ref }: ProductVisualProps) {
  const studio = useStudio();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(shot);
  const settle = useRef(0);
  const [ready, setReady] = useState(false);

  const paint = useCallback(
    (next: Shot, mode: 'live' | 'still') => {
      latest.current = next;
      const target = canvas.current;
      if (!studio || !target) return;
      const done = () => setReady(true);
      window.clearTimeout(settle.current);
      if (mode === 'still') {
        studio.request(target, next, done);
        return;
      }
      if (studio.draw(target, next, 'draft')) done();
      settle.current = window.setTimeout(() => studio.request(target, latest.current, done), SETTLE_MS);
    },
    [studio],
  );

  useImperativeHandle(ref, () => ({ draw: (next) => paint(next, 'live') }), [paint]);

  // Keep the canvas backing store matched to its box, and repaint when it changes.
  useLayoutEffect(() => {
    const box = frame.current;
    const target = canvas.current;
    if (!box || !target) return;

    let first = true;
    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(box.clientWidth * ratio);
      const height = Math.round(box.clientHeight * ratio);
      if (!first && width === target.width && height === target.height) return;
      target.width = width;
      target.height = height;
      paint(latest.current, first && !instant ? 'still' : 'live');
      first = false;
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    const release = studio?.onInvalidate(() => paint(latest.current, 'still'));
    return () => {
      observer.disconnect();
      release?.();
      window.clearTimeout(settle.current);
      studio?.cancel(target);
    };
  }, [paint, instant, studio]);

  useEffect(() => {
    if (latest.current !== shot) paint(shot, 'still');
  }, [shot, paint]);

  const shown = ready || instant;

  return (
    <div ref={frame} role="img" aria-label={label} className={cn('relative size-full', className)}>
      {studio === null ? (
        <Glyph model={shot.model} />
      ) : (
        <>
          {!shown && (
            <span
              aria-hidden
              className="absolute top-1/2 left-1/2 size-1/4 -translate-1/2 animate-shimmer rounded-full bg-ink/6"
            />
          )}
          <canvas
            ref={canvas}
            aria-hidden
            className={cn(
              'absolute inset-0 size-full',
              !instant && 'transition-opacity duration-700 ease-lux',
              shown ? 'opacity-100' : 'opacity-0',
            )}
          />
        </>
      )}
    </div>
  );
}
