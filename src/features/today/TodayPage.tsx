import { useEffect, useState } from 'preact/hooks';
import { dayProgress, entryId, habitsForDay, type LocalDate } from '../../domain';
import { useAppData } from '../../state/AppData';
import { useNav } from '../../state/nav';
import { isBackupDue } from '../../state/selectors';
import { Icon } from '../../ui/Icon';
import { BackupBanner } from './BackupBanner';
import { DateHeader } from './DateHeader';
import { EmptyToday } from './EmptyToday';
import { EntrySheet, type EntryTarget } from './EntrySheet';
import { HabitCard } from './HabitCard';
import { WeekStrip } from './WeekStrip';
import './today.css';

interface TodayPageProps {
  readonly backupDismissed: boolean;
  readonly onDismissBackup: () => void;
}

/** 今天页 */
export function TodayPage({ backupDismissed, onDismissBackup }: TodayPageProps) {
  const { status, today, habits, entries, byHabit, byId, lastBackupAt } = useAppData();
  const nav = useNav();
  const [selected, setSelected] = useState<LocalDate>(today);
  const [sheet, setSheet] = useState<{ open: boolean; target: EntryTarget | null }>({ open: false, target: null });

  // 跨过午夜时，若正看着"今天"，跟随切换到新的一天
  const [lastToday, setLastToday] = useState(today);
  useEffect(() => {
    if (today === lastToday) return;
    setSelected((s) => (s === lastToday ? today : s));
    setLastToday(today);
  }, [today, lastToday]);

  if (status === 'loading') return <div class="page-loading" aria-busy="true" />;

  const active = habits.filter((h) => !h.archived);
  if (active.length === 0) return <EmptyToday onCreate={() => nav.openEditor(null)} />;

  const planned = habitsForDay(active, selected);
  const showBanner = !backupDismissed && isBackupDue(lastBackupAt, habits, today);

  return (
    <div class="today">
      {showBanner && <BackupBanner onGo={() => nav.goTab('settings')} onDismiss={onDismissBackup} />}
      <DateHeader date={selected} isToday={selected === today} progress={dayProgress(active, entries, selected, today)} />
      <WeekStrip habits={active} entries={entries} today={today} selected={selected} onSelect={setSelected} />
      {selected !== today && (
        <div class="backfill-note">
          <span>正在补记 · 过去的日子也可以打卡</span>
          <button type="button" class="chip" onClick={() => setSelected(today)}>
            回到今天
          </button>
        </div>
      )}
      {planned.length === 0 ? (
        <p class="day-empty">这天没有安排的打卡，歇一歇也好。</p>
      ) : (
        <ul class="habit-list" aria-label="打卡列表">
          {planned.map((h, i) => (
            <HabitCard
              key={h.id}
              index={i}
              habit={h}
              date={selected}
              entries={byHabit.get(h.id) ?? []}
              entry={byId.get(entryId(h.id, selected))}
              onLongPress={() => setSheet({ open: true, target: { habitId: h.id, date: selected } })}
            />
          ))}
        </ul>
      )}
      <button type="button" class="add-slot" onClick={() => nav.openEditor(null)}>
        <Icon name="plus" size={18} />
        新建打卡
      </button>
      <p class="today-tip">长按卡片可以写备注{planned.some((h) => h.kind === 'count') ? '，计数卡片左滑减一' : ''}</p>
      <EntrySheet open={sheet.open} target={sheet.target} onClose={() => setSheet((s) => ({ ...s, open: false }))} />
    </div>
  );
}
