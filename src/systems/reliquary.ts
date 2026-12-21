import { T } from '../config/tuning';
import { S, N, type HeroId } from '../core/state';
import { ASCENDANTS } from '../data/ascendant';
import { fmtClock, toastAs } from '../core/fx';
import { sfx } from '../ui/audio';
import { plog } from './plog';
import { genAscendant, itemEntry } from './loot';
import { totalityNow } from './eclipse';
import { heroById } from './positions';
import { maxHp } from './stats';
const toast = toastAs('GAME');

// Totality (E3, #536; docs/design/eclipse.md): the Eclipsed joins the floor you are on at 00:00, and his fall leaves the Ascendant
// Reliquary. Tonight it is on the floor, then carried (unbanked: a wipe takes it, with no second Eclipsed); banked, it is the save's
// (S.g.relic) and opens at the altar in town or on the morning: one weapon of the four. One in a save.

/** The Eclipsed is still to come tonight: he is the next fight on the floor (the first one after totality, or after a wipe). */
export function eclipsedDue(): boolean {
  const n = N();
  return totalityNow() && !S.g.relic && !n.relic && (!n.ecl?.killed || (T.ECL_SECOND && !!n.ecl.lost));
}
/** He falls: the Reliquary lies where he stood. */
export function eclipsedDown(x: number) {
  const n = N();
  n.ecl = { ...n.ecl, fight: false, killed: true, lost: false };
  n.relic = { on: 'floor', x, fl: n.floor, t: 0 };
  plog('eclipse', { what: 'kill', floor: n.floor, tries: n.ecl.tries ?? 1, sec: Math.round(n.threat - (n.ecl.at ?? n.threat)), clock: Math.floor(n.clock) });
  toast('The Eclipsed falls. He leaves a Reliquary.', '#a9dcff');
}
/** It lies on the floor: the party stands there until you take it. */
export const relicOnFloor = (): boolean => S.g.night?.relic?.on === 'floor';
/** Yours, unbanked. */
export function relicTake(): boolean {
  const n = N(); if (!relicOnFloor()) return false;
  n.relic!.on = 'carried'; n.relic!.t = 0; sfx.legendary();
  plog('eclipse', { what: 'claim', floor: n.floor, clock: Math.floor(n.clock) });
  toast('The Ascendant Reliquary is yours. Bank it: a wipe takes it.', '#f7fbff');
  return true;
}
/** Banked (the portal, Flee, the shard, the grace period, the night's end): it waits for you at the altar, or on the morning. */
export function relicBank(why = 'bank') {
  const n = S.g.night; if (!n?.relic) return;
  S.g.relic = { s: 'banked', fl: n.relic.fl }; n.relic = undefined;
  plog('eclipse', { what: 'banked', why });
  toast('The Reliquary is banked. It opens at the altar in Ravenhold.', '#f7fbff');
}
/** A wipe with it unbanked: gone. True when there was one to lose. */
export function relicLost(): boolean {
  const n = N(); if (!n.relic) return false;
  n.relic = undefined; n.ecl = { ...n.ecl, lost: true };
  plog('eclipse', { what: 'lost', floor: n.floor });
  return true;
}
/** It is banked and closed: the altar answers, and the morning opens on it. */
export const relicWaits = (): boolean => S.g.relic?.s === 'banked';
/** The altar in town. */
export function relicOpen(): boolean { const n = S.g.night; if (!n || !relicWaits() || n.location !== 'town') return false; n.relicOpen = true; sfx.aoj('floor'); return true; }
export function relicClose() { const n = S.g.night; if (n) n.relicOpen = false; }
/** One of the four; the others go dark. It goes in the bag; with no room there, his hand, and what he held waits as a drop. */
export function relicPick(hero: HeroId): boolean {
  const r = S.g.relic; if (r?.s !== 'banked' || !heroById(hero)) return false;
  const it = genAscendant(hero, r.fl), h = heroById(hero)!, n = S.g.screen === 'night' ? S.g.night : null;
  S.g.relic = { s: 'taken', fl: r.fl, hero };
  if (S.g.bag.length < S.g.bagSize) { S.g.bag.push(itemEntry(it)); if (n) n.fresh.push({ id: it.id, t: T.BAG_NEW_SEC }); }
  else {
    const old = h.gear.weapon, k = h.hp / maxHp(h); h.gear.weapon = it; if (!h.downed) h.hp = Math.max(1, Math.round(maxHp(h) * k));
    if (old) { const e = itemEntry(old); if (n) n.dropQueue.push(e); else (S.g.carry ??= { goodwill: 0, drops: [] }).drops.push(e); }
  }
  if (n) n.relicOpen = false;
  plog('eclipse', { what: 'weapon', hero, ilvl: r.fl });
  toast(`${ASCENDANTS[hero].name}. The other three go dark.`, '#f7fbff'); sfx.legendary();
  return true;
}
export const relicClock = () => fmtClock(T.ECL_TO);
