import { useMemo } from 'preact/hooks';
import {
  currentStreak,
  habitStartDate,
  longestStreak,
  monthRate,
  parseLocalDate,
  type Entry,
  type Habit,
  type LocalDate,
  type Streak,
} from '../../domain';
import { frequencyLabel, percentText, streakUnit } from '../../ui/format';
import { hueStyle } from '../../ui/habitColor';
import { HeatGrid } from './HeatGrid';
import { countLookup, recentGrid } from './statsModel';

const RECENT_WEEKS = 12;

interface StatsCardProps {
  readonly habit: Habit;
  readonly entries: readonly Entry[];
  readonly today: LocalDate;
  /** 主卡：放大连续天数与热力条 */
  readonly featured?: boolean;
  readonly onOpen: () => void;
}

/** 当前连续：为 0 时不显示巨大的 0，改为一句鼓励 */
export function StreakFigure({ streak, size }: { readonly streak: Streak; readonly size: 'hero' | 'feature' | 'compact' }) {
  if (streak.value <= 0) {
    const lead = streak.unit === 'week' ? '这周开始' : '今天开始';
    return <span class={`streak-start streak-start--${size}`}>{lead}，第 1 {streakUnit(streak)}</span>;
  }
  return (
    <span class={`streak-figure streak-figure--${size}`}>
      <span class="display streak-figure-num">{streak.value}</span>
      <span class="streak-figure-unit">{streakUnit(streak)}连续</span>
    </span>
  );
}

/** 统计页的习惯卡：当前 / 最长连续、本月完成率与最近 12 周 */
export function StatsCard({ habit, entries, today, featured = false, onOpen }: StatsCardProps) {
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
    <li style={hueStyle(habit.color)} class={featured ? 'stat-item is-featured' : 'stat-item'}>
      <button type="button" class={`stat-card${featured ? ' stat-card--feature' : ''}`} onClick={onOpen} aria-label={`查看${habit.name}的详情`}>
        <span class="stat-head">
          <span class="habit-badge habit-badge--sm" aria-hidden="true">{habit.emoji}</span>
          <span class="stat-name">
            <span class="stat-title">{habit.name}</span>
            <span class="stat-freq">{frequencyLabel(habit.frequency)}</span>
          </span>
          {featured && stats.current.value > 0 && <span class="stat-tag">坚持最久</span>}
        </span>
        <span class="stat-hero">
          <StreakFigure streak={stats.current} size={featured ? 'feature' : 'compact'} />
        </span>
        <HeatGrid grid={stats.grid} size={featured ? 'feature' : 'mini'} label={`最近 ${RECENT_WEEKS} 周的打卡`} />
        <span class="stat-figures">
          <span>
            <span class="num">{stats.longest.value}</span> {streakUnit(stats.longest)}
            <small>{featured ? '最长连续' : '最长'}</small>
          </span>
          <span>
            <span class="num">{percentText(stats.rate)}</span>
            <small>{featured ? '本月完成' : '本月'}</small>
          </span>
        </span>
      </button>
    </li>
  );
}
