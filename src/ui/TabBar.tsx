import { TabIcon } from './TabIcon';
import './tabbar.css';

export type TabKey = 'today' | 'stats' | 'settings';

const TABS = [
  { key: 'today', label: '今天', icon: 'today' },
  { key: 'stats', label: '统计', icon: 'stats' },
  { key: 'settings', label: '我的', icon: 'me' },
] as const;

interface TabBarProps {
  readonly active: TabKey;
  readonly onChange: (tab: TabKey) => void;
}

/** 底部标签栏 */
export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav class="tabbar" aria-label="主导航">
      <div class="tabbar-inner">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            class={`tab${active === t.key ? ' is-active' : ''}`}
            aria-current={active === t.key ? 'page' : undefined}
            onClick={() => onChange(t.key)}
          >
            <TabIcon name={t.icon} />
            <span class="tab-label">{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
