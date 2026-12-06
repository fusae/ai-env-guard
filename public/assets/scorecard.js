import { translate as t } from './i18n.js';

const TAX_BY_TIMEZONE = {
  'America/Los_Angeles': ['OR'],
  'America/New_York': ['DE', 'NH'],
  'America/Denver': ['MT']
};

const TONE_COLORS = {
  ok: { accent: '#5de8ba', pillBg: '#12382c', pillBorder: '#2a8f6f', glow: 'rgba(93, 232, 186, 0.22)' },
  warn: { accent: '#f4c572', pillBg: '#3c2e16', pillBorder: '#a08043', glow: 'rgba(244, 197, 114, 0.20)' },
  danger: { accent: '#ff7886', pillBg: '#471b27', pillBorder: '#ad4b60', glow: 'rgba(255, 120, 134, 0.22)' },
  unknown: { accent: '#9baabd', pillBg: '#1b2636', pillBorder: '#3b4c62', glow: 'rgba(155, 170, 189, 0.14)' }
};

export function buildScorecardModel(result, lang = 'zh') {
  // Privacy whitelist: never accept or serialize raw IP, ASN, geo, timezone, or GPU identifiers.
  const safeLang = lang === 'zh' ? 'zh' : 'en';
  const score = typeof result?.score === 'number' ? Math.max(0, Math.min(100, Math.round(result.score))) : null;
  const tone = score === null ? 'unknown' : score < 60 ? 'danger' : score < 100 ? 'warn' : 'ok';
  const labels = t(safeLang, 'reportLabels');
  const cards = Array.isArray(result?.cards) ? result.cards.slice(0, 4) : [];

  return {
    lang: safeLang,
    brand: 'AI ENV GUARD',
    headline: t(safeLang, 'cardHeadline'),
    subline: t(safeLang, 'cardSubline'),
    scoreValue: score,
    scoreText: score === null ? '—' : String(score),
    scoreLabel: t(safeLang, 'scoreLabel'),
    tone,
    verdictText: t(safeLang, result?.verdict || 'partial'),
    coverageText: t(safeLang, 'coverage', { count: result?.completed ?? 0 }),
    rows: cards.map((card, idx) => ({
      id: card.id,
      label: labels[idx] || t(safeLang, card.title),
      level: card.level || 'unknown',
      statusText: t(safeLang, card.level || 'unknown'),
      pointsText: card.points ? t(safeLang, 'pointLoss', { points: card.points }) : ''
    })),
    privacyText: t(safeLang, 'cardPrivacy'),
    ctaHint: t(safeLang, 'cardCtaHint'),
    ctaUrl: safeLang === 'zh' ? 'envguard.dev/zh/' : 'envguard.dev'
  };
}

export function buildActionPlan(result, ipTimezone = '') {
  if (!result || !Array.isArray(result.cards)) return { steps: [], hitRisks: [], priorityFixes: [], matchedTaxStates: [], isClean: false };
  const byId = Object.fromEntries(result.cards.map(c => [c.id, c]));
  const ipBad = byId.ip?.level === 'danger';
  const rtcBad = byId.rtc?.level === 'danger';
  const hwBad = byId.hardware?.level === 'danger' || byId.hardware?.level === 'warn';
  const tzBad = byId.timezone?.level === 'warn';
  const isClean = result.score === 100;

  const hitRisks = [];
  if (ipBad) hitRisks.push('ip');
  if (rtcBad) hitRisks.push('rtc');
  if (tzBad) hitRisks.push('timezone');

  const priorityFixes = [];
  if (ipBad) priorityFixes.push('proxy');
  if (rtcBad || hwBad || tzBad) priorityFixes.push('adspower');

  const matchedTaxStates = TAX_BY_TIMEZONE[String(ipTimezone || '').trim()] || [];
  const steps = [];

  if (ipBad) {
    steps.push({
      id: 'ip',
      priority: 'danger',
      titleKey: 'planIpTitle',
      descKey: 'planIpDesc',
      target: 'proxy',
      ctaKey: 'planIpCta',
      code: 'GXQVUA_081067',
      from: 'action-plan-ip'
    });
  }
  if (rtcBad || hwBad) {
    steps.push({
      id: 'browser',
      priority: rtcBad || byId.hardware?.level === 'danger' ? 'danger' : 'warn',
      titleKey: rtcBad ? 'planRtcTitle' : 'planHwTitle',
      descKey: rtcBad ? 'planRtcDesc' : 'planHwDesc',
      target: 'adspower',
      ctaKey: 'planBrowserCta',
      code: 'YtPJkN',
      from: rtcBad ? 'action-plan-rtc' : 'action-plan-hw'
    });
  }
  if (tzBad) {
    steps.push({
      id: 'timezone',
      priority: 'warn',
      titleKey: 'planTzTitle',
      descKey: 'planTzDesc',
      target: rtcBad || hwBad ? null : 'adspower',
      ctaKey: rtcBad || hwBad ? null : 'planBrowserCta',
      code: rtcBad || hwBad ? null : 'YtPJkN',
      from: 'action-plan-tz',
      jumpTax: true
    });
  }
  if (isClean) {
    steps.push({
      id: 'clean',
      priority: 'ok',
      titleKey: 'planCleanTitle',
      descKey: 'planCleanDesc',
      cliCmd: 'curl -fsSL https://raw.githubusercontent.com/fusae/claude-env-check/main/check_env.py -o check_env.py && python3 check_env.py',
      showScorecard: true
    });
  }

  return { steps, hitRisks, priorityFixes, matchedTaxStates, isClean };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderScorecardCanvas(model, doc = document) {
  const width = 1200;
  const height = 630;
  const canvas = doc.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const palette = TONE_COLORS[model.tone] || TONE_COLORS.unknown;
  const sans = '"PingFang SC", "Avenir Next", "Segoe UI", system-ui, sans-serif';
  const mono = '"SFMono-Regular", Consolas, Menlo, monospace';

  // Background
  ctx.fillStyle = '#080e19';
  ctx.fillRect(0, 0, width, height);

  // Top-left subtle radial glow matching score tone
  const glow = ctx.createRadialGradient(180, 90, 20, 180, 90, 560);
  glow.addColorStop(0, palette.glow);
  glow.addColorStop(1, 'rgba(8, 14, 25, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer frame border
  roundRect(ctx, 28, 28, width - 56, height - 56, 24);
  ctx.fillStyle = '#0d1523';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#243245';
  ctx.stroke();

  // Header brand + privacy pill
  ctx.fillStyle = '#5de8ba';
  ctx.font = `700 32px ${sans}`;
  ctx.fillText('⌁', 64, 92);

  ctx.fillStyle = '#edf4fb';
  ctx.font = `800 22px ${sans}`;
  ctx.fillText(model.brand, 102, 88);

  ctx.fillStyle = '#9baabd';
  ctx.font = `500 18px ${sans}`;
  ctx.fillText(model.headline, 290, 88);

  // Privacy pill on top-right
  const pillText = model.subline;
  ctx.font = `600 15px ${sans}`;
  const pillW = Math.min(360, ctx.measureText(pillText).width + 32);
  const pillX = width - 64 - pillW;
  roundRect(ctx, pillX, 62, pillW, 34, 17);
  ctx.fillStyle = '#132336';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2d435e';
  ctx.stroke();
  ctx.fillStyle = '#a8c2dc';
  ctx.textAlign = 'center';
  ctx.fillText(pillText, pillX + pillW / 2, 84);
  ctx.textAlign = 'left';

  // Header divider
  ctx.strokeStyle = '#1e2c3e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 118);
  ctx.lineTo(width - 64, 118);
  ctx.stroke();

  // Left score panel
  const leftX = 64, leftY = 148, leftW = 390, leftH = 364;
  roundRect(ctx, leftX, leftY, leftW, leftH, 20);
  ctx.fillStyle = '#101927';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#263344';
  ctx.stroke();

  // Score ring
  const cx = leftX + leftW / 2;
  const cy = leftY + 148;
  const radius = 92;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#233144';
  ctx.stroke();

  if (model.scoreValue !== null) {
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * model.scoreValue) / 100;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.strokeStyle = palette.accent;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.accent;
  ctx.font = `800 68px ${sans}`;
  ctx.fillText(model.scoreText, cx, cy + 16);

  ctx.fillStyle = '#9baabd';
  ctx.font = `600 15px ${mono}`;
  ctx.fillText(model.scoreLabel, cx, cy + 44);

  ctx.fillStyle = '#edf4fb';
  ctx.font = `700 26px ${sans}`;
  ctx.fillText(model.verdictText, cx, leftY + 292);

  ctx.fillStyle = '#9baabd';
  ctx.font = `500 17px ${sans}`;
  ctx.fillText(model.coverageText, cx, leftY + 328);
  ctx.textAlign = 'left';

  // Right 4 check rows
  const rightX = 482, rightW = width - 64 - rightX;
  const rowH = 80, rowGap = 14.5;

  model.rows.forEach((row, idx) => {
    const ry = leftY + idx * (rowH + rowGap);
    const c = TONE_COLORS[row.level] || TONE_COLORS.unknown;

    roundRect(ctx, rightX, ry, rightW, rowH, 14);
    ctx.fillStyle = '#101927';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#263344';
    ctx.stroke();

    // Left colored stripe
    roundRect(ctx, rightX, ry, 7, rowH, 4);
    ctx.fillStyle = c.accent;
    ctx.fill();

    // Row title
    ctx.fillStyle = '#edf4fb';
    ctx.font = `700 22px ${sans}`;
    ctx.fillText(row.label, rightX + 30, ry + 48);

    // Optional point loss
    if (row.pointsText) {
      ctx.fillStyle = c.accent;
      ctx.font = `600 17px ${sans}`;
      ctx.textAlign = 'right';
      ctx.fillText(row.pointsText, rightX + rightW - 140, ry + 47);
      ctx.textAlign = 'left';
    }

    // Status pill
    const badgeW = 96, badgeH = 36;
    const badgeX = rightX + rightW - 24 - badgeW;
    const badgeY = ry + (rowH - badgeH) / 2;
    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 8);
    ctx.fillStyle = c.pillBg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = c.pillBorder;
    ctx.stroke();

    ctx.fillStyle = c.accent;
    ctx.font = `700 17px ${sans}`;
    ctx.textAlign = 'center';
    ctx.fillText(row.statusText, badgeX + badgeW / 2, badgeY + 24);
    ctx.textAlign = 'left';
  });

  // Footer watermark bar
  ctx.fillStyle = '#8da0b6';
  ctx.font = `500 17px ${sans}`;
  ctx.fillText(`🛡 ${model.privacyText}`, 64, 566);

  // Highlighted URL watermark on bottom-right
  const urlLabel = `${model.ctaHint}  ${model.ctaUrl}`;
  ctx.font = `700 20px ${mono}`;
  const urlW = ctx.measureText(urlLabel).width + 36;
  const urlX = width - 64 - urlW;
  roundRect(ctx, urlX, 536, urlW, 44, 10);
  ctx.fillStyle = '#12312a';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2d9373';
  ctx.stroke();

  ctx.fillStyle = '#5de8ba';
  ctx.textAlign = 'center';
  ctx.fillText(urlLabel, urlX + urlW / 2, 565);
  ctx.textAlign = 'left';

  return canvas;
}
