// 构建 → vite preview → 用本机 Chrome 截取各页面（浅色 / 深色 × 两种尺寸）
import { execSync, spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { buildSampleData, withTodayAllDone } from './sample-data.mjs';

const PORT = 4179;
const ORIGIN = `http://localhost:${PORT}`;
const APP_URL = `${ORIGIN}/riji/`;
const OUT_DIR = 'screenshots';
const SIZES = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
];
const THEMES = ['light', 'dark'];

async function waitForServer(url, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // 服务尚未就绪
    }
    await delay(200);
  }
  throw new Error(`预览服务未在 ${timeoutMs}ms 内启动`);
}

/** 写入示例数据（页面先打开以创建数据库） */
async function seed(page, data) {
  await page.evaluate(async ({ habits, entries, lastBackupAt }) => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('riji', 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['habits', 'entries', 'meta'], 'readwrite');
      habits.forEach((h) => tx.objectStore('habits').put(h));
      entries.forEach((e) => tx.objectStore('entries').put(e));
      tx.objectStore('meta').put(lastBackupAt, 'lastBackupAt');
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, data);
}

async function assertNoOverflow(page, name) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  if (scrollWidth > innerWidth) throw new Error(`${name} 出现横向溢出：${scrollWidth} > ${innerWidth}`);
}

/** 视口截图；withFull 时额外输出整页长图（-full 后缀）便于检查长列表 */
async function shoot(page, size, theme, name, withFull = false) {
  await page.evaluate(() => document.fonts.ready);
  await delay(250);
  await assertNoOverflow(page, `${size.width}-${theme}-${name}`);
  const base = `${OUT_DIR}/${size.width}-${theme}-${name}`;
  await page.screenshot({ path: `${base}.png` });
  if (withFull) await page.screenshot({ path: `${base}-full.png`, fullPage: true });
}

async function newPage(browser, size, theme) {
  const context = await browser.newContext({
    viewport: size,
    deviceScaleFactor: 2,
    colorScheme: theme,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
  });
  return { context, page: await context.newPage() };
}

async function captureSet(browser, size, theme, data) {
  const empty = await newPage(browser, size, theme);
  await empty.page.goto(APP_URL);
  await empty.page.waitForSelector('.empty-page');
  await shoot(empty.page, size, theme, 'today-empty');
  await empty.context.close();

  const { context, page } = await newPage(browser, size, theme);
  await page.goto(APP_URL);
  await page.waitForSelector('.empty-page');
  await seed(page, data);
  await page.reload();
  await page.waitForSelector('.habit-card');
  await shoot(page, size, theme, 'today', true);

  await page.getByRole('button', { name: '统计' }).click();
  await page.waitForSelector('.stat-card');
  await shoot(page, size, theme, 'stats', true);

  await page.locator('.stat-card').first().click();
  await page.waitForSelector('.sheet-layer.is-open .sheet--full');
  await shoot(page, size, theme, 'detail');
  await page.locator('.sheet--full .sheet-body').evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await shoot(page, size, theme, 'detail-bottom');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.sheet-layer', { state: 'detached' });

  await page.getByRole('button', { name: '今天' }).click();
  await page.locator('.add-slot').click();
  await page.waitForSelector('.sheet-layer.is-open');
  await shoot(page, size, theme, 'new-sheet');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.sheet-layer', { state: 'detached' });

  await page.getByRole('button', { name: '我的' }).click();
  await page.waitForSelector('.manage-list');
  await shoot(page, size, theme, 'settings', true);
  await context.close();
}

/** 今天全部完成时的页面：确认实心印章 */
async function captureAllDone(browser, size, theme, data) {
  const { context, page } = await newPage(browser, size, theme);
  await page.goto(APP_URL);
  await page.waitForSelector('.empty-page');
  await seed(page, withTodayAllDone(data));
  await page.reload();
  await page.waitForSelector('.stamp.is-full');
  await shoot(page, size, theme, 'today-alldone');
  await context.close();
}

async function main() {
  execSync('npm run build', { stdio: 'inherit' });
  mkdirSync(OUT_DIR, { recursive: true });
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await waitForServer(APP_URL);
    const data = buildSampleData();
    for (const size of SIZES) {
      for (const theme of THEMES) {
        await captureSet(browser, size, theme, data);
        await captureAllDone(browser, size, theme, data);
        process.stdout.write(`已截图 ${size.width} ${theme}\n`);
      }
    }
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch((err) => {
  process.stderr.write(`${err.stack ?? err}\n`);
  process.exit(1);
});
