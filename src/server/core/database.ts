import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

/**
 * The site's database: one SQLite file, data/pardis.db in the project folder
 * unless DATABASE_PATH names another. SQLite is built into Node.js, so there
 * is no database server to install or run, and a backup is a copy of the file.
 *
 * This module, and the others in this folder, use only Node.js itself and
 * relative imports, so the administrator script (scripts/create-admin.ts)
 * can use them directly.
 */

// Reached at run time rather than imported, so the site's bundler leaves Node's own module alone.
const { DatabaseSync: Database } = process.getBuiltinModule('node:sqlite');

/** Each entry brings the database from the version before it to the next one; append, never edit. */
const MIGRATIONS = [
  // 1. Accounts at three levels, sign-in sessions, and counters that slow down repeated attempts.
  `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('admin', 'wholesale', 'subclient')),
    full_name TEXT NOT NULL,
    mobile TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    shop_name TEXT,
    city TEXT,
    address TEXT,
    notes TEXT,
    referral_code TEXT UNIQUE,
    referrer_id INTEGER REFERENCES users (id),
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    -- Every wholesale client has a referral code, and only they do.
    CHECK ((role = 'wholesale') = (referral_code IS NOT NULL)),
    -- Every sub-client belongs to a referrer, and only they do.
    CHECK ((role = 'subclient') = (referrer_id IS NOT NULL))
  );
  CREATE INDEX users_by_role ON users (role);
  CREATE INDEX users_by_referrer ON users (referrer_id);

  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    expires_at TEXT NOT NULL
  );
  CREATE INDEX sessions_by_user ON sessions (user_id);

  CREATE TABLE throttle (
    key TEXT PRIMARY KEY,
    hits INTEGER NOT NULL,
    window_start INTEGER NOT NULL
  );
  `,
  `
  CREATE TABLE password_reset_codes (
    user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE password_reset_grants (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX password_reset_grants_by_expiry ON password_reset_grants (expires_at);
  `,
  `
  CREATE TABLE carts (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE cart_items (
    id INTEGER PRIMARY KEY,
    cart_id INTEGER NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    collection_id TEXT NOT NULL,
    subcategory TEXT,
    code TEXT NOT NULL,
    version TEXT,
    weight_grams REAL NOT NULL,
    image TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX cart_items_by_cart ON cart_items (cart_id, id);
  `,
  `
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved')),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    approved_at TEXT
  );
  CREATE INDEX orders_by_user ON orders (user_id, created_at DESC, id DESC);
  CREATE INDEX orders_by_status ON orders (status, created_at DESC, id DESC);

  CREATE TABLE order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    collection_id TEXT NOT NULL,
    subcategory TEXT,
    code TEXT NOT NULL,
    version TEXT,
    weight_grams REAL NOT NULL,
    image TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX order_items_by_order ON order_items (order_id, id);

  CREATE TABLE user_messages (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    order_id INTEGER NOT NULL UNIQUE REFERENCES orders (id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX user_messages_by_user ON user_messages (user_id, created_at DESC, id DESC);
  `,
  `
  CREATE TABLE orders_rebuilt (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('pending', 'changes_requested', 'approved', 'preparing', 'shipped', 'delivered', 'rejected', 'cancelled', 'superseded')),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    approved_at TEXT,
    replaces_order_id INTEGER REFERENCES orders (id) ON DELETE SET NULL
  );
  INSERT INTO orders_rebuilt (id, user_id, status, created_at, approved_at, replaces_order_id)
    SELECT id, user_id, status, created_at, approved_at, NULL FROM orders;

  ALTER TABLE carts ADD COLUMN revising_order_id INTEGER REFERENCES orders (id) ON DELETE SET NULL;

  CREATE TABLE order_items_backup AS
    SELECT id, order_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description, created_at
    FROM order_items;
  CREATE TABLE user_messages_backup AS
    SELECT id, user_id, order_id, body, created_at FROM user_messages;

  DROP TABLE order_items;
  DROP TABLE user_messages;
  DROP TABLE orders;
  ALTER TABLE orders_rebuilt RENAME TO orders;
  CREATE INDEX orders_by_user ON orders (user_id, created_at DESC, id DESC);
  CREATE INDEX orders_by_status ON orders (status, created_at DESC, id DESC);

  CREATE TABLE order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    collection_id TEXT NOT NULL,
    subcategory TEXT,
    code TEXT NOT NULL,
    version TEXT,
    weight_grams REAL NOT NULL,
    image TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  INSERT INTO order_items (id, order_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description, created_at)
    SELECT id, order_id, product_id, collection_id, subcategory, code, version, weight_grams, image, quantity, description, created_at
    FROM order_items_backup;
  DROP TABLE order_items_backup;
  CREATE INDEX order_items_by_order ON order_items (order_id, id);

  CREATE TABLE order_notifications (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  INSERT INTO order_notifications (id, user_id, order_id, body, created_at)
    SELECT id, user_id, order_id, body, created_at FROM user_messages_backup;
  DROP TABLE user_messages_backup;
  CREATE INDEX order_notifications_by_user ON order_notifications (user_id, created_at DESC, id DESC);

  CREATE TABLE order_status_history (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    from_status TEXT CHECK (from_status IS NULL OR from_status IN ('pending', 'changes_requested', 'approved', 'preparing', 'shipped', 'delivered', 'rejected', 'cancelled', 'superseded')),
    status TEXT NOT NULL CHECK (status IN ('pending', 'changes_requested', 'approved', 'preparing', 'shipped', 'delivered', 'rejected', 'cancelled', 'superseded')),
    actor_user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
    actor_name TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX order_status_history_by_order ON order_status_history (order_id, created_at, id);

  INSERT INTO order_status_history (order_id, from_status, status, actor_user_id, actor_name, note, created_at)
    SELECT o.id, NULL, 'pending', o.user_id, u.full_name, 'سفارش در نسخهٔ قبلی ثبت شده بود.', o.created_at
    FROM orders o JOIN users u ON u.id = o.user_id;
  INSERT INTO order_status_history (order_id, from_status, status, actor_user_id, actor_name, note, created_at)
    SELECT o.id, 'pending', 'approved', NULL, 'مدیر (سوابق پیشین)', 'نام ثبت‌کنندهٔ تأیید در نسخهٔ قبلی ذخیره نشده بود.', COALESCE(o.approved_at, o.created_at)
    FROM orders o WHERE o.status = 'approved';
  `,
];

function migrate(db: DatabaseSync) {
  const { user_version: version } = db.prepare('PRAGMA user_version').get() as { user_version: number };
  for (let next = version; next < MIGRATIONS.length; next++) {
    transaction(db, () => {
      db.exec(MIGRATIONS[next]);
      db.exec(`PRAGMA user_version = ${next + 1}`);
    });
  }
}

/** Runs `work` as one transaction: all of it is saved, or none of it. */
export function transaction<T>(db: DatabaseSync, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const shared = globalThis as typeof globalThis & { pardisDatabase?: DatabaseSync };

/** The open database, opened (and brought up to date) on first use. */
export function database(): DatabaseSync {
  if (shared.pardisDatabase) {
    // Apply newly added migrations after a development hot reload as well.
    migrate(shared.pardisDatabase);
    return shared.pardisDatabase;
  }
  // Relative to the folder the server was started in, which the launch scripts set to the project.
  // The comment tells the bundler this is a run-time file, not part of the site to package.
  const path = resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH || 'data/pardis.db');
  mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  // WAL lets the site read while the administrator script writes; the timeout waits out a brief lock.
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  migrate(db);
  shared.pardisDatabase = db;
  return db;
}

/** True when an error is SQLite refusing a duplicate value in a UNIQUE column. */
export function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'errcode' in error && error.errcode === 2067;
}
