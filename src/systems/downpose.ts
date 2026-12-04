// A downed hero lies down (D1; claude/loot-night-down-pose.md, docs/design/dungeon.md "Downed and wipe"). Art only: this
// reads the clocks the death already has (his dfx: fell since the death began, rise since the revive) and says which
// part of the fall he is in. Nothing here is read by a rule, so the seeded sims do not move.
//   stand  : still on his feet (his death waits behind another's, DOWN_FX.stagger)
//   sink   : reeling, then onto his knees, drawn by the standing figure with its body shifted (b, dx)
//   fall   : the spine going over, drawn by the prone figure (k 0 to 1); it lands on the cry's body-fall thump
//   lie    : on the ground (k 1)
//   rise   : the get-up under the relight sweep: the fall played back (lying to kneeling), then knees to feet
import { T } from '../config/tuning';

export type PoseMode = 'stand' | 'sink' | 'fall' | 'lie' | 'rise';
/** k: how far over he is (0 kneeling, 1 lying); b, dx: the standing figure's body shift while he sinks or gets up;
 *  since: seconds since he hit the ground (negative before); dark: 0 to 1, how far his light is gone (his tone is
 *  T.DOWN_POSE.dark of it at 1); relit: while he gets up, 0 to 1 up the body from his feet (the sweep). */
export interface DownPose { mode: PoseMode; k: number; b: number; dx: number; since: number; dark: number; relit: number; clatter: number; dustSec: number; tone: number }

const ease = (q: number) => q * q * (3 - 2 * q);
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** The hero's pose from his clocks, or null when he is simply standing (nothing to change). */
export function downPose(id: string, downed: boolean, fell: number | null, rise: number | null): DownPose | null {
  const P = T.DOWN_POSE, C = P.contact[id === 'healer' ? 'priest' : id] ?? 1.4, top = C - P.topple, X = { clatter: P.clatter, dustSec: P.dust, tone: P.dark };
  if (downed) {
    const age = fell ?? 99;
    if (age < 0) return { mode: 'stand', k: 0, b: 0, dx: 0, since: age, dark: 0, relit: 0, ...X };   // waiting his turn: still up, his light still his
    const dark = ease(clamp(age / C)), since = age - C;
    if (age >= C) return { mode: 'lie', k: 1, b: 0, dx: 0, since, dark: 1, relit: 0, ...X };
    if (age >= top) return { mode: 'fall', k: clamp((age - top) / P.topple), b: 0, dx: 0, since, dark, relit: 0, ...X };
    const rec = clamp(age / P.reel), sk = ease(clamp((age - P.reel) / (P.kneel - P.reel)));
    return { mode: 'sink', k: 0, b: Math.round(P.sink * sk), dx: -Math.round(P.recoil * Math.max(rec * 0.4, sk)), since, dark, relit: 0, ...X };
  }
  if (rise != null) {   // revived: the sweep climbs him (the bar's own clock), he gets up
    const R = T.DOWN_FX.rise, q = clamp(rise / R), up = R - P.standUp, relit = ease(q);
    if (rise < up) return { mode: 'rise', k: 1 - ease(rise / up), b: 0, dx: 0, since: 99, dark: 1, relit, ...X };
    const s = ease(clamp((rise - up) / P.standUp));
    return { mode: 'sink', k: 0, b: Math.round(P.sink * (1 - s)), dx: -Math.round(P.recoil * (1 - s)), since: 99, dark: 1, relit, ...X };
  }
  return null;
}
