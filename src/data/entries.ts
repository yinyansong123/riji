import { entryId } from '../domain/entry';
import type { Entry, LocalDate } from '../domain/types';
import { getDb } from './db';

/** 读取某习惯某天的记录 */
export async function getEntry(habitId: string, date: LocalDate): Promise<Entry | undefined> {
  const db = await getDb();
  return db.get('entries', entryId(habitId, date));
}

/**
 * 写入记录；传入 null 或 count 为 0 且无备注的记录时删除。
 * 返回实际保存的记录，删除时返回 null。
 */
export async function upsertEntry(
  key: { readonly habitId: string; readonly date: LocalDate },
  entry: Entry | null,
): Promise<Entry | null> {
  const db = await getDb();
  const id = entryId(key.habitId, key.date);
  if (entry && entry.id !== id) throw new Error('记录 id 与习惯、日期不匹配');
  const shouldDelete = !entry || (entry.count === 0 && !entry.note);
  if (shouldDelete) {
    await db.delete('entries', id);
    return null;
  }
  await db.put('entries', entry);
  return entry;
}

/** 某习惯的全部记录，按日期升序 */
export async function listEntriesByHabit(habitId: string): Promise<readonly Entry[]> {
  const db = await getDb();
  const list = await db.getAllFromIndex('entries', 'byHabit', habitId);
  return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** 闭区间 [from, to] 内的全部记录，按日期升序 */
export async function listEntriesByDateRange(from: LocalDate, to: LocalDate): Promise<readonly Entry[]> {
  if (from > to) return [];
  const db = await getDb();
  return db.getAllFromIndex('entries', 'byDate', IDBKeyRange.bound(from, to));
}

/** 全部记录 */
export async function listAllEntries(): Promise<readonly Entry[]> {
  const db = await getDb();
  return db.getAll('entries');
}
