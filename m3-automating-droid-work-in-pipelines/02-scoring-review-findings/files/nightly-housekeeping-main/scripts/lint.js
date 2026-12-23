import { readFileSync, readdirSync } from 'node:fs';
let failures = 0;
for (const name of readdirSync('src')) {
  const text = readFileSync(`src/${name}`, 'utf8');
  if (text.includes('\t')) { console.log(`src/${name}: tab character`); failures++; }
}
console.log(`${failures} lint failures`);
process.exitCode = failures ? 1 : 0;
