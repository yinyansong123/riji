/** 本地日期字符串，格式 YYYY-MM-DD */
export type LocalDate = string;

/** 习惯色键，对应 SPEC §5.2 的 8 种颜色 */
export const COLOR_KEYS = ['mist', 'moss', 'brick', 'mustard', 'lotus', 'celadon', 'rose', 'graphite'] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];

/** 打卡类型：完成型 / 计数型 */
export type HabitKind = 'check' | 'count';

/** 频率：每天 / 每周固定几天（0=周日…6=周六）/ 每周 N 次 */
export type Frequency =
  | { readonly type: 'daily' }
  | { readonly type: 'weekdays'; readonly days: readonly number[] }
  | { readonly type: 'weekly'; readonly times: number };

/** 打卡项 */
export interface Habit {
  readonly id: string;
  readonly name: string;
  readonly emoji: string;
  readonly color: ColorKey;
  readonly kind: HabitKind;
  readonly target: number;
  readonly frequency: Frequency;
  readonly order: number;
  readonly archived: boolean;
  readonly createdAt: string;
}

/** 某习惯某天的记录 */
export interface Entry {
  readonly id: string;
  readonly habitId: string;
  readonly date: LocalDate;
  readonly count: number;
  readonly note?: string;
  readonly updatedAt: string;
}

/** 元数据 */
export interface Meta {
  readonly lastBackupAt: string | null;
}

/** 连续的计量单位 */
export type StreakUnit = 'day' | 'week';

/** 连续结果 */
export interface Streak {
  readonly value: number;
  readonly unit: StreakUnit;
}

/** 进度：完成数 / 总数 */
export interface Progress {
  readonly done: number;
  readonly total: number;
}

/** 备份文件结构（SPEC §6.4） */
export interface Backup {
  readonly app: 'riji';
  readonly version: 1;
  readonly exportedAt: string;
  readonly habits: readonly Habit[];
  readonly entries: readonly Entry[];
}

/** 校验结果 */
export type ValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };
