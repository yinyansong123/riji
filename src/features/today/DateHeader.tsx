import type { LocalDate, Progress } from '../../domain';
import { englishDateLine, monthDay, weekdayZh } from '../../ui/format';

interface DateHeaderProps {
  readonly date: LocalDate;
  readonly isToday: boolean;
  readonly progress: Progress;
}

/** 页面顶部：大字号日期、星期与当天进度 */
export function DateHeader({ date, isToday, progress }: DateHeaderProps) {
  const { month, day } = monthDay(date);
  const ratio = progress.total === 0 ? 0 : progress.done / progress.total;
  const allDone = progress.total > 0 && progress.done === progress.total;
  return (
    <header class="date-head">
      <p class="eyebrow">{englishDateLine(date)}</p>
      <h1 class="date-title">
        <span class="display date-num">{month}</span>
        <span class="date-unit">月</span>
        <span class="display date-num">{day}</span>
        <span class="date-unit">日</span>
        <span class="date-weekday">{weekdayZh(date)}</span>
      </h1>
      {progress.total > 0 && (
        <div class="date-progress">
          <p class="date-progress-text">
            {isToday ? '今天完成' : '这天完成'}
            <span class="num date-progress-num">
              {progress.done}
              <span class="muted">/{progress.total}</span>
            </span>
            {allDone && <span class="date-progress-stamp">全勤</span>}
          </p>
          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill" style={{ transform: `scaleX(${ratio})` }} />
          </div>
        </div>
      )}
    </header>
  );
}
