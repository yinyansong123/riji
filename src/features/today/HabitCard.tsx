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
  /** 列表中的位置，用于初次出现时错开淡入 */
  readonly index: number;
  readonly onLongPress: () => void;
}

// 错开淡入最多计到第 5 张，保证整体时长 < 400ms
const STAGGER_CAP = 4;

/** 名称上的手写划线；完成时从左到右描出 */
function Strike() {
  return (
    <span class="habit-strike" aria-hidden="true">
      <span class="habit-strike-ink">
        <svg viewBox="0 0 100 12" preserveAspectRatio="none">
          <path d="M1 7.2C14 5.4 27 8.6 41 6.6S69 4.9 82 6.9 96 6.4 99 5.6" vector-effect="non-scaling-stroke" />
        </svg>
      </span>
    </span>
  );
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
export function HabitCard({ habit, date, entries, entry, index, onLongPress }: HabitCardProps) {
  const { today, actions } = useAppData();
  const isCount = habit.kind === 'count';
  const dec = () => void actions.writeEntry(habit, date, (prev, now) => adjustCount(habit, prev, date, -1, now));
  const inc = () => void actions.writeEntry(habit, date, (prev, now) => adjustCount(habit, prev, date, 1, now));
  const toggle = () => void actions.writeEntry(habit, date, (prev, now) => toggleCheck(habit, prev, date, now));
  const canDec = isCount && (entry?.count ?? 0) > 0;
  const { dragX, handlers } = usePressGestures({ onLongPress, onSwipeLeft: canDec ? dec : undefined });
  const done = isDone(habit, entry);

  return (
    <li class="habit-slot" style={{ ...hueStyle(habit.color), '--i': Math.min(index, STAGGER_CAP) }}>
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
          <h3 class="habit-name">
            <span class="habit-name-text">
              {habit.name}
              <Strike />
            </span>
          </h3>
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
