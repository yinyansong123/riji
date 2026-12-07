import { dateRange, maxDate, minDate, monthBounds, startOfWeek } from './date';
import { buildCountMap, habitStartDate, isDoneOn, isScheduled, isWeekAchieved, type CountMap } from './schedule';
import { weekStarts } from './streak';
import type { Entry, Habit, LocalDate } from './types';

/** 按计划日计算的完成率 */
function dayRate(habit: Habit, counts: CountMap, from: LocalDate, to: LocalDate): number | null {
  const scheduled = dateRange(from, to).filter((d) => isScheduled(habit, d));
  if (scheduled.length === 0) return null;
  return scheduled.filter((d) => isDoneOn(habit, counts, d)).length / scheduled.length;
}

/** 按周计算的完成率：与区间相交的周；本周仅在已达标时计入 */
function weekRate(habit: Habit, counts: CountMap, from: LocalDate, to: LocalDate, today: LocalDate): number | null {
  const thisWeek = startOfWeek(today);
  const weeks = weekStarts(from, to).filter(
    (w) => w !== thisWeek || isWeekAchieved(habit, counts, w, today),
  );
  if (weeks.length === 0) return null;
  return weeks.filter((w) => isWeekAchieved(habit, counts, w, today)).length / weeks.length;
}

/**
 * 某月完成率（0–1）：统计该月内、创建日之后、截至今天的计划日；
 * weekly 类型按"达标周 / 已过周"计算。无可统计数据时返回 null。
 * @param month 1–12
 */
export function monthRate(
  habit: Habit,
  entries: readonly Entry[],
  year: number,
  month: number,
  today: LocalDate,
): number | null {
  const { first, last } = monthBounds(year, month);
  const from = maxDate(first, habitStartDate(habit));
  const to = minDate(last, today);
  if (from > to) return null;
  const counts = buildCountMap(habit, entries);
  return habit.frequency.type === 'weekly'
    ? weekRate(habit, counts, from, to, today)
    : dayRate(habit, counts, from, to);
}
