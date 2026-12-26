// The Trick pour (#399): the score, the combo landing after TRICK_LAND_SEC off his mouth, a cough's bail, the height words, the 12
// notches each popping its callout once and in order, and each tier's bonus in the rules (F4, #486: Extra fizz, Sharp ears, Clean burn, Lucky can).
// Run: npx tsx test/trick.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { newTrick, trickCatch, trickTick, trickBail, trickLand, heightMult, notchAt, gaugeAt, trickLine, CALLOUTS } from '../src/systems/trick';
import { openMonster, monsterCough, monsterClank, trickTier, monsterDrank } from '../src/systems/monster';
import { updateTired } from '../src/systems/tired';
import { updateVisits, triggerVisitNow } from '../src/systems/visits';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// --- scoring
ok(heightMult(59) === 1 && heightMult(60) === 2 && heightMult(110) === 3 && heightMult(159) === 3 && heightMult(160) === 4, 'height: under 60 px x1, then x2, x3, x4 from 160');
let s = newTrick(), t = 0;
for (let i = 0; i < 10; i++) { trickCatch(s, 30, t); t += 0.04; }
ok(s.live === 25 * 9 + 25 * 2 && s.mult === 2 && s.score === 0, `ten drops close: live ${s.live} (25 a drop, x2 from the tenth), nothing banked yet`);
trickTick(s, s.lastCatch + 0.49, true, false);
ok(s.live > 0, 'still live 0.49 s after the last drop');
trickTick(s, s.lastCatch + T.TRICK_LAND_SEC, true, false);
ok(s.score === 275 && s.live === 0 && s.mult === 1, `lands ${T.TRICK_LAND_SEC} s off his mouth: banked ${s.score}, the multiplier back to x1`);
for (let i = 0; i < 25; i++) trickCatch(s, 200, t += 0.03);
ok(s.height === 4 && s.mult === 3, `a high pour: x4 (WATERFALL), the combo x${s.mult} after 25`);
const before = s.score; trickBail(s);
ok(s.live === 0 && s.score === before && s.mult === 1 && s.bails === 1, 'a cough bails it: the live points are gone, the banked stay, x1 again');
trickCatch(s, 30, t += 0.1); trickTick(s, t, false, false);
ok(s.live === 0 && s.score === before + 25, 'letting go of the can lands it');
trickCatch(s, 30, t += 0.1); trickTick(s, t, true, true);
ok(s.live === 0 && s.score === before + 50, 'an empty can lands it');
ok(Math.abs(gaugeAt(T.TRICK_TIERS[1]) - 0.5) < 1e-9 && Math.abs(gaugeAt(T.TRICK_TIERS[0] / 2) - 0.125) < 1e-9, 'the gauge: a quarter a tier');

// --- the 12 notches, in order, once each
s = newTrick(); const seen: number[] = []; const tiers: number[] = [];
for (let n = 1; n <= 12; n++) {
  while (s.score + s.live < notchAt(n)) trickCatch(s, 0, 0);
  trickLand(s); seen.push(...s.calls.splice(0)); tiers.push(...s.tiers.splice(0));
}
for (let i = 0; i < 400; i++) trickCatch(s, 0, 0); trickLand(s); seen.push(...s.calls.splice(0));
ok(seen.join() === [...Array(12).keys()].join(), `the 12 notches pop in order, once each (${seen.map(k => CALLOUTS[k]).join(' | ')})`);
ok(tiers.join() === '0,1,2,3' && s.tier === 4, 'the four tiers, each once');
s = newTrick(); for (let i = 0; i < 3000; i++) trickCatch(s, 200, 0); trickLand(s);
ok(s.calls.length === 12 && s.calls.every((k, i) => k === i), 'one landing past every notch still queues all 12, in order');
ok(trickLine(s) === `TRICK POUR ${s.score.toLocaleString('en-US')}: GOBLIN MODE. Extra fizz, Sharp ears, Clean burn, Lucky can.`, `the end card: "${trickLine(s)}"`);
const s3 = newTrick(); s3.score = 18240; s3.tier = 3; ok(trickLine(s3) === 'TRICK POUR 18,240: CHUG. Extra fizz, Sharp ears, Clean burn.', 'the spec\'s example line');

// --- the bonuses (rules)
const night = () => { S.g = initialState(); S.g.day = 4; startNight(); /* Friday: Goblin Fuel (O4) */ S.g.howto = false; const n = N(); n.location = 'dungeon'; /* in town time stands still (#644) */ n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; S.g.monsters = 3; return n; };
let n = night(); openMonster(); n.game!.kind === 'monster' && ((n.game as any).stage = 'drink');
n.noise = 10; monsterCough(); const coughed = n.noise;
n.noise = 10; trickTier(0); monsterCough(); monsterClank(1);
ok(coughed === 10 && n.noise === 10, `F3 (#485): a cough and a clank make no Noise (${coughed - 10})`);
// F4 (#486): SIP, Extra fizz: this can's rush is TRICK_SIP_ROOMS longer; CHUG, Clean burn: no bill, the can still counts
{ const m = night(); openMonster(); (m.game as any).stage = 'drink'; trickTier(0); monsterDrank(0.9); const f = (m as any).fuel;
  ok(f.rush === T.RUSH_ROOMS + T.TRICK_SIP_ROOMS && f.billCrash === T.CRASH_ROOMS, `SIP, Extra fizz: ${f.rush} rooms of rush (full pour ${T.RUSH_ROOMS} + ${T.TRICK_SIP_ROOMS}), the bill as usual`);
  const c = night(); openMonster(); (c.game as any).stage = 'drink'; trickTier(0); trickTier(1); trickTier(2); monsterDrank(0.9); const g = (c as any).fuel;
  ok(g.cans === 1 && g.billTired === 0 && g.billCrash === 0 && g.rush === T.RUSH_ROOMS + T.TRICK_SIP_ROOMS, `CHUG, Clean burn: no bill (Tiredness +${g.billTired}, ${g.billCrash} rooms), the can counts (${g.cans})`);
  const h = night(); openMonster(); (h.game as any).stage = 'drink'; trickTier(0); monsterDrank(0.4);
  ok((h as any).fuel.rush === 0, 'Extra fizz on a pour under 60%: still no rush'); }
n = night(); n.visit.nextAt = 1e9; n.apt.activity = 'tv';
triggerVisitNow('peek'); const t0 = n.visit.t;
n = night(); n.visit.nextAt = 1e9; n.apt.activity = 'tv'; trickTier(1);
triggerVisitNow('peek'); const t1 = n.visit.t;
ok(Math.abs(t1 - t0 - T.TRICK_EARS_EARLY) < 1e-9, `GULP, Sharp ears: her footsteps start ${t1 - t0} s earlier`);
for (let i = 0; i < 60 * 10; i++) updateVisits(1 / 60);
ok(Math.abs((n.sharpEars ?? 0) - (T.TRICK_EARS_SEC - 10)) < 0.1, `...for ${T.TRICK_EARS_SEC} real s (${Math.round(n.sharpEars ?? 0)} left after 10)`);
const sleepy = (chug: boolean) => { const m = night(); m.tired = 100; m.blink = { state: 'open', lid: 0, nextIn: 0.01 }; if (chug) { openMonster(); trickTier(2); } updateTired(0.1, 0); return m.blink.state; };
ok(sleepy(false) === 'closing' && sleepy(true) === 'closing', 'CHUG: Wired is gone (microsleeps as usual)');
n = night(); S.g.monsters = 3; trickTier(3); const one = S.g.monsters; S.g.monsters = T.MONSTER_DRAWER; trickTier(3);
ok(one === 4 && S.g.monsters === T.MONSTER_DRAWER, 'GOBLIN MODE, Lucky can: a can drops into the drawer (not past its 8)');
console.log(fails ? `\n${fails} FAILED` : '\nall Trick pour checks passed');
process.exit(fails ? 1 : 0);
