import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { TabKey } from '../ui/TabBar';

/** 跨页面的导航动作：切换标签、打开编辑与详情弹层 */
export interface Nav {
  readonly goTab: (tab: TabKey) => void;
  /** 传 null 为新建 */
  readonly openEditor: (habitId: string | null) => void;
  readonly openDetail: (habitId: string) => void;
}

const noop = () => undefined;

export const NavContext = createContext<Nav>({ goTab: noop, openEditor: noop, openDetail: noop });

export function useNav(): Nav {
  return useContext(NavContext);
}
