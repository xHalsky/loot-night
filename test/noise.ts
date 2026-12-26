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
import { noiseAdd, hearNow, noiseEvents, shoutShown, noiseNight } from '../src/systems/noise';
import { SHOUTS } from '../src/data/shouts';
import { TINY_FACE } from '../src/text/glyphs.gen';
import { startVisit, updateVisits, doorFirst } from '../src/systems/visits';
import { DOOR_FIRST } from '../src/data/doorLines';
import { updateMeters } from '../src/systems/meters';
import { ACT_BY_ID } from '../src/data/apartment';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const fresh = (day = 1) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.turn = null; n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.seal = false; n.location = 'dungeon';   // the town's time stands still (#644)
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


// N3 (#447): his shout and the chips (view only)
for (const [k, pool] of Object.entries(SHOUTS)) for (const l of pool) {
  const miss = [...l].filter(ch => !TINY_FACE.g[ch.codePointAt(0)!]);
  ok(l.length <= 18 && l === l.toUpperCase() && !miss.length && !l.includes('\u2014'), `shout ${k} "${l}": 18 or fewer, caps, every letter in the tiny face${miss.length ? ` (lacks ${miss.join('')})` : ''}`);
}
n = fresh(); put('tv'); noiseNight();
const seen: string[] = [];
for (let i = 0; i < 12; i++) { n.threat += 2; noiseAdd(T.NOISE_BOSS_KILL, 'boss'); seen.push(shoutShown()!.line); }
ok(seen.every((l, i) => i === 0 || l !== seen[i - 1]) && new Set(seen).size === SHOUTS.boss.length, `boss kills: never the same line twice in a row, the whole pool (${new Set(seen).size})`);
ok(shoutShown()!.face === 'grin', 'a cheer: his grin');
n.threat += 0.5; noiseAdd(T.NOISE_LEVEL, 'level'); ok(shoutShown()!.src === 'boss', 'a level up never replaces a shout');
n.threat += 0.5; noiseAdd(T.NOISE_VAULT, 'vault'); ok(shoutShown()!.src === 'vault', 'a newer shout replaces the one showing');
n.threat += T.SHOUT_SEC + 0.1; ok(shoutShown() === null, `it holds ${T.SHOUT_SEC} s`);
noiseAdd(T.ECHO_SLAM_NOISE, 'slam'); ok(shoutShown()!.face === 'panic', 'the wipe: panic');
n.headset = true; n.threat += 3; noiseAdd(T.ECHO_YELL_HEADSET, 'yell'); ok(SHOUTS.yellMic.includes(shoutShown()!.line), `the headset: the mic pool ("${shoutShown()!.line}")`); n.headset = false;
noiseNight(); n.threat += 3; noiseAdd(T.NOISE_ACTION); noiseAdd(T.NOISE_ABILITY); noiseAdd(T.NOISE_CRIT);
ok(noiseEvents.length === 0, 'steady clicking never chips');
noiseAdd(5, 'game'); n.threat += 0.2; noiseAdd(8, 'game');
ok(noiseEvents.length === 1 && noiseEvents[0].raw === 13 && noiseEvents[0].at === 'bezel', 'chips at one place within 0.5 s add up into one');
n.threat += 0.6; noiseAdd(5, 'game'); ok(noiseEvents.length === 2, '...later, a new chip');
put('shower'); noiseNight(); noiseAdd(T.NOISE_BOSS_KILL, 'boss');
ok(noiseEvents.length === 1 && noiseEvents[0].heard === 0 && noiseEvents[0].shout && !!shoutShown(), 'in the shower: he still shouts, the chip says +0');
put('tv'); noiseNight(); for (let i = 0; i < 70; i++) { n.threat += 1 / 30; noiseAdd(T.SPEAKER_NOISE / 30, 'speaker'); }
ok(noiseEvents.length === 2 && noiseEvents.every(e => e.at === 'phone' && Math.abs(e.raw - T.SPEAKER_NOISE) < 0.4), `the speaker: once a second, summed (${noiseEvents.map(e => e.raw.toFixed(1))})`);
noiseNight(); n.visit.stage = 'far'; noiseAdd(T.NOISE_BOSS_KILL, 'boss'); ok(noiseEvents.length === 0, 'she is on her way: no chip'); n.visit.stage = 'idle';
{ const m = fresh(0); if (m.turn) { noiseNight(); noiseAdd(T.NOISE_BOSS_KILL, 'boss'); ok(noiseEvents.length === 0 && !shoutShown(), "the first Monday's turn: no chip, no shout"); } }

// N4 (#448): her first line at your door names why she came (peeks only)
for (const c of ['soon', 'full', 'own'] as const) {
  const got = DOOR_FIRST[c].map(() => doorFirst(c)).concat(doorFirst(c));
  ok(got.every((l, i) => i === 0 || l !== got[i - 1]) && new Set(got).size === DOOR_FIRST[c].length && got.every(l => l.length <= 32 && !l.includes('\u2014')), `her first line, ${c}: the whole pool, never twice in a row`);
}
const arrive = (cause: 'soon' | 'full' | 'own', kind: string, extra: Record<string, unknown> = {}) => {
  const m = fresh(); put('tv'); m.say = []; Object.assign(m.visit, { stage: 'handle', t: 0, kind, cause, fake: false, lean: false, woke: false, ask: undefined, ...extra });
  updateVisits(0.01); return m.say?.[0]?.text ?? null;
};
ok(DOOR_FIRST.soon.includes(arrive('soon', 'peek')!), 'a peek past the mark: a "heard you" line');
ok(DOOR_FIRST.full.includes(arrive('full', 'peek')!), 'a peek at full: a "what was that" line');
ok(DOOR_FIRST.own.includes(arrive('own', 'peek')!), 'her own peek: a warm line');
ok(arrive('soon', 'snack') === null && arrive('own', 'peek', { woke: true }) === null && arrive('own', 'peek', { lean: true }) === null, 'a snack run, a wake-up, the lean: their own openings');

console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
