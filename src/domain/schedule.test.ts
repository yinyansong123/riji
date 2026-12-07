import { describe, expect, it } from 'vitest';
import { doneOn, makeEntry, makeHabit } from './test-fixtures';
import { buildCountMap, habitStartDate, isDone, isScheduled, isWeekAchieved, weekDoneDays, weeklyTimes } from './schedule';

describe('isScheduled', () => {
  it('daily is always scheduled from creation day', () => {
    const h = makeHabit({ start: '2024-01-03' });
    expect(habitStartDate(h)).toBe('2024-01-03');
    expect(isScheduled(h, '2024-01-03')).toBe(true);
    expect(isScheduled(h, '2024-01-02')).toBe(false);
  });

  it('weekdays checks day of week', () => {
    const h = makeHabit({ frequency: { type: 'weekdays', days: [1, 3] } });
    expect(isScheduled(h, '2024-01-01')).toBe(true);
    expect(isScheduled(h, '2024-01-02')).toBe(false);
    expect(isScheduled(h, '2024-01-03')).toBe(true);
  });

  it('weekly is scheduled every day', () => {
    const h = makeHabit({ frequency: { type: 'weekly', times: 3 } });
    expect(isScheduled(h, '2024-01-06')).toBe(true);
    expect(weeklyTimes(h)).toBe(3);
    expect(weeklyTimes(makeHabit())).toBeNull();
  });
});

describe('isDone', () => {
  it('compares count with target', () => {
    const h = makeHabit({ kind: 'count', target: 3 });
    expect(isDone(h, undefined)).toBe(false);
    expect(isDone(h, null)).toBe(false);
    expect(isDone(h, makeEntry('h1', '2024-01-01', 2))).toBe(false);
    expect(isDone(h, makeEntry('h1', '2024-01-01', 3))).toBe(true);
  });

  it('ignores entries from other habits in count map', () => {
    const h = makeHabit();
    const map = buildCountMap(h, [makeEntry('h1', '2024-01-01'), makeEntry('h2', '2024-01-02')]);
    expect([...map.keys()]).toEqual(['2024-01-01']);
  });
});

describe('weekly achievement', () => {
  it('counts done days within the week, capped by today and creation', () => {
    const h = makeHabit({ start: '2024-01-03', frequency: { type: 'weekly', times: 2 } });
    const counts = buildCountMap(h, doneOn('h1', ['2024-01-02', '2024-01-03', '2024-01-05']));
    expect(weekDoneDays(h, counts, '2024-01-01', '2024-01-07')).toBe(2);
    expect(weekDoneDays(h, counts, '2024-01-01', '2024-01-04')).toBe(1);
    expect(isWeekAchieved(h, counts, '2024-01-07', '2024-01-07')).toBe(true);
    expect(isWeekAchieved(makeHabit(), counts, '2024-01-07', '2024-01-07')).toBe(false);
  });
});
