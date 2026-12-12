import { T } from '../config/tuning';

// The Trick pour's callouts as particles (#410; docs/design/goblin-fuel-rework.md §5b). View only: no rule reads it, no dice.
// Each callout pops in from TRICK_CALL_POP_PX below its spot (pale for its first frame), rises TRICK_CALL_RISE_PX over
// TRICK_CALL_RISE_SEC, slowing, drifting a few px to its side (the sides alternate), and hangs. At most TRICK_CALL_MAX hang at
// once, TRICK_CALL_GAP_PX apart: a newer one pushes the older up (eased, never a jump). After TRICK_CALL_HANG_SEC, or when one
// more comes and the stack is full (the oldest first), it falls under gravity from where it hung, drifting outward and dimming
// down its ramp for TRICK_CALL_FALL_SEC, drawn behind the live ones; then it is gone. A new one comes at most every
// TRICK_CALL_NEXT_SEC: a burst ripples in, in order, and none is dropped.
// ui/monsterScene.ts pushes and ticks it; the renderer (render/page/ebreak.js drawTrick) draws what callView() returns.
// test/trickCalls.ts runs it headless.

export type CallKind = 'acid' | 'choke';
interface Call { text: string; kind: CallKind; side: number; born: number; fall: number; off: number; frames: number }
export interface CallStream { q: { text: string; kind: CallKind }[]; live: Call[]; t: number; last: number; n: number }
export const newCallStream = (): CallStream => ({ q: [], live: [], t: 0, last: -1e9, n: 0 });

/** A callout waits its turn. */
export function callPush(s: CallStream, text: string, kind: CallKind = 'acid') { s.q.push({ text, kind }); }

const out = (x: number) => { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x); };
const hanging = (s: CallStream) => s.live.filter(c => c.fall < 0);

/** One frame: the next callout if its turn has come (returned, for its click), the hanging ones' time, the pushes, the falls. */
export function callTick(s: CallStream, dt: number): string | null {
  s.t += dt;
  for (const c of s.live) c.frames++;
  for (const c of s.live) if (c.fall < 0 && s.t - c.born >= T.TRICK_CALL_HANG_SEC) c.fall = s.t;
  let spawned: string | null = null;
  if (s.q.length && s.t - s.last >= T.TRICK_CALL_NEXT_SEC - 1e-9) {
    const h = hanging(s);
    if (h.length >= T.TRICK_CALL_MAX) h[0].fall = s.t;   // the stack is full: the oldest falls now
    const { text, kind } = s.q.shift()!;
    s.live.push({ text, kind, side: s.n % 2 ? 1 : -1, born: s.t, fall: -1, off: 0, frames: 0 });
    s.n++; s.last = s.t; spawned = text;
  }
  // the pushes: each hanging one eases toward its place in the stack (the newest at the base)
  const h = hanging(s), k = 1 - Math.exp(-dt / T.TRICK_CALL_PUSH_SEC);
  h.forEach((c, i) => { const want = (h.length - 1 - i) * T.TRICK_CALL_GAP_PX; c.off += (want - c.off) * k; });
  s.live = s.live.filter(c => c.fall < 0 || s.t - c.fall < T.TRICK_CALL_FALL_SEC);
  return spawned;
}

/** Where a hanging callout is at the stream's time `at` (before any fall): its x and y in scene px. */
function hangAt(c: Call, at: number): [number, number] {
  const a = at - c.born, [bx, by] = T.TRICK_CALL_BASE;
  const pop = T.TRICK_CALL_POP_PX * (1 - out(a / T.TRICK_CALL_POP_SEC));
  const r = out(a / T.TRICK_CALL_RISE_SEC);
  return [bx + c.side * T.TRICK_CALL_DRIFT_PX * r, by + pop - T.TRICK_CALL_RISE_PX * r - c.off];
}

/** What to draw, back to front: [text, x, y (whole scene px), colour key, falling]. The falling ones first (behind the live ones),
 *  then the hanging ones, oldest first. Colours: 'a6' (the pop's frame), 'a5', 'a4', 'a3' (dimming as it falls); a choke 'crimson',
 *  then 'wine' as it falls. */
export function callView(s: CallStream): [string, number, number, string, boolean][] {
  const v: [string, number, number, string, boolean][] = [];
  for (const c of s.live) if (c.fall >= 0) {
    const tf = s.t - c.fall, [x0, y0] = hangAt(c, c.fall);
    const x = x0 + c.side * T.TRICK_CALL_FALL_VX * tf, y = y0 + 0.5 * T.TRICK_CALL_FALL_G * tf * tf;
    const col = c.kind === 'choke' ? 'wine' : tf < T.TRICK_CALL_FALL_SEC / 2 ? 'a4' : 'a3';
    v.push([c.text, Math.round(x), Math.round(y), col, true]);
  }
  for (const c of s.live) if (c.fall < 0) {
    const [x, y] = hangAt(c, s.t);
    v.push([c.text, Math.round(x), Math.round(y), c.kind === 'choke' ? 'crimson' : c.frames === 0 ? 'a6' : 'a5', false]);
  }
  return v;
}
/** How many hang now (tests). */
export const callHanging = (s: CallStream) => hanging(s).length;
