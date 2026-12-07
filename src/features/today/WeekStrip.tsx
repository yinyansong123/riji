import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { dayOfWeek, type Entry, type Habit, type LocalDate } from '../../domain';
import { monthDay, weekdayShort } from '../../ui/format';
import { Icon } from '../../ui/Icon';
import { buildWeek, weekOffsetOf, type WeekDay } from './weekModel';

const SWIPE_MIN = 48;

interface WeekStripProps {
  readonly habits: readonly Habit[];
  readonly entries: readonly Entry[];
  readonly today: LocalDate;
  readonly selected: LocalDate;
  readonly onSelect: (date: LocalDate) => void;
}

const MARK_LABEL = { full: '全部完成', partial: '部分完成', empty: '未完成', none: '无安排', future: '未到' } as const;

function DayButton({ day, today, selected, onSelect }: { day: WeekDay; today: LocalDate; selected: boolean; onSelect: () => void }) {
  const isFuture = day.mark === 'future';
  const label = `${monthDay(day.date).month}月${monthDay(day.date).day}日，${MARK_LABEL[day.mark]}`;
  return (
    <button
      type="button"
      class={`week-day${selected ? ' is-selected' : ''}${day.date === today ? ' is-today' : ''}`}
      disabled={isFuture}
      aria-pressed={selected}
      aria-label={label}
      onClick={onSelect}
    >
      <span class="week-day-name">{day.date === today ? '今' : weekdayShort(dayOfWeek(day.date))}</span>
      <span class="num week-day-num">{monthDay(day.date).day}</span>
      <span class={`week-dot is-${day.mark}`} aria-hidden="true" />
    </button>
  );
}

/** 周条：浏览本周及之前各周，点击某天切换列表 */
export function WeekStrip({ habits, entries, today, selected, onSelect }: WeekStripProps) {
  const [offset, setOffset] = useState(() => weekOffsetOf(selected, today));
  const startX = useRef<number | null>(null);

  useEffect(() => setOffset(weekOffsetOf(selected, today)), [selected, today]);

  const days = useMemo(() => buildWeek(habits, entries, offset, today), [habits, entries, offset, today]);
  const first = days[0]!.date;
  const { month } = monthDay(first);
  const go = (delta: number) => setOffset((o) => Math.min(0, o + delta));

  const onPointerDown = (e: PointerEvent) => {
    startX.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (dx > SWIPE_MIN) go(-1);
    else if (dx < -SWIPE_MIN) go(1);
  };

  return (
    <section class="week" aria-label="选择日期">
      <div class="week-bar">
        <button type="button" class="icon-btn" aria-label="上一周" onClick={() => go(-1)}>
          <Icon name="prev" size={20} />
        </button>
        <p class="week-caption">
          <span class="num">{first.slice(0, 4)}</span> · {month}月{offset === 0 ? ' · 本周' : ''}
        </p>
        <button type="button" class="icon-btn" aria-label="下一周" disabled={offset >= 0} onClick={() => go(1)}>
          <Icon name="next" size={20} />
        </button>
      </div>
      <div class="week-days no-callout" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (startX.current = null)}>
        {days.map((d) => (
          <DayButton key={d.date} day={d} today={today} selected={d.date === selected} onSelect={() => onSelect(d.date)} />
        ))}
      </div>
    </section>
  );
}
