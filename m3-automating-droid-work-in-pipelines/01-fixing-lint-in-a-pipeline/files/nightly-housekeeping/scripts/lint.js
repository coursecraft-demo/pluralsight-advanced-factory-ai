import { readdirSync, readFileSync } from 'node:fs';
let failures = 0;
for (const f of readdirSync('src')) {
  readFileSync(`src/${f}`, 'utf8').split('\n').forEach((line, i) => {
    if (/\s+$/.test(line)) { console.log(`src/${f}:${i + 1} trailing whitespace`); failures++; }
    if (/\bvar\s/.test(line)) { console.log(`src/${f}:${i + 1} use let or const, not var`); failures++; }
  });
}
if (failures) { console.log(`${failures} lint failure(s)`); process.exit(1); }
console.log('lint clean');
