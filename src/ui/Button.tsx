import type { ButtonHTMLAttributes, ComponentChildren } from 'preact';
import './button.css';

type Variant = 'primary' | 'ghost' | 'quiet' | 'danger';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'class'> {
  readonly variant?: Variant;
  readonly block?: boolean;
  readonly children: ComponentChildren;
  readonly class?: string;
}

/** 胶囊按钮：primary 墨色实心，ghost 描边，quiet 无边，danger 警示 */
export function Button({ variant = 'ghost', block = false, class: extra = '', type = 'button', children, ...rest }: ButtonProps) {
  const cls = `btn btn--${variant}${block ? ' btn--block' : ''}${extra ? ` ${extra}` : ''}`;
  return (
    <button type={type} class={cls} {...rest}>
      {children}
    </button>
  );
}
