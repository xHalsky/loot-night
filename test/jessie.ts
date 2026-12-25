// Jessie (J1, claude/loot-night-her.md §0 and §4): her name in every label, header, contact and speaker; "Babe" only where she
// calls him that (her own lines) or he says it in passing ("Coming, babe"). Scans every string literal in src/.
// Run: npx tsx test/jessie.ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const files: string[] = [];
const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|js)$/.test(f) && !/\.gen\.ts$/.test(f)) files.push(p); } };
walk('src');
// her calling him, his passing "babe": these stay (her.md §4)
const ALLOWED = [/^Babe\? It's nine\. You said one hour\.$/, /^"Babe\.\.\. come to bed\."$/, /^BABE\?$/, /^Coming, babe$/, /^"Baaabe\."$/, /^Babe\?! What happened\?$/, /^Babe\? I'm home\.$/, /^"?Babe\? My feet are dying\. Those heels\."?$/, /^I had to get my own wine last time\. Babe\?$/, /^Lower, babe\.$/, /^Other end, babe\.$/, /^Babe, bring my wine\?$/, /^Babe\. You just closed it\.$/, /^Babe\? Little help\?$/, /^Babe\. My arm's getting tired\.$/];   // N4 (#448): her first line at full, to him
const bad: string[] = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8').split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n').replace(/\s\/\/\s.*$/gm, '');   // a trailing comment: "  // ..." (a URL's // has no space before it)
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
    const s = m[2];
    if (/\b(Babe|BABE)\b/.test(s) && !ALLOWED.some(r => r.test(s))) bad.push(`${f}: ${s.slice(0, 70)}`);
  }
}
ok(!bad.length, 'no shipped string uses "Babe" as her name or label' + (bad.length ? ':\n  ' + bad.join('\n  ') : ''));
const all = files.map(f => readFileSync(f, 'utf8')).join('\n');
ok(all.includes("'Jessie unsent a photo.'"), '"Jessie unsent a photo."');
ok(/text\('Jessie', 14, 2, 'head'/.test(all) && /text\('JESSIE', nx/.test(all), 'her panel\'s header and the scene frame\'s card say Jessie / JESSIE');
ok(/who: 'Jessie', line:/.test(all), 'the opener\'s speaker is Jessie');
ok(/label: feet \? 'BABE\?' : towel \? 'TOWEL!' : 'WINE\?'/.test(all), 'her window labels lose the word: TOWEL!, WINE?');
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
