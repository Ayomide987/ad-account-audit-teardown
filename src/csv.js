'use strict';
// Minimal RFC4180-style CSV parser (quoted fields, escaped quotes, CRLF).
function parseCSV(text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('CSV input is empty');
  const rows = []; let row = [], field = '', inQuotes = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') { if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += c;
  }
  if (inQuotes) throw new Error('Unterminated quoted field in CSV');
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1).filter(r => r.some(v => v.trim() !== '')).map((r, idx) => {
    if (r.length !== headers.length) throw new Error(`CSV row ${idx + 2} has ${r.length} fields, expected ${headers.length}`);
    const o = {}; headers.forEach((h, i) => { o[h] = r[i].trim(); }); return o;
  });
}
function toCSV(rows, headers) {
  const esc = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\n') + '\n';
}
const NUMERIC = ['spend', 'impressions', 'reach', 'clicks', 'conversions', 'revenue'];
const REQUIRED = ['date', 'platform', 'campaign', 'ad_set', 'ad', 'objective', 'audience', 'landing_page', ...NUMERIC];
function normaliseRows(raw) {
  if (!raw.length) throw new Error('CSV has a header but no data rows');
  for (const col of REQUIRED) if (!(col in raw[0])) throw new Error(`Missing required column: ${col}`);
  return raw.map((r, i) => {
    const o = { ...r };
    for (const col of NUMERIC) {
      o[col] = Number(String(r[col]).replace(/[$,]/g, ''));
      if (!Number.isFinite(o[col]) || o[col] < 0) throw new Error(`Row ${i + 2}: ${col} must be a non-negative number`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || Number.isNaN(Date.parse(r.date))) throw new Error(`Row ${i + 2}: date must be YYYY-MM-DD`);
    return o;
  });
}
module.exports = { parseCSV, toCSV, normaliseRows, REQUIRED };
