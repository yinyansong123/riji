// 线描图标：统一 1.6 描边，跟随文字颜色
type IconName = 'close' | 'prev' | 'next' | 'up' | 'down' | 'plus' | 'minus';

const PATHS: Readonly<Record<IconName, string>> = {
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  prev: 'M14.5 6 8.5 12l6 6',
  next: 'M9.5 6l6 6-6 6',
  up: 'M6.5 14.5 12 9l5.5 5.5',
  down: 'M6.5 9.5 12 15l5.5-5.5',
  plus: 'M12 5.5v13M5.5 12h13',
  minus: 'M5.5 12h13',
};

interface IconProps {
  readonly name: IconName;
  readonly size?: number;
}

export function Icon({ name, size = 22 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
