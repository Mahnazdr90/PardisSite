// Copies the user database to backups/pardis-<date>-<time>.db. Safe while the site is running:
// SQLite writes a consistent copy (VACUUM INTO) even as people sign in or register.
//
//   backup.cmd            on this computer
//   npm run backup        anywhere Node.js 24 or later runs
//
// To restore, stop the site and put the copy in place of data/pardis.db (removing any
// data/pardis.db-wal and data/pardis.db-shm beside it).

import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { database } from '../src/server/core/database.ts';

const source = resolve(process.env.DATABASE_PATH || 'data/pardis.db');
if (!existsSync(source)) {
  console.error(`There is no database at ${source} yet: nothing to back up.`);
  process.exit(1);
}

// The computer's own date and time, so the name matches the clock on the wall.
const now = new Date();
const two = (value: number) => String(value).padStart(2, '0');
const stamp = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}`;
const folder = resolve('backups');
mkdirSync(folder, { recursive: true });
const target = resolve(folder, `pardis-${stamp}.db`);
if (existsSync(target)) {
  console.error(`${target} already exists; try again in a minute.`);
  process.exit(1);
}

database().prepare('VACUUM INTO ?').run(target);
console.log(`Backed up to ${target}`);
