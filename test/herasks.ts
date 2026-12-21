// Her asides' pool (claude/loot-night-her-asides.md §5; 0.227.0): built exactly as written, every answer fits its pill,
// a deck per context in the player's prefs (no repeat until spent, across nights), on its own dice (never Math.random).
// Run: npx tsx test/herasks.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { HER_ASKS } from '../src/data/content';
import { layout } from '../src/text/atlas';
import { drawAsk, asksOf } from '../src/systems/herasks';
import { herReset } from '../src/ui/prefs';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const count = (c: string) => HER_ASKS.filter(a => a.ctx === c).length;
ok(count('peek') === 12 && count('idle') === 3 && count('seal') === 2 && count('walkby') === 3, 'the pool as written: 12 peek, 3 idle, 2 seal, 3 walk-by');
// every answer fits its pill in the dialogue window (0.361.0, #378: full-width pills, 216 px, the text 4 px in each side); the 26-character
// cap was the old side-by-side pills' (her-asides §5), retired with Paweł's text pass (2026-12-20)
const PILL_TEXT = 216 - 8;
const long = HER_ASKS.flatMap(a => a.a).filter(s => layout('tiny', s).w > PILL_TEXT);
ok(!long.length, `every answer fits its pill (${PILL_TEXT} px; the widest ${Math.max(...HER_ASKS.flatMap(a => a.a).map(s => layout('tiny', s).w))} px)` + (long.length ? ': ' + long.join(' | ') : ''));
const tags = HER_ASKS.filter(a => a.promise).map(a => a.ctx + ':' + a.promise).sort().join(',');
ok(tags === 'peek:later,peek:later,peek:later,peek:tea,peek:tea,walkby:bed,walkby:bed', `the promise tags as written (${tags})`);
ok(!HER_ASKS.some(a => [a.q, ...a.a].some(s => /—|Q4|\bMom\b|curfew|nag/i.test(s))), 'no em dash, no "Q4", no mom or nag words');
ok(HER_ASKS.some(a => a.a[0] === 'Come here, Jessie') && !HER_ASKS.some(a => a.a.some(s => /Okay, Mom|Not my job|Don't care, babe/.test(s))), 'the Jessie pass: "Come here, Jessie", the old rude lines gone');
// the decks
herReset(7); let r = Math.random; let calls = 0; Math.random = () => { calls++; return r(); };
const seen: number[] = []; for (let k = 0; k < 12; k++) seen.push(drawAsk('peek'));
ok(new Set(seen).size === 12 && seen.every(i => HER_ASKS[i].ctx === 'peek'), 'peek: twelve draws, twelve different questions');
const next = drawAsk('peek'); ok(HER_ASKS[next].ctx === 'peek', 'a spent deck is shuffled again');
ok(drawAsk('walkby') !== drawAsk('walkby'), 'walk-by: no repeat in a row');
ok(calls === 0, 'the decks never touch Math.random');
herReset(7); const again: number[] = []; for (let k = 0; k < 12; k++) again.push(drawAsk('peek'));
ok(again.join() === seen.join(), 'the same seed: the same order (a headless night replays exactly)');
ok(asksOf('seal').length === 2, 'the seal pool');
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
