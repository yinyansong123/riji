import { isValidLocalDate } from './date';
import { graphemeLength, isIsoString, isRecord, truncateGraphemes } from './text';
import type { Entry, Habit, LocalDate, ValidationResult } from './types';

export const NOTE_MAX = 200;
export const COUNT_MAX = 999;

/** 记录 id：同一习惯同一天唯一 */
export function entryId(habitId: string, date: LocalDate): string {
  return `${habitId}_${date}`;
}

/** 记录变更：未提供的字段沿用原值 */
export interface EntryPatch {
  readonly count?: number;
  readonly note?: string;
}

/** 规范化计数：取整、不小于 0；check 类型最多为 1 */
export function normalizeCount(habit: Habit, count: number): number {
  const n = Number.isFinite(count) ? Math.floor(count) : 0;
  return Math.min(Math.max(n, 0), habit.kind === 'check' ? 1 : COUNT_MAX);
}

/**
 * 计算变更后的记录；count 为 0 且无备注时返回 null，表示应删除该记录。
 */
export function nextEntry(
  habit: Habit,
  prev: Entry | undefined,
  date: LocalDate,
  patch: EntryPatch,
  now: Date,
): Entry | null {
  const count = normalizeCount(habit, patch.count ?? prev?.count ?? 0);
  const note = truncateGraphemes((patch.note ?? prev?.note ?? '').trim(), NOTE_MAX);
  if (count === 0 && note === '') return null;
  const base = { id: entryId(habit.id, date), habitId: habit.id, date, count, updatedAt: now.toISOString() };
  return note === '' ? base : { ...base, note };
}

/** 完成型切换完成状态 */
export function toggleCheck(habit: Habit, prev: Entry | undefined, date: LocalDate, now: Date): Entry | null {
  const done = (prev?.count ?? 0) >= habit.target;
  return nextEntry(habit, prev, date, { count: done ? 0 : habit.target }, now);
}

/** 计数增减 delta（可为负） */
export function adjustCount(
  habit: Habit,
  prev: Entry | undefined,
  date: LocalDate,
  delta: number,
  now: Date,
): Entry | null {
  return nextEntry(habit, prev, date, { count: (prev?.count ?? 0) + delta }, now);
}

/** 设置备注（空字符串表示清除） */
export function setNote(habit: Habit, prev: Entry | undefined, date: LocalDate, note: string, now: Date): Entry | null {
  return nextEntry(habit, prev, date, { note }, now);
}

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

/** 校验完整的 Entry（用于备份导入），habit 用于检查计数范围 */
export function validateEntry(v: unknown, habit: Habit | undefined): ValidationResult<Entry> {
  if (!isRecord(v)) return fail('记录格式不正确');
  if (typeof v.habitId !== 'string' || !habit) return fail('记录对应的打卡项不存在');
  if (!isValidLocalDate(v.date)) return fail('记录日期不正确');
  if (v.id !== entryId(v.habitId, v.date)) return fail('记录 id 与习惯、日期不匹配');
  const max = habit.kind === 'check' ? 1 : COUNT_MAX;
  if (typeof v.count !== 'number' || !Number.isInteger(v.count) || v.count < 0 || v.count > max) {
    return fail('记录计数不正确');
  }
  if (v.note !== undefined && (typeof v.note !== 'string' || graphemeLength(v.note) > NOTE_MAX)) {
    return fail(`备注需为不超过 ${NOTE_MAX} 字的文本`);
  }
  if (!isIsoString(v.updatedAt)) return fail('记录更新时间不正确');
  const base = { id: v.id, habitId: v.habitId, date: v.date, count: v.count, updatedAt: v.updatedAt };
  return { ok: true, value: typeof v.note === 'string' ? { ...base, note: v.note } : base };
}
