import { describe, expect, it } from 'vitest';
import { makeEntry, makeHabit } from '../domain/test-fixtures';
import { msUntilNextDay } from './useToday';
import { groupEntriesByHabit, indexEntries, isBackupDue, replaceEntry, replaceHabit } from './selectors';

describe('selectors', () => {
  it('groups entries by habit sorted by date', () => {
    const list = [makeEntry('a', '2024-01-03'), makeEntry('b', '2024-01-01'), makeEntry('a', '2024-01-01')];
    const map = groupEntriesByHabit(list);
    expect(map.get('a')?.map((e) => e.date)).toEqual(['2024-01-01', '2024-01-03']);
    expect(map.get('b')).toHaveLength(1);
    expect(indexEntries(list).get('a_2024-01-03')?.date).toBe('2024-01-03');
  });

  it('replaces or removes entries immutably', () => {
    const list = [makeEntry('a', '2024-01-01')];
    const updated = replaceEntry(list, 'a_2024-01-01', makeEntry('a', '2024-01-01', 0, 'hi'));
    expect(updated[0]?.note).toBe('hi');
    expect(list[0]?.note).toBeUndefined();
    expect(replaceEntry(list, 'a_2024-01-01', null)).toEqual([]);
  });

  it('replaces habits keeping order', () => {
    const a = makeHabit({ id: 'a', order: 1 });
    const b = makeHabit({ id: 'b', order: 0 });
    expect(replaceHabit([a], b).map((h) => h.id)).toEqual(['b', 'a']);
    expect(replaceHabit([a, b], { ...a, name: 'x' }).find((h) => h.id === 'a')?.name).toBe('x');
  });

  it('reminds backup after 14 days', () => {
    const habit = makeHabit({ start: '2024-01-01' });
    expect(isBackupDue(null, [], '2024-03-01')).toBe(false);
    expect(isBackupDue(null, [habit], '2024-01-10')).toBe(false);
    expect(isBackupDue(null, [habit], '2024-01-20')).toBe(true);
    const recent = new Date(2024, 0, 15, 12).toISOString();
    expect(isBackupDue(recent, [habit], '2024-01-29')).toBe(false);
    expect(isBackupDue(recent, [habit], '2024-01-30')).toBe(true);
  });

  it('computes time until next local midnight', () => {
    const ms = msUntilNextDay(new Date(2024, 0, 1, 23, 59, 0));
    expect(ms).toBe(60_000 + 1000);
  });
});
