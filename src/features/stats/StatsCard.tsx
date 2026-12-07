import { useMemo } from 'preact/hooks';
import { currentStreak, habitStartDate, longestStreak, monthRate, parseLocalDate, type Entry, type Habit, type LocalDate } from '../../domain';
import { frequencyLabel, percentText, streakUnit } from '../../ui/format';
import { hueStyle } from '../../ui/habitColor';
import { HeatGrid } from './HeatGrid';
import { countLookup, recentGrid } from './statsModel';

const RECENT_WEEKS = 12;

interface StatsCardProps {
  readonly habit: Habit;
  readonly entries: readonly Entry[];
  readonly today: LocalDate;
  readonly onOpen: () => void;
}

/** 统计页的习惯卡：当前 / 最长连续、本月完成率与最近 12 周 */
export function StatsCard({ habit, entries, today, onOpen }: StatsCardProps) {
  const stats = useMemo(() => {
    const [y, m] = parseLocalDate(today);
    return {
      current: currentStreak(habit, entries, today),
      longest: longestStreak(habit, entries, today),
      rate: monthRate(habit, entries, y, m, today),
      grid: recentGrid(habit, countLookup(entries), RECENT_WEEKS, habitStartDate(habit), today),
    };
  }, [habit, entries, today]);

  return (
    <li style={hueStyle(habit.color)}>
      <button type="button" class="stat-card" onClick={onOpen} aria-label={`查看${habit.name}的详情`}>
        <span class="stat-head">
          <span class="habit-badge habit-badge--sm" aria-hidden="true">{habit.emoji}</span>
          <span class="stat-name">
            <span class="stat-title">{habit.name}</span>
            <span class="stat-freq">{frequencyLabel(habit.frequency)}</span>
          </span>
        </span>
        <span class="stat-hero">
          <span class="display stat-hero-num">{stats.current.value}</span>
          <span class="stat-hero-unit">{streakUnit(stats.current)}<br />连续</span>
        </span>
        <HeatGrid grid={stats.grid} size="mini" label={`最近 ${RECENT_WEEKS} 周的打卡`} />
        <span class="stat-figures">
          <span>
            <span class="num">{stats.longest.value}</span> {streakUnit(stats.longest)}
            <small>最长连续</small>
          </span>
          <span>
            <span class="num">{percentText(stats.rate)}</span>
            <small>本月完成</small>
          </span>
        </span>
      </button>
    </li>
  );
}
