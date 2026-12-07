import { addDays, dateRange, startOfWeek } from './date';
import { buildCountMap, habitStartDate, isDoneOn, isScheduled, isWeekAchieved, type CountMap } from './schedule';
import type { Entry, Habit, LocalDate, Streak } from './types';

const isWeekly = (habit: Habit): boolean => habit.frequency.type === 'weekly';

/** 闭区间内全部周一（升序），from/to 可为任意日期 */
export function weekStarts(from: LocalDate, to: LocalDate): readonly LocalDate[] {
  const first = startOfWeek(from);
  const last = startOfWeek(to);
  return dateRange(first, last).filter((_, i) => i % 7 === 0);
}

/** 按天计的当前连续：今天未完成不打断，非计划日跳过 */
function currentDayStreak(habit: Habit, counts: CountMap, today: LocalDate): number {
  const start = habitStartDate(habit);
  const todayPending = isScheduled(habit, today) && !isDoneOn(habit, counts, today);
  let value = 0;
  for (let d = todayPending ? addDays(today, -1) : today; d >= start; d = addDays(d, -1)) {
    if (!isScheduled(habit, d)) continue;
    if (!isDoneOn(habit, counts, d)) break;
    value += 1;
  }
  return value;
}

/** 按周计的当前连续：本周未达标不打断 */
function currentWeekStreak(habit: Habit, counts: CountMap, today: LocalDate): number {
  const firstWeek = startOfWeek(habitStartDate(habit));
  const thisWeek = startOfWeek(today);
  const from = isWeekAchieved(habit, counts, thisWeek, today) ? thisWeek : addDays(thisWeek, -7);
  let value = 0;
  for (let w = from; w >= firstWeek; w = addDays(w, -7)) {
    if (!isWeekAchieved(habit, counts, w, today)) break;
    value += 1;
  }
  return value;
}

/** 按天计的最长连续 */
function longestDayStreak(habit: Habit, counts: CountMap, today: LocalDate): number {
  const days = dateRange(habitStartDate(habit), today).filter((d) => isScheduled(habit, d));
  return days.reduce(
    (acc, d) => {
      const run = isDoneOn(habit, counts, d) ? acc.run + 1 : 0;
      return { run, best: Math.max(acc.best, run) };
    },
    { run: 0, best: 0 },
  ).best;
}

/** 按周计的最长连续 */
function longestWeekStreak(habit: Habit, counts: CountMap, today: LocalDate): number {
  const start = habitStartDate(habit);
  if (start > today) return 0;
  return weekStarts(start, today).reduce(
    (acc, w) => {
      const run = isWeekAchieved(habit, counts, w, today) ? acc.run + 1 : 0;
      return { run, best: Math.max(acc.best, run) };
    },
    { run: 0, best: 0 },
  ).best;
}

/** 当前连续：daily/weekdays 以天计，weekly 以周计 */
export function currentStreak(habit: Habit, entries: readonly Entry[], today: LocalDate): Streak {
  const counts = buildCountMap(habit, entries);
  return isWeekly(habit)
    ? { value: currentWeekStreak(habit, counts, today), unit: 'week' }
    : { value: currentDayStreak(habit, counts, today), unit: 'day' };
}

/** 历史最长连续：单位规则同 currentStreak */
export function longestStreak(habit: Habit, entries: readonly Entry[], today: LocalDate): Streak {
  const counts = buildCountMap(habit, entries);
  return isWeekly(habit)
    ? { value: longestWeekStreak(habit, counts, today), unit: 'week' }
    : { value: longestDayStreak(habit, counts, today), unit: 'day' };
}
