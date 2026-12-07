import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { Icon } from './Icon';
import { useEscape, usePresence, useScrollLock } from './usePresence';
import './sheet.css';

interface SheetProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title?: ComponentChildren;
  readonly subtitle?: ComponentChildren;
  /** 无障碍名称（title 不是纯文本时使用） */
  readonly label: string;
  readonly fullscreen?: boolean;
  readonly footer?: ComponentChildren;
  readonly children: ComponentChildren;
}

/** 打开时把焦点移入面板，关闭后还给原先的元素 */
function useFocusReturn(open: boolean, panel: { current: HTMLElement | null }): void {
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, [open]);
}

/** 底部弹层；fullscreen 时铺满屏幕，适合详情页 */
export function Sheet({ open, onClose, title, subtitle, label, fullscreen = false, footer, children }: SheetProps) {
  const phase = usePresence(open);
  const panel = useRef<HTMLElement>(null);
  useScrollLock(phase !== 'closed');
  useEscape(open, onClose);
  useFocusReturn(open, panel);
  if (phase === 'closed') return null;

  return createPortal(
    <div class={`sheet-layer is-${phase}`}>
      <div class="sheet-scrim" onClick={onClose} />
      <section
        ref={panel}
        class={`sheet${fullscreen ? ' sheet--full' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        <div class="sheet-grip" aria-hidden="true" />
        <header class="sheet-head">
          <div class="sheet-titles">
            {title && <h2 class="sheet-title">{title}</h2>}
            {subtitle && <p class="sheet-subtitle">{subtitle}</p>}
          </div>
          <button type="button" class="icon-btn sheet-close" aria-label="关闭" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div class="sheet-body">{children}</div>
        {footer && <footer class="sheet-foot">{footer}</footer>}
      </section>
    </div>,
    document.body,
  );
}
