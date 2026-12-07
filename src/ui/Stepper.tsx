import { Icon } from './Icon';
import './controls.css';

interface StepperProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly suffix?: string;
  readonly onChange: (value: number) => void;
}

/** 数值步进器：− 数字 + */
export function Stepper({ label, value, min, max, suffix, onChange }: StepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  return (
    <div class="stepper" role="group" aria-label={label}>
      <button type="button" class="icon-btn stepper-btn" aria-label="减少" disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>
        <Icon name="minus" size={20} />
      </button>
      <output class="stepper-value" aria-live="polite">
        <span class="num">{value}</span>
        {suffix && <span class="stepper-suffix">{suffix}</span>}
      </output>
      <button type="button" class="icon-btn stepper-btn" aria-label="增加" disabled={value >= max} onClick={() => onChange(clamp(value + 1))}>
        <Icon name="plus" size={20} />
      </button>
    </div>
  );
}
