import type { HeroId } from '../core/state';
import { T } from '../config/tuning';

const pc = (v: number) => `${Math.round(v * 100)}%`;
const times = (k: number) => (k === 2 ? 'twice' : k === 3 ? 'three times' : `${k} times`);
const ordinal = (k: number) => (k === 2 ? 'second' : k === 3 ? 'third' : k === 4 ? 'fourth' : k === 5 ? 'fifth' : `${k}th`);

// Run picks (docs/design/run-picks.md; Paweł 2026-12-11): the cards a pick offers. Each names one skill or one loot rule and
// changes how it plays, never its numbers. Names and words are placeholders (Paweł rewrites them). A card's `fx` is its own
// effect id: test/picks.ts checks none is a tree node or rule, a legendary, a set, a zone bonus or a blessing. `like` names
// what it must not be the same as (the spec's column), for the record. Numbers in tuning.ts (RP_*).

export type CardKind = 'hero' | 'loot' | 'loud';
/** The three bosses' ids (data/bosses.ts): the Gaoler, the Bellringer, the Inquisitor. */
export type RelicBoss = 'bailiff' | 'shark' | 'landlord';
export interface CardDef {
  id: string;
  name: string;
  kind: CardKind;
  hero?: HeroId;          // a hero card's hero (the two-hero cap counts it); loot and loud cards have none
  slot?: number;          // the skill it twists (0 = the auto attack, 1, 2, 3 = the ultimate): skills 1 to 3 get the moss dot; it is
                          // offered only while its hero owns that skill (RP6, systems/picks.ts cardFits)
  text: string;           // one or two plain sentences
  relic?: RelicBoss;      // a boss's relic: in the pool only once won (iron frame)
  like?: string[];        // what it is not the same as (tree rules, legendaries, sets, blessings)
}

export const CARDS: CardDef[] = [
  // ---- the hero cards (§5)
  { id: 'shieldThrow', name: 'Shield Throw', kind: 'hero', hero: 'knight', slot: 2, text: 'Bash also hits the last enemy in line. Both are Staggered.', like: ['cleave'] },
  { id: 'ironVow', name: 'Iron Vow', kind: 'hero', hero: 'knight', slot: 1, text: "While Taunt is up, Dutch can't be Hooked or Shoved.", like: ['holdTheLine'] },
  { id: 'toTheLast', name: 'To the Last', kind: 'hero', hero: 'knight', slot: 3, text: 'When Last Stand ends, the party heals half the damage it took during it.' },
  { id: 'markedForDeath', name: 'Marked for Death', kind: 'hero', hero: 'rogue', slot: 1, text: "Backstab's target is Marked: every hero's hits on it crit for 4 s.", like: ['ambush', 'shiv', 'widow'] },
  { id: 'blindPanic', name: 'Blind Panic', kind: 'hero', hero: 'rogue', slot: 2, text: 'Enemies that miss in the smoke hit the enemy beside them.', like: ['choking', 'vanish', 'nightglass'] },
  { id: 'longCon', name: 'Long Con', kind: 'hero', hero: 'rogue', slot: 3, text: 'Each kill during Heist adds 1 s to it.', like: ['gilded'] },
  { id: 'chainFire', name: 'Chain Fire', kind: 'hero', hero: 'mage', slot: 1, text: "An enemy Fire kills bursts: the enemies beside it take Fire's damage again.", like: ['wildfire', 'inferno', 'embervow'] },
  { id: 'hardFreeze', name: 'Hard Freeze', kind: 'hero', hero: 'mage', slot: 2, text: "Frost breaks any enemy's wind-up, as Bash breaks Smash.", like: ['shatterpoint', 'frostbinder'] },
  { id: 'afterglow', name: 'Afterglow', kind: 'hero', hero: 'mage', slot: 3, text: 'Cataclysm leaves the floor burning: an enemy stepping up takes 20% of it a second, 5 s.' },
  { id: 'overflow', name: 'Overflow', kind: 'hero', hero: 'healer', slot: 1, text: `${pc(T.RP_OVERFLOW_SHARE)} of Mend's healing past full health becomes a shield.`, like: ['greaterMend', 'sanctuary', 'ashchoir'] },
  { id: 'judgment', name: 'Judgment', kind: 'hero', hero: 'healer', slot: 2, text: 'Enemies that hit a warded hero are Judged.', like: ['retribution', 'aegis'] },
  { id: 'dawnbreak', name: 'Dawnbreak', kind: 'hero', hero: 'healer', slot: 3, text: 'Miracle also stuns every enemy for 2 s.', like: ['vigil'] },
  // ---- RP7 (spec §5b): one per auto attack (slot 0) and a second per skill 1, so every hero has three cards that fit from Tuesday
  { id: 'measuredBlows', name: 'Measured Blows', kind: 'hero', hero: 'knight', slot: 0, text: `Every ${ordinal(T.RP_MEASURED_EVERY)} Slash Staggers the front enemy.`, like: ['concussion', 'lantern'] },
  { id: 'rallyCry', name: 'Rally Cry', kind: 'hero', hero: 'knight', slot: 1, text: `When Taunt ends, every hero heals ${pc(T.RP_RALLY_PER)} of max health for each enemy that hit Dutch during it, at most ${pc(T.RP_RALLY_MAX)}.`, like: ['holdTheLine', 'thorns', 'tithe'] },
  { id: 'sunder', name: 'Sunder', kind: 'hero', hero: 'rogue', slot: 0, text: `Each Stab makes its target take ${pc(T.RP_SUNDER_PER)} more damage, up to ${pc(T.RP_SUNDER_MAX)}, until it dies.`, like: ['keenEye', 'deadly'] },
  { id: 'deepCut', name: 'Deep Cut', kind: 'hero', hero: 'rogue', slot: 1, text: `Backstab's stabs leave the target bleeding for ${pc(T.RP_DEEPCUT_PCT)} of their damage over ${T.RP_DEEPCUT_SEC} s.`, like: ['ambush', 'shiv', 'widow'] },
  { id: 'coldBolt', name: 'Cold Bolt', kind: 'hero', hero: 'mage', slot: 0, text: `Every ${ordinal(T.RP_COLDBOLT_EVERY)} Bolt Chills its target.`, like: ['stormcoil', 'frostbinder'] },
  { id: 'kindling', name: 'Kindling', kind: 'hero', hero: 'mage', slot: 1, text: `Enemies Fire hits take ${pc(T.RP_KINDLING_PCT)} more damage from everyone for ${T.RP_KINDLING_SEC} s.`, like: ['inferno', 'pyromancy', 'wildfire'] },
  { id: 'twoHands', name: 'Two Hands', kind: 'hero', hero: 'healer', slot: 0, text: `Smite's heal lands on the two most hurt heroes, ${pc(T.RP_TWOHANDS_PCT)} each.`, like: ['grace', 'mercy'] },
  { id: 'quickening', name: 'Quickening', kind: 'hero', hero: 'healer', slot: 1, text: `Mend also takes ${T.RP_QUICKEN_SEC} s off each healed hero's skill cooldowns.`, like: ['faith', 'clarity', 'ashchoir'] },
  // ---- the loot cards
  { id: 'eliteBlood', name: 'Elite Blood', kind: 'loot', text: `Elites drop ${times(T.RP_ELITE_BLOOD)} the items for the rest of this run.`, like: ['elitePack'] },
  { id: 'tally', name: 'Tally', kind: 'loot', text: 'Every 20th kill this run drops a rare or better.' },
  { id: 'goblinsScent', name: "Goblin's Scent", kind: 'loot', text: 'A loot goblin shows up after every boss and every elite pack.', like: ['goblinDen', 'goodBoy'] },
  { id: 'deepPockets', name: 'Deep Pockets', kind: 'loot', text: `Each floor you clear this run drops ${T.RP_DEEP_POCKETS === 1 ? 'one more item' : `${T.RP_DEEP_POCKETS} more items`} when its last pack falls.`, like: ['deepChest'] },
  { id: 'gildedFloors', name: 'Gilded Floors', kind: 'loot', text: `Gold piles are ${pc(T.RP_GILDED_MULT - 1)} bigger this run.`, like: ['cutpurse'] },
  { id: 'setHunter', name: 'Set Hunter', kind: 'loot', text: 'Set pieces drop twice as often this run.' },
  // ---- the loud cards (§6): about twice the gain, and she comes to check
  { id: 'reliquary', name: 'Break the Reliquary', kind: 'loud', text: 'Every pack drops a rare or better for the rest of this run.' },
  { id: 'raidCall', name: 'Raid Call', kind: 'loud', text: 'Ultimates start every fight charged.' },
  { id: 'bloodFrenzy', name: 'Blood Frenzy', kind: 'loud', text: 'Every kill makes the party attack faster for 3 s, stacking.' },
  { id: 'jackpot', name: 'Jackpot', kind: 'loud', text: "An epic drops now, at the party's feet." },
  // ---- the bosses' relics (§7): won one at a time, then in the pool for good
  { id: 'turnkeysChain', name: "Turnkey's Chain", kind: 'hero', hero: 'knight', slot: 1, relic: 'bailiff', text: 'Taunt drags the enemy at the back to the front, Staggered.' },
  { id: 'cellKey', name: 'Cell Key', kind: 'hero', hero: 'rogue', slot: 1, relic: 'bailiff', text: 'Backstab on a Staggered enemy breaks it open: it drops an item.' },
  { id: 'gaolBell', name: 'Gaol Bell', kind: 'loud', relic: 'bailiff', text: 'The first kill in every fight drops an item.' },
  { id: 'toll', name: 'Toll', kind: 'hero', hero: 'mage', slot: 1, relic: 'shark', text: 'Fire stuns every enemy it hits for 1 s.' },
  { id: 'hollowBones', name: 'Hollow Bones', kind: 'hero', hero: 'knight', slot: 3, relic: 'shark', text: `During Last Stand enemies take ${times(T.RP_HOLLOW_BONES)} the damage.` },
  { id: 'greatBell', name: 'The Great Bell', kind: 'loud', relic: 'shark', text: 'Every boss this run drops two more items.' },
  { id: 'brand', name: 'Brand', kind: 'hero', hero: 'mage', slot: 2, relic: 'landlord', text: 'Frost also Judges its target.' },
  { id: 'confession', name: 'Confession', kind: 'hero', hero: 'rogue', slot: 2, relic: 'landlord', text: `Enemies in the smoke take ${pc(T.RP_CONFESSION)} more damage.` },
  { id: 'pyre', name: 'Pyre', kind: 'loud', relic: 'landlord', text: 'Every crit sets the enemy burning for half the hit.' },
];
export const CARD_BY_ID: Record<string, CardDef> = Object.fromEntries(CARDS.map(c => [c.id, c]));
/** A boss's relics, in their order. */
export const RELICS: Record<RelicBoss, string[]> = {
  bailiff: CARDS.filter(c => c.relic === 'bailiff').map(c => c.id),
  shark: CARDS.filter(c => c.relic === 'shark').map(c => c.id),
  landlord: CARDS.filter(c => c.relic === 'landlord').map(c => c.id),
};
export const RELIC_BOSS_NAME: Record<RelicBoss, string> = { bailiff: 'The Gaoler', shark: 'The Bellringer', landlord: 'The Inquisitor' };
