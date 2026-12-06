import { recordMetric } from '../_lib/stats.js';

const HIGH_INTENT_PREFIXES = ['copy_proxy_', 'copy_adspower_', 'copy_wechat_'];

function isHighIntent(action) {
  return action === 'copy' || HIGH_INTENT_PREFIXES.some(prefix => String(action || '').startsWith(prefix));
}

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const body = await request.json();
    const cf = request.cf || {};
    const action = String(body.action || 'event').slice(0, 64);
    const ref = String(body.ref || 'organic').slice(0, 64);
    const page = String(body.page || '/').slice(0, 120);
    const lang = String(body.lang || 'unknown').slice(0, 8);

    const funnelPayload = {
      type: 'funnel_event',
      action,
      page,
      ref,
      lang,
      country: cf.country || 'Unknown',
      scoreBucket: body.scoreBucket || undefined,
      issues: Array.isArray(body.issues) ? body.issues.slice(0, 4) : undefined
    };
    // Privacy-safe structured funnel log (no IP, no ASN, no user-identifying data).
    console.log(JSON.stringify(funnelPayload));

    if (env.STATS_KV && context.waitUntil) {
      context.waitUntil(recordMetric(env, funnelPayload));
    }

    // Keep Feishu webhook focused on high-intent monetization & private-community actions.
    if (env.FEISHU_WEBHOOK_URL && isHighIntent(action)) {
      const label = action.startsWith('copy_wechat_') ? '💬 [复制微信号私域线索]' : '🎯 [复制专属折扣码]';
      context.waitUntil(
        fetch(env.FEISHU_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            msg_type: 'text',
            content: {
              text: `${label} 动作: ${action} | 页面: ${page} | 来源: ${ref} | 地区: ${cf.country || 'Unknown'}`
            }
          })
        }).catch(() => {})
      );
    }
  } catch (_) {}
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
}
