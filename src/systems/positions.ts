// Marching order (#52, 1.6; docs/design/dungeon.md): the party walks and fights in one line, position 1 at the front.
// A hero's position is his place in S.g.heroes (index + 1), so everything that lists the party lists it in order.
// Front and back (#318: each hero's bonus by zone), swaps, and the enemies that break the line (Hook, Shove). Rules only; no drawing.
import { T } from '../config/tuning';
import { S, N, newHero, type Hero, type HeroId } from '../core/state';
import { DEFAULT_ORDER, HERO_NAME, HERO_CLASS, HERO_BASE, ZONE_BONUS, heroLabel, type Zone } from '../data/heroes';
import { toastAs, floatText } from '../core/fx';
import { POS_X } from '../core/arena';
import { sfx } from '../ui/audio';
import { fx } from './tree';
import { on } from './week';
const toast = toastAs('PARTY');

export const positionOf = (h: Hero) => S.g.heroes.indexOf(h) + 1;
export const heroById = (id: HeroId) => S.g.heroes.find(h => h.id === id);
/** Front or back (#318): spots 1 and 2 are the front, every spot after them the back. Read live from his spot. */
export const zoneOf = (h: Hero): Zone => (positionOf(h) <= 2 ? 'front' : 'back');
/** The spots that are the back, for the card's words ("3 and 4", or "3" in a three-hero party). */
export const backSpots = () => (S.g.heroes.length >= 4 ? '3 and 4' : '3');
/** His tree node's multiplier on both of his bonuses (Shield Brother, Sly, Mentor, Halo). */
export const zoneK = (id: HeroId) => 1 + fx(id, 'zone');
/** Is this hero's bonus for this zone on: he is in the party, up, and in that zone. */
/** O3 (#459): front and back bonuses are Wednesday's; before it nothing is on (the marks, the numbers and the tips go with it). */
export function zoneOn(id: HeroId, zone: Zone): boolean { const h = heroById(id); return on('zones') && !!h && !h.downed && zoneOf(h) === zone; }
/** Damage this hero takes from an enemy's hit, x this: Stand fast, Rearguard, Point blank's cost. */
export function zoneTaken(h: Hero): number {
  let m = 1;
  if (h.id === 'knight' && zoneOn('knight', 'front')) m *= 1 - T.ZONE_KNIGHT_FRONT_TAKEN * zoneK('knight');
  if (zoneOn('knight', 'back') && zoneOf(h) === 'back') m *= 1 - T.ZONE_KNIGHT_BACK_TAKEN * zoneK('knight');
  if (h.id === 'mage' && zoneOn('mage', 'front')) m *= 1 + T.ZONE_MAGE_FRONT_TAKEN;
  return m;
}
/** This hero's damage, x this: Cutthroat (all his hits). */
export const zoneDmg = (h: Hero) => (h.id === 'rogue' && zoneOn('rogue', 'front') ? 1 + T.ZONE_ROGUE_FRONT_DMG * zoneK('rogue') : 1);
/** This hero's skill damage, x this: Point blank. */
export const zoneSkill = (h: Hero) => (h.id === 'mage' && zoneOn('mage', 'front') ? 1 + T.ZONE_MAGE_FRONT_SKILL * zoneK('mage') : 1);
/** Extra crit for every hero: Lookout. */
export const zoneCrit = (_h: Hero) => (zoneOn('rogue', 'back') ? T.ZONE_ROGUE_BACK_CRIT * zoneK('rogue') : 0);
/** Every hero's cooldowns, x this: Focus. */
export const zoneCd = (_h: Hero) => (zoneOn('mage', 'back') ? 1 - T.ZONE_MAGE_BACK_CD * zoneK('mage') : 1);
/** Haven: every living hero regenerates in the dungeon. */
export function zoneRegen(dt: number, maxHp: (h: Hero) => number) {
  if (!zoneOn('healer', 'back')) return;
  const r = T.ZONE_PRIEST_BACK_REGEN * zoneK('healer');
  for (const h of S.g.heroes) if (!h.downed) h.hp = Math.min(maxHp(h), h.hp + maxHp(h) * r * dt);
}
/** Martyr: the priest takes a hit (while up, at the front) and the other living heroes share a heal of part of it. Never revives. */
export function martyr(target: Hero, dmg: number, maxHp: (h: Hero) => number) {
  if (target.id !== 'healer' || !zoneOn('healer', 'front')) return;
  const others = S.g.heroes.filter(h => h !== target && !h.downed);
  if (!others.length) return;
  const each = dmg * T.ZONE_PRIEST_FRONT_HEAL * zoneK('healer') / others.length;
  for (const h of others) h.hp = Math.min(maxHp(h), h.hp + each);
}
/** A hero's front and back bonuses as card lines (#318): the active one with the moss +, the other dim; never another hero's name.
 *  Then his spot. Downed: no bonus line is active. */
export function zoneLines(h: Hero): [string, string][] {
  const z = h.downed ? null : zoneOf(h), k = zoneK(h.id), back = backSpots(), i = S.g.heroes.indexOf(h);
  const line = (zz: 'front' | 'back'): [string, string] => [z === zz ? '+' : 'x:u5', `At the ${zz}: ${ZONE_BONUS[h.id][zz].text(k, back)}`];
  const out: [string, string][] = on('zones') ? [line('front'), line('back')] : [];   // O3: no bonus lines before Wednesday
  if (h.downed) out.push(['-', "Down: no bonus until he's back up."]);
  out.push(['n', `Spot ${i + 1} of ${S.g.heroes.length}. Drag him onto another hero to swap them.`]);
  return out;
}
/** A zone change the bar and the tutorial pick up (seq counts them; id the hero). */
export const zoneMove = { seq: 0, id: '' as HeroId | '' };

/** Moves heroes into a new order. In the dungeon, everyone whose position changed walks there for SWAP_SEC and doesn't act. */
function reorder(next: Hero[]) {
  const n = S.g.night, inDungeon = n?.location === 'dungeon';
  const tabHero = n ? S.g.heroes[n.heroTab] : undefined;
  const before = new Map(S.g.heroes.map((h, i) => [h, i])), zBefore = new Map(S.g.heroes.map(h => [h, zoneOf(h)]));
  S.g.heroes = next;
  for (const h of next) if (zBefore.get(h) !== zoneOf(h)) zoneChanged(h, inDungeon);
  if (n && tabHero) n.heroTab = Math.max(0, next.indexOf(tabHero));
  if (!inDungeon) return;
  next.forEach((h, i) => { const was = before.get(h)!; if (was !== i) { h.from = was; h.moving = T.SWAP_SEC; } });
}
/** Two heroes can change places: neither is walking to his place already. */
export const canSwap = (a: Hero, b: Hero) => !a.moving && !b.moving;
/** The player swaps two heroes (drag a portrait or a sprite onto another). In town it costs nothing. */
export function swapHeroes(a: number, b: number) {
  const hs = [...S.g.heroes];
  if (a === b || !hs[a] || !hs[b]) return;
  if (!canSwap(hs[a], hs[b])) { sfx.refuse(); return; }
  [hs[a], hs[b]] = [hs[b], hs[a]];
  reorder(hs);
  sfx.aoj('swap');
  if (S.g.night?.location !== 'dungeon') return;
  floatText(Math.round((POS_X[a] + POS_X[b]) / 2), 104, 'swap', '#e2d6c0');
}
/** Hook: the hero in the last position is dragged to the front; the others step back one. */
export function hookLine() {
  const hs = [...S.g.heroes], last = hs.pop()!;
  reorder([last, ...hs]);
  toast(`${last.name} is hooked to the front!`, '#ff8a80');
}
/** Shove: position 1 is knocked back, swapping with position 2. */
export function shoveLine() {
  const hs = [...S.g.heroes];
  if (hs.length < 2) return;
  [hs[0], hs[1]] = [hs[1], hs[0]];
  reorder(hs);
  toast(`${hs[1].name} is shoved back!`, '#ff8a80');
}
/** A hero landed in the other zone: his mark flashes, and in the dungeon his new bonus's name floats over him in moss. */
function zoneChanged(h: Hero, inDungeon: boolean) {
  h.zflash = T.ZONE_FLASH_SEC;
  zoneMove.seq++; zoneMove.id = h.id;
  if (inDungeon && !h.downed) floatText(POS_X[S.g.heroes.indexOf(h)] ?? POS_X[0], 108, ZONE_BONUS[h.id][zoneOf(h)].name, '#749970');
}
/** Ticks the walk between positions, and the zone marks' flash. */
export function updatePositions(dt: number) {
  for (const h of S.g.heroes) {
    if (h.moving) { h.moving = Math.max(0, h.moving - dt); if (!h.moving) { h.moving = undefined; h.from = undefined; } }
    if (h.zflash) { h.zflash = Math.max(0, h.zflash - dt); if (!h.zflash) h.zflash = undefined; }
  }
}

/** At the start of a night: a save from before the rogue was in the party from night 1 (#96) gets him, second in line; a
 *  save that never had a marching order gets the default one. */
export function ensureParty() {
  const g = S.g;
  if (!heroById('rogue')) {
    const lv = Math.max(1, Math.min(...g.heroes.map(h => h.level)));
    const r = newHero('rogue', HERO_NAME.rogue, HERO_CLASS.rogue, HERO_BASE.rogue.hp);
    r.level = lv;
    g.heroes.push(r);
    g.orderSet = false;
    toast(`${heroLabel('rogue')} joined the party. He walks second.`, '#e8b07a');
  }
  if (!g.orderSet) {
    const want = DEFAULT_ORDER[g.heroes.length >= 4 ? 1 : 0];
    g.heroes = want.map(id => heroById(id)).filter((h): h is Hero => !!h).concat(g.heroes.filter(h => !want.includes(h.id)));
    g.orderSet = true;
  }
  void N;
}
