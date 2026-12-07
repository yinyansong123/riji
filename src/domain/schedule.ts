import { dayOfWeek, toLocalDate, weekDates } from './date';
import type { Entry, Habit, LocalDate } from './types';

/** 按日期索引的计数表（仅包含某一个习惯） */
export type CountMap = ReadonlyMap<LocalDate, number>;

/** 习惯创建当天的本地日期 */
export function habitStartDate(habit: Habit): LocalDate {
  return toLocalDate(new Date(habit.createdAt));
}

/** 某天是否在计划中；早于创建当天的日期不计划 */
export function isScheduled(habit: Habit, date: LocalDate): boolean {
  if (date < habitStartDate(habit)) return false;
  const f = habit.frequency;
  if (f.type === 'weekdays') return f.days.includes(dayOfWeek(date));
  return true;
}

/** 记录是否达到目标；无记录视为未完成 */
export function isDone(habit: Habit, entry: Pick<Entry, 'count'> | undefined | null): boolean {
  return entry != null && entry.count >= habit.target;
}

/** 将记录列表整理为该习惯的 日期 → 计数 表 */
export function buildCountMap(habit: Habit, entries: readonly Entry[]): CountMap {
  return new Map(entries.filter((e) => e.habitId === habit.id).map((e) => [e.date, e.count] as const));
}

/** 按计数表判断某天是否完成 */
export function isDoneOn(habit: Habit, counts: CountMap, date: LocalDate): boolean {
  return (counts.get(date) ?? 0) >= habit.target;
}

/** 某天所在周内（创建日之后、截至 today）完成的天数 */
export function weekDoneDays(habit: Habit, counts: CountMap, date: LocalDate, today: LocalDate): number {
  const start = habitStartDate(habit);
  return weekDates(date).filter((d) => d >= start && d <= today && isDoneOn(habit, counts, d)).length;
}

/** weekly 习惯每周目标次数；非 weekly 返回 null */
export function weeklyTimes(habit: Habit): number | null {
  return habit.frequency.type === 'weekly' ? habit.frequency.times : null;
}

/** 某周是否达标：weekly 类型完成天数 ≥ times */
export function isWeekAchieved(habit: Habit, counts: CountMap, date: LocalDate, today: LocalDate): boolean {
  const times = weeklyTimes(habit);
  return times !== null && weekDoneDays(habit, counts, date, today) >= times;
}
