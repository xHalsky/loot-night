// Her asides' pool (claude/loot-night-her-asides.md §5; 0.227.0): which question she asks, from a deck per context kept in the
// player's prefs (ui/prefs.ts herBank), so no question repeats until its context's deck is spent, across nights and new games.
// Its own generator: never the game's Math.random (the seeded nights), never the party's or the town's.
import { HER_ASKS, type AskCtx, type HerAsk } from '../data/content';
import { herBank, herKeep } from '../ui/prefs';

/** The asides' own random, 0..1 (mulberry32 over the bank's state). */
export function herRand(): number {
  const b = herBank();
  b.rng = (b.rng + 0x6D2B79F5) >>> 0;
  let t = b.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const sigOf = (xs: HerAsk[]) => { let h = 2166136261; for (const x of xs) for (const s of [x.q, ...x.a]) { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ 124, 16777619); } return h >>> 0; };
function shuffle(xs: number[]) { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(herRand() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; }

/** The context's questions, in pool order. */
export const asksOf = (ctx: AskCtx) => HER_ASKS.filter(a => a.ctx === ctx);
/** The next question of a context: the top of its deck (a spent deck is shuffled again). Returns its index in HER_ASKS. */
export function drawAsk(ctx: AskCtx): number {
  const pool = asksOf(ctx), b = herBank(), sig = sigOf(pool);
  let d = b.decks[ctx];
  if (!d || d.sig !== sig || !d.left.length) d = b.decks[ctx] = { sig, left: shuffle(pool.map((_, i) => i)) };
  const i = d.left.shift()!;
  herKeep();
  return HER_ASKS.indexOf(pool[i]);
}
/** The three answers' order on screen for a question, shuffled on the asides' dice: [kind at slot 0, 1, 2]. */
export const shuffleAnswers = (): number[] => shuffle([0, 1, 2]);
