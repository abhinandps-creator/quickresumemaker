import type { APIRoute } from 'astro';

export const GET: APIRoute = () => new Response(
  [
    'User-agent: *',
    'Allow: /',
    'Disallow: /404',
    'Sitemap: https://quickresumemaker.online/sitemap.xml',
    ''
  ].join('\n'),
  { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } }
);
