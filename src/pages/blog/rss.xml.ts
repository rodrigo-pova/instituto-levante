import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPage, getPosts } from '@/lib/content';
import { siteUrl } from '@/lib/env';
import { settings } from '@/lib/settings';

export async function GET(context: APIContext) {
  const blogPage = await getPage('blogPage', 'pt-br');
  const posts = await getPosts('pt-br');

  return rss({
    title: `${settings.name} — ${blogPage.data.title}`,
    description: blogPage.data.intro,
    site: context.site ?? siteUrl,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.slug}/`,
    })),
    customData: '<language>pt-br</language>',
  });
}
