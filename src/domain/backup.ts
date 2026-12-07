import { compactLocalDate } from './date';
import { validateEntry } from './entry';
import { validateHabit } from './habit';
import { isIsoString, isRecord } from './text';
import type { Backup, Entry, Habit, ValidationResult } from './types';

export const BACKUP_APP = 'riji';
export const BACKUP_VERSION = 1;

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

/** 生成备份对象 */
export function createBackup(habits: readonly Habit[], entries: readonly Entry[], now: Date): Backup {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), habits, entries };
}

/** 序列化备份为 JSON 文本 */
export function serializeBackup(backup: Backup): string {
  return JSON.stringify(backup, null, 2);
}

/** 备份文件名：riji-backup-YYYYMMDD.json（本地日期） */
export function backupFileName(now: Date): string {
  return `riji-backup-${compactLocalDate(now)}.json`;
}

/** 逐个校验打卡项，并检查 id 不重复 */
function validateHabits(list: unknown): ValidationResult<readonly Habit[]> {
  if (!Array.isArray(list)) return fail('缺少打卡项列表');
  const result: Habit[] = [];
  for (const [i, item] of list.entries()) {
    const r = validateHabit(item);
    if (!r.ok) return fail(`第 ${i + 1} 个打卡项：${r.error}`);
    if (result.some((h) => h.id === r.value.id)) return fail(`第 ${i + 1} 个打卡项：id 重复`);
    result.push(r.value);
  }
  return { ok: true, value: result };
}

/** 逐条校验记录，检查所属习惯存在且 id 不重复 */
function validateEntries(list: unknown, habits: readonly Habit[]): ValidationResult<readonly Entry[]> {
  if (!Array.isArray(list)) return fail('缺少记录列表');
  const byId = new Map(habits.map((h) => [h.id, h] as const));
  const seen = new Set<string>();
  const result: Entry[] = [];
  for (const [i, item] of list.entries()) {
    const habitId = isRecord(item) && typeof item.habitId === 'string' ? item.habitId : '';
    const r = validateEntry(item, byId.get(habitId));
    if (!r.ok) return fail(`第 ${i + 1} 条记录：${r.error}`);
    if (seen.has(r.value.id)) return fail(`第 ${i + 1} 条记录：同一天重复记录`);
    seen.add(r.value.id);
    result.push(r.value);
  }
  return { ok: true, value: result };
}

/** 校验任意值是否为合法备份；通过时返回去除多余字段后的规范备份 */
export function validateBackup(value: unknown): ValidationResult<Backup> {
  if (!isRecord(value)) return fail('文件内容不是有效的备份');
  if (value.app !== BACKUP_APP) return fail('这不是日迹的备份文件');
  if (value.version !== BACKUP_VERSION) return fail('不支持的备份版本');
  if (!isIsoString(value.exportedAt)) return fail('备份时间不正确');
  const habits = validateHabits(value.habits);
  if (!habits.ok) return habits;
  const entries = validateEntries(value.entries, habits.value);
  if (!entries.ok) return entries;
  return { ok: true, value: createBackupFrom(value.exportedAt, habits.value, entries.value) };
}

const createBackupFrom = (exportedAt: string, habits: readonly Habit[], entries: readonly Entry[]): Backup => ({
  app: BACKUP_APP,
  version: BACKUP_VERSION,
  exportedAt,
  habits,
  entries,
});

/** 解析 JSON 文本并校验 */
export function parseBackup(text: string): ValidationResult<Backup> {
  try {
    return validateBackup(JSON.parse(text) as unknown);
  } catch {
    return fail('文件不是有效的 JSON');
  }
}
