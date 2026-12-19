// Floors of rooms (#453; claude/loot-night-floor-rooms.md §1): the fights a floor by act (3, 4, 5, plus or minus 1, never under 2),
// boss floors pack, pack, the boss; the save's first floor three packs and its locked chest after the first fight (as before); an
// elite room never first; the stops (curio, chest, goblin) one each at most, on distinct walks; a path card's feature is one of the
// rooms; the boss fight is the last room; the pips' states.
// Run: npx tsx test/rooms.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { planCurios, floorFights, fightRoom } from '../src/systems/curios';
import { isBossBattle } from '../src/systems/dungeon';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
S.g = initialState(); S.g.day = 2; startNight();   // curios and chest rooms are Wednesday's since F5 (#487)
const n = N();
const fightsOf = () => (n.rooms ?? []).filter(r => r.t === 'pack' || r.t === 'elite' || r.t === 'boss');

// the save's first floor
n.floor = 1; S.g.curiosSeen = []; n.feature = null; n.floorMap = 'plain'; planCurios();
ok(fightsOf().length === 3 && fightsOf().every(r => r.t === 'pack') && n.rooms![1].t === 'chest' && n.rooms!.length === 4, `the save's first floor: three packs, the locked chest after the first (${n.rooms!.map(r => r.t)})`);
S.g.curiosSeen = ['shrine'];
// by act
for (const [floor, act] of [[2, 0], [7, 1], [12, 2]] as const) {
  const counts = new Set<number>(); let elitesFirst = 0, stopsOk = true, maxStops = 0;
  for (let i = 0; i < 400; i++) {
    n.floor = floor; n.feature = null; n.floorMap = 'plain'; planCurios();
    const f = fightsOf(); counts.add(f.length);
    if (f[0].t === 'elite') elitesFirst++;
    const stops = n.rooms!.filter(r => r.gap !== undefined), gaps = stops.map(r => r.gap!);
    if (new Set(gaps).size !== gaps.length || ['curio', 'chest', 'goblin'].some(t => stops.filter(r => r.t === t).length > 1)) stopsOk = false;
    if (n.rooms![0].gap !== undefined) stopsOk = false;
    maxStops = Math.max(maxStops, stops.length);
  }
  const want = T.FLOOR_FIGHTS[act], lo = Math.max(2, want - T.FLOOR_FIGHTS_SPREAD), hi = want + T.FLOOR_FIGHTS_SPREAD;
  ok([...counts].every(c => c >= lo && c <= hi) && counts.has(lo) && counts.has(hi), `floor ${floor} (act ${act + 1}): ${lo} to ${hi} fights (${[...counts].sort()})`);
  ok(elitesFirst === 0, `floor ${floor}: an elite room is never the first`);
  ok(stopsOk, `floor ${floor}: stops one each at most, on distinct walks, never before the first fight (up to ${maxStops} a floor)`);
}
// boss floors
for (let i = 0; i < 50; i++) { n.floor = 5; n.feature = null; n.floorMap = 'plain'; planCurios(); if (fightsOf().map(r => r.t).join() !== 'pack,pack,boss' || n.rooms!.some(r => r.t === 'chest' || r.t === 'goblin' || r.t === 'elite')) { ok(false, `a boss floor: ${n.rooms!.map(r => r.t)}`); break; } }
ok(true, 'a boss floor: pack, pack, the boss (a curio may stand between, no elite, chest or goblin)');
n.battleIdx = floorFights() - 1; n.curioFight = false; ok(isBossBattle() && fightRoom(n.battleIdx)!.t === 'boss', 'the boss fight is the last fight room');
n.battleIdx = 0; ok(!isBossBattle(), 'and the first is not');
// a path card's feature is one of the rooms
n.floor = 3; n.feature = 'elite'; n.floorMap = 'plain'; planCurios(); ok(fightsOf().some(r => r.t === 'elite'), 'the Elite Pack card: an elite room');
n.feature = 'chest'; planCurios(); ok(n.rooms!.some(r => r.t === 'chest') && n.curioPlan.length >= 1, 'the Locked Chest card: a chest room');
n.feature = 'shrine'; planCurios(); ok(n.rooms!.some(r => r.t === 'curio'), "a curio card: its curio's room");
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
