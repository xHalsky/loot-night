// Lean in (fan-service steps 7 and 12, V12 #77; grid doc 7l; docs/design/her.md, Lean in). From Monday (O4, #460: holding the door always means the lean, the quick glance is gone), holding your
// door open past LEAN_DELAY turns the right screen into his view through the crack: a slit of her flat as wide as the
// door is open. The mouse leans (the plan's 1 2 3 and the mirror), the wheel opens the door a notch, the right button
// looks closer. What she's doing is drawn into her scene in three stages (her timers): how far along she is tells you
// how long you're safe. It costs Eyes busy and the game screen, and she can see you: now and then she glances at your
// door (her tell first: let go), and while she looks the red bar fills, faster the wider the slit. Full: "Enjoying the
// view?" Never a catch (she sees you, not the game): flustered at Goodwill 40+ (+10), teasing below (Mood +5).
import { easeTellSec } from './ease';
import { T } from '../config/tuning';
import { S, N, type LeanState } from '../core/state';
import { on } from './week';
import { rand, clamp } from '../core/rng';
import { addMood, moodTxt } from './meters';
import { addGoodwill } from './goodwill';
import { owns } from './shop';
import { tut, tutCur, tutDid, banked } from './tutorial';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');
import { sfx } from '../ui/audio';
import { noiseAdd } from './noise';
import { herStageAt, LEAN_PICTURE, YOGA_POSE_FRAME, YOGA_POSE_TELL } from '../data/herStages';
import { bedRoutine } from '../data/herSprites';


/** What the lean shows of her: the page's activity names (lean.js leanScene and herPlace). */
export function leanAct(): string {
  const a = N().apt;
  if (a.asleep || a.moving > 0) return 'none';
  switch (a.activity) {
    case 'yoga': return 'yoga';
    case 'tv': return 'couch';
    case 'tea': return 'kitchen';
    case 'mask': return 'mask';
    case 'bath': return a.ajar ? 'bath' : 'shut';
    case 'shower': case 'toilet': return 'shut';
    default: return 'none';
  }
}
/** Her activity's stage table (watching her H3): the activity, or the routine at the mirror on its nights (the `mask` slot). */
export function herStageSet(): string {
  const a = N().apt;
  if (a.activity === 'mask') return ((globalThis as { __lnBed?: string }).__lnBed ?? bedRoutine(S.g.day ?? 0, S.g.evening?.seed ?? 0)) === 'mirror' ? 'mirror' : 'mask';
  return a.activity;
}
/** Her stage now (data/herStages.ts): from her timer, no dice. The end cue is the last index. */
export const herStage = () => { const a = N().apt; return herStageAt(herStageSet(), a.t, a.dur || a.t || 1); };
/** The lean's picture (0 1 2) for her stage (H3: the kettle's three by its boil, the couch's bowl by the show, yoga by its pose);
 *  an activity without a table: just started, about halfway, the last stretch, as before. */
export function leanStage(): number {
  const a = N().apt, map = LEAN_PICTURE[herStageSet()];
  if (map) return map[Math.min(herStage(), map.length - 1)];
  const dur = a.dur || a.t || 1, left = clamp(a.t / dur, 0, 1);
  return left > 0.66 ? 0 : left > 0.25 && a.t > 15 ? 1 : 2;
}
/** Yoga's pose (0..5, watching her H3): six equal stages, the last held through the credits; null for any other activity. */
export const leanPose = (): number | null => (N().apt.activity === 'yoga' ? Math.min(5, herStage()) : null);
/** She can glance at your door from where she is (she's in a room the lean reaches, doing her thing). */
const canLook = () => ['yoga', 'couch', 'kitchen', 'bath', 'mask'].includes(leanAct());
/** The lean's view of the hall mirror ($199, the Shop's Home tab): past the third stop. */
export function leanMirror(): 'off' | 'clear' | 'fog' {
  const l = N().lean;
  if (!l || !owns('mirror') || l.u < 0.74) return 'off';
  return N().leanFog > 0 ? 'fog' : 'clear';
}
const inMirror = () => leanMirror() !== 'off' && leanAct() === 'mask';

function start() {
  const n = N(), first = !S.g.tipsSeen.includes('lean:first');
  // where she is: each activity's stop (C, #381: every lean opens on the hallway, then drifts there); in no room the lean reaches, the hallway
  const to = leanAct() === 'none' ? T.LEAN_HALL_U : n.apt.activity === 'tea' ? 0.1 : n.apt.activity === 'mask' ? 0.84 : n.apt.room === 'bathroom' ? 0.38 : 0.64;
  const u = T.LEAN_HALL_U;
  n.lean = { u, u0: u, to, drift: to === u ? -1 : 0, moved: 0, slit: T.LEAN_SLIT_START, focus: false, look: 'busy', lookT: rand(...T.LEAN_LOOK_GAP), bar: 0, notchAt: -9, t: 0, safe: first ? T.LEAN_FIRST_SAFE_SEC : 0, scripted: first };
  if (first) S.g.tipsSeen.push('lean:first');
  tutDid('lean1'); tut('lean2');   // leaning in: the door's Lesson is done (or banked, if he found it alone)
}
export function stopLean() { const n = N(); n.lean = null; n.leanHold = 0; }

/** Every frame (game time): the hold, her glances, the red bar, the mirror's fog. */
export function updateLean(dt: number) {
  const n = N(), a = n.apt;
  if ((a.activity === 'shower' || a.activity === 'bath') && a.moving <= 0) n.leanFog = T.MIRROR_DEFOG_SEC; else n.leanFog = Math.max(0, n.leanFog - dt);
  if (n.leanSpotted && (n.leanSpotted.t -= dt) <= 0) n.leanSpotted = null;
  if (on('lean') && !n.lean && (a.activity === 'yoga' || a.activity === 'tv') && a.moving <= 0 && n.visit.stage === 'idle' && !n.game && n.location === 'dungeon' && banked('clear')) tut('lean1');   // the first chance (week one 2b); Monday: after her first visit is dealt with (steps, clear), as the spec's chapter 3 has it (O5 sets it up)
  if (!n.peeking || !on('lean') || n.visit.stage === 'in' || n.pre?.away) { if (n.lean) stopLean(); n.leanHold = 0; return; }
  n.leanHold += dt;
  if (!n.lean) { if (n.leanHold >= T.LEAN_DELAY) start(); return; }
  const l = n.lean;
  l.t += dt;
  if (l.drift >= 0 && l.t >= T.LEAN_OPEN_SEC) {   // the slit is open: his head drifts to her, eased (a player's move stops it)
    l.drift = Math.min(1, l.drift + dt / T.LEAN_DRIFT_SEC); const e = l.drift * l.drift * (3 - 2 * l.drift);
    l.u = l.u0 + (l.to - l.u0) * e; if (l.drift >= 1) l.drift = -1;
  }
  l.safe = Math.max(0, l.safe - dt);
  // her glances: busy, her tell (let go now), then she looks; only from where she can see your door
  if (!canLook()) { l.look = 'busy'; l.lookT = Math.max(l.lookT, 1); }
  else {
    l.lookT -= dt;
    if (l.look === 'busy' && l.lookT <= 0 && l.safe <= 0) { l.look = 'tell'; l.lookT = T.SPOT_TELL_SEC + easeTellSec(); tut('lean3'); }
    else if (l.look === 'tell' && l.lookT <= 0 && tutCur()?.id !== 'lean3') {   // her first tell waits for his step (the step runs the game)
      if (l.scripted) { l.scripted = false; l.look = 'busy'; l.lookT = rand(...T.LEAN_LOOK_GAP); }   // O5 (§6): the first lean's tell is a lesson: she turns back, never sees him
      else { l.look = 'sees'; l.lookT = T.LEAN_LOOK_SEC; }
    }
    else if (l.look === 'sees' && l.lookT <= 0) { l.look = 'busy'; l.lookT = rand(...T.LEAN_LOOK_GAP); }
  }
  if (l.look === 'sees') l.bar += T.LEAN_SPOT_RATE * spotMult(l) * dt;
  else l.bar = Math.max(0, l.bar - T.LEAN_SPOT_DECAY * dt);
  if (l.bar >= 1) spotted();
}
/** How fast the red bar fills: the slit's width, the closer framing, the mirror. */
export function spotMult(l: LeanState): number {
  const k = (l.slit - T.LEAN_SLIT[0]) / (T.LEAN_SLIT[1] - T.LEAN_SLIT[0]);
  return (T.LEAN_SPOT_MIN + (T.LEAN_SPOT_MAX - T.LEAN_SPOT_MIN) * k) * (l.focus ? T.LEAN_FOCUS_SPOT : 1) * (inMirror() ? T.MIRROR_SPOT : 1);
}

function spotted() {
  const n = N(), good = S.g.goodwill >= T.LEAN_SPOT_GOODWILL;
  n.leanSpotted = { t: 3.5, good };
  if (good) { addGoodwill(T.LEAN_SPOT_GW, 'she caught you looking'); toast('"Enjoying the view?" She blushes and turns back.', '#ff9ab8'); sfx.kiss(); }
  else { addMood(T.LEAN_SPOT_MOOD, 'staring'); toast(`"Enjoying the view, creep?" ${moodTxt(T.LEAN_SPOT_MOOD)}.`, '#ffb07a'); sfx.bad(); }
  n.peeking = false; stopLean();   // you let go of the door, red-faced
}

// ---- input (main.ts) ----
/** The mouse moved du of the lean (relative, B): his head moves (0 the kitchen .. 1 past the mirror); the drift stops. */
/** The mouse's gain: CSS px for the whole lean. T.LEAN_GAIN_PX, or what the dev panel's slider set (dev builds only; #390). */
let gainPx = T.LEAN_GAIN_PX;
export const leanGainPx = () => gainPx;
export function setLeanGainPx(v: number) { gainPx = clamp(Math.round(v), T.LEAN_GAIN_RANGE[0], T.LEAN_GAIN_RANGE[1]); }
export function leanMove(du: number) { const l = N()?.lean; if (!l || !du) return; const was = l.u; l.u = clamp(l.u + du, 0, 1); l.drift = -1; l.moved += Math.abs(l.u - was); }
/** Sets the lean outright (the tests, the dev panel); stops the drift. */
export function leanTo(u: number) { const l = N()?.lean; if (l) { l.u = clamp(u, 0, 1); l.drift = -1; } }
/** The player has moved his head (E's hint goes; the Lesson counts this, never the drift). */
export const leanMoved = () => (N()?.lean?.moved ?? 0) >= T.LEAN_HINT_MOVE;
/** The wheel: a notch wider (+1) or narrower (-1); two notches close together creak. */
export function leanNotch(dir: number) {
  const n = N(), l = n.lean;
  if (!l) return;
  const was = l.slit;
  l.slit = clamp(l.slit + dir * T.LEAN_NOTCH, T.LEAN_SLIT[0], T.LEAN_SLIT[1]);
  if (l.slit === was) return;
  if (l.t - l.notchAt < T.LEAN_CREAK_SEC) { noiseAdd(T.LEAN_CREAK_NOISE, 'creak'); sfx.creak(); }
  l.notchAt = l.t;
}
export function leanFocus(on: boolean) { const l = N()?.lean; if (l) l.focus = on; }
/** The lean's view for the renderer. */
export function leanView(t: number) {
  const l = N().lean!;
  const pose = leanPose();
  return { act: leanAct(), stage: leanStage(), poseKey: pose == null ? undefined : YOGA_POSE_FRAME[pose], poseTell: pose == null ? undefined : YOGA_POSE_TELL[pose], u: l.u, slit: l.slit, focus: l.focus, mirror: leanMirror(), look: l.look, bar: l.bar, t, open: clamp(l.t / T.LEAN_OPEN_SEC, 0, 1) };
}
