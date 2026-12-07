import { useLayoutEffect, useMemo, useRef } from 'preact/hooks';
import { habitStartDate, parseLocalDate, type Entry, type Habit, type LocalDate } from '../../domain';
import { HeatGrid, YEAR_COLUMN_PX as COLUMN_PX } from './HeatGrid';
import { countLookup, yearGrid } from './statsModel';

// 左侧星期标注：只标一、三、五，其余留空
const WEEKDAY_MARKS = ['一', '', '三', '', '五', '', ''] as const;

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
    // 对齐到整列，保证左侧第一列格子完整
    const target = column * COLUMN_PX - el.clientWidth / 2 + COLUMN_PX * 2;
    const clamped = Math.min(target, el.scrollWidth - el.clientWidth);
    el.scrollLeft = Math.max(0, Math.floor(clamped / COLUMN_PX) * COLUMN_PX);
  }, [column, habit.id]);

  return (
    <div class="year-wrap">
      <div class="year-weekdays" aria-hidden="true">
        {WEEKDAY_MARKS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div class="year-scroll" ref={scroller}>
        <HeatGrid grid={grid} size="year" label={`${year} 年的打卡热力图`} />
      </div>
    </div>
  );
}
