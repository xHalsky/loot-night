// Lean in (fan-service steps 7 and 12, V12 #77; grid doc 7l; docs/design/her.md, Lean in). From Monday (O4, #460: holding the door always means the lean, the quick glance is gone), holding your
// door open past LEAN_DELAY turns the right screen into his view through the crack: a slit of her flat as wide as the
// door is open. The mouse leans (the plan's 1 2 3 and the mirror), the wheel opens the door a notch, and the view
// closes in on her by itself (#577). What she's doing is drawn into her scene in three stages (her timers): how far along she is tells you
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
import { toastAs, say } from '../core/fx';
const toast = toastAs('HER');
import { sfx } from '../ui/audio';
import { noiseAdd } from './noise';
import { spottedVisit } from './visits';
import { plog } from './plog';
import { fakeOk, fakeStart } from './fakeouts';
import { LEAN_PICTURE, YOGA_POSE_FRAME, YOGA_POSE_TELL } from '../data/herStages';
import { herStage, herStageSet } from './apartment';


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

/** The closer view's framing of the picture she is in (T.LEAN_FRAME); none in the kitchen (near enough) or with her out of reach. */
let bedMirror = () => false;   // main.ts says which bedtime picture tonight shows (view only)
export const setLeanBed = (f: () => boolean) => { bedMirror = f; };
const leanFrameIx = () => leanPose() ?? leanStage();
export function leanFrame(): [number, number] | null {
  const a = leanAct(), t = T.LEAN_FRAME[a === 'mask' && bedMirror() ? 'mirror' : a];
  const f = t ? t[Math.min(leanFrameIx(), t.length - 1)] : null;
  if (!f || a !== 'yoga') return f;
  const look = N().lean?.look ?? 'busy';   // spotted she stands up, where the view is (page/lean.js SPOT_Y): only the height changes
  return [leanPose() === 4 && look !== 'busy' ? T.LEAN_FRAME_BRIDGE_FACE : f[0], look === 'sees' ? t[0][1] : f[1]];
}
/** The lens: it closes in once he is on her and widens when he looks away or she goes; her next pose is framed again while he hasn't moved. */
function closeIn(l: LeanState, dt: number) {
  const f = leanFrame(), off = f ? Math.abs(l.u - f[0]) : 9;
  const act = leanAct();   // her next pose, the same activity, and his head still where the drift left it: it follows. Never to another room
  if (f && act === l.act && f[0] !== l.fr && l.moved === 0 && l.drift < 0 && Math.abs(l.u - l.to) < 1e-3 && l.to === l.fr) { l.u0 = l.u; l.to = f[0]; l.drift = 0; }
  l.act = act; l.fr = f?.[0] ?? -1;
  const want = f && l.t >= T.LEAN_OPEN_SEC && leanMirror() === 'off' && (l.drift < 0 || l.close > 0) && off < (l.close > 0.5 ? T.LEAN_CLOSE_OUT : T.LEAN_CLOSE_IN) ? 1 : 0;
  const s = dt / T.LEAN_CLOSE_SEC; l.close = want ? Math.min(1, l.close + s) : Math.max(0, l.close - s);
  if (f) l.frameZ += (f[1] - l.frameZ) * Math.min(1, dt / 0.12);
}

function start() {
  const n = N(), first = !S.g.tipsSeen.includes('lean:first');
  // where she is: each activity's stop (C, #381: every lean opens on the hallway, then drifts there); in no room the lean reaches, the hallway
  const act = n.apt.activity, to = act !== 'mask' || !owns('mirror') ? leanFrame()?.[0] ?? leanTo0() : leanTo0();
  function leanTo0() { return leanAct() === 'none' ? T.LEAN_HALL_U : T.LEAN_AIM[act === 'mask' && owns('mirror') ? 'maskMirror' : act] ?? (n.apt.room === 'bathroom' ? T.LEAN_HALL_U : 0.64); }
  const u = T.LEAN_HALL_U;
  n.lean = { u, u0: u, to, drift: to === u ? -1 : 0, moved: 0, slit: T.LEAN_SLIT_START, close: 0, frameZ: leanFrame()?.[1] ?? 21, act: leanAct(), fr: leanFrame()?.[0] ?? -1, look: 'busy', lookT: rand(...T.LEAN_LOOK_GAP), bar: 0, seen: true, notchAt: -9, t: 0, safe: first ? T.LEAN_FIRST_SAFE_SEC : 0, scripted: first };
  if (first) S.g.tipsSeen.push('lean:first');
  if (n.apt.activity === 'tv' && fakeOk('A')) fakeStart('A');   // the fakeout A (#527): A1 on the couch for the rest of tonight
  tutDid('lean1'); tut('lean2');   // leaning in: the door's Lesson is done (or banked, if he found it alone)
  if (noiseAdd(T.LEAN_OPEN_NOISE, 'creak') > 0 || on('noise')) sfx.doorOpen();   // H4 (B): the slit opening creaks into her Noise bar, from Tuesday (noiseAdd: Noise's night); a glance let go in the turn never gets here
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
  closeIn(l, dt);
  l.safe = Math.max(0, l.safe - dt);
  // her glances: busy, her tell (let go now), then she looks; only from where she can see your door
  // ...and only while he sees her: with her out of the slit her next glance waits, and a look already begun fills nothing
  if (!canLook()) { l.look = 'busy'; l.lookT = Math.max(l.lookT, 1); }
  else {
    if (l.seen || l.look !== 'busy') l.lookT -= dt;
    if (l.look === 'busy' && l.lookT <= 0 && l.safe <= 0) { l.look = 'tell'; l.lookT = T.SPOT_TELL_SEC + easeTellSec(); tut('lean3'); }
    else if (l.look === 'tell' && l.lookT <= 0 && tutCur()?.id !== 'lean3') {   // her first tell waits for his step (the step runs the game)
      if (l.scripted) { l.scripted = false; l.look = 'busy'; l.lookT = rand(...T.LEAN_LOOK_GAP); }   // O5 (§6): the first lean's tell is a lesson: she turns back, never sees him
      else { l.look = 'sees'; l.lookT = T.LEAN_LOOK_SEC; }
    }
    else if (l.look === 'sees' && l.lookT <= 0) { l.look = 'busy'; l.lookT = rand(...T.LEAN_LOOK_GAP); }
  }
  if (l.look === 'sees' && l.seen) l.bar += T.LEAN_SPOT_RATE * spotMult(l) * dt;
  else l.bar = Math.max(0, l.bar - T.LEAN_SPOT_DECAY * dt);
  if (l.bar >= 1) spotted();
}
/** The view says whether he sees her: LEAN_SEE_PX of her drawn in the slit this frame. No view (the sims, the rule tests): he does. */
export function leanSee(px: number) { const l = N()?.lean; if (l) l.seen = px >= T.LEAN_SEE_PX; }
/** How fast the red bar fills: the slit's width, the mirror. */
export function spotMult(l: LeanState): number {
  const k = (l.slit - T.LEAN_SLIT[0]) / (T.LEAN_SLIT[1] - T.LEAN_SLIT[0]);
  return (T.LEAN_SPOT_MIN + (T.LEAN_SPOT_MAX - T.LEAN_SPOT_MIN) * k) * (inMirror() ? T.MIRROR_SPOT : 1);
}

/** The red bar is full (watching her H4, A): her line, then she gets up and comes to check, a peek from the room she's in. No reward
 *  (it was Goodwill or Mood). Never in the first lean's scripted stretch (it never spots: the scripted tell turns back). */
function spotted() {
  const n = N(), scripted = !!n.lean?.scripted;
  n.leanSpotted = { t: 3.5, good: true };
  say('Enjoying the view?'); toast('"Enjoying the view?" She gets up.', '#ff9ab8'); sfx.kiss();   // her bubble: the window's line gives way to her walk at once
  plog('spotted', { act: n.apt.activity, room: n.apt.room });
  n.peeking = false; stopLean();   // you let go of the door, red-faced
  n.peek = 0; n.peekSus = 0;   // ...and it's shut: her walk over is the cost, not the hallway's crack (peek.ts) seeing you as she sets out
  if (!scripted) spottedVisit();
}

// ---- input (main.ts) ----
/** The mouse moved du of the lean (relative, B): his head moves (0 the kitchen .. 1 past the mirror); the drift stops. */
/** The mouse's gain: CSS px for the whole lean. T.LEAN_GAIN_PX, or what the dev panel's slider set (dev builds only; #390). */
let gainPx = T.LEAN_GAIN_PX;
export const leanGainPx = () => gainPx;
export function setLeanGainPx(v: number) { gainPx = clamp(Math.round(v), T.LEAN_GAIN_RANGE[0], T.LEAN_GAIN_RANGE[1]); }
/** Round her the head turns slower, as the closer view needs; by where he looks, not by the lens, so the same way back brings him back to her. */
function slowMove(u: number, du: number): number {
  const f = leanFrame(); if (!f || leanMirror() !== 'off') return u + du;
  const n = Math.max(1, Math.ceil(Math.abs(du) / 0.004)), d = du / n;
  for (let i = 0; i < n; i++) { const k = clamp(1.5 - Math.abs(u - f[0]) / T.LEAN_CLOSE_OUT, 0, 1); u += d / (1 + (T.LEAN_CLOSE - 1) * k); }
  return u;
}
export function leanMove(du: number) { const l = N()?.lean; if (!l || !du) return; const was = l.u; l.u = clamp(slowMove(l.u, du), 0, 1); l.drift = -1; l.moved += Math.abs(l.u - was); }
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
/** The lean's view for the renderer. */
export function leanView(t: number) {
  const l = N().lean!;
  const pose = leanPose(), noMug = leanAct() === 'kitchen' && leanStage() < 2;   // the mug is in her hands only once the water is poured
  const tvStage = N().apt.activity === 'tv' ? Math.min(3, herStage()) : undefined;   // the show's stage: intro, episode, climax, credits (H3)
  return { act: leanAct(), stage: leanStage(), pose: pose ?? undefined, tvStage, poseKey: pose == null ? undefined : YOGA_POSE_FRAME[pose], poseTell: noMug ? 'tell_empty' : pose == null ? undefined : YOGA_POSE_TELL[pose], poseSpot: noMug ? 'spotted_empty' : undefined, u: l.u, slit: l.slit, close: l.close * l.close * (3 - 2 * l.close), closeK: T.LEAN_CLOSE, frameZ: l.frameZ, mirror: leanMirror(), look: l.look, bar: l.bar, t, open: clamp(l.t / T.LEAN_OPEN_SEC, 0, 1) };
}
