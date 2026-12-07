import { describe, expect, it } from 'vitest';
import { backupFileName, createBackup, parseBackup, serializeBackup, validateBackup } from './backup';
import { makeEntry, makeHabit } from './test-fixtures';

const habits = [
  makeHabit({ id: 'a' }),
  makeHabit({ id: 'b', kind: 'count', target: 5, order: 1, frequency: { type: 'weekdays', days: [1, 2] } }),
  makeHabit({ id: 'c', order: 2, archived: true, frequency: { type: 'weekly', times: 3 } }),
];
const entries = [makeEntry('a', '2024-01-01'), makeEntry('b', '2024-01-02', 3, '跑了 3 公里'), makeEntry('c', '2024-01-03')];
const now = new Date(2024, 0, 9, 22, 30);
const backup = createBackup(habits, entries, now);

describe('backup round trip', () => {
  it('serializes and parses back to identical data', () => {
    const r = parseBackup(serializeBackup(backup));
    expect(r).toEqual({ ok: true, value: backup });
  });

  it('names file by local date', () => {
    expect(backupFileName(now)).toBe('riji-backup-20240109.json');
  });

  it('accepts empty data', () => {
    expect(validateBackup(createBackup([], [], now)).ok).toBe(true);
  });
});

describe('validateBackup rejects invalid input', () => {
  const raw = JSON.parse(serializeBackup(backup)) as Record<string, unknown>;

  it.each([
    ['null', null],
    ['array', []],
    ['string', 'riji'],
    ['wrong app', { ...raw, app: 'other' }],
    ['missing app', { ...raw, app: undefined }],
    ['wrong version', { ...raw, version: 2 }],
    ['version as string', { ...raw, version: '1' }],
    ['bad exportedAt', { ...raw, exportedAt: 'never' }],
    ['habits not array', { ...raw, habits: {} }],
    ['entries missing', { ...raw, entries: undefined }],
    ['invalid habit', { ...raw, habits: [{ ...habits[0], color: 'neon' }] }],
    ['duplicate habit id', { ...raw, habits: [habits[0], habits[0]], entries: [] }],
    ['orphan entry', { ...raw, entries: [makeEntry('zzz', '2024-01-01')] }],
    ['entry without habitId', { ...raw, entries: [{ date: '2024-01-01' }] }],
    ['entry not object', { ...raw, entries: [42] }],
    ['duplicate entry', { ...raw, entries: [entries[0], entries[0]] }],
    ['invalid entry count', { ...raw, entries: [{ ...entries[0], count: 'one' }] }],
  ])('%s', (_, v) => {
    const r = validateBackup(v);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error.length).toBeGreaterThan(0);
  });

  it('reports position of invalid items', () => {
    const r = validateBackup({ ...raw, habits: [habits[0], { ...habits[1], name: '' }] });
    expect(!r.ok && r.error).toContain('第 2 个打卡项');
  });

  it('rejects malformed JSON text', () => {
    expect(parseBackup('{not json')).toEqual({ ok: false, error: '文件不是有效的 JSON' });
  });
});
