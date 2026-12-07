import {
  COLOR_KEYS,
  splitGraphemes,
  validateHabitDraft,
  type ColorKey,
  type Frequency,
  type Habit,
  type HabitDraft,
  type HabitKind,
  type ValidationResult,
} from '../../domain';

/** 常用 emoji */
export const EMOJI_CHOICES = [
  '🌅', '💧', '🏃', '📖', '🧘', '✍️', '🎹', '🥗',
  '💤', '🚶', '🏋️', '🧹', '💊', '🍎', '☕️', '🚭',
  '🌱', '🎨', '📝', '🧠', '🦷', '📵', '🙏', '💰',
] as const;

export type FrequencyType = Frequency['type'];

/** 编辑表单的内部状态：三种频率的参数都保留，切换时不丢失 */
export interface HabitForm {
  readonly name: string;
  readonly emoji: string;
  readonly color: ColorKey;
  readonly kind: HabitKind;
  readonly target: number;
  readonly frequencyType: FrequencyType;
  readonly days: readonly number[];
  readonly times: number;
}

const DEFAULT_DAYS = [1, 2, 3, 4, 5] as const;
const DEFAULT_TIMES = 3;
const DEFAULT_COUNT_TARGET = 8;

/** 新建表单：颜色优先选尚未使用的 */
export function emptyForm(existing: readonly Habit[]): HabitForm {
  const used = new Set(existing.filter((h) => !h.archived).map((h) => h.color));
  return {
    name: '',
    emoji: EMOJI_CHOICES[0],
    color: COLOR_KEYS.find((c) => !used.has(c)) ?? COLOR_KEYS[0],
    kind: 'check',
    target: DEFAULT_COUNT_TARGET,
    frequencyType: 'daily',
    days: DEFAULT_DAYS,
    times: DEFAULT_TIMES,
  };
}

/** 由已有习惯生成表单 */
export function formFromHabit(habit: Habit): HabitForm {
  const f = habit.frequency;
  return {
    name: habit.name,
    emoji: habit.emoji,
    color: habit.color,
    kind: habit.kind,
    target: habit.kind === 'count' ? habit.target : DEFAULT_COUNT_TARGET,
    frequencyType: f.type,
    days: f.type === 'weekdays' ? f.days : DEFAULT_DAYS,
    times: f.type === 'weekly' ? f.times : DEFAULT_TIMES,
  };
}

function toFrequency(form: HabitForm): Frequency {
  if (form.frequencyType === 'weekdays') return { type: 'weekdays', days: form.days };
  if (form.frequencyType === 'weekly') return { type: 'weekly', times: form.times };
  return { type: 'daily' };
}

/** 表单 → 经校验的 HabitDraft */
export function formToDraft(form: HabitForm): ValidationResult<HabitDraft> {
  return validateHabitDraft({
    name: form.name,
    emoji: form.emoji,
    color: form.color,
    kind: form.kind,
    target: form.kind === 'count' ? form.target : 1,
    frequency: toFrequency(form),
  });
}

/** 切换某个星期的选中状态 */
export function toggleDay(days: readonly number[], day: number): readonly number[] {
  return days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
}

/** 自定义输入框里取最后一个字素作为 emoji */
export function lastGrapheme(text: string): string {
  const parts = splitGraphemes(text.trim());
  return parts[parts.length - 1] ?? '';
}
