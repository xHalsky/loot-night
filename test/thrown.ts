// The Gaoler throws you out (#256; docs/design/dungeon.md "Wipes"; claude/loot-night-gaoler-gate.md 6). The rules:
//   - before his first kill a wipe on floor 3 and on floor 5 keeps worn gear found this run (banked), loses the bag's run items
//     and the gold, keeps the Souls; the scene is his; after his kill a wipe is the plain respawn and still keeps worn run gear (#504)
//   - his first kill: his mercy off (saved), his last words, the feed line once, the first-kill still queued and played at the
//     floor's end (before the map), the map's away pick waiting under it; a still away from the screen is held, then plays
//   - the first scene's script is fixed until one is watched through; the pools never repeat a line twice in a row
//   - the still component: a dummy third entry plays with no code change
// Run: npx tsx test/thrown.ts
const store = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
(globalThis as any).performance ??= { now: () => Date.now() };
const { T } = await import('../src/config/tuning');
const { S, N, initialState } = await import('../src/core/state');
const { startNight } = await import('../src/systems/night');
const { genItem } = await import('../src/systems/loot');
const { travelToDungeon, updateDungeon, updateMapAway, debugEndFloor } = await import('../src/systems/dungeon');
const { spawnBattle } = await import('../src/systems/battle');
const { updateFallen, skipFallen, fallenSkippable, beatsOf, thrownBeats, pressFallen, thrownWaits } = await import('../src/systems/fallen');
const { setReadBot } = await import('../src/systems/readwait');
const { gaolerMercy } = await import('../src/systems/run');
const { updateStills, queueStill, startQueuedStill, gaolerFirstKill, skipStill, stillWaits } = await import('../src/systems/stills');
const { STILLS } = await import('../src/data/stills');
const { THROWN_FIRST, THROWN_POOLS, GAOLER_DEAD_FEED } = await import('../src/data/gaoler');
const { save, load } = await import('../src/systems/save');

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = () => { S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; return n; };
const runItem = (slot: string, name: string) => { const it = genItem(3, 2); (it as any).slot = slot; it.name = name; it.identified = true; it.run = true; return it; };
/** A wipe on floor f with a run ring worn, two run items in the bag, 150 gold and 12 Souls in the run. */
function wipeOn(f: number) {
  const n = N(); travelToDungeon(); n.floor = f; spawnBattle(f, f % T.CHECKPOINT_EVERY === 0, false); n.phase = 'battle';
  S.g.heroes[0].gear.ring = runItem('ring', 'Run Ring');
  for (const nm of ['Bag A', 'Bag B']) { const it = runItem('trinket', nm); S.g.bag.push({ kind: 'item', id: it.id, item: it, run: true }); }
  n.run!.gold = 150; n.run!.souls = 12;
  const souls0 = S.g.mats;
  S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; });
  updateDungeon(1 / 60);
  return { n, souls0 };
}
const play = (secs: number) => { for (let t = 0; t < secs; t += 1 / 30) { updateFallen(1 / 30); updateStills(1 / 30); } };

// ---- before his first kill (the grace period, F3 #281): a wipe on floor 3 or 5 loses nothing
for (const f of [3, 5]) {
  fresh(); ok(gaolerMercy(), `fresh save: his mercy is on (floor ${f})`);
  const { n } = wipeOn(f);
  ok(n.fallen?.kind === 'thrown', `floor ${f}: the wipe is his scene`);
  const ring = S.g.heroes[0].gear.ring;
  ok(!!ring && ring.name === 'Run Ring' && !ring.run, `floor ${f}: the ring found this run and worn is kept, and banked`);
  ok(S.g.bag.length >= 2 && !S.g.bag.some(e => e.run), `floor ${f}: the bag's run items stay, banked (${S.g.bag.length})`);
  ok(n.runCard?.thrown === true && n.runCard.items === 0, `floor ${f}: the run end card: thrown out, nothing lost, the line says so`);
  ok(n.fallen?.items === 0 && n.fallen?.gold === 0 && n.fallen.bag.length === 0, `floor ${f}: nothing crumbles in the hold`);
  ok(f !== 5 || n.fallen?.boss === true, 'floor 5: the Gaoler himself is there (his bubbles over him)');
  ok(f !== 3 || n.fallen?.boss === false, 'floor 3: he is not there (his voice far off)');
}

// ---- the first scene: fixed, unskippable until watched through; the pools after, never the same line twice in a row
{ const n = fresh(); S.g.tipsSeen.push('fallen');   // not the save's first wipe, so only his own rule can refuse the skip
  wipeOn(2);
  ok(JSON.stringify(n.fallen!.lines) === JSON.stringify(THROWN_FIRST), 'the first scene plays the fixed script');
  play(T.THROWN.skipAt + 0.3);
  ok(!fallenSkippable() && !skipFallen(), 'the first one: no skip past skipAt (not watched through yet)');
  n.monitor = 'excel'; play(0.1); n.monitor = 'rpg';
  play(beatsOf(n.fallen!).end);
  ok(!S.g.tipsSeen.includes('thrown:seen'), 'it left the screen while it played: not counted as watched');
  const n2 = N(); wipeOn(2);
  ok(JSON.stringify(n2.fallen!.lines) === JSON.stringify(THROWN_FIRST), '...so the next one is the fixed script again, unskippable');
  play(beatsOf(n2.fallen!).end + 0.1);
  ok(S.g.tipsSeen.includes('thrown:seen'), 'watched to its end on screen: counted');
  let prev: string[] = [], repeat = 0, pooled = true, skips = 0;
  for (let k = 0; k < 12; k++) {
    wipeOn(2); const ls = N().fallen!.lines!;
    if (!ls.every((l, i) => THROWN_POOLS[i].includes(l))) pooled = false;
    if (ls.some((l, i) => l === prev[i])) repeat++;
    prev = ls; play(T.THROWN.skipAt + 0.1); if (skipFallen()) skips++; play(1);
  }
  ok(skips === 12, `once watched, every later one may be skipped from skipAt (${skips} of 12)`);
  ok(pooled && repeat === 0, `later scenes from the pools, no line twice in a row (${repeat} repeats)`); }

// ---- his first kill
{ const n = fresh(); travelToDungeon(); n.floor = 5; spawnBattle(5, true, false); n.phase = 'battle';
  const feed0 = n.log.length;
  gaolerFirstKill();
  ok(S.g.gaolerDown === true && !gaolerMercy(), 'his first kill: his mercy is off');
  ok(n.bossSay?.text.startsWith('Who...') === true, 'his last words');
  ok(n.log.slice(feed0).some(l => l.text.includes(GAOLER_DEAD_FEED)), 'the feed line');
  gaolerFirstKill(); ok(n.log.filter(l => l.text.includes(GAOLER_DEAD_FEED)).length === 1, '...once per save');
  ok(n.stillQueue?.includes('gaoler_dead') === true && !n.still, 'the first-kill still waits for the floor end');
  n.enemies = []; n.reserve = []; debugEndFloor();
  ok(n.phase === 'mapChoice' && n.still?.id === 'gaoler_dead', 'at the floor end, before the map: the still plays');
  n.monitor = 'excel'; const away0 = n.mapAway; updateMapAway(T.MAP_AWAY_SEC + 1); ok(n.phase === 'mapChoice' && n.mapAway === away0, 'the map under it waits (no away pick)');
  updateStills(1); ok(n.still?.t === 0, 'away: the still is held at its start');
  n.monitor = 'rpg'; updateStills(T.STILL.skipAt - 0.1); ok(!skipStill(), 'no skip before its skipAt');
  updateStills(T.STILL.end); ok(!n.still && S.g.tipsSeen.includes('still:gaoler_dead'), 'it played to its end: seen');
  queueStill('gaoler_dead'); ok(!(n.stillQueue ?? []).includes('gaoler_dead'), "a 'once' still seen never queues again");
  save(); S.g = initialState(); load(); ok(S.g.gaolerDown === true, 'his death is saved');
  const n2 = N() ?? (startNight(), N()); n2.dog.next = 1e9;
  const { n: n3 } = wipeOn(3);
  const r3 = S.g.heroes[0].gear.ring;
  ok(n3.fallen?.kind === 'plain' && !!r3 && !r3.run && !S.g.bag.some(e => e.run), 'after his kill: a plain wipe; the worn run ring is kept and banked (#504), the bag\'s run items are gone'); }

// ---- an old save that killed him before the flag existed (his checkpoint, floor 6)
{ fresh(); S.g.checkpoints = [1, 6]; ok(!gaolerMercy(), "a save with his checkpoint has killed him: no mercy"); }

// ---- the component: a third still is one data entry, no code
{ const n = fresh(); travelToDungeon();
  (STILLS as any).dummy = { id: 'dummy', card: ['A TEST', 'One line.', 'A crimson line.'], sound: 'none', plays: 'once' };
  queueStill('dummy'); ok(startQueuedStill() && n.still?.id === 'dummy', 'a dummy entry queues and starts');
  updateStills(T.STILL.end + 0.1); ok(!n.still && S.g.tipsSeen.includes('still:dummy'), 'and plays to its end with no code of its own');
  delete (STILLS as any).dummy; }

// ---- the Gaoler's bubbles hold long enough to read (#300): base + per character, one after the other, nothing overlapping
for (const lines of [THROWN_FIRST, ...THROWN_POOLS[0].map((_, i) => [THROWN_POOLS[0][i], THROWN_POOLS[1][i % THROWN_POOLS[1].length], THROWN_POOLS[2][i % THROWN_POOLS[2].length]])]) {
  const B = thrownBeats(lines), want = lines.map(l => T.BUBBLE_READ_BASE_SEC + T.BUBBLE_READ_PER_CHAR_SEC * l.length);
  ok(B.sayFor.every((d, k) => Math.abs(d - want[k]) < 1e-9), `each bubble holds base + per character (${B.sayFor.map(d => d.toFixed(2)).join(', ')} s)`);
  ok(B.say[1] >= B.say[0] + B.sayFor[0] && B.say[2] >= B.say[1] + B.sayFor[1], 'the bubbles never overlap');
  ok(B.walk >= B.retreat + B.retreatSec && B.grab === B.walk + B.walkSec && B.grab + B.dragSec <= B.blackFrom, 'the turnkeys walk in after the step back, grab, drag, all before the dark');
  ok(B.blackFrom >= B.say[2] + B.sayFor[2] - 1e-9, 'the dark comes once the third bubble has been read');
  ok(B.black > B.blackFrom && B.still > B.black && B.card > B.still && B.out > B.card + B.cardSec, 'then the still and its card, in order');
}
{ const B = thrownBeats(THROWN_FIRST); console.log(`  the first scene: bubbles at ${B.say.map(v => v.toFixed(2)).join(', ')} s for ${B.sayFor.map(v => v.toFixed(2)).join(', ')} s; turnkeys ${B.walk.toFixed(2)}; dark ${B.blackFrom.toFixed(2)}; card ${B.card.toFixed(2)} (was 7.60)`); }

// ---- his Thrown out card waits to be read (#300): a player, not a bot
setReadBot(false);
{ const n = fresh(); const before = S.g.tipsSeen.length; wipeOn(2);   // the save's first wipe: unskippable, and the fixed script
  const B = beatsOf(n.fallen!) as ReturnType<typeof thrownBeats>, up = B.card + B.cardSec;
  play(B.skipAt + 0.3); ok(!pressFallen() && n.fallen!.skip == null, 'the first scene: a press before the card does nothing');
  play(B.card + 0.15 - n.fallen!.t); ok(pressFallen() && Math.abs(n.fallen!.t - up) < 1e-9 && n.fallen!.go == null, 'a press while the card rises finishes it, and does not read it');
  ok(!pressFallen(), 'a second press at once does nothing (the guard, the ▼ not up yet)');
  play(T.READ_ARROW_DELAY_SEC + 0.05); ok(thrownWaits() && n.fallen!.go == null, 'the ▼ is up: the card waits');
  play(T.READ_HINT_SEC + 0.1); ok(n.fallen!.rd!.hint && S.g.tipsSeen.includes('read:hint'), "the save's first waiting card: the hint after 4 s");
  play(10); ok(!!n.fallen && n.fallen.go == null && n.fallen.t > B.out, 'it waits past where the old timer ended');
  ok(pressFallen() && n.fallen!.go != null, 'a press reads it');
  ok(S.g.tipsSeen.includes('thrown:seen'), 'read on screen: the save counts it watched (the next may be skipped)');
  play(B.end - B.out + 0.05); ok(!n.fallen && n.location === 'town', 'the fade to town ran from the press, and the scene ended');
  void before; }
{ const n = fresh(); S.g.tipsSeen.push('fallen', 'thrown:seen', 'read:hint'); wipeOn(2);
  const B = beatsOf(n.fallen!) as ReturnType<typeof thrownBeats>;
  play(B.card + B.cardSec + T.READ_ARROW_DELAY_SEC + 0.1 - n.fallen!.t); ok(thrownWaits(), 'a later scene: its card waits too');
  play(T.READ_HINT_SEC + 1); ok(!n.fallen!.rd!.hint, 'no hint: it was spent on the first card');
  n.monitor = 'excel'; const w0 = n.fallen!.rd!.w; play(60);
  ok(!!n.fallen && n.fallen.go == null && n.fallen.rd!.w === w0, 'Excel up: the 20 s does not count; the card is still there');
  n.monitor = 'rpg'; play(T.READ_WAIT_SEC - w0 - 0.5); ok(!!n.fallen && n.fallen.go == null, 'back on screen: it counts again, not yet');
  play(1); ok(n.fallen?.go != null, `20 s on screen with no press: it goes on by itself`); }

// ---- a still's card waits too, the dummy included, with no code of its own (#300)
{ const n = fresh(); travelToDungeon();
  (STILLS as any).dummy2 = { id: 'dummy2', card: ['A TEST', 'One line.', 'A crimson line.'], sound: 'none', plays: 'once' };
  queueStill('dummy2'); startQueuedStill();
  updateStills(T.STILL.card + T.STILL.cardSec + T.READ_ARROW_DELAY_SEC + 0.1); ok(stillWaits() && n.still?.skip == null, 'a dummy still: its card waits with the ▼');
  for (let k = 0; k < 30 * 10; k++) updateStills(1 / 30); ok(!!n.still && n.still.skip == null, '...past where the old timer ended');
  ok(skipStill() && n.still?.skip != null && S.g.tipsSeen.includes('still:dummy2'), 'a press reads it: seen');
  updateStills(T.STILL.outSec + 0.05); ok(!n.still, 'and it fades out');
  delete (STILLS as any).dummy2; }
setReadBot(true);

console.log(fails ? `${fails} FAIL` : 'all ok');
process.exit(fails ? 1 : 0);
