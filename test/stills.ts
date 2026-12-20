// The stills (#256 6.6; the stills handoff, claude/loot-night-stills-handoff.md): the two entries, the component's rules, and that
// the_fall plays at the first descent to floor 6 (W7, 0.218.0), and the two act bosses' first kills play once.
//   - both entries: the card's three lines, their sound, 'once'; their pictures exist (placeholder) and are listed for the guard
//   - the_fall (W7): the first cathedral click goes straight down; a descent 5 -> 6 holds for it once per save; a run that starts at 6 or
//     deeper holds at the door; a bot (the sims) never plays it; the component's rules hold (away holds it, skip from 2 s, seen saved)
//   - bellringer_dead and inquisitor_dead: queued by the boss's first kill, once per save, bots skip them; the three acts' sets and names
//   - no tutorial callout overlaps a still: one up steps aside and comes back after; none starts under it
// Run: npx tsx test/stills.ts
import { existsSync } from 'node:fs';
const store = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
(globalThis as any).performance ??= { now: () => Date.now() };
const { T } = await import('../src/config/tuning');
const { S, N, initialState } = await import('../src/core/state');
const { startNight } = await import('../src/systems/night');
const { openCathedral, updateGate } = await import('../src/systems/gate');
const { updateStills, skipStill, stillHolds, bossFirstKill, startQueuedStill } = await import('../src/systems/stills');
const { updateDungeon } = await import('../src/systems/dungeon');
const { tilesetOf, placeOf, actOf } = await import('../src/data/floorNames');
const { setReadBot } = await import('../src/systems/readwait');
const { STILLS } = await import('../src/data/stills');
const { PLACEHOLDER_ART } = await import('../src/config/placeholders');
const { setTutLive, tut, tutCur, updateTutorial, tutorialBlocked } = await import('../src/systems/tutorial');

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = () => { S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; return n; };
const step = (sec: number) => { for (let t = 0; t < sec; t += 1 / 30) { updateGate(1 / 30); updateStills(1 / 30); updateTutorial(1 / 30); } };

// ---- the entries
for (const [id, card, sound] of [['gaoler_dead', ['THE GAOLER FALLS', 'Nobody throws you out now.', 'A wipe takes the unbanked loot.'], 'gaoler_keys'],
  ['the_fall', ['THE JUDGMENT', 'Iron angels fell burning and died where they landed.', 'Ravenhold was built on one of them.'], 'thunder_far'],
  ['bellringer_dead', ['THE BELL FALLS SILENT', 'Under the bones, iron.', 'Something inside it is awake.'], 'none'],
  ['inquisitor_dead', ['JUDGMENT PASSED', 'He kept the way down.', 'Other angels fell. Not all are dead.'], 'none']] as const) {
  const d = STILLS[id];
  ok(!!d && JSON.stringify(d.card) === JSON.stringify(card) && d.sound === sound && d.plays === 'once', `${id}: its card, its sound (${d?.sound}), once per save`);
  ok(existsSync(`src/assets/scenes/placeholder/${id}.png`) && PLACEHOLDER_ART.some(a => a.id === id), `${id}: its placeholder picture, listed for the release guard`);
  ok(!d.card.some(l => /—/.test(l)), `${id}: no em dash in its card`);
}

// ---- the_fall (W7, #313): the first cathedral click still goes straight down (floor 1); floor 6 is where it plays
{ setReadBot(false); const n = fresh(); setTutLive(true); ok(!S.g.tipsSeen.includes('still:the_fall'), 'a fresh save has not seen it');
  openCathedral(); step(T.GATE_SEC - 0.1);
  ok(n.location === 'town' && !n.still && !stillHolds(), 'the doors open: no still, nothing held for one');
  step(0.2);
  ok(n.location === 'dungeon' && n.floor === 1 && !n.still && n.gate == null, 'the doors, then floor 1 at GATE_SEC: no still, no hold at the doors');
  ok(!S.g.tipsSeen.includes('still:the_fall'), '...and it is not marked seen by a run that never played it'); setReadBot(true); }
{ setReadBot(false); const n = fresh(); S.g.checkpoints = [1, 6]; S.g.startFloor = 6;
  openCathedral(); step(T.GATE_SEC + 0.2); updateDungeon(1 / 30);
  ok(n.location === 'dungeon' && n.floor === 6 && n.still?.id === 'the_fall' && n.phase === 'enter', 'a run that starts at floor 6: held at the door for the Judgment');
  const ph = n.phaseT; for (let i = 0; i < 90; i++) { updateStills(1 / 30); updateDungeon(1 / 30); }
  ok(n.phase === 'enter' && n.phaseT === ph, '...the party does not walk in while it plays');
  setReadBot(true); }
{ setReadBot(true); const n = fresh(); S.g.checkpoints = [1, 6]; S.g.startFloor = 6;
  openCathedral(); step(T.GATE_SEC + 0.2); updateDungeon(1 / 30);
  ok(!n.still, 'a bot (the sims) is never held for it (botSkips): the seeded sims stay byte for byte'); }
{ setReadBot(false); const n = fresh(); n.location = 'dungeon'; n.floor = 5; n.phase = 'descend'; n.phaseT = T.DESCEND_SEC + 1; n.paths = [{} as any]; n.descend = { k: 0, kind: 'plain' } as any;
  updateDungeon(1 / 30);
  ok(n.still?.id === 'the_fall' && n.floor === 5, 'the first descent 5 -> 6: the floor does not arrive while the still holds');
  n.still = null; S.g.tipsSeen.push('still:the_fall'); updateDungeon(1 / 30);
  ok(n.floor === 6, '...a save that has seen it arrives at 6 with no still (once per save)');
  const m = fresh(); m.location = 'dungeon'; m.floor = 4; m.phase = 'descend'; m.phaseT = T.DESCEND_SEC + 1; m.paths = [{} as any]; m.descend = { k: 0, kind: 'plain' } as any; updateDungeon(1 / 30);
  ok(m.floor === 5 && !m.still, 'the descent 4 -> 5 is untouched'); setReadBot(true); }

// ---- the act bosses' first kills (#313, #314): queued once per save, bots skip; the three acts' sets and names
{ setReadBot(false); const n = fresh(); n.location = 'dungeon'; n.phase = 'walk';
  bossFirstKill('bellringer_dead'); startQueuedStill();
  ok(n.still?.id === 'bellringer_dead', 'the Bellringer\'s first kill: his still queued and started at the floor end');
  n.still = null; S.g.tipsSeen.push('still:bellringer_dead'); bossFirstKill('bellringer_dead'); startQueuedStill(); ok(!n.still, '...once per save');
  bossFirstKill('inquisitor_dead'); startQueuedStill(); ok(n.still?.id === 'inquisitor_dead', 'the Inquisitor\'s first kill: his still, the same way');
  n.still = null; setReadBot(true); S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'still:inquisitor_dead'); bossFirstKill('inquisitor_dead'); startQueuedStill(); ok(!n.still, 'a bot skips both (botSkips)'); }
{ const sets = [1, 2, 5, 6, 9, 10, 11, 14, 15, 16, 20].map(f => tilesetOf(f).concat('') && tilesetOf(f));
  ok(JSON.stringify(sets) === JSON.stringify(['cathedral', 'basement', 'boss', 'ossuary', 'ossuary', 'ossuaryBoss', 'iron', 'iron', 'ironBoss', 'iron', 'ironBoss']), 'the sets by floor: cathedral 1, crypt 2-4 (boss 5), ossuary 6-9 (boss 10), iron 11-14 (boss 15), 16+ keep the iron look');
  ok(placeOf(1) === 'Defiled Cathedral' && placeOf(3) === 'Shadow Crypt' && placeOf(7) === 'Ossuary' && placeOf(12) === 'Iron Saint' && placeOf(30) === 'Iron Saint', 'the place names by act');
  ok(actOf(5) === 1 && actOf(6) === 2 && actOf(10) === 2 && actOf(11) === 3 && actOf(99) === 3, 'acts: floors 1-5, 6-10, 11+'); }

// ---- the still component's rules, on the_fall's data (a dev hook starts it; nothing in play does): away holds it, the card
// from 2 s, press 1 finishes its rise, press 2 (the ▼ up) reads it, seen saved; away with the card up holds it there (#300)
{ setReadBot(false);
  const n = fresh(); n.location = 'dungeon'; n.phase = 'walk'; n.still = { id: 'the_fall', t: 0, skip: null };
  n.monitor = 'excel'; step(3);
  ok(n.still?.t === 0, 'away (Excel): held at its start');
  n.monitor = 'rpg'; step(T.STILL.skipAt - 0.2);
  ok(!skipStill(), 'a press before its card (2 s) does nothing');
  step(0.3); ok(skipStill() && n.still?.t === T.STILL.card + T.STILL.cardSec && n.still.skip == null, 'from 2 s a press finishes the card, and does not dismiss it');
  ok(!skipStill(), 'a press at once does nothing (the ▼ is not up yet)');
  step(T.READ_ARROW_DELAY_SEC + 0.1);
  n.monitor = 'excel'; const t0 = n.still!.t; step(5); ok(!!n.still && n.still.t === t0 && n.still.skip == null, 'away with the card up: held there, still waiting');
  n.monitor = 'rpg'; step(0.1);
  ok(skipStill() && n.still?.skip != null, 'the ▼ up: a press reads it');
  step(T.STILL.outSec + 0.1);
  ok(!n.still && S.g.tipsSeen.includes('still:the_fall'), 'it fades out: seen, saved with the save');
  setReadBot(true); }

// ---- no tutorial callout over a still
{ const n = fresh(); setTutLive(true); n.location = 'dungeon'; n.phase = 'walk';
  n.visit.stage = 'far'; tut('steps'); step(0.2);
  ok(tutCur()?.id === 'steps', 'an urgent Lesson is up (footsteps)');
  n.still = { id: 'gaoler_dead', t: 0, skip: null }; step(0.1);
  ok(stillHolds() && tutCur()?.id === 'steps' && !!tutorialBlocked(), 'a still starts: the step waits under it, not drawn (the gate is shut: O2)');
  tut('flow'); step(1); ok(tutCur()?.id === 'steps', 'and nothing new opens under it');
  step(T.STILL.end + 0.1); ok(!n.still, 'the still ends');
  step(0.5); ok(tutCur()?.id === 'steps', 'the Lesson comes back after it'); }

{ const n = fresh(); setTutLive(true); tut('flow');
  openCathedral(); step(T.GATE_SEC * 0.5); ok(!stillHolds(), "the doors opening hold nothing: no still is waiting for them"); n; }

console.log(fails ? `${fails} FAIL` : 'all ok');
process.exit(fails ? 1 : 0);
