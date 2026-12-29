import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 线上主域（与 CNAME 保持一致）
const SITE = 'https://zeruioutdoor.com';

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/factory/': '/about/#factory',
    '/contact/': '/about/#contact',
    '/projects/': '/custom/#dealer',
    '/dealer-program/': '/custom/#dealer',
    '/zh/projects/': '/zh/custom/#dealer',
    // 搜索改为顶栏内联搜索，旧搜索页地址回到首页
    '/search/': '/',
    '/zh/search/': '/zh/',
    // 五款成品型号页已下线，旧地址 301 到九款型号商品列表
    '/product/obsidian/': '/products/',
    '/product/lumiere/': '/products/',
    '/product/copper-studio/': '/products/',
    '/product/chef-edition/': '/products/',
    '/product/mirror-edition/': '/products/',
    '/zh/product/obsidian/': '/zh/products/',
    '/zh/product/lumiere/': '/zh/products/',
    '/zh/product/copper-studio/': '/zh/products/',
    '/zh/product/chef-edition/': '/zh/products/',
    '/zh/product/mirror-edition/': '/zh/products/',
    // 旧新闻 slug 含 pod，已改名
    '/news/mirror-pod-at-night/': '/news/mirror-outdoor-kitchen-at-night/',
    '/news/canopy-pod-factory-video/': '/news/canopy-factory-video/',
    '/zh/news/mirror-pod-at-night/': '/zh/news/mirror-outdoor-kitchen-at-night/',
    '/zh/news/canopy-pod-factory-video/': '/zh/news/canopy-factory-video/',
  },
  build: {
    format: 'directory',
  },
  integrations: [
    // 基础 sitemap 由集成生成，最终由 scripts/build-i18n.mjs 覆盖为
    // 含真实 lastmod、双向 hreflang 与 image 条目的版本
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
