// Curios (#169, #170). A curio's timed action needs your eyes: look away while its bar fills (Excel, mid alt-tab, the
// monitor off) and it fails, nothing from it, and its trap springs: the locked chest jams and its alarm brings a pack;
// the Abbot wakes and his tithe is lost. Where they stand: at most one a floor, on CURIO_FLOOR_CHANCE of floors (a path
// card's always), never the floor's first thing; a new game's first floor has the locked chest after the first fight.
// npx tsx test/curiorisk.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon, updateDungeon } from '../src/systems/dungeon';
import { planCurios, approachCurio, startCurio, chooseCurio, updateCurio } from '../src/systems/curios';
import { FEATURES } from '../src/data/routes';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
function fresh(seen: string[] = ['shrine']) { S.g = initialState(); S.g.day = 5;   /* O3: curios are Tuesday's */ S.g.realLifeOff = true; S.g.curiosSeen = seen; startNight(); S.g.howto = false; const n = N(); n.dog.next = 1e9; travelToDungeon(); return n; }
const bagN = () => S.g.bag.length + N().floorLoot.length + N().dropQueue.length;

// where they stand
let n = fresh();
const slots: Record<number, number> = {};
let floors = 0, with1 = 0, more = 0, first = 0;
for (let i = 0; i < 4000; i++) {
  n.floor = 2 + (i % 20); n.feature = null; planCurios(); floors++;
  const cur = (n.rooms ?? []).filter(r => r.t === 'curio').map(r => r.gap!);   // #453: the curio's room (a chest room is the locked chest's)
  if (cur.length) with1++;
  if (cur.length > 1) more++;
  if (cur.includes(0)) first++;
  for (const k of cur) slots[k] = (slots[k] ?? 0) + 1;
}
const share = with1 / floors;
ok(Math.abs(share - T.CURIO_FLOOR_CHANCE) < 0.03, `a curio on ${(share * 100).toFixed(1)}% of floors (CURIO_FLOOR_CHANCE ${T.CURIO_FLOOR_CHANCE})`);
ok(more === 0, 'never two on a floor');
ok(first === 0, 'never the floor\'s first thing (no curio before the first fight)');
ok([1, 2, 3].every(k => (slots[k] ?? 0) > 0.25 * with1 / 5), `after any fight, the last one's walk to the door too (#453: floors of rooms): ${JSON.stringify(slots)}`);
const feat = Object.keys(FEATURES).find(k => (FEATURES as any)[k].curio);
if (feat) {
  let all = true;
  for (let i = 0; i < 200; i++) { n.feature = feat as any; planCurios(); const cur = (n.rooms ?? []).filter(r => r.t === 'curio'); all = all && cur.length === 1 && cur[0].gap! > 0; }
  ok(all, `a path card that promises one (${feat}) always has it, still not first`);
}
// a new game's first floor
n = fresh([]);
ok(n.floor === 1 && n.curioPlan.length === 1 && n.curioPlan[0] === 1, `a new game's first floor: one, after the first fight ${JSON.stringify(n.curioPlan)}`);
n.battleIdx = 1; approachCurio();
ok(n.curioAt?.id === 'strongbox', 'it is the locked chest');
n = fresh(['strongbox']);
let firstAgain = 0;
for (let i = 0; i < 200; i++) { n.floor = 1; n.feature = null; planCurios(); if (n.curioPlan[0] === 1 && n.curioPlan.length === 1) firstAgain++; }
ok(firstAgain < 200 * 0.25, `once a curio has been met, floor 1 is like any other (${firstAgain}/200 with one after the first fight)`);

// the locked chest: watched, it opens
function atChest(id: string) {
  const n = fresh(); n.enemies = []; n.floorLoot = []; n.battleIdx = 1;
  n.curioAt = { id, x: T.CURIO_STOP_X, passed: false }; startCurio();
  return n;
}
n = atChest('strongbox'); let b0 = bagN();
chooseCurio('pick');
for (let t = 0; t < T.CURIO_PICK_SEC + 0.5; t += 0.1) updateCurio(0.1);
ok(n.phase !== 'battle' && bagN() - b0 >= T.CURIO_BOX_DROPS, `watched: the lock gives, the chest pays (${bagN() - b0} drops)`);
// ...alt-tab while picking: it jams, the alarm brings a pack, nothing from the chest
n = atChest('strongbox'); b0 = bagN();
chooseCurio('pick');
for (let t = 0; t < 2; t += 0.1) updateCurio(0.1);
n.monitor = 'excel';
updateCurio(0.1);
ok(n.phase === 'battle' && n.curioFight === 'alarm' && n.enemies.some(e => e.hp > 0) && !n.curio, `alt-tab mid-pick: the lock jams, the alarm brings a pack (${n.enemies.length} enemies)`);
ok(bagN() === b0, '...and the chest gave nothing');
ok(n.curioAt?.passed === true && !n.curioAt?.done, '...it stays shut where it stands');
const idx = n.battleIdx;
n.monitor = 'rpg';
n.enemies.forEach(e => { e.hp = 0; }); n.reserve = [];
for (let i = 0; i < 30 && n.phase === 'battle'; i++) updateDungeon(0.1);
ok(n.phase === 'walk' && !n.curioFight && n.battleIdx === idx, 'the alarm\'s pack down: the walk goes on, not one of the floor\'s fights');
// ...mid alt-tab counts too, and the monitor she switched off
n = atChest('strongbox'); chooseCurio('pick'); n.switching = { to: 'excel', t: 0.2, max: 0.2 }; updateCurio(0.1);
ok(n.curioFight === 'alarm', 'pressing Tab mid-pick is enough');

// the Abbot: alt-tab while sneaking, he wakes and his tithe is lost even when he falls
n = atChest('troll'); b0 = bagN();
chooseCurio('sneak');
for (let t = 0; t < 1; t += 0.1) updateCurio(0.1);
n.monitor = 'excel'; updateCurio(0.1);
ok(n.phase === 'battle' && n.curioFight === 'woken', 'alt-tab mid-sneak: the Abbot wakes');
n.monitor = 'rpg';
n.enemies.forEach(e => { e.hp = 0; }); n.reserve = [];
for (let i = 0; i < 30 && n.phase === 'battle'; i++) updateDungeon(0.1);
ok(n.phase === 'walk' && bagN() - b0 < T.CURIO_TROLL_DROPS, `...he falls, and his tithe is lost (${bagN() - b0} drops: his own at most, not the tithe's ${T.CURIO_TROLL_DROPS})`);
// ...chosen as a fight, the tithe is still his to give
n = atChest('troll'); b0 = bagN();
chooseCurio('fight');
n.enemies.forEach(e => { e.hp = 0; }); n.reserve = [];
for (let i = 0; i < 30 && n.phase === 'battle'; i++) updateDungeon(0.1);
ok(bagN() - b0 >= T.CURIO_TROLL_DROPS, `fought on purpose: the tithe drops (${bagN() - b0})`);

console.log(fail ? `${fail} FAILED` : 'all passed');
process.exit(fail ? 1 : 0);
