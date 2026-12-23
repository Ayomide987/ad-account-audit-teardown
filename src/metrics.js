'use strict';
const sum = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
function metrics(rows) {
  const spend = sum(rows, 'spend'), impressions = sum(rows, 'impressions'), reach = sum(rows, 'reach');
  const clicks = sum(rows, 'clicks'), conversions = sum(rows, 'conversions'), revenue = sum(rows, 'revenue');
  const div = (a, b) => (b > 0 ? a / b : null);
  return {
    rowCount: rows.length, spend, impressions, reach, clicks, conversions, revenue,
    ctr: div(clicks, impressions), cpc: div(spend, clicks), cpm: impressions ? spend / impressions * 1000 : null,
    cpa: div(spend, conversions), roas: div(revenue, spend), conversionRate: div(conversions, clicks),
    frequency: div(impressions, reach), aov: div(revenue, conversions),
  };
}
function groupBy(rows, keyFn) {
  const map = new Map();
  for (const r of rows) { const k = keyFn(r); if (!map.has(k)) map.set(k, []); map.get(k).push(r); }
  return [...map.entries()].map(([key, rs]) => ({ key, rows: rs, ...metrics(rs) }))
    .sort((a, b) => b.spend - a.spend);
}
const pct = (v, d = 1) => v == null ? 'n/a' : (v * 100).toFixed(d) + '%';
const money = v => v == null ? 'n/a' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: Math.abs(v) < 10 ? 2 : 0, maximumFractionDigits: Math.abs(v) < 10 ? 2 : 0 });
const round = (v, d = 2) => v == null ? null : Math.round(v * 10 ** d) / 10 ** d;
module.exports = { sum, metrics, groupBy, pct, money, round };
