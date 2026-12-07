import { describe, expect, it } from 'vitest';
import { doneOn, makeHabit } from './test-fixtures';
import { monthRate } from './rate';

describe('monthRate', () => {
  it('counts scheduled days up to today', () => {
    const h = makeHabit({ start: '2023-12-01' });
    const entries = doneOn('h1', ['2024-01-01', '2024-01-03']);
    expect(monthRate(h, entries, 2024, 1, '2024-01-04')).toBe(0.5);
  });

  it('only counts days after creation', () => {
    const h = makeHabit({ start: '2024-01-09' });
    const entries = doneOn('h1', ['2024-01-05', '2024-01-09', '2024-01-10']);
    expect(monthRate(h, entries, 2024, 1, '2024-01-10')).toBe(1);
  });

  it('counts full past months', () => {
    const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekdays', days: [1] } });
    // 2024-02 的周一：5、12、19、26
    const entries = doneOn('h1', ['2024-02-05', '2024-02-12', '2024-02-13']);
    expect(monthRate(h, entries, 2024, 2, '2024-06-01')).toBe(0.5);
  });

  it('returns null when nothing is scheduled', () => {
    const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekdays', days: [0] } });
    expect(monthRate(h, [], 2024, 1, '2024-01-02')).toBeNull();
    expect(monthRate(h, [], 2024, 2, '2024-01-15')).toBeNull();
    expect(monthRate(makeHabit({ start: '2024-03-01' }), [], 2024, 1, '2024-06-01')).toBeNull();
  });

  it('uses achieved weeks over elapsed weeks for weekly habits', () => {
    const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekly', times: 2 } });
    const entries = doneOn('h1', ['2024-01-01', '2024-01-02', '2024-01-08', '2024-01-16', '2024-01-17']);
    // 1–7 达标，8–14 未达标，15–21 达标，22–28 为本周未达标不计入
    expect(monthRate(h, entries, 2024, 1, '2024-01-23')).toBeCloseTo(2 / 3);
  });

  it('includes the current week only once achieved', () => {
    const h = makeHabit({ start: '2024-01-01', frequency: { type: 'weekly', times: 1 } });
    expect(monthRate(h, [], 2024, 1, '2024-01-03')).toBeNull();
    expect(monthRate(h, doneOn('h1', ['2024-01-02']), 2024, 1, '2024-01-03')).toBe(1);
  });
});
