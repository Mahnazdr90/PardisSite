import type { Category, Product } from './types';

/** No 3D product samples are currently published on the site. */
export const PRODUCTS: Product[] = [];

export const CATEGORIES: Array<{ id: Category; label: string }> = [
  { id: 'rings', label: 'انگشتر' },
  { id: 'necklaces', label: 'گردنبند' },
  { id: 'earrings', label: 'گوشواره' },
  { id: 'bracelets', label: 'دستبند' },
];

const BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));

export function findProduct(id: string | null | undefined): Product | undefined {
  return id ? BY_ID.get(id) : undefined;
}