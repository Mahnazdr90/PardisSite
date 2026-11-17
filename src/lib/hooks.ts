import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import type { MotionValue } from 'motion/react';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Moves focus into an overlay while it is open, and hands it back afterwards.
 *
 * This has to be a layout effect: the page behind turns inert in the same
 * commit, and the browser drops focus from inert content before a passive
 * effect would get to see which element had it.
 */
export function useOverlayFocus(ref: RefObject<HTMLElement | null>, active: boolean) {
  const returnTo = useRef<HTMLElement | null>(null);
  const open = useRef(active);

  useLayoutEffect(() => {
    open.current = active;
  });

  useLayoutEffect(() => {
    if (!active) return;
    const focused = document.activeElement;
    if (!returnTo.current && focused instanceof HTMLElement && !ref.current?.contains(focused)) {
      returnTo.current = focused;
    }
    ref.current?.focus({ preventScroll: true });

    return () => {
      // After the commit, so whatever was inert behind the overlay is focusable again.
      queueMicrotask(() => {
        // Development re-runs effects once on mount; the overlay is still open then, so leave focus alone.
        if (open.current && ref.current?.isConnected) return;
        const target = returnTo.current;
        returnTo.current = null;
        if (target?.isConnected) target.focus({ preventScroll: true });
      });
    };
  }, [active, ref]);
}

export function useEscape(handler: () => void, active = true) {
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handler();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handler, active]);
}

/** Runs `callback` at most once per frame whenever any of the motion values changes. */
export function useOnFrameChange(values: MotionValue<number>[], callback: () => void) {
  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        callback();
      });
    };
    const stops = values.map((value) => value.on('change', schedule));
    return () => {
      stops.forEach((stop) => stop());
      cancelAnimationFrame(frame);
    };
    // `values` is deliberately left out: the list is fixed for the life of the owning component.
  }, [callback]);
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
