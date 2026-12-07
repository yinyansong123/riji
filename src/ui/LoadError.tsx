import { useState } from 'preact/hooks';
import { Button } from './Button';
import './load-error.css';

interface LoadErrorProps {
  readonly onRetry: () => Promise<boolean>;
}

/** 数据读取失败：明确告知记录仍在，提供重试，不显示为空列表 */
export function LoadError({ onRetry }: LoadErrorProps) {
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    setRetrying(true);
    await onRetry();
    setRetrying(false);
  };
  return (
    <section class="load-error" role="alert" aria-labelledby="load-error-title">
      <p class="eyebrow">A SMUDGED PAGE</p>
      <h1 id="load-error-title" class="load-error-title">
        数据没能读取出来。
      </h1>
      <p class="load-error-text">别担心，你的记录仍在这台手机里，只是这一次没能翻开。</p>
      <p class="load-error-text">可以稍等片刻再试；如果一直这样，试着关掉 App 重新打开。</p>
      <Button variant="primary" disabled={retrying} onClick={() => void retry()}>
        {retrying ? '正在重试…' : '重试'}
      </Button>
    </section>
  );
}
