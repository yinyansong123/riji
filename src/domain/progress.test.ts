import { describe, expect, it } from 'vitest';
import { doneOn, makeEntry, makeHabit } from './test-fixtures';
import { dayProgress, habitsForDay, heatLevel, todayProgress, weekProgress } from './progress';

const daily = makeHabit({ id: 'a', order: 2 });
const mwf = makeHabit({ id: 'b', order: 1, frequency: { type: 'weekdays', days: [1, 3, 5] } });
const weekly = makeHabit({ id: 'c', order: 0, frequency: { type: 'weekly', times: 2 } });
const archived = makeHabit({ id: 'd', archived: true });
const later = makeHabit({ id: 'e', start: '2024-02-01' });
const habits = [daily, mwf, weekly, archived, later];

describe('todayProgress', () => {
  it('counts scheduled, unarchived habits only', () => {
    expect(todayProgress(habits, [], '2024-01-02')).toEqual({ done: 0, total: 2 });
    expect(todayProgress(habits, [], '2024-01-03')).toEqual({ done: 0, total: 3 });
  });

  it('treats weekly habits achieved this week as done today', () => {
    const entries = [...doneOn('c', ['2024-01-01', '2024-01-02']), makeEntry('a', '2024-01-03')];
    expect(todayProgress(habits, entries, '2024-01-03')).toEqual({ done: 2, total: 3 });
  });

  it('supports past days for the week strip', () => {
    const entries = doneOn('b', ['2024-01-01']);
    expect(dayProgress(habits, entries, '2024-01-01', '2024-01-05')).toEqual({ done: 1, total: 3 });
  });

  it('sorts habits of a day by order', () => {
    expect(habitsForDay(habits, '2024-01-01').map((h) => h.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('weekProgress', () => {
  it('reports done days over weekly times', () => {
    const entries = doneOn('c', ['2024-01-01', '2024-01-08']);
    expect(weekProgress(weekly, entries, '2024-01-03', '2024-01-03')).toEqual({ done: 1, total: 2 });
  });

  it('reports scheduled days for weekdays habits', () => {
    const entries = doneOn('b', ['2024-01-01', '2024-01-05']);
    expect(weekProgress(mwf, entries, '2024-01-03', '2024-01-03')).toEqual({ done: 1, total: 3 });
    expect(weekProgress(mwf, entries, '2024-01-03', '2024-01-07')).toEqual({ done: 2, total: 3 });
  });
});

describe('heatLevel', () => {
  it('maps count ratio to 5 levels', () => {
    const c = makeHabit({ kind: 'count', target: 8 });
    expect(heatLevel(c, 0)).toBe(0);
    expect(heatLevel(c, 1)).toBe(1);
    expect(heatLevel(c, 4)).toBe(2);
    expect(heatLevel(c, 6)).toBe(3);
    expect(heatLevel(c, 12)).toBe(4);
    expect(heatLevel(daily, 1)).toBe(4);
  });
});
