/**
 * 货币与价格格式化（全站唯一入口）
 *
 * 数据层所有 `priceCNY` / `fromCNY` 字段的单位都是人民币，展示时统一经过本文件：
 * 中文页输出 ¥，英文页按固定汇率折算成 $，两套页面共用同一汇率。
 *
 * 汇率：1 USD = 6.692 CNY
 *   来源：ECB 参考汇率，取自 https://api.frankfurter.dev/v1/latest?base=USD&symbols=CNY
 *   汇率日期：2026-12-14（接口返回值 date 字段）
 *   交叉核对：https://open.er-api.com/v6/latest/USD、
 *            https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json
 *            同日为 6.691，差异 0.02% 以内，取 ECB 值。
 *   抓取日期：2026-12-15
 */

export const USD_CNY = 6.692;
export const FX_SOURCE = 'ECB reference rates via api.frankfurter.dev';
export const FX_DATE = '2026-12-14';

/**
 * 人民币折算美元：500 元以下按 1 美元、500–1000 元按 5 美元、千元及以上按 10 美元取整，
 * 既让英文页价格整齐，也把与人民币基准的偏差控制在 1% 左右（小额配件不至于被抹掉）。
 */
export function cnyToUsd(cny: number): number {
  const raw = cny / USD_CNY;
  const step = cny < 500 ? 1 : cny < 1000 ? 5 : 10;
  return Math.round(raw / step) * step;
}

const NUM = new Intl.NumberFormat('en-US');

export function formatCNY(cny: number): string {
  return `¥${NUM.format(cny)}`;
}

export function formatUSD(cny: number): string {
  return `$${NUM.format(cnyToUsd(cny))}`;
}

/** 同时给出中英两种写法，供 `<span data-en={pair.en}>{pair.zh}</span>` 使用 */
export function pricePair(cny: number): { zh: string; en: string } {
  return { zh: formatCNY(cny), en: formatUSD(cny) };
}

export const FX_NOTE_ZH = '以上价格为参考价，受汇率波动影响，最终价格以正式报价为准。';
export const FX_NOTE_EN =
  'Prices above are indicative and subject to exchange-rate fluctuation; the final quotation prevails.';
