import { entryId } from './entry';
import type { Entry, Frequency, Habit, LocalDate } from './types';

/** 构造测试用习惯，createdAt 取本地日期当天中午，避免时区影响 */
export function makeHabit(overrides: Partial<Habit> & { start?: LocalDate } = {}): Habit {
  const { start = '2024-01-01', ...rest } = overrides;
  const [y, m, d] = start.split('-').map(Number) as [number, number, number];
  return {
    id: 'h1',
    name: '读书',
    emoji: '📚',
    color: 'mist',
    kind: 'check',
    target: 1,
    frequency: { type: 'daily' } as Frequency,
    order: 0,
    archived: false,
    createdAt: new Date(y, m - 1, d, 12).toISOString(),
    ...rest,
  };
}

/** 构造测试用记录 */
export function makeEntry(habitId: string, date: LocalDate, count = 1, note?: string): Entry {
  const base = { id: entryId(habitId, date), habitId, date, count, updatedAt: '2024-01-01T00:00:00.000Z' };
  return note === undefined ? base : { ...base, note };
}

/** 批量生成某习惯在多个日期的完成记录 */
export function doneOn(habitId: string, dates: readonly LocalDate[], count = 1): readonly Entry[] {
  return dates.map((d) => makeEntry(habitId, d, count));
}
