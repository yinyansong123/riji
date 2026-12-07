import { useEffect, useRef, useState } from 'preact/hooks';

const LONG_PRESS_MS = 520;
const MOVE_TOLERANCE = 10;
const SWIPE_TRIGGER = 56;
const SWIPE_MAX = 72;

interface GestureOptions {
  readonly onLongPress?: () => void;
  readonly onSwipeLeft?: () => void;
}

interface Track {
  readonly x: number;
  readonly y: number;
  readonly timer: ReturnType<typeof setTimeout> | undefined;
  horizontal: boolean;
  moved: boolean;
}

/** 卡片手势：长按与左滑；手势触发后吞掉随后的一次点击 */
export function usePressGestures({ onLongPress, onSwipeLeft }: GestureOptions) {
  const track = useRef<Track | null>(null);
  const suppressClick = useRef(false);
  const [dragX, setDragX] = useState(0);

  useEffect(() => () => clearTimeout(track.current?.timer), []);

  const end = () => {
    clearTimeout(track.current?.timer);
    track.current = null;
    setDragX(0);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    const timer = onLongPress
      ? setTimeout(() => {
          suppressClick.current = true;
          end();
          onLongPress();
        }, LONG_PRESS_MS)
      : undefined;
    track.current = { x: e.clientX, y: e.clientY, timer, horizontal: false, moved: false };
  };

  const onPointerMove = (e: PointerEvent) => {
    const t = track.current;
    if (!t) return;
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    if (!t.moved && Math.hypot(dx, dy) > MOVE_TOLERANCE) {
      t.moved = true;
      t.horizontal = Math.abs(dx) > Math.abs(dy) * 1.4;
      clearTimeout(t.timer);
    }
    if (onSwipeLeft && t.horizontal) setDragX(Math.max(-SWIPE_MAX, Math.min(0, dx)));
  };

  const onPointerUp = (e: PointerEvent) => {
    const t = track.current;
    if (t && onSwipeLeft && t.horizontal && e.clientX - t.x <= -SWIPE_TRIGGER) {
      suppressClick.current = true;
      onSwipeLeft();
    } else if (t?.moved) {
      suppressClick.current = true;
    }
    end();
  };

  const onClickCapture = (e: MouseEvent) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const onContextMenu = (e: MouseEvent) => e.preventDefault();

  return {
    dragX,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: end, onPointerLeave: end, onClickCapture, onContextMenu },
  };
}
