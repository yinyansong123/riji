import { Icon } from '../../ui/Icon';

interface BackupBannerProps {
  readonly onGo: () => void;
  readonly onDismiss: () => void;
}

/** 备份提醒条 */
export function BackupBanner({ onGo, onDismiss }: BackupBannerProps) {
  return (
    <aside class="backup-banner" aria-label="备份提醒">
      <button type="button" class="backup-banner-main" onClick={onGo}>
        <span class="backup-banner-title">该备份啦</span>
        <span class="backup-banner-text">数据只在这台手机上，导出一份更安心 →</span>
      </button>
      <button type="button" class="icon-btn" aria-label="关闭提醒" onClick={onDismiss}>
        <Icon name="close" size={18} />
      </button>
    </aside>
  );
}
