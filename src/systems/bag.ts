import { S, N, rarityIdx, type Item, type BagEntry, type Hero } from '../core/state';
import { plog } from './plog';
import { isUpgradeForSomeone } from './boys';
import { removeEntry, entryName, entryColor, swapDrop, isLocked, cap } from './loot';
import { useFeather } from './dungeon';
import { maxHp, heroPower } from './stats';
import { toastAs } from '../core/fx';
import { heroLabel, HERO_CLASS } from '../data/heroes';
import { canWear, setPieces } from './gear';
import { T } from '../config/tuning';
const toast = toastAs('LOOT');   // feed tag (#49)
import { sfx } from '../ui/audio';
import { shardUse } from './shard';

/** Clicking a bag slot: swap target while the full-bag popup is open, else select it. */
export function clickBagSlot(id: string) {
  const n = N();
  if (n.dropPopup) { swapDrop(id); return; }
  n.selected = n.selected === id ? null : id;
  sfx.ui();
}

/** The window's close box: the discard card's grey cross is Keep (#257), else it closes the item window. */
export function closeSelection() { const n = N(); if (n.discardAsk) { n.discardAsk = null; return; } n.selected = null; }

/** The equip payoff (#303): main.ts sets it in the browser (hero, power before, power after). Effects only: the sims never
 *  set it, so nothing here is computed for them. */
let equipFx: ((hero: number, from: number, to: number) => void) | null = null;
export const setEquipFx = (f: typeof equipFx) => { equipFx = f; };

export function equipOn(heroIdx: number) { const n = N(); if (n.selected) equipItemOn(n.selected, heroIdx); }

/** Equip a bag item on a hero (drag and drop, right-click, or the Equip buttons). False when it didn't go on: the
 *  wrong class shakes the item in its square (#113), the wrong slot says which one. */
/** A piece coming off a hero back into the bag keeps its run mark (#509): this run's find is unbanked again (and its floor, for
 *  Flee), so taking a piece off can't bank it, and a wipe takes it as it takes the rest of the bag. */
function runMark(e: BagEntry & { kind: 'item' }): BagEntry { if (e.item.run) { e.run = true; e.fl = e.item.fl; } return e; }
export const equipRefusal = (it: Item, h: Hero, wantSlot?: string): 'class' | 'slot' | 'unknown' | null => !canWear(h, it) ? 'class' : wantSlot && it.slot !== wantSlot ? 'slot' : !it.identified ? 'unknown' : null;
export function equipItemOn(itemId: string, heroIdx: number, wantSlot?: string): boolean {
  const n = N();
  const i = S.g.bag.findIndex(e => e.id === itemId);
  const e = S.g.bag[i];
  const h = S.g.heroes[heroIdx];
  if (!e || e.kind !== 'item' || !h) { if (e && e.kind === 'feather') useFeather(e.id); if (e && e.kind === 'shard') shardUse(); return false; }   // the Halo Shard (#455): the Flee window
  const no = equipRefusal(e.item, h, wantSlot);
  if (no === 'class') {
    n.reject = { id: e.id, t: T.WRONG_CLASS_SHAKE_SEC, glow: T.RIGHT_CLASS_GLOW_SEC };   // shakes; whose it is glows (#121)
    toast(`${HERO_CLASS[e.item.cls!]} only: ${heroLabel(h.id)} can't use it.`, '#ff8a80'); sfx.refuse(); return false;
  }
  if (no === 'slot') { toast(`That goes in the ${e.item.slot} slot.`, '#a999bd'); sfx.refuse(); return false; }
  if (no === 'unknown') { toast('Identify it at the Appraiser in town first.', '#b98cff'); sfx.refuse(); return false; }
  const ratio = h.hp / maxHp(h), p0 = equipFx ? heroPower(h) : 0;
  plog('equip', { slot: e.item.slot, rar: e.item.rarity, up: isUpgradeForSomeone(e.item), ilvl: e.item.ilvl, hero: h.id });
  const old: Item | undefined = h.gear[e.item.slot];
  h.gear[e.item.slot] = e.item;
  if (old) S.g.bag[i] = runMark({ kind: 'item', id: old.id, item: old });
  else S.g.bag.splice(i, 1);
  if (!h.downed) h.hp = Math.max(1, Math.round(maxHp(h) * ratio));
  n.selected = null;
  n.heroTab = heroIdx;
  if (e.item.set) plog('set', { set: e.item.set, pieces: setPieces(h, e.item.set), hero: h.id });
  if (e.item.legend) plog('equip_legend', { legend: e.item.legend, hero: h.id });
  toast(`${heroLabel(h.id)} equipped ${e.item.name}`, '#f2e9d8'); sfx.aoj('equip');
  equipFx?.(heroIdx, p0, heroPower(h));
  return true;
}

export function dropSelected() {
  const n = N();
  if (!n.selected) return;
  if (isLocked(n.selected)) { toast('Locked. Unlock it first (L).', '#f2c46b'); sfx.refuse(); return; }
  const e = removeEntry(n.selected);
  if (e) { toast(`Dropped ${entryName(e)}`, '#a999bd'); sfx.aoj('drop'); }
}

export function useSelected() {
  const n = N();
  const e = S.g.bag.find(x => x.id === n.selected);
  if (e && e.kind === 'feather') useFeather(e.id);
  if (e && e.kind === 'shard') shardUse();
}

export function setHeroTab(i: number) { N().heroTab = i; sfx.uiTab(); }   // #192: a hero picked

/** Drag a worn item back to the bag. False when it stays on (a full bag). */
export function unequip(heroIdx: number, slot: string): boolean {
  const h = S.g.heroes[heroIdx];
  const it = h?.gear[slot as Item['slot']];
  if (!it) return false;
  if (S.g.bag.length >= S.g.bagSize) { toast('Bag is full.', '#ff8a80'); sfx.refuse(); return false; }
  const ratio = h.hp / maxHp(h);
  delete h.gear[slot as Item['slot']];
  S.g.bag.push(runMark({ kind: 'item', id: it.id, item: it }));
  if (!h.downed) h.hp = Math.max(1, Math.min(maxHp(h), Math.round(maxHp(h) * ratio)));
  sfx.aoj('unequip');
  return true;
}

/** The trash can (#148, loot.md): an item dragged onto it is gone for good, no question asked and nothing back (Salvage
 *  is the paid way out). A bag entry, or a piece a hero wears (his HP keeps its share, as unequip). A locked item stays:
 *  the lock is the player's own "keep this". True when it went. */
export function trashItem(from: { bag: string } | { hero: number; slot: string }, say = true): boolean {
  if ('bag' in from) {
    const e = S.g.bag.find(x => x.id === from.bag);
    if (!e) return false;
    if (e.kind === 'item' && e.item.locked) { toast('Locked. Unlock it first (L).', '#f2c46b'); sfx.refuse(); return false; }
    removeEntry(e.id);
    const n = N(); n.fresh = n.fresh.filter(f => f.id !== e.id);
    if (say) toast(`Destroyed ${entryName(e)}.`, '#c9a46a');
  } else {
    const h = S.g.heroes[from.hero], it = h?.gear[from.slot as Item['slot']];
    if (!it) return false;
    if (it.locked) { toast('Locked. Unlock it first (L).', '#f2c46b'); sfx.refuse(); return false; }
    const ratio = h.hp / maxHp(h);
    delete h.gear[from.slot as Item['slot']];
    if (!h.downed) h.hp = Math.max(1, Math.min(maxHp(h), Math.round(maxHp(h) * ratio)));
    if (say) toast(`Destroyed ${it.identified ? it.name : 'an unidentified item'}.`, '#c9a46a');
  }
  sfx.trash();
  return true;
}

// ---- Discard by dragging onto the fight, and the T key (#257, docs/design/loot.md) ----

export type DiscardRef = { bag: string } | { hero: number; slot: string };
/** An item (bag entry, map, feather or worn piece) by its id, with what the discard rules need: its name and colour for
 *  the feed, whether it is locked, whether it asks first (epic and up, or unidentified: T.DISCARD_CONFIRM_FROM; maps and
 *  feathers have no rarity here and never ask). */
export function discardLookup(id: string): { ref: DiscardRef; name: string; color: string; locked: boolean; asks: boolean; entry?: BagEntry } | null {
  const e = S.g.bag.find(x => x.id === id);
  if (e) {
    const it = e.kind === 'item' ? e.item : null;
    return { ref: { bag: id }, name: entryName(e), color: entryColor(e), locked: !!it?.locked, asks: !!it && (!it.identified || rarityIdx(it.rarity) >= T.DISCARD_CONFIRM_FROM), entry: e };
  }
  for (let i = 0; i < S.g.heroes.length; i++) {
    for (const slot of Object.keys(S.g.heroes[i].gear)) {
      const it = S.g.heroes[i].gear[slot as Item['slot']];
      if (it && it.id === id) return { ref: { hero: i, slot }, name: it.identified ? it.name : `??? Unidentified ${cap(it.rarity)}`, color: entryColor({ kind: 'item', id, item: it }), locked: !!it.locked, asks: !it.identified || rarityIdx(it.rarity) >= T.DISCARD_CONFIRM_FROM };
    }
  }
  return null;
}
/** Throw an item away by dragging it onto the fight or hitting T on it (#257). 'locked': refused, nothing happens
 *  (the same "nuh-uh" as the trash can); 'ask': epic and up or unidentified, the confirm card is open and the item stays
 *  where it is; 'gone': destroyed, nothing back, one feed line in its colour. Never a floor drop: no pillar, no hold timer. */
export function discardItem(id: string): 'gone' | 'ask' | 'locked' | 'none' {
  const d = discardLookup(id);
  if (!d) return 'none';
  if (d.locked) { toast('Locked. Unlock it first (L).', '#f2c46b'); sfx.refuse(); return 'locked'; }
  if (d.asks) { N().discardAsk = id; sfx.ui(); return 'ask'; }
  return destroyDiscarded(d) ? 'gone' : 'none';
}
/** Discard on the confirm card (the button, or T again). */
export function discardYes() {
  const n = N(), id = n.discardAsk; n.discardAsk = null;
  const d = id ? discardLookup(id) : null;
  if (!d) return;
  if (d.locked) { toast('Locked. Unlock it first (L).', '#f2c46b'); sfx.refuse(); return; }   // locked while the card was open
  destroyDiscarded(d);
}
export function discardKeep() { N().discardAsk = null; sfx.ui(); }
function destroyDiscarded(d: NonNullable<ReturnType<typeof discardLookup>>): boolean {
  const n = N();
  if (!trashItem(d.ref, false)) return false;
  if (n.discardAsk) n.discardAsk = null;
  toast(`Discarded: ${d.name}.`, d.color);
  return true;
}
