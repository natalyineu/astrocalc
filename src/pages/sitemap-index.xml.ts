import type { APIRoute } from 'astro';
import { allPages } from '../lib/routes';

export const GET: APIRoute = ({ site }) => {
  const locales = [...new Set(allPages().map((p) => p.locale))];
  const items = locales
    .map((l) => `  <sitemap><loc>${new URL(`/sitemap-${l}.xml`, site)}</loc></sitemap>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
