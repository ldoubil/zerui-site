import { newsPosts } from '../data/news';

const ORIGIN = 'https://zeruioutdoor.com';

const esc = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toRfc822 = (date: string) => new Date(`${date}T00:00:00+08:00`).toUTCString();

export function buildFeed(lang: 'en' | 'zh'): string {
  const isZh = lang === 'zh';
  const prefix = isZh ? '/zh' : '';
  const posts = [...newsPosts].sort((a, b) => b.date.localeCompare(a.date));

  const items = posts.map((post) => {
    const link = `${ORIGIN}${prefix}/news/${post.slug}/`;
    const title = isZh ? post.titleZh : post.titleEn;
    const description = isZh ? post.summaryZh : post.summaryEn;
    const enclosure = post.image
      ? `\n      <enclosure url="${ORIGIN}${post.image}" type="image/jpeg" length="0" />`
      : '';
    return [
      '    <item>',
      `      <title>${esc(title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${toRfc822(post.date)}</pubDate>`,
      `      <category>${esc(isZh ? post.tagZh : post.tagEn)}</category>`,
      `      <description>${esc(description)}</description>${enclosure}`,
      '    </item>',
    ].join('\n');
  });

  const lastBuild = posts[0] ? toRfc822(posts[0].date) : new Date().toUTCString();
  const channelTitle = isZh ? 'ZERUI 泽锐 · 户外厨房动态' : 'ZERUI Outdoor Kitchens · News';
  const channelDesc = isZh
    ? '来自泽锐工厂的交付、工艺与产品动态。'
    : 'Delivery, manufacturing and product updates from the ZERUI factory.';

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(channelTitle)}</title>
    <link>${ORIGIN}${prefix}/news/</link>
    <description>${esc(channelDesc)}</description>
    <language>${isZh ? 'zh-CN' : 'en'}</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${ORIGIN}${prefix}/rss.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;
}
