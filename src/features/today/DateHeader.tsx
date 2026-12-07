import { useEffect, useRef, useState } from 'preact/hooks';
import type { LocalDate, Progress } from '../../domain';
import { englishDateLine, monthDay } from '../../ui/format';
import { DayStamp } from './DayStamp';

// 盖章 + 墨点散开的总时长，结束后移除庆祝层
const CELEBRATE_MS = 1300;

// 本次会话里已经庆祝过的日期，同一天只播一次
const celebrated = new Set<LocalDate>();

interface DateHeaderProps {
  readonly date: LocalDate;
  readonly isToday: boolean;
  readonly progress: Progress;
}

/** 只在"看着今天、由未完成变为全部完成"的那一刻返回 true */
function useCelebrate(date: LocalDate, isToday: boolean, allDone: boolean): boolean {
  const [active, setActive] = useState(false);
  const prev = useRef({ date, allDone });
  useEffect(() => {
    const p = prev.current;
    prev.current = { date, allDone };
    if (!isToday || p.date !== date || p.allDone || !allDone || celebrated.has(date)) return;
    celebrated.add(date);
    setActive(true);
  }, [date, isToday, allDone]);
  // 计时独立于检测：期间状态再变化也能按时收起庆祝层
  useEffect(() => {
    if (!active) return undefined;
    const timer = setTimeout(() => setActive(false), CELEBRATE_MS);
    return () => clearTimeout(timer);
  }, [active]);
  return active;
}

/** 页面顶部：大字号日期与邮戳构图，下方是当天进度 */
export function DateHeader({ date, isToday, progress }: DateHeaderProps) {
  const { month, day } = monthDay(date);
  const ratio = progress.total === 0 ? 0 : progress.done / progress.total;
  const allDone = progress.total > 0 && progress.done === progress.total;
  const celebrate = useCelebrate(date, isToday, allDone);
  const stampLabel = isToday ? 'TODAY' : `${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
  return (
    <header class="date-head">
      <div class="date-top">
        <div class="date-lockup">
          <p class="eyebrow">{englishDateLine(date)}</p>
          <h1 class="date-title">
            <span class="display date-num">{month}</span>
            <span class="date-unit">月</span>
            <span class="display date-num">{day}</span>
            <span class="date-unit">日</span>
          </h1>
        </div>
        {progress.total > 0 && <DayStamp done={progress.done} total={progress.total} label={stampLabel} celebrate={celebrate} />}
      </div>
      {progress.total > 0 && (
        <div class="date-progress">
          <p class="date-progress-text">
            {isToday ? '今天完成' : '这天完成'}
            <span class="num date-progress-num">
              {progress.done}
              <span class="muted">/{progress.total}</span>
            </span>
            {allDone && <span class="date-progress-done">都写满了</span>}
          </p>
          <div class="progress-track" aria-hidden="true">
            <div class={`progress-fill${allDone ? ' is-full' : ''}`} style={{ transform: `scaleX(${ratio})` }} />
          </div>
        </div>
      )}
    </header>
  );
}
