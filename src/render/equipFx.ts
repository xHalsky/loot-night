// The equip payoff (#303; claude/loot-night-hint-first.md §3): a non-gamer learns "the ▲ made him stronger" by seeing it.
// An upgrade put on (his power goes up): his sprite in the fight flashes gold for 2 frames (in town, no sprite: his card's
// portrait gets a gold frame), his ◆ on the party card and the hero strip counts up from the old power to the new with a
// green ▲ beside it, and on the save's first upgrade a green "+N" rises over him and fades. A downgrade or a side step:
// the number just changes. Effects only: the game's state never reads it (main.ts sets the hook in bag.ts; the sims don't).
import { T } from '../config/tuning';

type Fx = { hero: number; from: number; to: number; at: number; plus: boolean };
const fxs: Fx[] = [];
let clock: (() => number) | null = null;   // tests and stills hold it still (2 frames are too short to catch otherwise)
const now = () => (clock ? clock() : performance.now() / 1000);
export const setEquipFxClock = (f: (() => number) | null) => { clock = f; };

/** An item went on hero i: his power from -> to. plus: the save's first upgrade. Nothing unless it went up. */
export function equipFxNote(hero: number, from: number, to: number, plus: boolean) {
  if (!(to > from)) return;
  for (let k = fxs.length - 1; k >= 0; k--) if (fxs[k].hero === hero) fxs.splice(k, 1);   // a second one at once: from where it is now
  fxs.push({ hero, from, to, at: now(), plus });
}
/** Hero i's payoff now: the ◆ to show while it counts (and its ▲), the flashes, the "+N" (k: 0 to 1 through it). */
export function equipFxOf(hero: number): { pow: number | null; up: boolean; flash: boolean; card: boolean; plus: { n: number; k: number; rise: number } | null } | null {
  const f = fxs.find(x => x.hero === hero); if (!f) return null;
  const a = now() - f.at, last = Math.max(T.EQUIP_COUNT_SEC, T.EQUIP_CARD_FLASH_SEC, f.plus ? T.EQUIP_PLUS_SEC : 0);
  if (a >= last) { fxs.splice(fxs.indexOf(f), 1); return null; }
  const c = Math.min(1, a / T.EQUIP_COUNT_SEC);
  return {
    pow: c < 1 ? Math.round(f.from + (f.to - f.from) * c) : null, up: c < 1,
    flash: a < T.EQUIP_FLASH_SEC, card: a < T.EQUIP_CARD_FLASH_SEC,
    plus: f.plus && a < T.EQUIP_PLUS_SEC ? { n: f.to - f.from, k: a / T.EQUIP_PLUS_SEC, rise: T.EQUIP_PLUS_RISE } : null,
  };
}
/** Tests and stills: the payoffs on now. */
export const equipFxs = () => fxs.map(f => ({ ...f }));
