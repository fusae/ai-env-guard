import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { messages } from '../public/assets/i18n.js';
import { LANDING_PAGES, LEGAL_PAGES, ZH_LANDING_PAGES } from './build-pages.mjs';

const html = await readFile('public/index.html', 'utf8');
assert(!html.includes('cdn.tailwindcss.com'));
assert.deepEqual(Object.keys(messages.en).sort(), Object.keys(messages.zh).sort());
for (const [, key] of html.matchAll(/data-i18n="([^"]+)"/g)) assert(key in messages.en && key in messages.zh, `Missing translation: ${key}`);
for (const [, path] of html.matchAll(/(?:src|href)="(\/assets\/[^"?]+)"/g)) await access(`public${path}`);
for (const tag of ['og:title', 'og:image', 'og:description', 'twitter:card', 'twitter:image']) assert(html.includes(`="${tag}"`), `Missing ${tag}`);
assert(html.includes('summary_large_image'));
assert(html.includes('application/ld+json'), 'Missing JSON-LD');
assert(html.includes('id="geo-knowledge-matrix"'), 'Missing static GEO knowledge matrix');
assert(html.includes('hreflang="zh-CN"'), 'Missing zh-CN hreflang on root index');
assert(html.includes('hreflang="en"'), 'Missing en hreflang on root index');

for (const file of ['public/robots.txt', 'public/ads.txt', 'public/llms.txt', 'public/llms-full.txt', 'public/sitemap.xml', 'public/assets/scorecard.js', 'public/assets/tools.js', 'public/assets/wechat-qr.jpg']) await access(file);
const adsTxt = await readFile('public/ads.txt', 'utf8');
assert(adsTxt.includes('pub-6710247613078096'), 'Missing AdSense publisher ID in ads.txt');
assert(html.includes('ca-pub-6710247613078096'), 'Missing AdSense verification snippet on index.html');
assert(html.includes('id="card-btn"'), 'Missing PNG scorecard button');
assert(html.includes('id="card-dialog"'), 'Missing PNG scorecard dialog');
assert(html.includes('id="action-plan"'), 'Missing dynamic action plan section');

const sitemap = await readFile('public/sitemap.xml', 'utf8');
assert(sitemap.includes('https://envguard.dev/zh/'), 'Missing /zh/ in sitemap.xml');
assert(sitemap.includes('xhtml:link'), 'Missing hreflang annotations in sitemap.xml');
assert(!sitemap.includes('?lang=zh'), 'Sitemap should use canonical /zh/ instead of ?lang=zh');

const llms = await readFile('public/llms.txt', 'utf8');
assert(llms.includes('https://envguard.dev/zh/'), 'Missing Chinese entry in llms.txt');
assert(llms.includes('llms-full.txt'), 'Missing llms-full.txt pointer in llms.txt');

const zhHome = await readFile('public/zh/index.html', 'utf8');
assert(!zhHome.includes('cdn.tailwindcss.com'));
assert(zhHome.includes('<html lang="zh-CN" data-locale="zh">'), 'Missing zh-CN locale on /zh/index.html');
assert(zhHome.includes('https://envguard.dev/zh/'), 'Missing canonical on /zh/index.html');
assert(zhHome.includes('FAQPage'), 'Missing Chinese FAQPage JSON-LD on /zh/index.html');
assert(zhHome.includes('rabbitrun_777'), 'Missing WeChat contact card on /zh/index.html');
assert(!html.includes('rabbitrun_777'), 'English root index should stay clean without Chinese WeChat card');

for (const page of LANDING_PAGES) {
  const pageHtml = await readFile(`public/${page.slug}/index.html`, 'utf8');
  assert(!pageHtml.includes('cdn.tailwindcss.com'));
  assert(pageHtml.includes(`https://envguard.dev/${page.slug}/`), `Missing canonical for ${page.slug}`);
  assert(pageHtml.includes(`https://envguard.dev/zh/${page.zhSlug}/`), `Missing zh-CN hreflang for ${page.slug}`);
  assert(pageHtml.includes('class="panel landing-guide"'), `Missing guide section for ${page.slug}`);
}

for (const page of ZH_LANDING_PAGES) {
  const pageHtml = await readFile(`public/zh/${page.slug}/index.html`, 'utf8');
  assert(!pageHtml.includes('cdn.tailwindcss.com'));
  assert(pageHtml.includes('<html lang="zh-CN" data-locale="zh" data-landing="true">'), `Missing zh-CN landing attrs for /zh/${page.slug}`);
  assert(pageHtml.includes(`https://envguard.dev/zh/${page.slug}/`), `Missing canonical for /zh/${page.slug}`);
  assert(pageHtml.includes('class="panel landing-guide"'), `Missing guide section for /zh/${page.slug}`);
  assert(pageHtml.includes('class="tldr-box"'), `Missing GEO TL;DR box for /zh/${page.slug}`);
  assert(pageHtml.includes('class="fix-kit"'), `Missing conversion fix kit for /zh/${page.slug}`);
  assert(pageHtml.includes('"FAQPage"'), `Missing FAQPage JSON-LD for /zh/${page.slug}`);
  assert(pageHtml.includes('"BreadcrumbList"'), `Missing BreadcrumbList JSON-LD for /zh/${page.slug}`);
  assert(sitemap.includes(`https://envguard.dev/zh/${page.slug}/`), `Missing /zh/${page.slug}/ in sitemap.xml`);
}

const zhLookup = await readFile('public/zh/ip-lookup/index.html', 'utf8');
assert(zhLookup.includes('data-tool="ip-lookup"'), 'Missing interactive IP lookup widget on /zh/ip-lookup/');
const zhTax = await readFile('public/zh/us-tax-free-zip/index.html', 'utf8');
assert(zhTax.includes('data-tool="tax-free"'), 'Missing interactive tax-free widget on /zh/us-tax-free-zip/');
const enTax = await readFile('public/us-tax-free-zip/index.html', 'utf8');
assert(enTax.includes('data-tool="tax-free"'), 'Missing interactive tax-free widget on /us-tax-free-zip/');
for (const page of LEGAL_PAGES) {
  const legalHtml = await readFile(page.outPath, 'utf8');
  assert(legalHtml.includes(page.url), `Missing canonical on ${page.outPath}`);
  assert(sitemap.includes(page.url), `Missing ${page.url} in sitemap.xml`);
}

const image = await readFile('public/assets/social-cover.png');
assert(image.length < 5_000_000, 'Social cover must remain below 5 MB');
assert.equal(image.readUInt32BE(16), 1732);
assert.equal(image.readUInt32BE(20), 908);
console.log(`PASS: full translations, assets, social metadata, GEO files, ${LANDING_PAGES.length} EN pages, and ${ZH_LANDING_PAGES.length + 1} ZH static pages`);
