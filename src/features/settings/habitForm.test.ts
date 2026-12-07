import { describe, expect, it } from 'vitest';
import { makeHabit } from '../../domain/test-fixtures';
import { emptyForm, formFromHabit, formToDraft, lastGrapheme, toggleDay } from './habitForm';

describe('habitForm', () => {
  it('picks an unused color for new habits', () => {
    const form = emptyForm([makeHabit({ color: 'mist' })]);
    expect(form.color).toBe('moss');
    expect(form.kind).toBe('check');
  });

  it('round-trips a habit through the form', () => {
    const habit = makeHabit({ kind: 'count', target: 5, frequency: { type: 'weekly', times: 2 } });
    const draft = formToDraft(formFromHabit(habit));
    expect(draft.ok && draft.value).toMatchObject({ kind: 'count', target: 5, frequency: { type: 'weekly', times: 2 } });
  });

  it('builds weekdays frequency and validates', () => {
    const base = { ...emptyForm([]), name: ' 冥想 ', frequencyType: 'weekdays' as const, days: [5, 1] };
    const draft = formToDraft(base);
    expect(draft.ok && draft.value.frequency).toEqual({ type: 'weekdays', days: [1, 5] });
    expect(draft.ok && draft.value.name).toBe('冥想');
    expect(formToDraft({ ...base, days: [] }).ok).toBe(false);
    expect(formToDraft({ ...base, name: '' }).ok).toBe(false);
  });

  it('forces check target to 1', () => {
    const draft = formToDraft({ ...emptyForm([]), name: '早起', target: 9 });
    expect(draft.ok && draft.value.target).toBe(1);
  });

  it('toggles days and extracts emoji', () => {
    expect(toggleDay([1, 2], 2)).toEqual([1]);
    expect(toggleDay([1], 3)).toEqual([1, 3]);
    expect(lastGrapheme('ab👍🏽')).toBe('👍🏽');
    expect(lastGrapheme('  ')).toBe('');
  });
});
