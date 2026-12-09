// Her life texts (J5, 0.235.0; docs/design/evenings.md §4, the lines in data/jessie.ts LIFE_TEXTS): 1 or 2 a night, Tuesday to
// Sunday, about her own evening, through her existing texts (the bubbles over the phone; face up, the first of a burst
// buzzes, and the buzz is Noise like every text). Only while she is doing what the line is about; never while asleep,
// never during a visit (or her lean-in, or a cuddle); never within LIFE_TEXT_GAP_MIN game minutes of another text of hers.
// No answer needed, no timer, no cost for ignoring; they stay in her chat. Their own dice, seeded by the night.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { on } from './week';
import { herSay } from './messages';
import { textIn } from './texts';
import { plog } from './plog';
import { LIFE_TEXTS, LifeText } from '../data/jessie';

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
  if (x.act === 'bed') return act === 'mask' || (act === 'phone' && n.clock >= T.BED_CLOTHES_FROM);
  return act === x.act;
}
/** Can she text now (not counting the line)? */
export function lifeFree(): boolean {
  const n = N();
  if (n.apt.asleep || n.visit.stage !== 'idle' || n.lap || n.game?.kind === 'cuddle') return false;
  return n.herTextAt == null || n.clock - n.herTextAt >= T.LIFE_TEXT_GAP_MIN;
}

/** Every step of the night (real life on). */
export function updateLifeTexts() {
  const n = N();
  if ((S.g.day ?? 0) % 7 === 0) return;   // Monday: none
  if (!n.life) n.life = { left: lifeRand() < T.LIFE_TEXT_TWO_CHANCE ? 2 : 1, at: span(T.LIFE_TEXT_FIRST_SEC), sent: [] };
  const L = n.life;
  if (L.left <= 0 || n.threat < L.at || !lifeFree()) return;
  const pool = LIFE_TEXTS.filter(x => !L.sent.includes(x.line) && fits(x));
  if (!pool.length) return;   // nothing fits what she is doing: she waits for the next thing
  const x = pool[Math.floor(lifeRand() * pool.length)];
  herSay('l', x.line); textIn('Jessie', 'babe', x.line);
  L.sent.push(x.line); L.left--; L.at = n.threat + span(T.LIFE_TEXT_NEXT_SEC);
  plog('life_text', { act: n.apt.activity, text: x.line });
}
