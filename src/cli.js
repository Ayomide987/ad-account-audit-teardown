'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { parseCSV, toCSV, normaliseRows, REQUIRED } = require('./csv');
const { generate } = require('./generator');
const { analyse } = require('./analysis');
const { markdownReport } = require('./report');
const root = path.join(__dirname, '..');
const cmd = process.argv[2] || 'all';
if (cmd === 'generate' || cmd === 'all') {
  const rows = generate({ seed: 42, days: 90 });
  fs.mkdirSync(path.join(root, 'data'), { recursive: true });
  fs.writeFileSync(path.join(root, 'data', 'sample.csv'), toCSV(rows, REQUIRED));
  console.log(`Wrote data/sample.csv — ${rows.length} rows (SYNTHETIC / FICTIONAL)`);
}
if (cmd === 'analyze' || cmd === 'all') {
  const input = process.argv[3] || path.join(root, 'data', 'sample.csv');
  const synthetic = !process.argv[3];
  const rows = normaliseRows(parseCSV(fs.readFileSync(input, 'utf8')));
  const a = analyse(rows, { synthetic });
  fs.writeFileSync(path.join(root, 'TEARDOWN-REPORT.md'), markdownReport(a));
  fs.writeFileSync(path.join(root, 'report.json'), JSON.stringify(a, null, 2) + '\n');
  console.log(`Analysed ${rows.length} rows: ${a.findings.length} findings. Wrote TEARDOWN-REPORT.md and report.json${synthetic ? ' (FICTIONAL data)' : ''}.`);
}
