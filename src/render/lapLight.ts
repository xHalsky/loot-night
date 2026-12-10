// The lap sit lit by the monitor (0.256.0; docs/design/her-sprites.md, the lap screen light): which of her 4 baked light levels
// (0 darkest .. 3 brightest) shows in the webcam this frame. View only: reads the battle's own render signals (n.juice, the
// moments the battle area already draws; n.floorLoot, the drops already on the floor), never writes state, and draws its dice
// from its own generator, never Math.random (the seeded sims replace Math.random). No colour maths: the levels are baked pictures.
import { T } from '../config/tuning';
import type { Night } from '../core/state';

const BIG = new Set(['cast', 'ult', 'crit', 'stab', 'exec']);
let seed = 0x2f6b9d3 ^ (Date.now() & 0xffffff);
/** Render-only dice (mulberry32): the light's flicker never touches the game's Math.random. */
export function lightRand(): number { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

interface LightState { last?: number; on: boolean; level: number; until: number; flashAt: number; seen: WeakSet<object>; log: { t: number; why: string }[] }
const L: LightState = { on: false, level: T.LAP_LIGHT_IDLE[1], until: 0, flashAt: -1, seen: new WeakSet(), log: [] };

/** A big battle moment now, from what the battle already hands the renderer: a skill or ultimate cast, a crit, a big hit, Backstab's
 *  stab, EXECUTE, an item dropping. Each counts once (the first frame it is seen). */
function bigMoment(n: Night): string | null {
  let why: string | null = null;
  for (const j of n.juice) { if (L.seen.has(j)) continue; L.seen.add(j); if (BIG.has(j.kind) || (j.kind === 'hit' && j.power >= T.LAP_LIGHT_BIG_HIT)) why = why ?? j.kind; }
  for (const f of n.floorLoot) { if (L.seen.has(f)) continue; L.seen.add(f); why = why ?? 'drop'; }
  return why;
}
/** The level this frame. `now` in seconds (the page's clock); `still`: reduced motion (a fixed level, nothing moves). */
export function lapLightLevel(n: Night, now: number, still = false, rand: () => number = lightRand): number { return (L.last = pick(n, now, still, rand)); }
function pick(n: Night, now: number, still: boolean, rand: () => number): number {
  if (!L.on) { L.on = true; for (const j of n.juice) L.seen.add(j); for (const f of n.floorLoot) L.seen.add(f); L.flashAt = -1; L.until = 0; }   // what was there before she sat down does not flash
  const why = bigMoment(n);
  if (still) return T.LAP_LIGHT_STILL;
  if (why) { L.flashAt = now; L.log.push({ t: now, why }); if (L.log.length > 40) L.log.shift(); }   // a new moment restarts the flash, never stacks
  if (L.flashAt >= 0) {
    let at = now - L.flashAt;
    for (const [lv, sec] of T.LAP_LIGHT_FLASH) { if (at < sec) return (L.level = lv); at -= sec; }
    L.flashAt = -1; L.until = 0;
  }
  if (now >= L.until || !T.LAP_LIGHT_IDLE.includes(L.level as 0 | 1)) {
    const [a, b] = T.LAP_LIGHT_IDLE, [h0, h1] = T.LAP_LIGHT_HOLD_SEC;
    L.level = L.level === a ? b : L.level === b ? a : (rand() < 0.5 ? a : b);
    L.until = now + h0 + (h1 - h0) * rand();
  }
  return L.level;
}
/** She got up: the next lap sit starts fresh. */
export function lapLightOff() { L.on = false; }
/** For the tests: the flashes seen and why. */
export const lapLightLog = () => L.log.slice();
/** For the tests: the level last shown (undefined before the first lap sit). */
export const lapLightNow = () => L.last;
