// Caught (V7, #72; reworked 2026-12-24, claude/loot-night-caught-visits.md): her picture with her line, held until a click; then the eye says what
// the visit cost: it opens and flies to its slot on her panel (a catch), half shuts (she let it go) or shuts (she believed him). The 3rd catch's click
// turns the monitor off: the whole desk goes dark under it. When she pulls the plug: her picture, then everything goes black, then the night's end.
// Rules stay in systems/caughtShot.ts and visits.ts. Real time, not the night's clock: the night is held while a picture or the plug's dark is up.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { setCaughtHooks, CAUGHT_LINES, type CaughtShot } from '../systems/caughtShot';
import { herCardTop, herStatRows } from './herView';
import { sfx } from '../ui/audio';

let shownNight: unknown = null, seen = 0, at = -1e9, shot: CaughtShot | null = null, plug: '' | 'pic' | 'dark' | 'done' = '', plugAt = 0, tNow = 0, darkAt = -1e9;
let eye: { kind: 'caught' | 'letoff' | 'safe'; at: number; note: string; slot: number; n: number; heard: boolean } | null = null;

const plugShot = (): CaughtShot => ({ pic: 'unplugged_cord', line: CAUGHT_LINES.plug[0], cost: 'She pulled the plug · the night is over', rung: 4 });
setCaughtHooks({
  hold: () => at > -1e8 || plug === 'pic' || plug === 'dark',
  plug: () => {
    if (plug === 'done') { plug = ''; return false; }   // the dark is over: the night ends now
    if (!plug) { plug = 'pic'; shot = plugShot(); at = tNow; eye = null; seen = S.g.night?.catches ?? 0; sfx.sting(); }   // a catch in the same moment: the plug's picture alone
    return true;
  },
});

/** Called every frame: a new catch puts her picture up; a verdict without one starts the eye. */
export function caughtTick(now: number) {
  tNow = now;
  const n = S.g.night;
  if (!n) return;
  if (shownNight !== n) { shownNight = n; seen = n.catches; at = -1e9; plug = ''; eye = null; darkAt = -1e9; }
  if (n.catches > seen) { seen = n.catches; if (n.scare > 0 && n.shot && !plug) { at = now; shot = n.shot; eye = null; } }
  if (n.verdict && at < -1e8 && !plug) { startEye(n.verdict.kind, now, n.verdict.note); n.verdict = undefined; }
  if (at > -1e8 && now - at >= (T.SCARE_SEC + T.CAUGHT_HOLD_SEC) * 1000) finish(now);
  if (plug === 'dark' && now - plugAt >= T.PLUG_DARK_SEC * 1000) plug = 'done';
  if (n.monitorOff <= 0 && darkAt > -1e8 && at < -1e8) { darkAt = -1e9; if (S.g.screen === 'night') sfx.monitorOn(); }
  if (eye && !eye.heard && now >= eye.at) { eye.heard = true; eye.kind === 'caught' ? sfx.eyeCaught() : eye.kind === 'letoff' ? sfx.eyeLetOff() : sfx.eyeSafe(); }
  if (eye && now - eye.at > (eye.kind === 'caught' ? T.EYE.end : eye.kind === 'letoff' ? T.EYE.letoff : T.EYE.safe) * 1000) eye = null;
}
function startEye(kind: 'caught' | 'letoff' | 'safe', when: number, note = '') {
  const c = S.g.night?.catches ?? 0;
  eye = { kind, at: when, note, slot: Math.min(c, 3) - 1, n: c, heard: false };
}
/** Her picture goes: what it leads to. */
function finish(now: number) {
  at = -1e9;
  if (plug === 'pic') { plug = 'dark'; plugAt = now; sfx.plugPull(); return; }
  if (shot && shot.rung >= 3) { darkAt = now; sfx.monitorOff(); startEye('caught', now + T.DARK_EYE_AT * 1000); } else startEye('caught', now);
}
/** Seconds since the catch, while the caught screen is up; -1 when it is not. */
export function caughtT(now: number): number { return S.g.screen === 'night' && at > -1e8 ? (now - at) / 1000 : -1; }
/** A click or a key after the scare puts the screen away (the blinking ▼ asks for one, as in a dating sim). */
export function caughtEnd(now: number): boolean {
  if (caughtT(now) < T.SCARE_SEC) return false;
  finish(now); return true;
}
/** The dev panel (#543): the screen goes, and the count it set back is the one to go up from. */
export function caughtReset() { at = -1e9; eye = null; if (plug !== 'dark') plug = ''; seen = S.g.night?.catches ?? 0; }
export const caughtShot = () => shot ?? { pic: 'caught_letdown', line: '', cost: '', rung: 1 } as CaughtShot;
/** The Caught eyes lit on her panel: this catch's lights when the big eye lands in its slot. */
export function caughtLit(): number {
  const c = S.g.night?.catches ?? 0, waits = at > -1e8 && plug === '' || (eye?.kind === 'caught' && tNow - eye.at < T.EYE.land * 1000);
  return waits ? Math.max(0, c - 1) : c;
}
/** The eye over the frame, for the renderer; null: none. */
export function eyeView(now: number) {
  if (!eye || S.g.screen !== 'night' || now < eye.at || at > -1e8) return null;
  return { kind: eye.kind, t: (now - eye.at) / 1000, note: eye.note, n: eye.n, to: [51 + Math.max(0, eye.slot) * 8, herCardTop() + 6 + 10 * herStatRows().indexOf('caught')] as [number, number], k: T.EYE };
}
/** The eye (a catch, let off) or the dark is over the frame: a step waits under it. The small SAFE covers nothing. */
export const afterCaught = (now: number) => (!!eye && eye.kind !== 'safe') || !!darkView(now);
/** The PC is dead (the plug): its sound goes too. */
export const plugDark = () => plug === 'dark' || plug === 'done';
/** The dark over the frame: the monitor off (the dog's pulled cable keeps its own NO SIGNAL), or the plug. */
export function darkView(now: number) {
  const n = S.g.night;
  if (!n || at > -1e8 || S.g.screen !== 'night') return null;
  if (plugDark()) return { kind: 'plug' as const, t: (now - plugAt) / 1000, left: 0, boxAt: 0, cardTop: 0 };
  if (n.monitorOff > 0 && !n.unplugged) return { kind: 'off' as const, t: darkAt > -1e8 ? (now - darkAt) / 1000 : 9, left: n.monitorOff, boxAt: T.DARK_BOX_AT, cardTop: herCardTop() };
  return null;
}
