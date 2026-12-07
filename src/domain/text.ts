/** 按字素（用户感知的字符）计算长度，emoji 组合算 1 个 */
export function graphemeLength(s: string): number {
  return splitGraphemes(s).length;
}

/** 将字符串拆分为字素数组 */
export function splitGraphemes(s: string): readonly string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('zh', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(s), (seg) => seg.segment);
  }
  return Array.from(s);
}

/** 按字素截断字符串 */
export function truncateGraphemes(s: string, max: number): string {
  return splitGraphemes(s).slice(0, max).join('');
}

/** 是否为合法 ISO 时间字符串 */
export function isIsoString(s: unknown): s is string {
  return typeof s === 'string' && s.length > 0 && !Number.isNaN(Date.parse(s));
}

/** 是否为普通对象 */
export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
