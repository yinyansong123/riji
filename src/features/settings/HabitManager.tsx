import type { ComponentChildren } from 'preact';
import { moveHabit, type Habit } from '../../domain';
import { useAppData } from '../../state/AppData';
import { useNav } from '../../state/nav';
import { Button } from '../../ui/Button';
import { frequencyLabel } from '../../ui/format';
import { hueStyle } from '../../ui/habitColor';
import { Icon } from '../../ui/Icon';

interface RowProps {
  readonly habit: Habit;
  readonly children: ComponentChildren;
}

function HabitRow({ habit, children }: RowProps) {
  const nav = useNav();
  return (
    <li class={`manage-row${habit.archived ? ' is-archived' : ''}`} style={hueStyle(habit.color)}>
      <button type="button" class="manage-main" onClick={() => nav.openEditor(habit.id)} aria-label={`编辑${habit.name}`}>
        <span class="habit-badge habit-badge--sm" aria-hidden="true">{habit.emoji}</span>
        <span class="manage-text">
          <span class="manage-name">{habit.name}</span>
          <span class="manage-sub">
            {frequencyLabel(habit.frequency)}
            {habit.kind === 'count' ? ` · 目标 ${habit.target}` : ''}
          </span>
        </span>
      </button>
      <span class="manage-tools">{children}</span>
    </li>
  );
}

/** 打卡项管理：排序、编辑、归档恢复 */
export function HabitManager() {
  const { habits, actions } = useAppData();
  const nav = useNav();
  const active = habits.filter((h) => !h.archived);
  const archived = habits.filter((h) => h.archived);

  const move = (id: string, dir: -1 | 1) => {
    const ids = moveHabit(active, id, dir);
    void actions.reorderHabits([...ids, ...archived.map((h) => h.id)]);
  };

  return (
    <div class="manage">
      {active.length === 0 ? (
        <p class="manage-empty">还没有打卡项。</p>
      ) : (
        <ul class="manage-list">
          {active.map((h, i) => (
            <HabitRow key={h.id} habit={h}>
              <button type="button" class="icon-btn" aria-label={`上移${h.name}`} disabled={i === 0} onClick={() => move(h.id, -1)}>
                <Icon name="up" size={20} />
              </button>
              <button type="button" class="icon-btn" aria-label={`下移${h.name}`} disabled={i === active.length - 1} onClick={() => move(h.id, 1)}>
                <Icon name="down" size={20} />
              </button>
            </HabitRow>
          ))}
        </ul>
      )}
      <Button block onClick={() => nav.openEditor(null)} class="manage-add">
        <Icon name="plus" size={18} />
        新建打卡
      </Button>
      {archived.length > 0 && (
        <>
          <p class="manage-sublabel">
            已归档 <span class="num">{archived.length}</span>
          </p>
          <ul class="manage-list">
            {archived.map((h) => (
              <HabitRow key={h.id} habit={h}>
                <button type="button" class="chip" onClick={() => void actions.archiveHabit(h.id, false)}>
                  恢复
                </button>
              </HabitRow>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
