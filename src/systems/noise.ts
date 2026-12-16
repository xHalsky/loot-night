import { T } from '../config/tuning';
import { N } from '../core/state';
import { hearing } from './apartment';
import { sealNoise } from './home';
import { hasLife } from './affixes';
import { wearing } from './wardrobe';
import { turnHolds } from './turn';

// Noise she heard (the Noise rework N1, #445; spec claude/loot-night-noise.md §2). One entry point for every source: each event
// adds its amount times how well she hears your room right now (her room's distance x her activity's cover x the door seal) to
// the bar, which drains NOISE_DRAIN a second. Past NOISE_SOON she comes at her next end sound; full (NOISE_NOW) she drops what
// she is doing and comes now (systems/apartment.ts). The bar doesn't fill while she is on her way or at your door, and empties
// when she gets there (systems/visits.ts). Asleep, each event fills her waking bar instead (x SLEEP_HEAR x the seal x of
// Slumber x the pyjamas). The first Monday's allowance and turn: her routine hasn't started, nothing reaches the bar.

/** Where a Noise event comes from: what the chip's anchor and his shout read (N3). `steady` never chips. */
export type NoiseSrc = 'steady' | 'yell' | 'boss' | 'vault' | 'level' | 'slam' | 'cough' | 'can' | 'creak' | 'buzz' | 'speaker' | 'call' | 'game';
/** One loud event as she heard it, for the chips (view only: never read by a rule). */
export interface NoiseEvent { src: NoiseSrc; raw: number; heard: number; asleep: boolean; at: number }
/** The latest loud events (NOISE_CHIP_MIN or more before her hearing), newest last; the view drains it. */
export const noiseEvents: NoiseEvent[] = [];

/** How much of a sound she takes in right now, awake (the bar) or asleep (her waking bar): the multiplier, or 0. */
export function hearNow(): { m: number; asleep: boolean } {
  const n = N();
  if (!n || turnHolds()) return { m: 0, asleep: false };
  const a = n.apt;
  if (a.asleep) {
    const owl = hasLife('owl') ? 1 - T.AFFIX_OWL : 1;   // of Slumber
    return { m: T.SLEEP_HEAR * sealNoise() * owl * (wearing('pjset') ? T.GIFT_PJ_WAKE : 1), asleep: true };
  }
  if (n.visit.stage !== 'idle' && n.visit.stage !== 'passing') return { m: 0, asleep: false };   // she is on her way or at your door: she's already coming
  return { m: hearing(), asleep: false };
}

/** A Noise event: `v` before her hearing. Returns what she heard. */
export function noiseAdd(v: number, src: NoiseSrc = 'steady'): number {
  const n = N();
  if (!n || v <= 0) return 0;
  const { m, asleep } = hearNow();
  const heard = v * m;
  if (asleep) n.apt.wake = Math.min(T.WAKE_UP, n.apt.wake + heard);
  else n.noise = Math.min(T.NOISE_NOW, n.noise + heard);
  if (src !== 'steady' && v >= T.NOISE_CHIP_MIN) { noiseEvents.push({ src, raw: v, heard, asleep, at: n.threat }); if (noiseEvents.length > 24) noiseEvents.shift(); }
  return heard;
}

/** The bar's marks: past the first she comes when she's done; full, now. */
export const noiseSoon = () => N().noise >= T.NOISE_SOON;
/** Full = the number on her panel reads 100 (the bar drains before her routine looks, each frame, so an exact 100 would never
 *  be seen by it: found building N2). */
export const noiseFull = () => N().noise >= T.NOISE_NOW - 0.5;
