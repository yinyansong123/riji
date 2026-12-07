import { useEffect, useRef, useState } from 'preact/hooks';
import './ring.css';

const FRESH_MS = 700;

interface RingProps {
  readonly done: boolean;
  readonly label: string;
  readonly disabled?: boolean;
  readonly onToggle: () => void;
}

/** 打卡圆环：完成时墨水从中心晕开填满，并浮现对勾 */
export function Ring({ done, label, disabled = false, onToggle }: RingProps) {
  const [fresh, setFresh] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleClick = () => {
    if (!done) {
      setFresh(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFresh(false), FRESH_MS);
    }
    onToggle();
  };

  return (
    <button
      type="button"
      class={`ring${done ? ' is-done' : ''}${fresh ? ' is-fresh' : ''}`}
      aria-pressed={done}
      aria-label={label}
      disabled={disabled}
      onClick={handleClick}
    >
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle class="ring-bleed" cx="22" cy="22" r="18" />
        <circle class="ring-track" cx="22" cy="22" r="18" filter="url(#ink-line)" />
        <circle class="ring-ink" cx="22" cy="22" r="18.6" filter="url(#ink-bleed)" />
        <path class="ring-check" d="M14.5 22.6l5 5L30 16.8" />
      </svg>
    </button>
  );
}
