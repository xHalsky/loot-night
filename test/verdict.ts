// The drink's end verdict (#412, 0.293.0): the Trick pour's line wraps by words inside the scene, clear of the IN YOU glass and its names,
// words unchanged. The longest case: all four tiers and a six-figure score. Run: npx tsx test/verdict.ts
import './lib/headless';
import { layout } from '../src/text/atlas';
import { newTrick, trickLine } from '../src/systems/trick';
import { verdictWrap, VERDICT_X, VERDICT_RIGHT } from '../src/render/verdict';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const cases: string[] = [];
for (const [score, tier] of [[999_999, 4], [25_000, 4], [6_475, 4], [18_240, 3], [5_000, 2], [1_000, 1], [700, 0]] as const) { const t = newTrick(); t.score = score; t.tier = tier; cases.push(trickLine(t)); }
for (const line of cases) {
  const out = verdictWrap(line), w = Math.max(...out.map(l => layout('tiny', l).w));
  ok(out.join(' ') === line && VERDICT_X + w <= VERDICT_RIGHT && out.length <= 3, `"${line}": ${out.length} line(s), ${VERDICT_X} to ${VERDICT_X + w} (inside ${VERDICT_RIGHT}), words unchanged`);
}
ok(VERDICT_RIGHT <= 392 - 33 - 7 - 20, `the right edge ${VERDICT_RIGHT} clears the glass (from ${392 - 33}) and its HALF and FULL names`);
ok(verdictWrap('').length === 0, 'no Trick score: no line');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('verdict: all ok');
