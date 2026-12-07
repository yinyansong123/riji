import { useLayoutEffect, useMemo, useRef } from 'preact/hooks';
import { habitStartDate, parseLocalDate, type Entry, type Habit, type LocalDate } from '../../domain';
import { HeatGrid } from './HeatGrid';
import { countLookup, yearGrid } from './statsModel';

// 年热力图单列宽度（格 12px + 间距 3px），与 stats.css 保持一致
const COLUMN_PX = 15;

interface YearHeatmapProps {
  readonly habit: Habit;
  readonly entries: readonly Entry[];
  readonly today: LocalDate;
}

/** 全年热力图：可横向滚动，打开时定位到当前月份 */
export function YearHeatmap({ habit, entries, today }: YearHeatmapProps) {
  const [year, month] = parseLocalDate(today);
  const grid = useMemo(
    () => yearGrid(habit, countLookup(entries), year, habitStartDate(habit), today),
    [habit, entries, year, today],
  );
  const scroller = useRef<HTMLDivElement>(null);
  const column = grid.monthStarts[month - 1]?.column ?? 0;

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollLeft = Math.max(0, column * COLUMN_PX - el.clientWidth / 2 + COLUMN_PX * 2);
  }, [column, habit.id]);

  return (
    <div class="year-scroll" ref={scroller}>
      <HeatGrid grid={grid} size="year" label={`${year} 年的打卡热力图`} />
    </div>
  );
}
