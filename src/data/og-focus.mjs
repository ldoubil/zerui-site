/**
 * og:image 裁切锚点覆盖表（按需填写，不要每页都配）。
 *
 * 默认规则见 scripts/build-i18n.mjs 的 resolveOgFocus：
 *   横图 ≥1.5:1 → 居中；4:5～9:16 竖图 → 底部；其余居中。
 * 只有个别图片需要手动指定时才在这里加一行，值可以是：
 *   'top' | 'center' | 'bottom' | 0-100 的百分比数字
 *
 * 例：
 *   '/news/website-live/': 'bottom',
 *   '/product/copper-studio/': 40,
 */
export const OG_FOCUS = {};
