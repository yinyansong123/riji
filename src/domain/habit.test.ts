import { describe, expect, it } from 'vitest';
import {
  applyHabitDraft,
  createHabit,
  generateId,
  moveHabit,
  nextOrder,
  sortByOrder,
  validateFrequency,
  validateHabit,
  validateHabitDraft,
} from './habit';
import { makeHabit } from './test-fixtures';
import { graphemeLength, truncateGraphemes } from './text';

const draft = { name: ' 喝水 ', emoji: '💧', color: 'celadon', kind: 'count', target: 8, frequency: { type: 'daily' } };

describe('validateFrequency', () => {
  it('accepts and normalizes valid frequencies', () => {
    expect(validateFrequency({ type: 'daily' })).toEqual({ ok: true, value: { type: 'daily' } });
    expect(validateFrequency({ type: 'weekly', times: 7 })).toEqual({ ok: true, value: { type: 'weekly', times: 7 } });
    expect(validateFrequency({ type: 'weekdays', days: [5, 1, 5] })).toEqual({
      ok: true,
      value: { type: 'weekdays', days: [1, 5] },
    });
  });

  it.each([
    null,
    { type: 'weekly', times: 0 },
    { type: 'weekly', times: 8 },
    { type: 'weekly', times: 1.5 },
    { type: 'weekdays', days: [] },
    { type: 'weekdays', days: [7] },
    { type: 'weekdays' },
    { type: 'monthly' },
  ])('rejects %j', (v) => {
    expect(validateFrequency(v).ok).toBe(false);
  });
});

describe('validateHabitDraft', () => {
  it('trims name and keeps count target', () => {
    const r = validateHabitDraft(draft);
    expect(r.ok && r.value.name).toBe('喝水');
    expect(r.ok && r.value.target).toBe(8);
  });

  it('forces target 1 for check habits', () => {
    const r = validateHabitDraft({ ...draft, kind: 'check', target: undefined });
    expect(r.ok && r.value.target).toBe(1);
  });

  it.each([
    ['empty name', { name: '   ' }],
    ['long name', { name: '一'.repeat(21) }],
    ['no emoji', { emoji: '' }],
    ['two emoji', { emoji: '💧💧' }],
    ['bad color', { color: 'red' }],
    ['bad kind', { kind: 'timer' }],
    ['count target 0', { target: 0 }],
    ['count target 100', { target: 100 }],
    ['check target 3', { kind: 'check', target: 3 }],
    ['bad frequency', { frequency: { type: 'x' } }],
  ])('rejects %s', (_, patch) => {
    expect(validateHabitDraft({ ...draft, ...patch }).ok).toBe(false);
  });

  it('rejects non-object input', () => {
    expect(validateHabitDraft('x').ok).toBe(false);
  });

  it('accepts 20-char names and compound emoji', () => {
    expect(validateHabitDraft({ ...draft, name: '一'.repeat(20), emoji: '👨‍👩‍👧' }).ok).toBe(true);
  });
});

describe('validateHabit', () => {
  const full = makeHabit();

  it('accepts a full habit and strips unknown fields', () => {
    const r = validateHabit({ ...full, extra: 1 });
    expect(r).toEqual({ ok: true, value: full });
  });

  it.each([
    ['not object', 1],
    ['missing id', { ...full, id: '' }],
    ['check target not 1', { ...full, target: 2 }],
    ['bad draft', { ...full, name: '' }],
    ['bad order', { ...full, order: Number.NaN }],
    ['bad archived', { ...full, archived: 'no' }],
    ['bad createdAt', { ...full, createdAt: 'yesterday' }],
  ])('rejects %s', (_, v) => {
    expect(validateHabit(v).ok).toBe(false);
  });
});

describe('habit helpers', () => {
  const now = new Date(2024, 0, 1, 9);

  it('creates and updates habits immutably', () => {
    const r = validateHabitDraft(draft);
    if (!r.ok) throw new Error(r.error);
    const h = createHabit(r.value, { id: 'x', order: 3, now });
    expect(h).toMatchObject({ id: 'x', order: 3, archived: false, createdAt: now.toISOString(), name: '喝水' });
    const updated = applyHabitDraft(h, { ...r.value, name: '多喝水' });
    expect(updated.name).toBe('多喝水');
    expect(updated.createdAt).toBe(h.createdAt);
    expect(h.name).toBe('喝水');
  });

  it('generates distinct ids', () => {
    expect(generateId()).toMatch(/^[0-9a-f]{24}$/);
    expect(generateId()).not.toBe(generateId());
  });

  it('computes next order and sorts', () => {
    const list = [makeHabit({ id: 'a', order: 2 }), makeHabit({ id: 'b', order: 0 })];
    expect(nextOrder(list)).toBe(3);
    expect(nextOrder([])).toBe(0);
    expect(sortByOrder(list).map((h) => h.id)).toEqual(['b', 'a']);
    expect(list[0]!.id).toBe('a');
  });

  it('moves habits up and down', () => {
    const list = ['a', 'b', 'c'].map((id, order) => makeHabit({ id, order }));
    expect(moveHabit(list, 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moveHabit(list, 'b', 1)).toEqual(['a', 'c', 'b']);
    expect(moveHabit(list, 'a', -1)).toEqual(['a', 'b', 'c']);
    expect(moveHabit(list, 'c', 1)).toEqual(['a', 'b', 'c']);
    expect(moveHabit(list, 'z', 1)).toEqual(['a', 'b', 'c']);
  });
});

describe('text helpers', () => {
  it('counts and truncates graphemes', () => {
    expect(graphemeLength('a👍🏽中')).toBe(3);
    expect(truncateGraphemes('一二三', 2)).toBe('一二');
  });
});
