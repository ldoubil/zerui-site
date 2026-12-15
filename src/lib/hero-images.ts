import { getImage } from 'astro:assets';
import { images } from './images';
// 首页 Hero 的 <picture> 与 Layout 的 preload 共用这一份结果，
// 保证预加载的 href/srcset 就是页面实际渲染的那一张（hero-night）。
// 换素材只需替换 src/assets/images/hero-night.jpg，构建会自动重生成各尺寸。

export const HERO_WIDTHS = [640, 960, 1280, 1600, 2048];

const HERO_TRANSFORM = {
  src: images.heroNight,
  widths: HERO_WIDTHS,
  sizes: '100vw',
  quality: 92,
};

export function getHeroSources() {
  return Promise.all([
    getImage({ ...HERO_TRANSFORM, format: 'avif' }),
    getImage({ ...HERO_TRANSFORM, format: 'webp' }),
  ]).then(([avif, webp]) => ({ avif, webp }));
}
