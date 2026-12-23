// Lean in (fan-service steps 7 and 12, V12 #77; grid doc 7l; docs/design/her.md, Lean in). From Monday (O4, #460: holding the door always means the lean, the quick glance is gone), holding your
// door open past LEAN_DELAY turns the right screen into his view through the crack: a slit of her flat as wide as the
// door is open. The flat is four rooms side by side at one fixed close zoom (data/leanFlat.ts): pushing the mouse left or right scrolls along
// it at a capped speed, so he has to look for her; the door always opens to its full width (#585). What she's doing is drawn into her scene in three stages (her timers): how far along she is tells you
// how long you're safe. It costs Eyes busy and the game screen, and she can see you: now and then she glances at your
// door (her tell first: let go), and while she looks the red bar fills. Full: "Enjoying the
// view?" Never a catch (she sees you, not the game): flustered at Goodwill 40+ (+10), teasing below (Mood +5).
import { easeTellSec } from './ease';
import { T } from '../config/tuning';
import { S, N, type LeanState, type LeanMem } from '../core/state';
import { on } from './week';
import { rand, clamp } from '../core/rng';
import { addMood, moodTxt } from './meters';
import { addGoodwill } from './goodwill';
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
import { LEAN_FLAT, LEAN_SPOT, LEAN_TOP, LEAN_YOGA_UP_TOP, leanRoomAt, leanU, leanX, LEAN_ROOMS } from '../data/leanFlat';


/** What the lean shows of her: the page's activity names (lean.js leanScene and herPlace). */
export function leanAct(): string {
  const a = N().apt;
  if (a.asleep) return a.moving <= 0 && bedroomArt() ? 'asleep' : 'none';
  if (a.moving > 0) return 'none';
  switch (a.activity) {
    case 'yoga': return 'yoga';
    case 'tv': return 'couch';
    case 'tea': return 'kitchen';
    case 'mask': return 'mask';
    case 'phone': return a.room === 'bedroom' && bedroomArt() ? (herStageSet() === 'read' ? 'read' : 'call') : 'none';   // the bedroom (#581)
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
const canLook = () => ['yoga', 'couch', 'kitchen', 'bath', 'mask', 'call', 'read'].includes(leanAct());   // never asleep
/** Tonight's bedtime picture is the mirror routine (main.ts says; view only). */
let bedMirror = () => false;
export const setLeanBed = (f: () => boolean) => { bedMirror = f; };
/** The bedroom's pictures are all in (main.ts says). Without them (a release, the sims) its door is shut while she is in it. */
let bedroomArt = () => false;
export const setLeanBedroom = (f: () => boolean) => { bedroomArt = f; };
/** Where she is in the flat: her spot's x along it, her row, and the view's top there; null when no room shows her. */
export function leanHer(): { x: number; y: number; top: number } | null {
  const a = leanAct(), s = LEAN_SPOT[a === 'mask' && bedMirror() ? 'mirror' : a]; if (!s) return null;
  const top = a === 'yoga' && N().lean?.look === 'sees' ? LEAN_YOGA_UP_TOP : s.top[Math.min(leanPose() ?? leanStage(), s.top.length - 1)];
  return { x: LEAN_ROOMS.find(r => r.id === s.room)!.x + s.x, y: s.y, top };
}
/** The view's top row where he looks: the room's own, sliding to her picture's as he comes near her (so it never gives her away). */
function wantTop(x: number): number {
  const r = leanRoomAt(x), h = leanHer(), base = LEAN_TOP[r.id]; if (!h || leanRoomAt(h.x) !== r) return base;
  const k = clamp((T.LEAN_NEAR[1] - Math.abs(x - h.x)) / (T.LEAN_NEAR[1] - T.LEAN_NEAR[0]), 0, 1);
  return base + (h.top - base) * k * k * (3 - 2 * k);
}

/** Seconds of watching till her next glance: the first, then sooner each time after (#586). */
const gap = (looks: number) => rand(...(looks ? T.LEAN_LOOK_AGAIN : T.LEAN_LOOK_GAP));
/** Her look cycle moves on: busy, her tell, she looks, busy again. */
function turnBack(l: LeanState | LeanMem) { l.look = 'busy'; l.lookT = gap(l.looks); }

function start() {
  const n = N(), first = !S.g.tipsSeen.includes('lean:first');
  // every lean opens on the wall in the flat's middle, never on her. The first one ever opens near her, so its search is short
  const act = n.apt.activity, h = leanHer(), x = first && h ? clamp(h.x + T.LEAN_FIRST_AWAY, 0, LEAN_FLAT.w) : LEAN_FLAT.start, u = leanU(x);
  const m = !first && n.leanMem && n.leanMem.act === act ? n.leanMem : null; n.leanMem = null;   // back at the door: she goes on from where she was
  n.lean = { u, stick: 0, back: 0, rest: 0, v: 0, top: wantTop(x), spotX: null, moved: 0, look: m?.look ?? 'busy', lookT: m?.lookT ?? gap(0), bar: m?.bar ?? 0, looks: m?.looks ?? 0, seen: true, t: 0, safe: first ? T.LEAN_FIRST_SAFE_SEC : 0, scripted: first };
  if (first) S.g.tipsSeen.push('lean:first');
  if (act === 'tv' && fakeOk('A')) fakeStart('A');   // the fakeout A (#527): A1 on the couch for the rest of tonight
  tutDid('lean1'); tut('lean2');   // leaning in: the door's Lesson is done (or banked, if he found it alone)
  if (noiseAdd(T.LEAN_OPEN_NOISE, 'creak') > 0 || on('noise')) sfx.doorOpen();   // H4 (B): the slit opening creaks into her Noise bar, from Tuesday (noiseAdd: Noise's night); a glance let go in the turn never gets here
}
export function stopLean() {
  const n = N(), l = n.lean; if (l && !l.scripted) n.leanMem = { act: n.apt.activity, t: 0, look: l.look, lookT: l.lookT, bar: l.bar, looks: l.looks };
  n.lean = null; n.leanHold = 0;
}
/** The door shut: her look runs out by itself, the bar drains, and once it is empty and LEAN_MEMORY_SEC are over she has forgotten it. */
function forget(dt: number) {
  const n = N(), m = n.leanMem; if (!m) return;
  m.bar = Math.max(0, m.bar - T.LEAN_SPOT_DECAY * dt);
  if (m.look !== 'busy' && (m.lookT -= dt) <= 0) turnBack(m);
  if (((m.t += dt) >= T.LEAN_MEMORY_SEC && !m.bar) || m.act !== n.apt.activity) n.leanMem = null;
}

/** Every frame (game time): the hold, the scroll, her glances, the red bar. */
export function updateLean(dt: number) {
  const n = N(), a = n.apt;
  if (n.leanSpotted && (n.leanSpotted.t -= dt) <= 0) n.leanSpotted = null;
  if (on('lean') && !n.lean && (a.activity === 'yoga' || a.activity === 'tv') && a.moving <= 0 && n.visit.stage === 'idle' && !n.game && n.location === 'dungeon' && banked('clear')) tut('lean1');   // the first chance (week one 2b); Monday: after her first visit is dealt with (steps, clear), as the spec's chapter 3 has it (O5 sets it up)
  if (!n.peeking || !on('lean') || n.visit.stage === 'in' || n.pre?.away) { if (n.lean) stopLean(); else forget(dt); n.leanHold = 0; return; }
  n.leanHold += dt;
  if (!n.lean) { forget(dt); if (n.leanHold >= T.LEAN_DELAY) start(); return; }
  const l = n.lean;
  l.t += dt;
  scroll(l, dt);
  l.safe = Math.max(0, l.safe - dt);
  // her glances: busy, her tell (let go now), then she looks; only from where she can see your door
  // ...and only while he sees her: with her out of the slit her next glance waits, and a look already begun fills nothing
  if (!canLook()) { l.look = 'busy'; l.lookT = Math.max(l.lookT, 1); }
  else {
    if (l.seen || l.look !== 'busy') l.lookT -= dt;
    if (l.look === 'busy' && l.lookT <= 0 && l.safe <= 0) { l.look = 'tell'; l.lookT = T.SPOT_TELL_SEC + easeTellSec(); l.looks++; if (!l.scripted) l.bar += T.LEAN_TELL_BAR; tut('lean3'); }
    else if (l.look === 'tell' && l.lookT <= 0 && tutCur()?.id !== 'lean3') {   // her first tell waits for his step (the step runs the game)
      if (l.scripted) { l.scripted = false; l.looks = 0; turnBack(l); }   // O5 (§6): the first lean's tell is a lesson: she turns back, never sees him
      else { l.look = 'sees'; l.lookT = T.LEAN_LOOK_SEC; spotHere(l); }
    }
    else if (l.look === 'sees' && l.lookT <= 0) turnBack(l);
  }
  if (l.look === 'sees' && l.seen) l.bar += T.LEAN_SPOT_RATE * dt;
  else if (!l.seen || !canLook()) l.bar = Math.max(0, l.bar - T.LEAN_SPOT_DECAY * dt);
  if (l.bar >= 1) spotted();
}
/** The view says whether he sees her: LEAN_SEE_PX of her drawn in the slit this frame. No view (the sims, the rule tests): he does. */
export function leanSee(px: number) { const l = N()?.lean; if (l) l.seen = px >= T.LEAN_SEE_PX; }

/** The red bar is full (watching her H4, A): her line, then she gets up and comes to check, a peek from the room she's in. No reward
 *  (it was Goodwill or Mood). Never in the first lean's scripted stretch (it never spots: the scripted tell turns back). */
function spotted() {
  const n = N(), scripted = !!n.lean?.scripted;
  n.leanSpotted = { t: 3.5, good: true };
  say('Enjoying the view?'); sfx.kiss();   // her bubble: the window's line gives way to her walk at once
  plog('spotted', { act: n.apt.activity, room: n.apt.room });
  n.peeking = false; stopLean(); n.leanMem = null;   // you let go of the door, red-faced
  n.peek = 0; n.peekSus = 0;   // ...and it's shut: her walk over is the cost, not the hallway's crack (peek.ts) seeing you as she sets out
  if (!scripted && spottedVisit()) toast('She gets up.', '#ff9ab8');   // Monday's first hour she stays on the couch: she noticed him, that's enough (Paweł, 2026-12-23, #587)
}

// ---- input (main.ts) ----
/** The scroll's top speed, grid px a second: T.LEAN_SPEED, or what the dev panel's slider set (dev builds only). */
let speed = T.LEAN_SPEED;
export const leanSpeed = () => speed;
export function setLeanSpeed(v: number) { speed = clamp(Math.round(v), T.LEAN_SPEED_RANGE[0], T.LEAN_SPEED_RANGE[1]); }
/** The mouse moved dx CSS px while leaning: it pushes the view that way, faster the further it is pushed, and the view keeps going (so the
 *  screen's edge never stops the scroll). A nudge back stops it: he has no pointer to find the middle with. The next LEAN_REST_PX that way
 *  are his hand coming to rest; past them he pushes the other way. */
export function leanPush(dx: number) {
  const l = N()?.lean; if (!l || !dx) return;
  if (l.stick && dx * l.stick < 0) { l.back += Math.abs(dx); if (l.back < T.LEAN_STOP_PX) return; dx = Math.sign(dx) * (l.back - T.LEAN_STOP_PX); l.stick = 0; l.back = 0; l.rest = Math.sign(dx || -l.v) * T.LEAN_REST_PX; }
  else l.back = 0;
  if (l.rest) { if (dx * l.rest > 0) { const k = Math.min(Math.abs(dx), Math.abs(l.rest)); l.rest -= Math.sign(l.rest) * k; dx -= Math.sign(dx) * k; } else if (dx) l.rest = 0; }
  l.stick = clamp(l.stick + dx, -T.LEAN_PUSH_PX, T.LEAN_PUSH_PX);
}
function scroll(l: LeanState, dt: number) {
  const s = Math.abs(l.stick), k = clamp((s - T.LEAN_PUSH_DEAD) / (T.LEAN_PUSH_PX - T.LEAN_PUSH_DEAD), 0, 1);
  const want = Math.sign(l.stick) * speed * Math.pow(k, 1.5) * (l.seen && leanHer() ? T.LEAN_ON_HER : 1);   // slower while she is in the slit, so he doesn't shoot past her
  l.v += (want - l.v) * Math.min(1, dt / T.LEAN_PUSH_EASE); if (!want && Math.abs(l.v) < 4) l.v = 0;
  const was = l.u; l.u = clamp(l.u + l.v * dt / (leanX(1) - leanX(0)), 0, 1); l.moved += Math.abs(l.u - was);
  l.top += (wantTop(leanX(l.u)) - l.top) * Math.min(1, dt / 0.12);
}
/** She sees him at yoga: she stands up where he is looking, somewhere along her mat, and stays there. */
function spotHere(l: LeanState) { const h = leanHer(); l.spotX = h && leanAct() === 'yoga' ? clamp(leanX(l.u), h.x - 130, h.x + 130) : null; }
/** Sets the lean outright (the tests); stops the scroll. */
export function leanTo(u: number) { const l = N()?.lean; if (l) { l.u = clamp(u, 0, 1); l.stick = l.back = l.rest = l.v = 0; l.top = wantTop(leanX(l.u)); } }
/** The player has moved his head (E's hint goes; the Lesson counts this). */
export const leanMoved = () => (N()?.lean?.moved ?? 0) >= T.LEAN_HINT_MOVE;
/** The lean's view for the renderer. */
export function leanView(t: number) {
  const l = N().lean!;
  const pose = leanPose(), noMug = leanAct() === 'kitchen' && leanStage() < 2;   // the mug is in her hands only once the water is poured
  const tvStage = N().apt.activity === 'tv' ? Math.min(3, herStage()) : undefined;   // the show's stage: intro, episode, climax, credits (H3)
  const h = leanHer(), a = N().apt, x = leanX(l.u);
  // a room with its door shut: the bathroom while she's in there and it's shut, the bedroom while she's in it, if its pictures aren't in
  const shut = leanAct() === 'shut' ? 'bathroom' : a.room === 'bedroom' && a.moving <= 0 && !bedroomArt() ? 'bedroom' : null;
  return { act: leanAct(), stage: leanStage(), pose: pose ?? undefined, tvStage, poseKey: pose == null ? undefined : YOGA_POSE_FRAME[pose], poseTell: noMug ? 'tell_empty' : pose == null ? undefined : YOGA_POSE_TELL[pose], poseSpot: noMug ? 'spotted_empty' : undefined,
    u: l.u, x, top: Math.round(l.top), her: h && { x: l.look === 'sees' && l.spotX != null ? l.spotX : h.x, y: h.y }, rooms: LEAN_ROOMS, flat: LEAN_FLAT, shut, push: l.stick / T.LEAN_PUSH_PX, slit: T.LEAN_SLIT, look: l.look, bar: l.bar, t, open: clamp(l.t / T.LEAN_OPEN_SEC, 0, 1) };
}
