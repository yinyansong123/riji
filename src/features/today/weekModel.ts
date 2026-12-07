import { addDays, dayProgress, startOfWeek, weekDates, diffDays, type Entry, type Habit, type LocalDate } from '../../domain';

/** 周条上单日的完成状态 */
export type DayMark = 'full' | 'partial' | 'empty' | 'none' | 'future';

export interface WeekDay {
  readonly date: LocalDate;
  readonly mark: DayMark;
}

/** 相对今天所在周的偏移（0 为本周，负数为过去） */
export function weekOffsetOf(date: LocalDate, today: LocalDate): number {
  return Math.round(diffDays(startOfWeek(today), startOfWeek(date)) / 7);
}

/** 某天在周条上的标记 */
export function dayMark(habits: readonly Habit[], entries: readonly Entry[], date: LocalDate, today: LocalDate): DayMark {
  if (date > today) return 'future';
  const p = dayProgress(habits, entries, date, today);
  if (p.total === 0) return 'none';
  if (p.done === p.total) return 'full';
  return p.done > 0 ? 'partial' : 'empty';
}

/** 偏移 offset 周的 7 天及其标记 */
export function buildWeek(
  habits: readonly Habit[],
  entries: readonly Entry[],
  offset: number,
  today: LocalDate,
): readonly WeekDay[] {
  return weekDates(addDays(today, offset * 7)).map((date) => ({ date, mark: dayMark(habits, entries, date, today) }));
}
