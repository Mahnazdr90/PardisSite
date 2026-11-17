import { useSyncExternalStore } from 'react';

/**
 * A two-state router on the URL hash: the storefront, or one piece open
 * (#/piece/solene). It gives every piece a shareable link and makes the
 * browser's Back button close the piece.
 */

const PIECE = /^#\/piece\/([a-z0-9-]+)$/;

/** True while the open piece was reached from inside the app, so closing can step back. */
let pushed = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('hashchange', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('hashchange', listener);
  };
}

window.addEventListener('hashchange', () => {
  if (!PIECE.test(window.location.hash)) pushed = false;
});

export function useRoute(): { productId: string | null } {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return { productId: PIECE.exec(hash)?.[1] ?? null };
}

export const navigate = {
  open(productId: string) {
    pushed = true;
    window.location.hash = `/piece/${productId}`;
  },
  close() {
    if (pushed) {
      pushed = false;
      window.history.back();
      return;
    }
    // Arrived on a deep link: there is nothing of ours to go back to.
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    listeners.forEach((listener) => listener());
  },
};
