// The first drop and the first equip, staggered (P1, #525; claude/loot-night-first-drop-pacing.md). Monday's first pack holds every
// drop and pile of gold until its last kill (rolled as ever and thrown away: the random stream does not move), the last kill drops its
// own roll and the placed item that upgrades Dutch; a wipe in the pack resets the hold. The step engine: nothing opens within
// STEP_GAP_SEC of the last step ending; `loot` opens FIRST_DROP_BEAT_SEC after the drop lands; `gear` opens GEAR_STEP_DELAY_SEC of
// game time after the pickup at the first calm moment, and never shows if the item is equipped (any route) or gone before then.
// Run: npx tsx test/firstpack.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { spawnBattle, updateBattle } from '../src/systems/battle';
import { genItem, itemEntry, packHoldReset } from '../src/systems/loot';
import { upgradesHero } from '../src/systems/boys';
import { equipItemOn } from '../src/systems/bag';
import { ENEMY_SLOTS } from '../src/core/arena';
import { setTutLive, tutCur, tutDid, tutReset, updateTutorial, banked, tutLog, tutGearPick, tutNow, setTutHand, tut } from '../src/systems/tutorial';
import { TUT } from '../src/data/tutorial';
import '../src/systems/tutwatch';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
let st = 1;
const seed = (s: number) => { st = s >>> 0; Math.random = () => { st = (st + 0x6D2B79F5) >>> 0; let t = Math.imul(st ^ (st >>> 15), st | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const night = (day = 0) => {
  S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.location = 'dungeon'; n.floor = 1; n.phase = 'battle'; n.floorLoot = []; n.floorGold = [];
  return n;
};
/** Kill the pack one enemy at a time through the real battle loop; the floor after each kill. */
function killPack(n: ReturnType<typeof N>, max = 30) {
  const after: { loot: number; gold: number; res: string | null; slot: number }[] = [];
  for (let k = 0; k < max; k++) {
    const e = n.enemies.find(x => x.hp > 0); if (!e) break;
    e.hp = 0;
    const res = updateBattle(0.001);
    after.push({ loot: n.floorLoot.length, gold: n.floorGold.length, res, slot: e.slot });
    if (res === 'victory') break;
  }
  return after;
}
const dutch = () => S.g.heroes.find(h => h.id === 'knight')!;

// ---- the hold, through the real battle loop (12 seeds)
let heldAll = true, lastOk = true, goldOk = true, itemOk = true, atOk = true, packSize = 0;
for (let s = 1; s <= 12; s++) {
  seed(s); const n = night(0); spawnBattle(1, false, false); packSize = n.enemies.length;
  const held = !!n.packHold;
  const r = killPack(n);
  heldAll = heldAll && held && r.length === packSize && r.slice(0, -1).every(x => x.loot === 0 && x.gold === 0);   // nothing on the floor before the last kill
  const last = r[r.length - 1];
  lastOk = lastOk && last.res === 'victory';
  const items = n.floorLoot.filter(l => l.entry.kind === 'item');
  itemOk = itemOk && items.some(l => l.entry.kind === 'item' && upgradesHero(dutch(), l.entry.item));   // the placed item, guaranteed
  const x = ENEMY_SLOTS[last.slot].x;
  atOk = atOk && items.some(l => Math.abs(l.x - x) <= 12);   // it lands where the last enemy died
  goldOk = goldOk && n.floorGold.every(g => Math.abs(g.x - (ENEMY_SLOTS[last.slot].x - 9)) <= 6);   // any gold on the floor is the last kill's own
}
ok(packSize === 5, `Monday's first pack is 5 enemies (${packSize})`);
ok(heldAll, 'the first four kills drop nothing: no item, no gold, no pillar (12 seeds)');
ok(lastOk && itemOk, 'the last kill drops the item that upgrades Dutch (12 seeds)');
ok(atOk, 'it lands where the last enemy died');
ok(goldOk, 'gold on the floor afterwards is the last kill only');

// ---- the next pack is an ordinary one
{
  seed(3); const n = night(0); spawnBattle(1, false, false); killPack(n);
  ok(n.packHold?.done === true, 'the hold is done after the last kill');
  n.floorLoot = []; n.floorGold = [];
  let any = 0; for (let s = 1; s <= 30; s++) { seed(s); n.enemies = []; n.reserve = []; n.floorLoot = []; spawnBattle(1, false, false); killPack(n); any += n.floorLoot.length; }
  ok(any > 0, `later packs drop as ever (${any} items in 30 packs, none held back)`);
  ok(!!n.packHold?.done, 'and they are not held');
}

// ---- late arrivals count: a Swarming floor brings 8, the last kill is the 8th
{
  seed(5); const n = night(0); n.cond = 'swarm'; spawnBattle(1, false, false);
  ok(n.enemies.length + n.reserve.length === 8, `Swarming: 8 in the pack, ${n.reserve.length} wait off screen`);
  const r = killPack(n);
  ok(r.length === 8 && r.slice(0, -1).every(x => x.loot === 0 && x.gold === 0) && r[7].loot > 0, `nothing before the 8th kill (${r.map(x => x.loot).join(' ')})`);
}

// ---- a wipe in the pack resets the hold
{
  seed(7); const n = night(0); spawnBattle(1, false, false);
  const e = n.enemies[0]; e.hp = 0; updateBattle(0.001);
  ok(n.placed === true && !!n.packHold && !!n.packHold.item, 'a kill in: the item is generated and held');
  packHoldReset();
  ok(!n.packHold && n.placed === false, 'a wipe resets it');
  n.enemies = []; n.reserve = []; spawnBattle(1, false, false);
  const r = killPack(n);
  ok(!!n.packHold && r.length === 5 && r.slice(0, -1).every(x => x.loot === 0) && n.floorLoot.some(l => l.entry.kind === 'item'), 'the next pack runs the rule again and drops its item at the end');
}
{   // a wipe after the release changes nothing
  seed(8); const n = night(0); spawnBattle(1, false, false); killPack(n); const had = n.floorLoot.length; packHoldReset();
  ok(n.packHold?.done === true && n.placed === true && n.floorLoot.length === had, 'a wipe after the last kill does not reset anything');
}
// ---- who is held: Tuesday, a later floor and a boss are ordinary
{ seed(2); const n = night(1); spawnBattle(1, false, false); ok(!n.packHold, 'Tuesday: no hold'); }
{ seed(2); const n = night(0); n.floor = 5; spawnBattle(5, false, false); ok(!n.packHold, 'Monday, floor 5: no hold'); }
{ seed(2); const n = night(0); spawnBattle(1, true, false); ok(!n.packHold, 'a boss: no hold'); }

// ---- the step engine
setTutLive(true);
let hand = false;
setTutHand(() => hand);   // an item lifted in his hand (main.ts: a bag drag in progress)
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 20); i++) updateTutorial(0.05); };
const cur = () => tutCur()?.id ?? '';
const engineNight = () => {
  const n = night(0); n.phase = 'walk'; n.enemies = []; n.apt.lastVisitEnd = 1e9; n.turn = null; n.dog.next = 1e9;
  tutReset(); for (const id of Object.keys(TUT)) if (id !== 'loot' && id !== 'gear') tutDid(id);   // every other step banked: only these two run
  run(T.TUT_AFTER_SCENE_SEC + 0.2);
  return n;
};
const land = (n: ReturnType<typeof N>) => { const it = genItem(1, 0); n.floorLoot.push({ entry: itemEntry(it), x: 200, t: 0 }); return it; };
const firstShow = (id: string, max: number) => { for (let t = 0; t < max; t += 0.05) { if (cur() === id) return t; run(0.05); } return cur() === id ? max : null; };

{   // loot: FIRST_DROP_BEAT_SEC after the landing
  const n = engineNight(); land(n);
  run(T.FIRST_DROP_BEAT_SEC - 0.2); ok(cur() === '', `loot waits for its beat (${(T.FIRST_DROP_BEAT_SEC - 0.2).toFixed(1)} s after the landing: nothing)`);
  const at = firstShow('loot', 1); ok(cur() === 'loot' && at != null && at <= 0.4, `...and opens ${T.FIRST_DROP_BEAT_SEC} s after the landing`);
}
{   // loot never opens within STEP_GAP_SEC of the last step (the pack killed inside 2 s of `skills` ending; `flow` stands in for it: skills' own test needs a fight)
  const n = engineNight(); tutReset(); for (const id of Object.keys(TUT)) if (id !== 'loot' && id !== 'gear' && id !== 'flow') tutDid(id);
  tut('flow'); run(0.2); ok(cur() === 'flow', 'a step is open'); tutDid('flow');
  const ended = tutNow(); land(n); run(T.FIRST_DROP_BEAT_SEC + 0.1);
  ok(cur() === '', `the drop landed with a step only just done: the beat is up but the gap is not (${(tutNow() - ended).toFixed(1)} s): nothing`);
  firstShow('loot', 3); const opened = tutNow();
  ok(cur() === 'loot' && opened - ended >= T.STEP_GAP_SEC - 0.06, `loot opens ${(opened - ended).toFixed(2)} s after skills ended (at least ${T.STEP_GAP_SEC})`);
}
{   // gear: 5 s of game time after the pickup, then at the first calm moment
  const n = engineNight(); const it = land(n); S.g.bag.push(itemEntry(it)); tutDid('loot');
  const p0 = tutNow(); tutGearPick(it.id);
  run(T.GEAR_STEP_DELAY_SEC - 0.3); ok(cur() === '', `gear does not open before ${T.GEAR_STEP_DELAY_SEC} s`);
  run(0.6); ok(cur() === 'gear', `...it opens at ${(tutNow() - p0).toFixed(2)} s, calm`);
  const e = tutLog.length;
  tutDid('gear'); const l = tutLog[tutLog.length - 1];
  ok(tutLog.length === e + 1 && l.id === 'gear' && l.from != null && l.at != null, `the log: pickup ${l.from} s, opened ${l.at} s${l.wait ? `, waited for ${l.wait}` : ''}`);
}
{   // gear in a fight: it waits for the fight to end, then the gap
  const n = engineNight(); const it = land(n); S.g.bag.push(itemEntry(it)); tutDid('loot');
  n.phase = 'battle'; n.enemies = [{ hp: 10, maxHp: 10 } as never];
  tutGearPick(it.id); run(T.GEAR_STEP_DELAY_SEC + 6); ok(cur() === '', 'a fight on at 5 s and after: gear waits');
  n.enemies = []; n.phase = 'walk'; const e0 = tutNow(); run(T.STEP_GAP_SEC - 0.4); ok(cur() === '', 'the fight is over: it waits the gap');
  firstShow('gear', 2); ok(cur() === 'gear' && tutNow() - e0 >= T.STEP_GAP_SEC - 0.1, `...then opens (${(tutNow() - e0).toFixed(2)} s after the fight)`);
}
{   // gear while an item is in his hand
  const n = engineNight(); const it = land(n); S.g.bag.push(itemEntry(it)); tutDid('loot');
  hand = true; tutGearPick(it.id); run(T.GEAR_STEP_DELAY_SEC + 3); ok(cur() === '', 'an item in his hand: gear waits'); hand = false; firstShow('gear', 1); ok(cur() === 'gear', 'let go of it: it opens'); void n;
}
{   // equipped by the real function inside the 5 s: banked, never shown
  const n = engineNight(); const dw = dutch(); let it = genItem(1, 0); for (let i = 0; i < 80 && !upgradesHero(dw, it); i++) it = genItem(1, 0);
  S.g.bag.push(itemEntry(it)); tutDid('loot'); tutGearPick(it.id); run(2);
  const went = equipItemOn(it.id, 0); ok(went, 'the equip went through');
  run(T.GEAR_STEP_DELAY_SEC + 3); ok(cur() === '' && banked('gear'), 'equipped inside the 5 s (right-click, drag and the buttons all end in equipItemOn): gear is banked, never shown'); void n;
}
{   // gone by any other way (dropped, sold, trashed): banked too
  const n = engineNight(); const it = genItem(1, 0); S.g.bag.push(itemEntry(it)); tutDid('loot'); tutGearPick(it.id); run(1);
  S.g.bag = S.g.bag.filter(e => e.id !== it.id); run(T.GEAR_STEP_DELAY_SEC + 3);
  ok(cur() === '' && banked('gear'), 'the item left the bag another way: gear is banked silently'); void n;
}
{   // after the delay it can still be done by hand once open: equipping while open ends it as always
  const n = engineNight(); const dw = dutch(); let it = genItem(1, 0); for (let i = 0; i < 80 && !upgradesHero(dw, it); i++) it = genItem(1, 0);
  S.g.bag.push(itemEntry(it)); tutDid('loot'); tutGearPick(it.id); run(T.GEAR_STEP_DELAY_SEC + 0.5); ok(cur() === 'gear', 'open after the delay');
  equipItemOn(it.id, 0); run(0.2); ok(cur() === '' && banked('gear'), 'equipping with it open ends it as always'); void n;
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
