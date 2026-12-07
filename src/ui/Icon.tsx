// 线描图标：统一 1.6 描边，跟随文字颜色
type IconName = 'today' | 'stats' | 'me' | 'close' | 'prev' | 'next' | 'up' | 'down' | 'plus' | 'minus';

const PATHS: Readonly<Record<IconName, string>> = {
  today: 'M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z',
  stats: 'M5 19.5V12M10 19.5V5M15 19.5v-9M20 19.5v-4.5M3.5 19.5h17',
  me: 'M6 3.8h9.5L18 6.3v13.9H6zM9 9h6M9 12.5h6M9 16h3.5',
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
