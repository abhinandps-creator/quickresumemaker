import { readFile } from 'node:fs/promises';

const origin = (process.env.SITE_ORIGIN || 'https://quickresumemaker.online').replace(/\/$/, '');
const key = process.env.INDEXNOW_KEY;
if (!key) {
  console.error('INDEXNOW_KEY is not set; skipping IndexNow submission.');
  process.exit(0);
}
const keyLocation = process.env.INDEXNOW_KEY_LOCATION || `${origin}/${key}.txt`;
const sitemapUrl = `${origin}/sitemap.xml`;
const sitemap = await fetch(sitemapUrl);
if (!sitemap.ok) throw new Error(`Could not fetch sitemap: HTTP ${sitemap.status}`);
const xml = await sitemap.text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1].trim()).filter(url => url.startsWith(origin + '/'));
if (!urls.length) throw new Error('No site URLs found in sitemap.');
for (let offset = 0; offset < urls.length; offset += 10000) {
  const batch = urls.slice(offset, offset + 10000);
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).host, key, keyLocation, urlList: batch })
  });
  if (![200, 202].includes(response.status)) {
    throw new Error(`IndexNow rejected batch: HTTP ${response.status} ${await response.text()}`);
  }
  console.log(`Submitted ${batch.length} URLs to IndexNow.`);
}
