// The Halo Shard (#455; claude/loot-night-floor-rooms.md §4): a piece of Ravenhold's broken halo. Crushed in the dungeon, the
// cathedral's light calls the party home: the town portal's whole sequence from anywhere (not while a boss stands), everything in
// the run banked, this floor included. Used from the Flee window's third button, or a right-click in the bag (it opens the Flee
// window). In town it does nothing. One bag slot each, the rare frame; at most SHARD_MAX held; drops from Tuesday.
import { on } from './week';
import { T } from '../config/tuning';
import { S, N, uid, type BagEntry } from '../core/state';
import { chance } from '../core/rng';

import { fleeWhy, fleeOpen } from './flee';
import { tpStart } from './townportal';
import { plog } from './plog';

export const shardEntry = (): BagEntry => ({ kind: 'shard', id: uid() });
export const shardsHeld = () => S.g.bag.filter(e => e.kind === 'shard').length + (N()?.floorLoot ?? []).filter(l => l.entry.kind === 'shard').length;
/** A won fight (loot.ts rollBattleExtras): a shard now and then, from Thursday, more often after an elite or a boss. */
export function rollShard(out: BagEntry[], big: boolean) {
  if (!on('shard') || shardsHeld() >= T.SHARD_MAX) return;   // O3 (#459): the Halo Shard is Thursday's
  if (chance(T.SHARD_DROP * (big ? T.SHARD_DROP_BIG : 1))) out.push(shardEntry());
}
/** A right-click on one in the bag: in the dungeon, the Flee window (its third button crushes it). */
export function shardUse(): boolean { const n = N(); if (n.location !== 'dungeon') return false; return fleeOpen(); }
/** Crushed (the Flee window's third button): the portal's way home, everything banked. */
export function shardCrush(): boolean {
  const n = N(), i = S.g.bag.findIndex(e => e.kind === 'shard');
  if (i < 0 || !n.flee || n.flee.t < T.FLEE_GUARD_SEC || fleeWhy()) return false;
  S.g.bag.splice(i, 1); n.flee = null;
  plog('shard', { floor: n.floor });
  tpStart(true);
  return true;
}
