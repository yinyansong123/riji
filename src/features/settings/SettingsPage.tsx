import { useAppData } from '../../state/AppData';
import { BackupSection } from './BackupSection';
import { HabitManager } from './HabitManager';
import './settings.css';

/** 我的页：打卡项管理、数据备份、关于 */
export function SettingsPage() {
  const { status, habits } = useAppData();
  if (status === 'loading') return <div class="page-loading" aria-busy="true" />;
  return (
    <div class="settings">
      <header class="page-head">
        <p class="eyebrow">RIJI · NOTEBOOK</p>
        <h1 class="page-title">我的</h1>
      </header>
      <section class="settings-section" aria-labelledby="sec-habits">
        <h2 id="sec-habits" class="section-title">
          <span class="num">01</span>打卡项
          <span class="section-count num">{habits.filter((h) => !h.archived).length}</span>
        </h2>
        <HabitManager />
      </section>
      <section class="settings-section" aria-labelledby="sec-data">
        <h2 id="sec-data" class="section-title">
          <span class="num">02</span>数据
        </h2>
        <BackupSection />
      </section>
      <section class="settings-section" aria-labelledby="sec-about">
        <h2 id="sec-about" class="section-title">
          <span class="num">03</span>关于
        </h2>
        <div class="about">
          <p class="about-name">
            日迹 <span class="num about-version">v{__APP_VERSION__}</span>
          </p>
          <p>数据只保存在这台手机上：不上传、不联网、没有账号。</p>
          <p>换手机或清理 Safari 数据前，记得先导出一份备份。</p>
        </div>
      </section>
    </div>
  );
}
