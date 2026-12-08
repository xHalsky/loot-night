// The layer stack and the one Esc handler (T6, #285; `claude/loot-night-esc-closes-first.md`).
//
// One press of Esc does one thing: it dismisses the topmost window that can be dismissed; with none, it pauses; inside
// the pause it goes back a level, then resumes (main.ts owns the pause). A window is anything that sits over the game
// and takes focus. Each registers here ONCE, in draw order (bottom first), with
//   esc: 'close'  the window's X does it: Esc runs the same function
//       'safe'    the window has a safe answer (Keep, Later, Got it): Esc is that button
//       'pass'    the player must choose (her question pills): Esc doesn't choose for them, it passes to the pause
// and `up()` (is it on screen) and `end()` (the X / the safe button's own code path). The stack watches `up()` each
// frame, so a window's open time is when it first showed; Esc within ESC_GUARD_SEC of that skips the window (a panic
// press to pause never declines a call). Ambient things (Pointers, tooltips, the feed, the hourglass) are not windows.
import { T } from '../config/tuning';

export type EscMode = 'close' | 'safe' | 'pass';
export interface LayerDef { id: string; esc: EscMode; up: () => boolean; end: () => void; what: string }
const defs: LayerDef[] = [];
const since = new Map<string, number>();   // id -> when it first showed (ms), while it is up

/** Register the windows, in draw order (bottom first). Called once by main.ts. */
export function layerDefs(list: LayerDef[]) { defs.length = 0; defs.push(...list); since.clear(); }
/** Watch the windows: stamp the ones that just opened, forget the ones that closed. Each frame, and before an Esc. */
export function layersSync(now: number) {
  for (const d of defs) {
    let on = false; try { on = d.up(); } catch { on = false; }
    if (on) { if (!since.has(d.id)) since.set(d.id, now); } else since.delete(d.id);
  }
}
/** The windows up now, bottom to top: id, its Esc setting, and how long it has been up (s). */
export function layerStack(now: number): { id: string; esc: EscMode; age: number; what: string }[] {
  layersSync(now);
  return defs.filter(d => since.has(d.id)).map(d => ({ id: d.id, esc: d.esc, age: (now - since.get(d.id)!) / 1000, what: d.what }));
}
/** The overlay's Esc log (dev panel): what each press did, so playtests show an accidental decline: window, its age, what happened. */
export const escLog: { id: string; age: number; did: 'end' | 'guard' | 'pass' | 'pause' }[] = [];
const note = (id: string, age: number, did: 'end' | 'guard' | 'pass' | 'pause') => { escLog.push({ id, age: Math.round(age * 100) / 100, did }); if (escLog.length > 12) escLog.shift(); };
export type EscResult = { did: 'end'; id: string } | { did: 'pause' } | { did: 'none' };
/** An Esc press (key repeat already filtered out by the caller): walk the stack from the top. A window opened less
 *  than ESC_GUARD_SEC ago is skipped; a 'pass' window stops the walk (the pause takes it); a 'close' or 'safe' one
 *  is ended through its own function. Nothing to dismiss: 'pause' (the caller does it). */
export function escPress(now: number): EscResult {
  const st = layerStack(now);
  for (let i = st.length - 1; i >= 0; i--) {
    const w = st[i];
    if (w.age < T.ESC_GUARD_SEC) { note(w.id, w.age, 'guard'); continue; }
    if (w.esc === 'pass') { note(w.id, w.age, 'pass'); return { did: 'pause' }; }
    defs.find(d => d.id === w.id)!.end();
    since.delete(w.id);   // gone now (up() says so next frame; a window that stays up opens again at once)
    note(w.id, w.age, 'end');
    return { did: 'end', id: w.id };
  }
  note('-', 0, 'pause');
  return { did: 'pause' };
}
/** For the tests and the overlay: every registered window, whether it is up, its Esc setting. */
export const layerTable = () => defs.map(d => ({ id: d.id, esc: d.esc, what: d.what, up: since.has(d.id) }));
