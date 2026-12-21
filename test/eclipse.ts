// The Eclipse (#535, #536, #537; docs/design/eclipse.md). E2: week one's Sunday only, 21:30 to 01:00; no check and no catch while it runs,
// visits still come and cost time and Mood; no plug; rares x1.5 with every rarer drop's chance as it was. npx tsx test/eclipse.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type VisitKind } from '../src/core/state';
import { startNight, checkNightEnd } from '../src/systems/night';
import { rules, rulesFor } from '../src/systems/week';
import { eclipseNow, totalityNow, eclipseShare } from '../src/systems/eclipse';
import { startVisit, updateVisits } from '../src/systems/visits';
import { rollRarity } from '../src/systems/loot';
import { addMood } from '../src/systems/meters';
let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const night = (day: number, clock = 22 * 60) => { S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.clock = clock; n.turn = undefined; n.monitor = 'rpg'; n.switching = null; n.dog.next = 1e9; n.phoneScript = []; return n; };

// when
for (let d = 0; d < 14; d++) ok(rulesFor(d).eclipse === (d === 6), `day ${d} (${rulesFor(d).name}, week ${rulesFor(d).week}): ${d === 6 ? 'the Eclipse' : 'none'}`);
const at = (c: number) => { N().clock = c; return [eclipseNow(), totalityNow()].join(); };
night(6); ok(rules().eclipse && at(T.ECL_FROM - 1) === 'false,false' && at(T.ECL_FROM) === 'true,false' && at(T.ECL_TOTAL) === 'true,true' && at(T.ECL_TO - 1) === 'true,true' && at(T.ECL_TO) === 'false,false', '21:30 to 01:00, totality from 00:00');
N().clock = (T.ECL_FROM + T.ECL_TOTAL) / 2; ok(eclipseShare() === 0.5, 'half eaten halfway to totality');
night(5); ok(at(22 * 60) === 'false,false', 'Saturday: nothing');

// her visits: played to their end with the RPG up, never a catch
function play(kind: VisitKind | undefined, clock: number, day = 6, woken = false) {
  const n = night(day, clock); n.mood = 0; startVisit(woken, kind); const k = n.visit.kind; n.visit.fake = false; n.visit.lean = false; if (n.visit.stage === 'passing') n.visit.stage = 'hall';
  let t = 0, stood = 0; for (; t < 90 && n.visit.stage !== 'idle'; t += 0.05) { if (n.visit.stage === 'in') stood += 0.05; if (n.game) n.game = null; n.apt.t = 1e9; updateVisits(0.05); }
  return { k, caught: n.catches, mood: n.mood, stood, done: n.visit.stage === 'idle' };
}
const kinds: Record<string, number> = {}; let caught = 0, stuck = 0, noStay = 0;
for (let i = 0; i < 300; i++) { const r = play('peek', 22 * 60 + (i % 100)); kinds[r.k] = (kinds[r.k] ?? 0) + 1; caught += r.caught; if (!r.done) stuck++; if (r.stood < 1) noStay++; }
ok(!kinds.peek && ['tease', 'cuddle', 'chat'].every(k => kinds[k] > 50), `300 peeks in the Eclipse became ${JSON.stringify(kinds)}`);
ok(caught === 0, 'the game on screen through all of them: no catch'); ok(!stuck && !noStay, 'every one stood at the door and left (they cost time)');
for (const k of ['chat', 'snack'] as VisitKind[]) { let c = 0; for (let i = 0; i < 40; i++) c += play(k, 23 * 60).caught; ok(c === 0, `a ${k} visit in the Eclipse: no catch in 40`); }
{ let c = 0; for (let i = 0; i < 40; i++) c += play('peek', 21 * 60).caught; ok(c === 40, `the same peeks at 21:00: caught ${c} of 40, as built`); }
{ let c = 0; for (let i = 0; i < 40; i++) c += play('peek', 22 * 60, 5).caught; ok(c === 40, `Saturday at 22:00: caught ${c} of 40, as built`); }
{ const n = night(6, T.ECL_FROM - 0.01); startVisit(false, 'peek'); ok(n.visit.kind === 'peek', 'a peek that set out before 21:30 is a peek'); n.visit.fake = false; n.clock = T.ECL_FROM + 1; for (let i = 0; i < 800 && n.visit.stage !== 'idle'; i++) updateVisits(0.05); ok(n.catches === 0, '...and at the door after 21:30 she only looks at him'); }
{ const n = night(6, T.ECL_TO - 0.01); startVisit(false, 'chat'); n.visit.fake = false; n.visit.lapSit = false; n.clock = T.ECL_TO + 5; for (let i = 0; i < 1600 && n.visit.stage !== 'idle'; i++) updateVisits(0.05); ok(n.catches === 0, 'a chat that set out before 01:00 stays without a check'); }
{ const n = night(6); n.pre = { id: 'text', t: 5, max: 5, away: true } as any; startVisit(false, 'chat'); n.visit.fake = false; n.visit.lapSit = false; for (let i = 0; i < 400 && n.visit.stage !== 'idle'; i++) { n.pre = { id: 'text', t: 5, max: 5, away: true } as any; updateVisits(0.05); } ok(n.catches === 0, 'an empty chair with the game up: no catch'); }
// the plug
{ const n = night(6); addMood(500); checkNightEnd(); ok(S.g.screen === 'night' && n.mood === T.MOOD_MAX - 1, `Mood full in the Eclipse: ${n.mood}, no plug`); n.clock = T.ECL_TO; addMood(5); checkNightEnd(); ok(S.g.results?.ending === 'unplugged', 'after 01:00 the plug is back'); }
{ night(5); addMood(500); checkNightEnd(); ok(S.g.results?.ending === 'unplugged', 'Saturday: the plug as built'); }
// rares: the same random numbers with and without it
{ const shares = (clock: number) => { const n = night(6, clock); n.location = 'dungeon'; n.mood = 50; let a = 12345; const R = Math.random; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const c: Record<string, number> = {}; S.g.legendaryFound = true; for (let i = 0; i < 200000; i++) { S.g.pity = 0; const r = rollRarity(6); c[r] = (c[r] ?? 0) + 1; } Math.random = R; return c; };
  const a = shares(21 * 60), b = shares(22 * 60);
  ok(Math.abs(b.rare / a.rare - T.ECL_RARE) < 0.03, `rares x${(b.rare / a.rare).toFixed(2)} (${a.rare} to ${b.rare} in 200000)`); ok(a.epic === b.epic && a.legendary === b.legendary && Math.abs(a.uncommon / b.uncommon - 1) < 0.02, `epics (${a.epic}) and legendaries (${a.legendary}) exactly as before, uncommons too (${a.uncommon}, ${b.uncommon})`); }
console.log(fail ? `${fail} FAILED` : 'PASS'); process.exit(fail ? 1 : 0);
