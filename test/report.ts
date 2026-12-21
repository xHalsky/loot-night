// The player never reads "Q4" (J2, claude/loot-night-evenings.md §8): the thing you type into is the report, its file Sales
// Report.xls. Code keeps q4 as a code name (identifiers, keys, tuning). Scans every string literal in src/ (not the dev panel,
// not baked image data). Run: npx tsx test/report.ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const files: string[] = [];
const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|js)$/.test(f) && !/_img\.js$|glyphs\.gen\.ts$/.test(f)) files.push(p); } };
walk('src');
const DEV = /src\/ui\/panels\.ts$/;   // the dev panel (excepted)
const bad: string[] = [];
for (const f of files) {
  if (DEV.test(f)) continue;
  const src = readFileSync(f, 'utf8').split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n').replace(/\s\/\/\s.*$/gm, '');
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
    const s = m[2].replace(/\$\{[^}]*\}/g, '');   // a template's code is not text
    if (s.length < 200 && /Q[34]/.test(s) && !/^[a-z]/.test(s) && !/^Q4_?[A-Z_]*$/.test(s)) bad.push(`${f}: ${s.slice(0, 80)}`);
  }
}
ok(!bad.length, 'no shipped player string contains "Q4" (or "Q3")' + (bad.length ? ':\n  ' + bad.join('\n  ') : ''));
const all = files.map(f => readFileSync(f, 'utf8')).join('\n');
ok(all.includes("'Microsoft Excel - Sales Report.xls'") && all.includes("'Sales Report.xls · Tab'"), "Excel's window and taskbar say Sales Report.xls");
ok(all.includes("'Type anything into the cell. Each cell filled pays you money.'") && all.includes("target: 'report'"), 'the cover step (O5, spec section 6) rings the report ("Type anything into the cell. Each cell filled pays you money.", text pass 2026-12-20)');
ok(all.includes(`'Need more time... my stupid boss wants the report tomorrow.'`), 'the turn\'s pill says "the report" (text pass 2026-12-20)');
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
