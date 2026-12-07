import { useMemo, useState } from 'preact/hooks';
import { currentStreak, longestStreak, monthRate, parseLocalDate, type Entry, type Habit, type LocalDate } from '../../domain';
import { useAppData, useHabitEntries } from '../../state/AppData';
import { Button } from '../../ui/Button';
import { frequencyLabel, percentText, streakUnit } from '../../ui/format';
import { hueStyle } from '../../ui/habitColor';
import { Sheet } from '../../ui/Sheet';
import { useToast } from '../../ui/Toast';
import { EntrySheet, type EntryTarget } from '../today/EntrySheet';
import { MonthCalendar } from './MonthCalendar';
import { NoteTimeline } from './NoteTimeline';
import { totalDone } from './statsModel';
import { YearHeatmap } from './YearHeatmap';

interface HabitDetailSheetProps {
  readonly open: boolean;
  readonly habitId: string | null;
  readonly onClose: () => void;
  readonly onEdit: (habitId: string) => void;
}

function DetailHero({ habit, entries, today }: { habit: Habit; entries: readonly Entry[]; today: LocalDate }) {
  const s = useMemo(() => {
    const [y, m] = parseLocalDate(today);
    return {
      current: currentStreak(habit, entries, today),
      longest: longestStreak(habit, entries, today),
      rate: monthRate(habit, entries, y, m, today),
      total: totalDone(habit, entries),
    };
  }, [habit, entries, today]);
  return (
    <section class="detail-hero">
      <p class="eyebrow">CURRENT STREAK</p>
      <p class="detail-streak">
        <span class="display detail-streak-num">{s.current.value}</span>
        <span class="detail-streak-unit">{streakUnit(s.current)} 连续</span>
      </p>
      <dl class="detail-figures">
        <div>
          <dt>最长连续</dt>
          <dd><span class="num">{s.longest.value}</span> {streakUnit(s.longest)}</dd>
        </div>
        <div>
          <dt>本月完成</dt>
          <dd class="num">{percentText(s.rate)}</dd>
        </div>
        <div>
          <dt>累计达成</dt>
          <dd><span class="num">{s.total}</span> 天</dd>
        </div>
      </dl>
    </section>
  );
}

/** 习惯详情（全屏）：连续、全年热力图、月历、备注时间线 */
export function HabitDetailSheet({ open, habitId, onClose, onEdit }: HabitDetailSheetProps) {
  const { habits, byId, today, actions } = useAppData();
  const toast = useToast();
  const entries = useHabitEntries(habitId);
  const [pick, setPick] = useState<{ open: boolean; target: EntryTarget | null }>({ open: false, target: null });
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return null;
  const [year] = parseLocalDate(today);

  const archive = async () => {
    const ok = await actions.archiveHabit(habit.id, !habit.archived);
    if (!ok) return;
    toast(habit.archived ? '已恢复' : '已归档，可在「我的」里恢复');
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      fullscreen
      label={`${habit.name}详情`}
      title={
        <span class="entry-title" style={hueStyle(habit.color)}>
          <span class="habit-badge habit-badge--sm" aria-hidden="true">{habit.emoji}</span>
          {habit.name}
        </span>
      }
      subtitle={frequencyLabel(habit.frequency)}
      footer={
        <>
          <Button onClick={() => onEdit(habit.id)}>编辑</Button>
          <Button variant="quiet" onClick={() => void archive()}>
            {habit.archived ? '恢复' : '归档'}
          </Button>
        </>
      }
    >
      <div class="detail" style={hueStyle(habit.color)}>
        <DetailHero habit={habit} entries={entries} today={today} />
        <section class="detail-section">
          <h3 class="section-title">
            <span class="num">{year}</span> 全年
          </h3>
          <YearHeatmap habit={habit} entries={entries} today={today} />
        </section>
        <section class="detail-section">
          <h3 class="section-title">月历</h3>
          <MonthCalendar habit={habit} byId={byId} today={today} onPick={(date) => setPick({ open: true, target: { habitId: habit.id, date } })} />
        </section>
        <section class="detail-section">
          <h3 class="section-title">备注</h3>
          <NoteTimeline entries={entries} />
        </section>
      </div>
      <EntrySheet open={pick.open} target={pick.target} onClose={() => setPick((p) => ({ ...p, open: false }))} />
    </Sheet>
  );
}
