import type { APIRoute } from 'astro';
import { allPages, alternates } from '../lib/routes';

// Plain sitemap (loc + lastmod only). hreflang alternates are emitted in each page's <head>.
export const GET: APIRoute = ({ site }) => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = allPages().map((p) => {
    const self = alternates(p.id).find((a) => a.locale === p.locale)!;
    return `  <url>\n    <loc>${new URL(self.path, site)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
