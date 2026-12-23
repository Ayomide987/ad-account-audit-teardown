'use strict';
// Dashboard over the synthetic sample. Node built-ins only, inline SVG charts.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { parseCSV, normaliseRows } = require('./csv');
const { analyse } = require('./analysis');
const { pct, money } = require('./metrics');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function barChart(items, value, label, color) {
  const max = Math.max(...items.map(value), 1), W = 720, H = items.length * 30 + 10;
  const bars = items.map((it, i) => {
    const w = Math.max(2, value(it) / max * 380), y = i * 30 + 6;
    return `<text x="0" y="${y + 14}" fill="#a7aec7" font-size="11">${esc(it.key.slice(0, 34))}</text>` +
      `<rect x="250" y="${y}" width="${w}" height="18" rx="4" fill="${color}"/>` +
      `<text x="${258 + w}" y="${y + 14}" fill="#eef1ff" font-size="11">${esc(label(it))}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">${bars}</svg>`;
}
function dashboardHTML(a) {
  const sevColor = { critical: '#ff5c5c', high: '#ff7a1a', medium: '#ffb01a', low: '#4da3ff' };
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ad Account Audit Teardown — FICTIONAL DATA</title><style>
body{margin:0;background:#07090f;color:#eef1ff;font:15px/1.6 system-ui,sans-serif}main{max-width:980px;margin:auto;padding:28px 20px}
.banner{background:#3a1c05;border:1px solid #ff7a1a;border-radius:12px;padding:14px 18px;font-weight:700}
.card{background:#0e1220;border:1px solid #232a47;border-radius:16px;padding:20px;margin:18px 0}table{width:100%;border-collapse:collapse;font-size:13px}
td,th{padding:7px 8px;border-bottom:1px solid #232a47;text-align:left}.muted{color:#a7aec7}.sev{font-weight:800;text-transform:uppercase;font-size:11px}
</style></head><body><main>
<div class="banner">FICTIONAL / SYNTHETIC DATA — invented brand and numbers for a portfolio lab. Not a real client account or real results.</div>
<h1>Ad Account Audit Teardown — Zuri Home Living (fictional)</h1>
<p class="muted">${a.period.from} → ${a.period.to} · ${a.period.days} days · ${a.period.rows} rows · Spend ${money(a.account.spend)} · ROAS ${a.account.roas?.toFixed(2)}× · CPA ${money(a.account.cpa)} · ${a.findings.length} findings · Estimated monthly impact ${money(a.totalMonthlyImpactEstimate.low)}–${money(a.totalMonthlyImpactEstimate.high)} (estimate, not a guarantee)</p>
<section class="card"><h2>Spend by campaign (fictional)</h2>${barChart(a.byCampaign, c => c.spend, c => money(c.spend), '#ff7a1a')}</section>
<section class="card"><h2>ROAS by campaign (fictional)</h2>${barChart(a.byCampaign.filter(c => c.roas != null), c => c.roas, c => c.roas.toFixed(2) + '×', '#4da3ff')}</section>
<section class="card"><h2>Findings (fictional data)</h2><table><tr><th>Severity</th><th>Finding</th><th>Evidence</th></tr>
${a.findings.map(f => `<tr><td class="sev" style="color:${sevColor[f.severity]}">${f.severity}</td><td><strong>${esc(f.title)}</strong><br><span class="muted">${esc(f.recommendation)}</span></td><td>${esc(f.evidence)}</td></tr>`).join('')}
</table></section>
<section class="card"><h2>Campaigns (fictional)</h2><table><tr><th>Campaign</th><th>Spend</th><th>CTR</th><th>CPA</th><th>ROAS</th></tr>
${a.byCampaign.map(c => `<tr><td>${esc(c.key)}</td><td>${money(c.spend)}</td><td>${pct(c.ctr, 2)}</td><td>${money(c.cpa)}</td><td>${c.roas == null ? 'n/a' : c.roas.toFixed(2) + '×'}</td></tr>`).join('')}
</table></section>
<footer class="muted">Ad Account Audit Teardown lab · Ayomide Titus Alonge, Ibadan, Nigeria · Synthetic data only</footer>
</main></body></html>`;
}
function createServer(csvPath = path.join(__dirname, '..', 'data', 'sample.csv')) {
  return http.createServer((req, res) => {
    try {
      const rows = normaliseRows(parseCSV(fs.readFileSync(csvPath, 'utf8')));
      const a = analyse(rows, { synthetic: true });
      if (req.url === '/api/report') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(a, null, 2)); }
      if (req.url === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, synthetic: true, findings: a.findings.length })); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(dashboardHTML(a));
    } catch (e) { res.writeHead(500, { 'content-type': 'text/plain' }); res.end('Error: ' + e.message); }
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 4179);
  createServer().listen(port, () => console.log(`Dashboard (FICTIONAL data): http://localhost:${port}`));
}
module.exports = { createServer, dashboardHTML };
