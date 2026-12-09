// Her windows (V9, #74; grid doc 7g): the cuddle break's view for the renderer (PK.cuddle). The rules stay in
// systems/cuddle.ts, in the build's units (the old DOM window's CSS px); the renderer's window draws the same heart at
// half that size round its own centre, so the two map exactly (the ring's 17 px is the rules' 34, "too fast" at 450
// px/s is their 900).
import { N, type CuddleGame } from '../core/state';
import { T } from '../config/tuning';
import { cuddleDot, CUDDLE_W, CUDDLE_H } from '../systems/cuddle';
import type { CuddleFace } from '../data/sceneArt';

/** The window on the right screen (grid px; its pink name tab sits 11 px above). 0.225.0: bottom left, over his hoodie, so her face
 *  in the picture is never under it. */
export const CUD_WIN = { x: 8, y: 150, w: 268, h: 204 };
const BUILD = { x: CUDDLE_W / 2, y: CUDDLE_H / 2 - 10 }, WIN = { x: 134, y: 94 };   // the heart's centre in each (in the window: the board's middle)
export const winToCuddle = (x: number, y: number): [number, number] => [BUILD.x + (x - WIN.x) * 2, BUILD.y + (y - WIN.y) * 2];

/** mouse: the cursor in window px, or null off the window (the hand is the cursor, drawn only over the window). */
export function cuddleView(mouse: [number, number] | null) {
  const g = N().game as CuddleGame;
  const p = 1 - g.t / g.max, [dx, dy] = cuddleDot(Math.min(1, Math.max(0, p)));
  return {
    p, warmth: g.warmth, jerk: g.jerk, near: Math.hypot(g.mx - dx, g.my - dy) < T.CUDDLE_RADIUS,
    mx: mouse ? mouse[0] : null, my: mouse ? mouse[1] : null, secs: Math.max(1, Math.ceil(g.t)), done: false,
  };
}

// ---- her face in the picture (0.225.0, view only: nothing here touches the rules) ----
type CudView = ReturnType<typeof cuddleView>;
/** The face the moment asks for: during the cuddle, annoyed while too fast, eyes closed on her breath, else a smile; after it,
 *  sleepy on a pass, annoyed on pulling away, a smile on a fail. */
export function cuddleFaceWant(v: CudView | null, end: string | null): CuddleFace {
  if (end) return end === 'cuddleGood' ? 'sleepy' : end === 'refused' ? 'annoyed' : 'smile';
  if (!v) return 'smile';
  return v.jerk > 0 ? 'annoyed' : v.near ? 'eyes_closed' : 'smile';
}
let FACE: { f: CuddleFace; at: number } | null = null;
export const faceLog: { f: CuddleFace; at: number }[] = [];
/** Hard cuts, each face held at least CUDDLE_FACE_HOLD_SEC (now in seconds, real time), so a hand at the ring's edge does not
 *  flicker. reset: a new cuddle starts on its smile. */
export function cuddleFace(want: CuddleFace, now: number, reset = false): CuddleFace {
  if (reset || !FACE) { FACE = { f: want, at: now }; faceLog.length = 0; faceLog.push(FACE); return want; }
  if (want !== FACE.f && now - FACE.at >= T.CUDDLE_FACE_HOLD_SEC) { FACE = { f: want, at: now }; faceLog.push(FACE); }
  return FACE.f;
}
