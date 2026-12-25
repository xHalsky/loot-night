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

/** Looking at her (the tease, come to bed, the drop beat): this much for the bar. The visit's own count (`v.gw`) takes only what the bar took, so its tag and her kiss line never claim a gain that didn't happen (#540). */
export function lookGoodwill(gw: number) {
  const n = N(), v = n.visit, before = S.g.goodwill; S.g.goodwill = Math.min(T.GOODWILL_MAX, S.g.goodwill + gw);
  v.gw = (v.gw ?? 0) + (S.g.goodwill - before); n.gwWhy = 'look'; n.gwWhyAt = n.threat;
  if (S.g.goodwill >= T.GOODWILL_MAX) v.gwFull ??= v.looked ?? 0;   // the bar is full since this second of looking
}
/** What looking at her really gave this visit, whole. */
export const lookGained = () => { const gw = N().visit.gw ?? 0; return S.g.goodwill >= T.GOODWILL_MAX ? Math.floor(gw + 1e-6) : Math.round(gw); };
/** The tag on her Goodwill bar while he looks: "+3", or "full" once the bar can't take more (first what it did take, for a moment). */
export function lookTag(looks: boolean, x2: boolean): string | undefined {
  const n = N(), v = n.visit, got = Math.floor((v.gw ?? 0) + 1e-6), full = S.g.goodwill >= T.GOODWILL_MAX;
  if (full && (looks || v.result === 'kissed') && (got < 1 || (v.looked ?? 0) - (v.gwFull ?? 0) >= T.GOODWILL_FULL_SEC)) return 'full';
  return got >= 1 ? `+${got}${x2 && looks && !full ? ' x2' : ''}` : undefined;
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
