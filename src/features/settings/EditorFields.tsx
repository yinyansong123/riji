import { COLOR_KEYS, COUNT_TARGET_MAX, type ColorKey } from '../../domain';
import { WEEK_ORDER, weekdayShort } from '../../ui/format';
import { COLOR_NAMES } from '../../ui/habitColor';
import { Segmented } from '../../ui/Segmented';
import { Stepper } from '../../ui/Stepper';
import { EMOJI_CHOICES, lastGrapheme, toggleDay, type HabitForm } from './habitForm';

type Patch = (patch: Partial<HabitForm>) => void;

/** emoji 网格 + 自定义输入 */
export function EmojiField({ value, onChange }: { readonly value: string; readonly onChange: (v: string) => void }) {
  const custom = (EMOJI_CHOICES as readonly string[]).includes(value) ? '' : value;
  return (
    <>
      <div class="emoji-grid" role="radiogroup" aria-label="选择 emoji">
        {EMOJI_CHOICES.map((e) => (
          <button key={e} type="button" role="radio" aria-checked={e === value} class={`emoji-option${e === value ? ' is-active' : ''}`} onClick={() => onChange(e)}>
            {e}
          </button>
        ))}
      </div>
      <input
        class="field-input emoji-custom"
        type="text"
        inputMode="text"
        placeholder="或者自己输入一个 emoji"
        aria-label="自定义 emoji"
        value={custom}
        onInput={(ev) => {
          const g = lastGrapheme(ev.currentTarget.value);
          if (g) onChange(g);
        }}
      />
    </>
  );
}

/** 8 色圆点 */
export function ColorField({ value, onChange }: { readonly value: ColorKey; readonly onChange: (c: ColorKey) => void }) {
  return (
    <div class="color-row" role="radiogroup" aria-label="选择颜色">
      {COLOR_KEYS.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={c === value}
          aria-label={COLOR_NAMES[c]}
          class={`color-dot${c === value ? ' is-active' : ''}`}
          style={{ '--hc': `var(--c-${c})` }}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  );
}

/** 类型：完成型 / 计数型 + 目标值 */
export function KindField({ form, patch }: { readonly form: HabitForm; readonly patch: Patch }) {
  return (
    <>
      <Segmented
        label="类型"
        value={form.kind}
        options={[
          { value: 'check', label: '完成型' },
          { value: 'count', label: '计数型' },
        ]}
        onChange={(kind) => patch({ kind })}
      />
      {form.kind === 'count' && (
        <div class="field-inline">
          <span>每天目标</span>
          <Stepper label="每天目标" value={form.target} min={1} max={COUNT_TARGET_MAX} suffix="次" onChange={(target) => patch({ target })} />
        </div>
      )}
    </>
  );
}

/** 频率：每天 / 每周固定几天 / 每周 N 次 */
export function FrequencyField({ form, patch }: { readonly form: HabitForm; readonly patch: Patch }) {
  return (
    <>
      <Segmented
        label="频率"
        value={form.frequencyType}
        options={[
          { value: 'daily', label: '每天' },
          { value: 'weekdays', label: '固定几天' },
          { value: 'weekly', label: '每周 N 次' },
        ]}
        onChange={(frequencyType) => patch({ frequencyType })}
      />
      {form.frequencyType === 'weekdays' && (
        <div class="day-chips" role="group" aria-label="每周哪几天">
          {WEEK_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={form.days.includes(d)}
              class={`day-chip${form.days.includes(d) ? ' is-active' : ''}`}
              onClick={() => patch({ days: toggleDay(form.days, d) })}
            >
              {weekdayShort(d)}
            </button>
          ))}
        </div>
      )}
      {form.frequencyType === 'weekly' && (
        <div class="field-inline">
          <span>每周任意几天</span>
          <Stepper label="每周次数" value={form.times} min={1} max={7} suffix="次" onChange={(times) => patch({ times })} />
        </div>
      )}
    </>
  );
}
