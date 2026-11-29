import { createContext, use } from 'react';
import type { Pose } from '@/studio/types';

/**
 * Opening and closing a piece. A piece remembers where it was opened from, so
 * its picture can travel from that exact element into the stage and back.
 */

/**
 * Where a piece was opened from: a card on the homepage, a card on a
 * collection's page, or a result in search (which has no card to grow out of).
 */
export type Origin = 'grid' | 'collection' | 'search';

export interface PieceNav {
  /** The piece that is open, if any. */
  activeId: string | null;
  /** `pose` is how the piece was sitting when it was picked up. */
  open(productId: string, origin: Origin, pose?: Pose): void;
  close(): void;
}

export const PieceNavContext = createContext<PieceNav | null>(null);

export function usePieceNav(): PieceNav {
  const nav = use(PieceNavContext);
  if (!nav) throw new Error('usePieceNav must be used inside the storefront.');
  return nav;
}

/** Shared-element ids. The same id on a card and on the stage is what links them. */
export const visualId = (productId: string, origin: Origin) => `visual:${origin}:${productId}`;
export const tileId = (productId: string, origin: Origin) => `tile:${origin}:${productId}`;
