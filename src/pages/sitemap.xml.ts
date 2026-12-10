import type { APIRoute } from 'astro';

const site = 'https://quickresumemaker.online';
const routes = [
  ['/', '1.0'],
  ['/builder/', '0.9'],
  ['/ats-checker/', '0.9'],
  ['/import/', '0.8'],
  ['/workspace/', '0.8'],
  ['/career-tools/', '0.8'],
  ['/about/', '0.6'],
  ['/privacy/', '0.4'],
  ['/terms/', '0.4'],
  ['/contact/', '0.4']
] as const;

export const GET: APIRoute = () => {
  const urls = routes.map(([path, priority]) =>
    `  <url><loc>${site}${path}</loc><changefreq>weekly</changefreq><priority>${priority}</priority></url>`
  ).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
  });
};
