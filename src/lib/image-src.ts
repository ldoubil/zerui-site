/**
 * 预生成图片变体的读取入口。
 *
 * scripts/gen-image-variants.mjs 会产出 src/data/image-manifest.json，
 * 这里把清单转成 <img> 需要的属性（src / srcset / sizes / width / height）。
 * 清单里没有的路径（例如 astro:assets 导入的图片、SVG logo）原样返回 src。
 */
import manifest from '../data/image-manifest.json';

type VariantEntry = { w: number; h: number; variants: Record<string, string> };

const ENTRIES = manifest as Record<string, VariantEntry>;

export function imgProps(src: string, sizes: string): Record<string, string | number> {
  const entry = ENTRIES[src];
  if (!entry) return { src };

  const widths = Object.keys(entry.variants)
    .map(Number)
    .sort((a, b) => a - b);
  if (widths.length < 2) return { src };

  const srcset = widths.map((width) => `${entry.variants[String(width)]} ${width}w`).join(', ');
  // 无 srcset 支持的浏览器用中等尺寸，避免退回原图
  const fallback = entry.variants[String(widths[Math.min(1, widths.length - 1)])];

  return {
    src: fallback,
    srcset,
    sizes,
    width: entry.w,
    height: entry.h,
  };
}
