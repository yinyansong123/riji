import type { ColorKey } from '../domain';

/** 习惯色的中文名，用于无障碍标签 */
export const COLOR_NAMES: Readonly<Record<ColorKey, string>> = {
  mist: '雾蓝',
  moss: '苔绿',
  brick: '砖红',
  mustard: '芥黄',
  lotus: '藕紫',
  celadon: '青瓷',
  rose: '烟粉',
  graphite: '石墨',
};

/** 把习惯色注入为 CSS 变量 --hc，供子元素使用 */
export function hueStyle(color: ColorKey): Record<string, string> {
  return { '--hc': `var(--c-${color})` };
}
