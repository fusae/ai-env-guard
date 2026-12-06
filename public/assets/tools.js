import { translate as t } from './i18n.js';

const TAX_STATES = {
  OR: {
    code: 'OR',
    nameZh: '俄勒冈州 (Oregon · 美西)',
    nameEn: 'Oregon (OR · West Coast)',
    timezone: 'America/Los_Angeles',
    areaCode: '503 / 971',
    samples: [
      { city: 'Portland', state: 'OR', zip: '97204', street: '1120 NW Couch St', noteZh: '波特兰市中心商业区参考格式', noteEn: 'Downtown Portland reference format' },
      { city: 'Beaverton', state: 'OR', zip: '97005', street: '12345 SW Horizon Blvd', noteZh: '比弗顿常用 0% 消费税邮编', noteEn: 'Beaverton 0% sales-tax ZIP' }
    ]
  },
  DE: {
    code: 'DE',
    nameZh: '特拉华州 (Delaware · 美东)',
    nameEn: 'Delaware (DE · East Coast)',
    timezone: 'America/New_York',
    areaCode: '302',
    samples: [
      { city: 'Wilmington', state: 'DE', zip: '19801', street: '1201 N Market St', noteZh: '威尔明顿最常用免税邮编', noteEn: 'Wilmington standard 0% tax ZIP' },
      { city: 'Newark', state: 'DE', zip: '19702', street: '2400 Peoples Plaza', noteZh: '纽瓦克常用免税州参考邮编', noteEn: 'Newark 0% sales-tax ZIP' }
    ]
  },
  MT: {
    code: 'MT',
    nameZh: '蒙大拿州 (Montana · 美中/山地)',
    nameEn: 'Montana (MT · Mountain)',
    timezone: 'America/Denver',
    areaCode: '406',
    samples: [
      { city: 'Billings', state: 'MT', zip: '59101', street: '2812 1st Ave N', noteZh: '比灵斯免税州参考邮编', noteEn: 'Billings 0% sales-tax ZIP' },
      { city: 'Bozeman', state: 'MT', zip: '59715', street: '101 E Main St', noteZh: '博兹曼常用免税参考邮编', noteEn: 'Bozeman 0% sales-tax ZIP' }
    ]
  },
  NH: {
    code: 'NH',
    nameZh: '新罕布什尔州 (New Hampshire · 美东)',
    nameEn: 'New Hampshire (NH · East Coast)',
    timezone: 'America/New_York',
    areaCode: '603',
    samples: [
      { city: 'Manchester', state: 'NH', zip: '03101', street: '900 Elm St', noteZh: '曼彻斯特 0% 税参考邮编', noteEn: 'Manchester 0% sales-tax ZIP' },
      { city: 'Nashua', state: 'NH', zip: '03060', street: '229 Main St', noteZh: '纳舒厄常用免税参考邮编', noteEn: 'Nashua 0% sales-tax ZIP' }
    ]
  }
};

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}

export function parseIpList(raw, max = 5) {
  const tokens = String(raw || '')
    .split(/[\s,;]+/)
    .map(s => s.trim())
    .filter(Boolean);
  const unique = [];
  for (const token of tokens) {
    if (!unique.includes(token)) unique.push(token);
    if (unique.length >= max) break;
  }
  return unique;
}

export function initPageTools({ getLang, getSnapshot, copy, track, promoUrl, flashDone }) {
  initIpLookupTool({ getLang, getSnapshot, copy, track, promoUrl, flashDone });
  initTaxFreeTool({ getLang, getSnapshot, copy, track });
}

function initIpLookupTool({ getLang, getSnapshot, copy, track, promoUrl, flashDone }) {
  const root = document.querySelector('[data-tool="ip-lookup"]');
  if (!root) return;
  const input = root.querySelector('#lookup-input');
  const submitBtn = root.querySelector('#lookup-submit');
  const fillMineBtn = root.querySelector('#lookup-fill-mine');
  const resultsWrap = root.querySelector('#lookup-results');
  const statusEl = root.querySelector('#lookup-status');

  fillMineBtn?.addEventListener('click', () => {
    const myIp = getSnapshot?.()?.ip?.ip;
    if (myIp && input) {
      input.value = myIp;
      input.focus();
    }
  });

  async function runLookup() {
    const lang = getLang();
    const ips = parseIpList(input?.value || '', 5);
    if (!ips.length) {
      statusEl.textContent = lang === 'zh' ? '请先输入至少 1 个公网 IPv4 或 IPv6 地址（最多一次 5 个）。' : 'Enter 1 to 5 public IPv4 or IPv6 addresses.';
      return;
    }
    submitBtn.disabled = true;
    statusEl.textContent = lang === 'zh' ? `正在查询 ${ips.length} 个 IP 的 ASN 与风险标签…` : `Checking ${ips.length} IP(s)…`;
    resultsWrap.replaceChildren();

    const rows = await Promise.all(
      ips.map(async ip => {
        try {
          const resp = await fetch(`/api/ip-lookup?ip=${encodeURIComponent(ip)}`, { cache: 'no-store' });
          const data = await resp.json();
          return { ok: resp.ok, ip, data };
        } catch {
          return { ok: false, ip, data: { error: 'network_error' } };
        }
      })
    );

    let flaggedCount = 0;
    for (const row of rows) {
      const card = el('div', 'lookup-item');
      if (!row.ok || row.data.error) {
        card.classList.add('warn');
        card.append(
          el('div', 'lookup-item-head', `${row.ip} · ${lang === 'zh' ? '无效或内网 IP' : 'Invalid or private IP'}`),
          el('p', 'muted', lang === 'zh' ? '仅支持公网 IPv4 / IPv6 地址，不支持局域网或保留地址。' : 'Only public IPv4 or IPv6 addresses are supported.')
        );
        resultsWrap.append(card);
        continue;
      }

      const d = row.data;
      const unavailable = d.lookupStatus !== 'complete';
      const flagged = !unavailable && (d.isDatacenter || d.isProxyOrVpn || d.isAbuser);
      if (flagged) flaggedCount++;

      const level = unavailable ? 'unknown' : flagged ? 'danger' : 'ok';
      card.classList.add(level);

      const head = el('div', 'lookup-item-head');
      head.append(
        el('strong', 'mono', d.ip),
        el('span', 'badge', unavailable ? t(lang, 'unknown') : flagged ? (lang === 'zh' ? '高危 / 机房或代理' : 'Flagged (Hosting/Proxy)') : (lang === 'zh' ? '纯净（非机房/代理）' : 'Clean (Non-hosting)'))
      );

      const typeLabel = d.ipType === 'hosting'
        ? t(lang, 'hostingType')
        : d.ipType === 'isp'
          ? t(lang, 'ispType')
          : d.ipType === 'business'
            ? t(lang, 'businessType')
            : (d.ipType || t(lang, 'unknownValue'));

      const flags = [];
      if (d.isDatacenter) flags.push('Datacenter');
      if (d.isProxyOrVpn) flags.push('VPN/Proxy');
      if (d.isTor) flags.push('Tor');
      if (d.isAbuser) flags.push('Abuser');

      const metaText = unavailable
        ? (lang === 'zh' ? '上游威胁情报查询暂时不可用（不伪造通过结果，请稍后重试）。' : 'Reputation lookup unavailable (never fabricated as clean).')
        : (lang === 'zh'
          ? `归属：${d.country || '—'} ${d.region || ''} ${d.city || ''} · ${d.asn} ${d.org}\n类型：${typeLabel} · 时区：${d.timezone || '—'} · 风险标记：${flags.length ? flags.join(', ') : '无'}`
          : `Location: ${d.country || '—'} ${d.region || ''} ${d.city || ''} · ${d.asn} ${d.org}\nType: ${typeLabel} · Timezone: ${d.timezone || '—'} · Flags: ${flags.length ? flags.join(', ') : 'None'}`);

      card.append(head, el('p', 'detail', metaText));
      resultsWrap.append(card);
    }

    if (flaggedCount > 0) {
      const fix = el('div', 'lookup-fix');
      fix.append(
        el('p', '', lang === 'zh'
          ? `共检测出 ${flaggedCount} 个机房 / 代理高危 IP。用于 Claude、ChatGPT、Cursor 或 Stripe 绑卡建议更换独享静态住宅 ISP IP：`
          : `${flaggedCount} queried IP(s) flagged as hosting or proxy. Switch to a dedicated Static Residential ISP IP for AI signups and Stripe billing:`)
      );
      const actions = el('div', 'action-step-btns');
      const link = el('a', 'button primary', t(lang, 'planIpCta'));
      link.href = promoUrl('proxy', 'ip-lookup-tool');
      link.target = '_blank';
      link.rel = 'noopener sponsored';
      const code = 'GXQVUA_081067';
      const codeBtn = el('button', 'button');
      codeBtn.type = 'button';
      const lbl = el('span', 'label');
      lbl.append(el('span', 'idle', t(lang, 'copyCode', { code })), Object.assign(el('span', 'done-text', t(lang, 'copied')), { ariaHidden: 'true' }));
      codeBtn.append(lbl);
      codeBtn.addEventListener('click', async () => {
        if (await copy(code, codeBtn)) track(`copy_proxy_${code}`);
      });
      link.addEventListener('click', () => {
        navigator.clipboard?.writeText(code).then(() => { flashDone(codeBtn); track(`copy_proxy_${code}`); }, () => {});
      });
      actions.append(link, codeBtn);
      fix.append(actions);
      resultsWrap.append(fix);
    }

    statusEl.textContent = lang === 'zh'
      ? `查询完成（共 ${ips.length} 个，高危 ${flaggedCount} 个）。查询记录不保存任何 IP。`
      : `Done (${ips.length} checked, ${flaggedCount} flagged). Queried IPs are never logged.`;
    track('ip_lookup', { count: ips.length, flaggedCount });
    submitBtn.disabled = false;
  }

  submitBtn?.addEventListener('click', runLookup);
  input?.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') runLookup();
  });
}

function initTaxFreeTool({ getLang, getSnapshot, copy, track }) {
  const root = document.querySelector('[data-tool="tax-free"]');
  if (!root) return;
  const tabsWrap = root.querySelector('#tax-tool-tabs');
  const bodyWrap = root.querySelector('#tax-tool-body');
  if (!tabsWrap || !bodyWrap) return;

  let active = 'OR';

  function renderTaxTool() {
    const lang = getLang();
    const exitTz = getSnapshot?.()?.ip?.timezone || '';

    tabsWrap.replaceChildren();
    for (const code of ['OR', 'DE', 'MT', 'NH']) {
      const info = TAX_STATES[code];
      const matchesTz = exitTz && exitTz === info.timezone;
      const btn = el('button', `button tax-tab${active === code ? ' primary' : ''}`);
      btn.type = 'button';
      btn.textContent = `${code} · ${info.timezone.split('/')[1].replace('_', ' ')}${matchesTz ? ' ✓' : ''}`;
      btn.addEventListener('click', () => {
        active = code;
        renderTaxTool();
      });
      tabsWrap.append(btn);
    }

    const st = TAX_STATES[active];
    const matchesTz = exitTz && exitTz === st.timezone;
    bodyWrap.replaceChildren();

    const meta = el('div', 'tax-tool-meta');
    meta.append(
      el('strong', '', lang === 'zh' ? st.nameZh : st.nameEn),
      el('span', 'mono', `${lang === 'zh' ? '标准时区' : 'Timezone'}: ${st.timezone} · ${lang === 'zh' ? '参考区号' : 'Area Code'}: ${st.areaCode}`)
    );
    if (matchesTz) {
      meta.append(el('span', 'tax-match-tag', t(lang, 'taxMatchBadge')));
    }
    bodyWrap.append(meta);

    const grid = el('div', 'tax-sample-grid');
    for (const sample of st.samples) {
      const fullLine = `${sample.street}, ${sample.city}, ${sample.state} ${sample.zip}`;
      const card = el('div', 'tax-sample-card');
      card.append(
        el('div', 'tax-sample-head', `${sample.city}, ${sample.state} ${sample.zip}`),
        el('p', 'mono', `${sample.street}\n${sample.city}, ${sample.state} ${sample.zip}`),
        el('p', 'muted', lang === 'zh' ? sample.noteZh : sample.noteEn)
      );

      const btns = el('div', 'tax-sample-btns');
      const items = [
        [lang === 'zh' ? `邮编 ${sample.zip}` : `ZIP ${sample.zip}`, sample.zip, `copy_zip_${sample.state}`],
        [lang === 'zh' ? `城市 ${sample.city}` : `City ${sample.city}`, sample.city, `copy_city_${sample.state}`],
        [lang === 'zh' ? '复制参考地址' : 'Copy full line', fullLine, `copy_addr_${sample.state}`],
        [lang === 'zh' ? '复制时区' : 'Copy TZ', st.timezone, `copy_tz_${sample.state}`]
      ];
      for (const [labelText, value, trackAction] of items) {
        const b = el('button', 'button');
        b.type = 'button';
        const lbl = el('span', 'label');
        lbl.append(el('span', 'idle', labelText), Object.assign(el('span', 'done-text', t(lang, 'copied')), { ariaHidden: 'true' }));
        b.append(lbl);
        b.addEventListener('click', async () => {
          if (await copy(value, b)) track(trackAction);
        });
        btns.append(b);
      }
      card.append(btns);
      grid.append(card);
    }
    bodyWrap.append(grid);
  }

  renderTaxTool();
  document.addEventListener('envguard:scan-updated', renderTaxTool);
}
