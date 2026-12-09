import type { FeatureId, ConditionId } from './routes';
import type { MapKind } from '../core/state';
import { T } from '../config/tuning';

// The floors' names on the floor map (#147, Paweł): in the world's lore (Age of Judgment: the iron angels came down
// burning, the world is built on their bodies; the crypts under Ravenhold go down through the Shadow Crypt, the
// Ossuary, the Iron Saint and the Brood), and from what is on the floor: its condition gives the word that leads, its
// feature the place; a plain floor is named for its depth. Short, so a card's title row holds it beside its icons:
// at most 15 letters, and a short form (the place alone) when the row is tighter. Fixed by the floor and what is on
// it, so a card keeps its name while you look. Plain fantasy words, one or two (CLAUDE.md conventions).

/** The word a condition leads with. */
const COND_WORD: Record<ConditionId, string> = {
  silent: 'Hushed', haunted: 'Haunted', flooded: 'Drowned', dark: 'Unlit', swarm: 'Teeming', cursed: 'Cursed',
};
/** The place a feature makes of a floor, with a condition (short) and alone (its own name). */
const FEAT_PLACE: Record<FeatureId, { short: string; full: string }> = {
  shrine: { short: 'Chapel', full: 'Ash Chapel' },          // a wayside shrine of the fallen
  pilgrim: { short: 'Way', full: "Pilgrim's Way" },          // the oath-sworn walk down
  cart: { short: 'Camp', full: 'Supply Camp' },            // the rations cart
  altar: { short: 'Altar', full: 'Red Altar' },             // the blood pact
  moonwell: { short: 'Well', full: 'Moonlit Well' },        // its water
  circle: { short: 'Ring', full: 'Chanting Ring' },          // the ritual circle
  chest: { short: 'Coffer', full: 'Sealed Coffer' },         // the locked chest
  elite: { short: 'Keep', full: 'Iron Keep' },              // the elite pack's hold
  den: { short: 'Warren', full: 'Goblin Warren' },          // the goblins'
};
/** The depths (aoj-world §8): five places each, a plain floor named for its depth. */
const DEPTH_PLACE: string[][] = [
  ['Nave', 'Crypt', 'Chancel', 'Narthex', 'Tombs'],          // Shadow Crypt, 1 to 5 (stone)
  ['Ossuary', 'Charnel', 'Barrow', 'Boneway', 'Cairn'],      // the Ossuary, 6 to 10 (umber)
  ['Ribcage', 'Forge', 'Spine', 'Halo', 'Wings'],            // the Iron Saint, 11 to 15 (the angel's body)
  ['Nest', 'Hive', 'Brood', 'Roots', 'Hatch'],               // the Brood, 16 and down
];
/** What leads a plain floor's name: the judgment and the fallen angels. */
const LORE_WORD = ['Fallen', 'Ashen', 'Broken', 'Weeping', 'Judged', 'Sunken', 'Hollow', 'Iron'];
/** A map item's floor (the Treasure Vault, ...). */
const MAP_PLACE: Record<MapKind, string> = {
  vault: 'Sealed Vault', elite: 'Iron Keep', shrine: "Saint's Font", cursed: 'Accursed Deep', goblin: 'Goblin Warren',
};
/** A boss floor: its keeper's hall. */
const BOSS_PLACE: Record<string, string> = { bailiff: "Gaoler's Cells", shark: 'Bell Tower', landlord: 'Judgment Seat' };

const depthOf = (floor: number) => Math.min(DEPTH_PLACE.length - 1, Math.floor((Math.max(1, floor) - 1) / 5));
// a fixed pick: the same floor and contents always give the same word
const fix = (floor: number, salt: number, n: number) => (((floor * 2654435761 + salt * 40503) >>> 0) % 9973) % n;

export interface FloorName { name: string; short: string }

/** A floor's name from what is on it (#147). */
export function floorName(floor: number, o: { feat?: FeatureId; cond?: ConditionId; map?: MapKind; boss?: string } = {}, k = 0): FloorName {
  const places = DEPTH_PLACE[depthOf(floor)], depth = places[fix(floor, 1 + k, places.length)];   // k: the card, so two on a floor differ
  if (o.boss) { const p = BOSS_PLACE[o.boss] ?? depth; return { name: p, short: p }; }
  if (o.map && MAP_PLACE[o.map]) return { name: MAP_PLACE[o.map], short: MAP_PLACE[o.map].split(' ').pop()! };
  if (o.feat && o.cond) { const p = FEAT_PLACE[o.feat]; return { name: `${COND_WORD[o.cond]} ${p.short}`, short: p.short }; }
  if (o.feat) { const p = FEAT_PLACE[o.feat]; return { name: p.full, short: p.short }; }
  if (o.cond) return { name: `${COND_WORD[o.cond]} ${depth}`, short: depth };
  return { name: `${LORE_WORD[fix(floor, 7 + k, LORE_WORD.length)]} ${depth}`, short: depth };
}

// The cathedral in three acts (#215; #313, #314: Paweł, 2026-12-09; claude/loot-night-biomes.md section 2). The party goes in by the
// Defiled Cathedral's great door (something woke under it, and Ravenhold needs it purged), so floor 1 is its nave, above ground. Under
// it are three depths, each ending in a boss: the Shadow Crypt (2 to 5, the Gaoler), the Ossuary (6 to 10, the Bellringer) and the
// Iron Saint (11 to 15, the Inquisitor; floors 16 and deeper keep its look in week one). A boss floor is that depth's own boss vault.
// The look (the renderer's tileset) and the place on the HUD follow the floor.
export const CATHEDRAL_NAME = 'Defiled Cathedral';
export const CRYPT_NAME = 'Shadow Crypt';
export const OSSUARY_NAME = 'Ossuary';
export const IRON_NAME = 'Iron Saint';
export type Tileset = 'cathedral' | 'basement' | 'boss' | 'ossuary' | 'ossuaryBoss' | 'iron' | 'ironBoss';
/** The act a floor is in: 1 the crypt (the nave and floors 2 to 5), 2 the Ossuary (6 to 10), 3 the Iron Saint (11 and deeper). */
export const actOf = (floor: number) => (floor <= T.CHECKPOINT_EVERY ? 1 : floor <= 2 * T.CHECKPOINT_EVERY ? 2 : 3);
/** A floor's look: the nave (floor 1), the act's rooms, or the act's boss vault (a boss floor). */
export function tilesetOf(floor: number): Tileset {
  if (floor <= 1) return 'cathedral';
  const boss = floor % T.CHECKPOINT_EVERY === 0, act = actOf(floor);
  return act === 1 ? (boss ? 'boss' : 'basement') : act === 2 ? (boss ? 'ossuaryBoss' : 'ossuary') : (boss ? 'ironBoss' : 'iron');
}
/** The place a floor is in, for the HUD and the toasts (no article: "The ..." is the toast's). */
export const placeOf = (floor: number) => (floor <= 1 ? CATHEDRAL_NAME : ({ 1: CRYPT_NAME, 2: OSSUARY_NAME, 3: IRON_NAME } as const)[actOf(floor)]);
