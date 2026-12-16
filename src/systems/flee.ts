// Flee (#454; claude/loot-night-floor-rooms.md §3, Paweł 2026-12-14 14:34): run home mid-floor. The run ends now: what was picked
// up on earlier floors of this run is banked, **what was picked up on this floor (items and gold) is left behind**; drops still on
// the floor are lost as always; Souls are kept; the run picks reset as on any bank. In the grace period (before the Gaoler's first
// kill) nothing is lost. Any time in the dungeon except a boss fight (on the floor map the town portal does it). The Halo Shard
// (#455) is the way home with everything: the town portal's whole sequence from mid-floor.
import { T } from '../config/tuning';
import { S, N, type BagEntry } from '../core/state';
import { bankRun, gaolerMercy } from './run';
import { stillOn } from './stills';
import { save } from './save';
import { toastAs } from '../core/fx';
import { plog } from './plog';
import { sfx } from '../ui/audio';
const toast = toastAs('GAME');

/** Why Flee can't be pressed now, or '' when it can. */
export function fleeWhy(): string {
  const n = N();
  if (!n || n.location !== 'dungeon' || !n.run) return 'Only in the dungeon.';
  if (n.enemies.some(e => e.boss && e.hp > 0)) return 'Not while the boss stands.';
  if (n.tp || n.fleeing != null || n.fallen || stillOn() || ['fallen', 'exit', 'descend', 'enter', 'mapChoice'].includes(n.phase)) return 'Not now.';
  return '';
}
/** The plate shows in the dungeon (dimmed when fleeWhy says no), not on the floor map, not while the party leaves. */
export const fleeShown = () => { const n = N(); return !!n && n.location === 'dungeon' && !!n.run && n.phase !== 'mapChoice' && n.fleeing == null && !n.tp; };
/** What Flee would leave behind: this floor's finds (in the bag and worn) and this floor's gold; nothing in the grace period. */
export function fleeLoss(): { items: BagEntry[]; worn: number; gold: number; grace: boolean; earlier: number[] } {
  const n = N(), fl = n.floor;
  const grace = gaolerMercy();
  const items = grace ? [] : S.g.bag.filter(e => e.run && e.fl === fl);
  const worn = grace ? 0 : S.g.heroes.reduce((a, h) => a + Object.values(h.gear).filter(it => it?.run && it.fl === fl).length, 0);
  const gold = grace ? 0 : Math.max(0, (n.run?.gold ?? 0) - (n.floorGold0 ?? 0));
  const earlier: number[] = []; for (let f = n.run?.startFloor ?? fl; f < fl; f++) earlier.push(f);
  return { items, worn, gold, grace, earlier };
}
/** This floor's find, in the bag's crimson ring (it stays behind on a Flee). */
export const foundHere = (e: { run?: boolean; fl?: number }) => { const n = N(); return !!e.run && n?.location === 'dungeon' && e.fl === n.floor && !gaolerMercy(); };

/** The FLEE plate: the window opens (the RPG holds while it is up; real life doesn't). */
export function fleeOpen() { const n = N(); if (fleeWhy()) return false; n.flee = { t: 0, shard: false }; return true; }
/** STAY (Esc, a click outside): nothing happens. Nothing answers in the window's first FLEE_GUARD_SEC. */
export function fleeStay() { const n = N(); if (!n.flee || n.flee.t < T.FLEE_GUARD_SEC) return false; n.flee = null; return true; }
/** The RPG holds while the window is up. */
export const fleeHold = () => { const n = N(); return !!n?.flee || (n?.fleeing != null && n.fleeing < T.FLEE_RUN_SEC); };   // the run-off too
/** FLEE: the party runs off the left edge, the dark, the town (`fleeing` counts the seconds; the loss lands at the dark). */
export function fleeGo() {
  const n = N(); if (!n.flee || n.flee.t < T.FLEE_GUARD_SEC || fleeWhy()) return false;
  n.flee = null; n.fleeing = 0; sfx.click();
  return true;
}
export function updateFlee(dt: number) {
  const n = N(); if (!n) return;
  if (n.flee) n.flee.t += dt;
  if (n.fleeing == null) return;
  const before = n.fleeing; n.fleeing += dt;
  if (before < T.FLEE_RUN_SEC && n.fleeing >= T.FLEE_RUN_SEC) fleeLand();
  if (n.fleeing >= T.FLEE_RUN_SEC + T.FLEE_FADE_IN_SEC) n.fleeing = undefined;
}
/** The dark: this floor's finds go, the rest is banked, the party is in town. */
export function fleeLand() {
  const n = N(); if (!n.run) { n.fleeing = undefined; return; }
  const L = fleeLoss(), fl = n.floor;
  if (!L.grace) {
    const gone = new Set(L.items.map(e => e.id));
    S.g.bag = S.g.bag.filter(e => !gone.has(e.id));
    for (const h of S.g.heroes) for (const [k, it] of Object.entries(h.gear)) if (it?.run && it.fl === fl) delete h.gear[k as keyof typeof h.gear];
    n.run.gold = Math.max(0, n.run.gold - L.gold);
    if (n.selected && !S.g.bag.some(e => e.id === n.selected)) n.selected = null;
  }
  plog('flee', { floor: fl, items: L.items.length + L.worn, gold: L.gold, grace: L.grace });
  n.clock += T.COST_TRAVEL_MIN;
  bankRun();
  save();
  leaveToTown();
  toast(L.grace || (!L.items.length && !L.worn && !L.gold) ? 'The party fled home. Nothing was left behind.' : `The party fled home. Left behind: ${L.items.length + L.worn} items, ${L.gold} gold.`, '#a999bd');
}
let leave: () => void = () => {};
/** dungeon.ts gives the way to town (its cleanup), so this file doesn't import it (a cycle). */
export const setFleeLeave = (f: () => void) => { leave = f; };
const leaveToTown = () => leave();
/** 0..1 of the dark over the battle area while the party flees: the dither in, then the town fading in. */
export function fleeDark(): number {
  const t = N()?.fleeing; if (t == null) return 0;
  if (t < T.FLEE_RUN_SEC) return Math.max(0, (t - T.FLEE_RUN_SEC * 0.4) / (T.FLEE_RUN_SEC * 0.6));
  return Math.max(0, 1 - (t - T.FLEE_RUN_SEC) / T.FLEE_FADE_IN_SEC);
}
/** How far left the party has run (grid px) while fleeing. */
export const fleeRun = () => { const t = N()?.fleeing; return t == null || t >= T.FLEE_RUN_SEC ? 0 : Math.round(t * T.FLEE_RUN_PACE); };
