// The lap sit (fan-service step 10, #86; grid doc 7m). From Saturday, at Goodwill LAP_GOODWILL or more, a chat visit
// becomes her on your lap: she comes in humming as for a chat, then sits on your lap facing the monitor to watch you
// play. No check (she knows what you're doing): KEEP PLAYING. The back of her head and her shoulder cover the battle's
// left third and you play around her. She asks three things about the game (sweet / meh / rude, as the chat); a
// question ignored for LAP_SIT_ASK_SEC and she takes your mouse ("You stopped talking to me. My turn!"): skills blocked
// LAP_MOUSE_SEC, or till you answer her. "ooh, shiny" on rare or better drops. She gets up after the three, or after
// LAP_SIT_SEC. Each answer is the answer table's (systems/answers.ts); Goodwill for 2 or more sweet, as the chat.
import { T } from '../config/tuning';
import { N } from '../core/state';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');
import { sfx } from '../ui/audio';
import { applyAnswer, answerHold, SWEET, RUDE, SILENT, type AnswerKind } from './answers';
import { addGoodwill } from './goodwill';
import { herAskBegin, herTyping } from './herType';

export interface LapSitQ { q: string; a: [string, string, string] }   // [sweet, meh, rude]
export const LAP_SIT_QS: LapSitQ[] = [
  { q: 'Which one is you? The one with the shield?', a: ['Yep. I protect everyone.', 'The knight.', 'Shh, boss fight.'] },
  { q: 'What does the purple one do?', a: ['Magic. Like you.', 'Fire, mostly.', 'Stop pointing at the screen.'] },
  { q: 'Can I name the next sword?', a: ['Only after you.', 'Sure, whatever.', 'No. It has stats.'] },
  { q: 'Is that gold? Are we rich?', a: ['Rich in you.', 'Kind of.', 'Shh. I am counting it.'] },
  { q: 'Why is everyone so angry in there?', a: ['They are jealous of you.', 'It is a dungeon.', 'You are blocking the healer.'] },
  { q: 'Do I get loot for sitting here?', a: ['You ARE the loot.', 'No.', 'You get a talk about aggro.'] },
];
export const LAP_MOUSE_Q: LapSitQ = { q: 'You stopped talking to me. My turn!', a: ["Okay, I'm here.", 'Give it back!', 'The boss!'] };

/** The question on the table right now. */
export function lapSitQ(): LapSitQ | null {
  const c = N().visit.chat;
  if (N().visit.result !== 'lap' || !c) return null;
  return c.mouse ? LAP_MOUSE_Q : LAP_SIT_QS[c.order[c.asked]];
}

/** She comes in and sits on your lap. */
export function sitDown() {
  const n = N(), v = n.visit;
  const order = LAP_SIT_QS.map((_, i) => i).sort(() => Math.random() - 0.5);
  v.result = 'lap'; v.t = T.LAP_SIT_SEC;
  v.chat = { order, asked: 0, good: 0, bad: 0, t: T.LAP_SIT_ASK_SEC, line: `"${LAP_SIT_QS[order[0]].q}"`, last: -1 };
  n.lapMouse = 0; seen.clear(); seed();
  sfx.kiss(); herAskBegin(v.chat.line);
  toast('She sits on your lap.', '#ff9ab8');
  n.lapSay = { text: 'keep playing, i wanna watch', t: 2.5 };   // on your lap her words are by her head, not at the door (#139)
}

/** kind: 0 sweet, 1 meh, 2 rude, 3 silence. Each answer is the table's (systems/answers.ts, 0.226.0), applied now; a rude
 *  one ends the lap sit (she gets off). A question ignored is silence and she takes your mouse ("My turn!"); answering that
 *  gets it back, ignoring it too is silence again. Goodwill for the whole talk: 2 or more sweet. */
/** On your lap, her question waits for an answer. */
export const lapOpen = () => { const v = N().visit; return v.result === 'lap' && !!v.chat && !v.chat.react; };
export function lapSitAnswer(kind: number, timeout = false) {
  const n = N(), v = n.visit, c = v.chat;
  if (!c || !lapOpen()) return;
  const wasMouse = !!c.mouse, k = (timeout ? SILENT : kind) as AnswerKind;
  if (k === SWEET) c.good++; else if (k === RUDE) c.bad++;
  c.last = k;
  const line = applyAnswer(k, 'lapsit', c.asked + (wasMouse ? 1 : 0));
  n.lapSay = { text: line.toLowerCase(), t: Math.max(answerHold(k), 1.2) };   // on your lap her words are by her head (#139)
  if (timeout && !wasMouse) {   // ignored: she takes your mouse
    c.mouse = true; c.t = T.LAP_MOUSE_SEC; n.lapMouse = T.LAP_MOUSE_SEC; c.line = `"${LAP_MOUSE_Q.q}"`;
    n.lapSay = { text: 'my turn!', t: T.LAP_MOUSE_SEC };
    herAskBegin(c.line);
    return;
  }
  c.asked++; c.mouse = false;
  if (wasMouse) n.lapMouse = 0;
  c.react = { line: `"${line}"`, t: answerHold(k), end: k === RUDE || c.asked >= T.CHAT_QUESTIONS };
}
/** Her reaction is over: the next question, or she gets up. */
function lapSitNext() {
  const c = N().visit.chat!, end = c.react!.end;
  c.react = null;
  if (end) { lapSitEnd(); return; }
  c.t = T.LAP_SIT_ASK_SEC; c.line = `"${LAP_SIT_QS[c.order[c.asked]].q}"`; herAskBegin(c.line);
}

/** She gets up: Goodwill for a good talk (the Mood was paid per answer). */
export function lapSitEnd() {
  const n = N(), v = n.visit, c = v.chat;
  if (v.result !== 'lap') return;
  v.chat = null; v.t = 1.6; n.lapMouse = 0; n.lapSay = null;
  const good = c?.good ?? 0, bad = c?.bad ?? 0;
  if (good >= 2) { v.result = 'lapGood'; addGoodwill(T.GOODWILL_CHAT, 'on your lap'); toast('She kisses your cheek and hops off. "Go get them, knight."', '#6fcf7f'); }
  else if (bad) { v.result = 'lapBad'; toast('"Fine. Enjoy your report." She gets up.', '#ff8a80'); }
  else { v.result = 'lapMeh'; toast('"Okay, nerd. Go play."', '#ffb07a'); }
}

// "ooh, shiny": new rare or better items on the floor while she sits with you
const seen = new Set<unknown>();
const shiny = (l: { entry: { kind: string; item?: { rarity: string } } }) => l.entry.kind === 'item' && ['rare', 'epic', 'legendary'].includes(l.entry.item!.rarity);
function seed() { N().floorLoot.forEach(l => seen.add(l)); }

/** Every frame while she sits on your lap. */
export function updateLapSit(dt: number) {
  const n = N(), c = n.visit.chat;
  if (!herTyping()) n.lapMouse = Math.max(0, n.lapMouse - dt);   // her question is typing: her mouse time waits with its bar (0.264.0)
  if (n.lapSay && (n.lapSay.t -= dt) <= 0) n.lapSay = null;
  for (const l of n.floorLoot) if (!seen.has(l)) { seen.add(l); if (shiny(l as never)) { n.lapSay = { text: (l as never as { entry: { item: { rarity: string } } }).entry.item.rarity === 'legendary' ? 'OOH. shiny!!' : 'ooh, shiny', t: T.LAP_SAY_SEC }; sfx.kiss(); } }
  if (!c) return;
  if (c.react) { c.react.t -= dt; if (c.react.t <= 0) lapSitNext(); return; }
  if (herTyping()) return;   // her bar does not drain while she types
  c.t -= dt;
  if (c.t <= 0) lapSitAnswer(SILENT, true);   // silence (and the first time, she takes the mouse)
}

/** The skills are blocked while she has your mouse. */
export const lapMouse = () => { const n = N(); return n.visit.result === 'lap' && n.lapMouse > 0; };
/** She is on your lap right now (the webcam, the overlay). */
export const onLap = () => { const v = N().visit; return v.stage === 'in' && v.result === 'lap'; };
