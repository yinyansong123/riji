import { dayOfWeek, diffDays, parseLocalDate, toLocalDate, type Frequency, type LocalDate, type Streak } from '../domain';

const WEEKDAY_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;
const WEEKDAY_SHORT = ['日', '一', '二', '三', '四', '五', '六'] as const;
const WEEKDAY_EN = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;
const MONTH_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;

/** 周一在前的星期顺序（0=周日） */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

/** "周一" */
export function weekdayZh(date: LocalDate): string {
  return WEEKDAY_ZH[dayOfWeek(date)]!;
}

/** "一"，按 0=周日 索引 */
export function weekdayShort(day: number): string {
  return WEEKDAY_SHORT[day] ?? '';
}

/** "MONDAY · DEC 07" */
export function englishDateLine(date: LocalDate): string {
  const [, m, d] = parseLocalDate(date);
  return `${WEEKDAY_EN[dayOfWeek(date)]} · ${MONTH_EN[m - 1]} ${String(d).padStart(2, '0')}`;
}

/** 月、日数字 */
export function monthDay(date: LocalDate): { readonly month: number; readonly day: number } {
  const [, month, day] = parseLocalDate(date);
  return { month, day };
}

/** "12月7日" */
export function monthDayZh(date: LocalDate): string {
  const { month, day } = monthDay(date);
  return `${month}月${day}日`;
}

/** 频率文案 */
export function frequencyLabel(f: Frequency): string {
  if (f.type === 'daily') return '每天';
  if (f.type === 'weekly') return `每周 ${f.times} 次`;
  const days = WEEK_ORDER.filter((d) => f.days.includes(d));
  if (days.length === 7) return '每天';
  if (days.length === 5 && days.every((d) => d >= 1 && d <= 5)) return '工作日';
  if (days.length === 2 && days.includes(0) && days.includes(6)) return '周末';
  return `每周${days.map((d) => WEEKDAY_SHORT[d]).join('、')}`;
}

/** "连续 12 天" / "连续 3 周"；为 0 时返回 null */
export function streakText(s: Streak): string | null {
  if (s.value <= 0) return null;
  return `连续 ${s.value} ${s.unit === 'week' ? '周' : '天'}`;
}

/** 连续单位文字 */
export function streakUnit(s: Streak): string {
  return s.unit === 'week' ? '周' : '天';
}

/** 完成率百分比文案，null 显示为破折号 */
export function percentText(rate: number | null): string {
  return rate === null ? '—' : `${Math.round(rate * 100)}%`;
}

/** ISO 时间距 today 的天数 */
export function daysSince(iso: string, today: LocalDate): number {
  return diffDays(toLocalDate(new Date(iso)), today);
}

/** "今天" / "昨天" / "3 天前" */
export function daysAgoText(n: number): string {
  if (n <= 0) return '今天';
  if (n === 1) return '昨天';
  return `${n} 天前`;
}
