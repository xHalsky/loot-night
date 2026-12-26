import { T } from '../config/tuning';
import { on, rules } from './week';
import { cardOn } from './picks';
import { eco, plog, bagLog } from './plog';
import { S, N, uid, RARITIES, rarityIdx, SLOTS, type Night, type BagEntry, type Item, type Rarity, type Stat, type MapKind, type Slot, type Enemy, type HeroId, type Affix } from '../core/state';
import { pick, weighted, chance, rand } from '../core/rng';
import { ADJECTIVES, SLOT_STATS, nounsFor, isClassSlot, SOFT_NOUNS, METAL_ADJECTIVES, STAT_BASE, RARITY_MULT, HAS_DOWNSIDE, MAP_INFO, FEATHER, RARITY_COLOR } from '../data/items';
import { toastAs } from '../core/fx';
const toast = toastAs('LOOT');   // feed tag (#49)
import { LIFE_AFFIXES, CROSS_AFFIXES, INSOMNIAC_AFFIXES, SPECIAL_BY_ID, type SpecialAffix } from '../data/affixes';
import { crossBonus, isWitching } from './affixes';
import { sfx } from '../ui/audio';
import { tutDid, tutGearPick } from './tutorial';
import { noteDrop, rareWhy, setRareWhy, PACE, BAND } from './pacing';
import { blessPow } from './run';
import { ENEMY_SLOTS } from '../core/arena';
import { owns } from './tree';
import { holdCue } from './lootcues';
import { LEGENDS, SETS, SET_SLOTS } from '../data/legendaries';
import { legendOn } from './gear';
import { ASCENDANTS } from '../data/ascendant';
import { boysSay, isUpgradeForSomeone, upgradesHero } from './boys';
import { takeGold, leftmostGold } from './gold';
import { partySay } from './party';
import { noiseAdd, shoutShown } from './noise';
import { rollShard } from './shard';
import { eclipseNow } from './eclipse';

function round1(v: number) { return Math.round(v * 10) / 10; }
/** A stat's base roll at this item level. Attack, HP and armor compound (ITEM_POWER_GROWTH a level, #52 1.2) to keep pace
 *  with the enemies; speed, crit and luck stay linear (they are percentages and would run away). */
const GROWS: Stat[] = ['atk', 'hp', 'armor'];
export function statBase(stat: Stat, ilvl: number): number {
  const [a, b] = STAT_BASE[stat];
  return GROWS.includes(stat) ? (a + b) * T.ITEM_POWER_GROWTH ** (ilvl - 1) : a + b * ilvl;
}

/** D3 (#279): the first legendary is an event on night 2, never on night 1. Odds are 0 on the first night from every source (a drop,
 *  a boss, the Deep chest, a gamble, a rarity shift); from night 2 one comes at a random drop between LEGEND_FIRST_DROPS[0] and
 *  [1] of that night. A replayed night draws a new drop, and the guarantee stays until it pays; a legendary that drops earlier
 *  (a roll, a gamble, a shift) spends it. After it, nothing: the plain odds and no pity. */
const legendNight = new WeakMap<object, { drops: number; at: number }>();
const legendBarred = () => !!S.g.night && S.g.day === 0;
export function rollRarity(floor: number, minIdx = 0, noLegend = false): Rarity {
  const n = S.g.night;
  const w = T.RARITY_WEIGHTS.map((b, i) => b + T.RARITY_SHIFT_PER_FLOOR[i] * (floor - 1));
  let luck = 1;
  if (n) {
    luck += (n.flow - 1) * T.FLOW_LUCK;
    if (n.mood < T.MOOD_GREEN) luck += T.GREEN_MOOD_LUCK;
    if (n.zone >= 1) luck += T.ZONE_LUCK;
  }
  // Luck stat on gear: +1% rarer-drop weight per point across the party.
  const partyLuck = S.g.heroes.reduce((s, h) => s + Object.values(h.gear).reduce((a, it) =>
    a + (it && it.identified ? it.affixes.filter(x => x.stat === 'luck').reduce((q, x) => q + x.amount, 0) + crossBonus(it, 'luck') : 0), 0), 0);
  luck += partyLuck * 0.01;
  for (let i = 1; i < w.length; i++) w[i] *= luck;
  for (let i = 0; i < minIdx; i++) w[i] = 0;
  if (eclipseNow() && n!.location === 'dungeon' && minIdx < 2) { const more = Math.min(w[minIdx], w[2] * (T.ECL_RARE - 1)); w[2] += more; w[minIdx] -= more; }   // the Eclipse (E2, #535): rares x1.5, out of the commons, so an epic or a legendary is as likely as ever
  if (noLegend || legendBarred()) w[4] = 0;
  let idx = weighted(w);
  setRareWhy(minIdx >= 2 ? 'sure' : 'roll');
  if (S.g.pity >= T.PITY_EPIC && idx < 3) { idx = 3; setRareWhy('pity'); }
  S.g.drops++;
  if (n && !noLegend && !S.g.legendaryFound && S.g.day >= 1) {   // the first legendary: a random drop of night 2 (D3)
    let st = legendNight.get(n);
    if (!st) { const [lo, hi] = T.LEGEND_FIRST_DROPS; st = { drops: 0, at: lo + Math.floor(Math.random() * (hi - lo + 1)) }; legendNight.set(n, st); }
    if (++st.drops === st.at) { idx = 4; setRareWhy('first'); }
  }
  if (idx >= 3) S.g.pity = 0; else S.g.pity++;
  return RARITIES[idx];
}

/** At most one special affix: a real-life one (epic+) or a cross-system one (rare+). */
function rollSpecial(rarity: Rarity): SpecialAffix | null {
  const r = Math.random(), life = T.AFFIX_LIFE_CHANCE[rarity] ?? 0, cross = T.AFFIX_CROSS_CHANCE[rarity] ?? 0;
  if (r < life) return pick(LIFE_AFFIXES);
  if (r < life + cross) return isWitching() && chance(T.WITCHING_INSOMNIAC) ? pick(INSOMNIAC_AFFIXES) : pick(CROSS_AFFIXES);
  return null;
}

/** The slot (and for class gear the hero) of a plain drop on the first floors: every slot is as likely as before, an empty one in
 *  the party EMPTY_SLOT_BIAS times as likely. A class slot counts per hero; a shared slot (boots, ring, trinket) counts when
 *  anyone in the party has it empty. */
function emptySlotPick(): { slot: Slot; cls?: HeroId } {
  const hs = S.g.heroes, opts: { slot: Slot; cls?: HeroId }[] = [], w: number[] = [];
  for (const slot of SLOTS) {
    if (isClassSlot(slot)) for (const h of hs) { opts.push({ slot, cls: h.id }); w.push((1 / hs.length) * (h.gear[slot] ? 1 : T.EMPTY_SLOT_BIAS)); }
    else { opts.push({ slot }); w.push(hs.some(h => !h.gear[slot]) ? T.EMPTY_SLOT_BIAS : 1); }
  }
  return opts[weighted(w)];
}

/** What a gamble asks of a new item (#221): its rarity, its slot, and for a weapon, helm or armor whose it is. */
export interface GenOpts { rarity?: Rarity; slot?: Slot; cls?: HeroId; noLegend?: boolean; forceSet?: boolean }
/** A new item. up: shift the rolled rarity up (Gilded Hand). Loot rules (#52, 1.8): a main stat line, then at most
 *  AFFIX_LINES by rarity (common 0 to epic and legendary 3); the downside (rare up) and a special affix each count as
 *  one. Every legendary is a named one with a rule for a hero in the party; an epic may be a set piece. */
export function genItem(ilvl: number, minRarity = 0, up = 0, o: GenOpts = {}): Item {
  let rarity = o.rarity ?? rollRarity(ilvl, minRarity, o.noLegend);
  let witched = false;
  if (!o.rarity) {   // a drop; a gamble (o.rarity) has its own odds and nothing shifts it (#221)
    if (up) rarity = RARITIES[Math.min(RARITIES.length - 1, RARITIES.indexOf(rarity) + up)];
    if (S.g.night?.floorMap === 'cursed' && S.g.night.location === 'dungeon') { if (RARITIES.indexOf(rarity) === 1) setRareWhy('cursed'); rarity = RARITIES[Math.min(RARITIES.length - 1, RARITIES.indexOf(rarity) + 1)]; }
    if (isWitching() && rarity !== 'legendary' && chance(T.WITCHING_UPGRADE)) { rarity = RARITIES[RARITIES.indexOf(rarity) + 1]; witched = true; }   // the Witching Hour shifts it up
  }
  if (rarity === 'legendary' && (o.noLegend || legendBarred())) rarity = 'epic';   // night 1: a gamble, a shift or a cursed map never makes one (D3)
  const inParty = (id: string) => S.g.heroes.some(h => h.id === id);
  // a slot asked for (a gamble): a legendary or a set piece only where one fits that slot (and that class); else epic
  const fits = (slot: Slot, hero: HeroId) => (!o.slot || slot === o.slot) && (!o.cls || !isClassSlot(slot) || hero === o.cls);
  const legends = LEGENDS.filter(l => inParty(l.hero) && fits(l.slot, l.hero));
  if (rarity === 'legendary' && !legends.length) rarity = 'epic';
  const legend = rarity === 'legendary' ? pick(legends) : undefined;
  if (rarity === 'legendary') S.g.legendaryFound = true;   // whatever made it: the night-2 guarantee is spent (D3)
  const sets = SETS.filter(s => inParty(s.hero) && (!o.slot || (SET_SLOTS as Slot[]).includes(o.slot)) && fits(o.slot ?? 'weapon', s.hero));
  const set = rarity === 'epic' && sets.length && (o.forceSet || chance(T.SET_CHANCE * (cardOn('setHunter') ? T.RP_SET_HUNTER : 1))) ? pick(sets) : undefined;   // run picks: Set Hunter
  if (set) BAND.sets++;
  // floors 1 to 4 (#255, 3): an empty gear slot in the party weighs EMPTY_SLOT_BIAS against 1.0 when a plain drop picks its slot
  // (and, for class gear, its hero), so the first descent fills the party's slots; invisible, and nothing equips for the player
  const biased = !o.slot && !o.cls && !legend && !set && ilvl <= T.EMPTY_SLOT_BIAS_UNTIL && T.EMPTY_SLOT_BIAS !== 1 && S.g.heroes.length > 0 ? emptySlotPick() : undefined;
  const slot = legend?.slot ?? o.slot ?? biased?.slot ?? (set ? pick(SET_SLOTS) : pick(SLOTS));
  // class gear (#113): a weapon, helm or armor is for one hero in the party (a legendary's or a set's own hero)
  const cls: HeroId | undefined = isClassSlot(slot) ? legend?.hero ?? set?.hero ?? o.cls ?? biased?.cls ?? pick(S.g.heroes.map(h => h.id)) ?? 'knight' : undefined;
  const mult = RARITY_MULT[rarity];
  const pool = [...SLOT_STATS[slot]];
  const affixes: { stat: Stat; amount: number }[] = [];
  const sp = rollSpecial(rarity);
  const lines = T.AFFIX_LINES[rarity] ?? 0, bonuses = Math.max(0, lines - (HAS_DOWNSIDE[rarity] ? 1 : 0) - (sp ? 1 : 0));
  const positives = 1 + bonuses;   // the main line, then the bonus lines
  for (let i = 0; i < positives; i++) {
    const stat = i < pool.length ? pool[i] : pick(pool);
    const amt = round1(statBase(stat, ilvl) * mult * rand(0.8, 1.15) * (i === 0 ? 1 : 0.6));
    const existing = affixes.find(x => x.stat === stat);
    if (existing) existing.amount = round1(existing.amount + amt); else affixes.push({ stat, amount: amt });
  }
  if (HAS_DOWNSIDE[rarity]) {
    const others: Stat[] = (['atk', 'hp', 'armor', 'speed', 'crit'] as Stat[]).filter(s => !affixes.some(a => a.stat === s));
    const stat = pick(others);
    affixes.push({ stat, amount: -round1(statBase(stat, ilvl) * 0.6 * rand(0.8, 1.2)) });
  }
  const ri = RARITIES.indexOf(rarity);
  let specialAmt: number | undefined;
  if (sp?.kind === 'cross') {
    if (sp.stat) specialAmt = Math.max(1, round1(statBase(sp.stat, ilvl) * mult * T.AFFIX_CROSS_PCT));
    else specialAmt = T.AFFIX_SPREADSHEET_GOLD;
  }
  const suffix = sp ? ` ${SPECIAL_BY_ID[sp.id].suffix}` : '';
  const name = legend ? legend.name + suffix : set ? `${set.name} ${set.nouns[slot as 'weapon']}${suffix}` : itemName(slot, rarity, sp?.id, cls);
  const value = Math.round(6 * ilvl * mult * mult + 3 * (affixes.length - 1 + (sp ? 1 : 0)) + (sp ? 10 * mult : 0) + (legend || set ? 10 * mult : 0));
  return { id: uid(), name, slot, rarity, ilvl, affixes, value, identified: ri < 3 || !on('appraiser'), ...(sp ? { special: sp.id, specialAmt } : {}), ...(witched ? { witched } : {}),
    ...(legend ? { legend: legend.id } : {}), ...(set ? { set: set.id } : {}), ...(cls ? { cls } : {}) };
}

/** An Ascendant weapon (E1, #534): the hero's own, at this item level. No dice: every line of a weapon at the top of a legendary's roll x
 *  the tier's 1.5, no downside, no special. Kept for good (locked): it can't be sold, melted, listed, rerolled or thrown away. */
export const genAscendant = (hero: HeroId, ilvl: number): Item => ascendantItem(hero, ilvl, uid());
/** The same without an id of the save's (the boys' screenshot, E6 #547, is no item). */
export function ascendantItem(hero: HeroId, ilvl: number, id: string): Item {
  const d = ASCENDANTS[hero], mult = RARITY_MULT.ascendant;
  const affixes = SLOT_STATS.weapon.map((stat, i) => ({ stat, amount: round1(statBase(stat, ilvl) * mult * T.ASC_ROLL * (i === 0 ? 1 : 0.6)) }));
  return { id, name: d.name, slot: 'weapon', rarity: 'ascendant', ilvl, affixes, value: 0, identified: true, locked: true, cls: hero, asc: hero };
}

/** One affix line rolled again (the Forge's reroll, #221): the main line (0) keeps its stat and rolls its amount; a
 *  bonus line rolls a stat the item doesn't have yet; the downside (a minus) rolls another downside. */
export function rollAffixLine(it: Item, i: number): Affix {
  const a = it.affixes[i], mult = RARITY_MULT[it.rarity], others = it.affixes.filter((_, k) => k !== i).map(x => x.stat);
  if (a.amount < 0) {
    const free = (['atk', 'hp', 'armor', 'speed', 'crit'] as Stat[]).filter(s => !others.includes(s));
    const stat = free.length ? pick(free) : a.stat;
    return { stat, amount: -round1(statBase(stat, it.ilvl) * 0.6 * rand(0.8, 1.2)) };
  }
  if (i === 0) return { stat: a.stat, amount: round1(statBase(a.stat, it.ilvl) * mult * rand(0.8, 1.15)) };
  const free = SLOT_STATS[it.slot].filter(s => !others.includes(s));
  const stat = free.length ? pick(free) : a.stat;
  return { stat, amount: round1(statBase(stat, it.ilvl) * mult * rand(0.8, 1.15) * 0.6) };
}

/** Adjective + noun, plus "of X" only when the item has a special affix (#44): a suffix means a special effect.
 *  Class gear takes its class's words (#113); cloth and leather never get a metal adjective. */
export function itemName(slot: Slot, rarity: Rarity, special?: string, cls?: HeroId): string {
  const sp = special ? SPECIAL_BY_ID[special] : undefined, noun = pick(nounsFor(slot, cls));
  const adj = ADJECTIVES[rarity].filter(a => !(SOFT_NOUNS.has(noun) && METAL_ADJECTIVES.has(a)));
  return `${pick(adj)} ${noun}${sp ? ` ${sp.suffix}` : ''}`;
}
/** True if the name uses the current word lists (old saves carry names from before #44, and before class gear, #113). */
export function nameIsCurrent(it: Item): boolean {
  if (it.legend || it.set || it.asc) return true;   // named by their legend or set (#52, 1.8)
  if (isClassSlot(it.slot) && !it.cls) return false;
  const sp = it.special ? SPECIAL_BY_ID[it.special] : undefined;
  return ADJECTIVES[it.rarity].some(a => nounsFor(it.slot, it.cls).some(n => it.name === `${a} ${n}${sp ? ` ${sp.suffix}` : ''}`));
}

export const itemEntry = (item: Item): BagEntry => ({ kind: 'item', id: item.id, item });
export const mapEntry = (map: MapKind): BagEntry => ({ kind: 'map', id: uid(), map });
export const featherEntry = (): BagEntry => ({ kind: 'feather', id: uid() });

export function entryValue(e: BagEntry): number {
  if (e.kind === 'item') return e.item.value;
  if (e.kind === 'map') return MAP_INFO[e.map].value;
  return FEATHER.value;
}
export function entryName(e: BagEntry): string {
  if (e.kind === 'item') return e.item.identified ? e.item.name : `??? Unidentified ${cap(e.item.rarity)}`;
  if (e.kind === 'map') return `Map: ${MAP_INFO[e.map].name}`;
  if (e.kind === 'shard') return 'Halo Shard';   // #455
  return FEATHER.name;
}
export function entryColor(e: BagEntry): string {
  if (e.kind === 'item') return RARITY_COLOR[e.item.rarity];
  if (e.kind === 'map') return MAP_INFO[e.map].color;
  if (e.kind === 'shard') return RARITY_COLOR.rare;
  return FEATHER.color;
}
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export const bagFree = () => S.g.bagSize - S.g.bag.length;
export function isLocked(id: string): boolean { const e = S.g.bag.find(x => x.id === id); return !!(e && e.kind === 'item' && e.item.locked); }
/** Toggle the lock on a bag item or equipped item. */
export function toggleLock(id: string) {
  let it = S.g.bag.find(x => x.id === id && x.kind === 'item') as { item: { locked?: boolean; name: string } } | undefined;
  const item = it?.item ?? S.g.heroes.flatMap(h => Object.values(h.gear)).find(g => g && g.id === id);
  if (!item) return;
  if ((item as Item).asc) { toast(`${item.name} stays with you. It can't be unlocked.`, '#f2c46b'); sfx.refuse(); return; }   // E1: never sold, melted or thrown away
  item.locked = !item.locked;
  toast(item.locked ? `Locked: ${item.name}` : `Unlocked: ${item.name}`, '#f2c46b'); sfx.aoj('lock');
}
export function removeEntry(id: string): BagEntry | undefined {
  const i = S.g.bag.findIndex(e => e.id === id);
  if (i < 0) return undefined;
  const [e] = S.g.bag.splice(i, 1);
  const n = S.g.night;
  if (n && n.selected === id) n.selected = null;
  return e;
}

/** Monday's first drop is placed (the onboarding route O5, §6): an item that upgrades Dutch, whoever is watching (the step `loot`
 *  rings it; with the tutorials off it is simply a good first drop). P1 (#525; claude/loot-night-first-drop-pacing.md): it, and every
 *  other drop and pile of gold of the first pack, wait for that pack's LAST kill, so the fight makes the gap after `skills`. The first
 *  kill generates it (exactly today's draws, in today's order) and holds it; the kills between roll their drops and gold as always
 *  and throw them away (the random stream does not move); the last kill drops its own roll and the held item where it died. */
function packHoldDue(floor: number, boss: boolean): boolean {
  const n = N(), r = rules();
  return !n.placed && !n.packHold && !boss && r.week === 1 && r.day % 7 === 0 && floor <= 2 && n.location === 'dungeon';
}
/** A pack spawns (battle.ts spawnBattle): the first of a Monday's first floors starts holding its drops. */
export function packHoldStart(floor: number, boss: boolean) { if (packHoldDue(floor, boss)) N().packHold = { item: null, dx: 0, why: 'roll' }; }
/** A wipe in the first pack (the grace period: nothing lost) resets the hold: the next pack runs the rule again. */
export function packHoldReset() { const n = N(); if (n.packHold && !n.packHold.done) { n.packHold = null; n.placed = false; } }
/** What this kill is in the first pack: 'hold' (drops thrown away), 'last' (nobody else alive, nobody waiting off screen), or null. */
export type PackKill = 'hold' | 'last' | null;
export function packKill(e: Enemy): PackKill {
  const n = N(), h = n.packHold;
  if (!h || h.done) return null;
  return n.reserve.length === 0 && n.enemies.every(x => x === e || (x.hp <= 0 && x.maxHp === 0)) ? 'last' : 'hold';
}
function placedItem(): Item | null {
  const n = N(), dutch = S.g.heroes.find(h => h.id === 'knight');
  let it: Item | null = null;
  for (let i = 0; i < 80 && !it; i++) { const c = genItem(n.floor, i < 40 ? 0 : 1); if (dutch && upgradesHero(dutch, c)) it = c; }
  return it;
}
let quiet = false;   // a thrown-away roll: the same draws, no sound, no counters, nothing on the floor
function placedDrop(e: Enemy, x: number, pk: PackKill) {
  const n = N(), h = n.packHold!, first = !n.placed;
  if (first) { n.placed = true; h.item = placedItem(); h.why = rareWhy; h.dx = (Math.random() - 0.5) * 7; }   // the first kill: today's draws, in today's order, and no roll of its own
  if (pk === 'hold') {
    if (first) return;
    const len = n.floorLoot.length; quiet = true;   // a kill between: rolled as ever, thrown away
    try { rollKillDrops(e, x); } finally { quiet = false; }
    n.floorLoot.length = len;
    return;
  }
  h.done = true;   // the last kill: the held item where it died (nothing placed if he already wears better: the ordinary drops stand), then its own roll
  if (h.item) { n.floorLoot.push({ entry: itemEntry(h.item), x: x + h.dx, t: 0 }); noteDrop(h.item.rarity, h.why); sfx.dropFloor(false); }
  if (!first || h.item) rollKillDrops(e, x);
}
/** The night's placed highlight (O8, #464; route §11.2): Friday the first set piece, Saturday a legendary, dropped by the first elite or boss
 *  to fall (the Thursday one is a goblin room, planned with the floor: systems/curios.ts). On top of the kill's own drops; once a night. */
export const highlightKind = () => { const r = rules(); return r.week === 1 ? T.LOOT_HIGHLIGHT[r.day % 7] : undefined; };
function highlightDue(e: Enemy): boolean {
  const n = N(), k = highlightKind();
  return !n.hi && (k === 'set' || k === 'legend') && (e.elite || e.boss) && n.location === 'dungeon';
}
function highlightDrop(x: number) {
  const n = N();
  n.hi = true;
  let it = highlightKind() === 'set' ? genItem(n.floor, 3, 0, { rarity: 'epic', forceSet: true }) : null;
  if (!it || !it.set) it = genItem(n.floor, 4, 0, { rarity: 'legendary' });   // no set piece for this party (or Saturday): a legendary
  n.floorLoot.push({ entry: itemEntry(it), x: x + (Math.random() - 0.5) * 12, t: 0 }); noteDrop(it.rarity, rareWhy); sfx.dropFloor(true);
}
/** One kill (#52, 1.3): an item with DROP_CHANCE, an elite always (a rare), a boss BOSS_DROPS; it falls where the
 *  enemy died. */
export function dropFromKill(e: Enemy, pk: PackKill = packKill(e)) {
  const n = N();
  const x = ENEMY_SLOTS[e.slot]?.x ?? 200;
  if (pk) { placedDrop(e, x, pk); return; }   // the first pack of Monday's first floors (P1, #525)
  rollKillDrops(e, x);
}
function rollKillDrops(e: Enemy, x: number) {
  const n = N();
  if (highlightDue(e)) highlightDrop(x);   // O8: Friday's set piece, Saturday's legendary
  if (e.boss) rollBattleDrops(n.floor, { count: T.BOSS_DROPS + (cardOn('greatBell') ? T.RP_GREAT_BELL : 0), minRare: true, at: [x - 20, x, x + 20] });   // run picks: The Great Bell (RP10: bosses and elites)
  else if (e.elite) { const k = (n.floor <= T.EARLY_DROP_UNTIL ? T.EARLY_ELITE_DROPS : 1) * (cardOn('eliteBlood') ? T.RP_ELITE_BLOOD : 1) + (cardOn('greatBell') ? T.RP_GREAT_BELL : 0); rollBattleDrops(n.floor, { count: k, minRare: true, at: [x - 14, x, x + 14] }); if (cardOn('jackpot')) for (let j = 0; j < T.RP_JACKPOT_EPICS; j++) jackpotDrop(x + 24 + j * 11); }   // run picks: Jackpot (RP10): an epic from every elite
  else if (n.heist > 0) rollBattleDrops(n.floor, { count: 1, at: [x], up: legendOn('gilded') ? 1 : 0 });   // the rogue's Heist: every kill drops (Gilded Hand: a rarity up)
  else if (chance(T.DROP_CHANCE * (n.floor <= T.EARLY_DROP_UNTIL ? T.EARLY_DROP_MULT : 1) * blessPow('supply', T.BLESS_SUPPLY_DROPS) * condDrops())) rollBattleDrops(n.floor, { count: 1, at: [x] });
}
/** The floor's condition on drops (#52, 1.5): Silent Halls fewer, Flooded more. */
function condDrops(): number { const c = N().cond; return c === 'silent' ? 1 - T.COND_SILENT_DROPS : c === 'flooded' ? 1 + T.COND_FLOODED_DROPS : 1; }
/** Once a fight is won: a map or a feather now and then. */
export function rollBattleExtras() {
  const n = N(), out: BagEntry[] = [];
  if (chance(T.MAP_DROP_CHANCE)) out.push(mapEntry(pick(Object.keys(MAP_INFO) as MapKind[])));
  if (chance(T.FEATHER_DROP_CHANCE)) out.push(featherEntry());
  rollShard(out, n.enemies.some(e => e.elite || e.boss));   // the Halo Shard (#455), from Tuesday
  out.forEach(en => n.floorLoot.push({ entry: en, x: ENEMY_SLOTS[0].x + (Math.random() - 0.5) * 20, t: 0 }));
  if (out.some(e => e.kind === 'item' && RARITIES.indexOf(e.item.rarity) >= 2)) partySay('DROP_RARE');
  if (out.length) sfx.dropFloor(false);
}

/** Run picks' Jackpot (RP10): an epic where an elite fell (x), or at the party's feet. */
export function jackpotDrop(x = ENEMY_SLOTS[0].x - 40) { const n = N(); n.floorLoot.push({ entry: itemEntry(genItem(n.floor, 3)), x, t: 0 }); noteDrop('epic', rareWhy); sfx.dropFloor(true); }
/** Drops go onto the floor where the enemies stood (grid px); you take them by hand (#189): a click or Space. */
export function rollBattleDrops(floor: number, opts: { boss?: boolean; elite?: boolean; count?: number; minRare?: boolean; at?: number[]; up?: number; spill?: number[]; clamp?: [number, number] }) {
  const n = N();
  const count = opts.count ?? (opts.boss ? T.BOSS_DROPS : 1);
  const out: BagEntry[] = [], whys: string[] = [];
  for (let i = 0; i < count; i++) {
    const guaranteed = (opts.boss || opts.elite || opts.minRare) && i === 0;
    out.push(itemEntry(genItem(floor, guaranteed ? 2 : 0, opts.up ?? 0))); whys.push(rareWhy);
  }
  // each drop lands where an enemy fell (spread a little when several share a body)
  const at = opts.at?.length ? opts.at : [186, 226, 266];
  if (!quiet) out.forEach((e, i) => noteDrop(e.kind === 'item' ? e.item.rarity : null, whys[i]));
  out.forEach((e, i) => {
    let x = at[i % at.length] + (Math.floor(i / at.length) * 11) + (Math.random() - 0.5) * 7;
    if (opts.clamp) x = Math.max(opts.clamp[0], Math.min(opts.clamp[1], x));
    n.floorLoot.push({ entry: e, x, t: 0, ...(opts.spill ? { spill: opts.spill[i % opts.spill.length] } : {}) });   // spill: it leaves a goblin's sack at this time (#245)
  });
  if (out.length && !quiet) sfx.dropFloor(out.some(e => e.kind === 'item' && RARITIES.indexOf(e.item.rarity) >= 2));   // it lands on the stone; a rare glints (#155)
}


/** Leaving the floor with drops still on it (the town portal, the night's end): they stay behind (#189: a drop only
 *  reaches the bag through a click or Light Fingers). */
export function leaveFloorLoot(why = 'Left behind') {
  const n = N();
  if (!bagFree()) bagLog.left += n.floorLoot.length;   // #477: left while the bag was full (the log only)
  for (const l of n.floorLoot) { if (isHigh(l.entry)) { PACE.lostHigh++; if (isLeg(l.entry)) PACE.lostLeg++; toast(`${why}: ${entryName(l.entry)}.`, entryColor(l.entry)); } else PACE.lostLow++; }
  n.floorLoot = [];
}
/** Picked up during a run: unbanked until the town portal (#52, 1.4). */
function markRun(e: BagEntry) { const n = N(); if (!n.run) return; e.run = true; e.fl = n.floor; if (e.kind === 'item') { e.item.run = true; e.item.fl = n.floor; } }   // fl: the floor it was found on (Flee, #454)

// ---------------------------------------------------------------- loot by hand (#189; claude/loot-night-manual-pickup.md)
const rIdx = (e: BagEntry) => (e.kind === 'item' ? RARITIES.indexOf(e.item.rarity) : 2);   // a map or a feather: as a rare
/** Rare and up (and maps and feathers) hold the walk at the left edge; commons and uncommons are lost there. */
export const isHigh = (e: BagEntry) => rIdx(e) >= 2;
/** A rare or better item: what the boys mean by "a rare" (not a map, not a feather). */
export const rareUp = (e: BagEntry) => e.kind === 'item' && RARITIES.indexOf(e.item.rarity) >= 2;
const isLeg = (e: BagEntry) => e.kind === 'item' && e.item.rarity === 'legendary';
const holdSec = (e: BagEntry) => (e.kind === 'item' ? T.LOOT_HOLD_SEC[e.item.rarity] ?? T.LOOT_HOLD_SEC.rare : T.LOOT_HOLD_SEC.rare);
/** Light Fingers on Hixx's tree: I takes commons and uncommons by himself, II everything. */
export function lightFingers(e: BagEntry): boolean {
  if (!S.g.heroes.some(h => h.id === 'rogue')) return false;
  return owns('rogue', 'lf2') || (owns('rogue', 'lf1') && !isHigh(e));
}
/** A rare+ drop at the edge holds the walk (the floor and the party stand still). */
export const lootHolding = () => N().floorLoot.some(l => l.hold);
const toBag = () => N().lootFlights.filter(f => f.slot >= 0).length;

/** A drop spilling out of a goblin's sack is in the air until its arc ends: no pillar, no click, no Light Fingers (#245). */
export const landed = (l: { t: number; spill?: number }) => l.spill === undefined || l.t >= l.spill + T.GOBLIN_SPILL_FLY;

/** Auto-salvage takes a common or uncommon, never an upgrade (#255, 3): an item with the green arrow for anyone in the party stays
 *  in the bag, so the early upgrades that fill a hero's gear slots are never eaten (the arrow's own test, boys.ts). */
export function autoSalvages(e: BagEntry): boolean {
  return !!S.g.autoSalvage && e.kind === 'item' && RARITIES.indexOf(e.item.rarity) < 2 && !isUpgradeForSomeone(e.item);
}
/** This drop has landed and can be clicked. */
const dropUp = (id: string) => N().floorLoot.find(x => x.entry.id === id && landed(x));
/** The bag has no room for it (auto-salvage needs none). */
const noRoom = (e: BagEntry) => !autoSalvages(e) && S.g.bag.length + toBag() >= S.g.bagSize;
/** A click on this drop would take it (takeDrop's own tests; the steps ask, #651). */
export const canTakeDrop = (id: string) => { const n = N(), l = n.location === 'dungeon' && n.phase !== 'fallen' ? dropUp(id) : undefined; return !!l && !noRoom(l.entry); };
/** Take a drop (a click on its pillar, Space for the oldest, Light Fingers): it lifts off the stone and flies into the
 *  bag's next empty slot, or to the Souls counter with auto-salvage on. A full bag: the "nuh-uh", it stays. */
export function takeDrop(id: string | null, auto = false): boolean {
  const n = N();
  if (n.location !== 'dungeon' || n.phase === 'fallen') return false;   // fallen (#234): the crypt keeps them
  const l = id ? dropUp(id) : [...n.floorLoot].filter(landed).sort((a, b) => a.x - b.x)[0];   // Space: the oldest is the leftmost
  if (!id) { const g = leftmostGold(); if (g && (!l || g.x <= l.x)) return takeGold(g.id, auto); }   // ...a pile of gold too (#219)
  if (!l) return false;
  const salvage = autoSalvages(l.entry);
  if (noRoom(l.entry)) {
    if (!auto) { bagLog.refused++; sfx.bagFull(); n.bagNope = T.LOOT_NOPE_SEC; n.bagNopeFly = { id: l.entry.id, x: l.x, t: 0 }; }   // #477: and "Bag full" over the drop
    return false;
  }
  n.floorLoot = n.floorLoot.filter(x => x !== l);
  if (!auto) { tutDid('loot'); if (l.hold) tutDid('hold'); }   // taken by hand (#195)
  markRun(l.entry);
  if (l.hold) PACE.heldSec += l.hold.max - l.hold.left;
  PACE.picked++; if (isHigh(l.entry)) { PACE.pickedHigh++; if (l.entry.kind === 'item') PACE.pickedRare++; }   // rare+ items, and maps and feathers
  n.lootFlights.push({ entry: l.entry, x0: l.x, slot: salvage ? -1 : S.g.bag.length + toBag(), t: 0, dur: T.LOOT_LIFT_SEC + T.LOOT_FLIGHT_SEC * (isLeg(l.entry) ? 1.3 : 1) });
  sfx.aoj('pickup');
  return true;
}
/** Hold Space: one drop after another, a beat apart so each flight shows. */
export function lootSpace(down: boolean) {
  const n = N();
  if (!down) { n.lootSpace = null; return; }
  takeDrop(null); n.lootSpace = T.LOOT_SPACE_REPEAT_SEC;
}
/** A drop gone: a common guttering out at the edge, or a held rare+ whose time ran out (it sinks into the stone). */
function loseDrop(l: Night['floorLoot'][number], kind: 'gutter' | 'sink') {
  const n = N();
  n.floorLoot = n.floorLoot.filter(x => x !== l);
  if (!bagFree()) bagLog.left++;   // #477: gone while the bag was full (the log only)
  n.lootGone.push({ x: l.x, r: l.entry.kind === 'item' ? l.entry.item.rarity : 'map', t: 0, kind });
  if (kind === 'sink' || (l.entry.kind === 'item' && RARITIES.indexOf(l.entry.item.rarity) >= 2)) partySay('LOOT_LEFT', { rare: rareUp(l.entry) });   // rare and up left behind
  if (kind === 'gutter') { PACE.lostLow++; return; }
  PACE.lostHigh++; if (isLeg(l.entry)) PACE.lostLeg++;
  if (l.hold) PACE.heldSec += l.hold.max;
  toast(`Lost: ${entryName(l.entry)}.`, entryColor(l.entry));
  sfx.aoj('lost'); holdCue('lost');
}
/** The corridor moved dx grid px: the loot with it. Rare and up stop just in front of the party and hold the walk
 *  there (#190; one that fell behind that point holds where it lies); a common or uncommon goes on under the party and
 *  gutters out at the left edge (#189). */
export function moveFloorLoot(dx: number) {
  const n = N();
  for (const l of n.floorLoot) {   // grid px (core/arena.ts)
    if (l.hold) continue;
    const was = l.x; l.x -= dx;
    if (isHigh(l.entry) && was > T.LOOT_HOLD_X && l.x < T.LOOT_HOLD_X) l.x = T.LOOT_HOLD_X;
  }
  for (const l of [...n.floorLoot]) {
    if (l.hold) continue;
    if (!isHigh(l.entry)) { if (l.x <= T.LOOT_EDGE_X) loseDrop(l, 'gutter'); continue; }
    if (l.x > T.LOOT_HOLD_X) continue;
    const max = holdSec(l.entry); l.hold = { left: max, max, tick: 1 };
    PACE.holds++; holdCue('start'); partySay('EV_RARE', { slots: { secs: Math.round(max) } });   // (a text while he is away, #251)
  }
}
/** Something on the floor you could take now: a free bag slot for it (or auto-salvage takes it). After a fight the
 *  party stays while there is (#190). */
export function lootToTake(): boolean {
  const n = N(), room = S.g.bag.length + toBag() < S.g.bagSize;
  if (n.floorGold.length) return true;   // gold always fits (#219)
  return n.floorLoot.some(l => room || autoSalvages(l.entry));
}

/** The door has come up and the floor stopped (#189): a rare+ still on it never reaches the left edge, so it gets its
 *  hold where it lies, and the march out waits for it (taken or lost). Commons and uncommons stay behind with the floor. */
export function holdAtDoor(): boolean {
  const n = N();
  for (const l of n.floorLoot) if (isHigh(l.entry) && !l.hold) { const max = holdSec(l.entry); l.hold = { left: max, max, tick: 1 }; PACE.holds++; holdCue('start'); partySay('EV_RARE', { slots: { secs: Math.round(max) } }); }
  return lootHolding();
}

export function updateDrops(dt: number) {
  const n = N();
  // loot by hand (#189): the flights land, the holds drain, Light Fingers takes what he may, held Space takes the next
  for (const f of n.lootFlights) f.t += dt;
  for (const f of n.lootFlights.filter(x => x.t >= x.dur)) landDrop(f);
  n.lootFlights = n.lootFlights.filter(x => x.t < x.dur);
  for (const g of n.lootGone) g.t += dt;
  n.lootGone = n.lootGone.filter(g => g.t < (g.kind === 'gutter' ? T.LOOT_GUTTER_SEC : T.LOOT_SINK_SEC));
  if (n.bagNope > 0) n.bagNope = Math.max(0, n.bagNope - dt);
  if (n.bagNopeFly) { n.bagNopeFly.t += dt; if (n.bagNopeFly.t >= T.LOOT_NOPE_FLY_SEC) n.bagNopeFly = null; }
  for (const l of [...n.floorLoot]) {
    l.t += dt;   // how long it has lain there (in a fight too)
    if (!l.hold) { if (landed(l) && l.t >= T.LOOT_LF_DELAY_SEC && lightFingers(l.entry)) takeDrop(l.entry.id, true); continue; }
    if (lightFingers(l.entry) && takeDrop(l.entry.id, true)) continue;
    const h = l.hold; h.left -= dt; h.tick -= dt;
    if (h.left <= 0) { loseDrop(l, 'sink'); continue; }
    if (h.tick <= 0) { h.tick += h.left <= T.LOOT_HOLD_BREAK_SEC ? 0.5 : 1; holdCue('tick'); }
  }
  if (n.lootSpace != null && (n.lootSpace -= dt) <= 0) { takeDrop(null); n.lootSpace = T.LOOT_SPACE_REPEAT_SEC; }
  for (const f of n.fresh) f.t -= dt;
  n.fresh = n.fresh.filter(f => f.t > 0);
  if (n.reject) { n.reject.t = Math.max(0, n.reject.t - dt); n.reject.glow = Math.max(0, (n.reject.glow ?? 0) - dt); if (n.reject.t <= 0 && n.reject.glow <= 0) n.reject = null; }
  if (n.dropPopup) {
    n.dropPopup.t -= dt;
    if (n.dropPopup.t <= 0) { toast(`Lost: ${entryName(n.dropPopup.entry)}`, '#ff8a80'); n.dropPopup = null; }
    return;
  }
  const e = n.dropQueue.shift();
  if (!e) return;
  if (n.monitorOff > 0) { toast(`Monitor off. Missed: ${entryName(e)}`, '#ff8a80'); return; }
  if (autoSalvages(e) && e.kind === 'item') {
    const y = T.SALVAGE_YIELD[RARITIES.indexOf(e.item.rarity)];
    S.g.mats += y; eco('souls', y, 'auto-salvage'); toast(`Auto-salvaged ${entryName(e)}: +${y} Souls`, '#9a8a6a'); sfx.aoj('souls');
    return;
  }
  announce(e);
  if (bagFree() > 0) { S.g.bag.push(e); n.fresh.push({ id: e.id, t: T.BAG_NEW_SEC }); if (e.kind === 'item') tutGearPick(e.id); }
  else { n.dropPopup = { entry: e, t: T.DROP_WAIT_SEC }; sfx.bagFull(); toast('Bag full! The drop waits on the floor.', '#ff8a80'); }
}

/** A flight lands: in the bag's slot (its yellow outline, the feed line, that rarity's sound), or as Souls. */
function landDrop(f: Night['lootFlights'][number]) {
  const n = N(), e = f.entry;
  if (f.slot < 0 && e.kind === 'item') {
    const y = T.SALVAGE_YIELD[RARITIES.indexOf(e.item.rarity)];
    S.g.mats += y; eco('souls', y, 'auto-salvage'); toast(`Auto-salvaged ${entryName(e)}: +${y} Souls`, '#9a8a6a'); sfx.aoj('souls');
    return;
  }
  announce(e);
  if (bagFree() > 0) { S.g.bag.push(e); n.fresh.push({ id: e.id, t: T.BAG_NEW_SEC }); if (e.kind === 'item') tutGearPick(e.id); }
  else { n.dropPopup = { entry: e, t: T.DROP_WAIT_SEC }; sfx.bagFull(); toast('Bag full! The drop waits on the floor.', '#ff8a80'); }
}
/** Echo: a legendary makes him yell. Noise (less into the headset mic); she asks if she is awake. */
function legendaryYell() {
  const n = N();
  const v = n.headset ? T.ECHO_YELL_HEADSET : T.ECHO_YELL_NOISE;
  noiseAdd(v, 'yell');
  toast(`[You] You: "${shoutShown()?.line ?? "LET'S GOOOO!"}" Noise +${v}.`, '#ff9a4d');   // you, in the room, not the realm (#145); the line his shout shows (N3)
  // her "what was that??" toast went with N3 (#447): if she comes, she says it at your door
}

function announce(e: BagEntry) {
  const n = N();
  const color = entryColor(e);
  if (e.kind === 'item') {
    const ri = rarityIdx(e.item.rarity);
    plog('drop', { rar: e.item.rarity, up: isUpgradeForSomeone(e.item), ilvl: e.item.ilvl, why: rareWhy });
    if (e.item.rarity === 'legendary') plog('legend', { drops: S.g.drops, why: rareWhy });
    sfx.loot(ri);
    if (!e.item.identified) n.unidentifiedFound++;
    if (e.item.rarity === 'legendary') legendaryYell();
    if (e.item.rarity === 'legendary') boysSay('legendary'); else if (isUpgradeForSomeone(e.item)) boysSay('upgrade');   // the boys' chat (#109)
    if (ri >= T.HIS_GRIN_RARITY) n.grin = T.HIS_GRIN_SEC;   // he grins at the webcam (#37)
    if (e.item.witched) toast(`The Witching Hour shifts it up: ${e.item.rarity}.`, '#c77dff');
  } else sfx.loot(1);
  toast(entryName(e), color);
}

export function swapDrop(bagId: string) {
  const n = N();
  if (!n.dropPopup) return;
  const i = S.g.bag.findIndex(e => e.id === bagId);
  if (i < 0) return;
  const old = S.g.bag[i];
  if (old.kind === 'item' && old.item.locked) { toast('That item is locked.', '#f2c46b'); sfx.refuse(); return; }
  S.g.bag[i] = n.dropPopup.entry;
  n.fresh.push({ id: n.dropPopup.entry.id, t: 1.1 });
  toast(`Dropped ${entryName(old)}`, '#a999bd');
  n.dropPopup = null;
  if (n.selected === old.id) n.selected = null;
}
export function skipDrop() {
  const n = N();
  if (!n.dropPopup) return;
  toast(`Left behind: ${entryName(n.dropPopup.entry)}`, '#a999bd');
  n.dropPopup = null;
}
