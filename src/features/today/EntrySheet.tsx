import { useEffect, useState } from 'preact/hooks';
import {
  adjustCount,
  entryId,
  graphemeLength,
  isDone,
  NOTE_MAX,
  setNote,
  toggleCheck,
  truncateGraphemes,
  type Habit,
  type LocalDate,
} from '../../domain';
import { useAppData } from '../../state/AppData';
import { Button } from '../../ui/Button';
import { monthDayZh, weekdayZh } from '../../ui/format';
import { hueStyle } from '../../ui/habitColor';
import { Ring } from '../../ui/Ring';
import { Sheet } from '../../ui/Sheet';
import { Stepper } from '../../ui/Stepper';
import { useToast } from '../../ui/Toast';

export interface EntryTarget {
  readonly habitId: string;
  readonly date: LocalDate;
}

interface EntrySheetProps {
  readonly open: boolean;
  readonly target: EntryTarget | null;
  readonly onClose: () => void;
}

function StatusRow({ habit, date }: { habit: Habit; date: LocalDate }) {
  const { byId, actions } = useAppData();
  const entry = byId.get(entryId(habit.id, date));
  const count = entry?.count ?? 0;
  if (habit.kind === 'check') {
    const done = isDone(habit, entry);
    const toggle = () => void actions.writeEntry(habit, date, (prev, now) => toggleCheck(habit, prev, date, now));
    return (
      <div class="entry-status">
        <span>{done ? '已完成' : '还没完成'}</span>
        <Ring done={done} label={done ? '取消完成' : '标记完成'} onToggle={toggle} />
      </div>
    );
  }
  const set = (n: number) => void actions.writeEntry(habit, date, (prev, now) => adjustCount(habit, prev, date, n - count, now));
  return (
    <div class="entry-status">
      <span>
        目标 <span class="num">{habit.target}</span>
      </span>
      <Stepper label="次数" value={count} min={0} max={999} onChange={set} />
    </div>
  );
}

/** 某习惯某天的记录：完成状态与备注 */
export function EntrySheet({ open, target, onClose }: EntrySheetProps) {
  const { habits, byId, actions } = useAppData();
  const toast = useToast();
  const habit = habits.find((h) => h.id === target?.habitId);
  const saved = target ? (byId.get(entryId(target.habitId, target.date))?.note ?? '') : '';
  const [draft, setDraft] = useState(saved);

  useEffect(() => {
    if (open) setDraft(saved);
  }, [open, target?.habitId, target?.date]);

  if (!habit || !target) return null;
  const { date } = target;

  const save = async () => {
    await actions.writeEntry(habit, date, (prev, now) => setNote(habit, prev, date, draft, now));
    toast(draft.trim() ? '备注已保存' : '备注已清除');
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label={`${habit.name} ${monthDayZh(date)} 的记录`}
      title={
        <span class="entry-title" style={hueStyle(habit.color)}>
          <span class="habit-badge habit-badge--sm" aria-hidden="true">{habit.emoji}</span>
          {habit.name}
        </span>
      }
      subtitle={`${monthDayZh(date)} · ${weekdayZh(date)}`}
      footer={
        <Button variant="primary" onClick={() => void save()} disabled={draft === saved}>
          保存备注
        </Button>
      }
    >
      <div style={hueStyle(habit.color)}>
        <StatusRow habit={habit} date={date} />
        <label class="field-label" for="entry-note">
          当天备注
        </label>
        <textarea
          id="entry-note"
          class="field-textarea"
          rows={4}
          value={draft}
          placeholder="记一句今天的感受、读到的页数、跑过的路……"
          onInput={(e) => setDraft(truncateGraphemes(e.currentTarget.value, NOTE_MAX))}
        />
        <p class="field-hint num">
          {graphemeLength(draft)} / {NOTE_MAX}
        </p>
      </div>
    </Sheet>
  );
}
