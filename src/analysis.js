'use strict';
const { metrics, groupBy, pct, money, round } = require('./metrics');

const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };

function analyse(rows, { synthetic = true } = {}) {
  const account = metrics(rows);
  const dates = [...new Set(rows.map(r => r.date))].sort();
  const days = dates.length;
  const monthly = v => v * 30 / Math.max(days, 1); // scale observed spend to a 30-day month
  const byCampaign = groupBy(rows, r => `${r.platform} · ${r.campaign}`);
  const byAdSet = groupBy(rows, r => `${r.platform} · ${r.campaign} · ${r.ad_set}`);
  const byAd = groupBy(rows, r => r.ad);
  const byPlatform = groupBy(rows, r => r.platform);
  const findings = [];
  const add = f => findings.push({ impactMonthlyEstimate: null, ...f });

  // 1. Spend with zero conversions
  for (const c of byCampaign) {
    if (c.conversions === 0 && c.spend > account.spend * 0.03) {
      add({ id: 'zero-conversion-spend', severity: 'critical', category: 'Budget',
        title: `Campaign spending with zero conversions: ${c.key}`,
        evidence: `${money(c.spend)} spent (${pct(c.spend / account.spend)} of account) over ${days} days, ${c.clicks.toLocaleString()} clicks, 0 conversions, 0 revenue.`,
        recommendation: 'Pause today. Before any relaunch, verify the conversion event fires on the landing page, check product-feed/URL parameters, and restart at a capped test budget with a kill rule (e.g. pause at 2× target CPA with no conversion).',
        impactMonthlyEstimate: { low: round(monthly(c.spend) * 0.8), high: round(monthly(c.spend)), basis: '80–100% of this campaign’s monthlyised spend is recoverable if paused; assumes no assisted conversions are being missed by attribution — verify in analytics first.' } });
    }
  }

  // 2. Creative fatigue: CTR decay first 14 vs last 14 days, per ad name
  const first14 = new Set(dates.slice(0, 14)), last14 = new Set(dates.slice(-14));
  for (const ad of byAd) {
    const early = metrics(ad.rows.filter(r => first14.has(r.date)));
    const late = metrics(ad.rows.filter(r => last14.has(r.date)));
    if (early.ctr && late.ctr && ad.spend > account.spend * 0.05) {
      const decay = 1 - late.ctr / early.ctr;
      if (decay > 0.35) {
        add({ id: 'creative-fatigue', severity: 'high', category: 'Creative',
          title: `Creative fatigue: “${ad.key}”`,
          evidence: `CTR fell from ${pct(early.ctr, 2)} (first 14 days) to ${pct(late.ctr, 2)} (last 14 days), a ${pct(decay, 0)} decay, while still taking ${money(ad.spend)} (${pct(ad.spend / account.spend)} of account spend).`,
          recommendation: 'Retire or rest the creative, ship 3–5 new angles/hooks, and move budget to fresh creative in steps (20–30% every few days) while watching CPA, not just CTR.',
          impactMonthlyEstimate: { low: round(monthly(ad.spend) * 0.1), high: round(monthly(ad.spend) * 0.3), basis: 'Estimate: restoring CTR toward early levels on 10–30% of this creative’s monthlyised spend. Creative response is uncertain — treat as a test budget, not a promise.' } });
      }
    }
  }

  // 3. Budget concentration in one creative
  const topAd = byAd[0];
  if (topAd && topAd.spend / account.spend > 0.2) {
    add({ id: 'budget-concentration', severity: 'high', category: 'Budget',
      title: `Budget concentrated in one creative: “${topAd.key}”`,
      evidence: `${money(topAd.spend)} = ${pct(topAd.spend / account.spend)} of all spend sits in a single ad name across campaigns. One creative tiring or being disapproved puts a quarter of spend at risk.`,
      recommendation: 'Cap any single creative at ~15% of spend, build a creative pipeline (new hooks weekly), and separate prospecting creative tests from scaling campaigns.',
      impactMonthlyEstimate: null });
  }

  // 4. Winning ad starved of budget
  for (const ad of byAd) {
    if (ad.roas && account.roas && ad.roas > account.roas * 1.8 && ad.spend / account.spend < 0.03 && ad.conversions >= 10) {
      add({ id: 'winner-starved', severity: 'high', category: 'Budget',
        title: `Winning ad starved of budget: “${ad.key}”`,
        evidence: `ROAS ${ad.roas.toFixed(2)}× vs account ${account.roas.toFixed(2)}×, CPA ${money(ad.cpa)} vs ${money(account.cpa)}, but only ${money(ad.spend)} (${pct(ad.spend / account.spend)} of spend).`,
        recommendation: 'Duplicate into a scaling ad set, raise budget 20–30% every 2–3 days while CPA holds, and produce 3 variants of the same angle before fatigue sets in.',
        impactMonthlyEstimate: { low: round(monthly(ad.spend) * 2), high: round(monthly(ad.spend) * 5), basis: 'Estimate of additional monthly revenue if spend scales 3–6× at 50–80% of current ROAS. Scaling usually decays efficiency — the range assumes that decay.' } });
    }
  }

  // 5. Broad vs narrow audience overlap (same platform, both prospecting)
  const prospecting = byAdSet.filter(s => /prospecting/i.test(s.rows[0].audience));
  const platforms = [...new Set(prospecting.map(s => s.rows[0].platform))];
  for (const p of platforms) {
    const sets = prospecting.filter(s => s.rows[0].platform === p);
    const hasBroad = sets.some(s => /broad/i.test(s.rows[0].audience));
    const hasNarrow = sets.some(s => /narrow|interest/i.test(s.rows[0].audience));
    const spend = sets.reduce((a, s) => a + s.spend, 0);
    if (hasBroad && hasNarrow && spend > account.spend * 0.15) {
      add({ id: 'audience-overlap', severity: 'medium', category: 'Audience',
        title: `Broad and narrow prospecting overlapping on ${p}`,
        evidence: `${sets.length} prospecting ad sets on ${p} mix broad and narrow-interest audiences, spending ${money(spend)} (${pct(spend / account.spend)} of account). They compete in the same auctions and fragment learning.`,
        recommendation: 'Consolidate into one broad prospecting campaign with creative-led segmentation; keep narrow interests only as a controlled test with exclusions, or kill them.',
        impactMonthlyEstimate: { low: round(monthly(spend) * 0.05), high: round(monthly(spend) * 0.15), basis: 'Estimate: 5–15% efficiency gain on overlapping prospecting spend from consolidation. Verify with a geo or campaign split test.' } });
    }
  }

  // 6. High-frequency retargeting
  for (const s of byAdSet) {
    if (/retarget|visitor|abandon/i.test(s.rows[0].audience) && s.frequency > 4) {
      add({ id: 'retargeting-frequency', severity: 'medium', category: 'Audience',
        title: `Retargeting frequency too high: ${s.key}`,
        evidence: `Frequency proxy (impressions ÷ reach) is ${s.frequency.toFixed(1)}× on ${money(s.spend)} spend, CTR ${pct(s.ctr, 2)}. The same people are seeing the ad repeatedly.`,
        recommendation: 'Shorten the window (e.g. 180d → 60d), cap frequency where the platform allows, exclude recent purchasers, and rotate creative by funnel stage.',
        impactMonthlyEstimate: { low: round(monthly(s.spend) * 0.1), high: round(monthly(s.spend) * 0.25), basis: 'Estimate: 10–25% of this ad set’s monthlyised spend is repeat exposure with diminishing returns.' } });
    }
  }

  // 7. Landing-page mismatch: high CTR, very low conversion rate
  const medCtr = median(byAdSet.filter(s => s.impressions > 1000).map(s => s.ctr));
  const medCvr = median(byAdSet.filter(s => s.clicks > 100).map(s => s.conversionRate));
  for (const s of byAdSet) {
    if (medCtr && medCvr && s.ctr > medCtr * 2 && s.conversionRate < medCvr * 0.4 && s.spend > account.spend * 0.02) {
      add({ id: 'landing-mismatch', severity: 'high', category: 'Landing page',
        title: `Landing-page mismatch: ${s.key}`,
        evidence: `CTR ${pct(s.ctr, 2)} is over 2× the ad-set median (${pct(medCtr, 2)}), but conversion rate ${pct(s.conversionRate, 2)} is under 40% of the median (${pct(medCvr, 2)}). Landing page: ${s.rows[0].landing_page}. The ad promises something the page does not deliver.`,
        recommendation: 'Align the landing page headline, offer and price with the ad, or rewrite the ad to match the page. Check load speed and mobile checkout on that URL before spending more.',
        impactMonthlyEstimate: { low: round(monthly(s.spend) * 0.2), high: round(monthly(s.spend) * 0.5), basis: 'Estimate: 20–50% of this segment’s monthlyised spend is wasted until message match is fixed.' } });
    }
  }

  // 8. Tracking gap: step change in conversions-per-click while clicks stay stable
  let bestGap = null;
  for (let i = 14; i < dates.length - 13; i++) {
    const before = metrics(rows.filter(r => dates.slice(i - 14, i).includes(r.date)));
    const after = metrics(rows.filter(r => dates.slice(i, i + 14).includes(r.date)));
    if (before.conversionRate && after.conversionRate && before.clicks > 0) {
      const drop = 1 - after.conversionRate / before.conversionRate;
      const clickChange = Math.abs(after.clicks / before.clicks - 1);
      if (drop > 0.35 && clickChange < 0.25 && (!bestGap || drop > bestGap.drop)) {
        bestGap = { date: dates[i], drop, before, after, clickChange };
      }
    }
  }
  if (bestGap) {
    add({ id: 'tracking-gap', severity: 'critical', category: 'Tracking',
      title: `Likely tracking break from ${bestGap.date}`,
      evidence: `Conversions per click fell ${pct(bestGap.drop, 0)} (from ${pct(bestGap.before.conversionRate, 2)} to ${pct(bestGap.after.conversionRate, 2)}) in the 14 days from ${bestGap.date}, while click volume moved only ${pct(bestGap.clickChange, 0)}. Behaviour rarely steps like that; broken tags do.`,
      recommendation: 'Audit the pixel/CAPI/GA4 events, consent-mode settings, checkout changes and domain verification around that date. Do not judge campaign performance across the break until tracking is reconciled with backend orders.',
      impactMonthlyEstimate: null });
  }

  // 9. Weekend waste
  const isWeekend = r => [0, 6].includes(new Date(r.date + 'T00:00:00Z').getUTCDay());
  for (const c of byCampaign) {
    const wk = metrics(c.rows.filter(isWeekend)), wd = metrics(c.rows.filter(r => !isWeekend(r)));
    if (wk.cpa && wd.cpa && wk.spend > account.spend * 0.03 && wk.cpa > wd.cpa * 1.8) {
      add({ id: 'weekend-waste', severity: 'medium', category: 'Budget',
        title: `Weekend waste: ${c.key}`,
        evidence: `Weekend CPA ${money(wk.cpa)} vs weekday ${money(wd.cpa)} (${(wk.cpa / wd.cpa).toFixed(1)}× worse) on ${money(wk.spend)} weekend spend.`,
        recommendation: 'Apply ad scheduling or weekend bid/budget reductions, then re-test: some brands genuinely sell at weekends, so confirm with revenue by day before cutting hard.',
        impactMonthlyEstimate: { low: round(monthly(wk.spend) * 0.2), high: round(monthly(wk.spend) * 0.4), basis: 'Estimate: shifting 20–40% of weekend spend to weekdays at weekday CPA.' } });
    }
  }

  // 10. Naming / structure hygiene
  const badNames = byCampaign.filter(c => /(^|\s)(campaign 1|test|untitled|final_final|ad set 1)/i.test(c.key) || !/_/.test(c.key.split('· ')[1] || ''));
  if (badNames.length) {
    const spend = badNames.reduce((a, c) => a + c.spend, 0);
    add({ id: 'naming-structure', severity: 'low', category: 'Structure',
      title: 'Naming and structure hygiene',
      evidence: `${badNames.length} campaign(s) break a readable naming convention (${badNames.map(c => c.key).join('; ')}), spending ${money(spend)} combined. Unnamed campaigns are usually unowned campaigns.`,
      recommendation: 'Adopt Platform_Funnel_Audience_Objective naming, archive tests with end dates, and assign an owner to every live campaign.',
      impactMonthlyEstimate: null });
  }

  // 11. Fragmentation: many tiny ad sets
  const tiny = byAdSet.filter(s => s.spend / account.spend < 0.01);
  if (byAdSet.length >= 10 && tiny.length >= 3) {
    add({ id: 'fragmentation', severity: 'low', category: 'Structure',
      title: 'Budget fragmented across too many ad sets',
      evidence: `${byAdSet.length} ad sets, ${tiny.length} of them under 1% of spend each. Fragmentation starves learning and makes results unreadable.`,
      recommendation: 'Consolidate to fewer, larger ad sets per funnel stage; keep tests time-boxed with a minimum spend threshold.',
      impactMonthlyEstimate: null });
  }

  const sevRank = { critical: 0, high: 1, medium: 2, low: 3 };
  findings.sort((a, b) => sevRank[a.severity] - sevRank[b.severity]);
  const totalImpact = findings.reduce((a, f) => f.impactMonthlyEstimate
    ? { low: a.low + f.impactMonthlyEstimate.low, high: a.high + f.impactMonthlyEstimate.high } : a, { low: 0, high: 0 });

  const strip = list => list.map(({ rows: _r, ...rest }) => ({
    ...rest, ctr: round(rest.ctr, 4), cpc: round(rest.cpc), cpm: round(rest.cpm), cpa: round(rest.cpa),
    roas: round(rest.roas), conversionRate: round(rest.conversionRate, 4), frequency: round(rest.frequency),
    spend: round(rest.spend), revenue: round(rest.revenue), conversions: round(rest.conversions, 1),
  }));
  return {
    synthetic, disclaimer: synthetic
      ? 'SYNTHETIC / FICTIONAL DATA: invented brand and numbers generated for a portfolio lab. Not a real client account, not real results.'
      : 'Analysis of a user-supplied export. Estimates are estimates, not guarantees.',
    period: { from: dates[0], to: dates[dates.length - 1], days, rows: rows.length },
    account: strip([{ key: 'Account', rows, ...account }])[0],
    byPlatform: strip(byPlatform), byCampaign: strip(byCampaign), byAdSet: strip(byAdSet), byAd: strip(byAd),
    findings, totalMonthlyImpactEstimate: { low: round(totalImpact.low), high: round(totalImpact.high), basis: 'Sum of per-finding estimate ranges. Ranges overlap and assume fixes are tested; this is a prioritisation aid, not a forecast or guarantee.' },
    plan30_60_90: {
      days0_30: ['Fix tracking and reconcile with backend orders', 'Pause zero-conversion spend; apply kill rules', 'Retire fatigued creative, ship 3–5 new hooks', 'Scale the winning ad in controlled steps', 'Fix landing-page message match'],
      days31_60: ['Consolidate overlapping prospecting', 'Frequency caps and purchaser exclusions in retargeting', 'Weekend/daypart scheduling test', 'Naming convention + campaign ownership', 'Creative testing cadence (weekly hooks, kill/scale rules)'],
      days61_90: ['Incrementality or geo split test on prospecting', 'Budget reallocation by marginal CPA, not average ROAS', 'Landing-page A/B tests on top 3 URLs', 'Monthly teardown ritual with the same rules as this report'],
    },
  };
}
module.exports = { analyse };
