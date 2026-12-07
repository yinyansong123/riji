import { useState } from 'preact/hooks';
import {
  entryId,
  habitStartDate,
  isScheduled,
  parseLocalDate,
  type Entry,
  type Habit,
  type LocalDate,
} from '../../domain';
import { WEEK_ORDER, weekdayShort } from '../../ui/format';
import { Icon } from '../../ui/Icon';
import { monthMatrix, shiftMonth } from './statsModel';

interface MonthCalendarProps {
  readonly habit: Habit;
  readonly byId: ReadonlyMap<string, Entry>;
  readonly today: LocalDate;
  readonly onPick: (date: LocalDate) => void;
}

function dayClass(habit: Habit, entry: Entry | undefined, date: LocalDate, today: LocalDate): string {
  const count = entry?.count ?? 0;
  const parts = ['cal-day'];
  if (count >= habit.target) parts.push('is-done');
  else if (count > 0) parts.push('is-partial');
  if (!isScheduled(habit, date)) parts.push('is-rest');
  if (date === today) parts.push('is-today');
  return parts.join(' ');
}

/** 月历：标记完成日期，点某天查看或编辑记录 */
export function MonthCalendar({ habit, byId, today, onPick }: MonthCalendarProps) {
  const [ty, tm] = parseLocalDate(today);
  const [sy, sm] = parseLocalDate(habitStartDate(habit));
  const [view, setView] = useState({ year: ty, month: tm });
  const atStart = view.year * 12 + view.month <= sy * 12 + sm;
  const atEnd = view.year * 12 + view.month >= ty * 12 + tm;
  const start = habitStartDate(habit);

  return (
    <div class="cal">
      <div class="cal-bar">
        <button type="button" class="icon-btn" aria-label="上个月" disabled={atStart} onClick={() => setView((v) => shiftMonth(v.year, v.month, -1))}>
          <Icon name="prev" size={20} />
        </button>
        <p class="cal-caption">
          <span class="num">{view.year}</span> 年 <span class="num cal-month">{view.month}</span> 月
        </p>
        <button type="button" class="icon-btn" aria-label="下个月" disabled={atEnd} onClick={() => setView((v) => shiftMonth(v.year, v.month, 1))}>
          <Icon name="next" size={20} />
        </button>
      </div>
      <div class="cal-grid" role="grid" aria-label={`${view.year} 年 ${view.month} 月`}>
        {WEEK_ORDER.map((d) => (
          <span key={`h${d}`} class="cal-head" role="columnheader">
            {weekdayShort(d)}
          </span>
        ))}
        {monthMatrix(view.year, view.month)
          .flat()
          .map((date, i) => {
            if (!date) return <span key={`b${i}`} class="cal-blank" />;
            const entry = byId.get(entryId(habit.id, date));
            const locked = date > today || date < start;
            return (
              <button key={date} type="button" class={dayClass(habit, entry, date, today)} disabled={locked} onClick={() => onPick(date)}>
                <span class="num">{parseLocalDate(date)[2]}</span>
                {entry?.note && <span class="cal-note" aria-label="有备注" />}
              </button>
            );
          })}
      </div>
    </div>
  );
}
