import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';

/** 空状态：还没有任何习惯时的引导 */
export function EmptyToday({ onCreate }: { readonly onCreate: () => void }) {
  return (
    <section class="empty-page" aria-labelledby="empty-title">
      <p class="eyebrow">PAGE ONE</p>
      <h2 id="empty-title" class="empty-title">这一页还空着。</h2>
      <div class="empty-lines">
        <p>写下一件想每天做的小事——</p>
        <p>喝八杯水、早起十分钟、读十页书，</p>
        <p>都可以。日子会一格一格被填满。</p>
      </div>
      <Button variant="primary" onClick={onCreate}>
        <Icon name="plus" size={18} />
        新建第一个打卡
      </Button>
    </section>
  );
}
