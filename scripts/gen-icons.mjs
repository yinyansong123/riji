// 一次性脚本：用本机 Chrome 将 SVG 图标渲染为 PNG，输出到 public/
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const PAPER = '#F5F0E6';
const INK = '#2A2622';
const ACCENT = '#B5654A';
const OUT_DIR = new URL('../public/', import.meta.url);

// 手绘感圆环 + 对勾；safe 为内容缩放比例，maskable 需留出安全区
function iconSvg(safe) {
  const s = safe;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>
      <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.13  0 0 0 0.05 0"/>
    </filter>
    <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3"/>
      <feDisplacementMap in="SourceGraphic" scale="7"/></filter>
  </defs>
  <rect width="512" height="512" fill="${PAPER}"/>
  <rect width="512" height="512" filter="url(#grain)"/>
  <g transform="translate(256 256) scale(${s}) translate(-256 -256)" filter="url(#rough)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 392 214 C 410 300 352 392 258 396 C 166 400 106 330 112 250 C 118 166 190 112 268 116 C 330 119 372 152 388 196"
          stroke="${INK}" stroke-width="30"/>
    <path d="M 378 172 C 384 182 389 192 392 204" stroke="${INK}" stroke-width="22" opacity="0.85"/>
    <path d="M 188 258 L 240 308 L 340 196" stroke="${ACCENT}" stroke-width="34"/>
  </g>
</svg>`;
}

const TARGETS = [
  { file: 'icon-192.png', size: 192, safe: 1.2 },
  { file: 'icon-512.png', size: 512, safe: 1.2 },
  { file: 'maskable-512.png', size: 512, safe: 0.95 },
  { file: 'apple-touch-icon.png', size: 180, safe: 1.12 },
];

// 以 512 视口绘制，再用 deviceScaleFactor 缩放到目标尺寸，避免小视口布局异常
async function render(browser, { file, size, safe }) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: size / 512 });
  try {
    await page.setContent(`<html><body style="margin:0;line-height:0">${iconSvg(safe)}</body></html>`);
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: 512, height: 512 } });
    await writeFile(fileURLToPath(new URL(file, OUT_DIR)), png);
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const target of TARGETS) {
    await render(browser, target);
  }
} finally {
  await browser.close();
}
