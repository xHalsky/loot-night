// Her life texts (J5, 0.235.0; docs/design/evenings.md §4, the lines in data/jessie.ts LIFE_TEXTS): 1 or 2 a night, Tuesday to
// Sunday, about her own evening, through her existing texts (the bubbles over the phone; face up, the first of a burst
// buzzes, and the buzz is Noise like every text). Only while she is doing what the line is about; never while asleep,
// never during a visit (or her lean-in, or a cuddle); never within LIFE_TEXT_GAP_MIN game minutes of another text of hers.
// No answer needed, no timer, no cost for ignoring; they stay in her chat. Their own dice, seeded by the night.
import { fakeOk, fakeStart } from './fakeouts';
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { on } from './week';
import { herSay } from './messages';
import { textIn } from './texts';
import { plog } from './plog';
import { LIFE_TEXTS, LifeText, WEEKDAY_PHOTOS, type WeekdayPhoto } from '../data/jessie';
import { sendSelfie } from './selfies';
import { realLifeFree, demandActive } from './reallife';
import { isBossBattle } from './dungeon';
import { lootHolding } from './loot';
import { herStage } from './apartment';
import { ACT_BY_ID } from '../data/apartment';

function lifeRand(): number {
  const n = N();
  n.lifeRng = ((n.lifeRng ?? (0x27d4eb2f ^ Math.imul((S.g.day ?? 0) + 1, 0x9e3779b1))) + 0x6D2B79F5) >>> 0;
  let t = n.lifeRng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const span = ([a, b]: [number, number]) => a + lifeRand() * (b - a);

/** Does this line fit what she is doing now? */
export function fits(x: LifeText): boolean {
  const n = N(), act = n.apt.activity;
  if (x.dog && !on('dog')) return false;
  if (x.act === 'any') return act !== 'shower' && act !== 'sleep';
  if (x.act === 'bed') return act === 'mask' && !n.apt.dressing || (act === 'phone' && n.clock >= T.BED_CLOTHES_FROM);
  return act === x.act;
}
/** Can she text now (not counting the line)? */
export function lifeFree(): boolean {
  const n = N();
  if (n.apt.asleep || n.visit.stage !== 'idle' || n.lap || n.game?.kind === 'cuddle') return false;
  return n.herTextAt == null || n.clock - n.herTextAt >= T.LIFE_TEXT_GAP_MIN;
}

/** Her weekday selfies' own dice (0.368.0): a stream of their own, seeded by the day, so a photo never moves the life texts' dice. */
function photoRand(): number {
  const n = N();
  n.photoRng = ((n.photoRng ?? (0x51ed270b ^ Math.imul((S.g.day ?? 0) + 1, 0x85ebca6b))) + 0x6D2B79F5) >>> 0;
  let t = n.photoRng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** A calm moment for a photo (spec §1): no visit or her lean-in (lifeFree), nothing else asking for him and the real-life gap since the
 *  last thing that did (realLifeFree: also no boss wind-up), no boss fight, no rare drop holding the walk. */
export function photoCalm(herCalmOk = false): boolean {
  const n = N();
  const free = herCalmOk   // Monday's photo: her own calm (the lean night's first stretch, held through his hour) is not him being busy
    ? !demandActive() && n.threat - n.lastDemand >= T.REAL_LIFE_GAP_SEC && !n.enemies.some(e => (e.wind ?? 0) > 0)
    : realLifeFree();
  return free && !(n.location === 'dungeon' && n.phase === 'battle' && isBossBattle()) && !lootHolding();
}
/** The photos that fit what she is doing now and she hasn't sent this save (the couch set by the TV's stage). */
export function photosNow(): WeekdayPhoto[] {
  const n = N(), act = n.apt.activity, sent = S.g.photosSent ?? [];
  return WEEKDAY_PHOTOS.filter(p => p.pic && !sent.includes(p.key) && p.act === act && (p.tv == null || p.tv === Math.min(3, herStage())) && (!p.fake || fakeOk(p.fake)));
}

/** Every step of the night (real life on). */
/** Monday's one photo (weekday-selfies §6, Paweł 2026-12-21): during his promised hour, at the first calm moment after the route's
 *  `merchant` moment and before MONDAY_PHOTO_BY, her show starts and she sends `couch_intro`. Once a save, never unsent. Missed: none. */
export function mondayPhoto() {
  const n = N(), key = 'couch_intro', p = WEEKDAY_PHOTOS.find(x => x.key === key);
  if (!p || n.monPhoto != null || n.turn?.stage !== 'allow' || !n.monMerchant) return;
  if ((S.g.photosSent ?? []).includes(key)) { n.monPhoto = false; return; }   // a "Monday, again" after it came: once a save
  if (n.clock >= T.MONDAY_PHOTO_BY) { n.monPhoto = false; return; }   // a slow first hour: no Monday photo
  if (!lifeFree() || !photoCalm(true)) return;
  const a = n.apt, d = ACT_BY_ID.tv.dur;   // her hour on the couch: the TV from 20:00, its timer held at the start (intro) until her routine starts at 21:00
  if (a.activity !== 'tv' || herStage() !== 0) { a.activity = 'tv'; a.room = 'living'; a.dur = a.t = (d[0] + d[1]) / 2; }   // never seen; kept so the photo always matches
  herSay('l', p.line); textIn('Jessie', 'babe', p.line); sendSelfie(key, false, true);
  (S.g.photosSent ??= []).push(key); n.monPhoto = true;
  plog('life_text', { act: 'tv', text: p.line, photo: key, monday: true });
}

/** Every step of the night (real life on). */
export function updateLifeTexts() {
  const n = N();
  if ((S.g.day ?? 0) % 7 === 0) { mondayPhoto(); return; }   // Monday: no life texts; her one photo before 21:00
  if (!n.life) n.life = { left: lifeRand() < T.LIFE_TEXT_TWO_CHANCE ? 2 : 1, at: span(T.LIFE_TEXT_FIRST_SEC), sent: [] };
  const L = n.life;
  if (L.left <= 0 || n.threat < L.at || !lifeFree()) return;
  const pool = LIFE_TEXTS.filter(x => !L.sent.includes(x.line) && fits(x));
  if (!pool.length) return;   // nothing fits what she is doing: she waits for the next thing
  const x = pool[Math.floor(lifeRand() * pool.length)];
  // a weekday selfie (0.368.0): the night's first life text at a calm moment carries one, if a photo fits; its own line goes with it
  const ph = !L.photo && photoCalm() ? photosNow().filter(p => !L.sent.includes(p.line)) : [];
  if (ph.length) {
    const p = ph[Math.floor(photoRand() * ph.length)];
    herSay('l', p.line); textIn('Jessie', 'babe', p.line); sendSelfie(p.key, false, true);
    (S.g.photosSent ??= []).push(p.key); L.photo = true;
    if (p.fake) fakeStart(p.fake);   // the fakeout B (#527): tonight's, spent when sent
    L.sent.push(p.line); L.left--; L.at = n.threat + span(T.LIFE_TEXT_NEXT_SEC);
    plog('life_text', { act: n.apt.activity, text: p.line, photo: p.key });
    return;
  }
  herSay('l', x.line); textIn('Jessie', 'babe', x.line);
  L.sent.push(x.line); L.left--; L.at = n.threat + span(T.LIFE_TEXT_NEXT_SEC);
  plog('life_text', { act: n.apt.activity, text: x.line });
}
