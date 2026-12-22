import type { APIRoute } from 'astro';
import { allPages, alternates } from '../lib/routes';

// Plain sitemap (loc only; no lastmod, since a build date on every URL would not be a real change date). hreflang alternates are emitted in each page's <head>.
export const GET: APIRoute = ({ site }) => {
  const urls = allPages().map((p) => {
    const self = alternates(p.id).find((a) => a.locale === p.locale)!;
    return `  <url>\n    <loc>${new URL(self.path, site)}</loc>\n  </url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
