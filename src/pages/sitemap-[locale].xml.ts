import type { APIRoute, GetStaticPaths } from 'astro';
import { allPages, alternates } from '../lib/routes';

export const getStaticPaths: GetStaticPaths = () =>
  [...new Set(allPages().map((p) => p.locale))].map((locale) => ({ params: { locale } }));

export const GET: APIRoute = ({ site, params }) => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = allPages()
    .filter((p) => p.locale === params.locale)
    .map((p) => {
      const self = alternates(p.id).find((a) => a.locale === p.locale)!;
      return `  <url>\n    <loc>${new URL(self.path, site)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
    });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
