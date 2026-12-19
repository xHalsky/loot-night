import { T } from '../config/tuning';

// The Trick pour (#399; docs/design/goblin-fuel-rework.md §5): the drink scored like a skating game's combo. Each drop that goes
// down scores TRICK_DROP x its height's multiplier (how far it fell from the hole) x the combo's multiplier (+1 for every
// TRICK_COMBO_STEP drops caught, at most TRICK_COMBO_MAX). The combo's points are live until it lands (the stream off his mouth
// for TRICK_LAND_SEC, the can let go, or empty): then they go into the score. A cough bails it: the live points are gone and the
// multiplier starts again. The score climbs a gauge of four tiers (TRICK_TIERS), three notches each. A notch passed pops its
// callout once, in order, as the live combo passes it (the build's call: with a feathered pour a combo often lands only when the can is
// empty, so the meter would sit still all pour long); a tier's bonus comes only with banked points (the rules, systems/monster.ts:
// real life only), so a bail can cost a bonus the callouts already teased.
// No drawing and no state of the game here: test/trick.ts runs it headless.

export const TIER_NAMES = ['SIP', 'GULP', 'CHUG', 'GOBLIN'] as const;
export const TIER_BONUS = ['Extra fizz', 'Sharp ears', 'Clean burn', 'Lucky can'] as const;   // F4 (#486): Hush and Wired went
export const TIER_LINE = ['SIP: HUSH', 'GULP: SHARP EARS', 'CHUG: WIRED', 'GOBLIN MODE: A LUCKY CAN'] as const;
/** Paweł's callouts (2026-12-11 13:21, 13:22), three a tier, in order. */
export const CALLOUTS = ['GG!', 'EZ!', 'NOT BAD, NOOB!', 'QQ BITCHES!', 'SHEESH!', '360 NO SCOPE SIP!', 'HEADSHOT!', 'ABSOLUTE UNIT!', 'SHAKA BROOO!', 'GOBLIN GOD!', 'TOUCH GRASS? NEVER!', '100% GREED!!!'] as const;
export const HEIGHT_WORDS = ['', 'HIGH POUR', 'SKY POUR', 'WATERFALL'] as const;

export interface Trick {
  score: number;          // banked
  live: number;           // the combo's points, not banked yet
  caught: number;         // drops in this combo
  mult: number;           // the combo's multiplier now
  height: number;         // the last drop's height multiplier (1 to 4)
  lastCatch: number;      // when the last drop went down (s)
  notch: number;          // notches passed (0 to 12)
  tier: number;           // tiers reached (0 to 4)
  calls: number[];        // notches passed (by the score and the live combo) and not shown yet (their callout's index), oldest first
  tiers: number[];        // tiers reached and not applied yet, oldest first
  bails: number;
}
export const newTrick = (): Trick => ({ score: 0, live: 0, caught: 0, mult: 1, height: 1, lastCatch: -1e9, notch: 0, tier: 0, calls: [], tiers: [] , bails: 0 });

/** The height multiplier for a drop that fell this many px from the hole. */
export function heightMult(fall: number) { const H = T.TRICK_HEIGHTS; return fall >= H[2] ? 4 : fall >= H[1] ? 3 : fall >= H[0] ? 2 : 1; }
/** A score's place on the gauge, 0..1: each tier a quarter, linear inside it. */
export function gaugeAt(score: number) {
  const TT = T.TRICK_TIERS; let lo = 0;
  for (let k = 0; k < 4; k++) { if (score < TT[k]) return (k + (score - lo) / (TT[k] - lo)) / 4; lo = TT[k]; }
  return 1;
}
/** The score that is notch n (1 to 12): the tier's span cut in three, the third on the tier's line. */
export function notchAt(n: number) { const TT = T.TRICK_TIERS, k = Math.ceil(n / 3) - 1, lo = k ? TT[k - 1] : 0; return lo + ((TT[k] - lo) * (n - 3 * k)) / 3; }

/** A drop went down at time t, having fallen `fall` px. */
export function trickCatch(s: Trick, fall: number, t: number) {
  s.caught++; s.mult = Math.min(T.TRICK_COMBO_MAX, 1 + Math.floor(s.caught / T.TRICK_COMBO_STEP));
  s.height = heightMult(fall);
  s.live += T.TRICK_DROP * s.height * s.mult; s.lastCatch = t;
  while (s.notch < 12 && s.score + s.live >= notchAt(s.notch + 1)) { s.notch++; s.calls.push(s.notch - 1); }
}
/** The combo lands: its points go in, the notches and tiers they pass are queued. */
export function trickLand(s: Trick) {
  if (!s.live) { s.caught = 0; s.mult = 1; return; }
  s.score += s.live; s.live = 0; s.caught = 0; s.mult = 1;
  while (s.tier < 4 && s.score >= T.TRICK_TIERS[s.tier]) { s.tier++; s.tiers.push(s.tier - 1); }
}
/** Each frame: it lands when the stream has been off his mouth TRICK_LAND_SEC, or the can is let go or empty. */
export function trickTick(s: Trick, t: number, held: boolean, empty: boolean) {
  if (s.live && (t - s.lastCatch >= T.TRICK_LAND_SEC || !held || empty)) trickLand(s);
}
/** A cough: the live combo is gone, the multiplier starts again. */
export function trickBail(s: Trick) { if (s.live || s.caught) s.bails++; s.live = 0; s.caught = 0; s.mult = 1; }
/** The end card's line: "TRICK POUR 18,240: CHUG. Extra fizz, Sharp ears, Clean burn." ('' if nothing scored). */
export function trickLine(s: Trick) {
  if (!s.score) return '';
  const n = s.score.toLocaleString('en-US');
  return s.tier ? `TRICK POUR ${n}: ${s.tier === 4 ? 'GOBLIN MODE' : TIER_NAMES[s.tier - 1]}. ${TIER_BONUS.slice(0, s.tier).join(', ')}.` : `TRICK POUR ${n}.`;
}
