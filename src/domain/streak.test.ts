import { describe, expect, it } from 'vitest';
import { dateRange } from './date';
import { doneOn, makeEntry, makeHabit } from './test-fixtures';
import { currentStreak, longestStreak, weekStarts } from './streak';

describe('currentStreak (daily)', () => {
  const h = makeHabit({ start: '2024-01-01' });

  it('counts consecutive done days including today', () => {
    const entries = doneOn('h1', ['2024-01-03', '2024-01-04', '2024-01-05']);
    expect(currentStreak(h, entries, '2024-01-05')).toEqual({ value: 3, unit: 'day' });
  });

  it('does not break when today is not done yet', () => {
    const entries = doneOn('h1', ['2024-01-03', '2024-01-04']);
    expect(currentStreak(h, entries, '2024-01-05')).toEqual({ value: 2, unit: 'day' });
  });

  it('breaks when yesterday is missed', () => {
    const entries = doneOn('h1', ['2024-01-02', '2024-01-03']);
    expect(currentStreak(h, entries, '2024-01-05').value).toBe(0);
  });

  it('requires reaching target for count habits', () => {
    const c = makeHabit({ kind: 'count', target: 3 });
    const entries = [makeEntry('h1', '2024-01-04', 3), makeEntry('h1', '2024-01-05', 2)];
    expect(currentStreak(c, entries, '2024-01-05').value).toBe(1);
  });

  it('stops at creation date and ignores earlier entries', () => {
    const late = makeHabit({ start: '2024-01-04' });
    const entries = doneOn('h1', dateRange('2024-01-01', '2024-01-05'));
    expect(currentStreak(late, entries, '2024-01-05').value).toBe(2);
  });

  it('returns 0 when today is before creation', () => {
    const future = makeHabit({ start: '2024-02-01' });
    expect(currentStreak(future, [], '2024-01-05').value).toBe(0);
  });

  it('counts back-filled check-ins', () => {
    const entries = doneOn('h1', ['2024-01-05', '2024-01-03', '2024-01-04']);
    expect(currentStreak(h, entries, '2024-01-05').value).toBe(3);
  });

  it('crosses month and year boundaries', () => {
    const y = makeHabit({ start: '2023-12-25' });
    const entries = doneOn('h1', dateRange('2023-12-28', '2024-01-02'));
    expect(currentStreak(y, entries, '2024-01-02').value).toBe(6);
  });
});

describe('currentStreak (weekdays)', () => {
  // 周一、三、五
  const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekdays', days: [1, 3, 5] } });

  it('skips non-scheduled days without breaking', () => {
    const entries = doneOn('h1', ['2024-01-01', '2024-01-03', '2024-01-05', '2024-01-08']);
    expect(currentStreak(h, entries, '2024-01-09')).toEqual({ value: 4, unit: 'day' });
  });

  it('ignores done marks on non-scheduled days', () => {
    const entries = doneOn('h1', ['2024-01-02', '2024-01-03']);
    expect(currentStreak(h, entries, '2024-01-04').value).toBe(1);
  });

  it('does not break when today is scheduled but pending', () => {
    const entries = doneOn('h1', ['2024-01-03', '2024-01-05']);
    expect(currentStreak(h, entries, '2024-01-08').value).toBe(2);
  });

  it('breaks on a missed scheduled day', () => {
    const entries = doneOn('h1', ['2024-01-01', '2024-01-05']);
    expect(currentStreak(h, entries, '2024-01-06').value).toBe(1);
  });
});

describe('currentStreak (weekly)', () => {
  const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekly', times: 2 } });

  it('counts consecutive achieved weeks including this week', () => {
    const entries = doneOn('h1', ['2024-01-01', '2024-01-02', '2024-01-10', '2024-01-12', '2024-01-15', '2024-01-16']);
    expect(currentStreak(h, entries, '2024-01-17')).toEqual({ value: 3, unit: 'week' });
  });

  it('does not break when this week is not yet achieved', () => {
    const entries = doneOn('h1', ['2024-01-01', '2024-01-02', '2024-01-10', '2024-01-12', '2024-01-15']);
    expect(currentStreak(h, entries, '2024-01-17')).toEqual({ value: 2, unit: 'week' });
  });

  it('breaks on an unachieved past week', () => {
    const entries = doneOn('h1', ['2024-01-01', '2024-01-02', '2024-01-10', '2024-01-15', '2024-01-16']);
    expect(currentStreak(h, entries, '2024-01-17').value).toBe(1);
  });

  it('crosses year boundary', () => {
    const y = makeHabit({ start: '2023-12-18', frequency: { type: 'weekly', times: 1 } });
    const entries = doneOn('h1', ['2023-12-20', '2023-12-31', '2024-01-01']);
    // 2023-12-25 周与 2024-01-01 周各至少 1 次
    expect(currentStreak(y, entries, '2024-01-03').value).toBe(3);
  });
});

describe('longestStreak', () => {
  it('finds the longest daily run', () => {
    const h = makeHabit({ start: '2024-01-01' });
    const entries = doneOn('h1', ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-05', '2024-01-06']);
    expect(longestStreak(h, entries, '2024-01-07')).toEqual({ value: 3, unit: 'day' });
  });

  it('respects weekdays schedule', () => {
    const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekdays', days: [1, 5] } });
    const entries = doneOn('h1', ['2024-01-01', '2024-01-05', '2024-01-08', '2024-01-19']);
    expect(longestStreak(h, entries, '2024-01-20').value).toBe(3);
  });

  it('finds the longest weekly run', () => {
    const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekly', times: 1 } });
    const entries = doneOn('h1', ['2024-01-02', '2024-01-09', '2024-01-23', '2024-01-30', '2024-02-06', '2024-02-07']);
    expect(longestStreak(h, entries, '2024-02-10')).toEqual({ value: 3, unit: 'week' });
  });

  it('returns 0 for habits created in the future', () => {
    const d = makeHabit({ start: '2024-03-01' });
    const w = makeHabit({ start: '2024-03-01', frequency: { type: 'weekly', times: 1 } });
    expect(longestStreak(d, [], '2024-01-01').value).toBe(0);
    expect(longestStreak(w, [], '2024-01-01').value).toBe(0);
  });
});

describe('weekStarts', () => {
  it('lists Mondays covering the range', () => {
    expect(weekStarts('2024-01-03', '2024-01-15')).toEqual(['2024-01-01', '2024-01-08', '2024-01-15']);
  });
});
