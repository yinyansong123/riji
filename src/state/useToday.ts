import { useEffect, useState } from 'preact/hooks';
import { toLocalDate, type LocalDate } from '../domain';

// 跨午夜后稍等一会儿再刷新，避免计时器提前触发
const MIDNIGHT_SLACK_MS = 1000;

/** 距下一个本地午夜的毫秒数 */
export function msUntilNextDay(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime() + MIDNIGHT_SLACK_MS;
}

/** 当前本地日期；跨过午夜、页面重新可见或获得焦点时更新 */
export function useToday(): LocalDate {
  const [today, setToday] = useState(() => toLocalDate(new Date()));
  useEffect(() => {
    const sync = () => setToday(toLocalDate(new Date()));
    const timer = setTimeout(sync, msUntilNextDay(new Date()));
    const onVisible = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', sync);
    };
  }, [today]);
  return today;
}
