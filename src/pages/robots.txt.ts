import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://zeruioutdoor.com');
  const sitemapUrl = new URL('sitemap-index.xml', base).href;

  // 显式放开国内搜索引擎与主流 AI 检索爬虫；站点摘要与文章索引见 /llms.txt
  const aiBots = [
    'Baiduspider',
    'Baiduspider-render',
    '360Spider',
    'Sogou web spider',
    'Bytespider',
    'YisouSpider',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-Web',
    'anthropic-ai',
    'PerplexityBot',
    'Perplexity-User',
    'Googlebot',
    'Google-Extended',
    'Bingbot',
    'Applebot',
    'Applebot-Extended',
    'CCBot',
    'Amazonbot',
    'meta-externalagent',
    'cohere-ai',
    'DuckAssistBot',
  ];
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    ...aiBots.map((bot) => `User-agent: ${bot}`),
    'Allow: /',
    '',
    '# AI-readable site summary: https://zeruioutdoor.com/llms.txt',
    '# Full text for AI search: https://zeruioutdoor.com/llms-full.txt',
    '# Chinese-only sitemap for Baidu: https://zeruioutdoor.com/sitemap-zh.xml',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
