import type { APIRoute } from 'astro';

const site = 'https://quickresumemaker.online';
const routes = [
  ['/ats-resume-checker-free/', '0.7'],
  ['/fresher-software-engineer-resume-template/', '0.7'],
  ['/nursing-healthcare-resume-builder/', '0.7'],
  ['/one-page-executive-cv-maker/', '0.7'],
  ['/resume-summary-generator-offline/', '0.7'],
  ['/cover-letter-builder-no-signup/', '0.7'],
  ['/google-docs-ats-resume-format/', '0.7'],
  ['/internship-resume-for-students/', '0.7'],
  ['/career-gap-resume-template/', '0.7'],
  ['/zety-free-alternative-no-paywall/', '0.7'],
  ['/resume-for-data-analyst-entry-level/', '0.7'],
  ['/resume-for-customer-service/', '0.7'],
  ['/resume-for-accountant/', '0.7'],
  ['/resume-for-career-change/', '0.7'],
  ['/resume-for-remote-jobs/', '0.7'],
  ['/resume-for-internship-computer-science/', '0.7'],
  ['/resume-for-sales-representative/', '0.7'],
  ['/resume-for-teachers/', '0.7'],
  ['/resume-for-graphic-designer/', '0.7'],
  ['/resume-for-business-analyst/', '0.7'],
  ['/', '1.0'],
  ['/builder/', '0.9'],
  ['/ats-checker/', '0.9'],
  ['/import/', '0.8'],
  ['/workspace/', '0.8'],
  ['/career-tools/', '0.8'],
  ['/guides/', '0.8'],
  ['/guides/fresher-resume-tips/', '0.7'],
  ['/guides/ats-resume-checklist/', '0.7'],
  ['/guides/software-engineer-resume-guide/', '0.7'],
  ['/resume-for-data-analyst/', '0.7'],
  ['/resume-for-marketing-manager/', '0.7'],
  ['/resume-for-product-manager/', '0.7'],
  ['/resume-for-project-manager/', '0.7'],
  ['/resume-for-software-engineer/', '0.7'],
  ['/resume-for-ux-designer/', '0.7'],
  ['/about/', '0.6'],
  ['/privacy-policy/', '0.5'],
  ['/privacy/', '0.3'],
  ['/terms/', '0.4'],
  ['/terms-of-service/', '0.4'],
  ['/disclaimer/', '0.4'],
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
