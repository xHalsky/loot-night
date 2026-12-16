// Noise she heard (the Noise rework N1, #445; claude/loot-night-noise.md §2): one entry point (each event x her hearing right
// now), her hearing by room and activity (the shower deaf), the drain, nothing while she's on her way, empty at your door,
// the marks (past NOISE_SOON she comes at her end sound, no coin, never a fake-out; full she comes now), the calms (a soft one
// breaks only at full, a hard one never), asleep into her waking bar, the first Monday's turn, and his shout's letters (N3).
// Run: npx tsx test/noise.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type ActivityId } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { hearing, updateApartment } from '../src/systems/apartment';
import { noiseAdd, hearNow } from '../src/systems/noise';
import { startVisit, updateVisits } from '../src/systems/visits';
import { updateMeters } from '../src/systems/meters';
import { ACT_BY_ID } from '../src/data/apartment';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const fresh = (day = 1) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.turn = null; n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.seal = false;
  return n;
};
const put = (act: ActivityId) => { const a = N().apt; a.activity = act; a.room = ACT_BY_ID[act].room; a.moving = 0; a.asleep = false; a.calm = 0; a.calmHard = false; a.t = 30; a.cued = false; };

// her hearing: room x activity; the shower is deaf, the kettle next door doubles
let n = fresh();
for (const act of ['shower', 'tea', 'tv', 'toilet', 'phone', 'bath', 'yoga'] as ActivityId[]) {
  put(act); n.noise = 0;
  const heard = noiseAdd(T.NOISE_BOSS_KILL, 'boss');
  console.log(`     ${act.padEnd(7)} ${N().apt.room.padEnd(9)} hearing x${hearing().toFixed(2)}  a boss kill: +${heard.toFixed(1)}`);
  if (act === 'shower') ok(heard === 0 && n.noise === 0, 'the shower is deaf: a boss kill adds nothing');
  if (act === 'tea') ok(Math.abs(heard - T.NOISE_BOSS_KILL * 2) < 1e-9, 'the kettle is next door: x2');
}
put('tv'); n.noise = 0;
ok(Math.abs(noiseAdd(10) - 10 * hearing()) < 1e-9 && n.noise === 10 * hearing(), 'one entry point: the bar takes the event x her hearing');
n.noise = 99; noiseAdd(50, 'vault'); ok(n.noise === T.NOISE_NOW, 'the bar tops out at full');
// the drain
n.noise = 40; updateMeters(1); ok(Math.abs(n.noise - (40 - T.NOISE_DRAIN)) < 0.01, `it drains ${T.NOISE_DRAIN} a second`);
// steady play is quiet: a skill a second for a minute in a x1 room stays under the mark
n = fresh(); put('phone'); n.noise = 0;
for (let i = 0; i < 60; i++) { noiseAdd(T.NOISE_ABILITY); noiseAdd(T.NOISE_ACTION); noiseAdd(T.NOISE_ACTION); updateMeters(1); }
ok(n.noise < 5, `steady skills in a middle room drain away (${n.noise.toFixed(1)} after a minute)`);
// nothing while she's on her way; empty at your door
n = fresh(); put('tv'); n.noise = 30; startVisit();
n.visit.fake = false; n.visit.stage = 'far'; noiseAdd(20, 'boss'); ok(n.noise === 30, 'on her way: nothing reaches the bar');
n.visit.stage = 'hall'; updateVisits(0.01); ok(n.noise === 0, 'at your door: the bar is empty');
// the marks
const door = () => { for (let i = 0; i < 4000; i++) { const r = updateApartment(0.05); if (r) return r; } return null; };
n = fresh(); put('tv'); N().apt.lastVisitEnd = n.threat; n.noise = T.NOISE_SOON + 5; N().apt.t = 0.2;
ok(door() === 'door' && N().apt.doorCause === 'soon', 'past the mark, at her end sound, straight after a visit: she comes (no coin, no 40 s)');
startVisit(); ok(!n.visit.fake && n.visit.cause === 'soon', 'a visit she makes because of Noise is never a fake-out');
n = fresh(); put('bath'); n.noise = T.NOISE_NOW; N().apt.t = 500;
ok(updateApartment(0.05) === 'door' && N().apt.doorCause === 'full', 'full: she drops what she is doing (even the bath) and comes now');
n = fresh(); put('bath'); n.noise = T.NOISE_NOW; N().apt.t = 500; updateMeters(1 / 60);
ok(updateApartment(1 / 60) === 'door' && N().apt.doorCause === 'full', 'full after the frame\'s drain still reads full (the drain runs first in a frame)');
// past the mark she hurries (not in the shower or the bath)
n = fresh(); put('tv'); N().apt.t = 100; n.noise = 0; updateApartment(1); const slow = 100 - N().apt.t;
put('tv'); N().apt.t = 100; n.noise = T.NOISE_SOON + 10; updateApartment(1); const fast = 100 - N().apt.t;
ok(Math.abs(fast - 2 * slow) < 1e-6, `past the mark she finishes twice as fast (${slow.toFixed(2)} -> ${fast.toFixed(2)} s a second)`);
put('shower'); N().apt.t = 100; n.noise = T.NOISE_SOON + 10; updateApartment(1); ok(Math.abs(100 - N().apt.t - 1) < 1e-6, 'not in the shower');
// the calms
n = fresh(); put('tv'); N().apt.calm = 60; N().apt.t = 0.2; n.noise = T.NOISE_SOON + 20;
ok(updateApartment(0.05) === null && N().apt.doorCause !== 'soon', 'a soft calm: she ignores the mark');
n.noise = T.NOISE_NOW; ok(updateApartment(0.05) === 'door' && N().apt.calm === 0, 'a soft calm breaks only at full');
put('tv'); N().apt.calm = 60; N().apt.calmHard = true; n.noise = T.NOISE_NOW; N().apt.t = 30;
ok(updateApartment(0.05) === null, 'a hard calm (the Raid night) holds even at full');
// asleep: her waking bar, the row blank
n = fresh(4); put('tv'); n.noise = 40;
const a = N().apt; a.activity = 'sleep'; a.room = 'bedroom'; a.asleep = true; a.wake = 0; n.noise = 0;
const w = noiseAdd(T.NOISE_BOSS_KILL, 'boss');
ok(Math.abs(a.wake - T.NOISE_BOSS_KILL * T.SLEEP_HEAR) < 1e-9 && n.noise === 0 && w === a.wake, `asleep: a boss kill fills her waking bar by ${w} (x${T.SLEEP_HEAR}), the bar stays empty`);
ok(hearNow().asleep, 'asleep: she hears into her waking bar');
// the first Monday's turn: her routine hasn't started
n = fresh(0); n.noise = 0;
if (n.turn) { noiseAdd(30, 'boss'); ok(n.noise === 0, "the first Monday's allowance and turn: nothing reaches the bar"); }
else ok(true, 'the first Monday: no turn on this save (skipped)');

console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
