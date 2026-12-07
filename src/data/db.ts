import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Entry, Habit, Meta } from '../domain/types';

export const DB_NAME = 'riji';
export const DB_VERSION = 1;

/** meta 存储的键 */
export type MetaKey = keyof Meta;

/** IndexedDB 结构（SPEC §3） */
export interface RijiDB extends DBSchema {
  habits: { key: string; value: Habit };
  entries: { key: string; value: Entry; indexes: { byHabit: string; byDate: string } };
  meta: { key: MetaKey; value: Meta[MetaKey] };
}

export type RijiDatabase = IDBPDatabase<RijiDB>;

let dbPromise: Promise<RijiDatabase> | null = null;

/** 打开（或复用）数据库连接 */
export function getDb(): Promise<RijiDatabase> {
  dbPromise ??= openDB<RijiDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore('habits', { keyPath: 'id' });
      const entries = db.createObjectStore('entries', { keyPath: 'id' });
      entries.createIndex('byHabit', 'habitId');
      entries.createIndex('byDate', 'date');
      db.createObjectStore('meta');
    },
  }).catch((err: unknown) => {
    dbPromise = null;
    throw err;
  });
  return dbPromise;
}

/** 关闭连接并清除缓存（主要用于测试） */
export async function closeDb(): Promise<void> {
  const pending = dbPromise;
  dbPromise = null;
  if (pending) (await pending).close();
}
