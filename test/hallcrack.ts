// The hallway crack (#593): holding the door while she is in the hallway costs her visit and nothing else. She comes to check, reason `spotted`, and a switch begun as she
// spots him passes. Through the whole loop, every way she can be in the hallway. npx tsx test/hallcrack.ts   (REPORT=1: only the table, for an older tree)
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { altTab } from '../src/systems/excel';
import { startVisit } from '../src/systems/visits';
import { setPeeking } from '../src/systems/peek';

let fails = 0; const report = !!process.env.REPORT;
const ok = (c: boolean, m: string) => { if (report) return; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
type Way = { kind: string; at: 'walking' | 'far' | 'passing' | 'hall' | 'handle' };
/** One mistake: he holds the door as she gets to `at`, is seen, lets go; `react` s later he presses Tab (null: never). */
function trial(w: Way, react: number | null, again = false) {
  S.g = initialState(); S.g.day = 4; startNight(); S.g.howto = false; travelToDungeon();
  const n = N(), v = n.visit; n.interrupts = []; n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.turn = null; n.mood = 30; n.forgiven = true; n.excused = true; n.firstSafe = '';
  S.g.goodwill = 0; n.flow = 1.4;
  if (w.at === 'walking') { v.kind = 'snack'; v.cause = 'own'; n.apt.asleep = false; n.apt.activity = 'phone'; n.apt.room = 'bedroom'; n.apt.moving = 20; n.apt.t = 999; }   // the last visit was a snack run
  else { startVisit(false, w.kind as any); v.near = false; v.lean = false; v.lapSit = false; v.fake = w.at === 'passing'; v.stage = w.at; v.t = w.at === 'far' ? 2 : w.at === 'passing' ? 2 : w.at === 'hall' ? T.TELEGRAPH_SEC.hall - T.TELEGRAPH_SEC.handle : T.TELEGRAPH_SEC.handle; }
  setPeeking(true); let seen = -1, pressed = false, held = 0, spots = 0, was = false; const m0 = n.mood, f0 = n.flow; let cost = 0, flow = false, warn = 0;
  for (let i = 0; i < 60 * 25; i++) {
    if (w.at === 'walking' && v.stage === 'idle') n.apt.moving = Math.max(n.apt.moving, 1);
    const m = n.mood, f = n.flow, p = n.peeking; step(1 / 60); held += 1 / 60;
    if (seen < 0 && p && !n.peeking && v.stage !== 'in') { seen = i / 60; spots++; }
    else if (seen >= 0 && was && !n.peeking && v.stage !== 'in') spots++;
    was = n.peeking;
    if (v.stage !== 'in') { if (n.mood - m > 1) cost += n.mood - m; if (f > T.FLOW_MIN + 0.05 && n.flow <= T.FLOW_MIN + 1e-6) flow = true; }
    if (seen >= 0) { if (again && v.stage === 'hall' && !n.peeking) setPeeking(true); if (v.stage !== 'in') warn = i / 60 - seen; if (react !== null && !pressed && i / 60 - seen >= react) { pressed = true; altTab(); } }
    if (seen < 0 && held > 12) break;
    if (v.stage === 'in' && v.result) break;
  }
  return { seen, warn, kind: v.kind, cause: v.cause, result: v.result, cost: Math.round(cost), flow, spots, total: Math.round(n.mood - m0) };
}
const WAYS: Way[] = [{ kind: '-', at: 'walking' }, { kind: 'snack', at: 'far' }, { kind: 'cuddle', at: 'far' }, { kind: 'chat', at: 'hall' }, { kind: 'peek', at: 'passing' }, { kind: 'peek', at: 'hall' }, { kind: 'peek', at: 'handle' }];
const row = (w: Way, r: ReturnType<typeof trial>, how: string) => console.log(`     ${(w.kind + ', ' + w.at).padEnd(16)} ${how.padEnd(14)} seen ${r.seen.toFixed(2)} s, then ${r.warn.toFixed(2)} s; before she's in: Mood +${r.cost}${r.flow ? ', Flow reset' : ''}, seen ${r.spots}x; a ${r.kind} (${r.cause}): ${r.result}, Mood +${r.total} in all`);
for (const w of WAYS) {
  const late = trial(w, null), quick = trial(w, 0.1); row(w, late, 'game up'); row(w, quick, 'Tab at once');
  const name = `${w.kind} ${w.at}`;
  ok(late.seen >= 0 && late.cost === 0 && !late.flow, `${name}: nothing is charged before she arrives`);
  ok(late.spots === 1, `${name}: she sees him once, not again as the door shuts`);
  ok(late.kind === 'peek' && late.cause === 'spotted' && late.result === 'caught', `${name}: a check, because she saw him; the game up is one catch (${late.kind}, ${late.cause}, ${late.result})`);
  if (w.at !== 'handle') ok(quick.result === 'pass' && quick.warn >= T.ALT_TAB_LAG_SEC, `${name}: a switch begun as she spots him passes (${quick.warn.toFixed(2)} s)`);
  if (w.at === 'walking' || w.at === 'far') ok(Math.abs(late.warn - T.TELEGRAPH_SEC.hall) < 0.15, `${name}: the hallway's normal warning, ${late.warn.toFixed(2)} s`);
}
if (!report) {
  const hold = trial({ kind: 'peek', at: 'hall' }, null, true); ok(hold.warn < 3.2, `opening the door again and again never keeps her in the hallway (${hold.warn.toFixed(2)} s)`);
  // what isn't a check stays what it is; her tease isn't in the hallway
  const night = trial({ kind: 'night', at: 'hall' }, null); ok(night.kind === 'night' && night.result !== 'caught' && night.cost === 0, `the goodnight stays the goodnight (${night.kind}, ${night.result})`);
  S.g = initialState(); S.g.day = 4; startNight(); S.g.howto = false; travelToDungeon(); const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.turn = null;
  startVisit(false, 'tease'); const m = n.mood; let came = false; for (let i = 0; i < 60 * 8; i++) { if (n.visit.stage === 'far') setPeeking(true); step(1 / 60); if (n.visit.stage === 'in') { came = true; break; } }
  ok(came && n.visit.kind === 'tease' && n.mood - m < 2, 'the door held while she calls: her tease still comes');
}
console.log(report ? '' : fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
