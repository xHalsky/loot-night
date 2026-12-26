import { plog, plogSecs as plogSecsHint, ctx as logCtx } from './plog';
import { fuelRoomLeft } from './fuel';
import { on } from './week';
import { cardOn, relicDue } from './picks';
import { attention, awayNow } from './plogwatch';
import { bossWipeLines } from '../data/bosses';
import { fallenStart } from './fallen';
import { gaolerFirstKill, bossFirstKill, fallAtStair, startQueuedStill, stillOn } from './stills';
import { bossFor } from '../data/enemies';
import { save } from './save';
import { T } from '../config/tuning';
import { updateCorpses, walkCorpses, clearCorpses } from './corpses';
import { S, N, type MapKind } from '../core/state';
import { eclipsedDue, eclipsedDown, relicOnFloor, relicLost } from './reliquary';
import { beatDue, beatOn, beatScale } from './beat';
import { spawnBattle, spawnEclipsed, updateBattle, reviveHero, tickCooldowns } from './battle';
import { spawnGoblin, goblinX } from './goblin';
import { packHoldReset, rollBattleDrops, rollBattleExtras, removeEntry, entryName, moveFloorLoot, leaveFloorLoot, lootHolding, holdAtDoor, lootToTake } from './loot';
import { moveFloorGold, leaveFloorGold } from './gold';
import { ENEMY_SLOTS, MID_SLOT, POS_X } from '../core/arena';
import { gainGold, gainSouls, startRun, bankRun, loseRun, blessCount, unbanked, gaolerMercy } from './run';
import { maxHp } from './stats';
import { toastAs } from '../core/fx';
import { heroLabel } from '../data/heroes';
const toast = toastAs('GAME');   // feed tag (#49)
import { chance, pick } from '../core/rng';
import { sfx } from '../ui/audio';
import { MAP_INFO } from '../data/items';
import { CATHEDRAL_NAME, placeOf } from '../data/floorNames';
import { isAway } from './autopilot';
import { askAttention } from '../ui/attention';
import { zoneRegen } from './positions';
import { setFleeLeave } from './flee';
import { planCurios, approachCurio, walkCurio, updateCurio, curioFloorEnd, battleEnded, floorFights, fightRoom, roomDone } from './curios';
import { FEATURES, CONDITIONS, type PathCard, type FeatureId, type ConditionId } from '../data/routes';
import { triggerDog } from './pets';
import { boysSay } from './boys';
import { tutFirstDropWaits, tutHintId } from './tutorial';
import { partySay, partyNote } from './party';
import { tpFinish } from './townportal';
import { noiseAdd } from './noise';

export const isBossBattle = () => { const n = N(); return !n.curioFight && !n.ecl?.fight && n.floor % T.CHECKPOINT_EVERY === 0 && n.battleIdx === floorFights() - 1; };

export function enterDungeon(floor: number) {
  const n = N();
  n.location = 'dungeon';
  n.floor = floor;
  n.fadeIn = T.FLOOR_FADE_SEC;   // the town went dark at the cathedral's doors (#210): the first floor fades in
  startFloor('plain', undefined, floor === 1);
}

function startFloor(map: MapKind | 'plain', card?: PathCard, big = false) {
  const n = N();
  n.feature = card?.feat ?? null; n.cond = card?.cond ?? null;
  if (n.feature && FEATURES[n.feature].map) map = FEATURES[n.feature].map!;   // Elite Pack, Goblin Den
  if (n.cond && CONDITIONS[n.cond].map) map = CONDITIONS[n.cond].map!;          // Cursed
  n.floorMap = map; n.battleIdx = 0; n.enemies = []; n.pack = null; n.door = null; n.entry = null; n.phaseT = 0; clearCorpses();
  n.curio = null; n.curioAt = null; n.curioFight = false; n.curioPlan = []; n.rooms = undefined; curioFloorEnd(); n.floorGold0 = n.run?.gold ?? 0;   // Flee (#454)
  n.deepest = Math.max(n.deepest, n.floor);
  S.g.mapPath[n.floor] = map === 'plain' ? (n.floor % T.CHECKPOINT_EVERY === 0 ? 'boss' : 'plain') : map;   // the dungeon map (#48)
  if (n.run) n.run.deepest = Math.max(n.run.deepest, n.floor);
  partySay('FLOOR_START');
  if (map === 'shrine') {
    S.g.heroes.forEach(h => { reviveHero(h, 1); h.hp = maxHp(h); });
    toast('Shrine: party healed and revived', '#6fcf7f'); sfx.revive();
    floorEnd(); return;
  }
  if (map === 'vault') {   // no fights: the drops, the walk to pick them up, the floor end
    rollBattleDrops(n.floor, { count: T.VAULT_DROPS });
    noiseAdd(T.NOISE_VAULT, 'vault');
    toast('Treasure Vault!', '#ff9a4d');
    n.battleIdx = floorFights(); enterBy(big); return;
  }
  planCurios();
  if (map === 'cursed') toast('Cursed Floor: your heals do half, every drop is one rarity better.', '#c77dff');
  if (map === 'goblin') toast('Goblin Den: a goblin after every battle.', '#9fe05a');
  enterBy(big);
}

/** The floor starts at its door on the left (#210, #211): the party comes in through it, then the walk begins. */
function enterBy(big: boolean) {
  const n = N();
  const x = big ? T.ENTRY_BIG_X : T.ENTRY_X;
  n.entry = { x, x0: x, big, shut: -1, cam0: n.walkScroll };
  n.phase = 'enter'; n.phaseT = 0; n.linger = 0;
}
/** The way in takes this long: the last hero to reach his place is there. */
export function enterSec(): number {
  const x0 = N().entry?.x ?? T.ENTRY_X;
  return Math.max(...POS_X.map((px, p) => T.ENTRY_FIRST_SEC + p * T.ENTRY_GAP_SEC + T.ENTRY_STEP_SEC + (px - Math.min(x0, px)) / T.ENTRY_PACE));
}
/** Hero at position p on the way in: where he is (grid x), how far still in the doorway's dark (1: not out yet, 0: out),
 *  and whether he is walking. */
export function enterPose(p: number): { x: number; k: number; walking: boolean } {
  const n = N(), x0 = Math.min(n.entry?.x ?? T.ENTRY_X, POS_X[p]), t = n.phaseT - (T.ENTRY_FIRST_SEC + p * T.ENTRY_GAP_SEC);   // the last hero steps out where he stops
  if (t < 0) return { x: x0, k: 1, walking: false };
  if (t < T.ENTRY_STEP_SEC) return { x: x0, k: 1 - t / T.ENTRY_STEP_SEC, walking: true };
  const x = Math.min(POS_X[p], x0 + (t - T.ENTRY_STEP_SEC) * T.ENTRY_PACE);
  return { x, k: 0, walking: x < POS_X[p] };
}

function floorEnd() {
  const n = N();
  S.g.heroes.forEach(h => reviveHero(h, T.DOWNED_REVIVE_PCT));
  leaveFloorLoot(); leaveFloorGold(); n.goblin = null;
  const pay = T.FLOOR_GOLD_BASE + T.FLOOR_GOLD_PER * n.floor;   // floor bounty: depth pays, not only lucky drops
  const souls = T.SOULS_PER_FLOOR_BASE + n.floor;              // #52, 1.4
  gainGold(pay); gainSouls(souls);
  toast(`Floor ${n.floor} cleared: +${pay} gold, +${souls} Souls.`, '#f2b84b'); sfx.aoj('floor');
  n.phase = 'mapChoice'; n.phaseT = 0; n.enemies = []; n.pack = null; n.door = null;
  makePaths();
  startQueuedStill();   // a still waiting for the floor's end (#256: the Gaoler's first kill), before the map
}

/** The route choice (#52, 1.5): 2 or 3 path cards for the next floor (one before a boss), each with at most one
 *  feature and one condition; a map item in the bag adds its own card. The safest one is marked: away too long, it
 *  is taken for you (never a map). */
function makePaths() {
  const n = N(), next = n.floor + 1, boss = next % T.CHECKPOINT_EVERY === 0;
  const feats = (Object.keys(FEATURES) as FeatureId[]).filter(f => !FEATURES[f].curio || on('curios')), conds = Object.keys(CONDITIONS) as ConditionId[];
  const cards: PathCard[] = [];
  if (boss) cards.push({ boss: true, ...(chance(T.NODE_CONDITION_CHANCE) ? { cond: pick(conds) } : {}) });
  else {
    // at most PATHS_MAX cards fit the map (grid doc §5b): a map item's card takes a generated one's place, but one
    // generated path always stays
    const maps = S.g.bag.filter(e => e.kind === 'map').slice(0, T.PATHS_MAX - 1);
    const k = Math.max(1, Math.min(next >= T.PATHS_LATE_FROM ? T.PATHS_LATE : T.PATHS_EARLY, T.PATHS_MAX - maps.length));
    for (let i = 0; i < k; i++) cards.push({ ...(chance(T.NODE_FEATURE_CHANCE) ? { feat: pick(feats) } : {}), ...(chance(T.NODE_CONDITION_CHANCE) ? { cond: pick(conds) } : {}) });
    for (const e of maps) if (e.kind === 'map') cards.push({ map: e.id, mapKind: e.map });
  }
  const danger = (c: PathCard) => (c.cond ? 10 + CONDITIONS[c.cond].danger : 0) + Math.random() * 0.5;
  const pool = cards.map((c, i) => ({ c, i })).filter(q => !q.c.map);
  n.paths = cards; n.mapAway = 0; n.bossWait = false;
  n.safest = pool.sort((a, b) => danger(a.c) - danger(b.c))[0]?.i ?? 0;
}
/** Debug (dev panel, End floor): the floor ends now, with its route choice. */
export function debugEndFloor() { const n = N(); if (n.location === 'dungeon' && n.phase !== 'mapChoice') { n.enemies = []; n.reserve = []; n.pack = null; floorEnd(); } }
/** Off screen while the map waits: after MAP_AWAY_SEC in all the safest path is taken. */
export function updateMapAway(dt: number) {
  const n = N();
  if (n.phase !== 'mapChoice' || !n.paths) return;
  if (stillOn()) return;   // a still is over the map (or held until the RPG is back): nothing is picked under it (#256)
  if (!isAway()) return;   // the same 'away' as the autopilot's: Excel, mid alt-tab, at the door, on the phone
  if (tutHintId() === 'path') return;   // its hint is up (#302): the map waits for the player, as a boss door does
  n.mapAway += dt;
  // every boss door waits for the player (#255, 4.3): the safest path is never taken for you onto a boss floor. The party waits at
  // the stair, the taskbar blinks as for the other "decided without you" events, the night's clock runs on.
  if (n.paths.some(c => c.boss)) {
    if (n.mapAway >= T.MAP_AWAY_SEC && !n.bossWait) { n.bossWait = true; toast('[Party] The boss is below. We wait for you at the stair.', '#a999bd'); askAttention(); }
    return;
  }
  if (n.mapAway >= T.MAP_AWAY_SEC) { toast('[Party] Nobody picked a path. We took the safest way down.', '#a999bd'); choosePath(n.safest); askAttention(); }
}

/** Takes path card k down to the next floor (a map card uses up its map). */
/** A click on this path card works now (not while the town portal is under way, #309: the map just fades). */
export const canChoosePath = (k: number) => { const n = N(); return n.phase === 'mapChoice' && !!n.paths?.[k] && !stillOn() && !n.tp; };
export function choosePath(k: number) {
  const n = N();
  if (!canChoosePath(k)) return;
  const card = n.paths![k];
  let kind: MapKind | 'plain' = 'plain';
  if (card.map) { const e = removeEntry(card.map); if (e && e.kind === 'map') kind = e.map; }
  n.mapAway = 0;
  sfx.uiStamp(); sfx.aoj('descend');   // the seal on the card (#192), then down the stair behind the door, through the next floor's (#179, #180)
  if (kind !== 'plain') toast(`Next floor: ${MAP_INFO[kind].name}`, MAP_INFO[kind].color);
  n.descend = { k, kind }; n.phase = 'descend'; n.phaseT = 0;   // the map fades to black while they go down the stair (#181)
}
/** At the bottom of the stair (#181): the next floor, fading in as its door opens. */
function arrive() {
  const n = N(), d = n.descend!, card = n.paths![d.k];
  n.paths = null; n.descend = null;
  n.floor++;
  n.fadeIn = T.FLOOR_FADE_SEC;
  startFloor(d.kind, card);   // the next floor's door on the left, opening as it fades in (#211)
}

/** True while the player is inspecting an item or making a choice: the fight slows down. */

export function updateDungeon(realDt: number) {
  const n = N();
  if (n.location !== 'dungeon') return;
  if (n.phase === 'fallen') { updateCorpses(realDt); return; }   // the party has fallen (#234): the view holds, nothing acts
  if (n.phase === 'enter' && n.floor > T.CHECKPOINT_EVERY && fallAtStair()) return;   // a run that starts at floor 6 or deeper: the Judgment at the door first (W7, #313)
  updateMapAway(realDt);
  updateCorpses(realDt);   // the fallen age, and fade (#154)
  if (n.fadeIn) n.fadeIn = Math.max(0, n.fadeIn - realDt);   // the new floor fading in (#181)
  const dt = realDt;   // an open item window does not slow the fight: gearing is part of the juggle (#49)
  if (n.goblin) {   // #245: running, he counts up to his time on this floor; caught, the escape timer stops and his catch animation plays
    const g = n.goblin;
    if (g.caught !== null) { g.caught += dt; if (g.caught >= T.GOBLIN_CATCH_SEC) n.goblin = null; }
    else { g.t += dt; if (g.t >= g.dur) { n.goblin = null; partySay('GOBLIN_ESCAPED'); toast('The loot goblin escaped.', '#a999bd'); sfx.goblinLost(); } }
  }
  // the Blood pact (#52, 1.5b): heroes bleed outside fights, never below 1 HP
  const pact = blessCount('altar');
  if (pact && n.phase !== 'battle') S.g.heroes.forEach(h => { if (!h.downed) h.hp = Math.max(1, h.hp - maxHp(h) * T.BLESS_ALTAR_DRAIN * pact * realDt); });
  zoneRegen(realDt, maxHp);   // Haven: the priest at the back (#318)
  if (n.phase === 'walk' || n.phase === 'curio' || n.phase === 'exit' || n.phase === 'enter') tickCooldowns(realDt);   // between fights the cooldowns run too: party skills work there (#122)
  if (n.phase === 'curio') { updateCurio(realDt); return; }   // the party stands at a curio: your time, not the battle's
  if (n.phase === 'walk' && n.linger > 0 && tutFirstDropWaits()) return;   // the save's first drop waits for its Lesson (#302): tutorials only, the sims never see it
  if (n.phase === 'walk' && n.linger > 0) {   // after a fight the party stays while the loot lies there (#190): shorter once there is nothing left to take
    if (!lootToTake()) n.linger = Math.min(n.linger, T.LOOT_LINGER_EMPTY_SEC);
    n.linger -= dt; return;
  }
  if (n.phase === 'walk' && lootHolding()) return;   // a rare+ in front of the party holds the walk (#189, #190): nothing comes up, the party waits
  if (n.relic) n.relic.t += dt / (beatScale() || 1);
  if (n.phase === 'walk' && (relicOnFloor() || beatOn())) return;   // the Reliquary lies there (E3, #536): the party stands until you take it
  n.phaseT += dt;
  if (n.phase === 'walk') {   // the walk: WALK_SEC, plus any holds (#189: the loot is yours to take, nobody walks over it)
    if (!n.curioAt && !n.pack && !n.door && n.curioPlan.includes(n.battleIdx)) approachCurio();   // a curio comes into view (#99)
    if (n.battleIdx > 0 && !n.goblin && n.rooms?.some(r => r.t === 'goblin' && r.gap === n.battleIdx && !r.done)) { spawnGoblin(); roomDone('goblin', n.battleIdx); }   // #453: the goblin's room: he runs through
    const c = n.curioAt, sp = c?.passed ? T.WALK_HURRY_PACE : n.pack ? T.PACK_PACE : n.door ? T.DOOR_PACE : c ? T.CURIO_PACE : T.WALK_PACE;   // on past a curio, up to the door
    n.walkScroll += dt * sp;
    if (n.entry) { n.entry.x -= dt * sp * 0.7; n.entry.shut += dt; if (n.entry.x < T.ENTRY_GONE_X) n.entry = null; }   // the door they came in by, shutting, left behind (#211)
    moveFloorLoot(dt * sp * 0.7); moveFloorGold(dt * sp * 0.7); walkCorpses(dt * sp * 0.7);
    if (n.goblin?.caught != null) n.goblin.x -= dt * sp * 0.7;   // a caught goblin stands on the floor: it carries him left like a drop (#245)   // the camera's pace on the grid (render/rpgView.ts): the loot drifts to the left edge
    walkCurio(dt * sp * 0.7);
    if (n.phase !== 'walk') return;   // the party stopped at the curio
    if (n.pack) { walkPack(dt * sp * 0.7, dt); return; }   // the next pack comes up; the fight starts when it is in position (#118)
    if (eclipsedDue() && !n.door) {   // totality (E3, #536): the Eclipsed is this floor's next fight, whichever that is; the floor's own fights wait behind him
      if (n.phaseT >= T.PACK_PLANT_SEC && packFits()) { spawnEclipsed(); n.pack = { at: T.PACK_ENTER_X - ENEMY_SLOTS[MID_SLOT].x + 40, front: ENEMY_SLOTS[MID_SLOT].x - 40, spot: -1 }; toast('TOTALITY. The Eclipsed walks on your floor.', '#a9dcff'); sfx.enrage(2); }
      return;
    }
    if (n.battleIdx >= floorFights()) {   // after the floor's last fight: the walk out to the floor's door (#178)
      if (n.door) {   // it comes up; at its spot the scroll stops and the party marches out through it
        n.door.x -= dt * sp * 0.7;
        if (n.door.x <= T.DOOR_X) {
          n.door.x = T.DOOR_X;
          if (holdAtDoor()) return;   // #189: the floor has stopped short of the edge; a rare+ still lying there holds the march out
          n.phase = 'exit'; n.phaseT = 0; sfx.aoj('door'); if ((n.floor + 1) % T.CHECKPOINT_EVERY === 0) partySay('BOSS_NEXT', { thread: true }); else partySay('DOOR');   // the door onto a boss floor: the boys say a boss is next (#255, 4.2)
        }
      } else if (n.phaseT >= T.DOOR_PLANT_SEC && doorFits()) plantDoor();
      return;
    }
    if (n.phaseT >= T.PACK_PLANT_SEC && packFits()) plantPack();
  } else if (n.phase === 'battle') {
    const r = updateBattle(dt);
    if (r === 'victory') battleEnded(isBossBattle());
    if (r === 'victory' && n.ecl?.fight) {   // the Eclipsed is down (E3, #536): not one of the floor's fights
      eclipsedDown(T.RELIC_X); beatDue(); sfx.victory(); n.phase = 'walk'; n.phaseT = 0; n.linger = 0;
    } else if (r === 'victory' && n.curioFight) {   // a curio's fight: then the walk goes on (not one of the floor's battles)
      if (n.curioFight === 'abbot') {   // the troll: his tithe
        const x = ENEMY_SLOTS[MID_SLOT].x;
        rollBattleDrops(n.floor, { count: T.CURIO_TROLL_DROPS, minRare: true, at: [x - 20, x, x + 20] });
        toast('The Abbot is down. The tithe is yours.', '#f2b84b'); sfx.victory();
      } else if (n.curioFight === 'woken') toast('The Abbot is down. His tithe is lost in the dark.', '#a999bd');   // you looked away (#169)
      else toast('The alarm falls silent. The chest stays jammed.', '#a999bd');
      n.curioFight = false; n.phase = 'walk'; n.phaseT = T.WALK_SEC * 0.5; n.linger = T.LOOT_LINGER_SEC;
    } else if (r === 'victory') {
      const boss = isBossBattle();
      rollBattleExtras();
      if (cardOn('reliquary')) rollBattleDrops(n.floor, { count: 1, minRare: true, at: [ENEMY_SLOTS[MID_SLOT].x] });   // run picks: Break the Reliquary (every pack a rare or better)
      if (boss) {   // a checkpoint for good: runs can start at the next floor (#52, 1.4)
        logBossEnd('win');
        sfx.victory();
        const bid = bossFor(n.floor, T.CHECKPOINT_EVERY).id;
        relicDue(bid);   // run picks (RP4): his relic choice comes on the floor map
        if (bid === 'bailiff' && !S.g.gaolerDown) gaolerFirstKill();   // the Gaoler's first kill (#256, 6.5): his mercy ends
        else if (bid === 'shark') bossFirstKill('bellringer_dead');   // the Bellringer's (#313) and the Inquisitor's (#314): a still each, once per save
        else if (bid === 'landlord') bossFirstKill('inquisitor_dead');
        n.checkpoint = n.floor + 1;
        if (!S.g.checkpoints.includes(n.checkpoint)) S.g.checkpoints.push(n.checkpoint);
        gainSouls(T.SOULS_PER_BOSS);
        toast(`Checkpoint: runs can start at floor ${n.checkpoint}. +${T.SOULS_PER_BOSS} Souls.`, '#8fb3ff');
      }
      if (!n.goblin && ((cardOn('goblinsScent') && (boss || n.enemies.some(e => e.elite))) || n.floorMap === 'goblin' || chance(T.GOBLIN_CHANCE * (n.goodDog > 0 ? T.GOOD_BOY_GOBLIN : 1)))) { spawnGoblin(); partySay('GOBLIN'); toast('A LOOT GOBLIN!', '#f2b84b'); sfx.goblin(); }
      n.battleIdx++;
      const fr = fightRoom(n.battleIdx - 1); if (fr) fr.done = true;   // #453: the fight's room is cleared
      fuelRoomLeft(boss);   // the Goblin Fuel's rush and crash spend it (F2; a boss fight is one room, none while RUSH_ON_BOSSES is off)
      if (n.battleIdx >= floorFights() && cardOn('deepPockets')) rollBattleDrops(n.floor, { count: T.RP_DEEP_POCKETS, at: [ENEMY_SLOTS[MID_SLOT].x + 24] });   // run picks: Deep Pockets (RP7): the floor's last pack leaves one more
      n.phase = 'walk'; n.phaseT = 0; n.linger = T.LOOT_LINGER_SEC;   // the party stays while the loot lies there (#190)
    } else if (r === 'wipe') wipe();
  } else if (n.phase === 'enter') {   // the floor stands still while the party comes in by its door (#210, #211)
    if (n.phaseT >= enterSec()) {
      n.phase = 'walk'; n.phaseT = 0;
      if (n.floorMap === 'vault') n.linger = T.LOOT_LINGER_SEC;   // the vault's drops lie there: the party stays for them (#190)
      if (n.entry) { n.entry.shut = 0; sfx.aoj(n.entry.big ? 'greatshut' : 'doorshut'); }
    }
  } else if (n.phase === 'descend') {   // a path taken: dark while the party goes down the stair (#181)
    if (n.phaseT >= T.DESCEND_SEC && !(n.floor + 1 > T.CHECKPOINT_EVERY && fallAtStair())) arrive();   // the first descent to floor 6: the Judgment first (W7, #313)
  } else if (n.phase === 'exit') {   // the floor stands still: the party marches to the door, and through it (#178)
    if (n.phaseT >= exitSec()) floorEnd();
  }
}

/** The floor's door (#178): placed just off the right edge (#189: no longer beyond the loot, nobody walks over it). */
function plantDoor() {
  const n = N(), x = T.DOOR_ENTER_X;
  n.door = { x, x0: x };
}
/** A curio still in view when the door would stop: wait (it moves with the corridor; after that the floor stands still).
 *  Loot on the floor does not hold the door back (#189): it comes up after the last fight's walk, as normal. */
function doorFits(): boolean {
  const n = N(), c = n.curioAt;
  return !c || (c.passed && c.x < T.CURIO_GONE_X + (T.DOOR_ENTER_X - T.DOOR_X));
}
/** The march out takes this long: the last hero reaches the door and steps through. */
export const exitSec = () => (T.DOOR_X - POS_X[POS_X.length - 1]) / T.EXIT_PACE + T.EXIT_FADE_SEC + 0.1;
/** Hero at position p in the march out: where he is (grid x) and how far through the door (0 to 1, gone at 1). */
export function exitPose(p: number): { x: number; k: number } {
  const s = T.EXIT_PACE * N().phaseT, d = T.DOOR_X - POS_X[p];
  return s < d ? { x: POS_X[p] + s, k: 0 } : { x: T.DOOR_X, k: Math.min(1, (s - d) / (T.EXIT_PACE * T.EXIT_FADE_SEC)) };
}

// the playtest log's boss events (#275): attempts per boss floor (C7), the length of each fight (C8)
let bossT0 = 0;
function logBossStart() {
  const n = N(), tries = (S.g.bossTries ??= {});
  tries[n.floor] = (tries[n.floor] ?? 0) + 1; bossT0 = plogSecsHint();
  plog('boss', { id: bossFor(n.floor, T.CHECKPOINT_EVERY).id, floor: n.floor, try: tries[n.floor] });
}
function logBossEnd(res: 'win' | 'wipe') {
  const n = N();
  plog('boss_end', { id: bossFor(n.floor, T.CHECKPOINT_EVERY).id, floor: n.floor, try: S.g.bossTries?.[n.floor] ?? 1, res, sec: Math.round((plogSecsHint() - bossT0) * 10) / 10 });
}
/** The next pack is placed in the corridor (#118): just off the right edge. It stands still; the walk brings it in
 *  (#189: the loot still on the floor drifts on to the left edge; it can be taken mid-fight too). */
function plantPack() {
  const n = N();
  spawnBattle(n.floor, isBossBattle(), n.rooms ? fightRoom(n.battleIdx)?.t === 'elite' : n.floorMap === 'elite');   // #453: an elite room is the Elite Pack's
  if (isBossBattle()) logBossStart();
  const front = Math.min(...n.enemies.map(e => ENEMY_SLOTS[e.slot]?.x ?? ENEMY_SLOTS[0].x));
  n.pack = { at: T.PACK_ENTER_X - front, front, spot: -1 };
}
/** A curio in the corridor would still be on screen when the pack arrives: wait. A passed one is fine if it is off
 *  the left edge by then (they both move with the corridor). */
function packFits(): boolean {
  const c = N().curioAt;
  return !c || (c.passed && c.x < T.CURIO_GONE_X + (T.PACK_ENTER_X - ENEMY_SLOTS[0].x));
}
/** The walk moved the corridor dx grid px: the pack comes up; its front enemy in view, it sees the party ("!"); in
 *  position, the fight starts. */
function walkPack(dx: number, dt: number) {
  const n = N(), p = n.pack!;
  p.at = Math.max(0, p.at - dx);
  if (p.spot >= 0) p.spot += dt;
  else if (p.front + p.at <= T.PACK_SPOT_X) { p.spot = 0; sfx.spotted(); }
  if (p.at <= 0) { n.pack = null; n.phase = 'battle'; n.phaseT = 0; }
}

/** PARTY WIPE (#52, 1.4): the run is lost (its unbanked items and gold), its Souls stay; the party wakes in town at
 *  full HP after the portal's travel time. He still slams the desk. All of it here, at the moment the last hero falls,
 *  and saved (#234); then the wipe plays: the hold, then back to town or the Gaoler's scene (fallen.ts, #256). */
function wipe() {
  const n = N();
  const bag = S.g.bag.slice(), gear = S.g.heroes.map(h => ({ ...h.gear })), floor = n.floor, souls = n.run?.souls ?? 0;   // for the hold: what crumbles
  packHoldReset();   // P1 (#525): a wipe in the first pack resets its hold
  battleEnded();
  noiseAdd(T.ECHO_SLAM_NOISE, 'slam');   // echo: he slams the desk, the dog comes to see
  if (n.dog.stage === 'away' && !n.unplugged) triggerDog();
  toast(`[You] You slam the desk. Noise +${T.ECHO_SLAM_NOISE}.`, '#ff8a80');
  const trash = !n.enemies.some(e => e.boss);
  if (!trash) logBossEnd('wipe');
  { const aw = awayNow(); plog('wipe', { cause: logCtx.lastBy, move: logCtx.lastMove, down: logCtx.down.join('>'), away: attention(), awaySec: attention() === 'rpg' ? 0 : aw.sec, boss: !trash }); }
  const fought = n.enemies.find(e => e.boss && e.hp > 0), bossLines = fought ? bossWipeLines(fought.defId, fought.hp / (fought.maxHp || 1)) : null;   // what the boss wipe teaches (#255, 4.4)
  n.lootFlights = []; n.goldFlights = []; n.lootSpace = null; n.linger = 0; n.dropQueue = []; n.goblin = null;   // nothing more comes in (the floor's drops stay to be seen, out of reach)
  const u = unbanked(), thrown = gaolerMercy();   // until the Gaoler's first kill he throws the fallen out and nothing is lost (F3, #281)
  if (n.ecl?.fight) n.ecl.fight = false;   // the party fell to him: he comes back when you next go down (E3, #536)
  const relicGone = !thrown && relicLost();
  loseRun({ keepAll: thrown });
  if (relicGone && n.runCard) n.runCard.bossLines = ['The Ascendant Reliquary went with the run.'];
  if (bossLines && n.runCard) n.runCard.bossLines = bossLines;
  partyNote('wipe', thrown ? 0 : u.gold);   // what it cost, for the away texts (#251)
  boysSay(trash ? 'wipeTrash' : 'wipe');   // the boys' chat (#109)
  n.clock += T.COST_TRAVEL_MIN;
  fallenStart({ kind: thrown ? 'thrown' : 'plain', bag: thrown ? [] : bag, gear, floor, items: thrown ? 0 : u.items, gold: thrown ? 0 : u.gold, souls });   // in the grace nothing crumbles
}

export function catchGoblin() {
  const n = N();
  const g = n.goblin;
  if (!g || g.caught !== null) return;   // a second click while he is being caught does nothing (#245)
  partySay('GOBLIN_CAUGHT'); g.x = goblinX(g); g.caught = 0;   // he stays for his animation; the drops are rolled now, so a floor's end mid-animation loses nothing silently
  const den = n.floorMap === 'goblin', count = den ? T.GOBLIN_DEN_DROPS : T.GOBLIN_DROPS;
  const [lo, hi] = T.GOBLIN_SPILL_CLAMP;
  rollBattleDrops(n.floor, { count, minRare: true, at: T.GOBLIN_SPILL_DX.slice(0, count).map(dx => Math.max(lo, Math.min(hi, g.x + dx))), spill: T.GOBLIN_SPILL_AT, clamp: [lo, hi] });   // they spill from his sack, toward the party
  if (den) noiseAdd(T.GOBLIN_DEN_NOISE, 'game');
  toast(den ? 'Goblin caught! (it squeals)' : 'Goblin caught!', '#f2b84b'); sfx.goblinCatch();
}

export function useFeather(id: string) {
  if (N().phase === 'fallen') return;   // the party has fallen (#234): too late
  const downed = S.g.heroes.find(h => h.downed);
  if (!downed) { toast('Nobody is down.', '#a999bd'); return; }
  removeEntry(id);
  reviveHero(downed, T.FEATHER_REVIVE_PCT); partySay('REVIVE');
  toast(`${heroLabel(downed.id)} revived!`, '#ff7ab8'); sfx.revive();
}

/** The town portal opens only on the floor map, between floors (#258): every floor end is the "one more floor" call. */
export function canLeaveDungeon() { const n = N(); return n.location === 'dungeon' && n.phase === 'mapChoice' && !n.run?.oath && !stillOn(); }   // (tpStart, systems/townportal.ts, is the button's: the same rules, then the teleport; returnToTown is the arrival itself)

/** Into town: the dungeon cleared away (the portal's and Flee's way home). */
function leaveDungeon() {
  const n = N();
  if (n.ecl) n.ecl.fight = false;   // fled from the Eclipsed: he comes back when you next go down (E3, #536)
  clearCorpses(); n.location = 'town'; n.enemies = []; n.reserve = []; n.pack = null; n.door = null; n.entry = null; n.descend = null; n.paths = null; n.goblin = null; n.curio = null; n.curioAt = null; n.phase = 'walk';
}
setFleeLeave(leaveDungeon);
/** The town portal: the run is banked (#52, 1.4). */
export function returnToTown(shard = false) {
  const n = N();
  if (!shard && !canLeaveDungeon()) { toast(n.run?.oath ? "The Pilgrim's oath: no portal until the next boss is dead." : 'The portal opens between floors.', '#a999bd'); return; }
  n.clock += T.COST_TRAVEL_MIN;   // the floor's end already left its drops and landed its gold (floorEnd)
  bankRun();
  save();   // #243: banked is permanent: the gold, Souls and items the portal banked survive a reload (the night itself is not saved)
  leaveDungeon();
  toast('Back in town.', '#8fb3ff'); if (!n.tp) sfx.portal();   // (the teleport home has its own sounds, #309)
}

/** A run starts at the cathedral (#210), at floor 1 or an unlocked checkpoint (the town's floor picker; the portal that
 *  will take runs to the later levels is #212). The town's door animation plays before this (ui, main.ts). */
export function travelToDungeon(floor = S.g.startFloor) {
  const n = N();
  tpFinish();   // a run starting while the walk home is still on (a bot, the cathedral): the party is at the steps, no walk
  const start = S.g.checkpoints.includes(floor) ? floor : 1;
  n.clock += T.COST_TRAVEL_MIN;
  startRun(start);
  enterDungeon(start);
  toast(start === 1 ? `The ${CATHEDRAL_NAME}.` : `The ${placeOf(start)}: floor ${start}.`, '#8fb3ff');   // the place (#215)
}
/** The town's floor picker: floor 1 and every unlocked checkpoint. */
export function pickStartFloor(step: number) {
  const list = [...S.g.checkpoints].sort((a, b) => a - b);
  const i = Math.max(0, list.indexOf(S.g.startFloor));
  const was = S.g.startFloor;
  S.g.startFloor = list[Math.max(0, Math.min(list.length - 1, i + step))] ?? 1;
  if (S.g.startFloor !== was) sfx.uiTick(); else sfx.refuse();   // #192: a step on the dial, or the end of it
}

export { entryName };
