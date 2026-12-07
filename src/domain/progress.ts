import { weekDates } from './date';
import {
  buildCountMap,
  habitStartDate,
  isDoneOn,
  isScheduled,
  isWeekAchieved,
  weekDoneDays,
  type CountMap,
} from './schedule';
import type { Entry, Habit, LocalDate, Progress } from './types';

/** 某天是否算作完成：weekly 类型当周已达标也视为完成 */
export function isDoneForDay(habit: Habit, counts: CountMap, date: LocalDate, today: LocalDate): boolean {
  return isDoneOn(habit, counts, date) || isWeekAchieved(habit, counts, date, today);
}

/** 某天计划中的未归档习惯，按 order 排序 */
export function habitsForDay(habits: readonly Habit[], date: LocalDate): readonly Habit[] {
  return habits.filter((h) => !h.archived && isScheduled(h, date)).sort((a, b) => a.order - b.order);
}

/** 某天的整体进度（完成数 / 计划中的未归档习惯数），today 用于截止 weekly 的周统计 */
export function dayProgress(
  habits: readonly Habit[],
  entries: readonly Entry[],
  date: LocalDate,
  today: LocalDate,
): Progress {
  const planned = habitsForDay(habits, date);
  const done = planned.filter((h) => isDoneForDay(h, buildCountMap(h, entries), date, today)).length;
  return { done, total: planned.length };
}

/** 今日进度：dayProgress 在今天的特例 */
export function todayProgress(habits: readonly Habit[], entries: readonly Entry[], today: LocalDate): Progress {
  return dayProgress(habits, entries, today, today);
}

/**
 * 某习惯在 date 所在周的进度：
 * weekly 为"完成天数 / 每周次数"；其他类型为"已完成计划日 / 本周计划日"。
 */
export function weekProgress(habit: Habit, entries: readonly Entry[], date: LocalDate, today: LocalDate): Progress {
  const counts = buildCountMap(habit, entries);
  if (habit.frequency.type === 'weekly') {
    return { done: weekDoneDays(habit, counts, date, today), total: habit.frequency.times };
  }
  const planned = weekDates(date).filter((d) => d >= habitStartDate(habit) && isScheduled(habit, d));
  const done = planned.filter((d) => d <= today && isDoneOn(habit, counts, d)).length;
  return { done, total: planned.length };
}

/** 热力图强度等级 0–4，对应 0 / 25 / 50 / 75 / 100% 不透明度 */
export function heatLevel(habit: Habit, count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  const ratio = Math.min(count / habit.target, 1);
  return Math.max(1, Math.ceil(ratio * 4)) as 1 | 2 | 3 | 4;
}
