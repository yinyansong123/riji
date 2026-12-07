import type { ComponentChildren } from 'preact';
import { createContext } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import * as repo from '../data';
import { canCheckIn, entryId, type Backup, type Entry, type Habit, type LocalDate } from '../domain';
import { useToast } from '../ui/Toast';
import { groupEntriesByHabit, indexEntries, replaceEntry, replaceHabit } from './selectors';
import { useToday } from './useToday';

/** 根据旧记录计算新记录；返回 null 表示删除 */
export type EntryCompute = (prev: Entry | undefined, now: Date) => Entry | null;

export interface AppActions {
  /** 从数据库重新载入；成功返回 true */
  readonly reload: () => Promise<boolean>;
  readonly writeEntry: (habit: Habit, date: LocalDate, compute: EntryCompute) => Promise<void>;
  readonly saveHabit: (habit: Habit) => Promise<boolean>;
  readonly removeHabit: (id: string) => Promise<boolean>;
  readonly archiveHabit: (id: string, archived: boolean) => Promise<boolean>;
  readonly reorderHabits: (orderedIds: readonly string[]) => Promise<void>;
  readonly markBackedUp: (at: Date) => Promise<void>;
  readonly restoreBackup: (backup: Backup) => Promise<boolean>;
}

export interface AppData {
  readonly status: 'loading' | 'ready' | 'error';
  readonly today: LocalDate;
  readonly habits: readonly Habit[];
  readonly entries: readonly Entry[];
  readonly byHabit: ReadonlyMap<string, readonly Entry[]>;
  readonly byId: ReadonlyMap<string, Entry>;
  readonly lastBackupAt: string | null;
  readonly actions: AppActions;
}

interface Snapshot {
  readonly habits: readonly Habit[];
  readonly entries: readonly Entry[];
  readonly lastBackupAt: string | null;
}

const EMPTY: Snapshot = { habits: [], entries: [], lastBackupAt: null };
const NO_ENTRIES: readonly Entry[] = [];

const AppDataContext = createContext<AppData | null>(null);

async function loadSnapshot(): Promise<Snapshot> {
  const [habits, entries, lastBackupAt] = await Promise.all([
    repo.listHabits(),
    repo.listAllEntries(),
    repo.getMeta('lastBackupAt'),
  ]);
  return { habits, entries, lastBackupAt };
}

/** 应用数据：一次性载入全部习惯与记录，写入后同步更新内存 */
export function AppDataProvider({ children }: { readonly children: ComponentChildren }) {
  const today = useToday();
  const toast = useToast();
  const [snap, setSnap] = useState<Snapshot>(EMPTY);
  const [status, setStatus] = useState<AppData['status']>('loading');
  const snapRef = useRef<Snapshot>(EMPTY);

  /** 同步更新内存快照，保证连续点击时总是基于最新数据计算 */
  const commit = useCallback<Commit>((fn) => {
    snapRef.current = fn(snapRef.current);
    setSnap(snapRef.current);
  }, []);

  const reload = useCallback(async (): Promise<boolean> => {
    try {
      const loaded = await loadSnapshot();
      commit(() => loaded);
      setStatus('ready');
      return true;
    } catch {
      setStatus('error');
      return false;
    }
  }, [commit]);

  useEffect(() => {
    void reload();
  }, [reload]);

  /** 执行写操作；失败时提示并从数据库重新载入 */
  const guard = useCallback(
    async (task: () => Promise<void>, failText: string): Promise<boolean> => {
      try {
        await task();
        return true;
      } catch {
        toast(failText);
        await reload();
        return false;
      }
    },
    [toast, reload],
  );

  const actions = useMemo(
    () => createActions({ commit, read: () => snapRef.current, guard, reload, toast, today }),
    [commit, guard, reload, toast, today],
  );

  const value = useMemo<AppData>(
    () => ({
      status,
      today,
      ...snap,
      byHabit: groupEntriesByHabit(snap.entries),
      byId: indexEntries(snap.entries),
      actions,
    }),
    [status, today, snap, actions],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

type Commit = (fn: (s: Snapshot) => Snapshot) => void;
type Guard = (task: () => Promise<void>, failText: string) => Promise<boolean>;

interface ActionDeps {
  readonly commit: Commit;
  readonly read: () => Snapshot;
  readonly guard: Guard;
  readonly reload: () => Promise<boolean>;
  readonly toast: (text: string) => void;
  readonly today: LocalDate;
}

// 写入已成功、仅刷新失败时的提示
const REFRESH_FAILED = '已保存，但界面刷新失败，请重新打开';

function createActions({ commit, read, guard, reload, toast, today }: ActionDeps): AppActions {
  /** 写入成功后刷新；刷新失败单独提示，不误报为写入失败 */
  const refreshAfterWrite = async (written: boolean): Promise<boolean> => {
    if (!written) return false;
    if (!(await reload())) toast(REFRESH_FAILED);
    return true;
  };
  return {
    reload,
    writeEntry: async (habit, date, compute) => {
      if (!canCheckIn(date, today)) return;
      const id = entryId(habit.id, date);
      const next = compute(read().entries.find((e) => e.id === id), new Date());
      commit((s) => ({ ...s, entries: replaceEntry(s.entries, id, next) }));
      await guard(async () => {
        await repo.upsertEntry({ habitId: habit.id, date }, next);
      }, '没能保存这次打卡，请再试一次');
    },
    saveHabit: (habit) =>
      guard(async () => {
        await repo.saveHabit(habit);
        commit((s) => ({ ...s, habits: replaceHabit(s.habits, habit) }));
      }, '保存打卡项失败'),
    removeHabit: (id) =>
      guard(async () => {
        await repo.deleteHabit(id);
        commit((s) => ({
          ...s,
          habits: s.habits.filter((h) => h.id !== id),
          entries: s.entries.filter((e) => e.habitId !== id),
        }));
      }, '删除失败，数据未改动'),
    archiveHabit: (id, archived) =>
      guard(async () => {
        const next = await repo.setHabitArchived(id, archived);
        if (next) commit((s) => ({ ...s, habits: replaceHabit(s.habits, next) }));
      }, '操作失败，请再试一次'),
    reorderHabits: async (orderedIds) => {
      const written = await guard(() => repo.updateHabitOrder(orderedIds), '调整顺序失败');
      await refreshAfterWrite(written);
    },
    markBackedUp: async (at) => {
      await guard(async () => {
        await repo.setMeta('lastBackupAt', at.toISOString());
        commit((s) => ({ ...s, lastBackupAt: at.toISOString() }));
      }, '没能记录备份时间');
    },
    restoreBackup: async (backup) => {
      const written = await guard(() => repo.replaceAll(backup), '导入失败，现有数据未改动');
      return refreshAfterWrite(written);
    },
  };
}

/** 读取应用数据 */
export function useAppData(): AppData {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData 必须在 AppDataProvider 内使用');
  return ctx;
}

/** 某习惯的全部记录（升序） */
export function useHabitEntries(habitId: string | null | undefined): readonly Entry[] {
  const { byHabit } = useAppData();
  return (habitId && byHabit.get(habitId)) || NO_ENTRIES;
}
