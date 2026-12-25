// "These hate me. Help?" (claude/loot-night-lotion-photos-tights.md §3, #635): he holds her toes and pulls, any way he likes. The tights peel from her hips to her toes, stick at her knees and at her heels until he really pulls, and snap
// back in his face when he lets go. The last pull throws him over. Her toes are free. Left alone, she gets them off herself.
import { HANDS as H } from '../config/tuning';
import { addHand, at, clamp, go, handNow, lastClick, lastWord, look, say, snd, type Hand } from './shell';

/** `p` 0..1 how far they are peeled; `d` how far his hand has pulled the cloth from her toes, `hold` how long he has pulled hard where they stick, `stuck` how many of those are behind him, `wait` how long they have stuck; `hit` 1..0 the
 *  cloth in his face, from `hx`, `hy`, with `ha` seconds till she laughs; `sl` 0..1 how hard he leans in; `free` seconds her toes have been free, -1 before; `toes` which feet spread them now (1 the upper, 2 the lower). */
export interface TightsD { p: number; d: number; hold: number; stuck: number; wait: number; grab: boolean; hit: number; hx: number; hy: number; ha: number; snaps: number; sl: number; creak: number; nag: number; free: number; toes: number }
export type TightsHand = Hand<TightsD>;
/** Her hip, her toes where the cloth is held, the middle of the gold ring. */
export const TIGHTS_AT = { hip: [382.5, 300], toe: [102.5, 102.5], ring: [107.5, 107.5] } as const;
export const TIGHTS_LINES = {
  ask: ['These hate me. Help?', "I'm stuck. Pull."], nag: ['My legs are getting tired.', 'Any time, hero.'], stick: [['Those are my knees. Harder.'], ['Heels. Always the heels.']], through: [['Ha! Past the knees.'], ['Almost. Pull!']],
  snap: ['Right in the face!', 'Never let go of tights.', 'Did that hurt? Good.'], floor: ['You okay down there?'], free: ['Freedom.'], keep: ['You can keep those.'],
} as const;
export const TIGHTS_GOLD = 'Hold her toes and pull';
const L = TIGHTS_LINES, A = TIGHTS_AT;
/** Which feet have their toes spread: a big stretch first, then a happy wiggle, a rest, and again. */
export function toesAt(t: number): number { if (t < H.TIGHTS_SPREAD_SEC) return 3; const c = (t - H.TIGHTS_SPREAD_SEC) % 3.1; return c < 1.5 ? [1, 2, 1, 2, 3, 0, 3, 0, 1, 2][Math.min(9, Math.floor(c / H.TIGHTS_WIGGLE_SEC))] : c > 2.5 ? 3 : 0; }
export const tightsHand = (): TightsHand | null => { const h = handNow(); return h?.kind === 'tights' ? h as TightsHand : null; };
export const tightsOnToes = (h: TightsHand) => Math.hypot(h.x - A.ring[0], h.y - A.ring[1]) < H.TIGHTS_GRAB_PX;
addHand<TightsD>('tights', {
  start: () => ({ p: 0, d: 0, hold: 0, stuck: 0, wait: 0, grab: false, hit: 0, hx: 0, hy: 0, ha: -1, snaps: 0, sl: 0, creak: 0, nag: 0, free: -1, toes: 0 }),
  update(h, dt) {
    const d = h.d, m = h.mode; d.hit = Math.max(0, d.hit - dt * 1.15); if (d.ha > 0 && (d.ha -= dt) <= 0) snd(h, 'laugh');
    if (m === 'in') { at(h, 0.5, 'a', () => { say(h, L.ask, 2.4); snd(h, 'hm'); }); if (h.t > 1) go(h, 'pull'); }
    else if (m === 'pull') {
      if (d.grab) {
        h.idle = 0; d.d += (Math.hypot(h.x - A.toe[0], h.y - A.toe[1]) - d.d) * Math.min(1, dt * 14); const lim = H.TIGHTS_STICK[d.stuck] ?? 2; d.creak += dt * clamp((d.d - 50) / 100, 0, 2); if (d.creak > 0.22) { d.creak = 0; snd(h, 'stretch'); }
        if (d.p >= lim - 0.001) {
          if (d.d > H.TIGHTS_HARD_PX) { d.hold += dt * clamp((d.d - H.TIGHTS_HARD_PX) / 45, 0.6, 1.6); if (d.hold > H.TIGHTS_HARD_SEC) { d.hold = 0; d.wait = 0; say(h, L.through[d.stuck++], 1.6); snd(h, 'cloth'); } }
          else { d.hold = 0; d.wait += dt; if (d.wait > 1.2) { d.wait = -4; say(h, L.stick[d.stuck], 2); snd(h, 'what'); } }
        } else if (d.d > H.TIGHTS_PEEL_PX) d.p = Math.min(lim, d.p + dt * clamp((d.d - H.TIGHTS_PEEL_PX) / 100, 0, 1.6) * 0.21);
        d.sl += (clamp((d.d - 30) / 190, 0, 1) - d.sl) * Math.min(1, dt * 6); if (d.p >= 1) { d.grab = false; snd(h, 'snap', 'whoosh'); go(h, 'fly'); }
      } else { d.d -= d.d * Math.min(1, dt * 22); d.sl -= d.sl * Math.min(1, dt * 7); h.idle += dt; if (h.idle > H.TIGHTS_NAG_SEC) { h.idle = 0; say(h, L.nag, 2); snd(h, 'hm'); if (++d.nag > 2) { d.p = 1; snd(h, 'whoosh'); go(h, 'fly'); } } }
    } else if (m === 'fly') { if (h.t > 0.5) { h.lt = 0; go(h, 'floor'); } }
    else if (m === 'floor') {
      at(h, 0.02, 'a', () => snd(h, 'thud')); at(h, 0.9, 'b', () => snd(h, 'laugh')); at(h, 1.4, 'c', () => { say(h, L.floor, 1.9); snd(h, 'what'); }); at(h, 3.4, 'd', () => { d.free = 0; say(h, L.free, 2); snd(h, 'laugh'); });
      at(h, 5.7, 'e', () => { say(h, L.keep, 99); snd(h, 'mm'); }); if (h.t > 7.4) go(h, 'end');
    } else lastWord(h);
    if (d.free >= 0) { d.free += dt; d.toes = toesAt(d.free); }
  },
  down(h) { if (h.mode === 'pull' && tightsOnToes(h)) { h.d.grab = true; h.d.d = 0; snd(h, 'cloth'); } else if (h.mode === 'end') lastClick(h); },
  up(h) {
    const d = h.d; if (h.mode !== 'pull' || !d.grab) return; d.grab = false; d.hold = 0; if (d.d <= H.TIGHTS_SNAP_PX) return;
    d.hit = 1; d.hx = h.x; d.hy = h.y; d.ha = 0.25; d.snaps++; d.p = Math.max(d.stuck ? H.TIGHTS_STICK[d.stuck - 1] : 0, d.p - 0.05); snd(h, 'snap', 'pat'); look(h, 'laugh', 2); say(h, L.snap, 2);
  },
});
