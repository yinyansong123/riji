import { Icon } from '../../ui/Icon';
import './counter.css';

interface CounterProps {
  readonly count: number;
  readonly target: number;
  readonly name: string;
  readonly onInc: () => void;
  readonly onDec: () => void;
}

/** 计数型打卡：胶囊步进器 − | 5/8 | +，点数字或 + 都是 +1；底色随进度铺开 */
export function Counter({ count, target, name, onInc, onDec }: CounterProps) {
  const ratio = Math.min(count / target, 1);
  const done = count >= target;
  return (
    <div class={`counter${done ? ' is-done' : ''}`} role="group" aria-label={`${name}计数`}>
      <span class="counter-fill" aria-hidden="true" style={{ transform: `scaleX(${ratio})` }} />
      <button type="button" class="counter-btn counter-dec" aria-label={`${name}减一`} disabled={count === 0} onClick={onDec}>
        <Icon name="minus" size={16} />
      </button>
      <button type="button" class="counter-value" aria-label={`${name}加一，当前 ${count} / ${target}`} onClick={onInc}>
        <span class="num counter-num" key={count}>
          {count}
        </span>
        <span class="num counter-target">/{target}</span>
      </button>
      <button type="button" class="counter-btn counter-inc" aria-label={`${name}加一`} onClick={onInc}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
