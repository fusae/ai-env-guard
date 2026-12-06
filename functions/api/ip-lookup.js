const DATACENTER_ASNS = new Set([
  132203, 45090, // Tencent Cloud
  45102, 37963,  // Alibaba Cloud
  16509, 14618,  // Amazon AWS
  396982,        // Google Cloud
  8075,          // Microsoft Azure
  14061,         // DigitalOcean
  20473,         // Vultr / Choopa
  24940,         // Hetzner
  16276,         // OVH
  63949,         // Linode / Akamai
  31898          // Oracle Cloud
]);

const DATACENTER_KEYWORDS = [
  'amazon', 'aws', 'google', 'gcp', 'microsoft', 'azure', 'digitalocean',
  'linode', 'akamai', 'vultr', 'choopa', 'hetzner', 'ovh', 'contabo',
  'alibaba', 'aliyun', 'tencent', 'oracle', 'cloudflare', 'bandwagon',
  'it7', 'dmit', 'racknerd', 'multacom', 'zenlayer', 'cogent', 'hurricane',
  'leaseweb', 'm247', 'tzulo', 'psychz', 'hostwinds', 'datacamp', 'cdn77'
];

export function normalizePublicIp(input) {
  const raw = String(input || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!raw || raw.length > 45) return '';
  if (/^\d+\.\d+\.\d+\.\d+$/.test(raw)) {
    const parts = raw.split('.').map(Number);
    if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return '';
    const [a, b, c] = parts;
    const isPrivate =
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113);
    return isPrivate ? '' : parts.join('.');
  }
  if (!raw.includes(':')) return '';
  try {
    const norm = new URL(`http://[${raw}]/`).hostname.slice(1, -1);
    if (/^(::|::1|fc|fd|fe[89ab]|ff|2001:db8)/.test(norm)) return '';
    if (norm.startsWith('::ffff:')) {
      const hex = norm.slice(7).split(':');
      if (hex.length !== 2) return '';
      const nums = hex.map(x => parseInt(x, 16));
      return normalizePublicIp(`${nums[0] >> 8}.${nums[0] & 255}.${nums[1] >> 8}.${nums[1] & 255}`);
    }
    return norm;
  } catch {
    return '';
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const targetIp = normalizePublicIp(url.searchParams.get('ip'));

  if (!targetIp) {
    return new Response(JSON.stringify({
      error: 'invalid_public_ip',
      message: 'Please provide a valid public IPv4 or IPv6 address.'
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'no-store' }
    });
  }

  const cacheKey = `lookup_${targetIp}`;
  try {
    const cached = env.IP_CACHE ? await env.IP_CACHE.get(cacheKey, 'json') : null;
    if (cached && cached.lookupStatus === 'complete') {
      return new Response(JSON.stringify(cached), {
        headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }

    const apiUrl = new URL('https://api.ipapi.is/');
    apiUrl.searchParams.set('q', targetIp);
    if (env.IPAPI_IS_KEY) apiUrl.searchParams.set('key', env.IPAPI_IS_KEY);

    const resp = await fetch(apiUrl.toString(), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4500),
      cf: { cacheTtl: 86400, cacheEverything: true }
    });

    if (!resp.ok) throw new Error('Upstream unavailable');
    const data = await resp.json();
    if (
      data.error ||
      typeof data.is_datacenter !== 'boolean' ||
      typeof data.is_vpn !== 'boolean' ||
      typeof data.is_proxy !== 'boolean'
    ) {
      throw new Error('Incomplete reputation response');
    }

    const asnNum = Number(data.asn?.asn || 0);
    const org = String(data.asn?.org || data.company?.name || 'Unknown ISP');
    const lowerOrg = org.toLowerCase();
    const ipType = String(data.company?.type || data.asn?.type || 'unknown');
    const isDatacenter =
      Boolean(data.is_datacenter) ||
      ipType === 'hosting' ||
      DATACENTER_ASNS.has(asnNum) ||
      DATACENTER_KEYWORDS.some(k => lowerOrg.includes(k));
    const isProxyOrVpn = Boolean(data.is_vpn || data.is_proxy || data.is_tor);

    const payload = {
      ip: targetIp,
      asn: asnNum ? `AS${asnNum}` : 'Unknown',
      org,
      country: String(data.location?.country_code || data.location?.country || ''),
      region: String(data.location?.state || ''),
      city: String(data.location?.city || ''),
      timezone: String(data.location?.timezone || ''),
      ipType,
      isDatacenter,
      isProxyOrVpn,
      isAbuser: Boolean(data.is_abuser),
      isTor: Boolean(data.is_tor),
      abuserScore: String(data.company?.abuser_score || data.asn?.abuser_score || (isDatacenter ? 'High (Datacenter)' : 'Low')),
      lookupStatus: 'complete'
    };

    if (env.IP_CACHE) {
      context.waitUntil(env.IP_CACHE.put(cacheKey, JSON.stringify(payload), { expirationTtl: 86400 }));
    }

    return new Response(JSON.stringify(payload), {
      headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'public, max-age=3600' }
    });
  } catch {
    return new Response(JSON.stringify({
      ip: targetIp,
      asn: 'Unknown',
      org: 'Unknown ISP',
      country: '',
      region: '',
      city: '',
      timezone: '',
      ipType: 'unknown',
      isDatacenter: false,
      isProxyOrVpn: false,
      isAbuser: false,
      isTor: false,
      abuserScore: 'Unknown',
      lookupStatus: 'unavailable'
    }), {
      headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'no-store' }
    });
  }
}
