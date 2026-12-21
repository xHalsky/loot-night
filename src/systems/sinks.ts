// Gold sinks after the city (#221; docs/design/city.md): the Merchant gambles and the Salvage Forge rerolls. The city
// (12 levels) and identifying were the only things gold bought, so from week two gold meant nothing. These two never
// run out, and each pays back in the loop: a gamble can be the upgrade the floors haven't dropped, a reroll fixes the
// one bad line on an item you like.
import { eco } from './plog';
import { T } from '../config/tuning';
import { S, N, RARITIES, type Affix, type HeroId, type Item, type Rarity, type Slot } from '../core/state';
import { genItem, itemEntry, rollAffixLine } from './loot';
import { isClassSlot } from '../data/items';
import { sfx } from '../ui/audio';
import { toastAs } from '../core/fx';
import { weighted } from '../core/rng';
import { save } from './save';
const toast = toastAs('GAME');

/** The item level a gamble rolls at: the deepest floor you've ever reached. */
export const gambleLevel = () => Math.max(1, S.g.record, S.g.night?.deepest ?? 1);
/** What a gamble costs now. */
export const gamblePrice = () => Math.round(T.GAMBLE_PRICE_BASE + T.GAMBLE_PRICE_PER_ILVL * gambleLevel());
/** Why a gamble can't happen now, or ''. */
export function gambleBlocked(): string {
  if (S.g.gold < gamblePrice()) return `Needs ${gamblePrice()} gold.`;
  if (S.g.bag.length >= S.g.bagSize) return 'Your bag is full.';
  return '';
}
/** The hero whose weapon, helm or armor the Merchant gambles for. */
export const gambleFor = () => { const n = N(), id = n.gambleCls; return id && S.g.heroes.some(h => h.id === id) ? id : S.g.heroes[n.heroTab]?.id ?? S.g.heroes[0].id; };
export function setGambleFor(id: HeroId) { if (S.g.heroes.some(h => h.id === id)) { N().gambleCls = id; sfx.ui(); } }

/** Gamble for a slot: pay, roll a rarity on the gamble's own odds, and the item lands in the bag (epics and
 *  legendaries unidentified, like a drop). It is banked: bought in town. */
export function gamble(slot: Slot): Item | null {
  const n = N(), why = gambleBlocked();
  if (why) { toast(why, '#f2c46b'); sfx.refuse(); return null; }
  const price = gamblePrice();
  S.g.gold -= price; eco('gold', -price, 'gamble');
  const rarity: Rarity = RARITIES[weighted([...T.GAMBLE_ODDS])];
  const it = genItem(gambleLevel(), 0, 0, { rarity, slot, cls: isClassSlot(slot) ? gambleFor() : undefined });
  S.g.bag.push(itemEntry(it));
  n.clock += T.GAMBLE_MIN;
  n.gambled = { id: it.id, t: 0 };
  sfx.identify(RARITIES.indexOf(it.rarity));
  toast(`Gambled ${price} gold: ${it.identified ? it.name : `an unidentified ${it.rarity}`}.`, '#f2b84b');
  save();
  return it;
}

/** What rerolling a line of this item costs now: by rarity and item level, more each time it's been rerolled. */
export function rerollCost(it: Item): number {
  return Math.round(T.REROLL_BASE[RARITIES.indexOf(it.rarity)] * (1 + T.REROLL_PER_ILVL * it.ilvl) * T.REROLL_STEP ** (it.rerolls ?? 0));
}
/** Can the Forge reroll this item: identified, with affix lines (commons have none). Locked items can: nothing is lost. */
export const canReroll = (it: Item) => it.identified && it.affixes.length > 0 && !it.asc;   // an Ascendant weapon is what it is (E1)

/** Pay and roll one line: the panel then offers the old line and two new ones (rerollKeep). */
export function rerollLine(id: string, line: number) {
  const n = N(), e = S.g.bag.find(x => x.id === id);
  if (n.reroll || !e || e.kind !== 'item' || !canReroll(e.item) || !e.item.affixes[line]) { sfx.refuse(); return; }
  const it = e.item, cost = rerollCost(it);
  if (S.g.gold < cost) { toast(`Needs ${cost} gold.`, '#f2c46b'); sfx.refuse(); return; }
  S.g.gold -= cost; eco('gold', -cost, 'reroll');
  it.rerolls = (it.rerolls ?? 0) + 1;
  n.clock += T.REROLL_MIN;
  const old = { ...it.affixes[line] }, same = (a: Affix, b: Affix) => a.stat === b.stat && a.amount === b.amount;
  const a = rollAffixLine(it, line); let b = rollAffixLine(it, line);
  for (let k = 0; k < 6 && (same(a, b) || same(b, old)); k++) b = rollAffixLine(it, line);   // two different new rolls
  n.reroll = { id, line, options: [old, a, b] };
  sfx.aoj('souls');
}
/** Keep one of the three: 0 the old line, 1 or 2 a new one. */
export function rerollKeep(k: number) {
  const n = N(), r = n.reroll, e = r && S.g.bag.find(x => x.id === r.id);
  if (!r) return;
  n.reroll = null;
  if (!e || e.kind !== 'item' || !r.options[k]) return;
  e.item.affixes[r.line] = { ...r.options[k] };
  if (k > 0) { toast(`Rerolled: ${e.item.name}.`, '#c9b08a'); sfx.aoj('build'); } else sfx.ui();
  save();
}
