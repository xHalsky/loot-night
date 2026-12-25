import { S } from '../core/state';
import { T } from '../config/tuning';
import { sfx } from '../ui/audio';
import { tut } from './tutorial';
import { PRE_BY_ID, type PreId } from '../data/preemptive';
import { phoneDead } from './home';
import { noiseAdd, noiseEvents } from './noise';
import { viewSec } from './standstill';

// Incoming texts over the lying phone (#250; docs/design/party-voices.md section 4, phone.md). Every text that reaches
// the phone (her, the boss, the boys' chat) lands here: the first of a burst buzzes, and the buzz is Noise through the
// same hearing model as everything else on the desk. The renderer draws what is up (render/deskView.ts, desk.js).
// Visual and Noise only: nothing here reads or draws from the game's own random stream.

export type Chat = 'babe' | 'boys' | 'work';
interface Up { who: string; chat: Chat; text: string; age: number; sec: number; ask: boolean; buzz?: { n: number; t: number } }   // buzz: the Noise chip its buzz made (what she heard, when): the bubble keeps room for it on its header row
let ups: Up[] = [];
let since = 1e9;   // seconds since the last text came in: texts closer than PHONE_BURST_GAP_SEC are one burst
let last: Chat | null = null;   // where a click on the bubbles picks the phone up
let seen: object | null = null;
// The lying phone's screen wakes with every text (the Banners state): what it shows, newest first, and how long it stays lit
// once the last bubble is gone. The bubbles are in addition to it, never instead of it (2026-12-04).
let ban: { who: string; chat: Chat; text: string }[] = [];
let lit = 0;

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
  if (chat === 'babe') n.herTextAt = n.clock;   // her last text, whatever it was (J5's spacing)
  const burst = since >= T.PHONE_BURST_GAP_SEC;
  since = 0;
  if (!phoneUp() || phoneDead()) return;
  let buzz: Up['buzz'];
  if (burst) {   // the first text of a burst buzzes once; the rest of it is silent
    sfx.vibMsg();
    noiseAdd(T.PHONE_BUZZ_NOISE, 'buzz');
    const e = noiseEvents[noiseEvents.length - 1]; if (e?.src === 'buzz' && e.t === viewSec()) buzz = { n: Math.round(e.heard), t: e.t };
    tut('buzz');
  }
  ups.push({ who, chat, text, age: 0, sec: T.TEXTBUB_SEC + T.TEXTBUB_PER_CHAR * text.length, ask, buzz });
  if (ups.length > T.TEXTBUB_MAX) { const gone = ups.shift()!; if (gone.buzz) ups[0].buzz ??= gone.buzz; }   // pushed out while its chip may still show: the next one carries it
  ban.push({ who, chat, text }); if (ban.length > T.TEXTBUB_MAX) ban.shift();
  lit = T.TEXTBUB_LIT_AFTER_SEC;   // lit from this very frame: deskView reads it before the next update
  last = chat;
}

export function updateTexts(dt: number) {
  const n = N();
  if (n !== seen) { seen = n; ups = []; since = 1e9; last = null; ban = []; lit = 0; }
  since += dt;
  for (const u of ups) u.age += dt;
  ups = ups.filter(u => u.age < u.sec + T.TEXTBUB_FADE);
  if (!phoneUp()) { ban = []; lit = 0; }   // face down, in your hand or in a call: its own states take over
  else if (ups.length) lit = T.TEXTBUB_LIT_AFTER_SEC;   // while any bubble is visible, plus this long after
  else if ((lit -= dt) <= 0) { lit = 0; ban = []; }
}
/** A bubble is over the lying phone now (fading ones too): its screen shows only a hint (phone-bubbles-fix §D). */
export const textsUp = () => ups.length > 0 && phoneUp();
/** The phone was picked up: what floated over it is read. */
export function textsClear() { ups = []; ban = []; lit = 0; }
/** Which chat a click on the phone opens: the newest text still up, or none (the home screen). */
export const textChat = (): 'babe' | 'boys' | null => (ups.length && last && last !== 'work' ? last : null);

/** The lock screen the lying phone shows while a text is fresh (the Banners state), newest first, or null: while any bubble is up
 *  and TEXTBUB_LIT_AFTER_SEC after. tint: whose colour the desk light takes (the newest text's sender). */
export function textsWake(): { banners: { app: 'msg' | 'work'; who: string; what: string }[]; tint: Chat } | null {
  if (!ban.length || !phoneUp() || (!ups.length && lit <= 0)) return null;
  const b = ban.slice().reverse();
  return {
    banners: b.map(x => x.chat === 'work' ? { app: 'work' as const, who: 'Boss', what: x.text } : x.chat === 'boys' ? { app: 'msg' as const, who: 'The Boys', what: `${x.who}: ${x.text}` } : { app: 'msg' as const, who: 'Jessie', what: x.text }),
    tint: b[0].chat,
  };
}

/** What floats over the phone now: oldest first, at most TEXTBUB_MAX. head: the bubble that carries the name (the first
 *  of a run from one sender); a: 1 solid, down to 0 as it fades; chip: seconds left on her text's answer. */
export function textsView() {
  const n = N(); if (!n || !ups.length || !phoneUp()) return [];
  const ask = n.interrupts.find(i => i.kind === 'text');
  return ups.map((u, k) => ({
    who: u.who, chat: u.chat, text: u.text, head: k === 0 || ups[k - 1].who !== u.who,
    a: u.age < u.sec ? 1 : Math.max(0, 1 - (u.age - u.sec) / T.TEXTBUB_FADE), age: u.age,
    chip: u.ask && ask && k === ups.length - 1 ? Math.ceil(ask.t) : 0,   // on the newest one only
    buzz: u.buzz,
  }));
}
