import type { APIRoute } from 'astro';
import { buildFeed } from '../../lib/rss';

export const GET: APIRoute = () =>
  new Response(buildFeed('zh'), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
