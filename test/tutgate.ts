// One gate for the tutorial's callouts (A1, 0.247.0; claude/loot-night-ui-fixes-1210.md §1): a scene is never interrupted.
// A callout due while a scene owns the screen (thrown out, a still, a read panel's waiting card, her scene frame, the rest of
// tutorialBlocked()'s list) waits in the queue (never dropped), and shows only once the screen has been clear for
// TUT_AFTER_SCENE_SEC; TUT_GAP_SEC from one callout closing (or a Lesson done) to the next opening, urgent ones too; a queued
// callout whose target is gone when its turn comes is skipped, not banked, and comes back at its next trigger.
// Run: npx tsx test/tutgate.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { setTutLive, tut, tutDid, tutCur, tutClose, tutGot, updateTutorial, banked, tutReset, tutLog, tutorialBlocked, tutClear, setTutTargetOn, ptrSec, queue } from '../src/systems/tutorial';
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
  tutReset(); run(Math.max(T.TUT_SPACING_SEC, T.TUT_POINTER_GAP_SEC) + 1);   // past the old spacing rules, so only A1's apply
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
  tut('flow'); run(T.TUT_POINTER_WAIT_SEC + 3);   // a Pointer, longer in the scene than its 10 s wait
  ok(cur() === '' && queue.some(q => q.id === 'flow'), `${sc.name}: the callout due in it waits in the queue, not drawn (and not dropped after ${T.TUT_POINTER_WAIT_SEC} s)`);
  sc.off();
  const at = firstShow('flow');
  ok(at != null && at >= T.TUT_AFTER_SCENE_SEC - 0.06 && at <= T.TUT_AFTER_SCENE_SEC + 0.15, `${sc.name}: it shows ${at?.toFixed(2)} s after the scene is gone (TUT_AFTER_SCENE_SEC ${T.TUT_AFTER_SCENE_SEC})`);
}
// a callout up when a scene starts goes back to the queue (a Lesson) and comes back after it
{
  night(); tut('portal'); run(0.2); ok(cur() === 'portal', 'a Lesson up');
  SCENES[1].on(); run(0.1); ok(cur() === '' && queue.some(q => q.id === 'portal'), 'a still starts: the Lesson goes back to the queue (not drawn over it)');
  SCENES[1].off(); const at = firstShow('portal'); ok(at != null && at >= T.TUT_AFTER_SCENE_SEC - 0.06, `and is back ${at?.toFixed(2)} s after the still`);
}
// the clear window counts only clear time: a second scene inside it starts it again
{
  night(); SCENES[0].on(); tut('flow'); run(1); SCENES[0].off(); run(T.TUT_AFTER_SCENE_SEC - 0.5);
  SCENES[1].on(); run(0.5); SCENES[1].off(); run(T.TUT_AFTER_SCENE_SEC - 0.3); ok(cur() === '', 'a scene inside the clear window starts the window again');
  run(0.5); ok(cur() === 'flow', 'then it shows');
}

// ---- the gap: TUT_GAP_SEC from one closing to the next, every form
{
  night(); tut('portal'); run(0.2); tutClose(); run(0.05);
  tut('lie'); const at0 = firstShow('lie'); ok(at0 != null && at0 >= T.TUT_GAP_SEC - 0.1 && at0 <= T.TUT_GAP_SEC + 0.1, `the next callout (lie, a Heads-up that skips the 20 s spacing) opens ${at0?.toFixed(2)} s after the last closed (TUT_GAP_SEC ${T.TUT_GAP_SEC})`);
  tutGot(true); run(0.1);
  night(); tut('portal'); run(0.2); tutClose(); run(0.05);
  N().visit.stage = 'far'; tut('steps');   // urgent (footsteps): danger now, no gap
  const at = firstShow('steps'); ok(at != null && at <= 0.1, `an urgent one (the footsteps) doesn't wait the gap: ${at?.toFixed(2)} s`);
  N().monitor = 'excel'; run(0.1); ok(banked('steps'), 'done (Tab)'); N().monitor = 'rpg'; N().visit.stage = 'idle';
  night(); SCENES[0].on(); run(0.5); N().visit.stage = 'far'; tut('steps'); run(1); ok(cur() === '', 'but never over a scene, urgent or not');
  SCENES[0].off(); const at3 = firstShow('steps'); ok(at3 != null && at3 <= 0.1, `and at once when the scene is gone, no clear window (${at3?.toFixed(2)} s)`);
  N().monitor = 'excel'; run(0.1); N().monitor = 'rpg'; N().visit.stage = 'idle';
  night(); tutDid('loot');   // a Lesson done before it showed: the player's action
  tut('flow'); const at2 = firstShow('flow'); ok(at2 != null && at2 >= T.TUT_GAP_SEC - 0.1, `a Lesson done: the next opens ${at2?.toFixed(2)} s later`);
}

// ---- the target: gone when its turn comes, skipped (not banked), back at its next trigger
{
  night(); let on = false; setTutTargetOn(() => on);
  tut('portal'); run(T.TUT_TARGET_GRACE_SEC / 2); ok(cur() === '' && queue.some(q => q.id === 'portal'), `its target is not on screen: it waits ${T.TUT_TARGET_GRACE_SEC} s for it`);
  run(T.TUT_TARGET_GRACE_SEC); ok(cur() === '' && !banked('portal') && !queue.some(q => q.id === 'portal'), 'still not there: skipped, not banked, out of the queue');
  ok(tutLog.some(l => l.id === 'portal' && l.how === 'skipped: no target'), 'the overlay logs it: skipped: no target');
  on = true; tut('portal'); run(0.2); ok(cur() === 'portal', 'its next trigger with the target there: shown');
  setTutTargetOn(() => true);
}

// ---- the list: each owner shuts the gate (the rest of tutorialBlocked()'s list)
{
  const n = night(), g = S.g, cases: [string, () => void, () => void][] = [
    ['pause', () => { g.paused = true; }, () => { g.paused = false; }],
    ['the cards before the night', () => { g.howto = true; }, () => { g.howto = false; }],
    ['caught', () => { n.scare = 1; }, () => { n.scare = 0; }],
    ['the respawn', () => { (n as any).fallen = { kind: 'plain', t: 0 }; }, () => { n.fallen = null; }],
    ['the town portal', () => { (n as any).tp = { t: 0 }; }, () => { (n as any).tp = null; }],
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
  void tutClear; void ptrSec; void tutDid;
}
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
