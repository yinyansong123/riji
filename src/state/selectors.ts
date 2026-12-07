import { diffDays, toLocalDate, type Entry, type Habit, type LocalDate } from '../domain';

/** 超过这么多天没备份就提醒 */
export const BACKUP_REMIND_DAYS = 14;

/** 按习惯分组记录（每组按日期升序） */
export function groupEntriesByHabit(entries: readonly Entry[]): ReadonlyMap<string, readonly Entry[]> {
  const map = new Map<string, Entry[]>();
  for (const e of entries) {
    const list = map.get(e.habitId);
    if (list) list.push(e);
    else map.set(e.habitId, [e]);
  }
  for (const list of map.values()) list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return map;
}

/** 按记录 id 建索引 */
export function indexEntries(entries: readonly Entry[]): ReadonlyMap<string, Entry> {
  return new Map(entries.map((e) => [e.id, e] as const));
}

/** 用新记录替换（或删除）列表中的同 id 记录，返回新列表 */
export function replaceEntry(entries: readonly Entry[], id: string, next: Entry | null): readonly Entry[] {
  const rest = entries.filter((e) => e.id !== id);
  return next ? [...rest, next] : rest;
}

/** 用新习惯替换列表中的同 id 习惯（不存在则追加），按 order 排序 */
export function replaceHabit(habits: readonly Habit[], next: Habit): readonly Habit[] {
  const rest = habits.filter((h) => h.id !== next.id);
  return [...rest, next].sort((a, b) => a.order - b.order);
}

/**
 * 是否该提醒备份：至少有一个习惯，且距上次备份（从未备份时取最早的习惯创建日）超过阈值。
 */
export function isBackupDue(lastBackupAt: string | null, habits: readonly Habit[], today: LocalDate): boolean {
  if (habits.length === 0) return false;
  const since = lastBackupAt ?? habits.reduce((min, h) => (h.createdAt < min ? h.createdAt : min), habits[0]!.createdAt);
  return diffDays(toLocalDate(new Date(since)), today) > BACKUP_REMIND_DAYS;
}
