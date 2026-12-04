// A downed hero kneels; a wiped party lies down (D1; claude/loot-night-down-pose.md, docs/design/dungeon.md "Downed and
// wipe"). Art only: this reads the clocks the death already has (his dfx: fell since the death began, rise since the
// revive) and the wipe's (night.fallen.t), and says what his body does. Nothing here is read by a rule.
//   stand  : still on his feet (his death waits behind another's, DOWN_FX.stagger)
//   sink   : reeling, then onto his knees, drawn by the standing figure with its body shifted (b, dx)
//   kneel  : on his knees, dark (he can still be revived, so he stays up); on the walk he limps along (the page's limp)
//   fall   : a wipe: the spine going over, drawn by the prone figure (k 0 to 1)
//   lie    : a wipe: on the ground (k 1), through the hold, until the wipe's screen
//   rise   : revived: knees to feet under the relight sweep
import { T } from '../config/tuning';

export type PoseMode = 'stand' | 'sink' | 'kneel' | 'fall' | 'lie' | 'rise';
/** k: how far over he is (0 kneeling, 1 lying); b, dx: the standing figure's body shift; since: seconds since he hit the
 *  ground (negative before); dark: 0 to 1, how far his light is gone (his tone is T.DOWN_POSE.dark of it at 1); relit:
 *  while he gets up, 0 to 1 up the body from his feet (the sweep). */
export interface DownPose { mode: PoseMode; k: number; b: number; dx: number; since: number; dark: number; relit: number; clatter: number; dustSec: number; tone: number; limp: number; limpDip: number }

const ease = (q: number) => q * q * (3 - 2 * q);
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** The hero's pose from his clocks, or null when he is simply standing. wipe: seconds since the party fell (null: not
 *  wiped); pos: his place in the line (0 front), for the order the kneeling go over in. */
export function downPose(id: string, downed: boolean, fell: number | null, rise: number | null, wipe: number | null = null, pos = 0): DownPose | null {
  const P = T.DOWN_POSE, X = { clatter: P.clatter, dustSec: P.dust, tone: P.dark, limp: P.limp, limpDip: P.limpDip };
  if (downed) {
    const age = fell ?? 99;
    if (age < 0 && wipe == null) return { mode: 'stand', k: 0, b: 0, dx: 0, since: age, dark: 0, relit: 0, ...X };   // waiting his turn
    const dark = ease(clamp(age / P.darkSec));
    if (wipe != null) {
      const Xw = { ...X, tone: P.dark + (P.wipeTone - P.dark) * ease(clamp(wipe / T.FALLEN.hold)) };   // the bodies under the hold's light
      // the last to die falls all the way, landing on his cry's thump; those already kneeling go over in turn
      const last = age <= wipe + 0.05, C = P.contact[id === 'healer' ? 'priest' : id] ?? 1.4;
      const top = last ? C - P.topple : wipe - age > 0 ? age - wipe + P.wipeAt + P.wipeStagger * pos : P.wipeAt;
      const land = top + P.topple, since = age - land, dk = last ? ease(clamp(age / C)) : 1;
      if (age >= land) return { mode: 'lie', k: 1, b: 0, dx: 0, since, dark: 1, relit: 0, ...Xw };
      if (age >= top) return { mode: 'fall', k: clamp((age - top) / P.topple), b: 0, dx: 0, since, dark: dk, relit: 0, ...Xw };
      if (!last) return { mode: 'kneel', k: 0, b: P.sink, dx: -P.recoil, since, dark: 1, relit: 0, ...Xw };
      return sinking(age, since, dk, Xw);
    }
    if (age >= P.kneel) return { mode: 'kneel', k: 0, b: P.sink, dx: -P.recoil, since: age - P.kneel, dark, relit: 0, ...X };
    return sinking(age, age - P.kneel, dark, X);
  }
  if (rise != null) {   // revived: the sweep climbs him (the bar's own clock) as he gets up off his knees
    const q = ease(clamp(rise / T.DOWN_FX.rise));
    return { mode: 'rise', k: 0, b: Math.round(P.sink * (1 - q)), dx: -Math.round(P.recoil * (1 - q)), since: 99, dark: 1, relit: q, ...X };
  }
  return null;
}

function sinking(age: number, since: number, dark: number, X: object): DownPose {
  const P = T.DOWN_POSE, rec = clamp(age / P.reel), sk = ease(clamp((age - P.reel) / (P.kneel - P.reel)));
  return { mode: 'sink', k: 0, b: Math.round(P.sink * sk), dx: -Math.round(P.recoil * Math.max(rec * 0.4, sk)), since, dark, relit: 0, ...(X as any) };
}
