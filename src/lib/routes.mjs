/**
 * 中英路径映射：全站唯一来源。
 * 英文为主：英文在根路径，中文统一在 /zh/ 下。
 * 没有特殊路径时为空对象；sitemap、hreflang/canonical、?lang= 跳转、
 * 语言切换按钮都从这里计算，页面模板（src/lib/i18n.ts）与构建脚本
 * （scripts/build-i18n.mjs）共用这一张表。
 */
export const ROUTE_MAP = Object.freeze({});

function normalize(path) {
  // 只规范化 pathname，query / hash 原样保留（否则 ?family=gen3 会被补成 gen3/）
  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const suffix = cut === -1 ? '' : path.slice(cut);
  return `${pathname.endsWith('/') ? pathname : `${pathname}/`}${suffix}`;
}

/** 源路由（中文页面）→ 英文路径 */
export function enPath(path) {
  const p = normalize(path);
  if (p === '/') return '/';
  return ROUTE_MAP[p]?.en ?? p;
}

/** 源路由（中文页面）→ 中文路径 */
export function zhPath(path) {
  const p = normalize(path);
  if (p === '/') return '/zh/';
  return ROUTE_MAP[p]?.zh ?? `/zh${p}`;
}
