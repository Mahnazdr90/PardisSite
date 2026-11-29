import { useSyncExternalStore } from 'react';

/**
 * A small router on the URL hash. Pages open over the storefront in a stack:
 * a collection (#/collection/rings), a piece (#/piece/solene), or a piece
 * opened from a collection (#/collection/rings/piece/solene). Every page has a
 * shareable link, and the browser's Back button closes the one on top.
 */

export interface Route {
  collectionId: string | null;
  productId: string | null;
}

const ROUTE = /^#\/(?:collection\/([a-z0-9-]+)\/?)?(?:piece\/([a-z0-9-]+))?$/;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('hashchange', listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('hashchange', listener);
    window.removeEventListener('popstate', listener);
  };
}

function parse(hash: string): Route {
  const match = ROUTE.exec(hash);
  return { collectionId: match?.[1] ?? null, productId: match?.[2] ?? null };
}

function addressOf(route: Route): string {
  const path = [
    route.collectionId && `collection/${route.collectionId}`,
    route.productId && `piece/${route.productId}`,
  ].filter(Boolean);
  return path.length > 0 ? `#/${path.join('/')}` : window.location.pathname + window.location.search;
}

/**
 * How many of the site's own pages lie under this one in the browser's
 * history. Each entry carries its own count, so it stays right whichever way
 * the visitor moves through history.
 */
function depth(): number {
  const state: unknown = window.history.state;
  return typeof state === 'object' && state !== null && 'depth' in state && typeof state.depth === 'number'
    ? state.depth
    : 0;
}

function push(route: Route) {
  window.history.pushState({ depth: depth() + 1 }, '', addressOf(route));
  notify();
}

export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, () => window.location.hash));
}

export const navigate = {
  openCollection(collectionId: string) {
    push({ collectionId, productId: null });
  },
  /** A piece opens over whatever is showing: the storefront, or a collection. */
  openPiece(productId: string) {
    push({ collectionId: parse(window.location.hash).collectionId, productId });
  },
  /** Closes the page on top. */
  close() {
    if (depth() > 0) {
      window.history.back();
      return;
    }
    // Arrived on a link: there is nothing of ours to go back to, so step up in place.
    const { collectionId, productId } = parse(window.location.hash);
    window.history.replaceState({ depth: 0 }, '', addressOf({ collectionId: productId ? collectionId : null, productId: null }));
    notify();
  },
};
