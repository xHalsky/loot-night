// Her voice on the desk (claude/loot-night-her-voice.md, 0.264.0). Every question of hers (her aside, the chat's, the lap sit's, the
// cuddle ask, the towel and the wine, the first Monday's turn) types into her window letter by letter, with a short murmur of hers
// at the first letter, so a player deep in Age of Judgment knows she spoke. Her reply bar does not drain while she types: the rules'
// timers read `herTyping()` and wait. Her pills show once the last letter is in.
//   - the typing is game time (the seeded sims see the timer start move); on the first Monday's turn the game crawls, so it runs in real seconds there;
//   - the headset on: she is muffled, so nothing types and nothing murmurs (the line is whole when it comes off, with the time left intact);
//   - a question shown again (the headset off, a step that shows the same line) is not typed again and does not murmur again;
//   - the murmur is one of three, random, never the same twice in a row, on its own dice (never Math.random: the sims' dice stay where they were).
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { sfx } from '../ui/audio';
import { turnScale } from './turn';

/** The lines the window and the rules both name (her window draws them, the rules start their typing). */
export const CUDDLE_LINE = '"Come cuddle for a bit?"';
export const TURN_LINE = '"It\'s nine. You said one hour."';
export const askLine = (kind: 'towel' | 'wine' | 'feet') => kind === 'feet' ? '"Babe? My feet are dying. Those heels."' : kind === 'towel' ? '"I forgot my towel. Bring me one?"' : '"Bring my wine? It\'s on the counter."';

/** The tests: each murmur she made, as picked (0, 1, 2). */
export const murmurLog: number[] = [];

/** Her next murmur: 0, 1 or 2, never the one before. A small generator in the night's state, so a seeded night replays exactly. */
function murmurPick(): number {
  const n = N();
  const m = (n.murmur ??= { last: -1, rng: (0x9e3779b1 ^ Math.imul(S.g.day + 1, 0x85ebca6b)) >>> 0 });
  m.rng = (m.rng + 0x6D2B79F5) >>> 0;
  let t = m.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  let k = Math.floor(r * 3);
  if (k === m.last) k = (k + 1 + Math.floor(r * 6) % 2) % 3;   // never the same twice: one of the other two
  m.last = k; murmurLog.push(k); if (murmurLog.length > 60) murmurLog.shift();
  return k;
}

/** She asks: `line` (as her window shows it, quotes and all) starts typing now, and she murmurs, unless the headset is on. */
export function herAskBegin(line: string) {
  const n = N(); if (!n) return;
  if (n.headset) { n.herTy = { line, t: line.length / T.HER_ASK_CPS }; return; }   // muffled: no typing, no murmur
  n.herTy = { line, t: 0 };
  sfx.herMurmur(murmurPick());
}
/** A question of hers is on screen: her aside, the chat's, the lap sit's or the cuddle ask in the doorway, the towel or the wine, the turn's. */
function questionUp(): boolean {
  const n = N(), v = n.visit;
  return !!n.herAsk || n.turn?.stage === 'ask' || (v.stage === 'in' && (v.result === 'quip' || v.result === 'chat' || v.result === 'lap' || v.result === 'ask'));
}
/** Every frame: the typing runs (real seconds: the turn's crawl does not slow it). A question that has gone (a catch, the visit over) is dropped. */
export function updateHerTy(dt: number) {
  const n = N(), ty = n?.herTy;
  if (!ty) return;
  if (!questionUp()) { n.herTy = null; return; }
  if (ty.t < ty.line.length / T.HER_ASK_CPS) ty.t += dt / turnScale();
}
/** The question on screen is still typing: the timers wait, the pills are not up. */
export const herTyping = () => { const ty = N()?.herTy; return !!ty && ty.t < ty.line.length / T.HER_ASK_CPS; };
/** How much of `line` is typed: the whole of it unless it is the question being typed. */
export function herTyped(line: string): number {
  const ty = N()?.herTy;
  if (!ty || ty.line !== line) return line.length;
  return Math.min(line.length, Math.floor(ty.t * T.HER_ASK_CPS));
}
