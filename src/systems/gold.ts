import { T } from '../config/tuning';
import { S, N, type Enemy } from '../core/state';
import { chance, rand } from '../core/rng';
import { ENEMY_BY_ID } from '../data/enemies';
import { ENEMY_SLOTS } from '../core/arena';
import { sfx } from '../ui/audio';
import { gainGold } from './run';
import { owns } from './tree';
import { tutDid } from './tutorial';
import { PACE, BAND } from './pacing';
import { partySay } from './party';
import { cardOn } from './picks';   // run picks' Gilded Floors (RP7)

// Gold on the floor (#219; Paweł, 2026-12-01: "I want the feeling that Diablo 1's gold pickup was"). A kill leaves a
// pile of coins now and then (an elite or a boss always), bigger the tougher the enemy and the deeper the floor, in
// three looks by its amount. It is taken by hand like loot (a click, Space for the leftmost drop, Light Fingers on
// Hixx's tree takes it by himself) and flies into the gold counter with its coins; gold never needs a bag slot. A
// pile left drifts with the floor to the left edge and is gone. Taken during a run it is the run's (unbanked) gold.

let seq = 0;
/** A pile's look by its amount: 0 a few coins, 1 a heap, 2 a hoard. */
export const pileOf = (amount: number) => (amount >= T.GOLD_PILE_BIG ? 2 : amount >= T.GOLD_PILE_MID ? 1 : 0);

/** How much an enemy leaves: the floor's base, its kind's toughness (by HP), an elite's and a boss's share. */
export function goldFor(e: Enemy, floor: number): number {
  const hp = ENEMY_BY_ID[e.defId]?.hp ?? T.GOLD_HP_REF;   // its kind's HP (the boss's, the troll's too), not this one's (that grows with the floor)
  const tough = (hp / T.GOLD_HP_REF) ** T.GOLD_HP_EXP * (e.elite ? T.GOLD_ELITE_MULT : 1) * (e.boss ? T.GOLD_BOSS_MULT : 1);
  return Math.max(1, Math.round((T.GOLD_BASE + T.GOLD_PER_FLOOR * floor) * tough * rand(T.GOLD_SPREAD[0], T.GOLD_SPREAD[1])));
}

/** A kill: gold where the enemy fell, a little in front of its item (the two must not share a spot). */
export function dropGold(e: Enemy, held = false) {
  const n = N();
  if (!e.boss && !e.elite && !chance(T.GOLD_DROP_CHANCE)) return;
  const amount = Math.round(goldFor(e, n.floor) * (cardOn('gildedFloors') ? T.RP_GILDED_MULT : 1)), x = (ENEMY_SLOTS[e.slot]?.x ?? 200) - 9 + rand(-4, 4);
  if (held) return;   // P1 (#525): the first pack's gold waits for its last kill: rolled as ever, thrown away (the same draws, the random stream does not move)
  n.floorGold.push({ id: ++seq, x, amount, t: 0 }); partySay('GOLD'); BAND.gold += amount;
  PACE.goldPiles++;
  sfx.aoj(pileOf(amount) === 2 ? 'goldhoard' : 'golddrop');   // the coins landing on the stone
}

/** Take a pile (a click on it, Space, Light Fingers): it jumps off the stone and flies into the gold counter. id null:
 *  the leftmost (Space). */
export function takeGold(id: number | null, auto = false): boolean {
  const n = N();
  if (n.location !== 'dungeon' || n.phase === 'fallen') return false;   // fallen (#234)
  const p = id == null ? leftmostGold() : n.floorGold.find(x => x.id === id);
  if (!p) return false;
  n.floorGold = n.floorGold.filter(x => x !== p);
  n.goldFlights.push({ x0: p.x, amount: p.amount, t: 0, dur: T.GOLD_LIFT_SEC + T.GOLD_FLIGHT_SEC });
  PACE.goldTaken += p.amount;
  sfx.aoj('goldpick');   // Diablo's: the coins, the moment you take them
  return true;
}
export const leftmostGold = () => { const g = N().floorGold; return g.length ? g.reduce((a, b) => (b.x < a.x ? b : a)) : null; };

/** Light Fingers (Hixx's tree): I takes gold too (it is never a rare), II everything. */
const lightFingersGold = () => S.g.heroes.some(h => h.id === 'rogue') && (owns('rogue', 'lf1') || owns('rogue', 'lf2'));

/** The corridor moved dx grid px: the piles with it; at the left edge one is gone. */
export function moveFloorGold(dx: number) {
  const n = N();
  for (const p of n.floorGold) p.x -= dx;
  for (const p of n.floorGold.filter(x => x.x <= T.LOOT_EDGE_X)) PACE.goldLost += p.amount;
  n.floorGold = n.floorGold.filter(x => x.x > T.LOOT_EDGE_X);
}

/** The flights land (the counter swells), the piles age, Light Fingers takes what he sees. */
export function updateGold(dt: number) {
  const n = N();
  if (n.goldBump > 0) n.goldBump = Math.max(0, n.goldBump - dt);
  for (const f of n.goldFlights) f.t += dt;
  for (const f of n.goldFlights.filter(x => x.t >= x.dur)) landGold(f.amount);
  n.goldFlights = n.goldFlights.filter(x => x.t < x.dur);
  for (const p of n.floorGold) p.t += dt;
  if (lightFingersGold()) for (const p of [...n.floorGold]) if (p.t >= T.LOOT_LF_DELAY_SEC) takeGold(p.id, true);
}
function landGold(amount: number) {
  gainGold(amount);   // during a run: the run's, unbanked until the town portal
  N().goldBump = T.GOLD_BUMP_SEC;
}

/** Leaving the floor (its end, the night's end): what is in the air lands; the piles stay behind. */
export function leaveFloorGold() {
  const n = N();
  for (const f of n.goldFlights) landGold(f.amount);
  for (const p of n.floorGold) PACE.goldLost += p.amount;
  n.goldFlights = []; n.floorGold = [];
}
