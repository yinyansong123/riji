import type { HeatGrid as Grid } from './statsModel';

interface HeatGridProps {
  readonly grid: Grid;
  readonly size: 'mini' | 'year';
  readonly label: string;
}

const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

/** 热力图：每列一周，颜色取自父级的 --hc */
export function HeatGrid({ grid, size, label }: HeatGridProps) {
  return (
    <div class={`heat heat--${size}`} role="img" aria-label={label}>
      {size === 'year' && (
        <div class="heat-months" aria-hidden="true">
          {grid.monthStarts.map((m) => (
            <span key={m.month} style={{ gridColumnStart: m.column + 1 }}>
              {MONTH_LABELS[m.month - 1]}
            </span>
          ))}
        </div>
      )}
      <div class="heat-cols">
        {grid.columns.map((col, i) => (
          <div class="heat-col" key={i}>
            {col.map((cell, j) => (
              <span
                key={j}
                class={cell.date === null ? 'heat-cell is-blank' : `heat-cell l${cell.level}${cell.off ? ' is-off' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
