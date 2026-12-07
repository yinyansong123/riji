import { describe, expect, it } from 'vitest';
import {
  daysAgoText,
  englishDateLine,
  frequencyLabel,
  monthDayZh,
  percentText,
  streakText,
  weekdayZh,
} from './format';

describe('format', () => {
  it('formats chinese and english dates', () => {
    expect(monthDayZh('2026-12-07')).toBe('12月7日');
    expect(weekdayZh('2026-12-07')).toBe('周一');
    expect(englishDateLine('2026-12-07')).toBe('MONDAY · DEC 07');
  });

  it('labels frequencies', () => {
    expect(frequencyLabel({ type: 'daily' })).toBe('每天');
    expect(frequencyLabel({ type: 'weekly', times: 3 })).toBe('每周 3 次');
    expect(frequencyLabel({ type: 'weekdays', days: [1, 2, 3, 4, 5] })).toBe('工作日');
    expect(frequencyLabel({ type: 'weekdays', days: [0, 6] })).toBe('周末');
    expect(frequencyLabel({ type: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] })).toBe('每天');
    expect(frequencyLabel({ type: 'weekdays', days: [5, 1, 3] })).toBe('每周一、三、五');
  });

  it('describes streaks and rates', () => {
    expect(streakText({ value: 0, unit: 'day' })).toBeNull();
    expect(streakText({ value: 12, unit: 'day' })).toBe('连续 12 天');
    expect(streakText({ value: 3, unit: 'week' })).toBe('连续 3 周');
    expect(percentText(null)).toBe('—');
    expect(percentText(0.824)).toBe('82%');
  });

  it('describes relative days', () => {
    expect(daysAgoText(0)).toBe('今天');
    expect(daysAgoText(1)).toBe('昨天');
    expect(daysAgoText(9)).toBe('9 天前');
  });
});
