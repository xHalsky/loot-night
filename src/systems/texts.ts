import { S } from '../core/state';
import { T } from '../config/tuning';
import { sfx } from '../ui/audio';
import { tut } from './tutorial';
import { PRE_BY_ID, type PreId } from '../data/preemptive';
import { phoneDead } from './home';

// Incoming texts over the lying phone (#250; docs/design/party-voices.md section 4, phone.md). Every text that reaches
// the phone (her, the boss, the boys' chat) lands here: the first of a burst buzzes, and the buzz is Noise through the
// same hearing model as everything else on the desk. The renderer draws what is up (render/deskView.ts, desk.js).
// Visual and Noise only: nothing here reads or draws from the game's own random stream.

export type Chat = 'babe' | 'boys' | 'work';
interface Up { who: string; chat: Chat; text: string; age: number; sec: number; ask: boolean }
let ups: Up[] = [];
let since = 1e9;   // seconds since the last text came in: texts closer than PHONE_BURST_GAP_SEC are one burst
let last: Chat | null = null;   // where a click on the bubbles picks the phone up
let seen: object | null = null;

const N = () => S.g.night;
const CALLS = new Set(['mom', 'courier', 'friends']);

/** The phone is in your hand (a chat, a call, a text being typed, Billy's voice note): nothing buzzes or floats. */
function inHand(): boolean {
  const n = N(); if (!n) return false;
  const p = n.pre;
  return n.game?.kind === 'phone' || n.preMenu === 'phone' || (!!p && PRE_BY_ID[p.id as PreId]?.where === 'phone') || !!(S.g.voice && S.g.howto);
}
/** Lying face up on the desk and showing: a text may buzz and float over it. */
export function phoneUp(): boolean {
  const n = N(); if (!n || S.g.screen !== 'night') return false;
  return n.phoneDown <= 0 && !inHand() && !n.interrupts.some(i => CALLS.has(i.kind));
}

/** A text came in. who: the sender's name as the phone shows it; chat: which chat a click opens; ask: her text, waiting
 *  for an answer (it carries the timer chip). Face down, in your hand or in a call: it is in the chat and nothing else. */
export function textIn(who: string, chat: Chat, text: string, ask = false) {
  const n = N(); if (!n) return;
  const burst = since >= T.PHONE_BURST_GAP_SEC;
  since = 0;
  if (!phoneUp() || phoneDead()) return;
  if (burst) {   // the first text of a burst buzzes once; the rest of it is silent
    sfx.vibMsg();
    n.noise = Math.min(100, n.noise + T.PHONE_BUZZ_NOISE);
    tut('buzz');
  }
  ups.push({ who, chat, text, age: 0, sec: T.TEXTBUB_SEC + T.TEXTBUB_PER_CHAR * text.length, ask });
  if (ups.length > T.TEXTBUB_MAX) ups.shift();
  last = chat;
}

export function updateTexts(dt: number) {
  const n = N();
  if (n !== seen) { seen = n; ups = []; since = 1e9; last = null; }
  since += dt;
  for (const u of ups) u.age += dt;
  ups = ups.filter(u => u.age < u.sec + T.TEXTBUB_FADE);
}
/** The phone was picked up: what floated over it is read. */
export function textsClear() { ups = []; }
/** Which chat a click on the phone opens: the newest text still up, or none (the home screen). */
export const textChat = (): 'babe' | 'boys' | null => (ups.length && last && last !== 'work' ? last : null);

/** What floats over the phone now: oldest first, at most TEXTBUB_MAX. head: the bubble that carries the name (the first
 *  of a run from one sender); a: 1 solid, down to 0 as it fades; chip: seconds left on her text's answer. */
export function textsView() {
  const n = N(); if (!n || !ups.length || !phoneUp()) return [];
  const ask = n.interrupts.find(i => i.kind === 'text');
  return ups.map((u, k) => ({
    who: u.who, chat: u.chat, text: u.text, head: k === 0 || ups[k - 1].who !== u.who,
    a: u.age < u.sec ? 1 : Math.max(0, 1 - (u.age - u.sec) / T.TEXTBUB_FADE), age: u.age,
    chip: u.ask && ask && k === ups.length - 1 ? Math.ceil(ask.t) : 0,   // on the newest one only
  }));
}
