import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

// 纸色：与 SPEC §5.2 浅色 tokens 保持一致
const PAPER_COLOR = '#F5F0E6';
const APP_VERSION = (JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }).version;

export default defineConfig({
  base: '/riji/',
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        name: '日迹',
        short_name: '日迹',
        description: '离线习惯打卡',
        lang: 'zh-CN',
        display: 'standalone',
        start_url: '/riji/',
        scope: '/riji/',
        theme_color: PAPER_COLOR,
        background_color: PAPER_COLOR,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2,webmanifest}'],
        navigateFallback: '/riji/index.html',
        cleanupOutdatedCaches: true,
        // 新版本安装后立即接管，避免 iOS 主屏幕应用长期停留在旧版本
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/domain/**/*.ts', 'src/data/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/domain/types.ts', 'src/domain/test-fixtures.ts', 'src/domain/index.ts', 'src/data/index.ts'],
      reporter: ['text', 'html'],
      thresholds: {
        'src/domain/**/*.ts': { lines: 80, functions: 80, branches: 80, statements: 80 },
      },
    },
  },
});
