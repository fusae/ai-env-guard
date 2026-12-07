import { recordMetric } from '../_lib/stats.js';

const TARGET_MAP = {
  proxy: 'https://proxy-seller.com/?partner=F6F5FDFC472746E9',
  adspower: 'https://www.adspower.net/share/YtPJkN',
  github: 'https://github.com/fusae/claude-env-check'
};

const BOT_UA_RE = /bot|spider|crawl|slurp|bingpreview|headless|playwright|puppeteer|curl|wget|python-requests|go-http-client|facebookexternalhit|twitterbot|slackbot|discordbot|telegrambot|whatsapp|bytespider|baiduspider|yandex|ahrefs|semrush|mj12bot|dotbot|petalbot|gptbot|claudebot|oai-searchbot|perplexitybot|applebot|lighthouse|uptimerobot/i;

export function isAutomatedTraffic(request) {
  const ua = (request.headers.get('User-Agent') || '').trim();
  const purpose = (request.headers.get('Purpose') || request.headers.get('Sec-Purpose') || '').toLowerCase();
  if (!ua || BOT_UA_RE.test(ua)) return true;
  if (purpose.includes('prefetch') || purpose.includes('preview')) return true;
  return false;
}

export async function onRequestGet(context) {
  const { request, params, env } = context;
  const targetKey = params.target;
  const destUrl = Object.hasOwn(TARGET_MAP, targetKey) ? TARGET_MAP[targetKey] : null;
  if (!destUrl) return new Response('Not found', { status: 404 });

  const url = new URL(request.url);
  const fromIssue = url.searchParams.get('from') || 'direct';
  const refChannel = url.searchParams.get('ref') || 'organic';
  const cf = request.cf || {};
  const automated = isAutomatedTraffic(request);

  if (!automated && env.STATS_KV && context.waitUntil) {
    context.waitUntil(recordMetric(env, {
      action: `go_${targetKey}`,
      ref: refChannel,
      page: `/from/${fromIssue}`
    }));
  }

  // 异步推送飞书高意向转化提醒（仅对真实浏览器点击触发，过滤爬虫/预抓取噪音）
  if (!automated && env.FEISHU_WEBHOOK_URL && context.waitUntil) {
    const msg = {
      msg_type: 'text',
      content: {
        text: `💰 [独立站高意向点击]\n目标联盟: ${targetKey.toUpperCase()}\n触发痛点: ${fromIssue}\n流量来源: ${refChannel}\n访客地区: ${cf.country || 'Unknown'} (${cf.asOrganization || 'Unknown ASN'})`
      }
    };
    context.waitUntil(
      fetch(env.FEISHU_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msg)
      }).catch(() => {})
    );
  }

  return Response.redirect(destUrl, 302);
}
