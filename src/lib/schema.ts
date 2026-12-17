/**
 * 结构化数据（schema.org JSON-LD）唯一生成入口。
 *
 * 站点先按中文内容构建，再由 scripts/build-i18n.mjs 分裂为英文（根路径）与
 * 中文（/zh/）两套页面。因此这里按语言分别产出节点，Layout 把两套 graph 都写进
 * head，构建脚本按 <script data-lang> 只保留当前语言的那一份。
 *
 * 约定：所有文案、价格、问答都从 src/data/* 读取，页面与这里都不手写副本；
 * 页面没展示价格就不给 offers，没有真实评价就不给 aggregateRating。
 */
import { SITE } from '../data/site';
import { enPath, zhPath } from './routes.mjs';
import { cnyToUsd } from './price';

export type Lang = 'zh' | 'en';
export type Bi = { zh: string; en: string };
export type Node = Record<string, any>;

export const ORIGIN = 'https://zeruioutdoor.com';
export const ORGANIZATION_ID = `${ORIGIN}/#organization`;
export const WEBSITE_ID = `${ORIGIN}/#website`;

/** 电话按规范写成国际可读格式；邮箱直接取 src/data/site.ts */
export const ORG_PHONE = '+86-178-5399-3611';

const pick = (value: Bi, lang: Lang) => value[lang];
const inLanguage = (lang: Lang) => (lang === 'zh' ? 'zh-CN' : 'en');

/** 站内路径 → 当前语言的绝对地址（支持 #锚点，路径里不要带查询串） */
export function abs(path: string, lang: Lang): string {
  const [pathname, hash] = path.split('#');
  const localized = lang === 'zh' ? zhPath(pathname) : enPath(pathname);
  return `${ORIGIN}${localized}${hash ? `#${hash}` : ''}`;
}

const ORG_DESCRIPTION: Bi = {
  zh: '泽锐（ZERUI Outdoor Kitchens）是位于中国山东临沂的户外厨房制造商与工厂，生产不锈钢户外厨房舱、模块化系统、烧烤炉与柜体，面向全球的定制、OEM 与 ODM 项目供货。',
  en: 'ZERUI Outdoor Kitchens is an outdoor kitchen manufacturer and factory in Linyi, Shandong, China, producing stainless steel outdoor kitchen pods, modular systems, grills and cabinets for custom, OEM and ODM projects worldwide.',
};

/** 全站统一的 Organization 节点 */
export function organization(lang: Lang): Node {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'ZERUI Outdoor Kitchens',
    alternateName: ['ZERUI', '泽锐 zerui', '泽锐户外厨房'],
    url: `${ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${ORIGIN}/icon-512.png`,
      width: 512,
      height: 512,
      caption: 'ZERUI Outdoor Kitchens',
    },
    description: pick(ORG_DESCRIPTION, lang),
    foundingDate: '2019',
    email: SITE.email,
    telephone: ORG_PHONE,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Linyi',
      addressRegion: 'Shandong',
      addressCountry: 'CN',
    },
    sameAs: [
      'https://www.instagram.com/zeruioutdoor/',
      'https://www.threads.net/@zeruioutdoor',
      'https://www.facebook.com/profile.php?id=61597095447164',
      'https://www.linkedin.com/in/zeruioutdoor/',
      'https://www.youtube.com/@zeruioutdoor',
      'https://www.reddit.com/user/zeruioutdoor/',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: ORG_PHONE,
        email: SITE.email,
        contactType: 'sales',
        availableLanguage: ['en', 'zh-CN'],
      },
    ],
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Design patents',
        value: '5 design patents granted by CNIPA',
      },
      {
        '@type': 'PropertyValue',
        name: 'Design patent: Outdoor kitchen',
        value: 'ZL 2025 3 0624697.9 (CN 309938993 S)',
      },
      {
        '@type': 'PropertyValue',
        name: 'Design patent: Beer bar',
        value: 'CN 309774581 S',
      },
      {
        '@type': 'PropertyValue',
        name: 'Design patent: Game console kiosk',
        value: 'CN 309894594 S',
      },
      {
        '@type': 'PropertyValue',
        name: 'Design patent: Kiosk (Retro Telephone)',
        value: 'CN 309894595 S',
      },
      {
        '@type': 'PropertyValue',
        name: 'Design patent: Camera kiosk',
        value: 'CN 309958653 S',
      },
    ],
  };
}

/** 全站统一的 WebSite 节点（站点级，不占页面的主类型） */
export function webSite(): Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${ORIGIN}/`,
    name: 'ZERUI Outdoor Kitchens',
    alternateName: 'ZERUI',
    inLanguage: ['en', 'zh-CN'],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** 面包屑：最后一级省略 path 即不输出 item */
export function breadcrumb(lang: Lang, trail: { name: Bi; path?: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, index) => {
      const item: Node = { '@type': 'ListItem', position: index + 1, name: pick(entry.name, lang) };
      if (entry.path) item.item = abs(entry.path, lang);
      return item;
    }),
  };
}

/** 通用页面节点：WebPage / AboutPage 等 */
export function webPage(
  lang: Lang,
  opts: { path: string; name: Bi; description?: Bi; type?: string }
): Node {
  const url = abs(opts.path, lang);
  return {
    '@type': opts.type ?? 'WebPage',
    '@id': url,
    url,
    name: pick(opts.name, lang),
    ...(opts.description ? { description: pick(opts.description, lang) } : {}),
    inLanguage: inLanguage(lang),
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** 操作步骤：HowTo（步骤必须与页面上展示的清单一致） */
export function howTo(
  lang: Lang,
  opts: {
    path: string;
    name: Bi;
    description?: Bi;
    steps: { name: Bi; text: Bi }[];
  }
): Node {
  const url = abs(opts.path, lang);
  return {
    '@type': 'HowTo',
    '@id': `${url}#howto`,
    name: pick(opts.name, lang),
    ...(opts.description ? { description: pick(opts.description, lang) } : {}),
    inLanguage: inLanguage(lang),
    step: opts.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: pick(step.name, lang),
      text: pick(step.text, lang),
    })),
  };
}

/** 列表页：CollectionPage + ItemList（条目必须是页面上真实存在的链接） */
export function collectionPage(
  lang: Lang,
  opts: {
    path: string;
    name: Bi;
    description?: Bi;
    items?: { name: Bi; path: string }[];
  }
): Node {
  const page = webPage(lang, { ...opts, type: 'CollectionPage' });
  if (!opts.items || opts.items.length === 0) return page;
  return {
    ...page,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: pick(entry.name, lang),
        url: abs(entry.path, lang),
      })),
    },
  };
}

/** FAQPage：问答文本直接取自 src/data/faq.ts，与页面渲染同源 */
export function faqPage(lang: Lang, path: string, items: { q: Bi; a: Bi }[]): Node {
  const url = abs(path, lang);
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    inLanguage: inLanguage(lang),
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: pick(item.q, lang),
      acceptedAnswer: { '@type': 'Answer', text: pick(item.a, lang) },
    })),
  };
}

/** 新闻/动态：Article */
export function article(
  lang: Lang,
  post: {
    slug: string;
    date: string;
    titleZh: string;
    titleEn: string;
    summaryZh: string;
    summaryEn: string;
    image?: string;
    gallery?: { src: string }[];
    tagZh?: string;
    tagEn?: string;
    bodyZh?: string[];
    bodyEn?: string[];
  }
): Node {
  const path = `/news/${post.slug}/`;
  const url = abs(path, lang);
  const node: Node = {
    '@type': 'Article',
    '@id': `${url}#article`,
    url,
    headline: lang === 'zh' ? post.titleZh : post.titleEn,
    description: lang === 'zh' ? post.summaryZh : post.summaryEn,
    datePublished: `${post.date}T00:00:00+08:00`,
    dateModified: `${post.date}T00:00:00+08:00`,
    inLanguage: inLanguage(lang),
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    isPartOf: { '@id': WEBSITE_ID },
    articleSection: lang === 'zh' ? post.tagZh : post.tagEn,
    keywords: [
      lang === 'zh' ? post.tagZh : post.tagEn,
      'outdoor kitchen',
      '户外厨房',
      'stainless steel kitchen pod',
    ].filter(Boolean),
  };
  const body = (lang === 'zh' ? post.bodyZh : post.bodyEn) || [];
  if (body.length) {
    node.wordCount =
      lang === 'zh'
        ? body.join('').replace(/\s+/g, '').length
        : body.join(' ').split(/\s+/).filter(Boolean).length;
  }
  const postImages = [
    post.image,
    ...(post.gallery || []).map((item) => item.src),
  ].filter(Boolean) as string[];
  if (postImages.length) {
    node.image = [...new Set(postImages)].map((src) =>
      /^https?:\/\//.test(src) ? src : `${ORIGIN}${src}`
    );
  }
  return node;
}

/**
 * 产品详情页 Product。
 * 页面展示参考起价（pods.ts 的 priceCNY，与目录页同源），因此按 Product + Offer 标注；
 * 中文页用 CNY，英文页按统一汇率折算 USD，与页面可见价格一致。
 */
export function productNode(
  lang: Lang,
  opts: {
    path: string;
    name: Bi;
    description: Bi;
    images: string[];
    sku: string;
    priceCNY: number;
    specs?: { label: Bi; value: Bi }[];
  }
): Node {
  const url = abs(opts.path, lang);
  const isZh = lang === 'zh';
  const node: Node = {
    '@type': 'Product',
    '@id': `${url}#product`,
    url,
    name: pick(opts.name, lang),
    description: pick(opts.description, lang),
    image: opts.images,
    sku: opts.sku,
    brand: { '@type': 'Brand', name: 'ZERUI' },
    manufacturer: { '@id': ORGANIZATION_ID },
    material: '304 stainless steel',
    inLanguage: inLanguage(lang),
    isPartOf: { '@id': WEBSITE_ID },
    offers: {
      '@type': 'Offer',
      url,
      price: isZh ? opts.priceCNY : cnyToUsd(opts.priceCNY),
      priceCurrency: isZh ? 'CNY' : 'USD',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
  if (opts.specs?.length) {
    node.additionalProperty = opts.specs.map((spec) => ({
      '@type': 'PropertyValue',
      name: pick(spec.label, lang),
      value: pick(spec.value, lang),
    }));
  }
  return node;
}

/** 页面内嵌视频：VideoObject（字段与页面上的 <video> 同源） */
export function videoObject(
  lang: Lang,
  opts: {
    path: string;
    id: string;
    name: Bi;
    description?: Bi;
    contentUrl: string;
    thumbnailUrl: string;
    uploadDate: string;
    duration?: string;
    width?: number;
    height?: number;
  }
): Node {
  const url = abs(opts.path, lang);
  const absolute = (src: string) => (/^https?:\/\//.test(src) ? src : `${ORIGIN}${src}`);
  return {
    '@type': 'VideoObject',
    '@id': `${url}#${opts.id}`,
    name: pick(opts.name, lang),
    ...(opts.description ? { description: pick(opts.description, lang) } : {}),
    contentUrl: absolute(opts.contentUrl),
    thumbnailUrl: absolute(opts.thumbnailUrl),
    uploadDate: opts.uploadDate,
    ...(opts.duration ? { duration: opts.duration } : {}),
    ...(opts.width ? { width: opts.width } : {}),
    ...(opts.height ? { height: opts.height } : {}),
    inLanguage: inLanguage(lang),
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** 一次性产出中英两套节点，供 Layout 的 schema 属性使用 */
export function localized(build: (lang: Lang) => Node[]): { zh: Node[]; en: Node[] } {
  return { zh: build('zh'), en: build('en') };
}
