// The pack in the corridor (#118): enemies stand still and the party walks up to them. The pack is placed off the
// right edge once the walk has gone PACK_PLANT_SEC (loot on the floor no longer moves it, #189), comes in with the corridor,
// sees the party when its front enemy is in view ("!", a sound), and the fight starts when it is in position.
// Nothing attacks or can be hit meanwhile; the walk lasts about as long as before. npx tsx test/pack.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon, updateDungeon } from '../src/systems/dungeon';
import { queueAbility } from '../src/systems/battle';
import { ENEMY_SLOTS, POS_X } from '../src/core/arena';
import { updateDrops, takeDrop } from '../src/systems/loot';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
function fresh() {
  S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false; const n = N(); n.dog.next = 1e9; travelToDungeon(); n.curioPlan = [];
  for (let k = 0; k < 600 && n.phase === 'enter'; k++) updateDungeon(1 / 60);   // in by the cathedral's door first (#210, #211)
  return n;
}
const DT = 1 / 60;

// a fresh floor: the walk, then the pack is placed off the right edge
let n = fresh();
ok(n.phase === 'walk' && !n.pack, 'the floor starts with a walk, no pack yet');
let t = 0; while (!n.pack && t < 5) { updateDungeon(DT); t += DT; }
ok(!!n.pack && Math.abs(t - T.PACK_PLANT_SEC) < 0.05, `the pack is placed after ${t.toFixed(2)} s of walking`);
const p = n.pack!;
ok(p.front === Math.min(...n.enemies.map(e => ENEMY_SLOTS[e.slot].x)) && p.front + p.at >= T.PACK_ENTER_X, `its front enemy starts off the right edge (x ${p.front + p.at}, the area is 334 wide)`);
ok(n.enemies.length > 0 && n.enemies.every(e => ENEMY_SLOTS[e.slot].x + p.at >= T.PACK_ENTER_X) && p.spot < 0, 'every enemy stands off screen, not seen yet');
ok(n.phase === 'walk', 'the party keeps walking');
// they stand still: the gap closes exactly as fast as the corridor moves
const at0 = p.at, scroll0 = n.walkScroll; updateDungeon(0.1);
ok(Math.abs((at0 - n.pack!.at) - (n.walkScroll - scroll0) * 0.7) < 1e-6, 'the pack stands still: it comes in exactly with the corridor');
// nothing to hit yet
queueAbility(0, 1);
ok(n.enemies.every(e => e.hp === e.maxHp), 'no skill reaches it while it is coming up');
// it sees the party when its front enemy is in view
let spotAt = -1; t = 0;
while (n.phase === 'walk' && t < 10) { updateDungeon(DT); t += DT; if (spotAt < 0 && n.pack && n.pack.spot >= 0) spotAt = n.pack.front + n.pack.at; }
ok(spotAt > 0 && spotAt <= T.PACK_SPOT_X && spotAt > T.PACK_SPOT_X - 3, `"!" when the front enemy is in view (x ${spotAt.toFixed(0)})`);
ok(n.phase === 'battle' && !n.pack, 'in position, the fight starts');
const walkTotal = T.PACK_PLANT_SEC + (T.PACK_ENTER_X - ENEMY_SLOTS[0].x) / (T.PACK_PACE * 0.7);
ok(walkTotal > T.WALK_SEC - 0.5 && walkTotal < T.WALK_SEC + 1, `a walk with no loot lasts ${walkTotal.toFixed(1)} s (WALK_SEC was the old ${T.WALK_SEC} s)`);

// loot lying ahead (#189): nobody walks to it and the pack does not wait for it; the corridor carries it left
n = fresh();
const item = (id: string, rarity = 'common') => ({ kind: 'item', id, item: { id, name: id, slot: 'ring', rarity, ilvl: 1, affixes: [], value: 1, identified: true } }) as any;
n.floorLoot = [{ entry: item('a'), x: 420, t: 0 }, { entry: item('b'), x: 200, t: 0 }];
t = 0; while (!n.pack && t < 5) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(!!n.pack && Math.abs(t - T.PACK_PLANT_SEC) < 0.05, `loot ahead: the pack is placed on time all the same (${t.toFixed(2)} s)`);
while (n.phase === 'walk' && t < 15) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(n.phase === 'battle' && S.g.bag.length === 0, 'the fight starts with nothing picked up: the loot is yours to take');
// a common at the left edge gutters out; a rare stops just in front of the party and holds the walk until it is taken (#190)
n = fresh();
n.floorLoot = [{ entry: item('c'), x: T.LOOT_EDGE_X + 6, t: 0 }, { entry: item('r', 'rare'), x: T.LOOT_HOLD_X + 50, t: 0 }];
t = 0; while (n.floorLoot.some(l => l.entry.id === 'c') && t < 5) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(!n.floorLoot.some(l => l.entry.id === 'c') && n.lootGone.some(g => g.kind === 'gutter') && S.g.bag.length === 0, 'a common at the left edge is lost (it gutters out)');
while (!n.floorLoot[0]?.hold && t < 10) { updateDungeon(DT); updateDrops(DT); t += DT; }
const h = n.floorLoot[0]?.hold;
ok(!!h && h.max === T.LOOT_HOLD_SEC.rare && n.floorLoot[0].x === T.LOOT_HOLD_X && T.LOOT_HOLD_X > POS_X[0], `a rare stops at x ${T.LOOT_HOLD_X}, in front of the front hero (x ${POS_X[0]}), and holds the walk for ${h?.max} s`);
const sc0 = n.walkScroll, ph0 = n.phaseT; for (let k = 0; k < 60; k++) { updateDungeon(DT); updateDrops(DT); }
ok(n.walkScroll === sc0 && n.phaseT === ph0 && n.phase === 'walk', 'during the hold the floor and the party stand still');
ok(takeDrop('r') && !n.floorLoot.length && n.lootFlights.length === 1, 'a click takes it: it flies to the bag');
for (let k = 0; k < 60; k++) { updateDungeon(DT); updateDrops(DT); }
ok(n.walkScroll > sc0 && S.g.bag.some(e => e.id === 'r'), 'the walk resumes; it lands in the bag');
// left there, it sinks when its time runs out
n = fresh(); S.g.bag = [];
n.floorLoot = [{ entry: item('l', 'legendary'), x: T.LOOT_HOLD_X + 2, t: 0 }];
t = 0; while (n.floorLoot.length && t < 30) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(!n.floorLoot.length && n.lootGone.some(g => g.kind === 'sink') && !S.g.bag.length && t > T.LOOT_HOLD_SEC.legendary - 0.1, `a legendary left at the edge sinks after ${t.toFixed(1)} s; the toast says what was lost`);
ok(n.toasts.some(x => x.text === 'Lost: l.'), 'the feed: "Lost: [name]."');

// a curio: the pack waits until the curio would be gone by the time it arrives
n = fresh(); n.curioPlan = [0];
t = 0; while (n.phase !== 'curio' && t < 10) { updateDungeon(DT); t += DT; }
ok(n.phase === 'curio' && !n.pack, 'at a curio: no pack yet');
n.curio = null; n.phase = 'walk'; n.curioAt!.passed = true; n.phaseT = 0;
let seen = false; t = 0;
while (n.phase === 'walk' && t < 15) { updateDungeon(DT); t += DT; if (n.pack && n.curioAt && !seen) { seen = true; ok(n.curioAt.x < T.CURIO_GONE_X + n.pack.at + 1, 'placed while the curio passes behind, but it is off screen by the time the pack arrives'); } }
ok(n.phase === 'battle' && !n.curioAt, 'the curio is gone when the fight starts');

// after a fight (#190): the party stays while loot lies there, goes on soon once it is taken; no loot, a short stop
const { updateBattle } = await import('../src/systems/battle');
function won(loot: boolean) {
  const m = fresh(); t = 0; while (m.phase === 'walk' && t < 10) { updateDungeon(DT); t += DT; }
  m.enemies.forEach(e => { e.hp = 0; }); updateDungeon(DT);
  m.floorLoot = loot ? [{ entry: item('w1'), x: 220, t: 0 }] : []; m.floorGold = [];   // the fight's own drops replaced by one, or none (its gold too, #219)
  return m;
}
n = won(true);
ok(n.phase === 'walk' && n.linger > 0, `a fight won with loot on the floor: the party stays (${n.linger.toFixed(1)} s)`);
let s0 = n.walkScroll; t = 0; while (n.walkScroll === s0 && t < 10) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(Math.abs(t - T.LOOT_LINGER_SEC) < 0.1, `...for ${t.toFixed(2)} s with the loot left lying there`);
n = won(true); for (let k = 0; k < 30; k++) { updateDungeon(DT); updateDrops(DT); }
takeDrop('w1'); s0 = n.walkScroll; t = 0; while (n.walkScroll === s0 && t < 10) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(t <= T.LOOT_LINGER_EMPTY_SEC + 0.05, `...taken, it goes on ${t.toFixed(2)} s later`);
n = won(false); s0 = n.walkScroll; t = 0; while (n.walkScroll === s0 && t < 10) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(t <= T.LOOT_LINGER_EMPTY_SEC + 0.05, `no loot: a ${t.toFixed(2)} s stop`);
n = won(false); n.floorGold = [{ id: 1, x: 220, amount: 3, t: 0 }]; s0 = n.walkScroll; t = 0; while (n.walkScroll === s0 && t < 10) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(Math.abs(t - T.LOOT_LINGER_SEC) < 0.1, `gold on the floor holds the party too (#219): ${t.toFixed(2)} s`);
void updateBattle;

// the floor's last fight: the walk out, no pack
n = fresh(); n.battleIdx = T.BATTLES_PER_FLOOR;
t = 0; while (n.phase === 'walk' && t < 10) { updateDungeon(DT); t += DT; }
ok(!n.pack && n.phase !== 'battle', `after the last fight: the walk out (${n.phase})`);
// ...with loot on the floor (#189): the door comes up on time all the same; where it stops, a rare still lying there
// gets its hold and the march out waits for it; a common stays behind with the floor
n = fresh(); n.battleIdx = T.BATTLES_PER_FLOOR;
n.floorLoot = [{ entry: item('dc'), x: 300, t: 0 }, { entry: item('dr', 'rare'), x: 320, t: 0 }];
t = 0; while (!n.door && t < 5) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(!!n.door && t < T.DOOR_PLANT_SEC + 0.05, `loot on the floor: the door comes up after ${t.toFixed(2)} s as normal`);
while (n.phase === 'walk' && !n.floorLoot.some(l => l.hold) && t < 20) { updateDungeon(DT); updateDrops(DT); t += DT; }
ok(n.door!.x === T.DOOR_X && n.floorLoot.find(l => l.entry.id === 'dr')?.hold && n.phase === 'walk', 'the door stops; the rare on the floor gets its hold, the march out waits');
ok(takeDrop('dr'), '...taken');
for (let k = 0; k < 30; k++) { updateDungeon(DT); updateDrops(DT); }
ok(n.phase === 'exit', '...and the party marches out; the common stays behind');

// no town portal mid-floor (#258): it opens only on the floor map, between floors
n = fresh(); t = 0; while (!n.pack && t < 5) { updateDungeon(DT); t += DT; }
const { returnToTown, canLeaveDungeon } = await import('../src/systems/dungeon');
const pk = N().pack;
returnToTown(); ok(N().location === 'dungeon' && N().pack === pk && !!pk && !canLeaveDungeon(), 'mid-floor the portal is refused: still in the dungeon, the pack still coming');
N().phase = 'mapChoice'; ok(canLeaveDungeon(), 'on the floor map it opens');
N().run!.oath = true; ok(!canLeaveDungeon(), "but not under the Pilgrim's oath"); N().run!.oath = false;
returnToTown(); ok(N().location === 'town' && !N().pack && N().enemies.length === 0, 'the portal home clears the floor');

console.log(fail ? `${fail} FAILED` : 'PASS');
process.exit(fail ? 1 : 0);
