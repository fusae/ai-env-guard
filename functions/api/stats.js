import { readStats, safeEqual } from '../_lib/stats.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const expected = env?.STATS_TOKEN;
  // Fail closed when STATS_TOKEN is not configured so stats are never accidentally public.
  if (!expected) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!safeEqual(token, expected)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'no-store' }
    });
  }

  const url = new URL(request.url);
  const days = url.searchParams.get('days') || '7';
  const report = await readStats(env, days);
  return new Response(JSON.stringify(report, null, 2), {
    headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'no-store' }
  });
}
