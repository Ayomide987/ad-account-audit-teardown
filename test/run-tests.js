'use strict';
const assert = require('node:assert');
const { parseCSV, toCSV, normaliseRows, REQUIRED } = require('../src/csv');
const { metrics } = require('../src/metrics');
const { generate } = require('../src/generator');
const { analyse } = require('../src/analysis');
const { markdownReport } = require('../src/report');
const { dashboardHTML } = require('../src/server');

let pass = 0, fail = 0; const failures = [];
function test(name, fn) {
  try { fn(); pass++; console.log('ok -', name); }
  catch (e) { fail++; failures.push(name + ': ' + e.message); console.log('FAIL -', name, '-', e.message); }
}
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// Hand-computed metrics: spend 1000, impr 50000, reach 25000, clicks 1000, conv 50, revenue 4000
test('metrics match hand-computed values', () => {
  const m = metrics([{ spend: 600, impressions: 30000, reach: 15000, clicks: 600, conversions: 30, revenue: 2400 },
                     { spend: 400, impressions: 20000, reach: 10000, clicks: 400, conversions: 20, revenue: 1600 }]);
  assert(close(m.ctr, 0.02)); assert(close(m.cpc, 1)); assert(close(m.cpm, 20));
  assert(close(m.cpa, 20)); assert(close(m.roas, 4)); assert(close(m.conversionRate, 0.05));
  assert(close(m.frequency, 2)); assert(close(m.aov, 80));
});
test('metrics handle zero denominators as null, not NaN/Infinity', () => {
  const m = metrics([{ spend: 100, impressions: 0, reach: 0, clicks: 0, conversions: 0, revenue: 0 }]);
  assert.strictEqual(m.ctr, null); assert.strictEqual(m.cpa, null); assert.strictEqual(m.roas, 0);
});
test('CSV parser: quoted commas, escaped quotes, CRLF, BOM', () => {
  const rows = parseCSV('\uFEFFa,b\r\n"Hello, world","say ""hi"""\r\nplain,2\r\n');
  assert.strictEqual(rows.length, 2);
  assert.strictEqual(rows[0].a, 'Hello, world'); assert.strictEqual(rows[0].b, 'say "hi"');
});
test('CSV parser: unterminated quote and ragged rows throw', () => {
  assert.throws(() => parseCSV('a,b\n"open,2'));
  assert.throws(() => parseCSV('a,b\n1,2,3'));
  assert.throws(() => parseCSV(''));
});
test('normaliseRows validates schema, dates and numbers', () => {
  const good = Object.fromEntries(REQUIRED.map(c => [c, 'x']));
  Object.assign(good, { date: '2025-01-01', spend: '10', impressions: '100', reach: '50', clicks: '5', conversions: '1', revenue: '80' });
  assert.strictEqual(normaliseRows([good])[0].spend, 10);
  assert.throws(() => normaliseRows([{ ...good, spend: '-5' }]), /non-negative/);
  assert.throws(() => normaliseRows([{ ...good, date: '01/01/2025' }]), /YYYY-MM-DD/);
  const missing = { ...good }; delete missing.revenue;
  assert.throws(() => normaliseRows([missing]), /Missing required column: revenue/);
});
test('generator is deterministic, seeded and sized 90 days x 14 ads', () => {
  const a = generate({ seed: 42 }), b = generate({ seed: 42 }), c = generate({ seed: 7 });
  assert.strictEqual(a.length, 1260);
  assert.deepStrictEqual(a[100], b[100]);
  assert.notDeepStrictEqual(a[100], c[100]);
  assert.strictEqual(new Set(a.map(r => r.date)).size, 90);
});
test('CSV round-trip preserves generated rows', () => {
  const rows = generate({ seed: 42, days: 3 });
  const back = normaliseRows(parseCSV(toCSV(rows, REQUIRED)));
  assert.strictEqual(back.length, rows.length);
  assert(close(back[0].spend, rows[0].spend));
});

const synthetic = analyse(generate({ seed: 42 }), { synthetic: true });
const ids = synthetic.findings.map(f => f.id);
for (const id of ['zero-conversion-spend', 'creative-fatigue', 'budget-concentration', 'winner-starved',
  'audience-overlap', 'retargeting-frequency', 'landing-mismatch', 'tracking-gap', 'weekend-waste', 'naming-structure']) {
  test(`detection rule fires on synthetic data: ${id}`, () => assert(ids.includes(id), `missing ${id}; got ${ids.join(',')}`));
}
test('every finding carries evidence numbers and a recommendation', () => {
  for (const f of synthetic.findings) {
    assert(f.evidence.length > 30 && /\d/.test(f.evidence), f.id);
    assert(f.recommendation.length > 30, f.id);
    if (f.impactMonthlyEstimate) assert(f.impactMonthlyEstimate.basis.length > 30, f.id);
  }
});
test('tracking gap is detected near the embedded break date', () => {
  const f = synthetic.findings.find(x => x.id === 'tracking-gap');
  assert(/2025-0[23]/.test(f.title), f.title);
});

// Clean control: two well-named campaigns, stable CTR/CVR, balanced budgets, low frequency.
function cleanRows() {
  const rows = [];
  const entities = [
    { platform: 'Meta', campaign: 'Meta_Prospecting_Broad_Sales', ad_set: 'Broad_25-44', ad: 'Fresh Hook A', audience: 'Broad prospecting 25-44', spend: 120, ctr: 0.02, cvr: 0.04 },
    { platform: 'Meta', campaign: 'Meta_Prospecting_Broad_Sales', ad_set: 'Broad_25-44', ad: 'Fresh Hook B', audience: 'Broad prospecting 25-44', spend: 110, ctr: 0.019, cvr: 0.04 },
    { platform: 'Meta', campaign: 'Meta_Retargeting_Sales', ad_set: 'Visitors_60d', ad: 'Reminder B', audience: 'Website visitors 60 days', spend: 90, ctr: 0.018, cvr: 0.05 },
    { platform: 'Google', campaign: 'Google_Search_Brand', ad_set: 'Brand_Exact', ad: 'Brand Ad', audience: 'Brand searchers', spend: 100, ctr: 0.07, cvr: 0.07 },
    { platform: 'Google', campaign: 'Google_Search_Generic', ad_set: 'Generic_Core', ad: 'Generic Ad', audience: 'Generic searchers', spend: 110, ctr: 0.04, cvr: 0.035 },
    { platform: 'Google', campaign: 'Google_PMax_Sales', ad_set: 'PMax_Core', ad: 'PMax Asset Group', audience: 'Performance Max', spend: 100, ctr: 0.015, cvr: 0.03 },
  ];
  for (let d = 0; d < 90; d++) {
    const date = new Date(Date.UTC(2025, 0, 1 + d)).toISOString().slice(0, 10);
    for (const e of entities) {
      const impressions = Math.round(e.spend / 10 * 1000);
      const clicks = Math.round(impressions * e.ctr);
      const conversions = Math.round(clicks * e.cvr * 10) / 10;
      rows.push({ date, platform: e.platform, campaign: e.campaign, ad_set: e.ad_set, ad: e.ad,
        objective: 'Sales', audience: e.audience, landing_page: '/collections/bestsellers',
        spend: e.spend, impressions, reach: Math.round(impressions / 1.5), clicks, conversions, revenue: conversions * 85 });
    }
  }
  return rows;
}
test('clean control dataset produces zero findings', () => {
  const clean = analyse(cleanRows(), { synthetic: true });
  assert.deepStrictEqual(clean.findings.map(f => f.id), []);
});
test('report is labelled fictional in every section header', () => {
  const md = markdownReport(synthetic);
  const headers = md.split('\n').filter(l => /^#{1,3} /.test(l));
  assert(headers.length >= 8);
  for (const h of headers) assert(/FICTIONAL/.test(h), h);
  assert(/not a guarantee/.test(md));
  assert(/30-60-90|Days 0/.test(md));
});
test('dashboard HTML labels fictional data and renders SVG charts', () => {
  const html = dashboardHTML(synthetic);
  assert(/FICTIONAL \/ SYNTHETIC DATA/.test(html));
  assert((html.match(/<svg/g) || []).length >= 2);
  assert(!/undefined|NaN/.test(html));
});
test('analysis JSON is synthetic-labelled with impact basis', () => {
  assert.strictEqual(synthetic.synthetic, true);
  assert(/FICTIONAL/.test(synthetic.disclaimer));
  assert(synthetic.totalMonthlyImpactEstimate.high >= synthetic.totalMonthlyImpactEstimate.low);
  assert(/not a forecast or guarantee/.test(synthetic.totalMonthlyImpactEstimate.basis));
});

console.log(`\n${pass} passed, ${fail} failed, ${pass + fail} total`);
if (fail) { console.log(failures.join('\n')); process.exit(1); }
