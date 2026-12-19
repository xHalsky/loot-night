import { T } from '../config/tuning';
import type { HeroId, Stat } from '../core/state';

/** power: damage or heal multiplier of attack (a share where shown as {pct}); flat: added heal;
 *  dur: seconds of an effect; hits: number of hits. use: when to fire it. Marks: docs/design/dungeon.md. */
export interface AbilityDef { name: string; short: string; cd: number; desc: string; tip?: string; power?: number; flat?: number; dur?: number; hits?: number; use?: string; ult?: boolean }   // ult: the ultimate (charged, never on cooldown)   // tip: the tooltip, one line (#43); desc: the full rule
/** The party's in-game names and classes (#44; cast of 2026-11-27, decisions doc): the one table every screen reads.
 *  Dutch is you; Hudzor, Hixx and Arkbishop are your friends' characters (Billy, Mike and Lance on the phone).
 *  Party and guild chat use these names, as an MMO would. The ids (knight, rogue, mage, healer) stay: saves keep them. */
export const HERO_NAME: Record<HeroId, string> = { knight: 'Dutch', rogue: 'Hixx', mage: 'Hudzor', healer: 'Arkbishop' };
export const HERO_CLASS: Record<HeroId, string> = { knight: 'Knight', rogue: 'Rogue', mage: 'Mage', healer: 'Priest' };
/** A hero named inside a line of text: "Hudzor (Mage)". On a card the name is the head and the class the line under it. */
export const heroLabel = (id: HeroId) => `${HERO_NAME[id]} (${HERO_CLASS[id]})`;
export const HERO_ROLE: Record<HeroId, { role: string; auto: string }> = {
  knight: { role: 'Tank: stands in front, takes the hits and carries the torch.', auto: 'Slashes the front enemy.' },
  rogue: { role: 'Damage: lands critical hits (double damage) and throws smoke so enemies miss.', auto: 'Stabs the front enemy.' },
  mage: { role: 'Damage: hits hard, but goes down fast.', auto: 'Bolts the weakest enemy (finishes kills).' },
  healer: { role: 'Support: heals and protects the party.', auto: 'Heals an ally under 60% HP, otherwise smites the front enemy and Judges it (your skill hits on it heal).' },
};

/** The marching order a party starts in (the rogue is in it from night 1, #96; the three-hero one is for a save from before). */
export const DEFAULT_ORDER: HeroId[][] = [['knight', 'healer', 'mage'], ['knight', 'rogue', 'mage', 'healer']];
/** Front and back (#318; claude/loot-night-formation.md): spots 1 and 2 are the front, the rest the back. Each hero has one bonus per
 *  zone. text(k, back) is the card's words for it: k the tree's multiplier, back the spots that are the back ("3 and 4", or "3"). */
export type Zone = 'front' | 'back';
const pc = (v: number) => String(+(v * 100).toFixed(2));
export const ZONE_BONUS: Record<HeroId, Record<Zone, { name: string; text: (k: number, back: string) => string }>> = {
  knight: {
    front: { name: 'Stand fast', text: k => `he takes ${pc(T.ZONE_KNIGHT_FRONT_TAKEN * k)}% less damage.` },
    back: { name: 'Rearguard', text: (k, b) => `heroes in ${b.includes('and') ? 'spots' : 'spot'} ${b} take ${pc(T.ZONE_KNIGHT_BACK_TAKEN * k)}% less damage.` },
  },
  rogue: {
    front: { name: 'Cutthroat', text: k => `his hits deal ${pc(T.ZONE_ROGUE_FRONT_DMG * k)}% more damage.` },
    back: { name: 'Lookout', text: k => `every hero gets +${pc(T.ZONE_ROGUE_BACK_CRIT * k / 100)}% chance of critical hits.` },
  },
  mage: {
    front: { name: 'Point blank', text: k => `his skills deal ${pc(T.ZONE_MAGE_FRONT_SKILL * k)}% more damage, and he takes ${pc(T.ZONE_MAGE_FRONT_TAKEN)}% more damage.` },
    back: { name: 'Clarity', text: k => `every hero's skills come back ${pc(T.ZONE_MAGE_BACK_CD * k)}% sooner.` },
  },
  healer: {
    front: { name: 'Martyr', text: k => `each hit he takes heals the other heroes for ${pc(T.ZONE_PRIEST_FRONT_HEAL * k)}% of it, split evenly.` },
    back: { name: 'Haven', text: k => `every hero heals ${pc(T.ZONE_PRIEST_BACK_REGEN * k)}% of his health a second in the dungeon.` },
  },
};

/** A hero's role line. Whoever walks in front picks up the loot (#95), so no role says so. */
export function heroRole(id: HeroId, _rogueIn = true) { return HERO_ROLE[id]; }

export const HERO_BASE: Record<HeroId, Record<Stat, number>> = {
  knight: { hp: 130, atk: 9, armor: 6, speed: 9, crit: 5, luck: 0 },
  rogue: { hp: 85, atk: 12, armor: 3, speed: 13, crit: 12, luck: 5 },
  mage: { hp: 75, atk: 15, armor: 2, speed: 11, crit: 8, luck: 0 },
  healer: { hp: 90, atk: 7, armor: 3, speed: 10, crit: 5, luck: 0 },
};

export const HERO_COLORS: Record<HeroId, string> = { knight: '#3d6fb4', rogue: '#c16229', mage: '#5b3aa8', healer: '#3a8f6a' };   // the rogue (Hixx): ember (grid doc §4b)

// Hotkeys per hero, one per ability slot (slot 0 = auto attack). Three slots (#52, decisions 2026-11-20): two skills
// and the ultimate on the third key; 4, R and F stay dark.
export const HOTKEYS: Record<HeroId, string[]> = {
  knight: ['', '1', '2', '3'],   // slot 0 is the auto attack: always on, no key
  rogue: ['', 'q', 'w', 'e'],   // one keyboard row per hero, down the rows in the starting order (#218): the keys stay
  mage: ['', 'a', 's', 'd'],    // with the hero wherever he stands (Hook and Shove move heroes mid-fight)
  healer: ['', 'z', 'x', 'c'],
};
/** The ultimate's slot (charged in fights, always manual). */
export const ULT_SLOT = 3;

export const ABILITIES: Record<HeroId, AbilityDef[]> = {
  knight: [
    { name: 'Slash', short: 'SLASH', cd: 0, desc: 'Auto attack on the front enemy.' },
    { name: 'Bash', short: 'BASH', get cd() { return T.BASH_CD; }, power: 2, tip: 'Dutch slams his shield into the front enemy for {dmg}. It\'s [stagger]Staggered[/] (stunned) for a moment. It also breaks a SMASH the boss is winding up.', desc: 'Dutch slams his shield into the front enemy (a winding-up boss or a shield first) for {dmg}: it breaks a shield, stuns for a moment and [stagger]Staggers[/]. A [chill]Chilled[/] enemy shatters for x{shatter}. It breaks a SMASH the boss is winding up; then he braces, and the next one can\'t be broken.', use: 'A boss winds up SMASH, a shield is up, or right after Frost.' },   // B1 (#492): Dutch's skill 1
    { name: 'Taunt', short: 'TAUNT', cd: 10, dur: 5, tip: 'All enemies hit the knight for {dur} s and get [taunted]Taunted[/]. He takes {taunt}% less.', desc: 'All enemies attack the knight for {dur} s and are [taunted]Taunted[/]. He takes {taunt}% less from their hits. SMASH and EXECUTE hit only him.', use: 'The mage or healer is low, or a boss winds up SMASH or EXECUTE. Then Ward: Taunted hits bounce back.' },   // B1 (#492): the tree's unlock now
    { name: 'Last Stand', short: 'LAST STAND', cd: 0, dur: T.LAST_STAND_SEC, ult: true, tip: 'Ultimate: for {dur} s no hero can drop below 1 HP.', desc: 'Ultimate. For {dur} s no hero can drop below 1 HP. Charges during fights.', use: 'A SMASH or an EXECUTE you can\'t answer, or the party is about to fall.' },
  ],
  rogue: [
    { name: 'Stab', short: 'STAB', cd: 0, desc: 'Auto attack on the front enemy.' },
    { name: 'Backstab', short: 'BACKSTAB', cd: 10, power: 2, tip: 'Vanishes and appears behind the most hurt enemy: two stabs for {dmg} each, both crits. A normal enemy left under {exec}% dies. [stagger]Staggered[/] ones take x{backstab}.', desc: 'Vanishes and appears behind the most hurt enemy (a [stagger]Staggered[/] one first): two stabs for {dmg} each, both crits, x{backstab} on a Staggered one. A normal enemy left under {exec}% of its HP dies. A kill gives back half the cooldown.', use: 'On the hurt ones, or right after Bash.' },
    { name: 'Smoke Bomb', short: 'SMOKE BOMB', cd: 14, dur: T.SMOKE_SEC, tip: 'Enemies miss half their attacks for {dur} s.', desc: 'For {dur} s enemies miss half their attacks. Big moves still land.', use: 'A big pack, or before you look away.' },
    { name: 'Heist', short: 'HEIST', cd: 0, dur: T.HEIST_SEC, ult: true, tip: 'Ultimate: for {dur} s every kill drops an item.', desc: 'Ultimate. For {dur} s every kill drops an item. Charges during fights.', use: 'A big pack about to die.' },
  ],
  mage: [
    { name: 'Bolt', short: 'BOLT', cd: 0, desc: 'Auto attack on the weakest enemy.' },
    { name: 'Fire', short: 'FIRE', cd: 9, power: 1, tip: 'Hits every enemy for {dmg}. [stagger]Staggered[/] ones take x{stagger}.', desc: 'Hits every enemy for {dmg}, every cherub in a swarm too. [stagger]Staggered[/] enemies take x{stagger}.', use: 'Three enemies or a swarm are up, or right after Bash.' },
    { name: 'Frost', short: 'FROST', cd: 7, power: 2.6, tip: 'Hits the front enemy for {dmg} and [chill]Chills[/] it.', desc: 'Hits the front enemy (a healer first) for {dmg} and [chill]Chills[/] it.', use: 'One big target, like a boss. Then Bash shatters it.' },
    { name: 'Cataclysm', short: 'CATACLYSM', cd: 0, power: T.CATACLYSM_POWER, ult: true, tip: 'Ultimate: hits every enemy for {dmg}. Staggered and Chilled ones take double.', desc: 'Ultimate. Hits every enemy for {dmg}; [stagger]Staggered[/] and [chill]Chilled[/] enemies take double. Charges during fights.', use: 'A big pack, or right after Bash and Frost.' },
  ],
  healer: [
    { name: 'Smite', short: 'SMITE', cd: 0, tip: 'Auto: heals an ally under 60% HP, else [judged]Judges[/] the front enemy.', desc: 'Auto: heals an ally under 60% HP, else smites and [judged]Judges[/] the front enemy.' },
    { name: 'Mend', short: 'MEND', cd: 10, power: 2.2, flat: 14, desc: 'Heals every hero for {heal}.', use: 'After a big hit, or before you look away.' },
    { name: 'Ward', short: 'WARD', cd: 14, dur: 6, power: 0.6, tip: 'The party takes 40% less damage for {dur} s. [taunted]Taunted[/] enemies take {reflect}% back.', desc: 'Party takes 40% less damage for {dur} s. Halves SMASH and EXECUTE. [taunted]Taunted[/] enemies take {reflect}% of their hits back.', use: 'A braced SMASH, an EXECUTE, a big pack, or right after Taunt.' },
    { name: 'Miracle', short: 'MIRACLE', cd: 0, ult: true, tip: 'Ultimate: revives every downed hero and fully heals the party.', desc: 'Ultimate. Revives every downed hero and fully heals the party. Charges during fights.', use: 'Someone is down, or everyone is low.' },
  ],
};

// Pixel sprites as [x, y, w, h, color] rects on a 12x16 grid.
export type Px = [number, number, number, number, string];
