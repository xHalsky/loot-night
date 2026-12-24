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
import { rules } from './week';
import { plog } from './plog';
import { GOODNIGHT_LINE, GOODNIGHT_LINE_RED } from '../data/teases';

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
  if (keep) t[t.length - 1].keep = true;   // her goodnight selfie never unsends in 60 s (that is Friday's rule); it goes with the night
  if (stay) t[t.length - 1].stay = true;   // a weekday selfie (0.368.0) and Monday's goodnight photo never unsend, not even at the night's end; no 60 s on it
}
/** Her goodnight (O4), as she goes to bed, once a night. Monday's (claude/loot-night-big-teases.md §4, #601): her text and her photo in bed, whatever her
 *  Mood (red: cooler words, the same photo), on every Monday played; the photo never goes, not even with the night. The other nights she goes to bed: Mood
 *  not red (the Sweet star's own test, easy on purpose) "night night" and the photo with his pillow, else "night" alone. */
export function goodnightText() {
  const n = N();
  if (n.goodnight) return;
  n.goodnight = true;
  const happy = moodZone(n.mood) !== 'red', monday = rules().day % 7 === 0, line = monday ? (happy ? GOODNIGHT_LINE : GOODNIGHT_LINE_RED) : happy ? 'night night' : 'night';   // no heart: the chat's tiny face has no ♥
  herSay('l', line); textIn('Jessie', 'babe', line);
  if (monday) sendSelfie('goodnight', false, true); else if (happy) sendSelfie('pillow', true);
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
