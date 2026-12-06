const TTL_SECONDS = 90 * 24 * 60 * 60;
const ALLOWED_BUCKETS = new Set(['100', '60-99', '0-59', 'incomplete']);
const ALLOWED_ISSUES = new Set(['ip', 'rtc', 'timezone', 'hardware']);

function emptyDay(date) {
  return {
    date,
    totals: {
      scans: 0,
      scorecards: 0,
      reports: 0,
      ipLookups: 0,
      goProxy: 0,
      goAdspower: 0,
      goGithub: 0,
      copyProxy: 0,
      copyAdspower: 0,
      copyWechat: 0
    },
    scoreBuckets: { '100': 0, '60-99': 0, '0-59': 0, incomplete: 0 },
    issues: { ip: 0, rtc: 0, timezone: 0, hardware: 0 },
    byRef: {},
    byPage: {}
  };
}

function cleanKey(value, fallback, maxLen = 48) {
  const s = String(value || '').trim().slice(0, maxLen).replace(/[^a-zA-Z0-9/_-]/g, '');
  return s || fallback;
}

function classifyAction(action) {
  const a = String(action || '');
  if (a === 'scan_complete') return 'scans';
  if (a === 'open_scorecard' || a === 'copy_scorecard' || a === 'download_scorecard') return 'scorecards';
  if (a === 'copy_report') return 'reports';
  if (a === 'ip_lookup') return 'ipLookups';
  if (a === 'go_proxy') return 'goProxy';
  if (a === 'go_adspower') return 'goAdspower';
  if (a === 'go_github') return 'goGithub';
  if (a.startsWith('copy_proxy_')) return 'copyProxy';
  if (a.startsWith('copy_adspower_')) return 'copyAdspower';
  if (a.startsWith('copy_wechat_')) return 'copyWechat';
  return null;
}

export function applyMetricToDay(day, event) {
  const metric = classifyAction(event.action);
  if (!metric) return false;

  day.totals[metric] = (day.totals[metric] || 0) + 1;

  const ref = cleanKey(event.ref, 'organic', 32);
  if (!day.byRef[ref]) day.byRef[ref] = {};
  day.byRef[ref][metric] = (day.byRef[ref][metric] || 0) + 1;

  const page = cleanKey(event.page, '/', 64);
  if (!day.byPage[page]) day.byPage[page] = {};
  day.byPage[page][metric] = (day.byPage[page][metric] || 0) + 1;

  if (metric === 'scans') {
    if (ALLOWED_BUCKETS.has(event.scoreBucket)) {
      day.scoreBuckets[event.scoreBucket] = (day.scoreBuckets[event.scoreBucket] || 0) + 1;
    }
    if (Array.isArray(event.issues)) {
      for (const issue of event.issues) {
        if (ALLOWED_ISSUES.has(issue)) {
          day.issues[issue] = (day.issues[issue] || 0) + 1;
        }
      }
    }
  }
  return true;
}

export function todayUtc(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export async function recordMetric(env, event, now = new Date()) {
  if (!env?.STATS_KV) return false;
  if (!classifyAction(event.action)) return false;
  const date = todayUtc(now);
  const key = `stats:day:${date}`;
  try {
    const existing = (await env.STATS_KV.get(key, 'json')) || emptyDay(date);
    if (!applyMetricToDay(existing, event)) return false;
    await env.STATS_KV.put(key, JSON.stringify(existing), { expirationTtl: TTL_SECONDS });
    return true;
  } catch {
    return false;
  }
}

export async function readStats(env, days = 7, now = new Date()) {
  const clamped = Math.max(1, Math.min(30, Number.parseInt(days, 10) || 7));
  const dates = [];
  for (let i = 0; i < clamped; i++) {
    const d = new Date(now.getTime() - i * 86400_000);
    dates.push(todayUtc(d));
  }
  dates.reverse();

  const daily = await Promise.all(
    dates.map(async date => {
      if (!env?.STATS_KV) return emptyDay(date);
      try {
        return (await env.STATS_KV.get(`stats:day:${date}`, 'json')) || emptyDay(date);
      } catch {
        return emptyDay(date);
      }
    })
  );

  const summary = emptyDay(`${dates[0]}..${dates[dates.length - 1]}`);
  for (const day of daily) {
    for (const [k, v] of Object.entries(day.totals || {})) summary.totals[k] = (summary.totals[k] || 0) + Number(v || 0);
    for (const [k, v] of Object.entries(day.scoreBuckets || {})) summary.scoreBuckets[k] = (summary.scoreBuckets[k] || 0) + Number(v || 0);
    for (const [k, v] of Object.entries(day.issues || {})) summary.issues[k] = (summary.issues[k] || 0) + Number(v || 0);
    for (const [ref, metrics] of Object.entries(day.byRef || {})) {
      if (!summary.byRef[ref]) summary.byRef[ref] = {};
      for (const [mk, mv] of Object.entries(metrics)) summary.byRef[ref][mk] = (summary.byRef[ref][mk] || 0) + Number(mv || 0);
    }
    for (const [page, metrics] of Object.entries(day.byPage || {})) {
      if (!summary.byPage[page]) summary.byPage[page] = {};
      for (const [mk, mv] of Object.entries(metrics)) summary.byPage[page][mk] = (summary.byPage[page][mk] || 0) + Number(mv || 0);
    }
  }

  return {
    kvBound: Boolean(env?.STATS_KV),
    days: clamped,
    range: summary.date,
    totals: summary.totals,
    scoreBuckets: summary.scoreBuckets,
    issues: summary.issues,
    byRef: summary.byRef,
    byPage: summary.byPage,
    daily
  };
}

export function safeEqual(a, b) {
  const s1 = String(a || '');
  const s2 = String(b || '');
  if (!s1 || s1.length !== s2.length) return false;
  let diff = 0;
  for (let i = 0; i < s1.length; i++) diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  return diff === 0;
}
