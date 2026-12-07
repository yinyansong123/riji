const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/** 碎片：方向（度）、飞行距离、形状与颜色 */
const PIECES = [
  { angle: -150, dist: 62, kind: 'dot', tone: 'var(--vermilion)' },
  { angle: -112, dist: 74, kind: 'chip', tone: 'var(--c-mustard)' },
  { angle: -78, dist: 68, kind: 'dot', tone: 'var(--vermilion)' },
  { angle: -40, dist: 76, kind: 'chip', tone: 'var(--c-mist)' },
  { angle: -8, dist: 60, kind: 'dot', tone: 'var(--ink)' },
  { angle: 28, dist: 70, kind: 'chip', tone: 'var(--c-moss)' },
  { angle: 70, dist: 58, kind: 'dot', tone: 'var(--vermilion)' },
  { angle: 150, dist: 66, kind: 'chip', tone: 'var(--c-rose)' },
  { angle: 186, dist: 56, kind: 'dot', tone: 'var(--ink)' },
] as const;

/** 盖章时的一次性庆祝：几片纸屑与墨点从印章边缘散开 */
export function InkBurst() {
  if (prefersReducedMotion()) return null;
  return (
    <span class="burst">
      {PIECES.map((p, i) => {
        const rad = (p.angle * Math.PI) / 180;
        const style = {
          '--dx': `${Math.round(Math.cos(rad) * p.dist)}px`,
          '--dy': `${Math.round(Math.sin(rad) * p.dist)}px`,
          '--spin': `${(i % 2 === 0 ? 1 : -1) * (90 + i * 25)}deg`,
          '--tone': p.tone,
        };
        return <span key={i} class={`burst-piece is-${p.kind}`} style={style} />;
      })}
    </span>
  );
}
