# Ad Account Audit Teardown: Zuri Home Living (fictional brand) — FICTIONAL / SYNTHETIC DATA

> **SYNTHETIC / FICTIONAL DATA: invented brand and numbers generated for a portfolio lab. Not a real client account, not real results.**

Period: 2025-01-01 to 2025-03-31 (90 days, 1260 rows). Currency: USD (fictional).

## Executive summary — FICTIONAL / SYNTHETIC DATA

Spend $120,880, revenue $225,002, ROAS 1.86×, CPA $47, CTR 1.42%, conversion rate 1.90%. 11 findings (2 critical). Estimated monthly impact of fixing the quantified findings: **$11,108–$23,853** — an estimate range for prioritisation, not a guarantee. Sum of per-finding estimate ranges. Ranges overlap and assume fixes are tested; this is a prioritisation aid, not a forecast or guarantee.

## Account metrics — FICTIONAL / SYNTHETIC DATA

| Scope | Spend | Impr. | Clicks | CTR | CPC | CPM | Conv. | CPA | Revenue | ROAS |
|---|---|---|---|---|---|---|---|---|---|---|
| Account | $120,880 | 9,639,105 | 136,595 | 1.42% | $0.88 | $13 | 2595.2 | $47 | $225,002 | 1.86× |
| Meta | $81,649 | 7,826,205 | 105,901 | 1.35% | $0.77 | $10 | 1893.9 | $43 | $163,955 | 2.01× |
| Google | $39,231 | 1,812,900 | 30,694 | 1.69% | $1.28 | $22 | 701.3 | $56 | $61,048 | 1.56× |

## Campaign table — FICTIONAL / SYNTHETIC DATA

| Campaign | Spend | Share | CTR | CPA | ROAS | Conv. |
|---|---|---|---|---|---|---|
| Meta · Meta_Prospecting_Broad_Sales | $27,409 | 22.7% | 1.36% | $32 | 2.75× | 869.3 |
| Google · Google_Search_Generic | $18,977 | 15.7% | 4.47% | $68 | 1.26× | 278.3 |
| Meta · Meta_Prospecting_Interests_Sales | $17,109 | 14.2% | 1.21% | $40 | 2.12× | 423.1 |
| Meta · Meta_LegacyCatalog_Sales | $14,274 | 11.8% | 0.80% | n/a | 0.00× | 0 |
| Meta · Meta_Retargeting_Sales | $11,668 | 9.7% | 1.19% | $23 | 3.95× | 514.7 |
| Google · Google_PMax_Sales | $10,836 | 9.0% | 1.00% | $75 | 1.12× | 144.1 |
| Meta · Meta_Prospecting_Discount_Sales | $7,122 | 5.9% | 3.48% | $92 | 0.76× | 77.6 |
| Google · Google_Search_Brand | $6,300 | 5.2% | 7.91% | $23 | 3.90× | 272.8 |
| Meta · Campaign 1 | $4,068 | 3.4% | 0.60% | $442 | 0.17× | 9.2 |
| Google · test_final_FINAL2 | $3,119 | 2.6% | 0.40% | $511 | 0.15× | 6.1 |

## Findings, prioritised — FICTIONAL / SYNTHETIC DATA

### 1. [CRITICAL] Campaign spending with zero conversions: Meta · Meta_LegacyCatalog_Sales — FICTIONAL / SYNTHETIC DATA

- **Category:** Budget
- **Evidence:** $14,274 spent (11.8% of account) over 90 days, 11,004 clicks, 0 conversions, 0 revenue.
- **Recommendation:** Pause today. Before any relaunch, verify the conversion event fires on the landing page, check product-feed/URL parameters, and restart at a capped test budget with a kill rule (e.g. pause at 2× target CPA with no conversion).
- **Estimated monthly impact:** $3,806–$4,758. Basis/assumptions: 80–100% of this campaign’s monthlyised spend is recoverable if paused; assumes no assisted conversions are being missed by attribution — verify in analytics first.

### 2. [CRITICAL] Likely tracking break from 2025-03-03 — FICTIONAL / SYNTHETIC DATA

- **Category:** Tracking
- **Evidence:** Conversions per click fell 60% (from 2.28% to 0.92%) in the 14 days from 2025-03-03, while click volume moved only 5%. Behaviour rarely steps like that; broken tags do.
- **Recommendation:** Audit the pixel/CAPI/GA4 events, consent-mode settings, checkout changes and domain verification around that date. Do not judge campaign performance across the break until tracking is reconciled with backend orders.

### 3. [HIGH] Creative fatigue: “Hero Video v1” — FICTIONAL / SYNTHETIC DATA

- **Category:** Creative
- **Evidence:** CTR fell from 1.68% (first 14 days) to 0.81% (last 14 days), a 52% decay, while still taking $32,359 (26.8% of account spend).
- **Recommendation:** Retire or rest the creative, ship 3–5 new angles/hooks, and move budget to fresh creative in steps (20–30% every few days) while watching CPA, not just CTR.
- **Estimated monthly impact:** $1,079–$3,236. Basis/assumptions: Estimate: restoring CTR toward early levels on 10–30% of this creative’s monthlyised spend. Creative response is uncertain — treat as a test budget, not a promise.

### 4. [HIGH] Budget concentrated in one creative: “Hero Video v1” — FICTIONAL / SYNTHETIC DATA

- **Category:** Budget
- **Evidence:** $32,359 = 26.8% of all spend sits in a single ad name across campaigns. One creative tiring or being disapproved puts a quarter of spend at risk.
- **Recommendation:** Cap any single creative at ~15% of spend, build a creative pipeline (new hooks weekly), and separate prospecting creative tests from scaling campaigns.

### 5. [HIGH] Winning ad starved of budget: “Cart Offer - 10% Back” — FICTIONAL / SYNTHETIC DATA

- **Category:** Budget
- **Evidence:** ROAS 8.69× vs account 1.86×, CPA $11 vs $47, but only $3,602 (3.0% of spend).
- **Recommendation:** Duplicate into a scaling ad set, raise budget 20–30% every 2–3 days while CPA holds, and produce 3 variants of the same angle before fatigue sets in.
- **Estimated monthly impact:** $2,401–$6,003. Basis/assumptions: Estimate of additional monthly revenue if spend scales 3–6× at 50–80% of current ROAS. Scaling usually decays efficiency — the range assumes that decay.

### 6. [HIGH] Winning ad starved of budget: “UGC Winner - Morning Routine” — FICTIONAL / SYNTHETIC DATA

- **Category:** Budget
- **Evidence:** ROAS 8.81× vs account 1.86×, CPA $10 vs $47, but only $2,225 (1.8% of spend).
- **Recommendation:** Duplicate into a scaling ad set, raise budget 20–30% every 2–3 days while CPA holds, and produce 3 variants of the same angle before fatigue sets in.
- **Estimated monthly impact:** $1,483–$3,709. Basis/assumptions: Estimate of additional monthly revenue if spend scales 3–6× at 50–80% of current ROAS. Scaling usually decays efficiency — the range assumes that decay.

### 7. [HIGH] Landing-page mismatch: Meta · Meta_Prospecting_Discount_Sales · DealSeekers — FICTIONAL / SYNTHETIC DATA

- **Category:** Landing page
- **Evidence:** CTR 3.48% is over 2× the ad-set median (1.21%), but conversion rate 0.33% is under 40% of the median (1.80%). Landing page: /collections/full-price. The ad promises something the page does not deliver.
- **Recommendation:** Align the landing page headline, offer and price with the ad, or rewrite the ad to match the page. Check load speed and mobile checkout on that URL before spending more.
- **Estimated monthly impact:** $475–$1,187. Basis/assumptions: Estimate: 20–50% of this segment’s monthlyised spend is wasted until message match is fixed.

### 8. [MEDIUM] Broad and narrow prospecting overlapping on Meta — FICTIONAL / SYNTHETIC DATA

- **Category:** Audience
- **Evidence:** 4 prospecting ad sets on Meta mix broad and narrow-interest audiences, spending $65,913 (54.5% of account). They compete in the same auctions and fragment learning.
- **Recommendation:** Consolidate into one broad prospecting campaign with creative-led segmentation; keep narrow interests only as a controlled test with exclusions, or kill them.
- **Estimated monthly impact:** $1,099–$3,296. Basis/assumptions: Estimate: 5–15% efficiency gain on overlapping prospecting spend from consolidation. Verify with a geo or campaign split test.

### 9. [MEDIUM] Retargeting frequency too high: Meta · Meta_Retargeting_Sales · Visitors_180d — FICTIONAL / SYNTHETIC DATA

- **Category:** Audience
- **Evidence:** Frequency proxy (impressions ÷ reach) is 6.2× on $8,066 spend, CTR 0.85%. The same people are seeing the ad repeatedly.
- **Recommendation:** Shorten the window (e.g. 180d → 60d), cap frequency where the platform allows, exclude recent purchasers, and rotate creative by funnel stage.
- **Estimated monthly impact:** $269–$672. Basis/assumptions: Estimate: 10–25% of this ad set’s monthlyised spend is repeat exposure with diminishing returns.

### 10. [MEDIUM] Weekend waste: Google · Google_Search_Generic — FICTIONAL / SYNTHETIC DATA

- **Category:** Budget
- **Evidence:** Weekend CPA $140 vs weekday $51 (2.7× worse) on $7,444 weekend spend.
- **Recommendation:** Apply ad scheduling or weekend bid/budget reductions, then re-test: some brands genuinely sell at weekends, so confirm with revenue by day before cutting hard.
- **Estimated monthly impact:** $496–$993. Basis/assumptions: Estimate: shifting 20–40% of weekend spend to weekdays at weekday CPA.

### 11. [LOW] Naming and structure hygiene — FICTIONAL / SYNTHETIC DATA

- **Category:** Structure
- **Evidence:** 2 campaign(s) break a readable naming convention (Meta · Campaign 1; Google · test_final_FINAL2), spending $7,187 combined. Unnamed campaigns are usually unowned campaigns.
- **Recommendation:** Adopt Platform_Funnel_Audience_Objective naming, archive tests with end dates, and assign an owner to every live campaign.

## 30-60-90 day plan — FICTIONAL / SYNTHETIC DATA

### Days 0–30: stop the bleeding — FICTIONAL / SYNTHETIC DATA

- Fix tracking and reconcile with backend orders
- Pause zero-conversion spend; apply kill rules
- Retire fatigued creative, ship 3–5 new hooks
- Scale the winning ad in controlled steps
- Fix landing-page message match

### Days 31–60: restructure — FICTIONAL / SYNTHETIC DATA

- Consolidate overlapping prospecting
- Frequency caps and purchaser exclusions in retargeting
- Weekend/daypart scheduling test
- Naming convention + campaign ownership
- Creative testing cadence (weekly hooks, kill/scale rules)

### Days 61–90: prove and scale — FICTIONAL / SYNTHETIC DATA

- Incrementality or geo split test on prospecting
- Budget reallocation by marginal CPA, not average ROAS
- Landing-page A/B tests on top 3 URLs
- Monthly teardown ritual with the same rules as this report

## Method and limitations — FICTIONAL / SYNTHETIC DATA

Rules-based teardown of a CSV export: structure, tracking, creative, audience, budget and landing page. No platform API access, so no auction insights, quality diagnostics or audience-overlap tool data. Attribution is whatever the export says — platform-reported conversions overstate incrementality, and revenue here is fictional. Impact figures are estimate ranges with stated assumptions, never guarantees. Frequency is an impressions÷reach proxy from aggregated rows.

---
Generated by the Ad Account Audit Teardown lab (synthetic data). Author: Ayomide Titus Alonge, Ibadan, Nigeria. — FICTIONAL / SYNTHETIC DATA
