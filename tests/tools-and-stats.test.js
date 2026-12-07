// Prevent private-IP SSRF, fabricated lookup results, unauthorized stats access, and PII in KV analytics.
import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet as ipLookup, normalizePublicIp } from '../functions/api/ip-lookup.js';
import { onRequestGet as getStats } from '../functions/api/stats.js';
import { onRequestPost as postEvent } from '../functions/api/event.js';
import { onRequestGet as goRedirect } from '../functions/go/[target].js';
import { parseIpList } from '../public/assets/tools.js';

function createMemoryKv() {
  const store = new Map();
  return {
    store,
    async get(key, type) {
      const val = store.get(key);
      if (val === undefined) return null;
      return type === 'json' ? JSON.parse(val) : val;
    },
    async put(key, value) {
      store.set(key, String(value));
    }
  };
}

test('ip-lookup rejects private, loopback, and invalid addresses with 400', async () => {
  for (const bad of ['', '127.0.0.1', '10.0.0.1', '192.168.1.5', '172.16.0.1', '::1', 'not-an-ip', 'http://169.254.169.254']) {
    assert.equal(normalizePublicIp(bad), '', bad);
    const resp = await ipLookup({ request: new Request(`https://example.test/api/ip-lookup?ip=${encodeURIComponent(bad)}`), env: {}, waitUntil() {} });
    assert.equal(resp.status, 400, bad);
  }
});

test('ip-lookup returns structured reputation data without leaking IPAPI_IS_KEY or fabricating on failure', async () => {
  const old = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      assert(String(url).includes('q=1.1.1.1'));
      assert(String(url).includes('key=secret-key-123'));
      return Response.json({
        is_datacenter: true,
        is_vpn: false,
        is_proxy: false,
        is_tor: false,
        is_abuser: false,
        asn: { asn: 13335, org: 'Cloudflare, Inc.' },
        company: { name: 'Cloudflare', type: 'hosting', abuser_score: 'Low' },
        location: { country_code: 'US', state: 'California', city: 'Los Angeles', timezone: 'America/Los_Angeles' }
      });
    };
    const kv = createMemoryKv();
    const pending = [];
    const resp = await ipLookup({
      request: new Request('https://example.test/api/ip-lookup?ip=1.1.1.1'),
      env: { IPAPI_IS_KEY: 'secret-key-123', IP_CACHE: kv },
      waitUntil: p => pending.push(p)
    });
    await Promise.all(pending);
    const raw = await resp.text();
    assert(!raw.includes('secret-key-123'));
    const data = JSON.parse(raw);
    assert.equal(data.lookupStatus, 'complete');
    assert.equal(data.isDatacenter, true);
    assert.equal(data.asn, 'AS13335');
    assert.equal(data.timezone, 'America/Los_Angeles');

    // Upstream failure must never return clean/complete.
    globalThis.fetch = async () => Response.json({ error: 'quota exceeded' });
    const failResp = await ipLookup({
      request: new Request('https://example.test/api/ip-lookup?ip=8.8.4.4'),
      env: {},
      waitUntil() {}
    });
    const failData = await failResp.json();
    assert.equal(failData.lookupStatus, 'unavailable');
  } finally {
    globalThis.fetch = old;
  }
});

test('parseIpList deduplicates and caps batch queries at 5 entries', () => {
  assert.deepEqual(
    parseIpList('1.1.1.1, 8.8.8.8\n1.1.1.1 9.9.9.9; 4.2.2.1 4.2.2.2 4.2.2.3', 5),
    ['1.1.1.1', '8.8.8.8', '9.9.9.9', '4.2.2.1', '4.2.2.2']
  );
});

test('stats endpoint fails closed without STATS_TOKEN and aggregates channel funnel in KV without PII', async () => {
  // Missing token config -> 404
  const noCfg = await getStats({ request: new Request('https://example.test/api/stats'), env: {} });
  assert.equal(noCfg.status, 404);

  const kv = createMemoryKv();
  const env = { STATS_KV: kv, STATS_TOKEN: 'super-secret-stats-token' };

  // Wrong token -> 401
  const badAuth = await getStats({
    request: new Request('https://example.test/api/stats', { headers: { Authorization: 'Bearer wrong' } }),
    env
  });
  assert.equal(badAuth.status, 401);

  // Record scan, scorecard share, promo copy, and affiliate redirect into KV
  const pending = [];
  const waitUntil = p => pending.push(p);

  await postEvent({
    request: Object.assign(new Request('https://example.test/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' },
      body: JSON.stringify({ action: 'scan_complete', ref: 'zhihu_q1', page: '/zh/claude-ban-check/', scoreBucket: '0-59', issues: ['ip', 'rtc'] })
    }), { cf: { country: 'US' } }),
    env,
    waitUntil
  });
  await Promise.all(pending.splice(0));

  await postEvent({
    request: Object.assign(new Request('https://example.test/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'open_scorecard', ref: 'zhihu_q1', page: '/zh/claude-ban-check/' })
    }), { cf: { country: 'US' } }),
    env,
    waitUntil
  });
  await Promise.all(pending.splice(0));

  await postEvent({
    request: Object.assign(new Request('https://example.test/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'copy_proxy_GXQVUA_081067', ref: 'zhihu_q1', page: '/zh/claude-ban-check/' })
    }), { cf: { country: 'US' } }),
    env,
    waitUntil
  });
  await Promise.all(pending.splice(0));

  await postEvent({
    request: Object.assign(new Request('https://example.test/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'copy_wechat_rabbitrun_777', ref: 'zhihu_q1', page: '/zh/claude-ban-check/' })
    }), { cf: { country: 'US' } }),
    env,
    waitUntil
  });
  await Promise.all(pending.splice(0));

  // Bot / crawler requests to /go/* must still 302 but never pollute STATS_KV or Feishu.
  const botResp = await goRedirect({
    request: Object.assign(new Request('https://example.test/go/proxy?from=claude-account-disabled', {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' }
    }), { cf: { country: 'US' } }),
    params: { target: 'proxy' },
    env,
    waitUntil
  });
  assert.equal(botResp.status, 302);
  await Promise.all(pending.splice(0));

  await goRedirect({
    request: Object.assign(new Request('https://example.test/go/proxy?from=action-plan-ip&ref=zhihu_q1', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' }
    }), { cf: { country: 'US' } }),
    params: { target: 'proxy' },
    env,
    waitUntil
  });
  await Promise.all(pending.splice(0));

  const okResp = await getStats({
    request: new Request('https://example.test/api/stats?days=7', { headers: { Authorization: 'Bearer super-secret-stats-token' } }),
    env
  });
  assert.equal(okResp.status, 200);
  const raw = await okResp.text();
  assert(!raw.includes('203.0.113.9'));
  const report = JSON.parse(raw);
  assert.equal(report.kvBound, true);
  assert.equal(report.totals.scans, 1);
  assert.equal(report.totals.scorecards, 1);
  assert.equal(report.totals.copyProxy, 1);
  assert.equal(report.totals.copyWechat, 1);
  assert.equal(report.totals.goProxy, 1);
  assert.equal(report.scoreBuckets['0-59'], 1);
  assert.equal(report.issues.ip, 1);
  assert.equal(report.issues.rtc, 1);
  assert.equal(report.byRef.zhihu_q1.goProxy, 1);
});
