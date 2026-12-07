import { useRef, useState } from 'preact/hooks';
import { parseBackup, toLocalDate, type Backup } from '../../domain';
import * as repo from '../../data';
import { useAppData } from '../../state/AppData';
import { Button } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { daysAgoText, daysSince, monthDayZh } from '../../ui/format';
import { useToast } from '../../ui/Toast';
import { deliverBackup } from './backupIO';

function LastBackup({ at, today }: { at: string | null; today: string }) {
  if (!at) return <p class="backup-last">还没有备份过。</p>;
  return (
    <p class="backup-last">
      上次备份：{monthDayZh(toLocalDate(new Date(at)))}（{daysAgoText(daysSince(at, today))}）
    </p>
  );
}

/** 数据：导出与导入备份 */
export function BackupSection() {
  const { lastBackupAt, today, actions } = useAppData();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pending, setPending] = useState<Backup | null>(null);

  const exportBackup = async () => {
    setBusy(true);
    try {
      const now = new Date();
      const outcome = await deliverBackup(await repo.exportAll(now), now);
      if (outcome === 'cancelled') return;
      await actions.markBackedUp(now);
      toast(outcome === 'shared' ? '备份已交给系统保存' : '备份文件已下载');
    } catch {
      toast('导出失败，请再试一次');
    } finally {
      setBusy(false);
    }
  };

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    try {
      const result = parseBackup(await file.text());
      if (result.ok) setPending(result.value);
      else setImportError(result.error);
    } catch {
      setImportError('文件读取失败');
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  const confirmImport = async () => {
    if (!pending) return;
    setBusy(true);
    const ok = await actions.restoreBackup(pending);
    setBusy(false);
    setPending(null);
    if (ok) toast(`已导入 ${pending.habits.length} 个打卡项`);
  };

  return (
    <div class="backup">
      <LastBackup at={lastBackupAt} today={today} />
      <div class="backup-actions">
        <Button variant="primary" disabled={busy} onClick={() => void exportBackup()}>
          导出备份
        </Button>
        <Button disabled={busy} onClick={() => input.current?.click()}>
          导入备份
        </Button>
      </div>
      <input
        ref={input}
        class="visually-hidden"
        type="file"
        accept="application/json,.json"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void pickFile(e.currentTarget.files?.[0])}
      />
      {importError && (
        <p class="field-error" role="alert">
          这份文件没能导入：{importError}。现有数据没有任何改动。
        </p>
      )}
      <ConfirmDialog
        open={pending !== null}
        title="用备份覆盖当前数据？"
        message={
          <>
            将覆盖当前全部数据，替换为备份里的 <b>{pending?.habits.length ?? 0}</b> 个打卡项、
            <b>{pending?.entries.length ?? 0}</b> 条记录。此操作无法撤销。
          </>
        }
        confirmLabel="覆盖导入"
        danger
        busy={busy}
        onConfirm={() => void confirmImport()}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
