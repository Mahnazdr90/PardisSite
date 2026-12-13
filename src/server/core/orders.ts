import type { Role } from './accounts';
import { database, transaction } from './database.ts';

export const ORDER_STATUS_LABELS = {
  pending: 'در انتظار بررسی',
  changes_requested: 'نیازمند اصلاح',
  approved: 'تأییدشده',
  preparing: 'در حال آماده‌سازی',
  shipped: 'ارسال‌شده',
  delivered: 'تحویل‌شده',
  rejected: 'ردشده',
  cancelled: 'لغوشده',
  superseded: 'جایگزین‌شده با نسخهٔ اصلاحی',
} as const;

export type OrderStatus = keyof typeof ORDER_STATUS_LABELS;
export type AdminOrderStatus = Exclude<OrderStatus, 'pending' | 'superseded'>;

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

export interface OrderStatusChange {
  id: number;
  fromStatus: OrderStatus | null;
  status: OrderStatus;
  actorName: string;
  note: string;
  createdAt: string;
}

export interface Order {
  id: number;
  userId: number;
  status: OrderStatus;
  createdAt: string;
  approvedAt: string | null;
  replacesOrderId: number | null;
  customerName?: string;
  mobile?: string;
  role?: Role;
  items: OrderItem[];
  history: OrderStatusChange[];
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
  replaces_order_id: number | null;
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

interface HistoryRow {
  id: number;
  from_status: OrderStatus | null;
  status: OrderStatus;
  actor_name: string;
  note: string;
  created_at: string;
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

function orderHistory(orderId: number): OrderStatusChange[] {
  const rows = database()
    .prepare(
      `SELECT id, from_status, status, actor_name, note, created_at
       FROM order_status_history WHERE order_id = ? ORDER BY created_at, id`,
    )
    .all(orderId) as unknown as HistoryRow[];
  return rows.map((row) => ({
    id: row.id,
    fromStatus: row.from_status,
    status: row.status,
    actorName: row.actor_name,
    note: row.note,
    createdAt: row.created_at,
  }));
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    createdAt: row.created_at,
    approvedAt: row.approved_at,
    replacesOrderId: row.replaces_order_id,
    ...(row.customer_name ? { customerName: row.customer_name } : {}),
    ...(row.mobile ? { mobile: row.mobile } : {}),
    ...(row.role ? { role: row.role } : {}),
    items: orderItems(row.id),
    history: orderHistory(row.id),
  };
}

export type SubmitOrderResult = { orderId: number } | { problem: 'empty' | 'revision-stale' };

/** Turn the user's cart into an order, preserving an earlier order when this is a requested revision. */
export function submitCartAsOrder(userId: number, actorName: string): SubmitOrderResult {
  const db = database();
  return transaction(db, () => {
    const cart = db.prepare('SELECT id, revising_order_id FROM carts WHERE user_id = ?').get(userId) as
      | { id: number; revising_order_id: number | null }
      | undefined;
    if (!cart) return { problem: 'empty' };
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM cart_items WHERE cart_id = ?').get(cart.id) as { count: number };
    if (count === 0) return { problem: 'empty' };

    let replacedOrder: { id: number; status: OrderStatus } | undefined;
    if (cart.revising_order_id !== null) {
      replacedOrder = db
        .prepare("SELECT id, status FROM orders WHERE id = ? AND user_id = ? AND status = 'changes_requested'")
        .get(cart.revising_order_id, userId) as { id: number; status: OrderStatus } | undefined;
      if (!replacedOrder) {
        db.prepare("UPDATE carts SET revising_order_id = NULL WHERE id = ?").run(cart.id);
        return { problem: 'revision-stale' };
      }
    }

    const created = db
      .prepare("INSERT INTO orders (user_id, status, replaces_order_id) VALUES (?, 'pending', ?)")
      .run(userId, replacedOrder?.id ?? null);
    const orderId = Number(created.lastInsertRowid);
    db.prepare(
      `INSERT INTO order_items (order_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description)
       SELECT ?, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description
       FROM cart_items WHERE cart_id = ?`,
    ).run(orderId, cart.id);

    if (replacedOrder) {
      const result = db
        .prepare("UPDATE orders SET status = 'superseded' WHERE id = ? AND user_id = ? AND status = 'changes_requested'")
        .run(replacedOrder.id, userId);
      if (result.changes !== 1) return { problem: 'revision-stale' };
      db.prepare(
        `INSERT INTO order_status_history (order_id, from_status, status, actor_user_id, actor_name, note)
         VALUES (?, 'changes_requested', 'superseded', ?, ?, ?)`,
      ).run(replacedOrder.id, userId, actorName, `نسخهٔ اصلاح‌شدهٔ سفارش شمارهٔ ${orderId} ثبت شد.`);
      db.prepare('INSERT INTO order_notifications (user_id, order_id, body) VALUES (?, ?, ?)').run(
        userId,
        replacedOrder.id,
        `سفارش شمارهٔ ${replacedOrder.id} با نسخهٔ اصلاح‌شدهٔ شمارهٔ ${orderId} جایگزین شد.`,
      );
    }

    db.prepare(
      `INSERT INTO order_status_history (order_id, from_status, status, actor_user_id, actor_name, note)
       VALUES (?, NULL, 'pending', ?, ?, ?)`,
    ).run(
      orderId,
      userId,
      actorName,
      replacedOrder ? `نسخهٔ اصلاح‌شدهٔ سفارش شمارهٔ ${replacedOrder.id} برای بررسی مدیر ثبت شد.` : 'سفارش برای بررسی مدیر ثبت شد.',
    );
    db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);
    db.prepare("UPDATE carts SET revising_order_id = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(cart.id);
    return { orderId };
  });
}

export type StartRevisionResult = 'started' | 'not-editable' | 'cart-not-empty';

/** Copy a change-requested order into an empty cart so the customer can revise it and resubmit. */
export function startOrderRevision(userId: number, orderId: number): StartRevisionResult {
  const db = database();
  return transaction(db, () => {
    const order = db
      .prepare("SELECT id FROM orders WHERE id = ? AND user_id = ? AND status = 'changes_requested'")
      .get(orderId, userId) as { id: number } | undefined;
    if (!order) return 'not-editable';

    let cart = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(userId) as { id: number } | undefined;
    if (cart) {
      const { count } = db.prepare('SELECT COUNT(*) AS count FROM cart_items WHERE cart_id = ?').get(cart.id) as { count: number };
      if (count > 0) return 'cart-not-empty';
    } else {
      const created = db.prepare('INSERT INTO carts (user_id, revising_order_id) VALUES (?, ?)').run(userId, orderId);
      cart = { id: Number(created.lastInsertRowid) };
    }

    db.prepare(
      `INSERT INTO cart_items (cart_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description)
       SELECT ?, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description
       FROM order_items WHERE order_id = ? ORDER BY id`,
    ).run(cart.id, orderId);
    db.prepare("UPDATE carts SET revising_order_id = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(orderId, cart.id);
    return 'started';
  });
}

export function cartRevisionOrderId(userId: number): number | null {
  const row = database().prepare('SELECT revising_order_id FROM carts WHERE user_id = ?').get(userId) as
    | { revising_order_id: number | null }
    | undefined;
  return row?.revising_order_id ?? null;
}

export function listOrdersForUser(userId: number): Order[] {
  const rows = database()
    .prepare(
      'SELECT id, user_id, status, created_at, approved_at, replaces_order_id FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC',
    )
    .all(userId) as unknown as OrderRow[];
  return rows.map(toOrder);
}

export function listOrdersForAdmin(): Order[] {
  const rows = database()
    .prepare(
      `SELECT o.id, o.user_id, o.status, o.created_at, o.approved_at, o.replaces_order_id,
              u.full_name AS customer_name, u.mobile, u.role
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY CASE o.status
         WHEN 'pending' THEN 0 WHEN 'changes_requested' THEN 1 WHEN 'approved' THEN 2
         WHEN 'preparing' THEN 3 WHEN 'shipped' THEN 4 ELSE 5 END,
         o.created_at DESC, o.id DESC`,
    )
    .all() as unknown as OrderRow[];
  return rows.map(toOrder);
}

const ADMIN_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['approved', 'changes_requested', 'rejected', 'cancelled'],
  changes_requested: ['rejected', 'cancelled'],
  approved: ['preparing', 'cancelled'],
  preparing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  rejected: [],
  cancelled: [],
  superseded: [],
};

function notificationBody(orderId: number, status: OrderStatus, note: string): string {
  const messages: Record<OrderStatus, string> = {
    pending: `سفارش شمارهٔ ${orderId} برای بررسی مدیر ثبت شد.`,
    changes_requested: `برای سفارش شمارهٔ ${orderId} درخواست اصلاح ثبت شده است.`,
    approved: `سفارش شمارهٔ ${orderId} توسط مدیر تأیید شد.`,
    preparing: `آماده‌سازی سفارش شمارهٔ ${orderId} آغاز شد.`,
    shipped: `سفارش شمارهٔ ${orderId} ارسال شد.`,
    delivered: `سفارش شمارهٔ ${orderId} تحویل‌شده ثبت شد.`,
    rejected: `سفارش شمارهٔ ${orderId} رد شد.`,
    cancelled: `سفارش شمارهٔ ${orderId} لغو شد.`,
    superseded: `سفارش شمارهٔ ${orderId} با نسخهٔ اصلاح‌شده جایگزین شد.`,
  };
  return note ? `${messages[status]}\n${note}` : messages[status];
}

/** Apply an allowed manager transition, save its audit entry and notify the customer atomically. */
export function transitionOrder(
  orderId: number,
  status: AdminOrderStatus,
  actor: { id: number; name: string },
  note: string,
): boolean {
  const db = database();
  return transaction(db, () => {
    const order = db.prepare('SELECT id, user_id, status FROM orders WHERE id = ?').get(orderId) as
      | { id: number; user_id: number; status: OrderStatus }
      | undefined;
    if (!order || !ADMIN_TRANSITIONS[order.status].includes(status)) return false;

    const result = db
      .prepare(
        `UPDATE orders SET status = ?, approved_at = CASE WHEN ? = 'approved'
          THEN strftime('%Y-%m-%dT%H:%M:%fZ', 'now') ELSE approved_at END
         WHERE id = ? AND status = ?`,
      )
      .run(status, status, orderId, order.status);
    if (result.changes !== 1) return false;

    db.prepare(
      `INSERT INTO order_status_history (order_id, from_status, status, actor_user_id, actor_name, note)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(orderId, order.status, status, actor.id, actor.name, note);
    db.prepare('INSERT INTO order_notifications (user_id, order_id, body) VALUES (?, ?, ?)').run(
      order.user_id,
      orderId,
      notificationBody(orderId, status, note),
    );
    return true;
  });
}

export function listMessagesForUser(userId: number): UserMessage[] {
  const rows = database()
    .prepare('SELECT id, order_id, body, created_at FROM order_notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 20')
    .all(userId) as unknown as Array<{ id: number; order_id: number; body: string; created_at: string }>;
  return rows.map((row) => ({ id: row.id, orderId: row.order_id, body: row.body, createdAt: row.created_at }));
}

export function latestMessageIdForUser(userId: number): number {
  const row = database().prepare('SELECT COALESCE(MAX(id), 0) AS id FROM order_notifications WHERE user_id = ?').get(userId) as { id: number };
  return row.id;
}

export function listMessagesAfterForUser(userId: number, afterId: number): UserMessage[] {
  const rows = database()
    .prepare(
      'SELECT id, order_id, body, created_at FROM order_notifications WHERE user_id = ? AND id > ? ORDER BY id ASC LIMIT 20',
    )
    .all(userId, afterId) as unknown as Array<{ id: number; order_id: number; body: string; created_at: string }>;
  return rows.map((row) => ({ id: row.id, orderId: row.order_id, body: row.body, createdAt: row.created_at }));
}
