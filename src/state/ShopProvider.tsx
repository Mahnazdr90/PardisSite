import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { findProduct } from '@/data/products';
import type { Category, Product } from '@/data/types';

/**
 * What a visitor builds up while browsing: the pieces they have saved, the
 * catalogue's filter, and whether the catalogue shows every piece or only the
 * newest. Saved pieces persist in the visitor's own browser (localStorage).
 * There is no bag: the site presents pieces and leads to an inquiry rather
 * than a checkout.
 */

const STORAGE_KEY = 'maison-aurele:v1';

export type Filter = 'all' | 'saved' | Category;

function restore(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    // Older visits also stored a bag; only the saved pieces carry over.
    const data = JSON.parse(raw) as { saved?: unknown };
    return Array.isArray(data.saved) ? data.saved.filter((id): id is string => typeof id === 'string' && !!findProduct(id)) : [];
  } catch {
    return [];
  }
}

function persist(savedIds: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ saved: savedIds }));
  } catch {
    // Private browsing or a full quota: saved pieces simply will not outlive the tab.
  }
}

interface Shop {
  saved: ReadonlySet<string>;
  toggleSaved(product: Product): void;

  filter: Filter;
  setFilter(filter: Filter): void;

  /** True once the catalogue lists every piece rather than the newest four. */
  showAll: boolean;
  setShowAll(showAll: boolean): void;

  /** The latest change, phrased for screen readers. */
  notice: string;
}

const ShopContext = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [showAll, setShowAll] = useState(false);
  const [notice, setNotice] = useState('');

  // Read once the page is running: pages are built ahead of time without the visitor's
  // storage, and the first render has to match that built page.
  useEffect(() => setSavedIds(restore()), []);

  const saved = useMemo(() => new Set(savedIds), [savedIds]);

  const toggleSaved = useCallback(
    (product: Product) => {
      const has = saved.has(product.id);
      setSavedIds((current) => {
        const next = has ? current.filter((id) => id !== product.id) : [...current, product.id];
        persist(next);
        return next;
      });
      setNotice(has ? `${product.name} از پسندیده‌ها برداشته شد.` : `${product.name} به پسندیده‌ها افزوده شد.`);
    },
    [saved],
  );

  const shop = useMemo<Shop>(
    () => ({ saved, toggleSaved, filter, setFilter, showAll, setShowAll, notice }),
    [saved, toggleSaved, filter, showAll, notice],
  );

  return <ShopContext value={shop}>{children}</ShopContext>;
}

export function useShop(): Shop {
  const shop = use(ShopContext);
  if (!shop) throw new Error('useShop must be used inside <ShopProvider>.');
  return shop;
}
