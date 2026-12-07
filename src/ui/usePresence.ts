import { useEffect, useState } from 'preact/hooks';

/** 出场 / 退场阶段：closed 时不渲染 */
export type Phase = 'closed' | 'entering' | 'open' | 'leaving';

const EXIT_MS = 320;
let lockCount = 0;

/** 为浮层管理挂载与动画阶段，退场动画结束后才卸载 */
export function usePresence(open: boolean): Phase {
  const [phase, setPhase] = useState<Phase>('closed');
  useEffect(() => {
    if (open) {
      setPhase('entering');
      let id = requestAnimationFrame(() => {
        id = requestAnimationFrame(() => setPhase('open'));
      });
      return () => cancelAnimationFrame(id);
    }
    setPhase((p) => (p === 'closed' ? 'closed' : 'leaving'));
    const timer = setTimeout(() => setPhase('closed'), EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);
  return phase;
}

/** 浮层打开期间锁定页面滚动，支持多层叠加 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return undefined;
    lockCount += 1;
    document.documentElement.classList.add('is-scroll-locked');
    return () => {
      lockCount -= 1;
      if (lockCount === 0) document.documentElement.classList.remove('is-scroll-locked');
    };
  }, [active]);
}

/** 打开时按 Esc 关闭 */
export function useEscape(active: boolean, onEscape: () => void): void {
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, onEscape]);
}
