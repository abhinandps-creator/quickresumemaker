import type { APIRoute } from 'astro';

const site = 'https://quickresumemaker.online';
const routes = [
  '/',
  '/builder/',
  '/ats-checker/',
  '/import/',
  '/workspace/',
  '/career-tools/',
  '/resume-for-data-analyst/',
  '/resume-for-marketing-manager/',
  '/resume-for-product-manager/',
  '/resume-for-project-manager/',
  '/resume-for-software-engineer/',
  '/resume-for-ux-designer/',
  '/about/',
  '/privacy/',
  '/terms/',
  '/contact/'
] as const;

export const GET: APIRoute = () => {
  const urls = routes.map((path) => `  <url><loc>${site}${path}</loc></url>`).join('\\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n${urls}\\n</urlset>`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
  });
};
