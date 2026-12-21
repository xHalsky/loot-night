// Her asides (claude/loot-night-her-asides.md §3, docs/design/her-asides.md; 0.228.0): during a visit she asks a question you
// can answer, by the answer table (systems/answers.ts). When: after she checked and believed the screen on a peek, when you sat
// idle in Excel during it, at the sealed door (QUIP_CHANCE each), and always on her good-night walk-by. While she asks she
// stays in the doorway: the game on screen is a catch (not on the walk-by, which has no check). The headset muffles her: "...?",
// no pills, and her bar runs out into silence.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { on } from './week';
import { HER_ASKS, type AskCtx } from '../data/content';
import { drawAsk, shuffleAnswers } from './herasks';
import { applyAnswer, answerHold, SWEET, SILENT, type AnswerKind } from './answers';
import { makePromise } from './promises';
import { herAskBegin, herTyping } from './herType';

/** The asides' roll: the night's own dice in the night's state, seeded by the night, so a seeded night replays exactly and
 *  nothing touches the game's Math.random. */
function quipRand(): number {
  const n = N();
  n.quipRng = ((n.quipRng ?? (0x85ebca6b ^ Math.imul(S.g.day + 1, 0x9e3779b1))) + 0x6D2B79F5) >>> 0;
  let t = n.quipRng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Can this visit have an aside from `ctx` now (not counting the roll)? Peek visits only (chat, lap sit, snack, cuddle, tease,
 *  come to bed and the walk-by are their own), never a lean or a fakeout, at most QUIP_MAX_PER_NIGHT a night, never on the visit
 *  right after a chat visit, one roll per context a visit, one aside a visit. */
export function quipOpen(ctx: AskCtx): boolean {
  const n = N(), v = n.visit;
  if (!on('quip') || S.g.realLifeOff || v.kind !== 'peek' || v.lean || v.fake || v.lapSit || v.quip) return false;
  if ((n.quips ?? 0) >= T.QUIP_MAX_PER_NIGHT || n.lastVisitKind === 'chat') return false;
  return !(v.quipTried ?? []).includes(ctx);
}
/** Roll for an aside from `ctx` (marks it tried). */
export function quipRoll(ctx: AskCtx): boolean {
  if (!quipOpen(ctx)) return false;
  const v = N().visit;
  (v.quipTried ??= []).push(ctx);
  return quipRand() < T.QUIP_CHANCE;
}
/** She asks: the next question of the context's deck. */
export function startQuip(ctx: AskCtx) {
  const n = N(), v = n.visit;
  v.quip = { ask: drawAsk(ctx), ctx, order: shuffleAnswers(), t: T.QUIP_SEC, react: null };
  herAskBegin(`"${HER_ASKS[v.quip.ask].q}"`);   // her voice on the desk (0.264.0): it types in, she murmurs; the bar waits for the last letter
  v.result = 'quip';
  v.t = Math.max(v.t, T.QUIP_SEC + 1);
  if (ctx !== 'walkby') n.quips = (n.quips ?? 0) + 1;
}
/** The question on screen now. */
export const quipNow = () => { const q = N().visit.quip; return q ? HER_ASKS[q.ask] : null; };

/** kind: 0 sweet, 1 meh, 2 rude, 3 silence. The table's, then her reaction for its time, then she goes. */
export function quipAnswer(kind: number, timeout = false) {
  const n = N(), v = n.visit, q = v.quip;
  if (v.result !== 'quip' || !q || q.react) return;
  const k = (timeout ? SILENT : kind) as AnswerKind, ask = HER_ASKS[q.ask], promise = k === SWEET && !!ask.promise;
  const said = applyAnswer(k, 'aside', n.quips ?? 0, promise);
  q.react = { line: `"${said}"`, t: answerHold(k, said), k };   // V1: long enough to read
  if (promise) makePromise(ask.promise!);   // a debt she comes back to collect (§4, 0.229.0)
}

/** Every frame while she asks. Returns true when she is done (the visit then ends). */
export function updateQuip(dt: number): boolean {
  const v = N().visit, q = v.quip;
  if (!q) return true;
  v.t = Math.max(v.t, 1);   // she waits for an answer: being busy in Excel doesn't hurry her
  if (q.react) { q.react.t -= dt; if (q.react.t > 0) return false; v.quip = null; v.result = q.ctx === 'walkby' ? 'night' : 'quipDone'; v.t = 0.01; return true; }
  if (herTyping()) return false;   // her bar does not drain while she types
  q.t -= dt;
  if (q.t <= 0) quipAnswer(SILENT, true);
  return false;
}
