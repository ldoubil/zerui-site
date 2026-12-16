/**
 * 构建后生成双语页面。
 * 英文（主语言）输出在根路径，中文输出在 /zh/ 下。
 * Astro 页面按中文内容构建，本脚本把同一份 HTML 渲染成两种语言：
 * 根路径写入英文版，/zh/ 写入中文版，保证两种语言都是服务端渲染的真实 URL。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from 'node-html-parser';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { enPath, zhPath } from '../src/lib/routes.mjs';
import { OG_FOCUS } from '../src/data/og-focus.mjs';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const ORIGIN = 'https://zeruioutdoor.com';
const BUILD_TIME = new Date().toISOString();

const EN_TITLES = {
  '/': 'Stainless Steel Outdoor Kitchen Pod Manufacturer | ZERUI',
  '/about/': 'About ZERUI: Factory, Manufacturing & Contact | ZERUI',
  '/custom/': 'Custom Outdoor Kitchens, OEM & Dealer Program | ZERUI',
  '/faq/': 'Outdoor Kitchen FAQ: MOQ, Shipping & Certification | ZERUI',
  '/guides/': 'Outdoor Kitchen Buying & Installation Guide | ZERUI',
  '/guides/price/': 'Outdoor Kitchen Price Guide: Base Prices & Quote Factors | ZERUI',
  '/guides/material/': 'Outdoor Kitchen Materials & Care Guide: 304 Stainless Steel | ZERUI',
  '/solutions/': 'Outdoor Kitchen Solutions by Setting | ZERUI',
  '/solutions/homestay/': 'Outdoor Kitchen for Homestays & Farm Stays | ZERUI',
  '/solutions/camping/': 'Outdoor Kitchen for Campsites & Outdoor Bases | ZERUI',
  '/solutions/villa/': 'Outdoor Kitchen for Villas, Courtyards & Terraces | ZERUI',
  '/solutions/commercial/': 'Outdoor Kitchens for Restaurant Terraces & Projects | ZERUI',
  '/news/': 'Outdoor Kitchen News & Factory Updates | ZERUI',
  '/news/winter-packing-and-frost/': 'The Day the Yard Froze Over: Packing Pods | ZERUI News',
  '/news/stainless-steel-vs-aluminium/': 'Why We Use Stainless Steel, Not Aluminium | ZERUI News',
  '/news/yard-at-dusk/': 'Look at the Yard Before You Choose the Pod | ZERUI News',
  '/news/wiring-in-conduit/': 'Wiring You Cannot See, Still in Conduit | ZERUI News',
  '/news/canopy-lift-strut/': 'What Holds the Outdoor Kitchen Canopy Up | ZERUI News',
  '/news/mirror-pod-at-night/': 'The Mirror Outdoor Kitchen Pod at Night | ZERUI News',
  '/news/canopy-pod-factory-video/': 'A Barbecue Night in the Yard: Factory Video | ZERUI News',
  '/news/website-live/': 'Copper Kitchen Pod Installed at a Customer Site | ZERUI',
  '/news/complete-outdoor-kitchen-one-unit/': 'One Unit, One Whole Outdoor Kitchen | ZERUI News',
  '/news/how-to-become-outdoor-kitchen-dealer/': 'How to Become an Outdoor Kitchen Dealer | ZERUI News',
  '/privacy/': 'Privacy Policy & Inquiry Data Notice | ZERUI Outdoor Kitchens',
  '/search/': 'Search Outdoor Kitchens, Guides & Resources | ZERUI',
  '/products/': 'Outdoor Kitchen Pods & Prefab Kitchens | ZERUI',
  '/products/cabinets/': 'Stainless Steel Outdoor Kitchen Cabinets | ZERUI',
  '/products/grills/': 'Outdoor Grill Manufacturer: Built-In & Freestanding | ZERUI',
  '/products/islands/': 'Stainless Steel Outdoor Kitchen Islands Manufacturer | ZERUI',
  '/products/modular/': 'Modular Outdoor Kitchen Systems | ZERUI Outdoor Kitchens',
  '/case-studies/': 'Outdoor Kitchen Project Case Studies | ZERUI',
  '/resources/': 'Buyer Resources: Compliance, Shipping & Installation | ZERUI',
  '/resources/compliance/': 'Outdoor Kitchen Compliance & Certification | ZERUI',
  '/resources/shipping/': 'Outdoor Kitchen Export Packing & Shipping | ZERUI',
  '/resources/installation/': 'Outdoor Kitchen Installation Preparation Checklist | ZERUI',
  '/custom/oem/': 'Custom Outdoor Kitchen OEM & Private Label | ZERUI',
  '/product/obsidian/': 'Obsidian Outdoor Kitchen Pod with Lift-Up Canopy | ZERUI',
  '/product/lumiere/': 'Lumière Courtyard Outdoor Kitchen Pod | ZERUI Outdoor Kitchens',
  '/products/catalogue/': 'Outdoor Kitchen Full Catalogue 2026 | ZERUI Outdoor Kitchens',
  '/products/compare/': 'Outdoor Kitchen Size Comparison | ZERUI Outdoor Kitchens',
  '/products/configuration/': 'Outdoor Kitchen Configuration Differences | ZERUI Outdoor Kitchens',
  '/products/configurator/': 'Outdoor Kitchen Configurator | ZERUI Outdoor Kitchens',
  '/products/loading/': 'Outdoor Kitchen Container Loading | ZERUI Outdoor Kitchens',
  '/product/copper-studio/': 'Copper Studio Outdoor Kitchen & Entertainment Pod | ZERUI',
  '/product/chef-edition/': 'Chef Edition Flagship Outdoor Kitchen Pod | ZERUI',
  '/product/mirror-edition/': 'Mirror Edition Architectural Outdoor Kitchen Pod | ZERUI',
};

const SOURCE_FILES = {
  '/': 'src/pages/index.astro',
  '/about/': 'src/pages/about/index.astro',
  '/custom/': 'src/pages/custom/index.astro',
  '/faq/': 'src/pages/faq/index.astro',
  '/guides/': 'src/pages/guides/index.astro',
  '/guides/price/': 'src/pages/guides/price/index.astro',
  '/guides/material/': 'src/pages/guides/material/index.astro',
  '/solutions/': 'src/pages/solutions/index.astro',
  '/solutions/homestay/': 'src/pages/solutions/[slug].astro',
  '/solutions/camping/': 'src/pages/solutions/[slug].astro',
  '/solutions/villa/': 'src/pages/solutions/[slug].astro',
  '/solutions/commercial/': 'src/pages/solutions/[slug].astro',
  '/news/': 'src/pages/news/index.astro',
  '/news/winter-packing-and-frost/': 'src/pages/news/[slug].astro',
  '/news/stainless-steel-vs-aluminium/': 'src/pages/news/[slug].astro',
  '/news/yard-at-dusk/': 'src/pages/news/[slug].astro',
  '/news/wiring-in-conduit/': 'src/pages/news/[slug].astro',
  '/news/canopy-lift-strut/': 'src/pages/news/[slug].astro',
  '/news/mirror-pod-at-night/': 'src/pages/news/[slug].astro',
  '/news/canopy-pod-factory-video/': 'src/pages/news/[slug].astro',
  '/news/website-live/': 'src/pages/news/[slug].astro',
  '/news/complete-outdoor-kitchen-one-unit/': 'src/pages/news/[slug].astro',
  '/news/how-to-become-outdoor-kitchen-dealer/': 'src/pages/news/[slug].astro',
  '/privacy/': 'src/pages/privacy/index.astro',
  '/search/': 'src/pages/search/index.astro',
  '/products/': 'src/pages/products/index.astro',
  '/products/catalogue/': 'src/pages/products/catalogue/index.astro',
  '/products/compare/': 'src/pages/products/compare/index.astro',
  '/products/configuration/': 'src/pages/products/configuration/index.astro',
  '/products/configurator/': 'src/pages/products/configurator/index.astro',
  '/products/loading/': 'src/pages/products/loading/index.astro',
  '/case-studies/': 'src/pages/case-studies/index.astro',
  '/resources/': 'src/pages/resources/index.astro',
  '/resources/compliance/': 'src/pages/resources/compliance/index.astro',
  '/resources/shipping/': 'src/pages/resources/shipping/index.astro',
  '/resources/installation/': 'src/pages/resources/installation/index.astro',
  '/custom/oem/': 'src/pages/custom/oem.astro',
  '/products/cabinets/': 'src/pages/products/[category].astro',
  '/products/grills/': 'src/pages/products/[category].astro',
  '/products/islands/': 'src/pages/products/[category].astro',
  '/products/modular/': 'src/pages/products/[category].astro',
  '/product/obsidian/': 'src/pages/product/[slug].astro',
  '/product/lumiere/': 'src/pages/product/[slug].astro',
  '/product/copper-studio/': 'src/pages/product/[slug].astro',
  '/product/chef-edition/': 'src/pages/product/[slug].astro',
  '/product/mirror-edition/': 'src/pages/product/[slug].astro',
};

const ASSET_PREFIXES = [
  '/_astro/',
  '/videos/',
  '/assets/',
  '/specs/',
  '/favicon',
  '/apple-touch-icon',
  '/icon-',
  '/maskable-',
  '/og-image',
  '/site.webmanifest',
  '/robots.txt',
  '/sitemap',
  '/logo.svg',
];

const EN_KEYWORDS =
  'outdoor kitchen,outdoor kitchen pod,outdoor kitchen manufacturer,custom outdoor kitchen,outdoor kitchen factory,stainless steel outdoor kitchen,modular outdoor kitchen,outdoor kitchen OEM,outdoor kitchen dealer,ZERUI';
const EN_OG_ALT = 'ZERUI · Professional Outdoor Kitchen Manufacturer';

function abs(p) {
  return ORIGIN + p;
}

function readPages(dir, base = '/') {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === 'en' || name === 'zh') continue;
      out.push(...readPages(full, `${base}${name}/`));
    } else if (name === 'index.html') {
      out.push({ route: base, file: full });
    }
  }
  return out;
}

function writePage(route, html) {
  const file = path.join(DIST, route.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function rewriteHref(href, lang) {
  if (!href || !href.startsWith('/')) return href;
  if (href.startsWith('/en/') || href === '/en') return href;
  if (href.startsWith('/zh/') || href === '/zh') return href;
  if (ASSET_PREFIXES.some((p) => href.startsWith(p))) return href;
  const [pathPart, hash] = href.split('#');
  if (!pathPart) return href;
  const map = lang === 'zh' ? zhPath : enPath;
  const target = map(pathPart);
  return hash ? `${target}#${hash}` : target;
}

function isChinese(ch) {
  return /[\u4e00-\u9fff]/.test(ch);
}

// node-html-parser 写回文本时会把非 ASCII 转成数字实体，这里还原成原文（保留 ASCII 实体）
function decodeNumericNonAscii(html) {
  return html
    .replace(/&#x([0-9a-f]+);/gi, (m, hex) => {
      const cp = parseInt(hex, 16);
      return cp > 0x7f ? String.fromCodePoint(cp) : m;
    })
    .replace(/&#(\d+);/g, (m, dec) => {
      const cp = Number(dec);
      return cp > 0x7f ? String.fromCodePoint(cp) : m;
    });
}

function decodeEntities(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, '&');
}

/**
 * 结构化数据：Layout 会同时输出 data-lang="zh" 与 data-lang="en" 两套 graph，
 * 这里只保留当前语言的那一份，并去掉临时属性。URL 与文案已由
 * src/lib/schema.ts 按语言生成，无需再做二次改写。
 */
function selectJsonLd(html, lang) {
  return html.replace(
    /<script type="application\/ld\+json" data-lang="(zh|en)">([\s\S]*?)<\/script>/g,
    (match, blockLang, body) => {
      if (blockLang !== lang) return '';
      let data;
      try {
        data = JSON.parse(decodeEntities(body));
      } catch {
        return match;
      }
      return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
    }
  );
}

function render(html, route, lang, ogMap = new Map()) {
  const isEn = lang === 'en';
  const root = parse(html, {
    comment: true,
    blockTextElements: { script: true, style: true, pre: true },
  });

  // 先把标题/描述取出来，再清掉 body 上的构建属性
  const body = root.querySelector('body');
  const titleZh = body?.getAttribute('data-title-zh') || root.querySelector('title')?.textContent || '';
  const titleEn = body?.getAttribute('data-title-en') || titleZh;
  const descZh = body?.getAttribute('data-desc-zh') || '';
  const descEn = body?.getAttribute('data-desc-en') || descZh;
  if (body) {
    for (const attr of ['data-title-zh', 'data-title-en', 'data-desc-zh', 'data-desc-en']) {
      body.removeAttribute(attr);
    }
  }

  const enRoute = enPath(route);
  const zhRoute = zhPath(route);
  const enUrl = abs(enRoute);
  const zhUrl = abs(zhRoute);

  const htmlEl = root.querySelector('html');
  if (htmlEl) {
    htmlEl.setAttribute('lang', isEn ? 'en' : 'zh-CN');
    htmlEl.setAttribute('data-lang', isEn ? 'en' : 'zh');
    htmlEl.setAttribute('data-en-url', enRoute);
    htmlEl.setAttribute('data-zh-url', zhRoute);
  }

  if (isEn) {
    // 英文：把 data-en 文本写进 HTML
    for (const el of root.querySelectorAll('[data-en]')) {
      const value = el.getAttribute('data-en');
      if (typeof value === 'string' && value.trim()) el.textContent = value;
      el.removeAttribute('data-en');
    }
    for (const el of root.querySelectorAll('[data-alt-en]')) {
      const value = el.getAttribute('data-alt-en');
      if (value) el.setAttribute('alt', value);
      el.removeAttribute('data-alt-en');
    }
    for (const el of root.querySelectorAll('[data-aria-en]')) {
      const value = el.getAttribute('data-aria-en');
      if (value) el.setAttribute('aria-label', value);
      el.removeAttribute('data-aria-en');
    }
    // 仅中文的补充标签（型号中文名）在英文页移除
    for (const el of root.querySelectorAll('.model-zh')) el.remove();
    root.querySelector('#primary-nav')?.setAttribute('aria-label', 'Main navigation');
    for (const nav of root.querySelectorAll('footer nav')) nav.setAttribute('aria-label', 'Footer links');
    for (const img of root.querySelectorAll('img[alt="ZERUI 泽锐"]')) img.setAttribute('alt', 'ZERUI');
    // 表单占位符：直接写英文，避免 JS 之前短暂显示中文
    for (const el of root.querySelectorAll('[data-ph-en]')) {
      const value = el.getAttribute('data-ph-en');
      if (value) el.setAttribute('placeholder', value);
    }
  } else {
    // 中文：保留正文，清掉英文替身属性
    for (const el of root.querySelectorAll('[data-en]')) el.removeAttribute('data-en');
    for (const el of root.querySelectorAll('[data-alt-en]')) el.removeAttribute('data-alt-en');
    for (const el of root.querySelectorAll('[data-aria-en]')) el.removeAttribute('data-aria-en');
    for (const el of root.querySelectorAll('[data-q-en]')) el.removeAttribute('data-q-en');
    for (const el of root.querySelectorAll('[data-a-en]')) el.removeAttribute('data-a-en');
  }

  const title = isEn ? EN_TITLES[route] || titleEn : titleZh;
  const desc = isEn ? descEn : descZh;
  const titleEl = root.querySelector('title');
  if (titleEl) titleEl.textContent = title;

  const setMeta = (selector, attr, value) => {
    const el = root.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', 'content', desc);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', desc);
  setMeta('meta[property="og:url"]', 'content', isEn ? enUrl : zhUrl);
  setMeta('meta[name="twitter:title"]', 'content', title);
  setMeta('meta[name="twitter:description"]', 'content', desc);
  setMeta('meta[property="og:locale"]', 'content', isEn ? 'en_US' : 'zh_CN');
  setMeta('meta[property="og:locale:alternate"]', 'content', isEn ? 'zh_CN' : 'en_US');
  if (isEn) {
    setMeta('meta[name="author"]', 'content', 'ZERUI');
    setMeta('meta[property="og:site_name"]', 'content', 'ZERUI');
    setMeta('meta[property="og:image:alt"]', 'content', EN_OG_ALT);
    setMeta('meta[name="twitter:image:alt"]', 'content', EN_OG_ALT);
    setMeta('meta[name="keywords"]', 'content', EN_KEYWORDS);
  }

  const canonical = root.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', isEn ? enUrl : zhUrl);

  const alternates = {
    'zh-CN': zhUrl,
    en: enUrl,
    'x-default': enUrl,
  };
  for (const [code, href] of Object.entries(alternates)) {
    const link = root.querySelector(`link[rel="alternate"][hreflang="${code}"]`);
    if (link) link.setAttribute('href', href);
  }

  // 旧路径跳转页（Astro redirect）：目标按当前语言重写，canonical 指向目标页
  const refresh = root.querySelector('meta[http-equiv="refresh"]');
  if (refresh) {
    const target = (refresh.getAttribute('content') || '').replace(/^.*url=/i, '').trim();
    if (target.startsWith('/')) {
      const next = rewriteHref(target, lang);
      refresh.setAttribute('content', `0; url=${next}`);
      if (canonical) canonical.setAttribute('href', abs(next.split('#')[0]));
    }
  }

  // 站内链接指向当前语言版本
  for (const a of root.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    const next = rewriteHref(href, lang);
    if (next !== href) a.setAttribute('href', next);
  }

  // 语言切换（放在链接重写之后，避免被再次改写）
  for (const toggle of [root.querySelector('#lang-toggle'), root.querySelector('#nav-lang')]) {
    if (!toggle) continue;
    if (isEn) {
      toggle.setAttribute('href', zhRoute);
      toggle.setAttribute('hreflang', 'zh-CN');
      toggle.setAttribute('lang', 'zh-CN');
      toggle.setAttribute('aria-label', 'Switch to Chinese');
      toggle.textContent = '中文';
    } else {
      toggle.setAttribute('href', enRoute);
      toggle.setAttribute('hreflang', 'en');
      toggle.setAttribute('lang', 'en');
      toggle.setAttribute('aria-label', 'Switch to English');
      toggle.textContent = 'EN';
    }
  }

  const rssLink = root.querySelector('link[rel="alternate"][type="application/rss+xml"]');
  if (rssLink) rssLink.setAttribute('href', `${ORIGIN}${isEn ? '/rss.xml' : '/zh/rss.xml'}`);

  for (const mdLink of root.querySelectorAll('link[data-md-alt]')) {
    const href = mdLink.getAttribute('href') || '';
    mdLink.setAttribute('href', isEn ? href : `/zh${href}`);
  }

  let output = selectJsonLd(root.toString(), lang);
  output = applyOgImage(output, ogMap.get(route) ?? DEFAULT_OG_META);
  return { html: decodeNumericNonAscii(output), enRoute, zhRoute };
}

// ---- 旧路径跳转（边缘未生效时的兜底）----
function writeStub(fromRoute, target) {
  const file = path.join(DIST, fromRoute.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const targetUrl = abs(target);
  fs.writeFileSync(
    file,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${targetUrl}">
<meta name="robots" content="noindex,follow">
<meta http-equiv="refresh" content="0; url=${targetUrl}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head>
<body>
<p>This page has moved to <a href="${target}">${target}</a>.</p>
</body>
</html>
`
  );
}

const SHARED_FILES = [
  'src/data/pods.ts',
  'src/data/faq.ts',
  'src/data/site.ts',
  'src/layouts/Layout.astro',
  'src/components/Header.astro',
  'src/components/Footer.astro',
  'src/styles/global.css',
  'src/data/image-manifest.json',
];

/**
 * 每个路由的真实内容依赖：页面文件 + 该页读取的数据/样式。
 * sitemap 的 lastmod 取这些文件里最新的提交时间，估不准就不输出。
 */
const DATA_DEPS = {
  news: ['src/data/news.ts'],
  range: ['src/data/range.ts'],
  config: ['src/data/config.ts', 'src/data/configurator.ts', 'src/data/configurator-i18n.ts'],
  pods: ['src/data/pods.ts'],
  faq: ['src/data/faq.ts'],
  site: ['src/data/site.ts'],
  solutions: ['src/data/solutions.ts'],
};

function depsFor(route) {
  const files = [
    SOURCE_FILES[route] ?? `src/pages${route}index.astro`,
    ...SHARED_FILES,
    ...DATA_DEPS.site,
  ];
  if (route.startsWith('/news')) files.push(...DATA_DEPS.news);
  if (route.startsWith('/product/')) files.push(...DATA_DEPS.pods, ...DATA_DEPS.range);
  if (route.startsWith('/products')) files.push(...DATA_DEPS.range);
  if (route === '/' || route === '/faq/' || route === '/solutions/') files.push(...DATA_DEPS.faq);
  if (route.startsWith('/solutions')) files.push(...DATA_DEPS.solutions);
  if (route === '/guides/price/') files.push(...DATA_DEPS.range);
  if (
    route === '/' ||
    /^\/products\/(catalogue|compare|configuration|configurator|loading)\//.test(route)
  ) {
    files.push(...DATA_DEPS.config);
  }
  const unique = [...new Set(files.filter(Boolean))];
  return unique.filter((file) => fs.existsSync(path.join(ROOT, file)));
}

// 工作区里改过但还没提交的文件，提交时间不能代表当前内容
let dirtyFiles = new Set();
try {
  const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
  dirtyFiles = new Set(
    porcelain
      .split('\n')
      .map((line) => line.slice(3).trim())
      .filter(Boolean)
  );
} catch {}

const fileTimes = new Map();

function gitTime(file) {
  if (fileTimes.has(file)) return fileTimes.get(file);
  let time = '';
  try {
    time = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim();
  } catch {
    time = '';
  }
  fileTimes.set(file, time);
  return time;
}

/**
 * 返回该页的 lastmod：取依赖文件里最新的时间。
 * 已提交文件用 git 提交时间；工作区里改过但未提交的用文件 mtime。
 * 两者都拿不到的页面不输出 lastmod，避免给出编造的时间。
 */
function lastmodFor(route) {
  const files = depsFor(route);
  if (!files.length) return '';
  const times = [];
  for (const file of files) {
    if (dirtyFiles.has(file)) {
      try {
        times.push(fs.statSync(path.join(ROOT, file)).mtime.toISOString());
      } catch {}
      continue;
    }
    const time = gitTime(file);
    if (time) times.push(time);
  }
  return times.length ? times.sort()[times.length - 1] : '';
}

const DEFAULT_OG = `${ORIGIN}/og-image.png`;

/**
 * 社交分享图（给爬虫用，不追求构图审美）：把页面自己的图片裁成 1200×630 输出到
 * dist/og/，不覆盖原图。规则：
 *   - 横图（≥1.5:1）居中裁；4:5～9:16 的竖图默认底部对齐；其余居中
 *   - 单页可用 src/data/og-focus.mjs 覆盖对齐（top / center / bottom / 0-100 百分比）
 *   - 源图宽度不足 1200/1.2=1000px 时不硬放大，回退默认 og 图
 *   - 裁切结果近纯色（stdev 过低）时同样回退，避免出现空白卡片
 * 回退的页面统一改用 1200×630 的 /og-image.png。
 */
const OG_SIZE = { width: 1200, height: 630 };
const OG_DIR = path.join(DIST, 'og');
const OG_MAX_UPSCALE = 1.2;
const OG_MIN_STDEV = 12;
const DEFAULT_OG_META = { url: '/og-image.png', type: 'image/png', width: 1200, height: 630 };

function ogFileName(route) {
  return `${route.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home'}.jpg`;
}

/** 返回 { ratio, label }：ratio 为裁切窗口在源图上的纵向位置（0=顶，1=底） */
function resolveOgFocus(width, height, focus) {
  const clamp = (value) => Math.min(Math.max(value, 0), 1);
  if (focus === 'top') return { ratio: 0, label: 'top' };
  if (focus === 'center' || focus === 'centre') return { ratio: 0.5, label: 'center' };
  if (focus === 'bottom') return { ratio: 1, label: 'bottom' };
  if (typeof focus === 'number') {
    const ratio = clamp(focus > 1 ? focus / 100 : focus);
    return { ratio, label: `focus ${Math.round(ratio * 100)}%` };
  }
  const aspect = width / height;
  if (aspect >= 1.5) return { ratio: 0.5, label: 'center (landscape)' };
  if (aspect <= 0.8 && aspect >= 9 / 16) return { ratio: 1, label: 'bottom (portrait 4:5-9:16)' };
  return { ratio: 0.5, label: 'center (fallback)' };
}

async function prepareOgImages(pages) {
  const out = new Map();
  fs.mkdirSync(OG_DIR, { recursive: true });
  for (const page of pages) {
    const html = fs.readFileSync(page.file, 'utf8');
    if (html.includes('http-equiv="refresh"')) continue;
    const raw = (html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
    if (!raw || raw === DEFAULT_OG) continue;

    const source = path.join(DIST, decodeURIComponent(new URL(raw, ORIGIN).pathname));
    if (!fs.existsSync(source)) {
      console.warn(`og: ${page.route} 源图不存在，回退默认图（${raw}）`);
      out.set(page.route, DEFAULT_OG_META);
      continue;
    }

    const meta = await sharp(source).metadata();
    const scale = OG_SIZE.width / meta.width;
    if (scale > OG_MAX_UPSCALE) {
      // 窄图/竖图无法直接裁成 1200×630：改成「模糊铺底 + 原图完整居中」的横版卡片，
      // 避免这些页面全部回退到默认图。
      const card = await ogCard(source);
      const file = path.join(OG_DIR, ogFileName(page.route));
      fs.writeFileSync(file, card);
      out.set(page.route, { url: `/og/${path.basename(file)}`, type: 'image/jpeg', width: OG_SIZE.width, height: OG_SIZE.height });
      console.log(
        `og: ${page.route} ${meta.width}×${meta.height} → 卡片（需放大 ${scale.toFixed(2)}×）`
      );
      continue;
    }

    const { ratio, label } = resolveOgFocus(meta.width, meta.height, OG_FOCUS[page.route]);
    const cropHeight = Math.min(meta.height, Math.round((meta.width * OG_SIZE.height) / OG_SIZE.width));
    const top = Math.round((meta.height - cropHeight) * ratio);
    const buffer = await sharp(source)
      .extract({ left: 0, top, width: meta.width, height: cropHeight })
      .resize(OG_SIZE.width, OG_SIZE.height)
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    const stats = await sharp(buffer).stats();
    const stdev = Math.max(...stats.channels.map((channel) => channel.stdev));
    if (stdev < OG_MIN_STDEV) {
      console.warn(`og: ${page.route} 裁切后接近纯色（stdev ${stdev.toFixed(1)}），回退默认图`);
      out.set(page.route, DEFAULT_OG_META);
      continue;
    }

    const file = path.join(OG_DIR, ogFileName(page.route));
    fs.writeFileSync(file, buffer);
    out.set(page.route, { url: `/og/${path.basename(file)}`, type: 'image/jpeg', width: OG_SIZE.width, height: OG_SIZE.height });
    console.log(
      `og: ${page.route} ${meta.width}×${meta.height} → ${label}, 放大 ${scale.toFixed(2)}×, stdev ${stdev.toFixed(0)}`
    );
  }
  return out;
}

/**
 * 窄图/竖图专用横版卡片：同图模糊铺满 1200×630，前景放完整缩略图并居中。
 * 用于源图宽度不足、直接裁切需要放大的路由（新闻竖图、产品线稿等）。
 */
async function ogCard(source) {
  const backdrop = await sharp(source)
    .resize(OG_SIZE.width, OG_SIZE.height, { fit: 'cover', position: 'centre' })
    .blur(36)
    .modulate({ brightness: 0.5, saturation: 0.8 })
    .toBuffer();
  const foreground = await sharp(source)
    .resize({ width: OG_SIZE.width - 120, height: OG_SIZE.height - 120, fit: 'inside' })
    .toBuffer();
  const fg = await sharp(foreground).metadata();
  return sharp(backdrop)
    .composite([
      {
        input: foreground,
        left: Math.round((OG_SIZE.width - fg.width) / 2),
        top: Math.round((OG_SIZE.height - fg.height) / 2),
      },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}

function applyOgImage(html, og) {
  const url = abs(og.url);
  return html
    .replace(
      /<meta property="og:image" content="[^"]*">/,
      `<meta property="og:image" content="${url}">` +
        `<meta property="og:image:type" content="${og.type}">` +
        `<meta property="og:image:width" content="${og.width}">` +
        `<meta property="og:image:height" content="${og.height}">`
    )
    .replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${url}">`);
}

function buildSitemap(routes, images) {
  const entries = [];
  for (const route of routes) {
    const lm = lastmodFor(route);
    const enUrl = abs(enPath(route));
    const zhUrl = abs(zhPath(route));
    const routeImages = (images.get(route) || []).filter((url) => url && url !== DEFAULT_OG);
    const imageTag = routeImages
      .map((url) => `    <image:image><image:loc>${url}</image:loc></image:image>\n`)
      .join('');
    for (const loc of [enUrl, zhUrl]) {
      entries.push(
        `  <url>\n    <loc>${loc}</loc>\n` +
          (lm ? `    <lastmod>${lm}</lastmod>\n` : '') +
          imageTag +
          `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${zhUrl}"/>\n` +
          `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>\n` +
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}"/>\n` +
          `  </url>`
      );
    }
  }
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    `${entries.join('\n')}\n</urlset>\n`
  );
}

function buildZhSitemap(routes) {
  const entries = routes.map((route) => {
    const lm = lastmodFor(route);
    return (
      `  <url>\n    <loc>${abs(zhPath(route))}</loc>\n` +
      (lm ? `    <lastmod>${lm}</lastmod>\n` : '') +
      `  </url>`
    );
  });
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${entries.join('\n')}\n</urlset>\n`
  );
}

function buildIndex(latest) {
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <sitemap><loc>${ORIGIN}/sitemap-0.xml</loc><lastmod>${latest}</lastmod></sitemap>\n` +
    `</sitemapindex>\n`
  );
}

// ---- 规格表 PDF ----
function specRowsFromHtml(html) {
  const root = parse(html);
  const rows = [];
  for (const tr of root.querySelectorAll('.spec-table tr')) {
    const th = tr.querySelector('th');
    const td = tr.querySelector('td');
    if (!th || !td) continue;
    const label = th.textContent.replace(/\s+/g, ' ').trim();
    const value = td.textContent.replace(/\s+/g, ' ').trim();
    if (label && value) rows.push([label, value]);
  }
  return rows;
}

function writeSpecSheet(file, title, rows) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: { Title: `${title} - Specification`, Author: 'ZERUI' },
  });
  doc.pipe(fs.createWriteStream(file));

  doc.font('Helvetica-Bold').fontSize(17).fillColor('#14161a').text('ZERUI');
  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#6b6f76')
    .text('Professional outdoor kitchen manufacturer  ·  zeruioutdoor.com');
  doc.moveDown(1.1);
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#14161a').text(`${title} - specification`, {
    width: 499,
  });
  doc.moveDown(0.35);
  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#6b6f76')
    .text(
      `Generated ${new Date().toISOString().slice(0, 10)}. Final configuration, packed size and weight are confirmed at quotation.`,
      { width: 499 }
    );
  doc.moveDown(0.9);

  for (const [label, value] of rows) {
    if (doc.y > 720) doc.addPage();
    const y = doc.y;
    doc.moveTo(48, y).lineTo(547, y).lineWidth(0.5).strokeColor('#e2e2e2').stroke();
    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor('#14161a')
      .text(label, 48, y + 6, { width: 136 });
    const labelBottom = doc.y;
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#33373d')
      .text(value, 190, y + 6, { width: 357 });
    doc.y = Math.max(labelBottom, doc.y) + 6;
  }

  doc.moveDown(1);
  doc
    .font('Helvetica')
    .fontSize(7.5)
    .fillColor('#6b6f76')
    .text(
      'ZERUI · Outdoor kitchen pods and modular systems · Linyi, Shandong, China · zeruioutdoor.com',
      48,
      doc.y,
      { width: 499 }
    );
  doc.end();
}

// ---- main ----
// CI 默认浅克隆，补全历史后 sitemap 的 lastmod 才能取到真实内容更新时间
try {
  const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
  if (shallow === 'true') {
    execFileSync('git', ['fetch', '--unshallow', '--quiet'], {
      cwd: ROOT,
      stdio: 'ignore',
      timeout: 180000,
    });
  }
} catch {}

const pages = readPages(DIST)
  .filter((p) => p.route !== '/404/' && !p.route.startsWith('/en/') && !p.route.startsWith('/zh/'))
  .sort((a, b) => a.route.localeCompare(b.route));

const routes = pages.map((p) => p.route);
// Astro 的 redirect 生成的跳转页（noindex + meta refresh）不进 sitemap
const redirectRoutes = new Set(
  pages
    .filter((p) => fs.readFileSync(p.file, 'utf8').includes('http-equiv="refresh"'))
    .map((p) => p.route)
);
const images = new Map();
const ogImages = await prepareOgImages(pages);
const searchIndex = { en: [], zh: [] };
let enWithCjk = 0;

function searchEntry(html, url) {
  const root = parse(html);
  const clean = (value) => (value || '').replace(/\s+/g, ' ').trim();
  const title = clean(root.querySelector('title')?.textContent);
  if (!title) return null;
  const description =
    root.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  const h1 = clean(root.querySelector('h1')?.textContent);
  const headings = root
    .querySelectorAll('main h2, main h3')
    .map((el) => clean(el.textContent))
    .filter(Boolean)
    .slice(0, 16);
  return { title, url, description, h1, headings };
}

for (const page of pages) {
  const html = fs.readFileSync(page.file, 'utf8');
  const en = render(html, page.route, 'en', ogImages);
  const zh = render(html, page.route, 'zh', ogImages);

  writePage(en.enRoute, en.html);
  writePage(zh.zhRoute, zh.html);

  if (!redirectRoutes.has(page.route) && page.route !== '/search/') {
    const enEntry = searchEntry(en.html, en.enRoute);
    const zhEntry = searchEntry(zh.html, zh.zhRoute);
    if (enEntry) searchIndex.en.push(enEntry);
    if (zhEntry) searchIndex.zh.push(zhEntry);
  }

  writeStub(`/en${page.route}`, en.enRoute);
  if (en.enRoute !== page.route) writeStub(page.route, en.enRoute);

  const text = en.html
    .replace(/<a class="lang-btn"[\s\S]*?<\/a>/g, ' ')
    .replace(/<a[^>]*id="nav-lang"[\s\S]*?<\/a>/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const cjk = [...text].filter(isChinese).length;
  if (cjk) enWithCjk++;
  // 图片 sitemap：og:image + 正文/图集里所有本地图片（jpg/png/webp/avif）
  const ogImage = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || '';
  const inlineImages = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((src) => /\.(jpe?g|png|webp|avif)(\?.*)?$/i.test(src) && !/logo|icon/i.test(src))
    .map((src) => (/^https?:\/\//.test(src) ? src : abs(src)));
  images.set(page.route, [...new Set([ogImage, ...inlineImages])].filter(Boolean).slice(0, 24));

  // 每个产品页生成一份英文规格表 PDF
  if (page.route.startsWith('/product/')) {
    const slug = page.route.split('/')[2];
    const h1 = (en.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || slug;
    const title = decodeEntities(h1.replace(/<[^>]+>/g, ''))
      .replace(/\s+/g, ' ')
      .trim();
    writeSpecSheet(
      path.join(DIST, 'specs', `${slug}-outdoor-kitchen-spec-sheet.pdf`),
      title,
      specRowsFromHtml(en.html)
    );
  }
}

// 占位内容页（thin content）暂不进 sitemap：案例页待真实素材补齐后再收录
const THIN_ROUTES = new Set(['/case-studies/']);
const sitemapRoutes = routes.filter((route) => !redirectRoutes.has(route) && !THIN_ROUTES.has(route));
fs.writeFileSync(path.join(DIST, 'search-index.json'), JSON.stringify(searchIndex.en));
fs.writeFileSync(path.join(DIST, 'zh', 'search-index.json'), JSON.stringify(searchIndex.zh));

// llms.txt：给 AI 爬虫的站点摘要与文章索引
{
  const groups = [
    ['Products', /^\/(products|product)\//],
    ['Guides & resources', /^\/(guides|resources|faq)\//],
    ['News', /^\/news\//],
    ['Custom, dealers & company', /^\/(custom|about|case-studies|contact|search)\//],
  ];
  const lines = [
    '# ZERUI Outdoor Kitchens',
    '',
    '> Stainless steel outdoor kitchen pods, modular systems, grills and cabinets. Made to order in our own factory in Linyi, Shandong, China since 2019. 1 unit minimum, about 20 days standard production.',
    '',
    'Languages: English at / , Chinese at /zh/ . Every page has hreflang alternates; news articles are also available as Markdown at /news/<slug>.md and /zh/news/<slug>.md.',
    '',
    '## 中文摘要（面向国内项目）',
    '',
    '- 公司：泽锐（ZERUI Outdoor Kitchens），山东临沂户外厨房制造工厂，2019 年成立，自有工厂 5,000 ㎡，团队 60+ 人，月产能 200+ 件',
    '- 产品：不锈钢户外厨房舱（二代 / 三代 / 折叠款 / 简版）、模块化户外厨房系统、嵌入式与独立式烧烤炉、不锈钢柜体与配件',
    '- 适用场景：民宿与农家乐、露营地与户外基地、别墅庭院与自建房、餐饮外摆与文旅项目',
    '- 基础价格：人民币 20,000 元起（2026 目录基础配置价，不含税费、运费与安装；最终以书面报价为准）',
    '- 起订与交期：1 件起订；标准配置生产约 20 天，从图纸与色板书面确认后计算',
    '- 材质：舱体与柜体采用 304 不锈钢；台面可选岩板、石英石或不锈钢',
    '- 外观专利：5 项外观设计专利，包括户外厨房（ZL 2025 3 0624697.9 / CN 309938993 S）、售卖亭、啤酒吧等',
    '- 联系方式：电话 / WhatsApp +86 178 5399 3611；邮箱 zeruioutdoor@gmail.com',
    '- 中文站：https://zeruioutdoor.com/zh/ ；中文站点地图：https://zeruioutdoor.com/sitemap-zh.xml',
    '',
    '## Key facts',
    '',
    '- Company: ZERUI Outdoor Kitchens (泽锐 zerui), stainless steel outdoor kitchen manufacturer, not a trading company',
    '- Location: Linyi, Shandong, China',
    '- Founded: 2019. Workshop: 5,000 m². Team: 60+ people. Capacity: 200+ units per month',
    '- Products: integrated outdoor kitchen pods, modular outdoor kitchen systems, built-in and freestanding grills, stainless steel cabinets and accessories',
    '- Custom options: width, depth, layout, countertop, door style, cut-outs, equipment, finish, branding and export packing',
    '- Minimum order: 1 unit. Standard production: about 20 days. Shipping: export crates, 40HQ loads 12–24 units depending on model',
    '- Warranty: 1 year with spare parts. Certification documents are confirmed per project and destination market',
    '- Design patents: 5 design patents granted by CNIPA to Linyi Hongyi Metal Products Co., Ltd. (inventor: Zhao Kankang): Outdoor kitchen (ZL 2025 3 0624697.9 / CN 309938993 S, granted 21 April 2026), Beer bar (CN 309774581 S), Game console kiosk (CN 309894594 S), Kiosk - Retro Telephone (CN 309894595 S), Camera kiosk (CN 309958653 S)',
    '- Contact: WhatsApp +86 178 5399 3611, email zeruioutdoor@gmail.com',
    '',
  ];
  for (const [name, re] of groups) {
    lines.push(`## ${name}`, '');
    for (const entry of searchIndex.en.filter((e) => re.test(e.url))) {
      lines.push(`- [${entry.title}](${ORIGIN}${entry.url}): ${entry.description}`);
    }
    lines.push('');
  }
  lines.push('## Chinese / 中文页面', '');
  for (const entry of searchIndex.zh) {
    lines.push(
      `- [${entry.title}](${ORIGIN}${entry.url})${entry.description ? `: ${entry.description}` : ''}`
    );
  }
  lines.push('');
  fs.writeFileSync(path.join(DIST, 'llms.txt'), lines.join('\n'));

  // llms-full.txt：站点摘要 + 全部动态的 Markdown 全文，方便 AI 搜索直接引用
  const parts = [lines.join('\n')];
  for (const dir of [path.join(DIST, 'news'), path.join(DIST, 'zh', 'news')]) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).filter((file) => file.endsWith('.md')).sort()) {
      parts.push(fs.readFileSync(path.join(dir, name), 'utf8').trim());
    }
  }
  fs.writeFileSync(path.join(DIST, 'llms-full.txt'), parts.join('\n\n---\n\n') + '\n');
}

const sitemapLatest =
  sitemapRoutes
    .map((route) => lastmodFor(route))
    .filter(Boolean)
    .sort()
    .pop() || BUILD_TIME;
fs.writeFileSync(path.join(DIST, 'sitemap-0.xml'), buildSitemap(sitemapRoutes, images));
fs.writeFileSync(path.join(DIST, 'sitemap-index.xml'), buildIndex(sitemapLatest));
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), buildIndex(sitemapLatest));
fs.writeFileSync(path.join(DIST, 'sitemap-zh.xml'), buildZhSitemap(sitemapRoutes));

console.log(`routes: ${routes.length} (redirects skipped in sitemap: ${redirectRoutes.size})`);
console.log(`og images: ${[...ogImages.values()].filter((og) => og.url.startsWith('/og/')).length} cropped, ${[...ogImages.values()].filter((og) => !og.url.startsWith('/og/')).length} fell back to default`);
console.log(`en pages: ${routes.length} (with CJK leftovers: ${enWithCjk})`);
console.log(`zh pages: ${routes.length}`);
console.log(
  `sitemap urls: ${sitemapRoutes.length * 2}  images: ${[...images.values()].filter((v) => v && v !== DEFAULT_OG).length}`
);
for (const route of routes) console.log(`  ${enPath(route)}  |  ${zhPath(route)}`);

// 部署时把双语 URL 推送给 IndexNow（Bing 等），本地构建不推送
if (process.env.GITHUB_ACTIONS === 'true') {
  const key = '90722fe68dce49b5b2b350b66941b31b';
  const urlList = sitemapRoutes.flatMap((route) => [abs(enPath(route)), abs(zhPath(route))]);
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'zeruioutdoor.com',
        key,
        keyLocation: `${ORIGIN}/${key}.txt`,
        urlList,
      }),
    });
    console.log(`indexnow: ${res.status} (${urlList.length} urls)`);
  } catch (error) {
    console.log(`indexnow skipped: ${error.message}`);
  }
}

// 百度搜索资源平台「普通收录」主动推送：每次静态构建自动提交中文页面。
// 账号每日配额为 10 条，按 UTC 日期轮换批次，数天内覆盖全部中文页面；可用环境变量覆盖。
const BAIDU_PUSH_TOKEN = process.env.BAIDU_PUSH_TOKEN || 'Gl84nJNGVQSb6nCK';
const BAIDU_PUSH_SITE = process.env.BAIDU_PUSH_SITE || 'http://zeruioutdoor.com';
const BAIDU_DAILY_LIMIT = Math.max(1, Number(process.env.BAIDU_PUSH_LIMIT) || 10);
const BAIDU_PRIORITY = [
  '/',
  '/solutions/',
  '/guides/price/',
  '/guides/material/',
  '/solutions/homestay/',
  '/solutions/camping/',
  '/solutions/villa/',
  '/solutions/commercial/',
  '/faq/',
  '/products/',
  '/products/configurator/',
  '/products/catalogue/',
  '/guides/',
  '/resources/installation/',
];

if (process.env.SKIP_BAIDU_PUSH !== '1' && BAIDU_PUSH_TOKEN) {
  const rank = (route) => {
    const index = BAIDU_PRIORITY.indexOf(route);
    return index === -1 ? BAIDU_PRIORITY.length : index;
  };
  const allZh = [...sitemapRoutes].sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b, 'en')
  );
  const limit = Math.min(BAIDU_DAILY_LIMIT, allZh.length);
  const day = Math.floor(Date.now() / 86400000);
  const batch = Array.from({ length: limit }, (_, i) => allZh[(day * limit + i) % allZh.length]);
  const urlList = batch.map((route) => abs(zhPath(route)));
  try {
    const res = await fetch(
      `https://data.zz.baidu.com/urls?site=${encodeURIComponent(BAIDU_PUSH_SITE)}&token=${encodeURIComponent(BAIDU_PUSH_TOKEN)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: urlList.join('\n'),
      }
    );
    const body = (await res.text()).replace(/\s+/g, ' ').slice(0, 200);
    console.log(`baidu push: ${res.status} (${urlList.length} urls) ${body}`);
  } catch (error) {
    // 本地/代理环境 Node fetch 可能不通，退回系统 curl（CI 直连时一般走不到这里）
    try {
      const apiUrl = `https://data.zz.baidu.com/urls?site=${encodeURIComponent(BAIDU_PUSH_SITE)}&token=${encodeURIComponent(BAIDU_PUSH_TOKEN)}`;
      const body = execFileSync(
        process.platform === 'win32' ? 'curl.exe' : 'curl',
        ['-sS', '-m', '40', '-H', 'Content-Type:text/plain', '--data-binary', '@-', apiUrl],
        { input: urlList.join('\n'), encoding: 'utf8' }
      );
      console.log(`baidu push (curl): ${body.replace(/\s+/g, ' ').slice(0, 200)}`);
    } catch (curlError) {
      console.log(`baidu push skipped: ${error.message}; curl: ${curlError.message}`);
    }
  }
}
