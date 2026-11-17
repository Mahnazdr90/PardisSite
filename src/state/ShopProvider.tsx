import { createContext, use, useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { findProduct } from '@/data/products';
import { priceOf, selectionKey } from '@/data/shop';
import type { Category, Product, Selection } from '@/data/types';

/**
 * Everything a shopper builds up: the bag, saved pieces and the collection
 * filter. The bag and saved pieces persist in localStorage.
 */

const STORAGE_KEY = 'maison-aurele:v1';
export const MAX_QUANTITY = 9;

export type Filter = 'all' | 'saved' | Category;

interface StoredLine {
  key: string;
  productId: string;
  selection: Selection;
  quantity: number;
}

export interface BagLine extends StoredLine {
  product: Product;
  unitPrice: number;
}

interface Persisted {
  bag: StoredLine[];
  saved: string[];
}

type Action =
  | { type: 'add'; line: StoredLine }
  | { type: 'quantity'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'toggleSaved'; productId: string };

const EMPTY: Persisted = { bag: [], saved: [] };

function restore(): Persisted {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const data = JSON.parse(raw) as Partial<Persisted>;
    const bag = Array.isArray(data.bag) ? data.bag : [];
    const saved = Array.isArray(data.saved) ? data.saved : [];
    return {
      bag: bag.filter(
        (line) =>
          line &&
          typeof line.key === 'string' &&
          typeof line.selection === 'object' &&
          line.quantity > 0 &&
          findProduct(line.productId),
      ),
      saved: saved.filter((id) => findProduct(id)),
    };
  } catch {
    return EMPTY;
  }
}

function reducer(state: Persisted, action: Action): Persisted {
  switch (action.type) {
    case 'add': {
      const existing = state.bag.find((line) => line.key === action.line.key);
      if (!existing) return { ...state, bag: [action.line, ...state.bag] };
      return {
        ...state,
        bag: state.bag.map((line) =>
          line === existing ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + 1) } : line,
        ),
      };
    }
    case 'quantity':
      return {
        ...state,
        bag: state.bag.map((line) =>
          line.key === action.key ? { ...line, quantity: Math.min(MAX_QUANTITY, Math.max(1, action.quantity)) } : line,
        ),
      };
    case 'remove':
      return { ...state, bag: state.bag.filter((line) => line.key !== action.key) };
    case 'toggleSaved':
      return {
        ...state,
        saved: state.saved.includes(action.productId)
          ? state.saved.filter((id) => id !== action.productId)
          : [...state.saved, action.productId],
      };
  }
}

interface Shop {
  lines: BagLine[];
  count: number;
  subtotal: number;
  add(product: Product, selection: Selection): void;
  setQuantity(key: string, quantity: number): void;
  remove(line: BagLine): void;

  saved: ReadonlySet<string>;
  toggleSaved(product: Product): void;

  filter: Filter;
  setFilter(filter: Filter): void;

  bagOpen: boolean;
  openBag(): void;
  closeBag(): void;

  /** The latest change, phrased for screen readers. */
  notice: string;
}

const ShopContext = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, restore);
  const [filter, setFilter] = useState<Filter>('all');
  const [bagOpen, setBagOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private browsing or a full quota: the bag simply will not outlive the tab.
    }
  }, [state]);

  const lines = useMemo(
    () =>
      state.bag.flatMap((line) => {
        const product = findProduct(line.productId);
        return product ? [{ ...line, product, unitPrice: priceOf(product, line.selection) }] : [];
      }),
    [state.bag],
  );
  const saved = useMemo(() => new Set(state.saved), [state.saved]);

  const add = useCallback((product: Product, selection: Selection) => {
    dispatch({
      type: 'add',
      line: { key: selectionKey(product, selection), productId: product.id, selection, quantity: 1 },
    });
    setNotice(`${product.name} added to your bag.`);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => dispatch({ type: 'quantity', key, quantity }), []);

  const remove = useCallback((line: BagLine) => {
    dispatch({ type: 'remove', key: line.key });
    setNotice(`${line.product.name} removed from your bag.`);
  }, []);

  const toggleSaved = useCallback(
    (product: Product) => {
      dispatch({ type: 'toggleSaved', productId: product.id });
      setNotice(saved.has(product.id) ? `${product.name} removed from saved.` : `${product.name} saved.`);
    },
    [saved],
  );

  const openBag = useCallback(() => setBagOpen(true), []);
  const closeBag = useCallback(() => setBagOpen(false), []);

  const shop = useMemo<Shop>(
    () => ({
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      add,
      setQuantity,
      remove,
      saved,
      toggleSaved,
      filter,
      setFilter,
      bagOpen,
      openBag,
      closeBag,
      notice,
    }),
    [lines, add, setQuantity, remove, saved, toggleSaved, filter, bagOpen, openBag, closeBag, notice],
  );

  return <ShopContext value={shop}>{children}</ShopContext>;
}

export function useShop(): Shop {
  const shop = use(ShopContext);
  if (!shop) throw new Error('useShop must be used inside <ShopProvider>.');
  return shop;
}
