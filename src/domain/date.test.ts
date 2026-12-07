import { describe, expect, it } from 'vitest';
import {
  addDays,
  canCheckIn,
  compactLocalDate,
  dateRange,
  dayOfWeek,
  daysInMonth,
  diffDays,
  isValidLocalDate,
  localDateToDate,
  makeLocalDate,
  maxDate,
  minDate,
  monthBounds,
  parseLocalDate,
  startOfWeek,
  toLocalDate,
  weekDates,
} from './date';

describe('date utils', () => {
  it('formats using local time, not UTC', () => {
    expect(toLocalDate(new Date(2024, 0, 1, 0, 5))).toBe('2024-01-01');
    expect(toLocalDate(new Date(2024, 11, 31, 23, 59))).toBe('2024-12-31');
  });

  it('validates local date strings', () => {
    expect(isValidLocalDate('2024-02-29')).toBe(true);
    expect(isValidLocalDate('2023-02-29')).toBe(false);
    expect(isValidLocalDate('2024-13-01')).toBe(false);
    expect(isValidLocalDate('2024-1-01')).toBe(false);
    expect(isValidLocalDate(20240101)).toBe(false);
    expect(() => parseLocalDate('bad')).toThrow();
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2024-01-31', 1)).toBe('2024-02-01');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-12-31', 1)).toBe('2025-01-01');
    expect(addDays('2025-01-01', -1)).toBe('2024-12-31');
    expect(makeLocalDate(2024, 13, 1)).toBe('2025-01-01');
    expect(localDateToDate('2024-03-05').getDate()).toBe(5);
  });

  it('computes day differences', () => {
    expect(diffDays('2024-01-01', '2024-12-31')).toBe(365);
    expect(diffDays('2024-03-10', '2024-03-09')).toBe(-1);
  });

  it('uses Monday as first day of week', () => {
    expect(dayOfWeek('2024-01-01')).toBe(1);
    expect(startOfWeek('2024-01-07')).toBe('2024-01-01');
    expect(startOfWeek('2024-01-01')).toBe('2024-01-01');
    expect(startOfWeek('2025-01-01')).toBe('2024-12-30');
    expect(weekDates('2024-01-03')).toEqual([
      '2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05', '2024-01-06', '2024-01-07',
    ]);
  });

  it('builds ranges and month bounds', () => {
    expect(dateRange('2024-02-27', '2024-03-01')).toEqual(['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01']);
    expect(dateRange('2024-03-02', '2024-03-01')).toEqual([]);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
    expect(monthBounds(2024, 12)).toEqual({ first: '2024-12-01', last: '2024-12-31' });
    expect(minDate('2024-01-02', '2024-01-01')).toBe('2024-01-01');
    expect(maxDate('2024-01-02', '2024-01-01')).toBe('2024-01-02');
  });

  it('forbids check-in on future dates', () => {
    expect(canCheckIn('2024-01-01', '2024-01-05')).toBe(true);
    expect(canCheckIn('2024-01-05', '2024-01-05')).toBe(true);
    expect(canCheckIn('2024-01-06', '2024-01-05')).toBe(false);
    expect(canCheckIn('nope', '2024-01-05')).toBe(false);
  });

  it('formats compact date for file names', () => {
    expect(compactLocalDate(new Date(2024, 6, 9, 23, 30))).toBe('20240709');
  });
});
