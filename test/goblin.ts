// The loot goblin (#245): his time on screen by floor, the catch (the escape freezes, no second catch, the drops spill
// inside the floor), what a floor's end mid-animation does, and an escape that still escapes. npx tsx test/goblin.ts
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { S, N, initialState } = await import('../src/core/state');
const { T } = await import('../src/config/tuning');
const { startNight } = await import('../src/systems/night');
const { travelToDungeon, updateDungeon, catchGoblin, debugEndFloor } = await import('../src/systems/dungeon');
const { updateDrops, landed, takeDrop } = await import('../src/systems/loot');
const { spawnGoblin, goblinMult, goblinDur, goblinX } = await import('../src/systems/goblin');

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a: number, b: number, e: number) => Math.abs(a - b) <= e;
const DT = 1 / 60;
function fresh(floor = 1) {
  S.g = initialState(); S.g.day = 1; S.g.realLifeOff = true; startNight(); /* Tuesday: Noise is on (O4) */ S.g.howto = false; travelToDungeon();
  const n = N(); n.floor = floor; n.phase = 'walk'; n.linger = 1e9; n.pack = null; n.enemies = []; n.reserve = []; n.curioPlan = [];   // the party stands for loot: nothing else happens
  n.goblin = null; n.floorLoot = []; return n;
}
const run = (sec: number) => { for (let t = 0; t < sec; t += DT) { updateDungeon(DT); updateDrops(DT); } };
const toasted = (s: string) => N().toasts.some(x => x.text.includes(s));

// his time on screen: floors 1, 5, 10, 13 and 30; the cap holds
const table: [number, number][] = [[1, 6.0], [5, 5.0], [10, 4.14], [13, 3.75], [30, 3.75]];
for (const [floor, want] of table) {
  const n = fresh(floor); spawnGoblin(); const dur = n.goblin!.dur;
  S.g.heroes.forEach(h => { h.hp = 1e9; }); n.lastStand = 1e9;   // Last Stand as well: Haven (#318) caps HP at max, and enemies hit harder; the walk to a fight is short now (C2, #279): a floor-30 pack would kill the party before he leaves
  let t = 0; while (n.goblin && t < 10) { run(DT); t += DT; }
  ok(near(dur, want, 0.01) && near(t, want, 0.05), `floor ${floor}: on screen ${t.toFixed(2)} s (dur ${dur.toFixed(2)}, want ${want})`);
}
ok(goblinMult(13) === T.GOBLIN_SPEED_MAX && goblinMult(30) === T.GOBLIN_SPEED_MAX && goblinMult(99) === T.GOBLIN_SPEED_MAX, 'the speed multiplier is capped at x1.6');
ok(goblinDur(99) >= 3.5, `never under 3.5 s (deepest ${goblinDur(99).toFixed(2)} s)`);
{ const n = fresh(10); spawnGoblin(); n.floor = 1; run(1); ok(near(n.goblin!.dur, goblinDur(10), 1e-9), 'his time is fixed at spawn: the floor changing under him does not change it'); }

// he crosses the screen in a straight line, x 320 to x -10, at a steady speed
{ const n = fresh(5); spawnGoblin(); const g = n.goblin!;
  ok(near(goblinX(g), 320, 1e-9), 'he starts at x 320');
  run(g.dur / 2); ok(near(goblinX(g), 320 - T.GOBLIN_RUN_PX / 2, 2), `halfway at x ${goblinX(g).toFixed(0)}`);
  run(g.dur / 2 - 0.05); ok(near(goblinX(g), -10, 4), `and off the left edge at x ${goblinX(g).toFixed(0)}`); }

// an escape still escapes
{ const n = fresh(1); spawnGoblin(); for (let t = 0; t < 6.2; t += DT) { n.linger = 1e9; run(DT); }   // the party stands still all the way: an empty floor cuts its wait short, and a fight's own drop is not his (#526)
  ok(n.goblin === null && toasted('escaped') && n.floorLoot.length === 0, 'an escape still escapes (toast, nothing dropped)'); }

// a catch: the escape stops, the drops are rolled now, a second click does nothing, he stays for the animation
{ const n = fresh(5); spawnGoblin(); run(2); const g = n.goblin!, t0 = g.t, x0 = goblinX(g);
  catchGoblin();
  ok(g.caught === 0 && n.floorLoot.length === T.GOBLIN_DROPS, `caught: ${n.floorLoot.length} drops rolled at the click`);
  ok(near(g.x, x0, 1e-9) && near(goblinX(g), x0, 1e-9), 'he stays where the click left him');
  const noise = n.noise; catchGoblin(); catchGoblin();
  ok(n.floorLoot.length === T.GOBLIN_DROPS && g.caught === 0 && n.noise === noise, 'a second click while he is caught does nothing');
  run(T.GOBLIN_CATCH_SEC * 0.5);
  ok(n.goblin === g && g.t === t0 && !toasted('escaped'), `mid-animation: the escape timer stopped (t ${g.t.toFixed(2)}), no escape toast`);
  ok(near(g.caught!, T.GOBLIN_CATCH_SEC * 0.5, 0.05), `his catch clock runs (${g.caught!.toFixed(2)} s)`);
  run(T.GOBLIN_CATCH_SEC); ok(n.goblin === null && !toasted('escaped'), `after ${T.GOBLIN_CATCH_SEC} s he is gone, and did not escape`);
  ok(n.floorLoot.length === T.GOBLIN_DROPS, 'his drops are still on the floor'); }

// drops spill inside the floor (24 to 300), from him toward the party; each leaves at its delay and can be taken once landed
for (const [label, at] of [['x 10', 310 / T.GOBLIN_RUN_PX], ['x 315', 5 / T.GOBLIN_RUN_PX]] as [string, number][]) {
  const n = fresh(1); spawnGoblin(); const g = n.goblin!; g.t = at * g.dur;
  const gx = goblinX(g); catchGoblin();
  const xs = n.floorLoot.map(l => l.x);
  ok(xs.every(x => x >= T.GOBLIN_SPILL_CLAMP[0] && x <= T.GOBLIN_SPILL_CLAMP[1]), `caught at ${label} (x ${gx.toFixed(0)}): drops at ${xs.map(x => x.toFixed(0)).join(', ')} are inside [24, 300]`);
  ok(n.floorLoot.map(l => l.spill).join() === T.GOBLIN_SPILL_AT.join(), 'with the spill delays 0.30, 0.55, 0.80'); }
{ const n = fresh(1); S.g.bagSize = 20; spawnGoblin(); n.goblin!.t = 1; catchGoblin();
  const l0 = n.floorLoot[0], id = l0.entry.id;
  ok(!landed(l0) && !takeDrop(id), 'a drop still in the air cannot be taken');
  ok(!takeDrop(null), 'nor with Space');
  run(l0.spill! + T.GOBLIN_SPILL_FLY + 0.05);
  ok(landed(l0) && takeDrop(id), 'once it lands it can'); }
// she watches TV (x1), so the bar takes the Den's Noise whole (#445)
{ const n = fresh(1); n.floorMap = 'goblin'; n.turn = null; Object.assign(n.apt, { activity: 'tv', room: 'living', moving: 0, asleep: false }); spawnGoblin(); catchGoblin(); const xs = n.floorLoot.map(l => l.x);
  ok(xs.length === T.GOBLIN_DEN_DROPS && n.noise >= T.GOBLIN_DEN_NOISE && toasted('squeals'), 'the Goblin Den: two drops, Noise, the squeal'); }

// he stands on the floor: the walk carries him left like a drop
{ const n = fresh(1); spawnGoblin(); n.goblin!.t = 2; catchGoblin(); const x0 = n.goblin!.x;
  n.linger = 0; n.phase = 'walk'; n.battleIdx = 0; n.pack = null; n.curioPlan = []; n.walkScroll = 0;
  for (let t = 0; t < 0.5 && n.goblin && n.phase === 'walk'; t += DT) { updateDungeon(DT); }
  ok(n.goblin !== null && n.goblin.x < x0 - 3, `a caught goblin scrolls with the floor (x ${x0.toFixed(0)} to ${n.goblin?.x.toFixed(0)})`); }

// the floor ending mid-animation: the drops are Left behind (nothing is lost silently), he is gone (the town portal is
// only on the floor map since #258, so the floor's end is the way off it)
{ const n = fresh(3); spawnGoblin(); n.goblin!.t = 1; catchGoblin(); run(0.4);
  const rare = n.floorLoot.length;
  debugEndFloor();
  ok(N().goblin === null && N().floorLoot.length === 0 && rare === T.GOBLIN_DROPS, 'the floor ends mid-animation: he is gone, the floor is cleared');
  ok(toasted('Left behind'), 'and the drops that mattered say "Left behind"'); }
{ const n = fresh(3); spawnGoblin(); n.goblin!.t = 1; catchGoblin();
  ok(n.floorLoot.length === T.GOBLIN_DROPS && n.floorLoot.every(l => !landed(l)), 'the drops are rolled at the click (all of them already on the floor), not at the spill beats'); }

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
