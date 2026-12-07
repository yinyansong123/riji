import { createBackup } from '../domain/backup';
import type { Backup } from '../domain/types';
import { getDb } from './db';

/** 导出全部打卡项与记录为备份对象 */
export async function exportAll(now: Date = new Date()): Promise<Backup> {
  const db = await getDb();
  const tx = db.transaction(['habits', 'entries'], 'readonly');
  const [habits, entries] = await Promise.all([
    tx.objectStore('habits').getAll(),
    tx.objectStore('entries').getAll(),
    tx.done,
  ]);
  return createBackup(habits, entries, now);
}

/**
 * 用备份替换全部打卡项与记录（单个事务，失败则整体回滚）。
 * 调用方须先用 validateBackup 校验；meta（如上次备份时间）保持不变。
 */
export async function replaceAll(backup: Backup): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['habits', 'entries'], 'readwrite');
  const habits = tx.objectStore('habits');
  const entries = tx.objectStore('entries');
  await Promise.all([habits.clear(), entries.clear()]);
  await Promise.all([
    ...backup.habits.map((h) => habits.put(h)),
    ...backup.entries.map((e) => entries.put(e)),
    tx.done,
  ]);
}
