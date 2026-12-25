import { viewSec } from './standstill';
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { hearing } from './apartment';
import { sealNoise } from './home';
import { hasLife } from './affixes';
import { wearing } from './wardrobe';
import { turnHolds } from './turn';
import { on } from './week';
import { SHOUTS, type ShoutSrc } from '../data/shouts';

// Noise she heard (the Noise rework N1, #445; spec claude/loot-night-noise.md §2). One entry point for every source: each event
// adds its amount times how well she hears your room right now (her room's distance x her activity's cover x the door seal) to
// the bar, which drains NOISE_DRAIN a second. Past NOISE_SOON she comes at her next end sound; full (NOISE_NOW) she drops what
// she is doing and comes now (systems/apartment.ts). The bar doesn't fill while she is on her way or at your door, and empties
// when she gets there (systems/visits.ts). Asleep, each event fills her waking bar instead (x SLEEP_HEAR x the seal x of
// Slumber x the pyjamas). The first Monday's allowance and turn: her routine hasn't started, nothing reaches the bar.

/** Where a Noise event comes from: what the chip's anchor and his shout read (N3). `steady` never chips. */
export type NoiseSrc = 'steady' | 'yell' | 'boss' | 'vault' | 'level' | 'slam' | 'cough' | 'can' | 'creak' | 'buzz' | 'speaker' | 'call' | 'game';
/** Where a chip sits (N3, spec §3): his head in the webcam (what he does), the keyboard (the desk slam), the phone (the buzz,
 *  the speaker), your door in the webcam (the creak), the monitor's bezel (what the game plays out loud). */
export type ChipAt = 'head' | 'keys' | 'phone' | 'door' | 'bezel';
const ANCHOR: Record<Exclude<NoiseSrc, 'steady'>, ChipAt> = { yell: 'head', boss: 'head', vault: 'head', level: 'head', cough: 'head', can: 'head',
  slam: 'keys', buzz: 'phone', speaker: 'phone', call: 'phone', creak: 'door', game: 'bezel' };
/** One loud event as she heard it, for the chips (view only: never read by a rule). `shout`: it rides on his shout's corner. */
export interface NoiseEvent { src: NoiseSrc; at: ChipAt; raw: number; heard: number; asleep: boolean; t: number; shout?: boolean }
/** The latest loud events (NOISE_CHIP_MIN or more before her hearing), newest last; chips at one place within
 *  NOISE_CHIP_MERGE_SEC add up into one. */
export const noiseEvents: NoiseEvent[] = [];
let speakerAcc: { raw: number; heard: number; t: number } | null = null;   // the speaker: once a second, summed

/** His shout over his head (N3): what he yelled and when (view only, game time; no dice, so the sims never move). */
export interface Shout { src: ShoutSrc; line: string; t: number; face: 'grin' | 'panic' }
let shoutNow: Shout | null = null, shoutCount = 0;
const lastLine: Partial<Record<ShoutSrc, string>> = {};
const SHOUT_OF: Partial<Record<NoiseSrc, ShoutSrc>> = { yell: 'yell', boss: 'boss', vault: 'vault', level: 'level', slam: 'slam' };
/** The shout showing now, if any (it holds SHOUT_SEC). */
export function shoutShown(): Shout | null {
  const n = N();
  if (!n || !shoutNow) return null;
  const age = viewSec() - shoutNow.t;
  return age >= 0 && age < T.SHOUT_SEC ? shoutNow : null;
}
function shout(src: ShoutSrc, t: number): Shout | null {
  if (src === 'level' && shoutShown()) return null;   // a level up never replaces one
  const pool = SHOUTS[N().headset && src === 'yell' ? 'yellMic' : src];
  let k = (shoutCount++ * 7 + 3) % pool.length;   // walks the pool (7: coprime with every pool size); never the same line twice in a row
  if (pool[k] === lastLine[src] && pool.length > 1) k = (k + 1) % pool.length;
  lastLine[src] = pool[k];
  return (shoutNow = { src, line: pool[k], t, face: src === 'slam' ? 'panic' : 'grin' });
}
/** A new night: the chips and his shout from the last one go. */
export function noiseNight() { noiseEvents.length = 0; speakerAcc = null; shoutNow = null; }

/** How much of a sound she takes in right now, awake (the bar) or asleep (her waking bar): the multiplier, or 0. */
export function hearNow(): { m: number; asleep: boolean } {
  const n = N();
  if (!n || turnHolds()) return { m: 0, asleep: false };
  const a = n.apt;
  if (a.nap) return { m: 0, asleep: true };   // after the massage (#623): nothing wakes her
  if (a.asleep) {
    const owl = hasLife('owl') ? 1 - T.AFFIX_OWL : 1;   // of Slumber
    return { m: T.SLEEP_HEAR * sealNoise() * owl * (S.g.owned.includes('curtain') ? T.SHOP_CURTAIN_WAKE : 1) * (wearing('pjset') ? T.GIFT_PJ_WAKE : 1), asleep: true };
  }
  if (n.visit.stage !== 'idle' && n.visit.stage !== 'passing') return { m: 0, asleep: false };   // she is on her way or at your door: she's already coming
  return { m: hearing(), asleep: false };
}

/** The ear on her Noise row (#452, spec §3b): how well she hears you right now, 0 to 3 waves; -1 asleep (blank, as the row). The hearing the
 *  bar multiplies by (her room's distance x her activity's cover x the door seal), shown before a sound is made; never her room, never a number. */
export function earLevel(): number {
  const n = N();
  if (!n || n.apt.asleep) return -1;
  const m = hearing();
  return m <= 0 ? 0 : m < T.EAR_LEVELS[0] ? 1 : m < T.EAR_LEVELS[1] ? 2 : 3;
}

/** A Noise event: `v` before her hearing. Returns what she heard. */
export function noiseAdd(v: number, src: NoiseSrc = 'steady'): number {
  const n = N();
  if (!n || v <= 0 || !on('noise') || n.deskTease || n.rub || n.towel || n.hand) return 0;   // she is at his desk (#602): no Noise. Noise is Tuesday's (O4): before it nothing is heard, nothing wakes her, no chip, no shout
  const { m, asleep } = hearNow();
  const heard = v * m;
  if (asleep) n.apt.wake = Math.min(T.WAKE_UP, n.apt.wake + heard);
  else n.noise = Math.min(T.NOISE_NOW, n.noise + heard);
  if (src === 'steady' || turnHolds()) return heard;
  // the chips and his shout (N3, view only): not while she is on her way or at your door (she's coming; nothing reaches her)
  if (!asleep && m === 0 && n.visit.stage !== 'idle' && n.visit.stage !== 'passing') return heard;
  const t = viewSec(), sh = SHOUT_OF[src] ? shout(SHOUT_OF[src]!, t) : null;
  if (src === 'speaker') {   // the speaker: once a second, summed
    if (!speakerAcc || t - speakerAcc.t > 1.5) speakerAcc = { raw: 0, heard: 0, t };
    speakerAcc.raw += v; speakerAcc.heard += heard;
    if (t - speakerAcc.t < 1) return heard;
    v = speakerAcc.raw; const h = speakerAcc.heard; speakerAcc = null;
    chip(src, v, h, asleep, t, false);
    return heard;
  }
  if (v >= T.NOISE_CHIP_MIN || sh) chip(src, v, heard, asleep, t, !!sh);
  return heard;
}

function chip(src: Exclude<NoiseSrc, 'steady'>, raw: number, heard: number, asleep: boolean, t: number, onShout: boolean) {
  if (raw < T.NOISE_CHIP_MIN && !onShout) return;
  const at = ANCHOR[src], last = noiseEvents[noiseEvents.length - 1];
  if (last && last.at === at && !last.shout && !onShout && t - last.t >= 0 && t - last.t < T.NOISE_CHIP_MERGE_SEC) { last.raw += raw; last.heard += heard; return; }
  noiseEvents.push({ src, at, raw, heard, asleep, t, shout: onShout || undefined });
  if (noiseEvents.length > 24) noiseEvents.shift();
}

/** The bar's marks: past the first she comes when she's done; full, now. */
export const noiseSoon = () => N().noise >= T.NOISE_SOON;
/** Full = the number on her panel reads 100 (the bar drains before her routine looks, each frame, so an exact 100 would never
 *  be seen by it: found building N2). */
export const noiseFull = () => N().noise >= T.NOISE_NOW - 0.5;
