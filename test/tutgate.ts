// One gate for the tutorial's callouts (A1, 0.247.0; claude/loot-night-ui-fixes-1210.md §1): a scene is never interrupted.
// A callout due while a scene owns the screen (thrown out, a still, a read panel's waiting card, her scene frame, the rest of
// tutorialBlocked()'s list) waits in the queue (never dropped), and shows only once the screen has been clear for
// TUT_AFTER_SCENE_SEC; STEP_GAP_SEC from one callout closing (or a Lesson done) to the next opening, urgent ones too (P1, #525: the gap was dead from O2 to 0.376.0); a queued
// callout whose target is gone when its turn comes is skipped, not banked, and comes back at its next trigger.
// Run: npx tsx test/tutgate.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { setTutLive, tut, tutDid, tutCur, tutClose, tutGot, updateTutorial, banked, tutReset, tutLog, tutorialBlocked, tutClear, setTutTargetOn, queue } from '../src/systems/tutorial';
import { newReadWait } from '../src/systems/readwait';
import { proStart, proOn, proSkip, proUpdate } from '../src/systems/prologue';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
setTutLive(true);
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 20); i++) updateTutorial(0.05); };
const cur = () => tutCur()?.id ?? '';
const night = () => {
  S.g = initialState(); S.g.day = 0; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.location = 'dungeon'; n.phase = 'walk'; n.apt.lastVisitEnd = 1e9;
  n.turn = null; tutReset(); run(T.TUT_AFTER_SCENE_SEC + 0.1);
  return n;
};
/** How long after the scene clears the callout first shows (null: it never did within `max` s). */
function firstShow(id: string, max = 5): number | null { for (let t = 0; t < max; t += 0.05) { if (cur() === id) return t; updateTutorial(0.05); } return cur() === id ? max : null; }

// ---- each scene: the callout comes due in it, waits it out (longer than a Pointer's 10 s), shows TUT_AFTER_SCENE_SEC after it
type Scene = { name: string; on: () => void; off: () => void };
const SCENES: Scene[] = [
  { name: 'thrown out', on: () => { (N() as any).fallen = { kind: 'thrown', t: 0 }; N().phase = 'fallen'; }, off: () => { N().fallen = null; N().phase = 'walk'; } },
  { name: 'a still', on: () => { N().still = { id: 'gaoler_dead', t: 0, skip: null, rd: newReadWait() } as any; }, off: () => { N().still = null as any; } },
  { name: "a read panel's waiting card (the still's card up, the ▼)", on: () => { N().still = { id: 'the_fall', t: 99, skip: null, rd: newReadWait() } as any; }, off: () => { N().still = null as any; } },
  { name: 'her scene frame (an evening)', on: () => proStart({ kind: 'evening', pre: [{ line: 'Hey.' } as any], choices: ['ok'], post: [[{ line: 'Bye.' } as any]] }), off: () => { proSkip(); for (let i = 0; i < 400 && proOn(); i++) proUpdate(0.05); } },
];
for (const sc of SCENES) {
  night();
  sc.on(); run(0.1);
  ok(!!tutorialBlocked(), `${sc.name}: the gate is shut ("${tutorialBlocked()}")`);
  tut('flow'); run(T.STEP_DUE_SEC + 3);   // longer in the scene than a moment is held: its clock stops under a scene
  ok(cur() === '' && queue.some(q => q.id === 'flow'), `${sc.name}: the step due in it waits, not drawn (and not let go after ${T.STEP_DUE_SEC} s)`);
  sc.off();
  const at = firstShow('flow');
  ok(at != null && at >= T.TUT_AFTER_SCENE_SEC - 0.06 && at <= T.TUT_AFTER_SCENE_SEC + 0.15, `${sc.name}: it shows ${at?.toFixed(2)} s after the scene is gone (TUT_AFTER_SCENE_SEC ${T.TUT_AFTER_SCENE_SEC})`);
}
// a step up when a scene starts stays up under it (not drawn: main.ts draws nothing while the gate is shut) and is there after it
{
  const n = night(); n.location = 'town'; tut('portal'); run(0.2); ok(cur() === 'portal', 'the portal step is up');
  SCENES[1].on(); run(1); ok(cur() === 'portal' && !!tutorialBlocked(), 'a still starts: the step stays (the gate shut, so it is not drawn)');
  SCENES[1].off(); run(0.1); ok(cur() === 'portal' && !tutorialBlocked(), 'the still goes: the same step, nothing lost'); tutDid('portal');
}
// the clear window counts only clear time: a second scene inside it starts it again
{
  night(); SCENES[0].on(); tut('flow'); run(1); SCENES[0].off(); run(T.TUT_AFTER_SCENE_SEC - 0.5);
  SCENES[1].on(); run(0.5); SCENES[1].off(); run(T.TUT_AFTER_SCENE_SEC - 0.3); ok(cur() === '', 'a scene inside the clear window starts the window again');
  run(0.5); ok(cur() === 'flow', 'then it opens'); run(T.THOUGHT_GUARD_SEC); tutGot(); tutGot();
}
// the gap (P1, #525): the next step opens STEP_GAP_SEC after one ends, urgent ones too; urgent ones first; never over a scene
{
  night(); tut('lie'); run(0.1); ok(cur() === 'lie', 'a story opens at its moment'); run(T.THOUGHT_GUARD_SEC); tutGot(true); tut('flow'); run(T.STEP_GAP_SEC - 0.3);
  ok(cur() === '', `the next waits (${(T.STEP_GAP_SEC - 0.3).toFixed(1)} s after the first ended: nothing)`); run(0.5);
  ok(cur() === 'flow', `...and opens STEP_GAP_SEC (${T.STEP_GAP_SEC} s) after it`); run(T.THOUGHT_GUARD_SEC); tutGot(); tutGot();
  night(); SCENES[0].on(); run(0.5); N().visit.stage = 'far'; N().visit.t = 99; tut('steps'); run(1); ok(cur() === '', 'never over a scene, urgent or not');
  SCENES[0].off(); const at3 = firstShow('steps'); ok(at3 != null && at3 <= 0.1, `an urgent one at once when the scene is gone, no clear window (${at3?.toFixed(2)} s)`);
  N().monitor = 'excel'; run(0.1); ok(banked('steps'), 'done (Tab)'); N().monitor = 'rpg'; N().visit.stage = 'idle';
}
// the target: not drawn when its moment comes: it stays due STEP_DUE_SEC and opens if it shows; else let go, not banked
{
  night(); let drawn = false; setTutTargetOn(() => drawn);
  tut('flow'); run(1); ok(cur() === '' && queue.some(q => q.id === 'flow'), 'its target not drawn: due, not open');
  drawn = true; run(0.1); ok(cur() === 'flow', 'drawn: it opens'); run(T.THOUGHT_GUARD_SEC); tutGot(); tutGot(); tutReset();
  drawn = false; tut('flow'); run(T.STEP_DUE_SEC + 0.5); ok(cur() === '' && !queue.length && !banked('flow'), `never drawn: let go after ${T.STEP_DUE_SEC} s, not banked`);
  ok(tutLog.some(l => l.id === 'flow' && l.how === 'let go'), 'the log says so');
  drawn = true; tut('flow'); run(0.1); ok(cur() === 'flow', 'its next moment brings it back'); setTutTargetOn(() => true);
}
// ---- the list: each owner shuts the gate (the rest of tutorialBlocked()'s list)
{
  const n = night(), g = S.g, cases: [string, () => void, () => void][] = [
    ['pause', () => { g.paused = true; }, () => { g.paused = false; }],
    ['the cards before the night', () => { g.howto = true; }, () => { g.howto = false; }],
    ['caught', () => { n.scare = 1; }, () => { n.scare = 0; }],
    ['the respawn', () => { (n as any).fallen = { kind: 'plain', t: 0 }; }, () => { n.fallen = null; }],
    ['the town portal', () => { (n as any).tp = { t: 0 }; }, () => { (n as any).tp = null; }],
    ['the run card', () => { (n as any).location = 'town'; (n as any).runCard = { items: 1 }; }, () => { (n as any).runCard = null; n.location = 'dungeon'; }],
    ["the cathedral's doors", () => { n.location = 'town'; n.gate = 0.1; }, () => { n.gate = null; n.location = 'dungeon'; }],
    ['the route map opening', () => { n.phase = 'exit'; }, () => { n.phase = 'walk'; }],
    ['down the stair', () => { n.phase = 'descend'; }, () => { n.phase = 'walk'; }],
    ['the floor fading in', () => { n.fadeIn = 0.5; }, () => { n.fadeIn = 0; }],
    ['a microsleep', () => { n.blink.state = 'closing'; }, () => { n.blink.state = 'open'; }],
    ['her note', () => { n.note = { text: 'x', state: 'open' }; }, () => { n.note = null; }],
    ['morning', () => { g.screen = 'morning'; }, () => { g.screen = 'night'; }],
  ];
  for (const [name, on, off] of cases) { on(); ok(tutorialBlocked() === name, `the gate: ${name} ("${tutorialBlocked()}")`); off(); }
  ok(tutorialBlocked() === null, 'and nothing else holds it');
  void tutClear; void tutDid;
}
// #476: the floor map's own steps (onOpen: path, home) open with the map, not TUT_AFTER_SCENE_SEC after its opening scene,
// so the path can't be picked before they name it; any other step still waits the settle time
{
  const n = night(); setTutTargetOn(() => true);
  n.phase = 'exit'; run(1); ok(tutorialBlocked() === 'the route map opening', 'the map opening is a scene');
  tut('home'); tut('flow'); n.phase = 'mapChoice'; updateTutorial(0.05);
  ok(cur() === 'home', `home opens with the map (${cur() || 'nothing'} in the first frame)`);
  tutClose(); run(0.2); ok(cur() !== 'flow' || tutClear().clear >= T.TUT_AFTER_SCENE_SEC, 'a step that is not the map\'s still waits the settle time');
}
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
