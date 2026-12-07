import { InkBurst } from './InkBurst';
import './stamp.css';

const CENTER = 50;
const TICK_OUTER = 43;
const TICK_INNER = 37;

interface DayStampProps {
  readonly done: number;
  readonly total: number;
  /** 未完成时环内的小字 */
  readonly label: string;
  /** 刚刚全部完成：播放一次盖章与墨点散开 */
  readonly celebrate: boolean;
}

/** 刻度：每个计划中的打卡一格，已完成的加粗 */
function Ticks({ done, total }: { done: number; total: number }) {
  return (
    <g class="stamp-ticks">
      {Array.from({ length: total }, (_, i) => (
        <line
          key={i}
          class={i < done ? 'stamp-tick is-on' : 'stamp-tick'}
          x1={CENTER}
          y1={CENTER - TICK_OUTER}
          x2={CENTER}
          y2={CENTER - TICK_INNER}
          transform={`rotate(${(360 / total) * i} ${CENTER} ${CENTER})`}
        />
      ))}
    </g>
  );
}

/** 手账邮戳：环形刻度显示当日完成度，全部完成时变成实心朱红章 */
export function DayStamp({ done, total, label, celebrate }: DayStampProps) {
  const full = total > 0 && done >= total;
  return (
    <div class={`stamp${full ? ' is-full' : ''}${celebrate ? ' is-stamping' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" class="stamp-svg">
        <g filter="url(#stamp-wear)">
          {full && <circle class="stamp-disc" cx={CENTER} cy={CENTER} r="47" />}
          <circle class="stamp-rim" cx={CENTER} cy={CENTER} r="46.5" />
          <circle class="stamp-inner" cx={CENTER} cy={CENTER} r="34" />
          <Ticks done={done} total={total} />
          {full ? (
            <>
              <text class="stamp-word" x={CENTER} y="54" text-anchor="middle">
                全勤
              </text>
              <text class="stamp-small stamp-small--full" x={CENTER} y="70" text-anchor="middle">
                {done}/{total}
              </text>
            </>
          ) : (
            <>
              <text class="stamp-small stamp-label" x={CENTER} y="35" text-anchor="middle">
                {label}
              </text>
              <text class="stamp-num" x={CENTER} y="61" text-anchor="middle">
                {done}
                <tspan class="stamp-of">/{total}</tspan>
              </text>
            </>
          )}
        </g>
      </svg>
      {celebrate && <InkBurst />}
    </div>
  );
}
