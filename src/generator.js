'use strict';
// SYNTHETIC DATA GENERATOR — every brand, campaign and number here is invented.
// It exists so the audit method can be tested end to end without touching a real ad account.
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
// Embedded problems are deliberate and labelled in `problem` for the README/tests.
const ENTITIES = [
  { platform: 'Meta', campaign: 'Meta_Prospecting_Broad_Sales', ad_set: 'Broad_25-44', ad: 'Hero Video v1', objective: 'Sales', audience: 'Broad prospecting 25-44', landing_page: '/collections/bestsellers', spend: 220, ctrStart: 0.018, ctrEnd: 0.007, cvr: 0.025, aov: 85, freq: 1.8, problem: 'fatigued creative holding most prospecting budget' },
  { platform: 'Meta', campaign: 'Meta_Prospecting_Broad_Sales', ad_set: 'Broad_25-44', ad: 'UGC Winner - Morning Routine', objective: 'Sales', audience: 'Broad prospecting 25-44', landing_page: '/products/morning-set', spend: 25, ctrStart: 0.028, ctrEnd: 0.027, cvr: 0.045, aov: 92, freq: 1.4, problem: 'winning ad starved of budget' },
  { platform: 'Meta', campaign: 'Meta_Prospecting_Broad_Sales', ad_set: 'Broad_25-44', ad: 'Static Product Shot', objective: 'Sales', audience: 'Broad prospecting 25-44', landing_page: '/collections/bestsellers', spend: 60, ctrStart: 0.012, ctrEnd: 0.011, cvr: 0.03, aov: 85, freq: 1.6 },
  { platform: 'Meta', campaign: 'Meta_Prospecting_Interests_Sales', ad_set: 'Interest_HomeDecor', ad: 'Hero Video v1', objective: 'Sales', audience: 'Narrow interest prospecting - home decor', landing_page: '/collections/bestsellers', spend: 140, ctrStart: 0.016, ctrEnd: 0.008, cvr: 0.024, aov: 85, freq: 2.1, problem: 'broad vs narrow audience overlap + same fatigued creative' },
  { platform: 'Meta', campaign: 'Meta_Prospecting_Interests_Sales', ad_set: 'Interest_HomeDecor', ad: 'Carousel - Room by Room', objective: 'Sales', audience: 'Narrow interest prospecting - home decor', landing_page: '/collections/rooms', spend: 50, ctrStart: 0.013, ctrEnd: 0.012, cvr: 0.028, aov: 88, freq: 1.7 },
  { platform: 'Meta', campaign: 'Meta_Retargeting_Sales', ad_set: 'Visitors_180d', ad: 'Reminder - Still Thinking?', objective: 'Sales', audience: 'Website visitors 180 days', landing_page: '/collections/bestsellers', spend: 90, ctrStart: 0.009, ctrEnd: 0.008, cvr: 0.035, aov: 80, freq: 6.2, problem: 'high-frequency retargeting' },
  { platform: 'Meta', campaign: 'Meta_Retargeting_Sales', ad_set: 'CartAbandoners_30d', ad: 'Cart Offer - 10% Back', objective: 'Sales', audience: 'Cart abandoners 30 days', landing_page: '/cart', spend: 40, ctrStart: 0.02, ctrEnd: 0.019, cvr: 0.06, aov: 95, freq: 3.0 },
  { platform: 'Meta', campaign: 'Meta_LegacyCatalog_Sales', ad_set: 'Catalog_AllProducts', ad: 'Catalog Feed - All SKUs', objective: 'Sales', audience: 'Broad prospecting catalogue', landing_page: '/collections/all', spend: 160, ctrStart: 0.008, ctrEnd: 0.008, cvr: 0, aov: 0, freq: 1.9, problem: 'campaign eating spend with zero conversions' },
  { platform: 'Meta', campaign: 'Meta_Prospecting_Discount_Sales', ad_set: 'DealSeekers', ad: '70% Off Everything Banner', objective: 'Sales', audience: 'Deal seekers prospecting', landing_page: '/collections/full-price', spend: 80, ctrStart: 0.035, ctrEnd: 0.034, cvr: 0.004, aov: 70, freq: 1.5, problem: 'landing-page mismatch: discount promise, full-price page' },
  { platform: 'Google', campaign: 'Google_Search_Brand', ad_set: 'Brand_Exact', ad: 'Brand - Official Store', objective: 'Sales', audience: 'Brand searchers', landing_page: '/', spend: 70, cpm: 120, ctrStart: 0.08, ctrEnd: 0.079, cvr: 0.08, aov: 90, freq: 1.1 },
  { platform: 'Google', campaign: 'Google_Search_Generic', ad_set: 'Generic_HomeGoods', ad: 'Home Goods - Free Delivery', objective: 'Sales', audience: 'Generic searchers', landing_page: '/collections/bestsellers', spend: 180, cpm: 55, ctrStart: 0.045, ctrEnd: 0.044, cvr: 0.03, aov: 86, freq: 1.1, weekendSpend: 1.6, weekendCvr: 0.35, problem: 'weekend spend waste' },
  { platform: 'Google', campaign: 'Google_PMax_Sales', ad_set: 'PMax_AllProducts', ad: 'PMax Asset Group 1', objective: 'Sales', audience: 'Performance Max', landing_page: '/collections/all', spend: 120, cpm: 12, ctrStart: 0.01, ctrEnd: 0.01, cvr: 0.02, aov: 84, freq: 1.6 },
  { platform: 'Meta', campaign: 'Campaign 1', ad_set: 'Ad set 1', ad: 'Untitled ad', objective: 'Traffic', audience: 'Unknown', landing_page: '/', spend: 45, ctrStart: 0.006, ctrEnd: 0.006, cvr: 0.005, aov: 75, freq: 1.5, problem: 'broken naming / unowned legacy structure' },
  { platform: 'Google', campaign: 'test_final_FINAL2', ad_set: 'display test', ad: 'Banner 300x250', objective: 'Traffic', audience: 'Display placements', landing_page: '/', spend: 35, cpm: 6, ctrStart: 0.004, ctrEnd: 0.004, cvr: 0.003, aov: 75, freq: 2.4, problem: 'broken naming / test campaign left running' },
];
const TRACKING_GAP_DAY = 61; // conversions reported drop from this day (index), clicks do not
function generate({ seed = 42, days = 90, start = '2025-01-01' } = {}) {
  const rnd = mulberry32(seed);
  const rows = [];
  const startDate = new Date(start + 'T00:00:00Z');
  for (let d = 0; d < days; d++) {
    const date = new Date(startDate.getTime() + d * 86400000);
    const iso = date.toISOString().slice(0, 10);
    const weekend = [0, 6].includes(date.getUTCDay());
    for (const e of ENTITIES) {
      const noise = 0.9 + rnd() * 0.2;
      let spend = e.spend * noise;
      if (weekend && e.weekendSpend) spend *= e.weekendSpend;
      const ctr = e.ctrStart + (e.ctrEnd - e.ctrStart) * (days === 1 ? 0 : d / (days - 1));
      const cpm = (e.cpm || 10.5) * (0.9 + rnd() * 0.2);
      const impressions = Math.round(spend / cpm * 1000);
      const clicks = Math.max(0, Math.round(impressions * ctr * (0.92 + rnd() * 0.16)));
      let cvr = e.cvr;
      if (weekend && e.weekendCvr) cvr *= e.weekendCvr;
      let conversions = clicks * cvr * (0.9 + rnd() * 0.2);
      if (d >= TRACKING_GAP_DAY) conversions *= 0.4; // tracking gap: reporting breaks, behaviour does not
      conversions = Math.round(conversions * 10) / 10;
      const revenue = Math.round(conversions * e.aov * 100) / 100;
      rows.push({
        date: iso, platform: e.platform, campaign: e.campaign, ad_set: e.ad_set, ad: e.ad,
        objective: e.objective, audience: e.audience, landing_page: e.landing_page,
        spend: Math.round(spend * 100) / 100, impressions,
        reach: Math.max(1, Math.round(impressions / e.freq)), clicks, conversions, revenue,
      });
    }
  }
  return rows;
}
module.exports = { generate, ENTITIES, TRACKING_GAP_DAY, mulberry32 };
