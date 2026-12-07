import { describe, expect, it } from 'vitest';
import { makeEntry, makeHabit } from '../../domain/test-fixtures';
import { countLookup, monthMatrix, notedEntries, recentGrid, shiftMonth, totalDone, yearGrid } from './statsModel';

describe('statsModel', () => {
  const habit = makeHabit({ id: 'h', kind: 'count', target: 4, start: '2024-03-01' });
  const entries = [makeEntry('h', '2024-03-04', 2, '一半'), makeEntry('h', '2024-03-05', 4), makeEntry('h', '2024-03-06', 1, '少')];
  const counts = countLookup(entries);

  it('builds a full-year grid with month columns', () => {
    const grid = yearGrid(habit, counts, 2024, '2024-03-01', '2024-03-06');
    expect(grid.columns.length).toBeGreaterThanOrEqual(53);
    expect(grid.columns[0]?.[0]?.date).toBe('2024-01-01');
    expect(grid.monthStarts[0]).toEqual({ month: 1, column: 0 });
    const march = grid.columns[grid.monthStarts[2]!.column]!;
    expect(march.some((c) => c.date === '2024-03-01')).toBe(true);
    const cell = grid.columns.flat().find((c) => c.date === '2024-03-04');
    expect(cell).toMatchObject({ level: 2, off: false });
    expect(grid.columns.flat().find((c) => c.date === '2024-02-01')?.off).toBe(true);
    expect(grid.columns.flat().find((c) => c.date === '2024-03-07')?.off).toBe(true);
  });

  it('builds a recent grid ending this week', () => {
    const grid = recentGrid(habit, counts, 12, '2024-03-01', '2024-03-06');
    expect(grid.columns).toHaveLength(12);
    expect(grid.columns[11]?.[0]?.date).toBe('2024-03-04');
    expect(grid.columns[11]?.[1]?.level).toBe(4);
  });

  it('builds a monday-first month matrix', () => {
    const rows = monthMatrix(2024, 3);
    expect(rows[0]?.slice(0, 4)).toEqual([null, null, null, null]);
    expect(rows[0]?.[4]).toBe('2024-03-01');
    expect(rows.flat().filter(Boolean)).toHaveLength(31);
  });

  it('lists notes newest first and counts done days', () => {
    expect(notedEntries(entries).map((e) => e.date)).toEqual(['2024-03-06', '2024-03-04']);
    expect(totalDone(habit, entries)).toBe(1);
  });

  it('shifts months across years', () => {
    expect(shiftMonth(2024, 1, -1)).toEqual({ year: 2023, month: 12 });
    expect(shiftMonth(2024, 12, 1)).toEqual({ year: 2025, month: 1 });
  });
});
