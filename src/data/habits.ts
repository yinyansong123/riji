import { sortByOrder } from '../domain/habit';
import type { Habit } from '../domain/types';
import { getDb } from './db';

/** 全部打卡项（含已归档），按 order 升序 */
export async function listHabits(): Promise<readonly Habit[]> {
  const db = await getDb();
  return sortByOrder(await db.getAll('habits'));
}

/** 读取单个打卡项 */
export async function getHabit(id: string): Promise<Habit | undefined> {
  const db = await getDb();
  return db.get('habits', id);
}

/** 新建或整体覆盖一个打卡项 */
export async function saveHabit(habit: Habit): Promise<Habit> {
  const db = await getDb();
  await db.put('habits', habit);
  return habit;
}

/** 删除打卡项及其全部记录（单个事务） */
export async function deleteHabit(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['habits', 'entries'], 'readwrite');
  const keys = await tx.objectStore('entries').index('byHabit').getAllKeys(id);
  await Promise.all([
    tx.objectStore('habits').delete(id),
    ...keys.map((k) => tx.objectStore('entries').delete(k)),
    tx.done,
  ]);
}

/** 按给定 id 顺序重写 order（0, 1, 2…），未列出的打卡项不变 */
export async function updateHabitOrder(orderedIds: readonly string[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('habits', 'readwrite');
  const store = tx.objectStore('habits');
  const current = await Promise.all(orderedIds.map((id) => store.get(id)));
  const writes = current.flatMap((h, order) => (h && h.order !== order ? [store.put({ ...h, order })] : []));
  await Promise.all([...writes, tx.done]);
}

/** 设置归档状态；打卡项不存在时返回 undefined */
export async function setHabitArchived(id: string, archived: boolean): Promise<Habit | undefined> {
  const db = await getDb();
  const tx = db.transaction('habits', 'readwrite');
  const prev = await tx.store.get(id);
  const next = prev ? { ...prev, archived } : undefined;
  await Promise.all([...(next ? [tx.store.put(next)] : []), tx.done]);
  return next;
}
