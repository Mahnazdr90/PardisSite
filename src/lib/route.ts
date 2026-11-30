import { usePathname } from 'next/navigation';

/**
 * Page addresses. Collection and piece pages open over the homepage in a
 * stack: a collection (/collections/rings/), a piece (/pieces/solene/), or a
 * piece opened from a collection (/collections/rings/pieces/solene/). Every
 * one is also a real page of its own, built ahead of time, so it can be
 * shared, bookmarked and found by search engines. The browser's Back button
 * closes the page on top.
 *
 * Opening a page changes the address with the browser's own history, which
 * Next.js follows without leaving the page: the homepage stays where it was
 * underneath, so a photograph can fly from its card into the page and back.
 */

export interface Route {
  collectionId: string | null;
  productId: string | null;
}

/** The subfolder the site is built for (BASE_PATH when building), or '' at the top of its address. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const ROUTE = /^\/(?:collections\/([a-z0-9-]+)\/?)?(?:pieces\/([a-z0-9-]+)\/?)?$/;

/** Reads a path within the site, without the subfolder. */
export function parse(pathname: string | null): Route {
  const match = ROUTE.exec(pathname || '/');
  return { collectionId: match?.[1] ?? null, productId: match?.[2] ?? null };
}

/** The address of a page as a visitor sees it, subfolder included. Pages are folders, so it ends in a slash. */
export function hrefOf(route: Route): string {
  const path = [
    route.collectionId && `collections/${route.collectionId}`,
    route.productId && `pieces/${route.productId}`,
  ].filter(Boolean);
  return `${BASE_PATH}/${path.length > 0 ? `${path.join('/')}/` : ''}`;
}

export const collectionHref = (collectionId: string) => hrefOf({ collectionId, productId: null });

/** A piece's own address. A piece opened from a collection also has one under the collection. */
export const pieceHref = (productId: string) => hrefOf({ collectionId: null, productId });

export function useRoute(): Route {
  return parse(usePathname());
}

function current(): Route {
  const path = window.location.pathname;
  return parse(BASE_PATH && path.startsWith(BASE_PATH) ? path.slice(BASE_PATH.length) || '/' : path);
}

/**
 * How many of the site's own pages lie under this one in the browser's
 * history. Each entry carries its own count (Next.js keeps it beside its own
 * bookkeeping), so it stays right whichever way the visitor moves.
 */
function depth(): number {
  const state: unknown = window.history.state;
  return typeof state === 'object' && state !== null && 'depth' in state && typeof state.depth === 'number'
    ? state.depth
    : 0;
}

function push(route: Route) {
  window.history.pushState({ depth: depth() + 1 }, '', hrefOf(route));
}

export const navigate = {
  openCollection(collectionId: string) {
    push({ collectionId, productId: null });
  },
  /** A piece opens over whatever is showing: the homepage, or a collection. */
  openPiece(productId: string) {
    push({ collectionId: current().collectionId, productId });
  },
  /** Closes the page on top. */
  close() {
    if (depth() > 0) {
      window.history.back();
      return;
    }
    // Arrived on a link: there is nothing of ours to go back to, so step up in place.
    const { collectionId, productId } = current();
    window.history.replaceState({ depth: 0 }, '', hrefOf({ collectionId: productId ? collectionId : null, productId: null }));
  },
};
