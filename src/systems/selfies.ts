// Selfies (fan-service step 5, #92; decisions 2026-11-20: no Gallery, the photo opens in a window beside the phone).
// One in three of her texts after midnight (the waking meter's "are you coming to bed?") carries a photo: a mirror
// selfie in your jersey, or under the duvet. In her chat it's a crop with a gold ring and its 60 s; tap it and the whole
// photo opens beside the phone (hands busy), Goodwill +5 the first time. Not opened in 60 s: "Jessie unsent a photo."
// Face-down or a dead phone, you miss it. She wears her top gift in the mirror one.
import { T } from '../config/tuning';
import { S, N, type ChatLine } from '../core/state';
import { chance, pick } from '../core/rng';
import { herSay } from './messages';
import { addGoodwill } from './goodwill';
import { sfx } from '../ui/audio';
import { moodZone } from './meters';
import { textIn } from './texts';
import { SHOTS } from '../data/voice';
import { plog } from './plog';

/** With her text: maybe a photo. */
export function maybeSelfie(): boolean {
  if (!chance(T.SELFIE_CHANCE)) return false;
  sendSelfie();
  return true;
}
export function sendSelfie(key?: string, keep = false, stay = false) {
  const n = N(), top = n.wear.top;
  const k = key ?? pick(['jersey', 'duvet']);
  herSay('photo', k === 'jersey' && top ? `jersey:${top}` : k);   // in her gift (#91), if she has one on tonight
  const t = S.g.herThread!; t[t.length - 1].at = n.threat;
  if (keep) t[t.length - 1].keep = true;   // Monday's goodnight selfie never unsends in 60 s (that is Friday's rule); it goes with the night
  if (stay) t[t.length - 1].stay = true;   // a weekday selfie (0.368.0) never unsends, not even at the night's end; no 60 s on it
}
/** Monday's goodnight (O4, spec §6 chapter 4): as she goes to bed, her text. Mood not red (the Sweet star's own test, easy on purpose):
 *  the duvet selfie and "night night"; otherwise "night" alone. Once a night. */
export function goodnightText() {
  const n = N();
  if (n.goodnight) return;
  n.goodnight = true;
  const happy = moodZone(n.mood) !== 'red', line = happy ? 'night night' : 'night';   // no heart: the chat's tiny face has no ♥ (the monkey's missing-glyph report), spec §15 said pixel it or drop it
  herSay('l', line); textIn('Jessie', 'babe', line);
  if (happy) sendSelfie('duvet', true);
}
/** The photo lines still waiting to be opened, and how long each has. */
export const photoLeft = (l: ChatLine) => l.s === 'photo' && !l.seen && !l.stay && l.night === S.g.nightsPlayed ? Math.max(0, T.SELFIE_SEC - (N().threat - (l.at ?? 0))) : null;

/** Tap the crop: the whole photo beside the phone. idx: its line in her thread. */
export function openPhoto(idx: number) {
  const n = N(), l = S.g.herThread?.[idx];
  if (!l || l.s !== 'photo') return;
  const first = !l.seen;
  l.seen = true;
  n.photo = { key: l.text, first, clock: l.clock, t: 0 };
  if (first) addGoodwill(T.SELFIE_GOODWILL, 'her photo');
  sfx.click();
}
/** A screenshot of the boys (E6, #547), from their chat or while it is still up at 20:00: the same window, nothing paid. */
export const isShot = (key: string) => key in SHOTS;
export function openShot(key: string) {
  const n = N(), l = S.g.voice ? undefined : S.g.boysThread?.find(x => x.s === 'photo' && x.text === key);
  if (S.g.voice) S.g.voice.opened = true;
  if (l) l.seen = true;
  n.photo = { key, first: false, clock: l?.clock ?? n.clock, t: 0, boys: true };
  plog('shot_open', { key });
  sfx.click();
}
export function closePhoto() { const n = N(); if (n.photo) { n.photo = null; sfx.click(); } }

/** Every frame: unopened photos go after 60 s (and at a night's end, any left from it). */
export function updateSelfies(dt: number) {
  const n = N(), th = S.g.herThread;
  if (n.photo) n.photo.t += dt;
  if (!th) return;
  for (let i = 0; i < th.length; i++) {
    const l = th[i];
    if (l.s !== 'photo' || l.seen || l.stay) continue;   // a weekday selfie stays (0.368.0)
    if (l.night !== S.g.nightsPlayed || (!l.keep && n.threat - (l.at ?? 0) >= T.SELFIE_SEC)) th[i] = { ...l, s: 'sys', text: 'Jessie unsent a photo.' };
  }
}
