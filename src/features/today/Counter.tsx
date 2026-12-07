import { Icon } from '../../ui/Icon';

const ARC_R = 19;
const ARC_LEN = 2 * Math.PI * ARC_R;

interface CounterProps {
  readonly count: number;
  readonly target: number;
  readonly name: string;
  readonly onInc: () => void;
  readonly onDec: () => void;
}

/** 计数型打卡：点按 +1，"−" 减一；外圈弧线表示进度 */
export function Counter({ count, target, name, onInc, onDec }: CounterProps) {
  const ratio = Math.min(count / target, 1);
  const done = count >= target;
  return (
    <div class="counter">
      <button type="button" class="icon-btn counter-dec" aria-label={`${name}减一`} disabled={count === 0} onClick={onDec}>
        <Icon name="minus" size={18} />
      </button>
      <button
        type="button"
        class={`counter-inc${done ? ' is-done' : ''}`}
        aria-label={`${name}加一，当前 ${count} / ${target}`}
        onClick={onInc}
      >
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle class="counter-track" cx="22" cy="22" r={ARC_R} />
          <circle
            class="counter-arc"
            cx="22"
            cy="22"
            r={ARC_R}
            stroke-dasharray={ARC_LEN}
            stroke-dashoffset={ARC_LEN * (1 - ratio)}
          />
          <circle class="counter-ink" cx="22" cy="22" r="19.6" filter="url(#ink-bleed)" />
        </svg>
        <span class="counter-text">
          <span class="num counter-num" key={count}>
            {count}
          </span>
          <span class="num counter-target">/ {target}</span>
        </span>
      </button>
    </div>
  );
}
