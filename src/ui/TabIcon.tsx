// 底部标签栏的手绘线条图标：线稿常驻，选中时浅浅填上一层墨
export type TabIconName = 'today' | 'stats' | 'me';

const HEAT_CELLS = [4, 10, 16].flatMap((x) => [4, 10, 16].map((y) => ({ x, y })));
// 热力格里"打过卡"的几格，选中时填墨
const HEAT_FILLED = new Set(['4,16', '10,10', '10,16', '16,4', '16,10', '16,16']);

function Sun() {
  return (
    <>
      <path class="tab-icon-fill" d="M12 8.3c2.1-.1 3.8 1.6 3.7 3.8-.1 2-1.7 3.6-3.8 3.6-2 0-3.7-1.7-3.6-3.8.1-2 1.7-3.5 3.7-3.6Z" />
      <path d="M12 8.3c2.1-.1 3.8 1.6 3.7 3.8-.1 2-1.7 3.6-3.8 3.6-2 0-3.7-1.7-3.6-3.8.1-2 1.7-3.5 3.7-3.6Z" />
      <path d="M12.1 3.1v2.4M11.9 18.6v2.3M3.2 12.1h2.4M18.5 11.9h2.3M5.8 5.7l1.6 1.7M16.7 16.6l1.5 1.6M5.9 18.3l1.6-1.6M16.6 7.4l1.7-1.6" />
    </>
  );
}

function Heat() {
  return (
    <>
      {HEAT_CELLS.filter(({ x, y }) => HEAT_FILLED.has(`${x},${y}`)).map(({ x, y }) => (
        <rect key={`f${x},${y}`} class="tab-icon-solid" x={x - 0.2} y={y - 0.2} width="4.4" height="4.4" rx="1.3" />
      ))}
      {HEAT_CELLS.map(({ x, y }) => (
        <rect key={`${x},${y}`} x={x - 0.2} y={y - 0.2} width="4.4" height="4.4" rx="1.3" />
      ))}
    </>
  );
}

function Notebook() {
  return (
    <>
      <path class="tab-icon-fill" d="M7.2 3.6h9.6c1 0 1.8.8 1.8 1.8v13.2c0 1-.8 1.8-1.8 1.8H7.2z" />
      <path d="M7.2 3.6h9.6c1 0 1.8.8 1.8 1.8v13.2c0 1-.8 1.8-1.8 1.8H7.2z" />
      <path d="M9.6 3.8v16.5M5.1 7.3h3.6M5.1 12h3.6M5.1 16.7h3.6M15.6 3.7l.1 16.6" />
    </>
  );
}

const GLYPHS = { today: Sun, stats: Heat, me: Notebook } as const;

export function TabIcon({ name }: { readonly name: TabIconName }) {
  const Glyph = GLYPHS[name];
  return (
    <svg
      class="tab-icon"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <Glyph />
    </svg>
  );
}
