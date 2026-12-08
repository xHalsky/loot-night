// The stills (#256 6.6; the stills handoff, claude/loot-night-stills-handoff.md): the two entries, the component's rules, and that
// the_fall is out of the game (parked as W7).
//   - both entries: the card's three lines, their sound, 'once'; their pictures exist (placeholder) and are listed for the guard
//   - the_fall is disabled (2026-12-07, parked as W7 for floor 6): the first cathedral click, a checkpoint run and a save that has it
//     seen all go straight down; its flag is kept; the component's rules still hold on its data (away holds it, skip from 2 s, seen saved)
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
const { setReadBot } = await import('../src/systems/readwait');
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

// ---- the_fall is disabled (Paweł, 2026-12-07; parked as W7 for floor 6): the first cathedral click goes straight down
{ const n = fresh(); setTutLive(true); ok(!S.g.tipsSeen.includes('still:the_fall'), 'a fresh save has not seen it');
  openCathedral(); step(T.GATE_SEC - 0.1);
  ok(n.location === 'town' && !n.still && !stillHolds(), 'the doors open: no still, nothing held for one');
  step(0.2);
  ok(n.location === 'dungeon' && n.floor === 1 && !n.still && n.gate == null, 'the doors, then floor 1 at GATE_SEC: no still, no hold at the doors');
  ok(!S.g.tipsSeen.includes('still:the_fall'), '...and it is not marked seen by a run that never played it'); }
{ const n = fresh(); S.g.checkpoints = [1, 6]; S.g.startFloor = 6;
  openCathedral(); step(T.GATE_SEC + 0.2);
  ok(!n.still && n.location === 'dungeon', 'a run from a checkpoint (floor 6): straight down too (W7 is not built)'); }
{ const n = fresh(); S.g.tipsSeen.push('still:the_fall');
  openCathedral(); step(T.GATE_SEC + 0.2);
  ok(S.g.tipsSeen.includes('still:the_fall') && !n.still && n.location === 'dungeon', 'a save that has it marked seen keeps the flag (W7 will reuse it)'); }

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
  ok(stillHolds() && !tutCur(), 'a still starts: even the urgent Lesson steps aside');
  tut('flow'); step(1); ok(!tutCur(), 'and nothing new shows under it');
  step(T.STILL.end + 0.1); ok(!n.still, 'the still ends');
  step(0.5); ok(tutCur()?.id === 'steps', 'the Lesson comes back after it'); }

{ const n = fresh(); setTutLive(true); tut('flow');
  openCathedral(); step(T.GATE_SEC * 0.5); ok(!stillHolds(), "the doors opening hold nothing: no still is waiting for them"); n; }

console.log(fails ? `${fails} FAIL` : 'all ok');
process.exit(fails ? 1 : 0);
