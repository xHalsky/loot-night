// The fakeouts (#527; claude/loot-night-fakeouts.md): three once-a-save moments where he sees part of her, thinks she's undressed,
// and she isn't. Each is a variant of a built moment, no new system:
//   A (unknowing, the lean): the first lean of a night from Tuesday that opens on her at the couch with her show: every couch frame is
//     A1 for the rest of that night, and spotted is A2; the spotted visit as built.
//   B (unknowing, a photo): a weekday photo ('fake_couch') riding the selfie rules from Tuesday; its bubble is its own picture.
//   D (knowing, the tease): the first tease escalation of the save, Saturday or Sunday (not come-to-bed): D1; looked at long enough, D2
//     and "Made you look." with the Goodwill as built; ignored, the pout as built.
// Each once a save, at most one a night, never a catch or Mood beyond the built moment's own. No dice: each takes the first moment it
// fits. Only with its pictures: the browser says which are loaded (setFakeArt); the sims and a release carry none, so they never meet
// one and the built moment plays as before.
import { S, N } from '../core/state';
import { plog } from './plog';

export type Fake = 'A' | 'B' | 'D';
let art: (f: Fake) => boolean = () => false;
/** The browser: is this fakeout's every picture loaded? (main.ts; nothing else sets it) */
export const setFakeArt = (f: (k: Fake) => boolean) => { art = f; };
/** May this fakeout start now? Its pictures, not spent this save, no fakeout tonight yet, from Tuesday (D: Saturday and Sunday). */
export function fakeOk(f: Fake): boolean {
  const n = N(); if (!n || n.fake || (S.g.fakes ?? []).includes(f) || !art(f)) return false;
  const d = (S.g.day ?? 0) % 7;
  return f === 'D' ? d >= 5 : d >= 1;
}
/** It starts: tonight's fakeout, spent for the save. */
export function fakeStart(f: Fake) {
  N().fake = f; (S.g.fakes ??= []).push(f);
  plog('fakeout', { f });
}
