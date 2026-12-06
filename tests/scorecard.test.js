// Prevent identifying data from leaking into PNG scorecards and verify targeted action plans.
import test from 'node:test';
import assert from 'node:assert/strict';
import { assess } from '../public/assets/diagnostics.js';
import { buildActionPlan, buildScorecardModel } from '../public/assets/scorecard.js';

const baseScan = () => ({
  ip: {
    ip: '8.8.8.8',
    asn: 'AS15169',
    org: 'SECRET_ORG_NAME',
    country: 'SECRET_COUNTRY',
    isDatacenter: false,
    isProxyOrVpn: false,
    timezone: 'America/Los_Angeles',
    lookupStatus: 'complete'
  },
  rtc: { status: 'complete', ips: ['8.8.8.8'] },
  hardware: {
    webdriver: false,
    cores: 12,
    renderer: 'SECRET_GPU_RENDERER',
    vendor: 'SECRET_GPU_VENDOR',
    os: 'MacIntel',
    rendererExposed: true
  },
  timezone: 'America/Los_Angeles',
  languages: 'SECRET_LANG_PREF'
});

test('scorecard model strips all identifying fields and keeps localized watermark URL', () => {
  const s = baseScan();
  s.ip.isDatacenter = true;
  s.rtc.ips = ['1.2.3.4'];
  const outcome = assess(s);

  for (const lang of ['zh', 'en']) {
    const model = buildScorecardModel(outcome, lang);
    const serialized = JSON.stringify(model);
    for (const secret of ['8.8.8.8', '1.2.3.4', 'AS15169', 'SECRET_ORG_NAME', 'SECRET_COUNTRY', 'America/Los_Angeles', 'SECRET_GPU_RENDERER', 'SECRET_GPU_VENDOR', 'SECRET_LANG_PREF']) {
      assert(!serialized.includes(secret), `Leaked ${secret} in ${lang} scorecard`);
    }
    assert.equal(model.scoreValue, 25);
    assert.equal(model.tone, 'danger');
    assert.equal(model.rows.length, 4);
    assert.equal(model.ctaUrl, lang === 'zh' ? 'envguard.dev/zh/' : 'envguard.dev');
  }
});

test('action plan highlights only triggered risks and matches US 0% tax state by IP timezone', () => {
  const s = baseScan();
  s.ip.isDatacenter = true;
  s.timezone = 'Asia/Shanghai';
  const outcome = assess(s);
  const plan = buildActionPlan(outcome, s.ip.timezone);

  assert.equal(plan.isClean, false);
  assert.deepEqual(plan.hitRisks, ['ip', 'timezone']);
  assert.deepEqual(plan.priorityFixes, ['proxy', 'adspower']);
  assert.deepEqual(plan.matchedTaxStates, ['OR']);
  assert.equal(plan.steps.length, 2);
  assert.equal(plan.steps[0].target, 'proxy');
  assert.equal(plan.steps[0].code, 'GXQVUA_081067');
  assert.equal(plan.steps[1].id, 'timezone');
  assert.equal(plan.steps[1].jumpTax, true);
});

test('clean 100/100 scan produces CLI verification + PNG scorecard step without unwanted upsell', () => {
  const s = baseScan();
  s.ip.timezone = 'America/New_York';
  s.timezone = 'America/New_York';
  const outcome = assess(s);
  const plan = buildActionPlan(outcome, s.ip.timezone);

  assert.equal(plan.isClean, true);
  assert.deepEqual(plan.hitRisks, []);
  assert.deepEqual(plan.priorityFixes, []);
  assert.deepEqual(plan.matchedTaxStates, ['DE', 'NH']);
  assert.equal(plan.steps.length, 1);
  assert.equal(plan.steps[0].id, 'clean');
  assert.equal(plan.steps[0].showScorecard, true);
  assert(plan.steps[0].cliCmd.includes('claude-env-check'));
});
