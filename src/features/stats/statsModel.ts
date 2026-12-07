import {
  addDays,
  dateRange,
  diffDays,
  heatLevel,
  makeLocalDate,
  monthBounds,
  startOfWeek,
  type Entry,
  type Habit,
  type LocalDate,
} from '../../domain';

/** 热力格：日期为 null 表示占位（不属于当年 / 当月） */
export interface HeatCell {
  readonly date: LocalDate | null;
  readonly level: 0 | 1 | 2 | 3 | 4;
  /** 创建之前或未来，显示为淡格 */
  readonly off: boolean;
}

/** 列（周一到周日）组成的热力图，月份标签按列索引给出 */
export interface HeatGrid {
  readonly columns: readonly (readonly HeatCell[])[];
  readonly monthStarts: readonly { readonly month: number; readonly column: number }[];
}

type CountLookup = ReadonlyMap<LocalDate, number>;

/** 某习惯的 日期 → 计数 表 */
export function countLookup(entries: readonly Entry[]): CountLookup {
  return new Map(entries.map((e) => [e.date, e.count] as const));
}

function cellFor(habit: Habit, counts: CountLookup, date: LocalDate, start: LocalDate, today: LocalDate): HeatCell {
  const off = date < start || date > today;
  return { date, level: off ? 0 : heatLevel(habit, counts.get(date) ?? 0), off };
}

function columnsBetween(from: LocalDate, to: LocalDate): readonly LocalDate[] {
  return dateRange(startOfWeek(from), startOfWeek(to)).filter((_, i) => i % 7 === 0);
}

/** 全年热力图：从元旦所在周到除夕所在周（53 或 54 列） */
export function yearGrid(habit: Habit, counts: CountLookup, year: number, start: LocalDate, today: LocalDate): HeatGrid {
  const first = makeLocalDate(year, 1, 1);
  const last = makeLocalDate(year, 12, 31);
  const mondays = columnsBetween(first, last);
  const columns = mondays.map((monday) =>
    Array.from({ length: 7 }, (_, i) => {
      const date = addDays(monday, i);
      return date < first || date > last
        ? { date: null, level: 0 as const, off: true }
        : cellFor(habit, counts, date, start, today);
    }),
  );
  const monthStarts = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    column: diffDays(mondays[0]!, startOfWeek(makeLocalDate(year, i + 1, 1))) / 7,
  }));
  return { columns, monthStarts };
}

/** 最近 n 周（含本周）的迷你热力图 */
export function recentGrid(habit: Habit, counts: CountLookup, weeks: number, start: LocalDate, today: LocalDate): HeatGrid {
  const mondays = columnsBetween(addDays(today, -(weeks - 1) * 7), today);
  const columns = mondays.map((monday) =>
    Array.from({ length: 7 }, (_, i) => cellFor(habit, counts, addDays(monday, i), start, today)),
  );
  return { columns, monthStarts: [] };
}

/** 月历：按周分行，周一在前，非本月填 null */
export function monthMatrix(year: number, month: number): readonly (readonly (LocalDate | null)[])[] {
  const { first, last } = monthBounds(year, month);
  return columnsBetween(first, last).map((monday) =>
    Array.from({ length: 7 }, (_, i) => {
      const date = addDays(monday, i);
      return date < first || date > last ? null : date;
    }),
  );
}

/** 有备注的记录，按日期倒序 */
export function notedEntries(entries: readonly Entry[]): readonly Entry[] {
  return entries.filter((e) => e.note).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** 累计完成天数 */
export function totalDone(habit: Habit, entries: readonly Entry[]): number {
  return entries.filter((e) => e.count >= habit.target).length;
}

/** 年月加减 */
export function shiftMonth(year: number, month: number, delta: number): { readonly year: number; readonly month: number } {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}
