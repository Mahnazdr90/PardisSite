import { ReactLenis, useLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, type ReactNode } from 'react';

interface SmoothScrollProps {
  children: ReactNode;
  /** True while an overlay is open: the page behind must not scroll. */
  locked: boolean;
}

/**
 * Inertia scrolling for the page (Lenis drives the real scroll position, so
 * scroll-linked motion and anchors keep working). People who ask for reduced
 * motion get native scrolling instead.
 */
export function SmoothScroll({ children, locked }: SmoothScrollProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <>
        <NativeLock locked={locked} />
        {children}
      </>
    );
  }

  return (
    <ReactLenis root options={{ lerp: 0.1, wheelMultiplier: 0.9 }}>
      <LenisLock locked={locked} />
      {children}
    </ReactLenis>
  );
}

function LenisLock({ locked }: { locked: boolean }) {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }, [lenis, locked]);
  return null;
}

function NativeLock({ locked }: { locked: boolean }) {
  useEffect(() => {
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [locked]);
  return null;
}

/** Scrolls to a section, clearing the fixed header. */
export function useScrollTo() {
  const lenis = useLenis();
  return useCallback(
    (selector: string) => {
      const target = document.querySelector<HTMLElement>(selector);
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, { offset: -72, duration: 1.5, easing: (t) => 1 - (1 - t) ** 4, force: true });
      } else {
        target.scrollIntoView({ block: 'start' });
      }
    },
    [lenis],
  );
}
