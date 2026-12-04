import { readFile } from 'node:fs/promises';

const HOST = 'envguard.dev';
const KEY = 'fe3e713a1d7f451989823a3b12ad1a63';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

async function main() {
  const sitemap = await readFile('public/sitemap.xml', 'utf8');
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  if (!urlList.length) throw new Error('No URLs found in public/sitemap.xml');

  const payload = { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList };
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  const text = await res.text().catch(() => '');
  console.log(`IndexNow status: ${res.status} (${urlList.length} URLs submitted)`);
  if (text) console.log(text);
  if (res.status !== 200 && res.status !== 202) {
    process.exitCode = 1;
  }
}

await main();
