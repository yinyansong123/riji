import type { LocalDate } from './types';

const LOCAL_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** 将 Date 按设备本地时区转换为 YYYY-MM-DD */
export function toLocalDate(d: Date): LocalDate {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** 由年、月（1–12）、日构造本地日期字符串，越界会自动进位 */
export function makeLocalDate(year: number, month: number, day: number): LocalDate {
  return toLocalDate(new Date(year, month - 1, day));
}

/** 判断是否为合法的 YYYY-MM-DD 本地日期 */
export function isValidLocalDate(s: unknown): s is LocalDate {
  if (typeof s !== 'string') return false;
  const m = LOCAL_DATE_RE.exec(s);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d;
}

/** 解析本地日期为 [年, 月(1–12), 日]，非法时抛错 */
export function parseLocalDate(s: LocalDate): readonly [number, number, number] {
  if (!isValidLocalDate(s)) throw new Error(`非法日期：${s}`);
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  return [y, m, d];
}

/** 本地日期转为当天 00:00 的本地 Date */
export function localDateToDate(s: LocalDate): Date {
  const [y, m, d] = parseLocalDate(s);
  return new Date(y, m - 1, d);
}

/** 本地日期加减天数 */
export function addDays(s: LocalDate, n: number): LocalDate {
  const [y, m, d] = parseLocalDate(s);
  return makeLocalDate(y, m, d + n);
}

/** 两个本地日期相差的天数（b − a），不受夏令时影响 */
export function diffDays(a: LocalDate, b: LocalDate): number {
  const [ay, am, ad] = parseLocalDate(a);
  const [by, bm, bd] = parseLocalDate(b);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / MS_PER_DAY);
}

/** 星期几：0=周日 … 6=周六 */
export function dayOfWeek(s: LocalDate): number {
  return localDateToDate(s).getDay();
}

/** 所在周的周一（周一为一周第一天） */
export function startOfWeek(s: LocalDate): LocalDate {
  return addDays(s, -((dayOfWeek(s) + 6) % 7));
}

/** 所在周周一到周日的 7 个日期 */
export function weekDates(s: LocalDate): readonly LocalDate[] {
  const monday = startOfWeek(s);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** 闭区间 [from, to] 内的全部日期，from > to 时返回空数组 */
export function dateRange(from: LocalDate, to: LocalDate): readonly LocalDate[] {
  const len = diffDays(from, to) + 1;
  return len > 0 ? Array.from({ length: len }, (_, i) => addDays(from, i)) : [];
}

/** 某月（1–12）的天数 */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** 某月的首日与末日 */
export function monthBounds(year: number, month: number): { readonly first: LocalDate; readonly last: LocalDate } {
  return { first: makeLocalDate(year, month, 1), last: makeLocalDate(year, month, daysInMonth(year, month)) };
}

/** 较早的日期 */
export function minDate(a: LocalDate, b: LocalDate): LocalDate {
  return a <= b ? a : b;
}

/** 较晚的日期 */
export function maxDate(a: LocalDate, b: LocalDate): LocalDate {
  return a >= b ? a : b;
}

/** 是否允许对该日期打卡：不允许未来日期 */
export function canCheckIn(date: LocalDate, today: LocalDate): boolean {
  return isValidLocalDate(date) && date <= today;
}

/** 生成备份文件名使用的 YYYYMMDD（本地时区） */
export function compactLocalDate(d: Date): string {
  return toLocalDate(d).replaceAll('-', '');
}
