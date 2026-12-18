import { T } from '../config/tuning';
import { fuelRoomLeft } from './fuel';
import { on } from './week';
import { eco } from './plog';
import { S, N, type CurioState, type PartyBuff, type FloorRoom, type RoomType } from '../core/state';
import { CURIOS, CURIO_BY_ID, CURIO_LINES, TROLL, type CurioDef } from '../data/curios';
import { heroLabel } from '../data/heroes';
import { chance, pick, randi, rand } from '../core/rng';
import { toastAs } from '../core/fx';
const toast = toastAs('GAME');   // feed tag (#49)
import { sfx } from '../ui/audio';
import { ENRAGE_OF } from '../data/sounds';
import { rollBattleDrops, highlightKind } from './loot';
import { spawnCurioFight, spawnBattle } from './battle';
import { isAway } from './autopilot';
import { askAttention } from '../ui/attention';
import { FEATURES } from '../data/routes';
/** Curios that only stand where a path's feature puts them? None yet: every curio can also turn up at random. */
const FEATURE_ONLY = new Set<string>();
import { addBlessing, blessCount } from './run';
import { maxHp } from './stats';
import { BLESSINGS, type BlessingId } from '../data/blessings';
import { boysSay } from './boys';
import { partySay } from './party';
import { noiseAdd } from './noise';

// Curios in the corridor (docs/design/dungeon.md, #30). The party stops at one during a walk; you choose,
// and every choice costs something from real life: Noise, time standing still, a real can, Mood-adjacent trouble.

/** A new game's first floor: a curio to show what's in store (#170). */
const firstEver = () => N().floor === 1 && S.g.curiosSeen.length === 0;

/** At the start of a battle floor: whether a curio stands on it, and on which walk (#170). One at most, on
 *  CURIO_FLOOR_CHANCE of floors (always when the path card promised one, and on a new game's first floor), and never
 *  the floor's first thing: the walk after a fight (1, 2) or the walk out after the last (BATTLES_PER_FLOOR). */
export function planCurios() {
  const n = N();
  n.featureMet = false;
  const boss = n.floor % T.CHECKPOINT_EVERY === 0;
  // floors of rooms (#453; claude/loot-night-floor-rooms.md §1): the fights by act, plus or minus one, never under 2; a boss floor
  // and the save's first floor keep three (pack, pack, the boss; three packs)
  const act = Math.min(T.FLOOR_FIGHTS.length - 1, Math.floor((n.floor - 1) / T.CHECKPOINT_EVERY));
  const fights = boss || firstEver() ? T.BATTLES_PER_FLOOR : Math.max(2, T.FLOOR_FIGHTS[act] + randi(-T.FLOOR_FIGHTS_SPREAD, T.FLOOR_FIGHTS_SPREAD));
  const rooms: FloorRoom[] = Array.from({ length: fights }, (_, i) => ({ t: boss && i === fights - 1 ? 'boss' : 'pack' }));
  if (firstEver()) { n.curioPlan = [1]; n.rooms = [rooms[0], { t: 'chest', gap: 1 }, rooms[1], rooms[2]]; return; }   // the locked chest, after the first fight (as before)
  if (!boss && (n.feature === 'elite' || n.floorMap === 'elite' || chance(T.ROOM_ELITE_CHANCE))) rooms[randi(1, fights - 1)].t = 'elite';   // never the first room
  const free = Array.from({ length: fights }, (_, i) => i + 1);   // the walks after fight 1..fights (the last: the walk to the door)
  const take = () => (free.length ? free.splice(randi(0, free.length - 1), 1)[0] : 0);
  const stops: FloorRoom[] = [];
  if (!boss && !n.hi && highlightKind() === 'goblin' && n.floorMap !== 'goblin') { const g = take(); if (g) { stops.push({ t: 'goblin', gap: g }); n.hi = true; } }   // O8 (#464): Thursday's highlight, the goblin room, on the first floor that can hold it
  const cur = on('curios');   // O3 (#459): curios and chest rooms are Tuesday's (the save's first floor keeps its locked chest)
  if (cur && ((n.feature && FEATURES[n.feature].curio && n.feature !== 'chest') || chance(T.CURIO_FLOOR_CHANCE))) { const g = take(); if (g) stops.push({ t: 'curio', gap: g }); }
  if (cur && !boss && (n.feature === 'chest' || chance(T.ROOM_CHEST_CHANCE))) { const g = take(); if (g) stops.push({ t: 'chest', gap: g }); }
  if (!boss && n.floorMap !== 'goblin' && chance(T.ROOM_GOBLIN_CHANCE)) { const g = take(); if (g) stops.push({ t: 'goblin', gap: g }); }
  n.curioPlan = stops.filter(r => r.t === 'curio' || r.t === 'chest').map(r => r.gap!);
  n.rooms = rooms.flatMap((r, i) => [r, ...stops.filter(s => s.gap === i + 1)]);
}
/** This floor's fights (#453): the rooms' fight count; a floor with no plan (the vault) has the old three. */
export const floorFights = () => { const r = N().rooms; return r ? r.filter(x => x.t === 'pack' || x.t === 'elite' || x.t === 'boss').length : T.BATTLES_PER_FLOOR; };
/** The room the next fight is (#453): an elite room's pack is the Elite Pack's. */
export const fightRoom = (k: number) => N().rooms?.filter(x => x.t === 'pack' || x.t === 'elite' || x.t === 'boss')[k];
/** A stop on the walk after fight `gap` is done (passed, opened, run through). */
export function roomDone(t: RoomType, gap: number) { const r = N().rooms?.find(x => x.t === t && x.gap === gap); if (r && !r.done) { r.done = true; fuelRoomLeft(); } }   // a stop left: the rush spends it (F2)

/** The walk before a planned battle: a curio comes into view (#99). It stands in the corridor, off the right edge. */
export function approachCurio() {
  const n = N();
  n.curioPlan = n.curioPlan.filter(i => i !== n.battleIdx);
  const recent = new Set(S.g.curiosSeen.slice(-3));   // avoid repeats within the last few
  const feat = n.feature ? FEATURES[n.feature].curio : undefined;   // the path's feature stands here (#52, 1.5)
  const chestRoom = N().rooms?.some(r => r.t === 'chest' && r.gap === n.battleIdx);   // #453: a chest room is the locked chest
  const def = firstEver() || chestRoom ? CURIO_BY_ID.strongbox   // the first one ever: a locked chest, and its rule (#169, #170)
    : feat && !n.featureMet ? CURIO_BY_ID[feat] : pick(CURIOS.filter(c => !recent.has(c.id) && !FEATURE_ONLY.has(c.id)));
  if (feat) n.featureMet = true;
  S.g.curiosSeen = [...S.g.curiosSeen, def.id].slice(-6);
  n.curioAt = { id: def.id, x: T.CURIO_ENTER_X, passed: false };
}
/** The walk moved the corridor dx grid px: the curio comes up to the party (who stop at it; the loot lies there while
 *  you choose, #189), or, passed, goes by behind them until it is off the left edge. */
export function walkCurio(dx: number) {
  const n = N(), c = n.curioAt;
  if (!c) return;
  c.x -= dx;
  if (c.passed) { roomDone('curio', n.battleIdx); roomDone('chest', n.battleIdx); if (c.x < T.CURIO_GONE_X) n.curioAt = null; return; }   // #453: its room is done
  if (c.x <= T.CURIO_STOP_X) startCurio();
}

/** The party stops at the curio: your choice. */
export function startCurio() {
  const n = N(), def = CURIO_BY_ID[n.curioAt?.id ?? ''];
  if (!def) return;
  n.curio = { id: def.id, stage: 'ask', t: T.CURIO_WAIT_SEC, max: T.CURIO_WAIT_SEC };
  n.phase = 'curio';
  sfx.aoj('curio');
  if (isAway()) {   // the reckless autopilot handles it, or walks past; either way the taskbar asks for you (#165)
    askAttention();
    if (chance(T.CURIO_AWAY_RECKLESS)) { toast(`[Party] ${def.awayLine}`, '#8fd0ff'); chooseCurio(def.reckless); }
    else endCurio();
  }
}

/** Real seconds pass (the curio runs on your time, not the battle's). */
export function updateCurio(realDt: number) {
  const n = N();
  const c = n.curio;
  if (!c) return;
  c.t -= realDt;
  // A curio's timed action needs your eyes (#169): look away while its bar fills (Excel, mid alt-tab, the monitor off)
  // and it fails: nothing from it, and its trap springs; the taskbar asks for you.
  if ((c.stage === 'sneak' || c.stage === 'pick') && (n.monitor !== 'rpg' || n.switching || n.monitorOff > 0)) {
    askAttention();
    if (c.stage === 'sneak') { toast('The Abbot wakes up and roars! His tithe scatters into the dark.', '#ff8a80'); return trollFight('woken'); }
    toast('The lock jams. The chest\'s alarm rings out: they come running!', '#ff8a80');
    return alarmFight();
  }
  if (c.t > 0) return;
  if (c.stage === 'ask') { toast('The party walks past.', '#a999bd'); return endCurio(); }
  if (c.stage === 'pick') { toast('Click. The chest opens.', '#f2b84b'); sfx.aoj('chest'); rollBattleDrops(n.floor, { count: T.CURIO_BOX_DROPS, minRare: true }); markDone('pick'); return endCurio(); }
  if (c.stage === 'sneak') { toast('You tiptoe away with an armful. He keeps snoring.', '#6fcf7f'); sfx.aoj('chest'); rollBattleDrops(n.floor, { count: T.CURIO_TROLL_DROPS, minRare: true }); markDone('sneak'); return endCurio(); }
}

/** Can this choice be taken right now? Returns the reason if not. */
export function curioBlocked(_choice: string): string {
  return '';
}

export function chooseCurio(choice: string) {
  const n = N();
  const c = n.curio;
  if (!c || c.stage !== 'ask' || curioBlocked(choice)) return;
  const noise = (v: number) => { noiseAdd(v, 'game'); };
  switch (choice) {
    case 'pick': c.stage = 'pick'; c.t = c.max = T.CURIO_PICK_SEC; sfx.aoj('pick'); return;
    case 'smash': noise(T.CURIO_SMASH_NOISE); sfx.aoj('crash', true); toast('CRASH. The chest gives up.', '#ff9a4d'); rollBattleDrops(n.floor, { count: T.CURIO_BOX_DROPS, minRare: true }); break;
    case 'open': {
      noise(T.CURIO_GROAN_NOISE); sfx.aoj('groan');
      const r = Math.random(), [g, rare] = T.CURIO_MAIL_ODDS;
      if (r < g) { const gold = T.CURIO_MAIL_GOLD * n.floor; S.g.gold += gold; eco('gold', gold, 'curio'); toast(`Old coins! +${gold} gold.`, '#f2b84b'); sfx.gold(0.6); markDone('open', 'gold'); }
      else if (r < g + rare) { toast('A relic lies inside.', '#f2b84b'); rollBattleDrops(n.floor, { count: 1, minRare: true }); markDone('open', 'rare'); }
      else { markDone('open', 'curse'); sfx.aoj('curse'); addBuff({ name: 'Curse', dmg: -T.CURIO_FEE_DMG, speed: 0, t: 1, max: 1, icon: 'curse', floor: true }); toast(CURIO_LINES.curse.replace('{fee}', String(Math.round(T.CURIO_FEE_DMG * 100))), '#ff8a80'); }
      break;
    }
    // run blessings (#52, 1.5b): each lasts until the run ends and has its cost
    case 'shrine': noise(T.BLESS_SHRINE_NOISE); bless('shrine'); break;
    case 'pilgrim': n.run && (n.run.oath = true); bless('pilgrim'); break;
    case 'supply': bless('supply'); S.g.heroes.forEach(h => { h.hp = Math.min(h.hp, maxHp(h)); }); break;
    case 'altar': bless('altar'); break;
    case 'moonwell': n.flow = T.FLOW_MIN; bless('moonwell'); break;
    case 'ritual': bless('ritual'); break;
    case 'potion':
      noise(T.CURIO_KICK_NOISE); sfx.aoj('kick', true);
      if (chance(0.5)) { bless('potion'); markDone('potion', 'caught'); }
      else { markDone('potion', 'glass'); sfx.aoj('glass', true); S.g.heroes.forEach(h => { if (!h.downed) h.hp = Math.max(1, Math.round(h.hp - maxHp(h) * T.BLESS_POTION_GLASS)); }); toast(`CRASH. Broken glass: the party loses ${Math.round(T.BLESS_POTION_GLASS * 100)}% HP.`, '#ff9a4d'); }
      break;
    case 'sneak': c.stage = 'sneak'; c.t = c.max = T.CURIO_SNEAK_SEC; toast('Sneaking...', '#8fd0ff'); sfx.aoj('sneak'); return;
    case 'fight': return trollFight();
    case 'withdraw': {
      const before = S.g.bag.length;
      rollBattleDrops(n.floor, { count: 1, minRare: true });
      const got = S.g.bag.length > before ? S.g.bag[S.g.bag.length - 1] : null;
      n.bankItem = got?.kind === 'item' ? got.item.name : 'thing';
      n.bankNotice = rand(...T.CURIO_BANK_NOTICE_SEC);
      toast('You take one item. Nobody saw. Probably.', '#f2b84b'); sfx.aoj('withdraw');
      break;
    }
    case 'leave': toast('You leave it alone.', '#a999bd'); break;
  }
  if (!n.curioAt?.done) markDone(choice);
  endCurio();
}

/** A run blessing joins the run (it shows in the buffs row with a dashed frame and "run"). */
/** Each blessing's own sound (#155): the rpg_bless cue's variants. */
const BLESS_SOUND: Record<BlessingId, number> = { shrine: 0, pilgrim: 1, supply: 2, altar: 3, moonwell: 4, ritual: 5, potion: 6 };
function bless(id: BlessingId) {
  addBlessing(id); sfx.bless(BLESS_SOUND[id]);
  const b = BLESSINGS[id], k = blessCount(id);
  toast(`${b.name}${k > 1 ? ` x${k}` : ''}, this run: ${b.got}.`, '#6ef06e');   // its cost is on its well's tooltip: some are the room's (Noise, Flow), not the realm's (#145)
  if (id === 'shrine') boysSay('dmgBuff');   // the boys' chat (#109): a damage buff
}

function trollFight(how: 'abbot' | 'woken' = 'abbot') {
  const n = N();
  noiseAdd(T.CURIO_ROAR_NOISE, 'game');
  n.curio = null; n.curioFight = how; n.curioAt = null;   // he gets up: the troll is in the fight now
  spawnCurioFight(TROLL);
  n.phase = 'battle'; n.phaseT = 0;
  sfx.enrage(ENRAGE_OF.troll);   // he wakes roaring (#155)
}

/** The picked lock jammed (#169): the chest stays shut where it stands and its alarm brings a pack of the floor's,
 *  a fight that is not one of the floor's three and pays nothing extra. */
function alarmFight() {
  const n = N();
  sfx.aoj('refuse'); sfx.aoj('toll', true);
  endCurio();
  spawnBattle(n.floor, false, false);
  n.curioFight = 'alarm'; n.phase = 'battle'; n.phaseT = 0;
  sfx.aoj('spotted');
}

/** What was chosen at the curio standing in the corridor, for its look after the choice (#131): opened, emptied, used,
 *  gone dark. Visual only. */
function markDone(choice: string, out?: string) { const a = N().curioAt; if (a) { a.done = choice; if (out) a.out = out; } partySay('CURIO'); }
/** Walk on: the curio stays where it stands and the party walks past it (#99). */
export function endCurio() {
  const n = N();
  n.curio = null;
  if (n.curioAt) n.curioAt.passed = true;
  if (n.phase === 'curio') n.phase = 'walk';
}

/** Adds a party buff (replaces one with the same name). Also used by the friends' raid buff. */
export function addBuff(b: PartyBuff) {
  const n = N();
  n.partyBuffs = [...n.partyBuffs.filter(x => x.name !== b.name), b];
}

/** Every frame: buffs tick, the bank log gets read. */
export function updateCurioTimers(dt: number) {
  const n = N();
  n.partyBuffs = n.partyBuffs.filter(b => b.floor || b.night || b.untilBoss || b.fights !== undefined || (b.t -= dt) > 0);
  n.sulk = Math.max(0, n.sulk - dt);
  if (n.bankNotice > 0) {
    n.bankNotice -= dt;
    if (n.bankNotice <= 0) {
      n.bankNotice = 0; n.sulk = T.CURIO_SULK_SEC;
      toast(pick(CURIO_LINES.bankNotice).replace('{item}', n.bankItem), '#8fd0ff');
      toast(`${heroLabel('mage')} sulks: -${Math.round(T.CURIO_SULK_DMG * 100)}% damage for ${T.CURIO_SULK_SEC} s.`, '#ff8a80');
    }
  }
}
/** A new floor: "until the next floor" buffs (the curse) end. */
export function curioFloorEnd() { const n = N(); n.partyBuffs = n.partyBuffs.filter(b => !b.floor); }

/** A battle ended: "next fight" buffs (Loved) are used up. */
export function battleEnded(boss = false) { const n = N(); n.partyBuffs = n.partyBuffs.filter(b => !(boss && b.untilBoss) && (b.fights === undefined || --b.fights > 0)); }   // the Raid buff lasts until a boss is down
/** Cooldowns from real-life buffs (the courier's gaming mouse, #54). */
export const partyCdMult = () => N().partyBuffs.reduce((m, b) => m * (1 - (b.cd ?? 0)), 1);
export const partyCrit = () => N().partyBuffs.reduce((s, b) => s + (b.crit ?? 0), 0) + T.BLESS_ALTAR_CRIT * blessCount('altar');
export const curioDmgMult = () => N().partyBuffs.reduce((m, b) => m * (1 + b.dmg), 1);
export const curioSpeedMult = () => N().partyBuffs.reduce((m, b) => m * (1 + b.speed), 1);
export const curioDef = (c: CurioState | null): CurioDef | undefined => c ? CURIO_BY_ID[c.id] : undefined;

/** Button text with the numbers filled in. */
export function curioText(s: string): string {
  const pc = (v: number) => String(Math.round(v * 100));
  const V: Record<string, string> = { pick: String(T.CURIO_PICK_SEC), smash: String(T.CURIO_SMASH_NOISE), groan: String(T.CURIO_GROAN_NOISE), bell: String(T.BLESS_SHRINE_NOISE),
    sneak: String(T.CURIO_SNEAK_SEC), roar: String(T.CURIO_ROAR_NOISE), kick: String(T.CURIO_KICK_NOISE), fee: pc(T.CURIO_FEE_DMG), sulk: pc(T.CURIO_SULK_DMG),
    sulkSec: String(T.CURIO_SULK_SEC), heal: pc(T.BLESS_POTION_HEAL), glass: pc(T.BLESS_POTION_GLASS) };
  return s.replace(/\{(\w+)\}/g, (m, k: string) => V[k] ?? m);
}
