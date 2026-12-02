// The loot goblin's rules (#245; docs/design/dungeon.md): how fast he runs on a floor, and where he stands.
import { T } from '../config/tuning';
import { N } from '../core/state';

/** His speed multiplier on a floor: +5% per floor past the first, capped. */
export const goblinMult = (floor: number) => Math.min(T.GOBLIN_SPEED_MAX, 1 + T.GOBLIN_SPEED_PER_FLOOR * (floor - 1));
/** Seconds he is on screen on a floor (fixed at spawn). */
export const goblinDur = (floor: number) => T.GOBLIN_RUN_PX / (T.GOBLIN_SPEED * goblinMult(floor));
/** A goblin comes in at the right edge (the one spawn point: a won battle, the Goblin Den, the debug button). */
export function spawnGoblin() { const n = N(); n.goblin = { t: 0, dur: goblinDur(n.floor), caught: null, x: 0 }; }
/** His x on the grid: running, a straight line across; caught, where the click left him (the floor carries it). */
export function goblinX(g: { t: number; dur: number; caught: number | null; x: number }) { return g.caught === null ? 320 - (g.t / g.dur) * T.GOBLIN_RUN_PX : g.x; }
