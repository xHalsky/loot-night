import { T } from '../config/tuning';
import { eco } from './plog';
import { S, N } from '../core/state';
import { clamp } from '../core/rng';
import { toastAs } from '../core/fx';
import { on } from './week';
const toast = toastAs('HER');   // feed tag (#49)

// Goodwill (docs/design/synergy.md, #29): a 0-100 bank of good moments with her. No decay within a night,
// half carries over to the next. Spent on the Raid pass (a pre-emptive action) and, automatically, on
// Forgiveness (once a night: a catch that does not count). Catches cost Goodwill.

export function addGoodwill(v: number, why: string) {
  const before = S.g.goodwill;
  S.g.goodwill = clamp(S.g.goodwill + v, 0, T.GOODWILL_MAX);
  const d = Math.round(S.g.goodwill - before);
  eco('goodwill', d, why);
  if (v > 0 && S.g.night) { S.g.night.gwWhy = why; S.g.night.gwWhyAt = S.g.night.threat; }   // what pleased her (T5: the `goodwill` Pointer's {cause})
  if (!on('goodwill')) return;   // O3: the bank fills in the dark, with no feed line, until its night
  if (d > 0) toast(`Goodwill +${d} (${why})`, '#ff9ab8');
  else if (d < 0) toast(`Goodwill ${d} (${why})`, '#ffb07a');
}

/** A catch is about to happen: Forgiveness takes it if the bank is full enough (once a night). */
export function tryForgive(): boolean {
  const n = N();
  if (!on('goodwill') || n.forgiven || S.g.goodwill < T.GOODWILL_FORGIVE) return false;   // O3 (#459): Forgiveness is Wednesday's
  n.forgiven = true;
  S.g.goodwill -= T.GOODWILL_FORGIVE; eco('goodwill', -T.GOODWILL_FORGIVE, 'forgave a catch');
  return true;
}

/** A new night: half the bank carries over. */
export function carryGoodwill() { S.g.goodwill = Math.floor(S.g.goodwill * T.GOODWILL_CARRY); }
