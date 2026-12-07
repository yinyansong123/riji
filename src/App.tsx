import { useCallback, useMemo, useState } from 'preact/hooks';
import { HabitEditorSheet } from './features/settings/HabitEditorSheet';
import { SettingsPage } from './features/settings/SettingsPage';
import { HabitDetailSheet } from './features/stats/HabitDetailSheet';
import { StatsPage } from './features/stats/StatsPage';
import { TodayPage } from './features/today/TodayPage';
import { AppDataProvider, useAppData } from './state/AppData';
import { NavContext, type Nav } from './state/nav';
import { InkDefs } from './ui/InkDefs';
import { LoadError } from './ui/LoadError';
import { TabBar, type TabKey } from './ui/TabBar';
import { ToastProvider } from './ui/Toast';

/** 弹层状态：关闭时保留 id，让退场动画期间内容不消失 */
interface Overlay {
  readonly open: boolean;
  readonly habitId: string | null;
}

const CLOSED: Overlay = { open: false, habitId: null };

function Shell() {
  const { status, actions } = useAppData();
  const [tab, setTab] = useState<TabKey>('today');
  const [editor, setEditor] = useState<Overlay>(CLOSED);
  const [detail, setDetail] = useState<Overlay>(CLOSED);
  const [backupDismissed, setBackupDismissed] = useState(false);

  const goTab = useCallback((next: TabKey) => {
    setTab(next);
    window.scrollTo({ top: 0 });
  }, []);

  const nav = useMemo<Nav>(
    () => ({
      goTab,
      openEditor: (habitId) => setEditor({ open: true, habitId }),
      openDetail: (habitId) => setDetail({ open: true, habitId }),
    }),
    [goTab],
  );

  const closeEditor = useCallback(() => setEditor((s) => ({ ...s, open: false })), []);
  const closeDetail = useCallback(() => setDetail((s) => ({ ...s, open: false })), []);

  return (
    <NavContext.Provider value={nav}>
      <InkDefs />
      <main class="app-shell">
        {status === 'error' && <LoadError onRetry={actions.reload} />}
        {status !== 'error' && (
          <div class="page-enter" key={tab}>
            {tab === 'today' && <TodayPage backupDismissed={backupDismissed} onDismissBackup={() => setBackupDismissed(true)} />}
            {tab === 'stats' && <StatsPage />}
            {tab === 'settings' && <SettingsPage />}
          </div>
        )}
      </main>
      <TabBar active={tab} onChange={goTab} />
      <HabitDetailSheet open={detail.open} habitId={detail.habitId} onClose={closeDetail} onEdit={nav.openEditor} />
      <HabitEditorSheet
        open={editor.open}
        habitId={editor.habitId}
        onClose={closeEditor}
        onDeleted={() => {
          closeEditor();
          closeDetail();
        }}
      />
    </NavContext.Provider>
  );
}

export function App() {
  return (
    <ToastProvider>
      <AppDataProvider>
        <Shell />
      </AppDataProvider>
    </ToastProvider>
  );
}
