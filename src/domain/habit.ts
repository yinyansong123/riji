import { graphemeLength, isIsoString, isRecord } from './text';
import { COLOR_KEYS, type ColorKey, type Frequency, type Habit, type HabitKind, type ValidationResult } from './types';

export const NAME_MAX = 20;
export const COUNT_TARGET_MAX = 99;

/** 新建 / 编辑表单提交的字段 */
export interface HabitDraft {
  readonly name: string;
  readonly emoji: string;
  readonly color: ColorKey;
  readonly kind: HabitKind;
  readonly target: number;
  readonly frequency: Frequency;
}

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/** 校验并规范化频率：weekdays 去重排序 */
export function validateFrequency(v: unknown): ValidationResult<Frequency> {
  if (!isRecord(v)) return fail('频率格式不正确');
  if (v.type === 'daily') return { ok: true, value: { type: 'daily' } };
  if (v.type === 'weekly') {
    return isInt(v.times, 1, 7) ? { ok: true, value: { type: 'weekly', times: v.times } } : fail('每周次数需为 1–7');
  }
  if (v.type === 'weekdays') {
    const days = v.days;
    if (!Array.isArray(days) || days.length === 0 || !days.every((d) => isInt(d, 0, 6))) {
      return fail('请至少选择一天（0–6）');
    }
    return { ok: true, value: { type: 'weekdays', days: [...new Set(days as number[])].sort((a, b) => a - b) } };
  }
  return fail('未知的频率类型');
}

/** 校验并规范化表单字段：去掉名称首尾空白，check 类型目标固定为 1 */
export function validateHabitDraft(v: unknown): ValidationResult<HabitDraft> {
  if (!isRecord(v)) return fail('打卡项格式不正确');
  const name = typeof v.name === 'string' ? v.name.trim() : '';
  if (graphemeLength(name) < 1 || graphemeLength(name) > NAME_MAX) return fail(`名称需为 1–${NAME_MAX} 字`);
  const emoji = typeof v.emoji === 'string' ? v.emoji.trim() : '';
  if (graphemeLength(emoji) !== 1) return fail('请选择一个 emoji');
  if (!COLOR_KEYS.includes(v.color as ColorKey)) return fail('颜色不正确');
  if (v.kind !== 'check' && v.kind !== 'count') return fail('类型需为完成型或计数型');
  if (v.kind === 'count' && !isInt(v.target, 1, COUNT_TARGET_MAX)) return fail(`目标值需为 1–${COUNT_TARGET_MAX}`);
  if (v.kind === 'check' && v.target !== undefined && v.target !== 1) return fail('完成型目标值固定为 1');
  const frequency = validateFrequency(v.frequency);
  if (!frequency.ok) return frequency;
  const target = v.kind === 'check' ? 1 : (v.target as number);
  return {
    ok: true,
    value: { name, emoji, color: v.color as ColorKey, kind: v.kind, target, frequency: frequency.value },
  };
}

/** 校验完整的 Habit（用于备份导入） */
export function validateHabit(v: unknown): ValidationResult<Habit> {
  if (!isRecord(v)) return fail('打卡项格式不正确');
  if (typeof v.id !== 'string' || v.id.length === 0) return fail('缺少 id');
  if (v.kind === 'check' && v.target !== 1) return fail('完成型目标值必须为 1');
  const draft = validateHabitDraft(v);
  if (!draft.ok) return draft;
  if (typeof v.order !== 'number' || !Number.isFinite(v.order)) return fail('排序值不正确');
  if (typeof v.archived !== 'boolean') return fail('归档标记不正确');
  if (!isIsoString(v.createdAt)) return fail('创建时间不正确');
  return { ok: true, value: { ...draft.value, id: v.id, order: v.order, archived: v.archived, createdAt: v.createdAt } };
}

/** 生成随机 id */
export function generateId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** 排在最后的新 order 值 */
export function nextOrder(habits: readonly Habit[]): number {
  return habits.reduce((max, h) => Math.max(max, h.order), -1) + 1;
}

/** 由表单字段创建 Habit */
export function createHabit(
  draft: HabitDraft,
  opts: { readonly id: string; readonly order: number; readonly now: Date },
): Habit {
  return { ...draft, id: opts.id, order: opts.order, archived: false, createdAt: opts.now.toISOString() };
}

/** 用表单字段更新 Habit，保留 id、排序、归档状态与创建时间 */
export function applyHabitDraft(habit: Habit, draft: HabitDraft): Habit {
  return { ...habit, ...draft };
}

/** 按 order 升序排列（返回新数组） */
export function sortByOrder(habits: readonly Habit[]): readonly Habit[] {
  return [...habits].sort((a, b) => a.order - b.order);
}

/** 将某习惯上移（-1）或下移（1），返回新的 id 顺序；越界时顺序不变 */
export function moveHabit(habits: readonly Habit[], id: string, direction: -1 | 1): readonly string[] {
  const ids = sortByOrder(habits).map((h) => h.id);
  const from = ids.indexOf(id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  return ids.map((x, i) => (i === from ? ids[to]! : i === to ? ids[from]! : x));
}
