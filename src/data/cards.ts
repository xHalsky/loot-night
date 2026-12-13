import type { HeroId } from '../core/state';
import { T } from '../config/tuning';

const pc = (v: number) => `${Math.round(v * 100)}%`;
const times = (k: number) => (k === 2 ? 'twice' : k === 3 ? 'three times' : `${k} times`);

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
  fx: string;             // its own effect id (RP10): no two cards share one, and none is a tree node or rule, a legendary, a set, a zone bonus or a blessing
  text: string;           // one or two plain sentences
  relic?: RelicBoss;      // a boss's relic: in the pool only once won (iron frame)
  like?: string[];        // what it is not the same as (tree rules, legendaries, sets, blessings)
}

export const CARDS: CardDef[] = [
  // ---- the hero cards (§5; RP10 cut Shield Throw, Iron Vow, Long Con and Afterglow and rewrote six, spec §5c)
  { id: 'toTheLast', fx: 'lastStandRaise', name: 'To the Last', kind: 'hero', hero: 'knight', slot: 3, text: `Last Stand also brings every downed hero back up with ${pc(T.RP_TO_THE_LAST)} health.` },
  { id: 'markedForDeath', fx: 'backstabMarksToughest', name: 'Marked for Death', kind: 'hero', hero: 'rogue', slot: 1, text: `Backstab also marks the toughest enemy in the pack (a boss or an elite first): every hero's hits on it crit for ${T.RP_MARKED_SEC} s.`, like: ['ambush', 'shiv', 'widow'] },
  { id: 'blindPanic', fx: 'smokeBreaksWindups', name: 'Blind Panic', kind: 'hero', hero: 'rogue', slot: 2, text: "Smoke Bomb cancels every wind-up in the pack, a boss's too.", like: ['choking', 'vanish', 'nightglass'] },
  { id: 'chainFire', fx: 'fireSplash', name: 'Chain Fire', kind: 'hero', hero: 'mage', slot: 1, text: `Fire splashes: the enemies beside its target take ${T.RP_CHAIN_FIRE === 0.5 ? 'half' : pc(T.RP_CHAIN_FIRE)} its damage.`, like: ['wildfire', 'inferno', 'embervow'] },
  { id: 'hardFreeze', fx: 'frostBreaksWindup', name: 'Hard Freeze', kind: 'hero', hero: 'mage', slot: 2, text: "Frost breaks any enemy's wind-up, as Bash breaks Smash.", like: ['shatterpoint', 'frostbinder'] },
  { id: 'overflow', fx: 'mendOverflowShield', name: 'Overflow', kind: 'hero', hero: 'healer', slot: 1, text: `${pc(T.RP_OVERFLOW_SHARE)} of Mend's healing past full health becomes a shield.`, like: ['greaterMend', 'sanctuary', 'ashchoir'] },
  { id: 'judgment', fx: 'wardBlocksBigMove', name: 'Judgment', kind: 'hero', hero: 'healer', slot: 2, text: 'Ward also blocks one Smash or EXECUTE.', like: ['retribution', 'aegis'] },
  { id: 'dawnbreak', fx: 'miracleStuns', name: 'Dawnbreak', kind: 'hero', hero: 'healer', slot: 3, text: `Miracle also stuns every enemy for ${T.RP_DAWNBREAK_SEC} s.`, like: ['vigil'] },
  // ---- RP7 (spec §5b): one per auto attack (slot 0) and a second per skill 1 (RP10 rewrote Measured Blows, Rally Cry, Deep Cut, Cold Bolt, Two Hands)
  { id: 'measuredBlows', fx: 'slashTwoFront', name: 'Measured Blows', kind: 'hero', hero: 'knight', slot: 0, text: T.RP_MEASURED_SHARE >= 1 ? 'Slash hits the two front enemies.' : `Slash also hits the second enemy for ${pc(T.RP_MEASURED_SHARE)} of its damage.`, like: ['concussion', 'lantern', 'cleave'] },
  { id: 'rallyCry', fx: 'tauntEndStaggers', name: 'Rally Cry', kind: 'hero', hero: 'knight', slot: 1, text: 'When Taunt ends, every enemy that hit Dutch during it is Staggered.', like: ['holdTheLine', 'thorns', 'tithe'] },
  { id: 'sunder', fx: 'stabSunders', name: 'Sunder', kind: 'hero', hero: 'rogue', slot: 0, text: `Each Stab makes its target take ${pc(T.RP_SUNDER_PER)} more damage, up to ${pc(T.RP_SUNDER_MAX)}, until it dies.`, like: ['keenEye', 'deadly'] },
  { id: 'deepCut', fx: 'backstabKillResets', name: 'Deep Cut', kind: 'hero', hero: 'rogue', slot: 1, text: 'A Backstab kill gives back its whole cooldown.', like: ['ambush', 'shiv', 'widow'] },
  { id: 'coldBolt', fx: 'boltFinisher', name: 'Cold Bolt', kind: 'hero', hero: 'mage', slot: 0, text: `Bolt deals ${times(T.RP_COLDBOLT_MULT).replace('twice', 'double')} to an enemy under ${T.RP_COLDBOLT_BELOW === 0.5 ? 'half' : pc(T.RP_COLDBOLT_BELOW)} health.`, like: ['stormcoil', 'frostbinder'] },
  { id: 'kindling', fx: 'fireKindles', name: 'Kindling', kind: 'hero', hero: 'mage', slot: 1, text: `Enemies Fire hits take ${pc(T.RP_KINDLING_PCT)} more damage from everyone for ${T.RP_KINDLING_SEC} s.`, like: ['inferno', 'pyromancy', 'wildfire'] },
  { id: 'twoHands', fx: 'oncePerFightSave', name: 'Two Hands', kind: 'hero', hero: 'healer', slot: 0, text: 'Once a fight, the first hero who would go down stays at 1 health, and Smite heals him at once.', like: ['grace', 'mercy'] },
  { id: 'quickening', fx: 'mendQuickens', name: 'Quickening', kind: 'hero', hero: 'healer', slot: 1, text: `Mend also takes ${T.RP_QUICKEN_SEC} s off each healed hero's skill cooldowns.`, like: ['faith', 'clarity', 'ashchoir'] },
  // ---- the loot cards
  { id: 'eliteBlood', fx: 'eliteMoreItems', name: 'Elite Blood', kind: 'loot', text: `Elites drop ${times(T.RP_ELITE_BLOOD)} the items for the rest of this run.`, like: ['elitePack'] },
  { id: 'tally', fx: 'everyNthKillRare', name: 'Tally', kind: 'loot', text: `Every ${T.RP_TALLY_EVERY}th kill this run drops a rare or better.` },
  { id: 'goblinsScent', fx: 'goblinAfterElites', name: "Goblin's Scent", kind: 'loot', text: 'A loot goblin shows up after every boss and every elite pack.', like: ['goblinDen', 'goodBoy'] },
  { id: 'deepPockets', fx: 'floorClearItem', name: 'Deep Pockets', kind: 'loot', text: `Each floor you clear this run drops ${T.RP_DEEP_POCKETS === 1 ? 'one more item' : `${T.RP_DEEP_POCKETS} more items`} when its last pack falls.`, like: ['deepChest'] },
  { id: 'gildedFloors', fx: 'goldPilesBigger', name: 'Gilded Floors', kind: 'loot', text: `Gold piles are ${pc(T.RP_GILDED_MULT - 1)} bigger this run.`, like: ['cutpurse'] },
  { id: 'setHunter', fx: 'setChanceUp', name: 'Set Hunter', kind: 'loot', text: `Set pieces drop ${times(T.RP_SET_HUNTER)} as often this run.` },
  // ---- the loud cards (§6): about twice the gain, and she comes to check (RP10 rewrote Jackpot)
  { id: 'reliquary', fx: 'packRare', name: 'Break the Reliquary', kind: 'loud', text: 'Every pack drops a rare or better for the rest of this run.' },
  { id: 'raidCall', fx: 'ultCharged', name: 'Raid Call', kind: 'loud', text: 'Ultimates start every fight charged.' },
  { id: 'bloodFrenzy', fx: 'killHaste', name: 'Blood Frenzy', kind: 'loud', text: `Every kill makes the party attack faster for ${T.RP_FRENZY_SEC} s, stacking.` },
  { id: 'jackpot', fx: 'eliteEpic', name: 'Jackpot', kind: 'loud', text: T.RP_JACKPOT_EPICS === 1 ? 'Every elite drops an epic for the rest of this run.' : `Every elite drops ${T.RP_JACKPOT_EPICS} epics for the rest of this run.` },
  // ---- the bosses' relics (§7): won one at a time, then in the pool for good (RP10 rewrote Turnkey's Chain, Brand, The Great Bell, Pyre)
  { id: 'turnkeysChain', fx: 'tauntBackOnBigHit', name: "Turnkey's Chain", kind: 'hero', hero: 'knight', slot: 1, relic: 'bailiff', text: 'Taunt comes back at once when Dutch takes a Smash or an EXECUTE.' },
  { id: 'cellKey', fx: 'staggeredBackstabDrops', name: 'Cell Key', kind: 'hero', hero: 'rogue', slot: 1, relic: 'bailiff', text: 'Backstab on a Staggered enemy breaks it open: it drops an item.' },
  { id: 'gaolBell', fx: 'firstKillDrops', name: 'Gaol Bell', kind: 'loud', relic: 'bailiff', text: 'The first kill in every fight drops an item.' },
  { id: 'toll', fx: 'fireStuns', name: 'Toll', kind: 'hero', hero: 'mage', slot: 1, relic: 'shark', text: `Fire stuns every enemy it hits for ${T.RP_TOLL_SEC} s.` },
  { id: 'hollowBones', fx: 'lastStandVulnerable', name: 'Hollow Bones', kind: 'hero', hero: 'knight', slot: 3, relic: 'shark', text: `During Last Stand enemies take ${times(T.RP_HOLLOW_BONES)} the damage.` },
  { id: 'greatBell', fx: 'bossEliteMoreItems', name: 'The Great Bell', kind: 'loud', relic: 'shark', text: `Every boss and every elite drops ${T.RP_GREAT_BELL === 2 ? 'two' : T.RP_GREAT_BELL} more items this run.` },
  { id: 'brand', fx: 'frostPrimesSkill', name: 'Brand', kind: 'hero', hero: 'mage', slot: 2, relic: 'landlord', text: `The next skill that hits Frost's target deals ${times(T.RP_BRAND_MULT).replace('twice', 'double')}.` },
  { id: 'confession', fx: 'smokeVulnerable', name: 'Confession', kind: 'hero', hero: 'rogue', slot: 2, relic: 'landlord', text: `Enemies in the smoke take ${pc(T.RP_CONFESSION)} more damage.` },
  { id: 'pyre', fx: 'killIgnites', name: 'Pyre', kind: 'loud', relic: 'landlord', text: `Every kill sets the enemies beside it burning for ${pc(T.RP_PYRE_PCT)} of their max health over ${T.RP_PYRE_SEC} s.` },
];
export const CARD_BY_ID: Record<string, CardDef> = Object.fromEntries(CARDS.map(c => [c.id, c]));
/** A boss's relics, in their order. */
export const RELICS: Record<RelicBoss, string[]> = {
  bailiff: CARDS.filter(c => c.relic === 'bailiff').map(c => c.id),
  shark: CARDS.filter(c => c.relic === 'shark').map(c => c.id),
  landlord: CARDS.filter(c => c.relic === 'landlord').map(c => c.id),
};
export const RELIC_BOSS_NAME: Record<RelicBoss, string> = { bailiff: 'The Gaoler', shark: 'The Bellringer', landlord: 'The Inquisitor' };
