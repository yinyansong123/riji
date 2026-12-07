import { parseLocalDate } from '../../domain';
import { useAppData } from '../../state/AppData';
import { useNav } from '../../state/nav';
import { Button } from '../../ui/Button';
import { StatsCard } from './StatsCard';
import './stats.css';

/** 统计页 */
export function StatsPage() {
  const { status, habits, byHabit, entries, today } = useAppData();
  const nav = useNav();
  if (status === 'loading') return <div class="page-loading" aria-busy="true" />;
  const active = habits.filter((h) => !h.archived);
  const [y, m] = parseLocalDate(today);
  const monthPrefix = `${y}-${String(m).padStart(2, '0')}`;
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
          {active.map((h) => (
            <StatsCard key={h.id} habit={h} entries={byHabit.get(h.id) ?? []} today={today} onOpen={() => nav.openDetail(h.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}
