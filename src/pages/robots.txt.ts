import type { APIRoute } from 'astro';
import { siteUrl } from '@/lib/env';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(siteUrl);
  const sitemapUrl = new URL('/sitemap-index.xml', base).href;

  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
