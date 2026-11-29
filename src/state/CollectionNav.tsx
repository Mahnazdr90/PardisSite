import { createContext, use } from 'react';

/** Opening and closing a collection's page. */
export interface CollectionNav {
  /** The collection whose page is open, if any. */
  activeId: string | null;
  /**
   * `fromCard`: opened from the collection's card in the row, so the card's photograph grows into the
   * page. From anywhere else the card may be out of sight, and the page's photograph fades in instead.
   */
  open(collectionId: string, fromCard?: boolean): void;
  close(): void;
}

export const CollectionNavContext = createContext<CollectionNav | null>(null);

export function useCollectionNav(): CollectionNav {
  const nav = use(CollectionNavContext);
  if (!nav) throw new Error('useCollectionNav must be used inside the storefront.');
  return nav;
}

/** Shared-element id: the cover photograph on a collection's card and on its page. */
export const coverId = (collectionId: string) => `cover:${collectionId}`;
