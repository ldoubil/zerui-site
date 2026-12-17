/**
 * 结构化数据校验（本地构建后运行）：node scripts/validate-schema.mjs [--online]
 *
 * 遍历 dist 下的 HTML，逐个解析 JSON-LD，检查：
 *  1. 只有一个 <script type="application/ld+json">，JSON 合法，@graph 内每个节点都有 @type
 *  2. 每页的主类型符合「页面类型 → schema 类型」映射，且只标一个主类型
 *  3. 所有 URL 为绝对地址；站内 URL 对应的 dist 文件存在（等价于可达）
 *  4. Product 的 price 必须能在页面可见文字中找到（页面没写价格就不许有 offers）
 *  5. FAQPage 的问题与答案必须与页面可见文字完全一致
 *  6. BreadcrumbList 的 position 连续、名称齐全、最后一级可无 item
 *  7. Organization 必填字段、Article 的日期时区、图片绝对地址
 *  8. title / meta description 唯一、长度达标，og:image 存在且默认图为 1200×630
 *  9. sitemap 收录全部页面
 *
 * --online 会额外对站外 sameAs 链接做 HEAD 请求（无网络时自动跳过并说明）。
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const ORIGIN = 'https://zeruioutdoor.com';
const ONLINE = process.argv.includes('--online');

const PRIMARY_CONTENT = ['Product', 'Article', 'NewsArticle', 'CollectionPage', 'WebPage', 'AboutPage'];
// 允许同页出现多个的辅助类型（如关于页的三段工厂视频）
const AUXILIARY_TYPES = ['VideoObject'];

/** 页面类型 → 期望的节点类型（校验同时充当全站标注映射表） */
const PAGE_TYPES = [
  { test: /^\/$/, expect: ['FAQPage'] },
  { test: /^\/product\/[^/]+\/$/, expect: ['Product'] },
  { test: /^\/products\/$/, expect: ['CollectionPage'] },
  { test: /^\/products\/(islands|modular|grills|cabinets)\/$/, expect: ['CollectionPage'] },
  { test: /^\/products\/catalogue\/$/, expect: ['CollectionPage'] },
  { test: /^\/products\/configurator\/$/, expect: [] },
  { test: /^\/products\/(configuration|compare|loading)\/$/, expect: ['WebPage'] },
  { test: /^\/news\/$/, expect: ['CollectionPage'] },
  { test: /^\/news\/[^/]+\/$/, expect: ['Article'] },
  { test: /^\/faq\/$/, expect: ['FAQPage'] },
  { test: /^\/guides\/$/, expect: ['WebPage', 'FAQPage'] },
  { test: /^\/guides\/price\/$/, expect: ['WebPage', 'FAQPage'] },
  { test: /^\/guides\/material\/$/, expect: ['WebPage', 'FAQPage'] },
  { test: /^\/solutions\/$/, expect: ['CollectionPage', 'FAQPage'] },
  { test: /^\/solutions\/(homestay|camping|villa|commercial)\/$/, expect: ['WebPage', 'FAQPage'] },
  { test: /^\/custom\/oem\/$/, expect: ['WebPage', 'FAQPage'] },
  { test: /^\/about\/$/, expect: ['AboutPage'] },
  { test: /^\/search\/$/, expect: ['SearchResultsPage'] },
  { test: /^\/resources\/installation\/$/, expect: ['WebPage', 'HowTo'] },
  { test: /^\/(custom|case-studies|resources\/compliance|resources\/shipping|privacy)\/$/, expect: ['WebPage'] },
  { test: /^\/resources\/$/, expect: ['CollectionPage'] },
];

const TITLE_MAX = 120;
// 英文 description 按 120–160 字符控制；中文按字数控制（1 个汉字约占 2 个字符宽，
// 40–110 汉字 ≈ 80–220 字符宽），不为了凑字符数往中文里堆关键词。
const DESC_RANGE = { en: [120, 160], zh: [40, 110] };

const failures = [];
const passes = [];
const notes = [];

function fail(page, message) {
  failures.push({ page, message });
}

function decodeEntities(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function visibleText(html) {
  const body = html.split(/<body[^>]*>/i)[1] ?? html;
  const stripped = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(stripped).replace(/\s+/g, ' ').trim();
}

function localFile(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.origin !== ORIGIN) return null;
  let pathname = decodeURIComponent(parsed.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  else if (!path.extname(pathname)) pathname += '/index.html';
  return path.join(DIST, pathname);
}

function isAbsolute(url) {
  return typeof url === 'string' && /^https?:\/\/[^/\s]+/.test(url);
}

function pngSize(file) {
  try {
    const buffer = fs.readFileSync(file);
    if (buffer.readUInt32BE(12) !== 0x49484452) return null; // 'IHDR'
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  } catch {
    return null;
  }
}

/** 读 JPEG 的 SOF 段拿尺寸（og 裁切图都是 jpg） */
function jpegSize(file) {
  try {
    const buffer = fs.readFileSync(file);
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
    let offset = 2;
    while (offset < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      }
      offset += 2 + buffer.readUInt16BE(offset + 2);
    }
    return null;
  } catch {
    return null;
  }
}

// ---- 收集页面 ----
function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else if (name === 'index.html' || name === '404.html') out.push(full);
  }
  return out;
}

const pages = walk(DIST)
  .map((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const route = '/' + path.relative(DIST, file).split(path.sep).join('/').replace(/index\.html$/, '').replace(/404\.html$/, '404/');
    return { file, route: route.replace(/\/+/g, '/'), html };
  })
  .filter((page) => !page.route.startsWith('/_astro'))
  .sort((a, b) => a.route.localeCompare(b.route));

// 占位内容页：明确 noindex 且不进 sitemap（与 build-i18n.mjs 的 THIN_ROUTES 保持一致）
const THIN_NOINDEX = new Set(['/case-studies/']);

const titles = new Map();
const descs = new Map();
const checkedUrls = new Set();
const externalUrls = new Set();

for (const page of pages) {
  const label = page.route;
  if (label === '/404/') {
    notes.push('/404/ 不参与上线校验（noindex，且不进 sitemap）');
    continue;
  }
  if (/http-equiv="refresh"/i.test(page.html)) {
    notes.push(`${label} 为跳转页，跳过`);
    continue;
  }

  const isZh = label.startsWith('/zh/') || label === '/zh/';
  const base = isZh ? label.slice(3) || '/' : label;
  const lang = isZh ? 'zh' : 'en';

  // ---- 1. JSON-LD 块 ----
  const blocks = [...page.html.matchAll(/<script([^>]*)type="application\/ld\+json"([^>]*)>([\s\S]*?)<\/script>/g)];
  if (blocks.length !== 1) {
    fail(label, `JSON-LD 脚本数量为 ${blocks.length}，应为 1`);
    if (!blocks.length) continue;
  }
  if (blocks.some((block) => /data-lang=/.test(block[1] + block[2]))) {
    fail(label, '存在未清理的 data-lang 属性（构建脚本未按语言裁剪）');
  }

  let data;
  try {
    data = JSON.parse(decodeEntities(blocks[0][3]));
  } catch (error) {
    fail(label, `JSON 解析失败：${error.message}`);
    continue;
  }
  if (data['@context'] !== 'https://schema.org') fail(label, '@context 不是 https://schema.org');
  if (!Array.isArray(data['@graph'])) {
    fail(label, '缺少 @graph 数组');
    continue;
  }
  const graph = data['@graph'];
  if (graph.some((node) => !node || typeof node !== 'object' || !node['@type'])) {
    fail(label, '@graph 中存在没有 @type 的节点');
  }

  const types = graph.map((node) => node['@type']);
  const dupes = types.filter((type, index) => !AUXILIARY_TYPES.includes(type) && types.indexOf(type) !== index);
  if (dupes.length) fail(label, `同一类型出现多次：${[...new Set(dupes)].join(', ')}`);

  // ---- 2. 主类型 ----
  const expected = PAGE_TYPES.find((entry) => entry.test.test(base))?.expect;
  if (!expected) fail(label, `未在「页面类型 → schema」映射里找到该路由`);
  else {
    for (const type of expected) {
      if (!types.includes(type)) fail(label, `缺少期望的类型 ${type}`);
    }
    for (const type of types) {
      if (['Organization', 'WebSite', 'BreadcrumbList', ...AUXILIARY_TYPES, ...expected].includes(type)) continue;
      fail(label, `出现了未在映射中声明的类型 ${type}`);
    }
  }
  const contentTypes = types.filter((type) => PRIMARY_CONTENT.includes(type));
  if (contentTypes.length > 1) fail(label, `标了多个主类型：${contentTypes.join(' + ')}`);
  if (types.includes('Product') && types.includes('Article')) fail(label, 'Product 与 Article 同时出现');

  // ---- Organization / WebSite ----
  const org = graph.find((node) => node['@type'] === 'Organization');
  if (!org) fail(label, '缺少全站 Organization');
  else {
    if (org.name !== 'ZERUI Outdoor Kitchens') fail(label, `Organization.name 应为 ZERUI Outdoor Kitchens，实际 ${org.name}`);
    if (org.url !== `${ORIGIN}/`) fail(label, 'Organization.url 不是站点根地址');
    if (!isAbsolute(org.logo?.url)) fail(label, 'Organization.logo 不是绝对地址');
    else {
      const logoFile = localFile(org.logo.url);
      const size = logoFile && pngSize(logoFile);
      if (!size) fail(label, 'Organization.logo 文件不存在或不是 PNG');
      else if (size.width < 112 || size.height < 112) fail(label, `Organization.logo 尺寸过小 ${size.width}×${size.height}`);
      else if (Math.abs(size.width / size.height - 1) > 0.1) fail(label, `Organization.logo 非方形 ${size.width}×${size.height}`);
    }
    if (org.email !== 'zeruioutdoor@gmail.com') fail(label, 'Organization.email 不符');
    if (org.telephone !== '+86-178-5399-3611') fail(label, 'Organization.telephone 不符');
    if (org.address?.addressLocality !== 'Linyi' || org.address?.addressRegion !== 'Shandong' || org.address?.addressCountry !== 'CN') {
      fail(label, 'Organization.address 不符');
    }
    for (const required of ['https://www.instagram.com/zeruioutdoor/', 'https://www.threads.net/@zeruioutdoor']) {
      if (!(org.sameAs || []).includes(required)) fail(label, `Organization.sameAs 缺少 ${required}`);
    }
  }
  if (!graph.some((node) => node['@type'] === 'WebSite')) fail(label, '缺少全站 WebSite');

  // ---- Breadcrumb ----
  const crumbs = graph.find((node) => node['@type'] === 'BreadcrumbList');
  if (!crumbs && base !== '/') fail(label, '缺少 BreadcrumbList');
  if (crumbs) {
    const items = crumbs.itemListElement || [];
    if (items.length < 2) fail(label, 'BreadcrumbList 少于两级');
    items.forEach((item, index) => {
      if (item.position !== index + 1) fail(label, `BreadcrumbList 第 ${index + 1} 级 position 不连续`);
      if (!item.name) fail(label, `BreadcrumbList 第 ${index + 1} 级缺少 name`);
      const isLast = index === items.length - 1;
      if (!isLast && !isAbsolute(item.item)) fail(label, `BreadcrumbList 第 ${index + 1} 级 item 不是绝对地址`);
      if (isLast && item.item && !isAbsolute(item.item)) fail(label, 'BreadcrumbList 最后一级 item 不是绝对地址');
    });
  }

  // ---- 7. Article ----
  for (const node of graph.filter((item) => item['@type'] === 'Article')) {
    if (!node.headline) fail(label, 'Article 缺少 headline');
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)$/.test(node.datePublished || '')) {
      fail(label, `Article.datePublished 未带时区：${node.datePublished}`);
    }
    if (!node.author) fail(label, 'Article 缺少 author');
    if (!node.publisher) fail(label, 'Article 缺少 publisher');
    if (!Array.isArray(node.image) || !node.image.length) fail(label, 'Article 缺少 image');
  }

  // ---- 4. Product / 价格 ----
  const text = visibleText(page.html);
  const products = [];
  const collectProducts = (value) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) return value.forEach(collectProducts);
    if (value['@type'] === 'Product') products.push(value);
    for (const key of ['item', 'itemListElement', 'mainEntity', 'hasPart']) {
      if (value[key]) collectProducts(value[key]);
    }
  };
  graph.forEach(collectProducts);

  const prices = [];
  for (const product of products) {
    const offerPrice = product.offers?.price ?? product.offers?.lowPrice;
    if (offerPrice == null) continue;
    prices.push(offerPrice);
    const formatted = Number(offerPrice).toLocaleString('en-US');
    if (!text.includes(formatted)) {
      fail(label, `Product「${product.name}」标了价格 ${offerPrice}，页面可见文字里找不到 ${formatted}`);
    }
    if (!product.offers.priceCurrency) fail(label, `Product「${product.name}」offers 缺少 priceCurrency`);
    if (!product.offers.availability) fail(label, `Product「${product.name}」offers 缺少 availability`);
    for (const image of product.image || []) {
      if (!isAbsolute(image)) fail(label, `Product「${product.name}」image 不是绝对地址`);
    }
  }
  if (base.startsWith('/product/') && !prices.length) {
    fail(label, '产品详情页已展示参考起价，Product 必须带 offers.price');
  }
  if (prices.length === 0 && /(?:USD|\$)\s?\d[\d,]*/.test(text)) {
    notes.push(`${label} 页面出现价格但未标 Product.offers（如为动态/系列起价可忽略）`);
  }

  // ---- 4b. VideoObject ----
  for (const video of graph.filter((node) => node['@type'] === 'VideoObject')) {
    for (const key of ['name', 'thumbnailUrl', 'uploadDate', 'contentUrl']) {
      if (!video[key]) fail(label, `VideoObject 缺少 ${key}`);
    }
    if (video.contentUrl) {
      if (!isAbsolute(video.contentUrl)) fail(label, 'VideoObject.contentUrl 不是绝对地址');
      const vf = localFile(video.contentUrl);
      if (!vf || !fs.existsSync(vf)) fail(label, `VideoObject 视频文件不存在：${video.contentUrl}`);
    }
    if (video.thumbnailUrl) {
      if (!isAbsolute(video.thumbnailUrl)) fail(label, 'VideoObject.thumbnailUrl 不是绝对地址');
      const tf = localFile(video.thumbnailUrl);
      if (!tf || !fs.existsSync(tf)) fail(label, `VideoObject 缩略图不存在：${video.thumbnailUrl}`);
    }
    if (video.duration && !/^PT(\d+M)?\d+S$/.test(video.duration)) {
      fail(label, `VideoObject.duration 格式不对：${video.duration}`);
    }
    if (!/<video[\s>]/i.test(page.html)) fail(label, 'VideoObject 在页面上找不到 <video> 元素');
  }

  // ---- 5. FAQ ----
  for (const faq of graph.filter((node) => node['@type'] === 'FAQPage')) {
    const questions = faq.mainEntity || [];
    if (!questions.length) fail(label, 'FAQPage 没有 mainEntity');
    for (const question of questions) {
      const answer = question.acceptedAnswer?.text;
      if (!question.name || !answer) {
        fail(label, 'FAQPage 存在缺 name 或 acceptedAnswer 的条目');
        continue;
      }
      if (!text.includes(question.name)) fail(label, `FAQ 问题在页面上找不到：${question.name.slice(0, 24)}…`);
      if (!text.includes(answer)) fail(label, `FAQ 答案与页面文字不一致：${answer.slice(0, 24)}…`);
    }
  }

  // ---- 3. URL 可达 ----
  const urls = [];
  const collectUrls = (value, key) => {
    if (typeof value === 'string') {
      if (['url', 'item', '@id', 'mainEntityOfPage', 'sameAs', 'image', 'logo'].includes(key) || /^https?:\/\//.test(value)) {
        urls.push({ key, value });
      }
      return;
    }
    if (Array.isArray(value)) return value.forEach((item) => collectUrls(item, key));
    if (value && typeof value === 'object') {
      for (const [childKey, child] of Object.entries(value)) collectUrls(child, childKey);
    }
  };
  collectUrls(graph, 'root');

  for (const { key, value } of urls) {
    if (key === '@id' && (!value.startsWith('http') || value.includes('#'))) continue;
    if (!isAbsolute(value)) {
      fail(label, `字段 ${key} 的 URL 不是绝对地址：${value}`);
      continue;
    }
    const local = localFile(value);
    if (local) {
      if (!checkedUrls.has(value)) {
        checkedUrls.add(value);
        if (!fs.existsSync(local)) fail(label, `站内 URL 无对应输出文件：${value}`);
      }
    } else if (key === 'sameAs') {
      externalUrls.add(value);
    }
  }

  // ---- 8. head 基础项 ----
  const title = decodeEntities((page.html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
  const desc = decodeEntities((page.html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').trim();
  if (!title) fail(label, '缺少 title');
  else if (title.length > TITLE_MAX) fail(label, `title 过长（${title.length} 字符）`);
  if (titles.has(title)) fail(label, `title 与 ${titles.get(title)} 重复`);
  else titles.set(title, label);

  if (!desc) fail(label, '缺少 meta description');
  else {
    const [min, max] = DESC_RANGE[lang];
    if (desc.length < min || desc.length > max) {
      fail(label, `meta description 长度 ${desc.length}，超出 ${lang} 的 ${min}–${max} 区间`);
    }
    if (descs.has(desc)) fail(label, `meta description 与 ${descs.get(desc)} 重复`);
    else descs.set(desc, label);
  }

  // ---- og / twitter 分享图（爬虫侧）----
  const ogImage = (page.html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
  const twImage = (page.html.match(/<meta name="twitter:image" content="([^"]*)"/) || [])[1];
  const ogWidth = (page.html.match(/<meta property="og:image:width" content="(\d+)"/) || [])[1];
  const ogHeight = (page.html.match(/<meta property="og:image:height" content="(\d+)"/) || [])[1];
  const ogType = (page.html.match(/<meta property="og:image:type" content="([^"]*)"/) || [])[1];

  if (!ogImage) fail(label, '缺少 og:image（不允许空值）');
  if (!twImage) fail(label, '缺少 twitter:image');

  for (const [name, url] of [
    ['og:image', ogImage],
    ['twitter:image', twImage],
  ]) {
    if (!url) continue;
    if (!/^https:\/\//.test(url)) fail(label, `${name} 必须是绝对 https 地址：${url}`);
    else if (!url.startsWith(`${ORIGIN}/`)) fail(label, `${name} 不是本站地址：${url}`);
    else {
      const parsed = new URL(url);
      if (parsed.search) fail(label, `${name} 带查询串，静态托管会多一次解析：${url}`);
      const ext = path.extname(parsed.pathname).toLowerCase();
      if (!['.jpg', '.jpeg', '.png'].includes(ext)) fail(label, `${name} 扩展名不是 jpg/png：${url}`);
      const file = path.join(DIST, decodeURIComponent(parsed.pathname));
      // 精确匹配文件名（静态托管区分大小写，大小写不符会 404 或被重定向）
      if (!fs.existsSync(file) || !fs.readdirSync(path.dirname(file)).includes(path.basename(file))) {
        fail(label, `${name} 对应文件不存在（大小写敏感）：${parsed.pathname}`);
        continue;
      }
      const buffer = fs.readFileSync(file);
      const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
      const isPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      if (ext === '.png' && !isPng) fail(label, `${name} 扩展名 png 但文件不是 PNG：${parsed.pathname}`);
      if ((ext === '.jpg' || ext === '.jpeg') && !isJpeg) {
        fail(label, `${name} 扩展名 jpg 但文件不是 JPEG：${parsed.pathname}`);
      }
      const size = isPng ? pngSize(file) : jpegSize(file);
      if (!size) fail(label, `${name} 无法读取尺寸：${url}`);
      else {
        if (size.width !== 1200 || size.height !== 630) {
          fail(label, `${name} 实际 ${size.width}×${size.height}，不是 1200×630`);
        }
        if (ogWidth !== String(size.width) || ogHeight !== String(size.height)) {
          fail(label, `og:image:width/height（${ogWidth}×${ogHeight}）与真实尺寸 ${size.width}×${size.height} 不一致`);
        }
      }
      const expectedType = isPng ? 'image/png' : 'image/jpeg';
      if (ogType !== expectedType) fail(label, `og:image:type 应为 ${expectedType}，实际 ${ogType}`);
    }
  }

  // 页面本身要可索引，且不能被 robots 元标记挡住分享图抓取
  const robots = (page.html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  if (!robots.includes('index')) fail(label, `robots 元标记未允许索引：${robots || '缺失'}`);
  if (/noindex/i.test(robots) && !THIN_NOINDEX.has(base)) fail(label, 'robots 元标记含 noindex');
  if (/noimageindex/i.test(robots)) fail(label, 'robots 元标记含 noimageindex，会挡住图片抓取');
  if (!/<meta property="og:title" content="[^"]+"/.test(page.html)) fail(label, '缺少 og:title');
  if (!/<meta property="og:description" content="[^"]+"/.test(page.html)) fail(label, '缺少 og:description');

  const canonical = (page.html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const expectedUrl = `${ORIGIN}${isZh ? '/zh' : ''}${base}`;
  if (!canonical) fail(label, '缺少 canonical');
  else if (decodeEntities(canonical) !== expectedUrl) fail(label, `canonical 与语言不一致：${canonical} ≠ ${expectedUrl}`);

  if (!failures.some((entry) => entry.page === label)) passes.push(label);
}

// ---- 全站基础项 ----
for (const file of ['favicon.ico', 'favicon.svg', 'favicon-16.png', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest']) {
  if (!fs.existsSync(path.join(DIST, file))) fail('全站', `缺少 ${file}`);
}

const sitemapFile = path.join(DIST, 'sitemap-0.xml');
if (!fs.existsSync(sitemapFile)) fail('全站', '缺少 sitemap-0.xml');
else {
  const locs = [...fs.readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const missing = [...titles.keys()].length ? [] : [];
  const pageUrls = new Set();
  for (const page of pages) {
    if (page.route === '/404/' || /http-equiv="refresh"/i.test(page.html)) continue;
    const base = page.route.replace(/^\/zh(?=\/)/, '');
    if (THIN_NOINDEX.has(base)) continue;
    pageUrls.add(`${ORIGIN}${page.route}`);
  }
  const notInSitemap = [...pageUrls].filter((url) => !locs.includes(url));
  if (notInSitemap.length) fail('全站', `sitemap 未收录 ${notInSitemap.length} 个页面：${notInSitemap.slice(0, 5).join(', ')}`);
  notes.push(`sitemap 收录 ${locs.length} 个 URL，站内可索引页面 ${pageUrls.size} 个`);
  void missing;
}

// ---- robots.txt：不能挡住分享图与站点资源 ----
const robotsFile = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsFile)) fail('全站', '缺少 robots.txt');
else {
  const text = fs.readFileSync(robotsFile, 'utf8');
  if (/^Disallow:\s*\/\s*$/m.test(text)) fail('全站', 'robots.txt 禁止抓取全站');
  for (const blocked of ['/og/', '/_astro/', '/images/', '/sitemap']) {
    if (new RegExp(`^Disallow:\\s*\\*?${blocked.replace(/\//g, '\\/')}`, 'm').test(text)) {
      fail('全站', `robots.txt 挡住了 ${blocked}`);
    }
  }
  if (!/^Sitemap:\s*https:\/\//m.test(text)) fail('全站', 'robots.txt 未声明 https 的 Sitemap');
  notes.push('robots.txt 允许抓取（Allow: /）并声明 Sitemap，未拦截 /og//_astro/ 等分享图路径');
}

// ---- 裁切后的分享图：尺寸与非空白 ----
const ogDir = path.join(DIST, 'og');
if (fs.existsSync(ogDir)) {
  for (const name of fs.readdirSync(ogDir).filter((file) => file.endsWith('.jpg'))) {
    const file = path.join(ogDir, name);
    const size = jpegSize(file);
    if (!size || size.width !== 1200 || size.height !== 630) {
      fail('分享图', `og/${name} 尺寸为 ${size ? `${size.width}×${size.height}` : '未知'}，应为 1200×630`);
      continue;
    }
    const stats = await sharp(file).stats();
    const stdev = Math.max(...stats.channels.map((channel) => channel.stdev));
    if (stdev < 12) fail('分享图', `og/${name} 接近纯色（stdev ${stdev.toFixed(1)}），疑似空白裁切`);
  }
  notes.push(`og/ 目录 ${fs.readdirSync(ogDir).length} 张分享图，尺寸与画面方差已校验`);
}

// ---- 站外链接可达性（可选）----
if (ONLINE && externalUrls.size) {
  const results = await Promise.all(
    [...externalUrls].map(async (url) => {
      try {
        const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(8000) });
        return { url, status: res.status };
      } catch (error) {
        return { url, status: error.name };
      }
    })
  );
  for (const result of results) {
    if (typeof result.status !== 'number') {
      notes.push(`站外链接未能验证（本机网络受限：${result.status}）：${result.url}`);
    } else if (result.status === 404 || result.status === 410) {
      fail('站外链接', `${result.url} 返回 ${result.status}`);
    } else if (result.status >= 400) {
      // 401/403/429/451 多为反爬或地区限制，不能据此判断账号不存在
      notes.push(`站外链接返回 ${result.status}，无法判定（反爬或地区限制）：${result.url}`);
    }
  }
} else if (externalUrls.size) {
  notes.push(`站外 sameAs 链接 ${externalUrls.size} 个未做联网检查（加 --online 可检查）`);
}

// ---- 输出 ----
const total = passes.length + new Set(failures.map((entry) => entry.page)).size;
console.log(`\n校验页面：${total}  通过：${passes.length}  失败：${new Set(failures.map((e) => e.page)).size}`);
if (failures.length) {
  console.log('\n失败明细：');
  const grouped = new Map();
  for (const entry of failures) {
    if (!grouped.has(entry.page)) grouped.set(entry.page, []);
    grouped.get(entry.page).push(entry.message);
  }
  for (const [page, messages] of grouped) {
    console.log(`  ✗ ${page}`);
    for (const message of messages) console.log(`      - ${message}`);
  }
}
if (notes.length) {
  console.log('\n说明：');
  for (const note of notes) console.log(`  · ${note}`);
}
console.log(`\n结论：${failures.length ? 'FAIL' : 'PASS'}`);
process.exit(failures.length ? 1 : 0);
