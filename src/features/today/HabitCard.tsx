import {
  adjustCount,
  currentStreak,
  isDone,
  toggleCheck,
  weekProgress,
  type Entry,
  type Habit,
  type LocalDate,
} from '../../domain';
import { useAppData } from '../../state/AppData';
import { frequencyLabel, streakText } from '../../ui/format';
import { hueStyle } from '../../ui/habitColor';
import { Ring } from '../../ui/Ring';
import { usePressGestures } from '../../ui/usePressGestures';
import { Counter } from './Counter';

interface HabitCardProps {
  readonly habit: Habit;
  readonly date: LocalDate;
  readonly entries: readonly Entry[];
  readonly entry: Entry | undefined;
  readonly onLongPress: () => void;
}

function MetaLine({ habit, entries, date, today }: { habit: Habit; entries: readonly Entry[]; date: LocalDate; today: LocalDate }) {
  const streak = streakText(currentStreak(habit, entries, today));
  const week = habit.frequency.type === 'weekly' ? weekProgress(habit, entries, date, today) : null;
  return (
    <p class="habit-meta">
      {streak && <span class="habit-streak">{habit.frequency.type === 'weekly' ? streak : `🔥 ${streak}`}</span>}
      {week && (
        <span class={week.done >= week.total ? 'habit-week is-met' : 'habit-week'}>
          本周 <span class="num">{week.done}/{week.total}</span>
        </span>
      )}
      {!streak && !week && <span>{frequencyLabel(habit.frequency)}</span>}
    </p>
  );
}

/** 今天页的习惯卡片：右侧打卡，长按写备注，计数型可左滑减一 */
export function HabitCard({ habit, date, entries, entry, onLongPress }: HabitCardProps) {
  const { today, actions } = useAppData();
  const isCount = habit.kind === 'count';
  const dec = () => void actions.writeEntry(habit, date, (prev, now) => adjustCount(habit, prev, date, -1, now));
  const inc = () => void actions.writeEntry(habit, date, (prev, now) => adjustCount(habit, prev, date, 1, now));
  const toggle = () => void actions.writeEntry(habit, date, (prev, now) => toggleCheck(habit, prev, date, now));
  const canDec = isCount && (entry?.count ?? 0) > 0;
  const { dragX, handlers } = usePressGestures({ onLongPress, onSwipeLeft: canDec ? dec : undefined });
  const done = isDone(habit, entry);

  return (
    <li class="habit-slot" style={hueStyle(habit.color)}>
      {canDec && (
        <span class="habit-swipe-hint num" aria-hidden="true" style={{ opacity: Math.min(1, -dragX / 56) }}>
          −1
        </span>
      )}
      <article
        class={`habit-card no-callout${done ? ' is-done' : ''}${dragX !== 0 ? ' is-dragging' : ''}`}
        style={dragX !== 0 ? { transform: `translateX(${dragX}px)` } : undefined}
        aria-label={`${habit.name}，长按编辑备注`}
        {...handlers}
      >
        <span class="habit-badge" aria-hidden="true">
          {habit.emoji}
        </span>
        <div class="habit-main">
          <h3 class="habit-name">{habit.name}</h3>
          <MetaLine habit={habit} entries={entries} date={date} today={today} />
          {entry?.note && <p class="habit-note">{entry.note}</p>}
        </div>
        <div class="habit-action">
          {isCount ? (
            <Counter count={entry?.count ?? 0} target={habit.target} name={habit.name} onInc={inc} onDec={dec} />
          ) : (
            <Ring done={done} label={done ? `${habit.name}：已完成，点按取消` : `${habit.name}：点按完成`} onToggle={toggle} />
          )}
        </div>
      </article>
    </li>
  );
}
