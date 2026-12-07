import { describe, expect, it } from 'vitest';
import { makeEntry, makeHabit } from '../../domain/test-fixtures';
import { buildWeek, dayMark, weekOffsetOf } from './weekModel';

describe('weekModel', () => {
  const a = makeHabit({ id: 'a', start: '2024-01-01' });
  const b = makeHabit({ id: 'b', start: '2024-01-01' });
  const today = '2024-01-10';

  it('marks days by completion', () => {
    const entries = [makeEntry('a', '2024-01-08'), makeEntry('b', '2024-01-08'), makeEntry('a', '2024-01-09')];
    expect(dayMark([a, b], entries, '2024-01-08', today)).toBe('full');
    expect(dayMark([a, b], entries, '2024-01-09', today)).toBe('partial');
    expect(dayMark([a, b], entries, '2024-01-10', today)).toBe('empty');
    expect(dayMark([a, b], entries, '2024-01-11', today)).toBe('future');
    expect(dayMark([], entries, '2024-01-09', today)).toBe('none');
  });

  it('builds a monday-first week and offsets', () => {
    const week = buildWeek([a], [], -1, today);
    expect(week.map((d) => d.date)[0]).toBe('2024-01-01');
    expect(week).toHaveLength(7);
    expect(weekOffsetOf('2024-01-03', today)).toBe(-1);
    expect(weekOffsetOf(today, today)).toBe(0);
  });
});
