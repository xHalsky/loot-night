// Her activities in stages (watching her H3, #480; docs/design/watch-her.md §4). Each activity is a fixed list of stages, always in the
// same order, each with its own sound (and, in the lean, its own picture). Lengths don't change: the activity's total is drawn as before
// (`apt.dur`), its last END_CUE_SEC are the end cue as before, and the time before it is split by the shares below. No dice: stages are
// read from her timer, so they are view and audio only (the seeded sims can't move). Past the Noise mark her timer runs x2, so do they.
import { T } from '../config/tuning';

/** loop: her continuous sound for the stage (replaces the activity's one loop); once: played as the stage starts; tick: [cue, every s]. */
export interface HerStage { id: string; share: number; loop?: string; once?: string; tick?: [string, number] }

export const HER_STAGES: Record<string, HerStage[]> = {
  tea: [{ id: 'fill', share: 0.25, loop: 'kettle_fill' }, { id: 'base', share: 0.10, once: 'kettle_base' },
    { id: 'boil1', share: 0.20, loop: 'kettle_boil1' }, { id: 'boil2', share: 0.20, loop: 'kettle_boil2' }, { id: 'boil3', share: 0.25, loop: 'kettle' }],
  toilet: [{ id: 'lock', share: 0.2, once: 'lock' }, { id: 'flush', share: 0.8, once: 'flush' }],
  phone: [{ id: 'ring', share: 0.1, once: 'ring' }, { id: 'hey', share: 0.1, once: 'her_hey' }, { id: 'murmur', share: 0.5, loop: 'her_murmur' },
    { id: 'laugh', share: 0.3, once: 'her_laugh', loop: 'her_murmur' }],
  // the bedroom slot on a reading night (bedroomPick, #581): the book opens, then she turns pages, quicker and quicker: how far along she is
  read: [{ id: 'open', share: 0.1, once: 'page' }, { id: 'slow', share: 0.4, tick: ['page', 3.6] }, { id: 'quicker', share: 0.3, tick: ['page', 2.2] }, { id: 'quick', share: 0.2, tick: ['page', 1.2] }],
  shower: [{ id: 'pipes', share: 0.1, once: 'pipes' }, { id: 'water', share: 0.4, loop: 'shower' }, { id: 'hum', share: 0.35, loop: 'shower', tick: ['hum', 2.4] },
    { id: 'off', share: 0.15, once: 'curtain' }],
  bath: [{ id: 'fill', share: 0.15, loop: 'bath_fill' }, { id: 'song1', share: 0.28, loop: 'bath' }, { id: 'song2', share: 0.28, loop: 'bath_b' },
    { id: 'song3', share: 0.29, loop: 'bath_c' }],
  mask: [{ id: 'packet', share: 0.1, once: 'packet' }, { id: 'tap', share: 0.1, once: 'tap' }, { id: 'quiet', share: 0.6, tick: ['scroll', 3.2] },
    { id: 'peel', share: 0.2, once: 'peel' }],
  mirror: [{ id: 'brush', share: 0.4, loop: 'brush' }, { id: 'jar', share: 0.35, once: 'jar' }, { id: 'tie', share: 0.25, once: 'hairtie' }],   // the bedtime routine (the `mask` slot, bedRoutine)
  tv: [{ id: 'intro', share: 0.2, once: 'credits' }, { id: 'episode', share: 0.45, loop: 'tv' }, { id: 'climax', share: 0.35, loop: 'tv_tense' }],
  yoga: ['arms', 'warrior', 'dog', 'seated', 'bridge', 'flat'].map(id => ({ id, share: 1 / 6, loop: 'tv' })),   // the video on the TV
};

/** The stage she is in (0 .. n-1), or n for the end cue (her last END_CUE_SEC). `set`: the stage table's key (the activity, or `mirror`). */
export function herStageAt(set: string, t: number, dur: number): number {
  const st = HER_STAGES[set];
  if (!st) return 0;
  if (t <= T.END_CUE_SEC) return st.length;
  const span = Math.max(1e-6, (dur || t) - T.END_CUE_SEC), p = Math.min(1, Math.max(0, 1 - (t - T.END_CUE_SEC) / span));
  let acc = 0;
  for (let i = 0; i < st.length; i++) { acc += st[i].share; if (p < acc - 1e-9) return i; }
  return st.length - 1;
}

/** The lean's three pictures per stage (stage index, the end cue last): the kettle: she waits (the tap to boil 1), reaches for
 *  a mug (boil 2 and 3), and holds it only once the water is poured (the end cue), her pose on the couch changes over the show, the sheet mask and the routine by what she does. */
export const LEAN_PICTURE: Record<string, number[]> = {
  tea: [0, 0, 0, 1, 1, 2], tv: [0, 1, 2, 2], mask: [0, 0, 1, 2, 2], mirror: [0, 1, 2, 2], phone: [0, 0, 0, 1, 1], read: [0], yoga: [0, 0, 1, 1, 2, 2, 2],
};
/** Yoga's six poses: the picture of each (the lean's frame key) and its own tell (watching her H3, GF batch 5). */
export const YOGA_POSE_FRAME = ['1', 'warrior', 'dog', '2', 'bridge', '3'] as const;
export const YOGA_POSE_TELL = ['tell', 'tell_warrior', 'tell_dog', 'tell_sit', 'tell_bridge', 'tell_lie'] as const;
