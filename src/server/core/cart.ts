import type { PhotoProduct } from '@/data/photo-products';
import { database, transaction } from './database.ts';

export interface CartItem {
  id: number;
  productId: string;
  collectionId: string;
  subcategory: string | null;
  code: string;
  version: string | null;
  weightGrams: number;
  image: string;
  quantity: number;
  description: string;
}

interface CartItemRow {
  id: number;
  product_id: string;
  collection_id: string;
  subcategory: string | null;
  code: string;
  version: string | null;
  weight_grams: number;
  image: string;
  quantity: number;
  description: string;
}

function toCartItem(row: CartItemRow): CartItem {
  return {
    id: row.id,
    productId: row.product_id,
    collectionId: row.collection_id,
    subcategory: row.subcategory,
    code: row.code,
    version: row.version,
    weightGrams: row.weight_grams,
    image: row.image,
    quantity: row.quantity,
    description: row.description,
  };
}

export function listCartItems(userId: number): CartItem[] {
  const db = database();
  const cart = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(userId) as { id: number } | undefined;
  if (!cart) return [];
  const rows = db
    .prepare(
      `SELECT id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description
       FROM cart_items WHERE cart_id = ? ORDER BY created_at DESC, id DESC`,
    )
    .all(cart.id) as unknown as CartItemRow[];
  return rows.map(toCartItem);
}

/** Add a catalog snapshot to the signed-in user's persistent cart. */
export function addCartItem(userId: number, product: PhotoProduct, quantity: number, description: string): void {
  const db = database();
  transaction(db, () => {
    db.prepare('INSERT INTO carts (user_id) VALUES (?) ON CONFLICT (user_id) DO NOTHING').run(userId);
    const cart = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(userId) as { id: number };
    db.prepare(
      `INSERT INTO cart_items (cart_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      cart.id,
      product.id,
      product.collectionId,
      product.subcategory,
      product.code,
      product.version,
      product.weightGrams,
      product.image,
      quantity,
      description,
    );
    db.prepare("UPDATE carts SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(cart.id);
  });
}

/** Update an item only when it belongs to this user's cart. */
export function updateCartItem(userId: number, itemId: number, quantity: number, description: string): boolean {
  const result = database()
    .prepare(
      `UPDATE cart_items SET quantity = ?, description = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ? AND cart_id IN (SELECT id FROM carts WHERE user_id = ?)`,
    )
    .run(quantity, description, itemId, userId);
  return result.changes === 1;
}

/** Remove an item only when it belongs to this user's cart. */
export function removeCartItem(userId: number, itemId: number): boolean {
  const result = database()
    .prepare('DELETE FROM cart_items WHERE id = ? AND cart_id IN (SELECT id FROM carts WHERE user_id = ?)')
    .run(itemId, userId);
  return result.changes === 1;
}
