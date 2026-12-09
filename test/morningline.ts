// Her morning line (J6, 0.236.0; docs/design/evenings.md §6, the lines doc §8): one line by how the night ended, first match
// wins; every line fits her window (two lines of the dialogue face in 172 px). Run: npx tsx test/morningline.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import type { Results } from '../src/core/state';
import { morningCase } from '../src/systems/morningline';
import { MORNING_LINES } from '../src/data/jessie';
import { layout } from '../src/text/atlas';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const R = (o: Partial<Results> & { sweet?: boolean }): Results => ({ ending: 'sleep', day: 1, endClock: 1500, stars: 0, depth: 3, prevRecord: 0, debtBefore: 0, debtAfter: 0, mood: 20, caught: false, catches: 0, unidentified: 0, nearMisses: [], goals: { deep: false, unseen: true, sweet: !!o.sweet, target: 4 }, q4: 0, ...o } as Results);

const cases: [string, Partial<Results> & { sweet?: boolean }, string][] = [
  ['unplugged', { ending: 'unplugged', mood: 100, catches: 4 }, 'unplugged'],
  ['caught 3 times (and red)', { catches: 3, caught: true, mood: T.MOOD_RED + 5 }, 'caught3'],
  ['her Mood red', { mood: T.MOOD_RED, catches: 1, caught: true }, 'red'],
  ['up to dawn (caught once)', { ending: 'dawn', catches: 1, caught: true }, 'dawn'],
  ['came to bed (Sweet too)', { coming: true, sweet: true }, 'bed'],
  ['caught once', { catches: 1, caught: true, sweet: true }, 'caught'],
  ['caught twice', { catches: 2, caught: true }, 'caught'],
  ['Sweet', { sweet: true }, 'sweet'],
  ['otherwise (yellow, no star)', { mood: T.MOOD_GREEN + 1 }, 'otherwise'],
];
for (const [what, o, want] of cases) ok(morningCase(R(o)) === want, `${what}: "${MORNING_LINES[want as keyof typeof MORNING_LINES].line}"`);
ok(morningCase(null) === 'otherwise', 'no results: the plain line');
ok(morningCase(R({ caught: true, catches: undefined })) === 'caught', 'an old night without a count: caught once');

const wrap = (s: string) => { const out: string[] = []; let cur = ''; for (const x of s.split(' ')) { const t = cur ? cur + ' ' + x : x; if (layout('head', t).w > 172 && cur) { out.push(cur); cur = x; } else cur = t; } if (cur) out.push(cur); return out; };
const all = Object.values(MORNING_LINES).map(l => l.line);
ok(all.every(l => wrap(l).length <= 2), `every line fits her window in two lines (${Math.max(...all.map(l => wrap(l).length))} at most)`);
ok(!all.some(l => /—|–/.test(l)), 'no em dashes');
console.log(fails ? `\n${fails} FAILED` : '\nall morning line checks passed');
process.exit(fails ? 1 : 0);
