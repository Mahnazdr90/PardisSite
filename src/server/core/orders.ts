import type { Role } from './accounts';
import { database, transaction } from './database.ts';

export type OrderStatus = 'pending' | 'approved';

export interface OrderItem {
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

export interface Order {
  id: number;
  userId: number;
  status: OrderStatus;
  createdAt: string;
  approvedAt: string | null;
  customerName?: string;
  mobile?: string;
  role?: Role;
  items: OrderItem[];
}

export interface UserMessage {
  id: number;
  orderId: number;
  body: string;
  createdAt: string;
}

interface OrderRow {
  id: number;
  user_id: number;
  status: OrderStatus;
  created_at: string;
  approved_at: string | null;
  customer_name?: string;
  mobile?: string;
  role?: Role;
}

interface OrderItemRow {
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

function orderItems(orderId: number): OrderItem[] {
  const rows = database()
    .prepare(
      `SELECT id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description
       FROM order_items WHERE order_id = ? ORDER BY id`,
    )
    .all(orderId) as unknown as OrderItemRow[];
  return rows.map((row) => ({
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
  }));
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    createdAt: row.created_at,
    approvedAt: row.approved_at,
    ...(row.customer_name ? { customerName: row.customer_name } : {}),
    ...(row.mobile ? { mobile: row.mobile } : {}),
    ...(row.role ? { role: row.role } : {}),
    items: orderItems(row.id),
  };
}

/** Turn the user's current cart into a pending order and clear the cart atomically. */
export function submitCartAsOrder(userId: number): number | null {
  const db = database();
  return transaction(db, () => {
    const cart = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(userId) as { id: number } | undefined;
    if (!cart) return null;
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM cart_items WHERE cart_id = ?').get(cart.id) as { count: number };
    if (count === 0) return null;

    const created = db.prepare("INSERT INTO orders (user_id, status) VALUES (?, 'pending')").run(userId);
    const orderId = Number(created.lastInsertRowid);
    db.prepare(
      `INSERT INTO order_items (order_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description)
       SELECT ?, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description
       FROM cart_items WHERE cart_id = ?`,
    ).run(orderId, cart.id);
    db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);
    db.prepare("UPDATE carts SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(cart.id);
    return orderId;
  });
}

export function listOrdersForUser(userId: number): Order[] {
  const rows = database()
    .prepare('SELECT id, user_id, status, created_at, approved_at FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(userId) as unknown as OrderRow[];
  return rows.map(toOrder);
}

export function listOrdersForAdmin(): Order[] {
  const rows = database()
    .prepare(
      `SELECT o.id, o.user_id, o.status, o.created_at, o.approved_at,
              u.full_name AS customer_name, u.mobile, u.role
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY CASE o.status WHEN 'pending' THEN 0 ELSE 1 END, o.created_at DESC, o.id DESC`,
    )
    .all() as unknown as OrderRow[];
  return rows.map(toOrder);
}

/** Approve once and persist an in-panel message for the customer in the same transaction. */
export function approveOrder(orderId: number): boolean {
  const db = database();
  return transaction(db, () => {
    const order = db.prepare("SELECT id, user_id FROM orders WHERE id = ? AND status = 'pending'").get(orderId) as
      | { id: number; user_id: number }
      | undefined;
    if (!order) return false;

    const result = db
      .prepare("UPDATE orders SET status = 'approved', approved_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND status = 'pending'")
      .run(order.id);
    if (result.changes !== 1) return false;

    db.prepare('INSERT INTO user_messages (user_id, order_id, body) VALUES (?, ?, ?)').run(
      order.user_id,
      order.id,
      `سفارش شمارهٔ ${order.id} توسط مدیر تأیید شد.`,
    );
    return true;
  });
}

export function listMessagesForUser(userId: number): UserMessage[] {
  const rows = database()
    .prepare('SELECT id, order_id, body, created_at FROM user_messages WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 20')
    .all(userId) as unknown as Array<{ id: number; order_id: number; body: string; created_at: string }>;
  return rows.map((row) => ({ id: row.id, orderId: row.order_id, body: row.body, createdAt: row.created_at }));
}

export function latestMessageIdForUser(userId: number): number {
  const row = database().prepare('SELECT COALESCE(MAX(id), 0) AS id FROM user_messages WHERE user_id = ?').get(userId) as { id: number };
  return row.id;
}

export function listMessagesAfterForUser(userId: number, afterId: number): UserMessage[] {
  const rows = database()
    .prepare(
      'SELECT id, order_id, body, created_at FROM user_messages WHERE user_id = ? AND id > ? ORDER BY id ASC LIMIT 20',
    )
    .all(userId, afterId) as unknown as Array<{ id: number; order_id: number; body: string; created_at: string }>;
  return rows.map((row) => ({ id: row.id, orderId: row.order_id, body: row.body, createdAt: row.created_at }));
}
