import { backupFileName, serializeBackup, type Backup } from '../../domain';

export type ExportOutcome = 'shared' | 'downloaded' | 'cancelled';

const JSON_TYPE = 'application/json';

function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 导出备份：优先系统分享（iOS 可存到"文件"），否则下载 */
export async function deliverBackup(backup: Backup, now: Date): Promise<ExportOutcome> {
  const name = backupFileName(now);
  const text = serializeBackup(backup);
  const file = new File([text], name, { type: JSON_TYPE });
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      throw err;
    }
  }
  download(new Blob([text], { type: JSON_TYPE }), name);
  return 'downloaded';
}
