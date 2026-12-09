// The week-one cliffhanger (#312; claude/loot-night-biomes.md 1): once per save, after the first Sunday is passed (night.ts sets
// weekOne 'due'; whatever the stars, whatever the floor). From that morning's button it plays on the morning's own canvas:
//   map   the realm's announcement, a still (data/stills.ts week_one_map: the dither, the picture, its one-line card waiting for a
//         click, the dither out), the same read-wait as every still (systems/readwait.ts)
//   chat  the phone in your hand, The Boys' chat: three bubbles, each after its typing dots (data/voice.ts WEEK_ONE_CHAT)
//   end   "End of week one." in the results' look and Continue; it goes to the title
// Nothing is asked of the player: no question, rating or prompt, here or after. No night's rules change; nothing plays Monday to
// Saturday. In a playtest build the save stops at the title ("Week two is coming."), a repeat of week one would muddy the
// reaction; the dev server and the dev panel carry on into the repeat week as before.
import { T } from '../config/tuning';
import { S } from '../core/state';
import { STILLS } from '../data/stills';
import { WEEK_ONE_CHAT } from '../data/voice';
import { sfx } from '../ui/audio';
import { plog } from './plog';
import { save, savedWeekOne } from './save';
import { newReadWait, readBot, readPress, readTick } from './readwait';

export const CLIFF_STILL = 'week_one_map';
const cardUp = () => T.STILL.card + T.STILL.cardSec;

/** The first Sunday is passed and its cliffhanger has not been seen: the morning's button (and the title's Continue) plays it. */
export const cliffDue = () => S.g.weekOne === 'due';
/** The save has seen the cliffhanger's end card: in a playtest build (not the dev server) the title stops there. */
export const weekOneStop = (devServer: boolean) => !devServer && (S.g.weekOne === 'ended' || savedWeekOne() === 'ended');   // the title has not loaded the save yet: it reads the flag from storage

/** Starts it: the map first. Logged (night 6 = Sunday, the night's end clock). */
export function cliffStart() {
  const r = S.g.results;
  S.g.cliff = { stage: 'map', t: 0, skip: null, rd: newReadWait(), clock: r?.endClock ?? -1 };
  S.g.screen = 'cliff';
  plog('cliff', { n: r?.day ?? 6, c: r?.endClock ?? -1, step: 'shown' });
}

/** What the chat shows at t seconds into its stage: how many bubbles are in, and who is typing the next (null: nobody). */
export function cliffChatAt(t: number): { shown: number; typing: string | null; done: boolean } {
  const C = T.CLIFF;
  for (let k = 0; k < WEEK_ONE_CHAT.length; k++) {
    const lands = C.chatFirst + k * C.chatGap;
    if (t < lands - C.chatTyping) return { shown: k, typing: null, done: false };
    if (t < lands) return { shown: k, typing: WEEK_ONE_CHAT[k][0], done: false };
  }
  const last = C.chatFirst + (WEEK_ONE_CHAT.length - 1) * C.chatGap;
  return { shown: WEEK_ONE_CHAT.length, typing: null, done: t >= last + C.chatHold };
}

let bubblesIn = 0;
/** One step (the game's frame while the screen is 'cliff'). */
export function updateCliff(dt: number) {
  const c = S.g.cliff; if (!c || S.g.screen !== 'cliff') return;
  c.t += dt;
  if (c.stage === 'map') {
    const bot = readBot();
    if (c.skip == null) {
      if (bot) { if (c.t >= T.STILL.out) c.skip = T.STILL.out; }
      else if (c.t >= cardUp() && readTick(c.rd, c.t, cardUp(), dt, true)) c.skip = c.t;
    }
    if (c.skip != null && c.t >= c.skip + T.STILL.outSec) { c.stage = 'chat'; c.t = 0; c.skip = null; bubblesIn = 0; }
  } else if (c.stage === 'chat') {
    const k = cliffChatAt(c.t);
    if (k.shown > bubblesIn) { bubblesIn = k.shown; sfx.chatIn(); }
    if (k.done) { c.stage = 'end'; c.t = 0; }
  }
}

/** A click, Space or Enter (or Esc): the map's card finishes rising, then goes on once it is read (the read-wait's rule); the chat
 *  goes on to the end card once all three bubbles are in; the end card's Continue. True if it did something. */
export function cliffPress(): boolean {
  const c = S.g.cliff; if (!c || S.g.screen !== 'cliff') return false;
  if (c.stage === 'map') {
    if (c.skip != null || c.t < T.STILL.skipAt) return false;
    const r = readPress(c.rd, c.t, T.STILL.card, cardUp());
    if (r === 'complete') { c.t = cardUp(); return true; }
    if (r === 'proceed') { c.skip = c.t; return true; }
    return false;
  }
  if (c.stage === 'chat') { if (cliffChatAt(c.t).shown < WEEK_ONE_CHAT.length) return false; c.stage = 'end'; c.t = 0; return true; }
  if (c.t < T.CLIFF.endIn) return false;
  return cliffEnd();
}
/** The map's card is up and waits for a press (the ▼ may show). */
export const cliffWaits = () => { const c = S.g.cliff; return !!c && c.stage === 'map' && c.skip == null && c.t >= cardUp(); };

/** Continue on the end card: the save is marked, the title comes (the playtest build stops there; the dev server's Continue carries on). */
export function cliffEnd(): boolean {
  const c = S.g.cliff; if (!c || c.stage !== 'end') return false;
  plog('cliff', { n: S.g.results?.day ?? 6, c: c.clock, step: 'end' });
  S.g.weekOne = 'ended'; S.g.cliff = null; S.g.screen = 'title';
  save();
  return true;
}

/** For the renderer: the stage and what to draw. */
export function cliffView() {
  const c = S.g.cliff!, st = STILLS[CLIFF_STILL];
  return { stage: c.stage, t: c.t, skip: c.skip, card: st.card, chat: cliffChatAt(c.t), lines: WEEK_ONE_CHAT, rd: c.rd };
}
