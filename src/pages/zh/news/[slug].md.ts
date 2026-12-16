import type { APIRoute, GetStaticPaths } from 'astro';
import { newsPosts } from '../../../data/news';
import { newsMarkdown } from '../../../lib/markdown';

export const getStaticPaths: GetStaticPaths = () =>
  newsPosts.map((post) => ({ params: { slug: post.slug }, props: { post } }));

export const GET: APIRoute = ({ props }) =>
  new Response(newsMarkdown(props.post, 'zh'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
