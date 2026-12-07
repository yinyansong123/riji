import type { Entry } from '../../domain';
import { monthDay, weekdayZh } from '../../ui/format';
import { notedEntries } from './statsModel';

/** 备注时间线：按日期倒序 */
export function NoteTimeline({ entries }: { readonly entries: readonly Entry[] }) {
  const notes = notedEntries(entries);
  if (notes.length === 0) {
    return <p class="timeline-empty">还没有备注。在今天页长按卡片，就能为那天写一句。</p>;
  }
  return (
    <ol class="timeline">
      {notes.map((e) => {
        const { month, day } = monthDay(e.date);
        return (
          <li key={e.id} class="timeline-item">
            <time class="timeline-date" dateTime={e.date}>
              <span class="num">
                {String(month).padStart(2, '0')}.{String(day).padStart(2, '0')}
              </span>
              <small>{weekdayZh(e.date)}</small>
            </time>
            <p class="timeline-text">{e.note}</p>
          </li>
        );
      })}
    </ol>
  );
}
