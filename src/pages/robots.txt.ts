import type { APIRoute } from 'astro';

/**
 * 本站立场：明确允许所有 AI 爬虫采集（含模型训练与 AI 搜索引用）。
 * 默认的 User-agent: * / Allow: / 保留不变，再为主流 AI UA 逐个显式 Allow: /，
 * 让开放策略在文件里可读、可审，避免后续误加 Disallow。
 * 任何情况下都不应出现 Disallow。
 * UA 依各厂商 2026-12 文档核对：OpenAI（GPTBot / OAI-SearchBot / ChatGPT-User）、
 * Anthropic（ClaudeBot / Claude-SearchBot / Claude-User，anthropic-ai 为历史 token）、
 * Google-Extended、Applebot-Extended、PerplexityBot / Perplexity-User、CCBot、Bytespider、
 * Amazonbot / Amzn-SearchBot / Amzn-User、meta-externalagent / meta-webindexer /
 * meta-externalfetcher、MistralAI-User / MistralAI-Index / MistralAI-Training、
 * DuckAssistBot、YouBot、AI2Bot。
 */
const AI_AGENTS: { vendor: string; agents: string[] }[] = [
  { vendor: 'OpenAI', agents: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User'] },
  { vendor: 'Anthropic（anthropic-ai 为历史 token，一并放开）', agents: ['ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai'] },
  { vendor: 'Google（Gemini 训练/grounding 开关）', agents: ['Google-Extended'] },
  { vendor: 'Apple（Apple 基础模型训练开关）', agents: ['Applebot-Extended'] },
  { vendor: 'Perplexity', agents: ['PerplexityBot', 'Perplexity-User'] },
  { vendor: 'Common Crawl', agents: ['CCBot'] },
  { vendor: 'ByteDance', agents: ['Bytespider'] },
  { vendor: 'Amazon', agents: ['Amazonbot', 'Amzn-SearchBot', 'Amzn-User'] },
  { vendor: 'Meta', agents: ['meta-externalagent', 'meta-webindexer', 'meta-externalfetcher'] },
  { vendor: 'Mistral', agents: ['MistralAI-User', 'MistralAI-Index', 'MistralAI-Training'] },
  { vendor: 'DuckDuckGo', agents: ['DuckAssistBot'] },
  { vendor: 'You.com', agents: ['YouBot'] },
  { vendor: 'Allen Institute for AI', agents: ['AI2Bot'] },
];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://zeruioutdoor.com');
  const sitemapUrl = new URL('sitemap-index.xml', base).href;

  const aiGroups = AI_AGENTS.flatMap(({ vendor, agents }) => [
    `# ${vendor}`,
    ...agents.flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', '']),
  ]);

  const body = [
    '# robots.txt — https://zeruioutdoor.com',
    '# 本站（泽锐 ZERUI 户外厨房官网）明确允许所有爬虫采集，包括 AI 训练与 AI 搜索抓取。',
    '# This site explicitly allows all crawlers — including AI crawlers — to fetch every page.',
    '# 文件内不含任何 Disallow，后续维护请保持同样开放的策略。',
    '',
    '# 默认规则：全部爬虫允许抓取（Default: allow everything）',
    'User-agent: *',
    'Allow: /',
    '',
    '# AI 爬虫：逐个显式允许（与默认规则一致，用于表明立场并防止后续误加屏蔽）',
    '# AI crawlers: explicitly allowed on purpose. Do not add Disallow rules here.',
    ...aiGroups,
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
