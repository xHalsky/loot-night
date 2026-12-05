// The stills (#256 6.6; the stills handoff, claude/loot-night-stills-handoff.md): the two entries and the_fall's rules.
//   - both entries: the card's three lines, their sound, 'once'; their pictures exist (placeholder) and are listed for the guard
//   - the_fall: the first time a save's party goes through the cathedral doors to a run at floor 1, after the doors open and
//     before the floor loads; the party waits at the doors until it has played on screen; held while the RPG is away; skippable
//     from 2 s; never twice on a save; not at a checkpoint run; a new game plays it again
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
const { updateStills, skipStill, stillHolds } = await import('../src/systems/stills');
const { STILLS } = await import('../src/data/stills');
const { PLACEHOLDER_ART } = await import('../src/config/placeholders');
const { setTutLive, tut, tutCur, updateTutorial } = await import('../src/systems/tutorial');

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = () => { S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; return n; };
const step = (sec: number) => { for (let t = 0; t < sec; t += 1 / 30) { updateGate(1 / 30); updateStills(1 / 30); updateTutorial(1 / 30); } };

// ---- the entries
for (const [id, card, sound] of [['gaoler_dead', ['THE GAOLER FALLS', 'Nobody throws you out now.', 'A wipe takes what you wear.'], 'gaoler_keys'],
  ['the_fall', ['THE JUDGMENT', 'Iron angels fell burning and died where they landed.', 'Ravenhold was built on one of them.'], 'thunder_far']] as const) {
  const d = STILLS[id];
  ok(!!d && JSON.stringify(d.card) === JSON.stringify(card) && d.sound === sound && d.plays === 'once', `${id}: its card, its sound (${d?.sound}), once per save`);
  ok(existsSync(`src/assets/scenes/placeholder/${id}.png`) && PLACEHOLDER_ART.some(a => a.id === id), `${id}: its placeholder picture, listed for the release guard`);
  ok(!d.card.some(l => /—/.test(l)), `${id}: no em dash in its card`);
}

// ---- the_fall at the cathedral's doors
{ const n = fresh(); setTutLive(true);
  openCathedral(); step(T.GATE_SEC - 0.1);
  ok(n.location === 'town' && !n.still, 'the doors open: no still yet');
  step(0.2);
  ok(n.location === 'town' && n.still?.id === 'the_fall', 'the town gone dark: the_fall plays, before the floor loads');
  n.monitor = 'excel'; step(3);
  ok(n.still?.t === 0 && n.location === 'town' && n.gate != null, 'away (Excel): held at its start, the party waiting at the doors');
  n.monitor = 'rpg'; step(T.STILL.skipAt - 0.2);
  ok(!skipStill(), 'no skip before 2 s');
  step(0.3); ok(skipStill(), 'skippable from 2 s');
  step(T.STILL.skipSec + 0.1);
  ok(!n.still && S.g.tipsSeen.includes('still:the_fall'), 'played (skipped after 2 s on screen): seen, saved with the save');
  step(0.1); ok(n.location === 'dungeon' && n.floor === 1, 'then the run starts at floor 1');
  // the next run, the same save: never again
  n.location = 'town'; n.gate = null; openCathedral(); step(T.GATE_SEC + 0.2);
  ok(!n.still && n.location === 'dungeon', 'the next run on the same save: no still, straight down'); }

{ const n = fresh(); S.g.checkpoints = [1, 6]; S.g.startFloor = 6;
  openCathedral(); step(T.GATE_SEC + 0.2);
  ok(!n.still && n.location === 'dungeon', 'a run from a checkpoint (floor 6) on a save that never saw it: not the first descent, no still'); }

{ const n = fresh(); ok(!S.g.tipsSeen.includes('still:the_fall'), 'a new game forgets it');
  openCathedral(); step(T.GATE_SEC + 0.2); ok(n.still?.id === 'the_fall', '...and plays it again at its first descent');
  step(T.STILL.end + 0.1); ok(!n.still && n.location === 'dungeon', 'to its end: then floor 1'); }

// ---- no tutorial callout over a still
{ const n = fresh(); setTutLive(true); n.location = 'dungeon'; n.phase = 'walk';
  n.visit.stage = 'far'; tut('steps'); step(0.2);
  ok(tutCur()?.id === 'steps', 'an urgent Lesson is up (footsteps)');
  n.still = { id: 'gaoler_dead', t: 0, skip: null }; step(0.1);
  ok(stillHolds() && !tutCur(), 'a still starts: even the urgent Lesson steps aside');
  tut('flow'); step(1); ok(!tutCur(), 'and nothing new shows under it');
  step(T.STILL.end + 0.1); ok(!n.still, 'the still ends');
  step(0.5); ok(tutCur()?.id === 'steps', 'the Lesson comes back after it'); }

{ const n = fresh(); setTutLive(true); tut('flow');
  openCathedral(); step(T.GATE_SEC * 0.5); ok(stillHolds(), "the doors opening onto the_fall already hold the tutorial (nothing starts that the still would cut)"); n; }

console.log(fails ? `${fails} FAIL` : 'all ok');
process.exit(fails ? 1 : 0);
