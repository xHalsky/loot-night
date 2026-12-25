// The Eclipse's drop beat, "Baby, wait." (E4, #537): the two rings, every outcome, the locked star. Headless: the pointer is n.looking,
// Space is relicHold. Real seconds: the beat's own clocks run at 1 / BEAT_CRAWL of the game's.
import { T } from '../src/config/tuning';
import { S, initialState } from '../src/core/state';
import { startNight, checkNightEnd, endNight } from '../src/systems/night';
import { updateBeat, beatDue, relicHold, beatScale, beatClose, beatPicture, beatBusy } from '../src/systems/beat';
import { relicOnFloor } from '../src/systems/reliquary';
import { updateVisits } from '../src/systems/visits';
import { lookTag } from '../src/systems/goodwill';
import { tutorialBlocked } from '../src/systems/tutorial';
let bad = 0; const ok = (c: boolean, w: string) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) bad++; };
const n = () => S.g.night!;
function fall() {
  S.g = initialState(); S.g.day = 6; startNight(); S.g.voice = null; S.g.howto = false; S.g.paused = false; S.g.screen = 'night';
  Object.assign(n(), { location: 'dungeon', phase: 'walk', monitor: 'rpg', monitorOff: 0, switching: null, clock: 24 * 60 + 5, floor: 9, mood: 20, game: null });
  n().relic = { on: 'floor', x: T.RELIC_X, fl: 9, t: 0 }; n().visit.stage = 'idle'; beatDue();
}
/** real seconds, with his eyes and his Space */
function run(sec: number, look = false, hold = false, until?: () => boolean): number {
  let t = 0; n().looking = look; if (hold !== !!n().holding) relicHold(hold);
  while (t < sec && !(until && until())) { const k = beatScale(); if (k === 0) break; const dt = 1 / 60; updateBeat(dt * k); updateVisits(dt * k); t += dt; }
  return t;
}
const due = () => run(5, false, false, () => n().beat!.s === 'on');

fall(); ok(beatBusy() && !n().visit.beat, 'he falls: due'); const t0 = due();
ok(Math.abs(t0 - T.BEAT_AFTER_SEC) < 0.05 && n().visit.stage === 'in' && n().visit.kind === 'tease' && n().visit.beat === 'call', `she calls ${t0.toFixed(2)} s after, in the doorway`);
ok(beatScale() === T.BEAT_CRAWL && tutorialBlocked() !== null, 'the game crawls; no step opens over it');
{ const m = n().mood, gw = S.g.goodwill; run(1.4, true, true); ok(n().visit.beat === 'call', 'under 1.5 s: still calling'); run(0.2, true, true); ok(n().visit.beat === 'smile', 'at 1.5 s: the smile');
  const t = 1.6 + run(3, true, true, beatPicture); ok(beatPicture() && Math.abs(t - 3) < 0.06, `both at once: the picture at ${t.toFixed(2)} s`);
  ok(n().relic!.on === 'carried' && n().sweetLock === true && n().mood === m && S.g.goodwill > gw, 'claimed, the star locked, no Mood lost, Goodwill as any tease');
  ok(beatScale() === 0, 'the game holds under it'); ok(beatClose() && !beatBusy() && n().visit.stage === 'idle' && !n().visit.beat, 'one click: she goes, the night runs'); }

fall(); due(); run(1, false, true); run(0.5); const h = n().relic!.hold!; ok(Math.abs(h - 1) < 0.05, 'Space let go: the ring keeps its second'); run(1, true); const l = n().beat!.look; run(0.5); ok(Math.abs(n().beat!.look - l) < 1e-9 && l > 0.9, 'the pointer off her: that ring waits too');
fall(); due(); S.g.goodwill = T.GOODWILL_MAX; run(5, true, false, () => !!n().visit.result); ok(n().visit.result === 'kissed' && n().visit.gw === 0 && lookTag(true, false) === 'full' && !!n().sweetLock, 'her bar already full (#540): the look counts all the same, the tag says full, nothing gained');
fall(); due(); run(5, true, false, () => !!n().visit.result); ok(n().visit.beat === 'warm' && n().visit.result === 'kissed' && relicOnFloor() && !!n().sweetLock, 'looking only: the toast, the claim waits');
run(T.BEAT_WARM_SEC + 0.1); ok(!beatBusy() && n().visit.stage === 'idle' && relicOnFloor(), 'she leaves happy; the Reliquary still lies there'); run(T.BEAT_HOLD_SEC + 0.1, false, true); ok(n().relic!.on === 'carried', 'and Space still claims it');
fall(); due(); { const m = n().mood; const t = run(6, false, true, () => n().relic!.on === 'carried'); run(9, true, false, () => !!n().visit.result);
  ok(Math.abs(t - 3) < 0.06 && n().visit.result === 'pout' && n().mood > m && !n().sweetLock, 'the loot first (3 s), then her: 2 s are too few, she pouts, the ignored tease\'s Mood'); run(3); ok(!beatBusy(), 'she goes'); }
fall(); due(); run(3.1, false, true); run(0.1); n().beat!.t = 0; run(5, true, false, () => !!n().visit.result); ok(n().visit.beat === 'warm' && !beatPicture(), 'one, then the other: no picture, she is happy');
fall(); n().game = { kind: 'phone' } as never; run(3); ok(n().beat!.s === 'due', 'a call in his hand: she waits for it'); n().game = null; run(1); ok(n().beat!.s === 'on', 'then she calls');
fall(); n().apt.asleep = true; due(); ok(!n().apt.asleep, 'asleep: she got up for it'); run(9, false, false, () => !beatBusy()); ok(n().apt.asleep, 'and goes back to bed');
fall(); S.g.realLifeOff = true; run(1, false, true); run(3, false, true); ok(!n().visit.beat && n().relic!.on === 'carried', 'nobody home (debug): only the claim');
fall(); n().sweetLock = true; n().mood = T.MOOD_MAX - 1; endNight('sleep'); ok(S.g.results!.goals.sweet, 'the star holds whatever her Mood');
fall(); n().mood = T.MOOD_MAX - 1; endNight('sleep'); ok(!S.g.results!.goals.sweet, 'without the look it does not');
void checkNightEnd; console.log(bad ? 'FAILED' : 'PASS'); process.exit(bad ? 1 : 0);
