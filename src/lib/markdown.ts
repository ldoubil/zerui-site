import type { NewsPost } from '../data/news';

const ORIGIN = 'https://zeruioutdoor.com';

const escapeMd = (value: string) => value.replace(/([\\`*_{}[\]()#+\-.!|>])/g, '\\$1');
const abs = (src: string) => (/^https?:\/\//.test(src) ? src : `${ORIGIN}${src}`);

/** 把一篇动态输出成干净的 Markdown，供 AI 爬虫与阅读器抓取 */
export function newsMarkdown(post: NewsPost, lang: 'en' | 'zh'): string {
  const isZh = lang === 'zh';
  const prefix = isZh ? '/zh' : '';
  const url = `${ORIGIN}${prefix}/news/${post.slug}/`;
  const title = isZh ? post.titleZh : post.titleEn;
  const summary = isZh ? post.summaryZh : post.summaryEn;
  const tag = isZh ? post.tagZh : post.tagEn;
  const body = isZh ? post.bodyZh : post.bodyEn;

  const lines: string[] = [
    '---',
    `title: "${title.replace(/"/g, '\\"')}"`,
    `description: "${summary.replace(/"/g, '\\"')}"`,
    `date: ${post.date}`,
    `lang: ${isZh ? 'zh-CN' : 'en'}`,
    `url: ${url}`,
    `section: ${tag}`,
    `image: ${post.image ? abs(post.image) : ''}`,
    'publisher: ZERUI Outdoor Kitchens (https://zeruioutdoor.com)',
    '---',
    '',
    `# ${title}`,
    '',
    `> ${summary}`,
    '',
  ];

  for (const paragraph of body) {
    lines.push(paragraph, '');
  }

  if (post.image) {
    const alt = isZh ? post.imageAltZh : post.imageAltEn;
    lines.push(`![${alt || title}](${abs(post.image)})`, '');
  }

  if (post.gallery && post.gallery.length) {
    lines.push(isZh ? '## 图集' : '## Gallery', '');
    for (const item of post.gallery) {
      lines.push(`![${isZh ? item.altZh : item.altEn}](${abs(item.src)})`, '');
    }
  }

  if (post.related && post.related.length) {
    lines.push(isZh ? '## 相关页面' : '## Related pages', '');
    for (const link of post.related) {
      const href = abs(link.href);
      lines.push(`- [${isZh ? link.zh : link.en}](${href})`);
    }
    lines.push('');
  }

  lines.push('---', '', isZh ? `原文：${url}` : `Source: ${url}`, '');
  return lines.join('\n');
}
