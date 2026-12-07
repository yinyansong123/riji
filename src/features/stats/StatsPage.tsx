import { currentStreak, parseLocalDate, type Entry, type Habit, type LocalDate } from '../../domain';
import { useAppData } from '../../state/AppData';
import { useNav } from '../../state/nav';
import { Button } from '../../ui/Button';
import { StatsCard } from './StatsCard';
import './stats.css';

/** 主卡：当前连续最长的那个（并列取排序靠前的），都为 0 时取第一个 */
function pickFeatured(habits: readonly Habit[], byHabit: ReadonlyMap<string, readonly Entry[]>, today: LocalDate): Habit | undefined {
  let best: { habit: Habit; value: number } | undefined;
  for (const habit of habits) {
    const value = currentStreak(habit, byHabit.get(habit.id) ?? [], today).value;
    if (!best || value > best.value) best = { habit, value };
  }
  return best?.habit;
}

/** 统计页 */
export function StatsPage() {
  const { status, habits, byHabit, entries, today } = useAppData();
  const nav = useNav();
  if (status === 'loading') return <div class="page-loading" aria-busy="true" />;
  const active = habits.filter((h) => !h.archived);
  const [y, m] = parseLocalDate(today);
  const monthPrefix = `${y}-${String(m).padStart(2, '0')}`;
  const featured = pickFeatured(active, byHabit, today);
  const ordered = featured ? [featured, ...active.filter((h) => h !== featured)] : active;
  const monthChecks = entries.filter((e) => e.date.startsWith(monthPrefix) && e.count > 0).length;

  return (
    <div class="stats">
      <header class="page-head">
        <p class="eyebrow">
          {y} · NO.{String(m).padStart(2, '0')}
        </p>
        <h1 class="page-title">统计</h1>
        {active.length > 0 && (
          <p class="page-lede">
            这个月已经落笔 <span class="num">{monthChecks}</span> 次
          </p>
        )}
      </header>
      {active.length === 0 ? (
        <div class="stats-empty">
          <p>还没有可以统计的打卡。</p>
          <Button variant="primary" onClick={() => nav.openEditor(null)}>
            新建打卡
          </Button>
        </div>
      ) : (
        <ul class="stat-list">
          {ordered.map((h) => (
            <StatsCard
              key={h.id}
              habit={h}
              entries={byHabit.get(h.id) ?? []}
              today={today}
              featured={h === featured}
              onOpen={() => nav.openDetail(h.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
