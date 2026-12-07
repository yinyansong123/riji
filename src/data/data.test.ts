import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parseBackup, serializeBackup } from '../domain/backup';
import { makeEntry, makeHabit } from '../domain/test-fixtures';
import { closeDb } from './db';
import {
  deleteHabit,
  exportAll,
  getEntry,
  getHabit,
  getMeta,
  listAllEntries,
  listEntriesByDateRange,
  listEntriesByHabit,
  listHabits,
  replaceAll,
  saveHabit,
  setHabitArchived,
  setMeta,
  updateHabitOrder,
  upsertEntry,
} from './index';

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(async () => {
  await closeDb();
});

describe('habits repository', () => {
  it('saves, lists by order, archives and deletes with entries', async () => {
    await saveHabit(makeHabit({ id: 'a', order: 1 }));
    await saveHabit(makeHabit({ id: 'b', order: 0 }));
    expect((await listHabits()).map((h) => h.id)).toEqual(['b', 'a']);

    await updateHabitOrder(['a', 'b', 'missing']);
    expect((await listHabits()).map((h) => h.id)).toEqual(['a', 'b']);

    expect((await setHabitArchived('a', true))?.archived).toBe(true);
    expect(await setHabitArchived('zzz', true)).toBeUndefined();

    await upsertEntry({ habitId: 'a', date: '2024-01-01' }, makeEntry('a', '2024-01-01'));
    await upsertEntry({ habitId: 'b', date: '2024-01-01' }, makeEntry('b', '2024-01-01'));
    await deleteHabit('a');
    expect(await getHabit('a')).toBeUndefined();
    expect((await listAllEntries()).map((e) => e.id)).toEqual(['b_2024-01-01']);
  });
});

describe('entries repository', () => {
  it('upserts, deletes empty entries and queries by habit and range', async () => {
    const key = { habitId: 'a', date: '2024-01-02' };
    await upsertEntry(key, makeEntry('a', '2024-01-02', 2));
    await upsertEntry({ habitId: 'a', date: '2024-01-01' }, makeEntry('a', '2024-01-01'));
    await upsertEntry({ habitId: 'b', date: '2024-01-03' }, makeEntry('b', '2024-01-03'));
    expect((await getEntry('a', '2024-01-02'))?.count).toBe(2);
    expect((await listEntriesByHabit('a')).map((e) => e.date)).toEqual(['2024-01-01', '2024-01-02']);
    expect((await listEntriesByDateRange('2024-01-02', '2024-01-03')).map((e) => e.id)).toEqual([
      'a_2024-01-02',
      'b_2024-01-03',
    ]);
    expect(await listEntriesByDateRange('2024-01-05', '2024-01-01')).toEqual([]);

    expect(await upsertEntry(key, makeEntry('a', '2024-01-02', 0))).toBeNull();
    expect(await getEntry('a', '2024-01-02')).toBeUndefined();
    await upsertEntry(key, makeEntry('a', '2024-01-02', 0, '记一笔'));
    expect((await getEntry('a', '2024-01-02'))?.note).toBe('记一笔');
    await upsertEntry(key, null);
    expect(await getEntry('a', '2024-01-02')).toBeUndefined();
  });

  it('rejects entries whose id does not match the key', async () => {
    await expect(upsertEntry({ habitId: 'a', date: '2024-01-01' }, makeEntry('a', '2024-01-02'))).rejects.toThrow();
  });
});

describe('meta repository', () => {
  it('returns default and stores values', async () => {
    expect(await getMeta('lastBackupAt')).toBeNull();
    await setMeta('lastBackupAt', '2024-01-01T00:00:00.000Z');
    expect(await getMeta('lastBackupAt')).toBe('2024-01-01T00:00:00.000Z');
  });
});

describe('backup import / export', () => {
  it('export then import restores identical data and keeps meta', async () => {
    const habit = makeHabit({ id: 'a', kind: 'count', target: 4 });
    await saveHabit(habit);
    await upsertEntry({ habitId: 'a', date: '2024-01-01' }, makeEntry('a', '2024-01-01', 3, '好'));
    await setMeta('lastBackupAt', '2024-01-02T00:00:00.000Z');
    const exported = await exportAll(new Date(2024, 0, 3));

    await saveHabit(makeHabit({ id: 'other' }));
    await upsertEntry({ habitId: 'other', date: '2024-01-05' }, makeEntry('other', '2024-01-05'));

    const parsed = parseBackup(serializeBackup(exported));
    if (!parsed.ok) throw new Error(parsed.error);
    await replaceAll(parsed.value);

    const again = await exportAll(new Date(2024, 0, 3));
    expect(again).toEqual(exported);
    expect(await getMeta('lastBackupAt')).toBe('2024-01-02T00:00:00.000Z');
  });
});
