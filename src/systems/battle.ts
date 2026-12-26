import { easeEnemyHp } from './ease';
import { BAND } from './pacing';
import { heroFell, deadPressed } from './downfx';
import { T } from '../config/tuning';
import { lapMouse } from './lapsit';
import { eyesBusy } from './eyes';
import { S, N, type Enemy, type Hero, type HeroId, type VfxKind, type MarkId, type Juice } from '../core/state';
import { ctx, plog } from './plog';
import { ENEMIES, BOSSES, ENEMY_BY_ID, bossFor, type EnemyDef, ECLIPSED } from '../data/enemies';
import { bossFight, chainMult } from '../data/bosses';
import { TROLL } from '../data/curios';
import { ABILITIES, ULT_SLOT, heroLabel, HERO_NAME, HERO_COLORS } from '../data/heroes';
import { pick, rand, chance } from '../core/rng';
import { gainGold, blessPow, blessCount } from './run';
import { heroStats, maxHp, xpNeeded } from './stats';
import { floatText, toastAs, fmtNum } from '../core/fx';
const toast = toastAs('GAME');   // feed tag (#49)
import { sfx } from '../ui/audio';
import { ENRAGE_OF } from '../data/sounds';
import { speedMult } from './tired';
import { fuelCdRate, fuelCleanse } from './fuel';
import { CD_PCT } from '../data/city';
import { isAway, autopilotPull } from './autopilot';
import { askAttention } from '../ui/attention';
import { MARKS } from '../data/marks';
import { overtimeGold } from './affixes';
import { curioDmgMult, curioSpeedMult, partyCrit, partyCdMult } from './curios';
import { tut, tutDid, tutSetup, tutRan } from './tutorial';
import { POS_X, ENEMY_SLOTS, MID_SLOT, HEAD_Y } from '../core/arena';
import { dropFromKill, packKill, packHoldStart } from './loot';
import { dropGold } from './gold';
import { layFallen } from './corpses';
import { zoneTaken, zoneCrit, zoneCd, zoneDmg, zoneSkill, martyr, heroById, hookLine, shoveLine } from './positions';
import { legendOn, setOn, ascOn } from './gear';
import { skillOwned, rule, heroFx, autocastOn } from './tree';
import { boysSay, boysNoteDown } from './boys';
import { partyNote, partySay } from './party';
import { cardOn, rpKill, rpKills } from './picks';
import { rollBattleDrops } from './loot';
import { noiseAdd } from './noise';
import { on, rules } from './week';

let enemyUid = 1;
/** Who dealt what, for the balance check (#228; test/sim.ts prints it with STATS=1). Counting only: no effect on play. */
export const BATTLE_STATS = { dmg: { knight: 0, rogue: 0, mage: 0, healer: 0 } as Record<string, number>, fights: 0, bsCasts: 0, bsExecs: 0, bsKills: 0, bsTop: 0, top: {} as Record<string, number>, split: { manual: 0, autocast: 0, basic: 0 } };   // split (#276, C9): party damage by manual casts, autocasts and the weapon's blows
let castMan = false;   // the cast in hand is the player's (queueAbility), not an autocast (the balance sim's C9 split)
let statSrc = '';   // the source of the next hits: 'rogue:backstab', 'knight:auto'...
// A multi-hit skill (Fire, Cataclysm) is one noisy moment: its crits add Noise once.
let loudOnce = false, critHeard = false;
/** The sound the next blows make instead of their weapon's (Backstab's own; none under Cataclysm, which has its own). */
let hitAs: string | null = null;

// Visual effects on the battle area, in grid px (core/arena.ts; docs/design/dungeon.md: every action must be visible).
// Party positions are the heroes' order (marching order, #52 1.6: position 1 is S.g.heroes[0]).
export const heroCenter = (i: number) => ({ x: POS_X[Math.max(0, i)], y: HEAD_Y + 20 });
export function enemyCenter(e: Enemy) { const sl = ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]; return { x: sl.x, y: e.boss ? HEAD_Y + 6 : HEAD_Y + 22 }; }
/** Where numbers float up from: over the HP bar. */
const heroNumY = 108;
const enemyNumY = (e: Enemy) => (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).bar - (e.boss ? 30 : 12);
function vfx(kind: VfxKind, at: { x: number; y: number }, from?: { x: number; y: number }, dur = 0.4) {
  N().vfx.push({ kind, x: at.x, y: at.y, x2: from?.x ?? at.x, y2: from?.y ?? at.y, t: 0, dur, seed: Math.random() });
}
/** A moment the screen answers (#192): drawn only, seeded by a count (never the game's RNG). */
let juiceN = 0;
function juice(kind: Juice['kind'], at: { x: number; y: number }, power: number, o: Partial<Juice> = {}) {
  N().juice.push({ kind, x: at.x, y: at.y, t: 0, dur: T.JUICE_SEC[kind] ?? 0.4, power, seed: ((juiceN++ * 0.6180339887) % 1), ...o });
}

function makeEnemy(def: EnemyDef, floor: number, elite: boolean, slot = 0, pack = false): Enemy {
  const packM = pack && !def.boss ? 1 : 0;   // a pack member is weaker than a lone enemy (#52, 1.3)
  const hpM = T.ENEMY_HP_GROWTH ** (floor - 1) * (elite ? T.ELITE_MULT : 1) * (packM ? T.PACK_HP_MULT : 1) * blessPow('ritual', T.BLESS_RITUAL_HP) * easeEnemyHp() * rules().hp;   // F2 (#281): the quiet easing; O7: the week's hidden HP; compounding (#52, 1.2); the chant
  const atkM = T.ENEMY_ATK_GROWTH ** (floor - 1) * (elite ? T.ELITE_MULT : 1) * (packM ? T.PACK_ATK_MULT : 1) * T.ENEMY_ATK_MULT;   // #318: enemies hit harder to answer the zone bonuses
  const fight = bossFight(def.id);   // the Gaoler's fight is fixed (#255): HP from the prepared party's damage, not from the floor
  const hp = fight ? Math.round(T.GAOLER_REF_PARTY_DPS * fight.hpFromKillSec * blessPow('ritual', T.BLESS_RITUAL_HP) * easeEnemyHp() * rules().hp) : Math.round(def.hp * hpM * (def.boss ? T.BOSS_HP_MULT : 1) * T.ENEMY_HP_MULT * (T.BOSS_TUNE[def.id]?.hp ?? 1));
  const e: Enemy = { uid: enemyUid++, defId: def.id, name: def.name, hp, maxHp: hp, atk: def.atk * atkM * (T.BOSS_TUNE[def.id]?.atk ?? 1), armor: def.armor * (1 + 0.1 * floor), speed: def.speed, atb: rand(0, 40), aliveSec: 0, stunned: 0, boss: !!def.boss, flash: 0, slot };
  if (fight) { e.smashNext = fight.smash.firstSec; e.smashN = 0; }
  if (def.role === 'shield') e.shield = true;
  if (def.role === 'swarm') e.per = hp / def.stacks!;
  if (def.id === 'bat') { e.look = batLook(e.uid); e.name = e.look === 'vigil' ? 'Vigil' : 'Ironwing'; }   // the v2 roster (#130)
  meet(def);
  return e;
}
/** Each bat is the Ironwing or the Vigil (#130, the v2 redesign), rolled when it spawns from its uid (no draw from the
 *  game's random numbers, so the sims stay the same), kept for its life; a pack can mix them. */
export function batLook(uid: number): 'ironwing' | 'vigil' {
  let h = Math.imul(uid ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) % 2 ? 'vigil' : 'ironwing';
}
/** The best answer to this enemy's SMASH the player owns now (B1, #492): Bash breaks it (not when he's braced), Taunt pulls it onto
 *  Dutch, Ward softens it. [heroIdx, slot] or null. The `windup` step lights it and names it. */
export const smashAnswer = (e?: Enemy): [number, number] | null => smashAnswers(e)[0] ?? null;
/** Every answer he owns to it, best first (#651: the `windup` step takes the first one he can cast now). */
export function smashAnswers(e?: Enemy): [number, number][] {
  const own = (id: HeroId, slot: number): [number, number][] => { const i = S.g.heroes.findIndex(h => h.id === id), h = S.g.heroes[i]; return h && !h.downed && abilityUnlocked(h, slot) ? [[i, slot]] : []; };
  return [...(e?.braced ? [] : own('knight', 1)), ...own('knight', 2), ...own('healer', 2)];
}
/** The enemy winding up SMASH now (the only move his skills answer), or undefined. */
export const smashing = (): Enemy | undefined => N().enemies.find(e => e.hp > 0 && (e.wind ?? 0) > 0 && moveOf(e) === 'slam');
/** The Gaoler's meet line names only the answers the player owns (B1, #492; the moment test). */
export function meetLine(def: EnemyDef): string {
  if (def.id !== 'bailiff') return def.meet!;
  const owns = (id: HeroId, slot: number) => S.g.heroes.some(h => h.id === id && abilityUnlocked(h, slot));
  const parts = [owns('knight', 1) && 'Bash breaks it', owns('healer', 2) && 'Ward softens it', owns('knight', 2) && 'Taunt pulls it onto Dutch'].filter(Boolean) as string[];
  return `Boss: The Gaoler. SMASH hits everyone.${parts.length ? ' ' + parts.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : ''}`;
}
/** The first time you meet an enemy type, a line says what it wants from you. */
function meet(def: EnemyDef) {
  if (!def.meet || S.g.seen.includes(def.id)) return;
  S.g.seen.push(def.id);
  toast(meetLine(def), def.boss ? '#f2b84b' : '#ffd9a0');
}
export const roleOf = (e: Enemy) => ENEMY_BY_ID[e.defId]?.role;
export const moveOf = (e: Enemy) => ENEMY_BY_ID[e.defId]?.move;
/** Swarm bodies left (imps). */
export const bodies = (e: Enemy) => e.per ? Math.max(0, Math.ceil(e.hp / e.per - 1e-6)) : e.hp > 0 ? 1 : 0;

/** A pack (#52, 1.3): PACK_MIN + floor / 2 enemies, six on screen (the boss or the lieutenant behind the fodder
 *  in two lanes), the rest waiting off screen. An Elite Pack is stronger and its lieutenant always drops a rare. */
export function spawnBattle(floor: number, boss: boolean, elite: boolean) {
  S.g.heroes.forEach(h => { h.strike = undefined; if ((cardOn('raidCall') || ascOn(h.id)) && !h.downed && abilityUnlocked(h, ULT_SLOT)) h.ult = 1; });   // a Backstab never carries into a new fight (#228); run picks' Raid Call: ultimates start charged
  N().fightKills = 0; N().saved = false;   // run picks' Two Hands: once a fight
  const n = N();
  boysSay(boss ? 'bossStart' : 'trashStart');   // the boys' chat (#109)
  partyNote('pull');   // Billy's count of pulls tonight (#248)
  if (!boss) partySay('PULL');
  const pool = ENEMIES.filter(d => (d.from ?? 1) <= floor && !d.breaker);
  const size = Math.round(Math.min(T.PACK_MAX, T.PACK_MIN + Math.floor(floor / 2)) * (n.cond === 'swarm' ? 1 + T.COND_SWARM_PACK : 1));
  const defs: EnemyDef[] = boss ? [bossFor(floor, T.CHECKPOINT_EVERY)] : [];
  // from LINE_BREAK_FROM an encounter may bring a Ghoul (Hook) or a Brute (Shove) in the front lane (#52, 1.6)
  if (!boss && floor >= T.LINE_BREAK_FROM && S.g.heroes.length > 1 && chance(T.LINE_BREAK_CHANCE)) defs.push(ENEMY_BY_ID[pick(['ghoul', 'brute'])]);
  // O6 (§7): Wednesday's front and back is taught by happening: a Ghoul comes to the first fights (up to three) until a hero has been moved (the `zone` step)
  if (!boss && S.g.heroes.length > 1 && on('zones') && tutSetup('zone') && (n.zoned ?? 0) < T.ZONE_SETUP_FIGHTS && !tutRan('zone') && !defs.some(d => d.breaker)) { defs.push(ENEMY_BY_ID.ghoul); n.zoned = (n.zoned ?? 0) + 1; }
  while (defs.length < size) defs.push(pick(pool));
  n.enemies = []; n.reserve = [];
  packHoldStart(floor, boss);   // P1 (#525): Monday's first pack holds its drops
  n.spread = 0;   // K1 (#377): a new encounter, no spread
  hangReset();   // K2: every hero's charge back, nobody hanging on
  BATTLE_STATS.fights++;
  for (const d of defs) {
    const slot = freeSlot(d);
    if (slot < 0) { n.reserve.push({ defId: d.id, elite }); continue; }
    n.enemies.push(makeEnemy(d, floor, elite, slot, true));
  }
  if (elite) { const lt = n.enemies.find(e => e.slot === MID_SLOT) ?? n.enemies[0]; if (lt) lt.elite = true; }
  if (isAway()) { autopilotPull(); if (n.enemies.some(e => e.boss)) askAttention(); }   // they pull the boss without you (#165)
}
/** The position a newcomer takes: a boss or a caster behind the mob, fodder in the front lane, then the back lane. */
function freeSlot(d: EnemyDef): number {
  const used = new Set(N().enemies.filter(e => e.hp > 0).map(e => e.slot));
  if ((d.boss || d.role === 'healer') && !used.has(MID_SLOT)) return MID_SLOT;
  if (d.boss) return -1;
  for (const k of [0, 1, 2, 3, 4]) if (!used.has(k)) return k;
  return used.has(MID_SLOT) ? -1 : MID_SLOT;
}
/** A waiting enemy steps into a position the dead left free. */
function stepIn() {
  const n = N();
  while (n.reserve.length) {
    const d = ENEMY_BY_ID[n.reserve[0].defId];
    const slot = freeSlot(d);
    if (slot < 0) return;
    const r = n.reserve.shift()!;
    const e = makeEnemy(d, n.floor, r.elite, slot, true);
    e.enter = T.STEP_IN_SEC;
    const i = n.enemies.findIndex(x => x.hp <= 0 && x.slot === slot);
    if (i >= 0) n.enemies[i] = e; else n.enemies.push(e);
  }
}
export { BOSSES };

/** A curio's fight (the troll): one mini-boss, scaled like the floor. */
export function spawnCurioFight(def: EnemyDef) {
  S.g.heroes.forEach(h => { h.strike = undefined; if (ascOn(h.id) && !h.downed && abilityUnlocked(h, ULT_SLOT)) h.ult = 1; });
  const n = N();
  n.enemies = [makeEnemy(def, n.floor, n.floorMap === 'elite', MID_SLOT)]; n.reserve = []; n.spread = 0; hangReset();
  if (isAway()) autopilotPull();
}

/** Totality (E3, #536): the Eclipsed alone, at the lieutenant's place, scaled like the floor. Marked elite: Backstab never executes him. */
export function spawnEclipsed() {
  const n = N();
  S.g.heroes.forEach(h => { h.strike = undefined; if ((cardOn('raidCall') || ascOn(h.id)) && !h.downed && abilityUnlocked(h, ULT_SLOT)) h.ult = 1; });
  n.fightKills = 0; n.saved = false; n.spread = 0; hangReset();
  const e = makeEnemy(ECLIPSED, n.floor, false, MID_SLOT); e.elite = true;
  n.enemies = [e]; n.reserve = []; BATTLE_STATS.fights++;
  n.ecl = { ...n.ecl, fight: true, tries: (n.ecl?.tries ?? 0) + 1, at: n.threat };
  if (isAway()) { autopilotPull(); askAttention(); }
}

export const aliveHeroes = () => S.g.heroes.filter(h => !h.downed);
/** Skill 2 and the ultimate come from the skill tree (#53). */
export const abilityUnlocked = (h: Hero, slot: number) => slot <= ULT_SLOT && skillOwned(h.id, slot) && !skillsOff(h);
/** O3 (#459): before Tuesday only Dutch uses skills; the others attack and their skill slots are not drawn. */
export const skillsOff = (h: Hero) => h.id !== 'knight' && !on('partyKeys');
/** A slot that comes on a later night (stage layouts §4): every slot of a hero whose keys aren't on yet, and slots 2 and 3 not owned
 *  before the tree's night (nothing can open them that night). It shows as an empty socket and answers no key, hover or click. A slot
 *  already owned is never a socket (a player can't own one before the tree; the sim's bot can, #490). */
export const slotSocket = (h: Hero, slot: number) => skillsOff(h) || (slot >= 2 && !on('tree') && !skillOwned(h.id, slot));
/** The ultimate is ready when its charge is full. */
export const ultReady = (h: Hero) => h.ult >= 1;

export function abilitiesLocked(): string | null {
  const n = S.g.night;
  if (!n) return 'No night';
  if (n.location !== 'dungeon') return 'In town';
  if (eyesBusy()) return 'Eyes busy';   // looking at her (#85)
  if (lapMouse()) return 'She has the mouse';   // the lap sit (#86): you ignored her
  if (n.photo) return 'Hands busy';             // her photo open (#92)
  if (n.action !== 'none') return 'Hands busy';
  if (n.switching) return 'Switching window';
  if (n.monitor === 'excel') return 'Excel is up';
  if (n.monitorOff > 0) return 'Monitor off';
  return null;
}

/** Skills that help the party (#122) also work between fights: Arkbishop's Mend, Ward and Miracle, Dutch's Last Stand,
 *  Hixx's Heist. The rest (Taunt, Bash, Backstab, Smoke Bomb, Fire, Frost, Cataclysm) need an enemy. */
const PARTY_SKILLS: Record<HeroId, number[]> = { knight: [ULT_SLOT], rogue: [ULT_SLOT], mage: [], healer: [1, 2, ULT_SLOT] };
export const partySkill = (id: HeroId, slot: number) => PARTY_SKILLS[id].includes(slot);
/** Between fights in the dungeon (#122): the walk (the next pack coming up included) and a curio stop. */
export function betweenFights(): boolean { const n = N(); return n.location === 'dungeon' && (n.phase === 'walk' || n.phase === 'curio' || n.phase === 'exit' || n.phase === 'enter'); }
/** A skill can go off now: in a fight with an enemy standing, or a party skill between fights. */
export function castableNow(id: HeroId, slot: number): boolean {
  const n = N();
  return (n.phase === 'battle' && n.enemies.some(e => e.hp > 0)) || (betweenFights() && partySkill(id, slot));
}

/** Why a skill can't be cast by hand right now, or null: the one test, for the press and for the steps that ask for it (#651). */
export function castRefusal(h: Hero, slot: number): 'slot' | 'down' | 'locked' | 'charge' | 'moving' | 'reach' | null {
  if (slot === 0 || slotSocket(h, slot)) return 'slot';
  if (h.downed) return 'down';
  if (abilitiesLocked()) return 'locked';
  if (!abilityUnlocked(h, slot) || h.cd[slot] > 0 || (slot === ULT_SLOT && !ultReady(h))) return 'charge';
  if (h.moving) return 'moving';   // a swap: 1 s without acting (#52, 1.6)
  return castableNow(h.id, slot) ? null : 'reach';   // party skills work between fights too (#122)
}
export function queueAbility(heroIdx: number, slot: number, byKey = false) {
  const h = S.g.heroes[heroIdx], no = h && castRefusal(h, slot);
  if (!h || no === 'slot') return;   // O3, stage layouts §4: no such slot yet (a socket), so the key does nothing anywhere, not even a refusal
  if (no === 'down') { if (!N().fallen) deadPressed(h, byKey); return; }   // never a cast; it always answers (#235)
  if (no === 'moving') toast(`${heroLabel(h.id)} is changing places.`, '#a999bd');
  if (no === 'reach') toast('No enemies in reach.', '#a999bd');
  if (no) { sfx.refuse(); return; }
  // Cast right now: no waiting for the hero's turn, no global cooldown.
  h.lunge = 0.3;
  sfx.press();   // #192: the press answers at once, under the skill's own sound
  tutDid('skills');   // the player's own cast (#195)
  if (h.id !== 'knight') tutDid('keys');   // O6 (§7): Tuesday's step, any hero but Dutch
  const e = smashing(); if (e && smashAnswers(e).some(([i, s]) => i === heroIdx && s === slot)) tutDid('windup');   // #651: he answered it, whatever happens next
  castAbility(h, slot, true);
}

/** A skill's own sound when it is cast (#155); Bash, Backstab, Fire and Frost sound in their blows. */
const SKILL_SOUND: Partial<Record<HeroId, string[]>> = { knight: ['', '', 'taunt'], rogue: ['', '', 'smoke'], healer: ['', 'mend', 'ward'] };
/** The skill slot that is a melee hit with the weapon (#97): the Knight's Bash, the Rogue's Backstab. */
const MELEE_SKILL: Partial<Record<HeroId, number>> = { knight: 1 };   // B1 (#492): Bash is skill 1   // Backstab is his own (#228): he goes behind them
function castAbility(h: Hero, slot: number, manual = false) {
  const n = N();
  const me = heroCenter(S.g.heroes.indexOf(h));
  const st = heroStats(h);
  const mult = heroDamageMult(h) * (h.id === 'mage' && setOn('mage', 'embervow', 2) ? 1 + T.SET_EMBERVOW_SKILL : 1)   // Embervow: skill damage
    * (1 + heroFx(h, 'skillDmg')) * zoneSkill(h);   // Spellpower (tree); Point blank (front, #318)
  st.crit += zoneCrit(h) + (h.nextCrit ? 1000 : 0);   // Lookout (the rogue at the back, #318); Nightglass's next crit
  h.nextCrit = false;
  h.queued = null;
  attacker = h; statSrc = `${h.id}:${ABILITIES[h.id][slot].name}`; castMan = manual;
  const hi = S.g.heroes.indexOf(h);   // #192: the cast shows (the slot, his flare, the skill's name over him), autocast or not
  if (!(h.id === 'rogue' && slot === 1)) juice(slot === ULT_SLOT ? 'ult' : 'cast', heroCenter(hi), slot === ULT_SLOT ? 3 : 1.5, { hero: hi, slot, label: ABILITIES[h.id][slot].name.toUpperCase() + '!', color: HERO_COLORS[h.id] });   // Backstab's name shows where he appears (#228)
  if (MELEE_SKILL[h.id] === slot) h.swing = h.swingLen = T.SWING_SEC;   // Bash, Backstab: the weapon swings (#97)
  if (slot === ULT_SLOT) return castUlt(h, st, mult, me);
  h.cd[slot] = cooldownOf(h, slot);
  if (n.cond !== 'silent') noiseAdd(T.NOISE_ABILITY);   // Silent Halls: skills make no Noise
  const snd = SKILL_SOUND[h.id]?.[slot];
  if (snd) sfx.skill(snd); else sfx.duck('skill');   // #192: the ones heard in their blows dip the music too
  const A = ABILITIES[h.id][slot];
  if (h.id === 'knight' && slot === 2) {   // Taunt (B1, #492: the tree's unlock)
    n.taunt = A.dur!; n.rallyBy = []; vfx('taunt', me, undefined, 0.7); toast(`${heroLabel(h.id)}: TAUNT`, '#6aa8ff');
    if (setOn('knight', 'ironwake', 3)) healHero(h, maxHp(h) * T.SET_IRONWAKE_HEAL);   // Ironwake, three pieces
    n.enemies.filter(e => e.hp > 0).forEach(e => mark(e, 'taunted', A.dur!));
    return;
  }
  if (h.id === 'knight' && slot === 1) {   // Bash (B1, #492: skill 1)
    const first = bashTarget();
    const targets = first ? [first, ...(rule('knight', 'cleave') ? n.enemies.filter(x => x !== first && x.hp > 0).slice(0, 1) : [])] : [];   // Cleaving Bash
    if (first && ascOn('knight')) for (const x of n.enemies) if (x.hp > 0 && !targets.includes(x) && laneOf(x) === laneOf(first)) targets.push(x);   // Halo-Breaker (E1): every enemy in the row
    if (first && cardOn('shieldThrow')) { const last = lastEnemy(); if (last && !targets.includes(last)) targets.push(last); }   // run picks: Shield Throw (#503): the last one in line, the whole Bash
    for (const e of targets) {
      if (e.shield) { e.shield = false; const c = enemyCenter(e); floatText(c.x, enemyNumY(e) - 10, 'SHIELD BROKEN!', '#8fd8ff'); sfx.shieldBreak(); }
      if (e.marks?.stagger! > 0 && legendOn('lantern') && h.cd[2] > 0) { h.cd[2] = 0; floatText(me.x, heroNumY - 8, 'TAUNT READY', '#f2b84b'); }   // Last Lantern
      const sx = rule('mage', 'shatterpoint') ? T.RULE_SHATTER : T.MARK_CHILL_BASH;   // Shatterpoint (the mage's tree)
      const shatter = cashIn(e, 'chill', `SHATTER x${sx}`) ? sx : 1;
      hitEnemy(e, st.atk * A.power! * mult * shatter * (1 + heroFx(h, 'bashDmg')), st.crit, 'bash');   // Crushing
      if (e.hp > 0) mark(e, 'stagger');
      const slam = (e.wind ?? 0) > 0 && moveOf(e) === 'slam';
      if (slam && e.braced) toast(`${e.name} is braced: Bash can't stop it.`, '#ff8a80');
      else if ((e.wind ?? 0) > 0 && !slam) { /* only SMASH can be interrupted */ }
      else { e.stunned = T.BASH_STUN_SEC * (rule('knight', 'concussion') ? T.RULE_CONCUSSION : 1); if (slam) { e.wind = 0; e.braced = true; toast(`${heroLabel(h.id)} interrupts SMASH! The boss braces for the next one.`, '#8fb3ff'); sfx.interrupt(e.uid); } }
    }
    return;
  }
  if (h.id === 'rogue' && slot === 1) {   // Backstab (#228): out of the line, behind the most hurt enemy, two stabs
    boysSay('backstab');   // the boys' chat (#109): text only
    BATTLE_STATS.bsCasts++;
    const e = bsTarget();
    if (!e) return;
    juice('cast', heroCenter(hi), 0.6, { hero: hi, slot: 1, label: '' });   // the press and his flare; the name shows where he appears
    if (cardOn('markedForDeath')) { const tough = toughest(); if (tough) mark(tough, 'marked', T.RP_MARKED_SEC); }   // run picks: Marked for Death (RP10)
    h.strike = { t: 0, uid: e.uid, tell: e.uid, slot: e.slot, stab: -1, seg: 0, appear: T.BS_APPEAR, from: hi, kills: 0, widow: legendOn('widow') && e.marks?.chill! > 0, twice: ascOn('rogue'), raw: st.atk * A.power! * mult, m: 1, cd: h.cd[1] };
    sfx.skill('bs_vanish');
    return;
  }
  if (h.id === 'rogue' && slot === 2) {
    n.smoke = A.dur!; vfx('smoke', enemyCenter(frontEnemy() ?? n.enemies[0]), undefined, A.dur!); toast(`${heroLabel(h.id)}: SMOKE BOMB`, '#a999bd');
    if (setOn('rogue', 'nightglass', 3)) aliveHeroes().forEach(x => { x.nextCrit = true; });   // Nightglass: everyone's next hit crits
    return;
  }
  if (h.id === 'mage' && slot === 1) {
    const hit = n.enemies.filter(e => e.hp > 0);
    hit.forEach(e => {
      const m = cashIn(e, 'stagger', `STAGGER x${T.MARK_STAGGER_FIRE}`) ? T.MARK_STAGGER_FIRE : 1;
      const dealt = firedHit[e.uid] = hitEnemy(e, st.atk * A.power! * mult * m * (1 + heroFx(h, 'fireDmg')) * (rule('mage', 'inferno') ? 1 + T.RULE_INFERNO_DMG : 1), st.crit, 'fire', me);
      if (rule('mage', 'wildfire') && e.hp > 0) { const sec = T.RULE_WILDFIRE_SEC * (1 + heroFx(h, 'elemDur')); e.burn = sec; e.burnDps = dealt * T.RULE_WILDFIRE / sec; }   // Wildfire
      if (ascOn('mage') && e.hp > 0) { const left = e.burn! > 0 && rule('mage', 'wildfire') ? e.burnDps! * e.burn! : 0; e.burn = Math.max(e.burn ?? 0, T.ASC_BURN_SEC); e.burnDps = (left + dealt * T.ASC_BURN) / e.burn; }   // Corona (E1): burning, with Wildfire's share in it
      if (cardOn('toll') && e.hp > 0) e.stunned = Math.max(e.stunned, T.RP_TOLL_SEC);   // run picks: Toll (the Bellringer's relic)
      if (cardOn('kindling') && e.hp > 0) e.kindle = T.RP_KINDLING_SEC;   // run picks: Kindling (RP7)
    });
    if (cardOn('chainFire')) for (const e of hit) for (const nb of besideOf(e)) if (nb.hp > 0 && (firedHit[e.uid] ?? 0) > 0) hitEnemy(nb, firedHit[e.uid] * T.RP_CHAIN_FIRE, 0, 'fire', enemyCenter(e), false);   // run picks: Chain Fire (RP10): each hit splashes on the enemies beside it (no chain)
    for (const k of Object.keys(firedHit)) delete firedHit[Number(k)];
    if (setOn('mage', 'embervow', 3) && hit.filter(e => e.hp <= 0).length >= T.SET_EMBERVOW_KILLS) { h.cd[1] = 0; floatText(me.x, heroNumY - 8, 'FIRE READY', '#f2b84b'); }   // Embervow
    return;
  }
  if (h.id === 'mage' && slot === 2) {
    const e = frostTarget();
    if (e) {
      hitEnemy(e, st.atk * A.power! * mult, st.crit, 'frost', me); if (e.hp > 0) mark(e, 'chill', chillSec());
      const second = legendOn('frostbinder') ? n.enemies.find(x => x !== e && x.hp > 0 && !(x.marks?.chill! > 0)) : undefined;   // Frostbinder
      if (second) { mark(second, 'chill', chillSec()); vfx('frost', enemyCenter(second), me, T.VFX_SEC.frost); }
    }
    return;
  }
  if (h.id === 'healer' && slot === 1) {
    aliveHeroes().forEach(x => { healHero(x, (st.atk * A.power! + A.flat!) * healPow(h) * (rule('healer', 'greaterMend') ? 1 + T.RULE_GREATER_MEND : 1)); });
    if (rule('healer', 'sanctuary')) n.sanctuary = T.RULE_SANCTUARY_SEC;   // Sanctuary
    if (cardOn('quickening')) aliveHeroes().forEach(x => { for (const k of [1, 2]) if (!(x === h && k === slot)) x.cd[k] = Math.max(0, (x.cd[k] ?? 0) - T.RP_QUICKEN_SEC); });   // run picks: Quickening (RP7; never Mend's own)
    if (ascOn('healer')) { n.ward = Math.max(n.ward, T.ASC_CHOIR_WARD_SEC); vfx('ward', heroCenter(1), undefined, 0.8); }   // The Choir (E1)
    if (legendOn('ashchoir')) clearDebuffs();   // Ash Choir
    return;
  }
  if (h.id === 'healer' && slot === 2) { n.ward = A.dur! + (rule('healer', 'aegis') ? T.RULE_AEGIS_SEC : 0); vfx('ward', heroCenter(1), undefined, 0.8); toast(`${heroLabel(h.id)}: WARD`, '#6fcf7f'); return; }
}

/** The ultimates (#52, 1.2): the third slot, cast when its charge is full; the charge empties. */
function castUlt(h: Hero, st: ReturnType<typeof heroStats>, mult: number, me: { x: number; y: number }) {
  const n = N();
  attacker = h;
  h.ult = 0;
  if (h.id === 'knight') {
    n.lastStand = T.LAST_STAND_SEC; vfx('laststand', me, undefined, 0.9); sfx.skill('laststand');
    toast(`${heroLabel(h.id)}: LAST STAND! Nobody falls for ${T.LAST_STAND_SEC} s.`, '#f2b84b');
    return;
  }
  if (h.id === 'rogue') {
    n.heist = T.HEIST_SEC; sfx.skill('heist');
    toast(`${HERO_NAME[h.id]}: HEIST! Every kill drops an item for ${T.HEIST_SEC} s.`, '#f2b84b');   // name alone: with the class the line runs past the feed's two rows
    return;
  }
  if (h.id === 'mage') {
    loudOnce = true; critHeard = false; hitAs = 'none'; sfx.skill('cataclysm');
    toast(`${heroLabel(h.id)}: CATACLYSM!`, '#f2b84b');
    n.enemies.filter(e => e.hp > 0).forEach(e => {
      const marked = (e.marks?.stagger ?? 0) > 0 || (e.marks?.chill ?? 0) > 0;
      hitEnemy(e, st.atk * T.CATACLYSM_POWER * mult * (marked ? T.CATACLYSM_MARK_MULT : 1), st.crit, 'fire', me);
    });
    loudOnce = false; hitAs = null;
    return;
  }
  if (h.id === 'healer') {
    sfx.skill('miracle'); toast(`${heroLabel(h.id)}: MIRACLE!`, '#f2b84b');
    if (S.g.heroes.some(x => x.downed)) partySay('REVIVE');
    S.g.heroes.forEach(x => { if (x.downed) reviveHero(x, 1); x.hp = maxHp(x); vfx('heal', heroCenter(S.g.heroes.indexOf(x)), undefined, T.VFX_SEC.heal); juice('heal', heroCenter(S.g.heroes.indexOf(x)), 0, { hero: S.g.heroes.indexOf(x) }); });
    if (legendOn('vigil')) { n.ward = Math.max(n.ward, T.LEGEND_VIGIL_WARD_SEC); vfx('ward', heroCenter(1), undefined, 0.8); }   // Vigil Censer
  }
}

/** Who is acting right now (for crit damage from his tree). */
let attacker: Hero | null = null;
/** The priest's healing power: Dawnward, Grace and Mercy. */
const healPow = (h: Hero) => dawnward() * (1 + heroFx(h, 'healOut')) * (h.hang ? T.HANG_OUT_MULT : 1);   // K2 (#377): hanging on heals 30% less
/** How long a Chill lasts: Lingering Chill doubles it, Elementalist adds 25%. */
const chillSec = () => T.MARK_SEC * (rule('mage', 'lingering') ? T.RULE_LINGER : 1) * (1 + heroFx(heroById('mage'), 'elemDur'));
/** Damage taken under Ward: Bastion makes it soak more. */
export const wardTaken = () => 1 - (1 - ABILITIES.healer[2].power!) * (1 + heroFx(heroById('healer'), 'wardSoak'));
/** Dawnward (two pieces): the priest heals more. */
const dawnward = () => (setOn('healer', 'dawnward', 2) ? 1 + T.SET_DAWNWARD_HEAL : 1);
/** Ash Choir: the party's debuffs go (curses from curios, the sugar crash). */
function clearDebuffs() {
  const n = N(), crashed = fuelCleanse(), had = n.partyBuffs.some(b => b.dmg < 0) || crashed;
  n.partyBuffs = n.partyBuffs.filter(b => b.dmg >= 0);
  if (had) toast('Ash Choir: the party is cleansed.', '#6fcf7f');
}
/** Puts a mark on an enemy (docs/design/dungeon.md). Shows its name once over the enemy. */
function mark(e: Enemy, id: MarkId, sec = T.MARK_SEC) {
  e.marks ??= {};
  const fresh = !(e.marks[id]! > 0);
  e.marks[id] = Math.max(e.marks[id] ?? 0, sec);
  if (fresh) { const c = enemyCenter(e); floatText(c.x, enemyNumY(e) - 6, MARKS[id].tag, MARKS[id].color); }
}
/** Spends a mark if the enemy has it. Returns true when the combo fires. */
function cashIn(e: Enemy, id: MarkId, label: string): boolean {
  if (!(e.marks?.[id]! > 0)) return false;
  delete e.marks![id];
  const c = enemyCenter(e); floatText(c.x, enemyNumY(e) - 10, label + '!', MARKS[id].color);
  boysSay('combo');
  sfx.combo();
  return true;
}
const mostHurt = () => aliveHeroes().sort((a, b) => a.hp / maxHp(a) - b.hp / maxHp(b))[0];

function heroDamageMult(h?: Hero): number {
  const n = N();
  return n.flow * (n.guilt > 0 ? 1 - T.GUILT_DMG : 1) * curioDmgMult() * blessPow('shrine', T.BLESS_SHRINE_DMG) * (h ? zoneDmg(h) : 1) * (1 + heroFx(h, 'dmg'))
    * (h?.id === 'mage' && n.sulk > 0 ? 1 - T.CURIO_SULK_DMG : 1);   // the mage read the guild bank log
}

function hitEnemy(e: Enemy, raw: number, crit: number, kind: VfxKind = 'slash', from?: { x: number; y: number }, skill = true): number {
  const n = N();
  vfx(kind, enemyCenter(e), from, T.VFX_SEC[kind] ?? 0.35);   // #193: each effect as long as it needs
  if (n.tired >= T.TIRED_SLUGGISH && chance(T.ECHO_DROWSY_MISS)) {   // Drowsy: your eyes close mid-swing
    const c = enemyCenter(e); floatText(c.x + rand(-6, 6), enemyNumY(e), 'zzz', '#a999bd'); sfx.whiff(false);
    return 0;
  }
  const isCrit = chance((crit + partyCrit()) / 100) || e.marks?.marked! > 0;   // run picks' Marked for Death: every hit crits
  let dmg = Math.max(1, Math.round(raw * rand(0.9, 1.1) - e.armor * 0.5));
  if (n.smoke > 0 && cardOn('confession')) dmg = Math.round(dmg * (1 + T.RP_CONFESSION));   // run picks: Confession (the Inquisitor's relic)
  if (e.sunder) dmg = Math.round(dmg * (1 + e.sunder));   // run picks: Sunder (RP7)
  if (e.kindle! > 0) dmg = Math.round(dmg * (1 + T.RP_KINDLING_PCT));   // run picks: Kindling (RP7)
  if (isCrit) { dmg = Math.round(dmg * (2 + heroFx(attacker ?? undefined, 'critDmg'))); if ((!loudOnce || !critHeard) && n.cond !== 'silent') noiseAdd(T.NOISE_CRIT); critHeard = true; }   // Deadly (tree): crits hit harder
  if (e.shield) dmg = Math.max(1, Math.round(dmg * T.SHIELD_TAKEN));
  if (e.per) {   // a swarm: one body per single hit; Fire hits every body
    const left = bodies(e), cur = e.hp - (left - 1) * e.per;
    dmg = Math.round(kind === 'fire' ? Math.min(dmg, e.per) * (left - 1) + Math.min(dmg, cur) : Math.min(dmg, cur));
    dmg = Math.max(1, dmg);
  }
  const full = e.hp >= e.maxHp;
  e.hp -= dmg; e.flash = 0.15;
  if (attacker) { const dealt = Math.min(dmg, Math.max(0, e.hp + dmg)); BATTLE_STATS.dmg[attacker.id] += dealt; BATTLE_STATS.split[statSrc.endsWith(':auto') || !statSrc ? 'basic' : castMan ? 'manual' : 'autocast'] += dealt; const k = statSrc || `${attacker.id}:${skill ? 'skill' : 'auto'}`; BATTLE_STATS.top[k] = Math.max(BATTLE_STATS.top[k] ?? 0, dmg); }
  juice(isCrit ? 'crit' : 'hit', enemyCenter(e), isCrit ? 2 : skill ? 1.6 : 1, { fx: hitAs === 'backstab' ? 'backstab' : kind });   // #192: it lands: flash, knock, sparks
  if (isCrit && e.hp <= 0 && !e.per) boysSay(attacker?.id === 'mage' && e.boss ? 'mageBoss' : full ? 'oneShot' : 'combo');   // the boys' chat (#109): a crit kill
  if (e.boss && !e.enraged && e.hp > 0 && e.hp < e.maxHp * T.ECHO_ENRAGE_HP) {   // enrage: the fight of the night, don't look away
    e.enraged = true; sfx.enrage(ENRAGE_OF[e.defId] ?? 0);
    toast(`${e.name} is ENRAGED!`, '#ff5a3a');
  }
  floatText(enemyCenter(e).x, enemyNumY(e), isCrit ? `-${fmtNum(dmg)}!` : `-${fmtNum(dmg)}`, isCrit ? '#f2b84b' : '#ff8a80');
  sfx.strike(hitAs ?? (kind === 'slash' && attacker?.id === 'rogue' ? 'stab' : kind), isCrit);   // each weapon its own blow (#155)
  if (skill && e.marks?.judged! > 0) { const low = mostHurt(); if (low && low.hp < maxHp(low)) healHero(low, dmg * T.MARK_JUDGED_HEAL); }
  return dmg;
}

function healHero(h: Hero, amount: number): number {
  if (h.downed) return 0;
  vfx('heal', heroCenter(S.g.heroes.indexOf(h)), undefined, T.VFX_SEC.heal);
  juice('heal', heroCenter(S.g.heroes.indexOf(h)), 0, { hero: S.g.heroes.indexOf(h) });   // #193: the healed one flashes
  const mx = maxHp(h);
  const before = h.hp;
  amount *= blessPow('potion', T.BLESS_POTION_HEAL) * (1 + heroFx(h, 'healIn'));   // the Potions run blessing; Hardened (tree)
  if (N().floorMap === 'cursed') amount *= T.CURSED_HEAL;
  h.hp = Math.min(mx, h.hp + Math.round(amount));
  BAND.healed += h.hp - before;
  const i = S.g.heroes.indexOf(h);
  if (h.hp > before) floatText(heroCenter(i).x, heroNumY, `+${fmtNum(h.hp - before)}`, '#6fcf7f');
  return Math.max(0, Math.round(amount) - (h.hp - before));   // past full (run picks' Overflow)
}

/** The living enemies, front to back by where they stand: the front row, the back row, the place behind them (#545). The list itself is in
 *  the order the pack was rolled: a caster rolled first leads it from the back. */
const frontToBack = (): Enemy[] => N().enemies.filter(e => e.hp > 0).sort((p, q) => p.slot - q.slot);
function frontEnemy(): Enemy | undefined { return frontToBack()[0]; }
// ---- run picks' helpers (docs/design/run-picks.md)
const firedHit: Record<number, number> = {};
/** A hero standing. */
const heroUp = (id: HeroId) => { const x = heroById(id); return !!x && !x.downed; };
/** Rally Cry (RP10): Taunt ended (systems/meters.ts); every enemy that hit Dutch during it is Staggered. */
export function tauntEnds() {
  const n = N(), by = n.rallyBy ?? []; n.rallyBy = [];
  if (!by.length || !cardOn('rallyCry')) return;
  for (const e of n.enemies) if (e.hp > 0 && by.includes(e.uid)) mark(e, 'stagger');
}
/** Marked for Death (RP10): the toughest enemy in the pack: a boss, then an elite, then the most health. */
function toughest(): Enemy | undefined { const a = N().enemies.filter(e => e.hp > 0); return a.find(e => e.boss) ?? a.find(e => e.elite) ?? [...a].sort((p, q) => q.hp - p.hp)[0]; }
/** The last enemy in line (the one furthest back, standing in its place): Shield Throw's second target (#503). */
function lastEnemy(): Enemy | undefined { const a = N().enemies.filter(e => e.hp > 0 && !((e.enter ?? 0) > 0)); return a.sort((p, q) => (ENEMY_SLOTS[q.slot] ?? ENEMY_SLOTS[0]).x - (ENEMY_SLOTS[p.slot] ?? ENEMY_SLOTS[0]).x)[0]; }
/** The row an enemy stands in (front, back, or the lieutenant's own place). */
const laneOf = (e: Enemy) => (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).lane;
/** The enemies beside one (the slots next to it, alive). */
function besideOf(e: Enemy): Enemy[] { const x = (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).x, a = N().enemies.filter(o => o !== e && o.hp > 0).sort((p, q) => Math.abs((ENEMY_SLOTS[p.slot] ?? ENEMY_SLOTS[0]).x - x) - Math.abs((ENEMY_SLOTS[q.slot] ?? ENEMY_SLOTS[0]).x - x)); const near = a[0]; return near ? a.filter(o => Math.abs((ENEMY_SLOTS[o.slot] ?? ENEMY_SLOTS[0]).x - x) === Math.abs((ENEMY_SLOTS[near.slot] ?? ENEMY_SLOTS[0]).x - x)) : []; }
/** A kill's card effects: Tally (and the loud and relic ones, RP3, RP4, RP10's Pyre). */
function picksOnKill(e: Enemy) {
  const n = N();
  if (cardOn('pyre')) for (const nb of besideOf(e)) { nb.burn = Math.max(nb.burn ?? 0, T.RP_PYRE_SEC); nb.burnDps = Math.max(nb.burnDps ?? 0, nb.maxHp * T.RP_PYRE_PCT * (nb.boss ? T.RP_PYRE_BOSS : 1) / T.RP_PYRE_SEC); }   // run picks: Pyre (RP10; a boss RP_PYRE_BOSS of it, RP13)
  n.fightKills = (n.fightKills ?? 0) + 1;
  if (n.fightKills === 1 && cardOn('gaolBell')) { const x = (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).x; rollBattleDrops(n.floor, { count: 1, at: [x] }); }   // run picks: Gaol Bell (the Gaoler's relic)
  if (cardOn('bloodFrenzy')) { (n.frenzy ??= []).push(T.RP_FRENZY_SEC); if (n.frenzy.length > T.RP_FRENZY_MAX) n.frenzy.shift(); }
  if (cardOn('tally') && rpKills() % T.RP_TALLY_EVERY === 0) { const x = (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).x; rollBattleDrops(n.floor, { count: 1, minRare: true, at: [x] }); }
}
/** Bash goes for a winding-up boss, then a shield, then the front enemy. */
export function bashTarget(): Enemy | undefined { const a = frontToBack(); return a.find(e => (e.wind ?? 0) > 0) ?? a.find(e => e.shield) ?? a[0]; }
/** Frost goes for a healer first (focus the healer), then the front enemy. */
export function frostTarget(): Enemy | undefined { const a = frontToBack(); return a.find(e => roleOf(e) === 'healer') ?? a[0]; }
function weakestEnemy(): Enemy | undefined { return [...N().enemies].filter(e => e.hp > 0).sort((a, b) => a.hp - b.hp)[0]; }
/** Backstab's target (#228): the most wounded Staggered enemy, else the most wounded (HP share), anywhere in the pack;
 *  a tie goes to the one furthest back. One still stepping in only if there's no other. (A player's mark would come
 *  first: the build has none.) */
function bsTarget(not?: number): Enemy | undefined {
  let a = N().enemies.filter(e => e.hp > 0 && e.uid !== not);
  if (a.some(e => !((e.enter ?? 0) > 0))) a = a.filter(e => !((e.enter ?? 0) > 0));
  if (a.some(e => e.marks?.stagger! > 0)) a = a.filter(e => e.marks?.stagger! > 0);
  const x = (e: Enemy) => (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).x;
  return a.sort((p, q) => p.hp / p.maxHp - q.hp / q.maxHp || x(q) - x(p))[0];
}
/** Backstab under way (#228): the timeline in Strike's comment. Kills give back half the cooldown, once a cast. */
function updateStrike(h: Hero, dt: number) {
  const s = h.strike!, n = N(), hi = S.g.heroes.indexOf(h);
  s.t += dt;
  const alive = (uid: number) => n.enemies.find(e => e.uid === uid && e.hp > 0);
  if (s.leave == null && !n.enemies.some(e => e.hp > 0) && s.stab !== 1) s.leave = s.t;   // nothing left to stab: back now
  if (s.leave != null) { if (s.t >= s.leave + T.BS_BACK) h.strike = undefined; return; }
  if (s.stab < 0) {   // on the way
    if (s.t < s.appear) return;
    let e = alive(s.uid);
    if (!e) { e = bsTarget(s.seg ? s.first : undefined); if (e) s.retarget = true; }   // it died before he got there
    if (!e) { if (s.seg === 0) h.cd[1] = 0; s.leave = s.t; return; }   // no enemy left: back, the whole cooldown given back
    s.uid = e.uid; s.slot = e.slot; s.stab = 0;
    s.m = cashIn(e, 'stagger', `BACKSTAB x${T.MARK_STAGGER_BACKSTAB}`) ? T.MARK_STAGGER_BACKSTAB : 1;
    const c = enemyCenter(e);
    juice('cast', { x: c.x + 17, y: c.y - 6 }, 1.5, { hero: hi, label: 'BACKSTAB!', color: HERO_COLORS.rogue, noIcon: true });   // the name over where he appears
    sfx.skill('bs_appear');
    return;
  }
  const e = alive(s.uid);
  const stab = (k: 1 | 2) => {
    if (!e) return;
    attacker = h; statSrc = 'rogue:Backstab'; hitAs = k === 1 ? 'bs_stab1' : 'bs_stab2';
    const cut = hitEnemy(e, s.raw * s.m, 1000, k === 1 ? 'stab1' : 'stab2', undefined);   // always a crit
    void cut;
    hitAs = null;
    if (k === 1 && s.m > 1 && cardOn('cellKey')) { const x = (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).x; rollBattleDrops(N().floor, { count: 1, at: [x] }); }   // run picks: Cell Key (the Gaoler's relic): a Staggered one breaks open
    juice('stab', enemyCenter(e), k === 1 ? 2 : 2.4);
    if (e.hp <= 0) killed();
  };
  const killed = () => {
    BATTLE_STATS.bsKills++;
    if (cardOn('deepCut')) h.cd[1] = 0;   // run picks: Deep Cut (RP10): a kill gives back the whole cooldown
    else if (!s.kills) h.cd[1] = Math.max(0, h.cd[1] - s.cd * T.BS_KILL_REFUND);   // half the cooldown back, once a cast
    s.kills++;
  };
  if (s.stab === 0 && s.t >= s.appear + T.BS_STAB1) { stab(1); s.stab = 1; }
  if (s.stab === 1 && s.t >= s.appear + T.BS_STAB2) {
    stab(2); s.stab = 2;
    const line = rule('rogue', 'ambush') ? T.RULE_AMBUSH_EXEC : T.BS_EXEC;
    if (e && e.hp > 0 && !e.boss && !e.elite && !e.per && e.defId !== TROLL.id && e.hp < e.maxHp * line) {   // the execute
      e.hp = 0; s.exec = s.t;
      const c = enemyCenter(e);
      vfx('exec', c, undefined, T.VFX_SEC.exec); juice('exec', c, 3);
      floatText(c.x, enemyNumY(e) - 8, 'EXECUTED', '#d23c5a'); sfx.skill('bs_execute');
      BATTLE_STATS.bsExecs++; killed();
    }
    if (s.widow && s.seg === 0) {   // Widow's Kiss: on to a second enemy
      const next = bsTarget(s.uid);
      if (next) { s.first = s.uid; s.trail = s.slot; s.seg = 1; s.uid = next.uid; s.stab = -1; s.appear = s.t + T.BS_STEP; return; }
    }
    if (s.twice) {   // Last Feather (E1): the whole strike again, on the most wounded (the same one if it still stands)
      s.twice = false; const again = bsTarget();
      if (again) { s.first = undefined; s.trail = s.slot; s.seg = 1; s.uid = again.uid; s.stab = -1; s.appear = s.t + T.BS_STEP; return; }
    }
    s.leave = s.appear + T.BS_LEAVE;
  }
}

/** A hero's auto attack (not a skill: it doesn't cash in Judged). */
function heroAct(h: Hero, skill = false) {
  const n = N();
  h.lunge = 0.3;
  if (h.id === 'knight' || h.id === 'rogue') h.swing = h.swingLen = Math.min(T.SWING_SEC, h.rate ? (100 / h.rate) * T.SWING_FIT : T.SWING_SEC);   // Slash, Stab: melee swings the weapon (#97); faster than a swing lasts (a Goblin Fuel rush), the swing fits the gap (F2)
  const me = heroCenter(S.g.heroes.indexOf(h));
  if (!loudOnce) noiseAdd(T.NOISE_ACTION);
  const st = heroStats(h);
  st.crit += zoneCrit(h) + (h.nextCrit ? 1000 : 0);
  h.nextCrit = false;
  attacker = h; statSrc = `${h.id}:auto`;
  const mult = heroDamageMult(h);
  // Auto attack (slot 0).
  if (h.id === 'healer') {
    const hurt = aliveHeroes().filter(x => x.hp < maxHp(x) * T.HEALER_AUTO_HEAL_BELOW).sort((a, b) => a.hp / maxHp(a) - b.hp / maxHp(b))[0];
    if (hurt) { sfx.healOne(); healHero(hurt, (st.atk * 1.6 + 8) * healPow(h)); return; }
  }
  const target = h.id === 'mage' ? weakestEnemy() : frontEnemy();
  if (!target) return;
  const cold = h.id === 'mage' && cardOn('coldBolt') && target.hp < target.maxHp * T.RP_COLDBOLT_BELOW ? T.RP_COLDBOLT_MULT : 1;   // run picks: Cold Bolt (RP10)
  const second = h.id === 'knight' && cardOn('measuredBlows') ? N().enemies.filter(e => e.hp > 0 && e !== target && !((e.enter ?? 0) > 0))[0] : undefined;   // run picks: Measured Blows (RP10)
  hitEnemy(target, st.atk * mult * cold, st.crit, h.id === 'mage' ? 'bolt' : h.id === 'healer' ? 'smite' : 'slash', me, skill);
  if (second) hitEnemy(second, st.atk * mult * T.RP_MEASURED_SHARE, st.crit, 'slash', me, skill);
  if (h.id === 'mage' && target.hp <= 0 && legendOn('stormcoil')) {   // Stormcoil: a killing Bolt jumps on
    const next = weakestEnemy();
    if (next) hitEnemy(next, st.atk * mult, st.crit, 'bolt', enemyCenter(target), skill);
  }
  if (h.id === 'healer' && target.hp > 0) mark(target, 'judged');
  autoCards(h, target);
}
/** Run picks' auto attack card that marks (RP7): Sunder (each Stab's share). Measured Blows and Cold Bolt (RP10) sit in heroAct. */
function autoCards(h: Hero, target: Enemy) {
  if (h.id === 'rogue' && cardOn('sunder') && target.hp > 0) target.sunder = Math.min(T.RP_SUNDER_MAX, (target.sunder ?? 0) + T.RP_SUNDER_PER);
}

function enemyAct(e: Enemy) {
  const n = N();
  if (e.stunned > 0) return;   // stunned (seconds, ticked in updateBattle)
  if (moveOf(e) && bossMove(e)) return;   // a boss's big move, or a Ghoul's Hook, a Brute's Shove
  const role = roleOf(e);
  if (role === 'healer') {   // the Shaman heals the most hurt friend
    const hurt = n.enemies.filter(x => x.hp > 0 && x.hp < x.maxHp * T.AUDITOR_HEAL_BELOW).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
    if (hurt) {
      const amt = Math.min(hurt.maxHp - hurt.hp, Math.round(e.maxHp * T.AUDITOR_HEAL));
      hurt.hp += amt; e.lunge = 0.3;
      const c = enemyCenter(hurt); vfx('heal', c, undefined, 0.7); floatText(c.x, enemyNumY(hurt), `+${fmtNum(amt)}`, '#9fe08a'); sfx.darkMend();
      return;
    }
  }
  e.lunge = 0.3;
  const hits = role === 'swarm' ? bodies(e) : 1;   // every imp bites
  for (let k = 0; k < hits; k++) attackHero(e, e.atk);
}

/** K2 (#377): an encounter starts: every hero's Hanging on charge back, nobody hanging on (the last fight's survivor recovers as any hurt hero). */
export function hangReset() { for (const h of S.g.heroes) { h.hang = null; h.hangUsed = false; h.hangLow = h.downed || h.hp < maxHp(h) * T.HANG_EXIT_FRAC; } N().turned = undefined; }   // R2: under HANG_EXIT_FRAC at the start, no fresh charge; K4: the fight hasn't turned
/** K4 (#531, knight-cliff §R4): the fight turns (the first Hanging on or fall in a normal fight, never a boss fight): FLEE lights gold till it ends. */
function fightTurns() { const n = N(); if (n.turned == null && !n.enemies.some(e => e.boss)) n.turned = n.threat; }
/** The Abbot's blows (the troll curio's mini-boss) count with the heavy moves (knight-cliff §1): no spread, no Hanging on (#377). */
const heavyHit = (e: Enemy) => e.defId === 'troll';
/** One enemy hit on a hero. Taunt overrides everything (everything hits the Knight); melee hits the front position (70%)
 *  or the next; casters hit positions 3 and 4; fliers hit anyone (#52, 1.6: positions are the marching order). */
function attackHero(e: Enemy, atk: number) {
  const n = N();
  ctx.lastBy = e.defId; ctx.lastMove = e.boss ? 'attack' : 'hit';   // the log's wipe cause (#275)
  const alive = aliveHeroes().filter(h => !h.strike);   // Backstab: out of the line, out of reach (#228)
  if (!alive.length) return;
  let target: Hero;
  const role = roleOf(e), knight = heroById('knight');
  const spread = (n.spread ?? 0) > 0 && !heavyHit(e);   // K1 (#377): after a fall the melee hits spread (never the Abbot's)
  const melee = (xs: Hero[]) => spread ? pick(T.SPREAD_FIRST_TWO ? xs.slice(0, 2) : xs) : xs[chance(0.7) || xs.length < 2 ? 0 : 1];
  if (n.taunt > 0 && knight && !knight.downed) target = knight;
  else if (n.smoke > 0 && rule('rogue', 'vanish') && alive.some(h => h.id !== 'rogue') && role !== 'healer' && e.defId !== 'bat') { const vis = alive.filter(h => h.id !== 'rogue'); target = melee(vis); }   // Vanish
  else if (role === 'healer') { const back = alive.filter(h => S.g.heroes.indexOf(h) >= 2); target = pick(back.length ? back : alive); }
  else if (e.defId === 'bat') target = pick(alive);
  else target = melee(alive);
  if (n.smoke > 0 && rule('rogue', 'vanish') && target.id === 'rogue') { const vis = alive.filter(h => h.id !== 'rogue'); if (vis.length) target = pick(vis); }
  if (heroFx(target, 'dodge') > 0 && chance(heroFx(target, 'dodge'))) { floatText(heroCenter(S.g.heroes.indexOf(target)).x + rand(-6, 6), heroNumY, 'dodge', '#a999bd'); sfx.whiff(); return; }   // Shadow
  if (n.smoke > 0 && chance(T.SMOKE_MISS)) { floatText(heroCenter(S.g.heroes.indexOf(target)).x + rand(-6, 6), heroNumY, 'miss', '#a999bd'); sfx.whiff(); return; }   // Smoke Bomb
  const st = heroStats(target);
  let raw = atk;
  if (n.cond === 'dark') raw *= 1 + T.COND_DARK_ATK;   // Pitch Dark
  const over = e.aliveSec - T.FURY_AFTER_SEC;
  if (over > 0) raw *= 1 + T.FURY_PER_SEC * over;
  if (n.ward > 0) raw *= wardTaken();
  raw *= zoneTaken(target);   // front and back (#318): Hold the line, Rearguard, Point blank's cost
  if (target === knight && n.taunt > 0) raw *= 1 - T.TAUNT_DR;   // #377: Taunt shields him while it's up (normal hits; a taunted SMASH or EXECUTE has its own share)
  const armor = st.armor * (n.sanctuary! > 0 ? 1 + T.RULE_SANCTUARY_ARMOR : 1) * (target.id === 'knight' && n.taunt > 0 && rule('knight', 'holdTheLine') ? 1 + T.RULE_HOLD_ARMOR : 1);
  const dmg = Math.max(1, Math.round(raw * rand(0.9, 1.1) - armor * 0.5));
  const i = S.g.heroes.indexOf(target);
  if (target.hang && !heavyHit(e)) {   // K2 (#377): hanging on, a normal hit breaks a pip (or, with none left, downs him); no HP, no number
    vfx('claw', heroCenter(i), undefined, 0.35); juice('hurt', heroCenter(i), 1, { hero: i });
    sfx.hurt(role === 'healer' ? 'hex' : e.defId === 'bat' || role === 'swarm' ? 'bite' : 'hurt');
    if (target.hang.pips > 0) { target.hang.pips--; juice('pip', heroCenter(i), 1, { hero: i, pips: target.hang.pips }); sfx.hangPip(); }
    else hurtHero(target, target.hp, false);
    return;
  }
  vfx('claw', heroCenter(i), undefined, 0.35);
  juice('hurt', heroCenter(i), 1, { hero: i });   // #192: he takes it: a red flash, knocked back
  sfx.hurt(role === 'healer' ? 'hex' : e.defId === 'bat' || role === 'swarm' ? 'bite' : 'hurt');   // its own blow (#155)
  floatText(heroCenter(i).x + rand(-6, 6), heroNumY, `-${fmtNum(dmg)}`, '#ff8a80');
  martyr(target, dmg, maxHp);   // Martyr (the priest at the front, #318): his hit heals the others; he was up when it landed
  hurtHero(target, dmg, !heavyHit(e));
  if (target === knight && n.taunt > 0 && cardOn('rallyCry') && !(n.rallyBy ??= []).includes(e.uid)) n.rallyBy.push(e.uid);   // run picks: Rally Cry (RP7)
  reflect(e, dmg);
  if (target === knight && n.taunt > 0 && e.marks?.taunted! > 0 && legendOn('tithe')) {   // The Tithe
    const g = T.LEGEND_TITHE_GOLD * n.floor; gainGold(g); floatText(enemyCenter(e).x, enemyNumY(e) + 8, `+${g}g`, '#f2b84b');
  }
}
/** Damage on a hero. Last Stand keeps everyone at 1 HP or more. */
function hurtHero(h: Hero, dmg: number, normal = false) {
  if (h.shield) { const soak = Math.min(h.shield, dmg); h.shield -= soak; dmg -= soak; }   // run picks' Overflow
  BAND.taken += Math.max(0, Math.min(dmg, h.hp));
  h.hp -= dmg;
  if (h.hp <= 0 && N().lastStand > 0) { h.hp = 1; return; }
  if (h.hp <= 0 && cardOn('twoHands') && !N().saved && !h.hangUsed && heroUp('healer')) {   // run picks: Two Hands (RP10): once a fight he stays at 1, and Smite heals him at once; never a second save for a hero Hanging on saved (R2)
    N().saved = true; h.hangUsed = true; h.hp = 1; const pr = heroById('healer')!, i = S.g.heroes.indexOf(h);
    floatText(heroCenter(i).x, heroNumY - 8, 'SAVED', '#6fcf7f'); sfx.healOne();
    healHero(h, (heroStats(pr).atk * 1.6 + 8) * healPow(pr)); return;
  }
  if (h.hp <= 0 && normal && T.HANG_ON && !h.hangUsed && !h.hangLow && !h.hang) {   // K2 (#377): Hanging on, once a fight; whatever the overkill; one save a hero a fight (R2: Two Hands spends it too); none while his charge waits for 25%
    h.hangUsed = true; h.hp = T.HANG_HP; h.hang = { pips: T.HANG_HITS, at: N().threat }; N().spread = T.SPREAD_SEC; fightTurns();
    const i = S.g.heroes.indexOf(h); floatText(heroCenter(i).x, heroNumY - 8, 'HANGING ON', '#ff8a80'); juice('pip', heroCenter(i), 1, { hero: i, pips: T.HANG_HITS, enter: true }); sfx.hangOn();
    plog('hang', { hero: h.id, by: ctx.lastBy });
    return;
  }
  if (h.hp <= 0) { h.hang = null; N().spread = T.SPREAD_SEC; fightTurns(); ctx.down.push(h.id); plog('down', { hero: h.id, k: ctx.down.length, by: ctx.lastBy, move: ctx.lastMove }); h.hp = 0; h.downed = true; h.queued = null; toast(`${heroLabel(h.id)} is down!`, '#ff8a80'); heroFell(h); boysNoteDown(); }   // his own cry, his group dying on the bar (#235)
}

/** A boss's telegraphed move starts instead of a normal action. Returns true when it did. */
function bossMove(e: Enemy): boolean {
  const n = N();
  e.acts = (e.acts ?? 0) + 1;
  const move = moveOf(e);
  if (move === 'slam' && !bossFight(e.defId) && e.acts % T.BOSS_SLAM_EVERY === 0) {
    e.wind = e.windMax = T.BOSS_WINDUP_SEC;
    toast(`${e.name} winds up SMASH!`, '#ff8a80'); sfx.windup('smash', e.uid); tut('windup');
    return true;
  }
  if (move === 'loan' && e.acts % T.LOAN_EVERY === 0) {
    e.wind = e.windMax = T.LOAN_WINDUP_SEC;
    const friend = n.enemies.find(x => x !== e && x.hp > 0);
    toast(friend ? `${e.name} empowers the ${friend.name}!` : `${e.name} summons help.`, '#ff8a80'); sfx.windup('toll', e.uid);
    return true;
  }
  if (move === 'evict' && e.acts % T.EVICT_EVERY === 0) {   // EXECUTE names a position: whoever stands there takes it
    const v = mostHurt();
    if (!v) return false;
    e.evict = S.g.heroes.indexOf(v); e.wind = e.windMax = T.EVICT_WINDUP_SEC;
    toast(`${e.name}: EXECUTE on position ${e.evict + 1} (${HERO_NAME[v.id]})!`, '#ff8a80'); sfx.windup('execute', e.uid);   // name alone: no room for the class
    return true;
  }
  if ((move === 'hook' || move === 'shove') && S.g.heroes.length > 1 && (e.acts === T.LINE_BREAK_FIRST || (e.acts > T.LINE_BREAK_FIRST && (e.acts - T.LINE_BREAK_FIRST) % T.LINE_BREAK_EVERY === 0))) {
    e.wind = e.windMax = T.LINE_BREAK_WINDUP_SEC; sfx.windup(move, e.uid);
    return true;
  }
  return false;
}

/** Hook or Shove moved the hero now at `pos` (#375): the hit's read, no damage. Drawn only. */
function heavyMoved(pos: number) { const h = S.g.heroes[pos]; if (h && S.g.heroes.length > 1) juice('heavy', heroCenter(pos), 1, { hero: pos, hid: h.id, nodmg: true }); }
/** The wind-up is over: the move lands. */
function landMove(e: Enemy) {
  const move = moveOf(e);
  if (move === 'slam') return bossSlam(e);
  if (move === 'loan') return loanFriend(e);
  if (move === 'evict') return eviction(e);
  if (move === 'hook') { e.lunge = 0.3; sfx.land('hook', e.uid); hookLine(); heavyMoved(0); vfx('chain', { x: POS_X[0], y: 178 }, { x: enemyCenter(e).x - 8, y: 178 }, T.SWAP_SEC); return; }
  if (move === 'shove') { e.lunge = 0.3; sfx.land('shove', e.uid); shoveLine(); heavyMoved(1); return; }
}

/** The Warlock's summon takes the free slot next to him (move id 'loan'). */
function loanFriend(e: Enemy) {
  const n = N();
  const old = n.enemies.find(x => x !== e && x.hp > 0);
  if (old) {   // empowered: back to full and meaner
    old.hp = old.maxHp; old.atk *= T.LOAN_REFI; old.aliveSec = 0;
    const c = enemyCenter(old); floatText(c.x, enemyNumY(old) - 6, 'EMPOWERED', '#ff8a80'); vfx('heal', c, undefined, 0.7);
    e.lunge = 0.3; sfx.land('toll', e.uid);
    return;
  }
  const def = ENEMY_BY_ID[e.acts! % (2 * T.LOAN_EVERY) === 0 ? 'junk' : 'auditor'];
  const slot = freeSlot({ ...def, role: undefined });
  if (slot < 0) return;
  const add = makeEnemy(def, n.floor, n.floorMap === 'elite', slot, true);
  add.atb = 0; add.enter = T.STEP_IN_SEC;
  const i = n.enemies.findIndex(x => x.hp <= 0 && x.slot === slot);
  if (i >= 0) n.enemies[i] = add; else n.enemies.push(add);
  e.lunge = 0.3; sfx.land('toll', e.uid);
  toast(`The ${def.name} join${def.role === 'swarm' ? '' : 's'} the fight.`, '#ff8a80');
}

/** EXECUTE lands on one hero; the Black Knight's shield comes back (move id 'evict'). */
function eviction(e: Enemy) {
  const n = N();
  const knight = heroById('knight')!;
  let v = S.g.heroes[e.evict ?? 0];
  if (!v || v.downed || v.strike) v = aliveHeroes().filter(h => !h.strike).sort((a, b) => a.hp / maxHp(a) - b.hp / maxHp(b))[0];   // Backstab: out of reach (#228)
  e.evict = undefined; e.lunge = 0.3;
  sfx.land('execute', e.uid); if (v) sfx.heavy(); noiseAdd(T.NOISE_CRIT);
  if (v) {
    const taunted = n.taunt > 0 && !knight.downed;
    const h = taunted ? knight : v;
    const dmg = Math.max(1, Math.round(maxHp(h) * (taunted ? T.BOSS_SLAM_TAUNT_PCT : T.EVICT_PCT) * (n.ward > 0 ? T.BOSS_SLAM_WARD_MULT : 1)));
    const i = S.g.heroes.indexOf(h);
    juice('heavy', heroCenter(i), 1, { hero: i, hid: h.id, hp0: h.hp / maxHp(h), answered: taunted ? 'taunt' : n.ward > 0 ? 'ward' : undefined });   // #375: drawn only
    vfx('claw', heroCenter(i), undefined, 0.5);
    floatText(heroCenter(i).x, heroNumY - 4, `-${fmtNum(dmg)}!`, '#ff5a5a');
    reflect(e, dmg);
    ctx.lastBy = e.defId; ctx.lastMove = 'execute';
    toast(taunted ? `${heroLabel(knight.id)} takes the EXECUTE for ${HERO_NAME[v.id]}.` : `EXECUTE! ${heroLabel(h.id)} takes a brutal hit.`, '#ff8a80');
    hurtHero(h, dmg);
  }
  if (e.hp > 0) { e.shield = true; toast(`${e.name} raises his shield again.`, '#8fd8ff'); }
}

export function grantXp(amount: number) {
  // O6 (§7): Tuesday's first kill is a level up, so his shout rides on the Noise bar the first time (the `heard` step)
  if (!N().leveled && on('noise') && tutSetup('heard') && N().floor <= 1) { N().leveled = true; for (const h of S.g.heroes) if (!h.downed) h.xp = Math.max(h.xp, xpNeeded(h) - amount); }
  for (const h of S.g.heroes) {
    if (h.downed) continue;
    h.xp += amount;
    while (h.xp >= xpNeeded(h)) {
      h.xp -= xpNeeded(h); h.level++;
      h.hp = maxHp(h);
      toast(`${heroLabel(h.id)} reached level ${h.level}!`, '#f2b84b'); sfx.levelUp();
      noiseAdd(T.NOISE_LEVEL, 'level');
    }
  }
}

/** Ward up and the attacker is Taunted: part of the hit bounces back. */
function reflect(e: Enemy, dmg: number) {
  const n = N(), taunted = e.marks?.taunted! > 0;
  // Ward + Taunt bounce MARK_TAUNT_REFLECT; Thorns (Knight's tree) bounces from Taunted enemies without Ward;
  // Retribution (the priest's tree) from anyone hitting a warded hero. The biggest one counts.
  const pct = Math.max(n.ward > 0 && taunted ? T.MARK_TAUNT_REFLECT : 0, taunted && rule('knight', 'thorns') ? T.RULE_THORNS : 0, n.ward > 0 && rule('healer', 'retribution') ? T.RULE_RETRIBUTION : 0);
  if (!pct) return;
  const back = Math.max(1, Math.round(dmg * pct));
  e.hp -= back; e.flash = 0.15;
  const c = enemyCenter(e); floatText(c.x, enemyNumY(e) - 6, `-${fmtNum(back)} bounced`, MARKS.taunted.color);
}

/** The Gaoler's Smash starts on his clock (#255): the next one is SMASH_GAP_SEC after this one began, whether this one lands, is
 *  stopped by a Bash or is waited out under a stun. From CHAIN_FROM on the cast says its number (the chain). */
function startSmash(e: Enemy) {
  const f = bossFight(e.defId); if (!f) return;
  e.smashN = (e.smashN ?? 0) + 1; e.smashNext = (e.smashNext ?? 0) + f.smash.gapSec;
  e.wind = e.windMax = T.BOSS_WINDUP_SEC;
  toast(e.smashN >= f.smash.chainFrom ? `${e.name} winds up SMASH x${e.smashN}!` : `${e.name} winds up SMASH!`, '#ff8a80'); sfx.windup('smash', e.uid); tut('windup');
}

/** The boss's telegraphed big attack lands. */
function bossSlam(e: Enemy) {
  const n = N();
  e.braced = false;
  e.lunge = 0.3;
  sfx.land('smash', e.uid); sfx.heavy(); noiseAdd(T.NOISE_CRIT);
  const ward = n.ward > 0 ? T.BOSS_SLAM_WARD_MULT : 1;
  const knight = heroById('knight')!;
  const targets = n.taunt > 0 && !knight.downed ? [knight] : aliveHeroes().filter(h => !h.strike);   // Backstab: out of reach (#228)
  const fight = bossFight(e.defId);
  const taunted = targets.length === 1 && targets[0] === knight && n.taunt > 0;
  // the Gaoler: a share of a PREPARED hero's max HP, heavier with each Smash from the chain on; a hero with less gear loses more of himself (#255)
  const pct = fight ? fight.smash.pctOfRefHeroHp * chainMult(fight, e.smashN ?? 1) * (taunted ? T.BOSS_SLAM_TAUNT_PCT / T.BOSS_SLAM_PCT : 1) : taunted ? T.BOSS_SLAM_TAUNT_PCT : T.BOSS_SLAM_PCT;
  ctx.lastBy = e.defId; ctx.lastMove = 'smash';
  for (const h of targets) {
    const dmg = Math.max(1, Math.round((fight ? (T.GAOLER_REF_HERO_HP[h.id] ?? maxHp(h)) : maxHp(h)) * pct * ward));
    const i = S.g.heroes.indexOf(h);
    juice('heavy', heroCenter(i), 1, { hero: i, hid: h.id, hp0: h.hp / maxHp(h), wide: targets.length > 1, answered: taunted ? 'taunt' : ward < 1 ? 'ward' : undefined });   // #375: drawn only
    vfx('claw', heroCenter(i), undefined, 0.5);
    floatText(heroCenter(i).x, heroNumY - 4, `-${fmtNum(dmg)}!`, '#ff5a5a');
    hurtHero(h, dmg);
    reflect(e, dmg);
  }
  toast(n.taunt > 0 && !knight.downed ? `SMASH hits ${heroLabel(knight.id)}, taunted.` : ward < 1 ? 'SMASH, softened by Ward.' : 'SMASH hits everyone!', '#ff8a80');
}

/** Autocast (#53, 2.3): a bought skill casts itself the moment it is ready, on its default target. It ignores marks,
 *  combos and wind-ups, never casts an ultimate, and fires through every away state; changing places stops it. */
function autocast(h: Hero) {
  if (h.downed || h.moving || !N().enemies.some(e => e.hp > 0)) return;
  for (const slot of [1, 2]) if (autocastOn(h.id, slot) && abilityUnlocked(h, slot) && h.cd[slot] <= 0) { h.lunge = 0.3; castAbility(h, slot); }
}
/** Wildfire's burning and Choking Smoke tick (the Mage's and the Rogue's trees, #53). */
function dots(dt: number) {
  const n = N(), rog = heroById('rogue');
  const choke = n.smoke > 0 && rog && !rog.downed && rule('rogue', 'choking') ? heroStats(rog).atk * T.RULE_CHOKE_DPS : 0;
  for (const e of n.enemies) {
    if (e.hp <= 0) continue;
    let d = choke;
    if (e.burn! > 0) { e.burn! -= dt; d += e.burnDps ?? 0; if (e.burn! <= 0) { e.burn = 0; e.burnDps = 0; } }
    if (d > 0) e.hp -= d * dt;
  }
}
/** Advances the battle. Returns 'victory', 'wipe' or null while it is ongoing. */
/** Skill cooldowns run down: in fights, and between them since party skills can be cast there (#122). */
/** A skill's cooldown for this hero right now, every reduction in (the cast sets it; the skill's tooltip shows it, #263). */
export function cooldownOf(h: Hero, slot: number): number {
  const n = N(), extraCd = (h.id === 'mage' && slot === 1 && rule('mage', 'inferno') ? T.RULE_INFERNO_CD : 0);
  return (ABILITIES[h.id][slot].cd + extraCd) * (1 - heroFx(h, 'cd')) * (h.id === 'rogue' && slot === 1 && rule('rogue', 'shiv') ? 1 - T.RULE_SHIV : 1) * zoneCd(h) * (1 - CD_PCT[S.g.furniture.library ?? 0]) * (1 - T.BLESS_PILGRIM_CD) ** blessCount('pilgrim') * (n.cond === 'flooded' ? 1 + T.COND_FLOODED_CD : 1) * partyCdMult();
}
export function tickCooldowns(dt: number) { const r = fuelCdRate(); for (const h of S.g.heroes) h.cd = h.cd.map(c => Math.max(0, c - dt * r)); }   // the Goblin Fuel's rush: x0.6 cooldowns (F2)
export function updateBattle(dt: number): 'victory' | 'wipe' | null {
  const n = N();
  tickCooldowns(dt);
  dots(dt);
  if (n.frenzy?.length) n.frenzy = n.frenzy.map(x => x - dt).filter(x => x > 0);
  if (n.spread) n.spread = Math.max(0, n.spread - dt);   // K1 (#377)
  for (const h of S.g.heroes) if (!h.downed && h.hp >= maxHp(h) * T.HANG_EXIT_FRAC) { if (h.hang) h.hang = null; if (h.hangLow) h.hangLow = false; }   // K2: healed out (no pips back); R2: healed to 25%, a charge spent for low HP comes back
  if (n.ward > 0 && setOn('healer', 'dawnward', 3)) for (const h of aliveHeroes()) h.hp = Math.min(maxHp(h), h.hp + maxHp(h) * T.SET_DAWNWARD_REGEN * dt);   // Dawnward, three pieces
  for (const e of n.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    if (e.kindle! > 0) e.kindle = Math.max(0, e.kindle! - dt);   // run picks' Kindling
    if (e.marks) for (const k of Object.keys(e.marks) as MarkId[]) { e.marks[k]! -= dt; if (e.marks[k]! <= 0) delete e.marks[k]; }
  }
  // Real time (#52, 1.2): each unit attacks every BASE_ATTACK_SEC x 10 / speed seconds (atb is the progress, 0..100).
  const flowK = 1 + T.FLOW_SPEED * clamp01((n.flow - T.FLOW_MIN) / (T.FLOW_MAX - T.FLOW_MIN));
  for (const h of S.g.heroes) {
    if (h.downed) continue;
    if (abilityUnlocked(h, ULT_SLOT)) h.ult = Math.min(1, h.ult + dt / T.ULT_CHARGE_SEC * blessPow('moonwell', T.BLESS_MOON_ULT) * (n.cond === 'haunted' ? 1 + T.COND_HAUNTED_ULT : 1) * (1 + heroFx(h, 'ultRate')));   // only during fights, once bought (Ley Lines: faster)
    if (h.strike) { updateStrike(h, dt); if (h.strike) continue; }   // Backstab: out of the line, no attacks (#228)
    if (h.moving) continue;   // changing places: no attacks for SWAP_SEC (#52, 1.6)
    autocast(h);   // the tree's autocasts: dumb, and they keep firing while you're away (#53, 2.3)
    h.rate = atbRate(heroStats(h).speed) * speedMult() * curioSpeedMult() * flowK * (1 + heroFx(h, 'atkSpeed')) * (n.frenzy?.length ? 1 + T.RP_FRENZY_PER * n.frenzy.length : 1);   // run picks' Blood Frenzy; atb a second, kept for the swing's length (F2)
    h.atb += h.rate * dt;
    if (h.atb >= 100) { h.atb -= 100; heroAct(h); }
  }
  for (const e of n.enemies) {
    if (e.hp <= 0) continue;
    e.aliveSec += dt;
    if (e.smashNext != null && (e.wind ?? 0) <= 0 && e.stunned <= 0 && (e.enter ?? 0) <= 0 && e.aliveSec >= e.smashNext) startSmash(e);   // the Gaoler's clock (#255)
    if ((e.wind ?? 0) > 0) { e.wind! -= dt; if (e.wind! <= 0) { e.wind = 0; landMove(e); } continue; }   // winding up: no normal attacks
    if (e.stunned > 0) { e.stunned = Math.max(0, e.stunned - dt); continue; }
    if ((e.enter ?? 0) > 0) { e.enter = Math.max(0, e.enter! - dt); continue; }   // still stepping into its position
    e.atb += atbRate(e.speed) * dt;
    if (e.atb >= 100) { e.atb -= 100; enemyAct(e); }
  }
  // Remove the dead, grant XP.
  for (const e of n.enemies) {
    if (e.hp <= 0 && e.maxHp > 0) {
      grantXp((e.boss ? T.XP_PER_BOSS : T.XP_PER_KILL) * n.floor);
      const ot = overtimeGold();   // Spreadsheet Warrior: kills while Excel is up pay overtime
      if (ot) { gainGold(ot); const c = enemyCenter(e); floatText(c.x, enemyNumY(e) + 8, `+${ot}g overtime`, '#6fcf7f'); }
      const pk = packKill(e);   // P1 (#525): the first pack holds its drops until its last kill
      dropFromKill(e, pk);   // #52, 1.3: drops fall where the enemy died
      rpKill(e);   // run picks: the run bar fills with kills
      picksOnKill(e);
      dropGold(e, pk === 'hold');   // #219: and now and then a pile of its gold
      layFallen(e);   // #154: it crumbles where it stood and leaves its pile of iron bones
      if (n.cond === 'haunted') noiseAdd(T.COND_HAUNTED_NOISE, 'game');
      if (e.boss) {
        noiseAdd(T.NOISE_BOSS_KILL, 'boss'); toast(`${e.name} defeated!`, '#f2b84b'); boysSay('bossKill'); partyNote('boss');
        n.enemies.forEach(x => { if (x !== e && x.hp > 0) { x.hp = 0; x.maxHp = 0; } });   // without the boss the rest run
        n.reserve = [];
        if (N().run) N().run!.oath = false;   // the Pilgrim's oath is kept: the portal opens again
      }
      e.maxHp = 0;
    }
  }
  stepIn();
  if (aliveHeroes().length === 0) return 'wipe';
  if (n.enemies.every(e => e.hp <= 0) && !n.reserve.length && !S.g.heroes.some(h => h.strike)) { for (const h of S.g.heroes) if (h.shield) h.shield = 0; return 'victory'; }   // he comes back first (#228); run picks' Overflow shields go with the fight
  return null;
}

/** atb gained per second at this speed: 100 per attack interval (BASE_ATTACK_SEC x 10 / speed). */
const atbRate = (speed: number) => (100 * speed) / (T.BASE_ATTACK_SEC * 10);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function reviveHero(h: Hero, pct: number) {
  if (!h.downed) return;
  h.downed = false; h.hp = Math.max(1, Math.round(maxHp(h) * pct)); h.atb = 0;
}
