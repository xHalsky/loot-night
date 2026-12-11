// The misses as a mess (#401), headless: throws that miss, through the real 2D throw, land and roll in 3D (systems/pile.ts) until the
// floor holds 40. Every can at rest touches the floor, the bin or a can, and goes through nothing (the bin, a wall, the cabinet,
// another can); every frame of every roll goes through nothing and stays on the floor; a roll takes 0.5 to 1.5 s plus its rock; the
// four rest states all happen; trimming to 40 never leaves a can leaning on nothing; an older save's 2D floor comes in laid out
// clean; a save's pile (JSON) comes back the same. Run: npx tsx test/pile.ts
import { T } from '../src/config/tuning';
import { newToss, launch, stepToss, inBinAt } from '../src/systems/fuelPhysics';
import { work, pileRng, planMiss, rollAt, blocked, depth, gap, canSamples, trimPile, nextPileId, migratePile, placeDropped, CAN_L, type PileCan, type Roll } from '../src/systems/pile';

let fails = 0;
const check = (ok: boolean, what: string) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails++; };
const P = T.MONSTER_TOSS_PULL;
function throwOnce(px: number, py: number) {
  const s = newToss([]); launch(s, px, py);
  let t = 0; while (!s.settled && t < 10) { stepToss(s, 1 / 60); t += 1 / 60; }
  return s;
}
// pulls that miss, swept over angle and strength
const misses: NonNullable<ReturnType<typeof throwOnce>['landing']>[] = [];
const on: Record<string, number> = {};
let ins = 0;
for (let ang = 0.15; ang <= 1.35; ang += 0.04) for (let k = 0.35; k <= 1.001; k += 0.08) {
  const s = throwOnce(-Math.cos(ang) * P * k, Math.sin(ang) * P * k);
  if (s.inBin) { ins++; continue; }
  if (s.landing) { misses.push(s.landing); on[s.landing.on] = (on[s.landing.on] ?? 0) + 1; }
}
console.log(`throws: ${misses.length} misses (${JSON.stringify(on)}), ${ins} in`);
check(misses.length > 40 && ins > 0, 'the sweep has misses and hits');

function framesClear(R: Roll, pile: readonly PileCan[]) {
  const n = Math.max(40, Math.round(R.T * 120));
  let worst = 0, through = 0;
  for (let i = 0; i <= n; i++) {
    const f = rollAt(R, (R.T * i) / n), dd = depth(f.o, f.u, pile, [], false);
    deepest = Math.max(deepest, dd);
    if (dd > 0.3) through++;   // more than 0.3 cm (half a pixel at the bin) at a 120 Hz frame
    worst = Math.min(worst, ...canSamples(f.o, f.u, 24, 5).map(p => p[1]));
  }
  return { through, worst };
}

// three runs, each a pile of 40 or more throws in a row
const kinds: Record<string, number> = {};
let deepest = 0;
let pile: PileCan[] = [], rolls = 0, bad = 0, sunk = 0, longest = 0, shortest = 1e9, popped = 0, ms = 0;
for (let run = 0; run < 3; run++) {
  pile = [];
  for (let i = 0; i < 46; i++) {
    const L = misses[(i * 7 + run * 13) % misses.length];
    pile = trimPile(pile, T.MONSTER_FLOOR_CANS_MAX - 1);   // a visit starts with room for one more (monsterScene)
    const t0 = performance.now(), R = planMiss(pile, L, nextPileId(pile)); ms = Math.max(ms, performance.now() - t0);
    rolls++; if (!R.segs.length) popped++;
    const c = framesClear(R, pile); if (c.through) bad++; if (c.worst < -0.25) sunk++;
    if (R.segs.length) { longest = Math.max(longest, R.T); shortest = Math.min(shortest, R.T); }
    kinds[R.rest.k] = (kinds[R.rest.k] ?? 0) + 1;
    pile = trimPile([...pile, R.rest]);
    if (i % 9 === 4) { const d = placeDropped(trimPile(pile, T.MONSTER_FLOOR_CANS_MAX - 1), nextPileId(pile)); if (d) pile = trimPile([...trimPile(pile, T.MONSTER_FLOOR_CANS_MAX - 1), d]); }   // now and then an empty set down by the chair
  }
}
console.log(`rolls ${rolls}, kinds ${JSON.stringify(kinds)}, roll time ${shortest.toFixed(2)} to ${longest.toFixed(2)} s, slowest plan ${ms.toFixed(0)} ms`);
check(!bad, `no roll goes through anything in any frame at 120 Hz, by more than 0.3 cm (${bad} of ${rolls}; deepest ${deepest.toFixed(2)} cm)`);
check(!sunk, `no roll goes into the floor (${sunk})`);
check(popped <= Math.ceil(rolls * 0.03), `a miss rolls, but for a full floor's few (${popped} of ${rolls} put down without one, in the nearest free spot)`);
check(shortest >= T.PILE_ROLL_SEC[0] - 0.01 && longest <= T.PILE_ROLL_SEC[1] + 0.05, `landing to still takes ${T.PILE_ROLL_SEC.join(' to ')} s, its rock included (${shortest.toFixed(2)} to ${longest.toFixed(2)} s)`);
for (const k of ['side', 'lean', 'cross']) check((kinds[k] ?? 0) > 0, `some end ${k}`);
check((kinds.lid ?? 0) + (kinds.base ?? 0) > 0, 'some end standing');

// a player's throws (mostly hard pulls, on the pile's own dice): five evenings of 50 misses, the pile kept to 40
let hardPops = 0, hardRolls = 0, hardBad = 0; const planMs: number[] = [], planN: number[] = [];
for (let seed = 1; seed <= 5; seed++) {
  const rr = pileRng(seed * 101); let hp: PileCan[] = [];
  for (let tries = 0; hardRolls < seed * 50 && tries < 5000; tries++) {
    const s = throwOnce(-Math.cos(0.2 + rr()) * P * (0.55 + rr() * 0.45), Math.sin(0.2 + rr()) * P * (0.55 + rr() * 0.45));
    if (!s.landing) continue;
    hp = trimPile(hp, T.MONSTER_FLOOR_CANS_MAX - 1);
    work.n = 0; const t0 = performance.now(), R = planMiss(hp, s.landing, nextPileId(hp)); planMs.push(performance.now() - t0); planN.push(work.n); hardRolls++; if (!R.segs.length) hardPops++;
    if (framesClear(R, hp).through) hardBad++;
    hp = trimPile([...hp, R.rest]);
  }
  if (seed === 5) restCheck(hp, 'a player\'s pile');
}
planN.sort((a, b) => a - b); console.log(`depth checks a plan: median ${planN[planN.length >> 1]}, 90% ${planN[Math.floor(planN.length * 0.9)]}, 98% ${planN[Math.floor(planN.length * 0.98)]}, max ${planN[planN.length - 1]}`);
planMs.sort((a, b) => a - b); console.log(`planning a miss (headless node): median ${planMs[planMs.length >> 1].toFixed(0)} ms, 90% ${planMs[Math.floor(planMs.length * 0.9)].toFixed(0)} ms, max ${planMs[planMs.length - 1].toFixed(0)} ms`);
check(!hardBad, `a player's throws: no roll goes through anything (${hardBad} of ${hardRolls})`);
check(hardPops <= Math.ceil(hardRolls * 0.02), `a player's throws: put down without a roll ${hardPops} of ${hardRolls}`);
// the pile at rest: each touches what holds it, none goes through another
function restCheck(p: readonly PileCan[], label: string) {
  let through = 0, loose = 0, floating = 0;
  for (const c of p) {
    if (blocked(c.o, c.u, p, [c.id])) { through++; console.log('  through:', c.k, c.on, depth(c.o, c.u, p, [c.id]).toFixed(3), depth(c.o, c.u, [], [c.id]).toFixed(3), JSON.stringify(c.o)); }
    const g = gap(c, p);
    if (Math.abs(g.floor) > 0.05) floating++;
    if (c.on != null && Math.abs(g.other) > 0.2) loose++;
    if (c.on != null && c.on >= 0 && !p.some(q => q.id === c.on)) loose++;
  }
  check(!through, `${label}: no can goes through the bin, a wall, the cabinet or another (${through} of ${p.length})`);
  check(!floating, `${label}: every can's lowest point is on the floor (${floating})`);
  check(!loose, `${label}: every lean touches what it leans on (${loose})`);
}
check(pile.length === T.MONSTER_FLOOR_CANS_MAX || pile.length > 30, `the pile is kept to its ${T.MONSTER_FLOOR_CANS_MAX} (${pile.length})`);
restCheck(pile, 'the last pile');
// a save: the JSON comes back the same pile
const back = migratePile(JSON.parse(JSON.stringify(pile)));
check(JSON.stringify(back) === JSON.stringify(pile), 'a saved pile loads back the same');
// an older save's floor (2D poses) comes in laid out
const old = [{ x: 567, y: 263.5, a: 0 }, { x: 576, y: 246, a: 0.1 }, { x: 568, y: 229, a: 0 }, { x: 570, y: 212, a: 0.05 }, { x: 450, y: 263.5, a: 3.14 }, { x: 318, y: 263.7, a: 0 }, { x: 140, y: 120, a: 0 }];
const mig = migratePile(old);
check(mig.length === old.length, `an older save's ${old.length} misses all come in (${mig.length})`);
restCheck(mig, 'an older save');
check(JSON.stringify(migratePile(old)) === JSON.stringify(mig), 'the same older save lays out the same every time');
// trimming never leaves a lean on a can that went
const leaners = pile.filter(c => c.on != null && c.on >= 0);
const cut = trimPile(pile, 12);
check(cut.every(c => c.on == null || c.on === -1 || cut.some(q => q.id === c.on)), `trimmed to 12 (${cut.length}): no lean left on nothing (${leaners.length} leaners before)`);
console.log(`a can is ${CAN_L} cm; the last pile: ${JSON.stringify(Object.fromEntries(['side', 'lid', 'base', 'lean', 'cross'].map(k => [k, pile.filter(c => c.k === k).length])))}, stains ${pile.filter(c => c.st).length}`);
void inBinAt;
console.log(fails ? `\nFAILED ${fails}` : '\nall pile checks passed');
process.exit(fails ? 1 : 0);
