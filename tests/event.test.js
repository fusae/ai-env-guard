// Prevent non-monetization funnel events from spamming Feishu while preserving high-intent promo alerts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/event.js';

function makeContext(payload) {
  const pending = [];
  const request = Object.assign(
    new Request('https://envguard.dev/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
    { cf: { country: 'US' } }
  );
  return {
    pending,
    context: {
      request,
      env: { FEISHU_WEBHOOK_URL: 'https://feishu.test/webhook' },
      waitUntil(promise) { pending.push(promise); }
    }
  };
}

test('high-intent promo copy notifies Feishu with page and ref', async () => {
  const calls = [];
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { calls.push({ url, body: JSON.parse(init.body) }); return new Response('ok'); };
  try {
    const { context, pending } = makeContext({ action: 'copy_proxy_GXQVUA_081067', page: '/zh/claude-ban-check/', ref: 'zhihu', lang: 'zh' });
    const res = await onRequestPost(context);
    await Promise.all(pending);
    assert.equal(res.status, 200);
    assert.equal(calls.length, 1);
    assert(calls[0].body.content.text.includes('/zh/claude-ban-check/'));
    assert(calls[0].body.content.text.includes('zhihu'));
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test('scan_complete and zip copy do not spam Feishu webhook', async () => {
  let called = 0;
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async () => { called++; return new Response('ok'); };
  try {
    for (const action of ['scan_complete', 'copy_report', 'copy_zip_OR']) {
      const { context, pending } = makeContext({ action, page: '/zh/', ref: 'organic', lang: 'zh', scoreBucket: '60-99', issues: ['ip'] });
      const res = await onRequestPost(context);
      await Promise.all(pending);
      assert.equal(res.status, 200);
    }
    assert.equal(called, 0);
  } finally {
    globalThis.fetch = oldFetch;
  }
});
