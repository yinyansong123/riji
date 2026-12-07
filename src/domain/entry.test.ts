import { describe, expect, it } from 'vitest';
import { adjustCount, entryId, nextEntry, normalizeCount, setNote, toggleCheck, validateEntry } from './entry';
import { makeEntry, makeHabit } from './test-fixtures';

const now = new Date(2024, 0, 5, 8);
const check = makeHabit({ id: 'c' });
const counter = makeHabit({ id: 'n', kind: 'count', target: 3 });

describe('entry changes', () => {
  it('builds id from habit and date', () => {
    expect(entryId('h', '2024-01-01')).toBe('h_2024-01-01');
  });

  it('normalizes counts', () => {
    expect(normalizeCount(check, 5)).toBe(1);
    expect(normalizeCount(counter, -2)).toBe(0);
    expect(normalizeCount(counter, 2.7)).toBe(2);
    expect(normalizeCount(counter, Number.NaN)).toBe(0);
    expect(normalizeCount(counter, 5000)).toBe(999);
  });

  it('toggles check habits on and off', () => {
    const on = toggleCheck(check, undefined, '2024-01-05', now);
    expect(on).toEqual({ id: 'c_2024-01-05', habitId: 'c', date: '2024-01-05', count: 1, updatedAt: now.toISOString() });
    expect(toggleCheck(check, on!, '2024-01-05', now)).toBeNull();
  });

  it('keeps entry with note when count drops to 0', () => {
    const withNote = setNote(check, undefined, '2024-01-05', ' 好累 ', now);
    expect(withNote).toMatchObject({ count: 0, note: '好累' });
    const toggled = toggleCheck(check, withNote!, '2024-01-05', now);
    expect(toggled).toMatchObject({ count: 1, note: '好累' });
    expect(toggleCheck(check, toggled!, '2024-01-05', now)).toMatchObject({ count: 0, note: '好累' });
  });

  it('removes entry when note cleared and count is 0', () => {
    const prev = makeEntry('c', '2024-01-05', 0, 'x');
    expect(setNote(check, prev, '2024-01-05', '', now)).toBeNull();
  });

  it('increments and decrements counts', () => {
    const one = adjustCount(counter, undefined, '2024-01-05', 1, now);
    expect(one?.count).toBe(1);
    expect(adjustCount(counter, one!, '2024-01-05', 1, now)?.count).toBe(2);
    expect(adjustCount(counter, one!, '2024-01-05', -1, now)).toBeNull();
    expect(adjustCount(counter, undefined, '2024-01-05', -1, now)).toBeNull();
  });

  it('truncates long notes and does not mutate previous entry', () => {
    const prev = makeEntry('n', '2024-01-05', 2);
    const next = nextEntry(counter, prev, '2024-01-05', { note: '字'.repeat(250) }, now);
    expect(next?.note).toHaveLength(200);
    expect(next?.count).toBe(2);
    expect(prev.note).toBeUndefined();
  });
});

describe('validateEntry', () => {
  const valid = makeEntry('n', '2024-01-05', 2, '备注');

  it('accepts valid entries', () => {
    expect(validateEntry(valid, counter)).toEqual({ ok: true, value: valid });
    const plain = makeEntry('n', '2024-01-05', 2);
    expect(validateEntry({ ...plain, extra: true }, counter)).toEqual({ ok: true, value: plain });
  });

  it.each([
    ['not object', 'x'],
    ['bad date', { ...valid, date: '2024-02-30', id: 'n_2024-02-30' }],
    ['mismatched id', { ...valid, id: 'n_2024-01-06' }],
    ['negative count', { ...valid, count: -1 }],
    ['fractional count', { ...valid, count: 1.5 }],
    ['note not string', { ...valid, note: 5 }],
    ['note too long', { ...valid, note: '字'.repeat(201) }],
    ['bad updatedAt', { ...valid, updatedAt: '' }],
  ])('rejects %s', (_, v) => {
    expect(validateEntry(v, counter).ok).toBe(false);
  });

  it('rejects unknown habit and check count above 1', () => {
    expect(validateEntry(valid, undefined).ok).toBe(false);
    expect(validateEntry(makeEntry('c', '2024-01-05', 2), check).ok).toBe(false);
  });
});
