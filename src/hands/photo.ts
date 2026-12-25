// "Take my picture?" (claude/loot-night-lotion-photos-tights.md §2, #634): his mouse is a phone. She answers what is really in the frame, from boxes in each picture; a good one warms her up to the next pose. Then it is her turn, and his
// own shots come up as polaroids, the last one of him. Four bad ones move on too; left alone, her second reminder takes the photo.
import { HANDS as H } from '../config/tuning';
import { addHand, at, clamp, dice, go, handNow, lastClick, lastWord, say, snd, type Hand } from './shell';

export type Box = readonly [number, number, number, number];
export interface Shot { pose: number; x: number; y: number; cap: string; ok: boolean; r: number }
/** `vx`, `vy` the phone's middle, a little behind his hand; `flash` 1..0; `next` the pose that waits for the end of her answer; `after` her answer, a moment after the click. */
export interface PhotoD { pose: number; shots: Shot[]; bad: number; flash: number; vx: number; vy: number; busy: number; nag: number; next: { t: number; pose: number } | null; after: { line: readonly string[]; T: number; ok: boolean } | null }
export type PhotoHand = Hand<PhotoD>;
export const PHOTO_SCREEN = { w: 118, h: 176 } as const;
/** What is where in each pose: her face, the top of her hair, her chest, her legs. */
export const PHOTO_POSE: Record<number, { face: Box; top: number; chest: Box; legs: Box }> = {
  1: { face: [281, 47, 52, 61], top: 11, chest: [280, 120, 65, 65], legs: [196, 256, 222, 66] }, 2: { face: [274, 44, 56, 64], top: 13, chest: [285, 120, 55, 65], legs: [292, 235, 206, 85] }, 3: { face: [276, 52, 54, 62], top: 11, chest: [267, 120, 83, 76], legs: [196, 256, 222, 66] },
};
export const PHOTO_THINGS: readonly (readonly [Box, string])[] = [[[0, 39, 90, 161], "That's the lamp."], [[69, 161, 39, 38], 'Is that my mug?'], [[125, 65, 76, 95], 'Those are my butterflies.'], [[345, 0, 215, 161], "That's the window, babe."], [[0, 235, 195, 95], "That's the duvet."], [[425, 250, 181, 80], "That's a blanket."]];
export const PHOTO_LINES = {
  ask: ['Take my picture? My hair is behaving.', 'Take one of me. A nice one.'], nag: ['My face is going numb.', 'Any day now.'], mine: ['My turn!'], him: ['Yours is my favourite.'],
  good: [['Delete that one.', 'Oh no. Delete that.'], ['Oh. That one is cute.', 'See? I can be cute.'], ['...Keep that one.', '...That one is just for you.']], warm: ["Okay. I'm warming up.", 'Again. I had my eyes weird.'], more: ['One more. A proper one.', "Now I'm trying."],
  top: ['You cut off the top of my head.', 'My hair is up there.'], half: ['You cut my head off.', 'Half a face. Bold.'], eyes: ['My eyes are up here.'], knees: ['Those are my knees.', 'Nice. My feet say hi.'], what: ['What even is that?'],
} as const;
export const PHOTO_CAPS = { good: ['delete??', 'cute', 'keep.'], top: 'no hair', half: 'half of me', eyes: 'really?', knees: 'legs', thing: 'art', him: 'my favourite' } as const;
export const PHOTO_GOLD = 'Aim the phone at her and click';
const L = PHOTO_LINES, W = PHOTO_SCREEN.w, V = PHOTO_SCREEN.h;
/** How much of `b` is in `a`, 0..1. */
const share = (a: Box, b: Box) => { const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h / (b[2] * b[3]) : 0; };
/** The phone's screen over the picture, in whole pixels: what he sees is what he gets. */
export const photoFrame = (d: PhotoD): Box => [Math.round(d.vx - W / 2), Math.round(d.vy - V / 2), W, V];
/** What she makes of a photo. */
export function photoJudge(pose: number, v: Box): { ok: boolean; line: readonly string[]; cap: string } {
  const o = PHOTO_POSE[pose], f = share(v, o.face), no = (line: readonly string[], cap: string) => ({ ok: false, line, cap });
  if (f > H.PHOTO_FACE) return v[1] <= o.top + H.PHOTO_HAIR_PX ? { ok: true, line: L.good[pose - 1], cap: PHOTO_CAPS.good[pose - 1] } : no(L.top, PHOTO_CAPS.top);
  if (f > H.PHOTO_HALF) return no(L.half, PHOTO_CAPS.half);
  if (share(v, o.chest) > H.PHOTO_CHEST && v[1] > o.face[1] + 30) return no(L.eyes, PHOTO_CAPS.eyes);
  if (share(v, o.legs) > H.PHOTO_LEGS) return no(L.knees, PHOTO_CAPS.knees);
  let most = H.PHOTO_THING_PX, line: readonly string[] = L.what; for (const [b, s] of PHOTO_THINGS) { const k = share(v, b) * b[2] * b[3]; if (k > most) { most = k; line = [s]; } } return no(line, PHOTO_CAPS.thing);
}
function shoot(h: PhotoHand) {
  const d = h.d, v = photoFrame(d), j = photoJudge(d.pose, v); d.busy = 0.5; h.idle = 0; d.flash = 1; snd(h, 'shutter'); d.shots.push({ pose: d.pose, x: v[0], y: v[1], cap: j.cap, ok: j.ok, r: (dice(h) - 0.5) * 0.14 });
  if (d.shots.length > 6) d.shots.splice(Math.max(0, d.shots.findIndex(s => !s.ok)), 1); d.after = { line: j.line, T: h.T + 0.35, ok: j.ok }; if (j.ok || ++d.bad >= H.PHOTO_BAD) { d.bad = 0; d.next = { t: h.t + H.PHOTO_NEXT_SEC, pose: d.pose + 1 }; }
}
addHand<PhotoD>('photo', {
  start: h => ({ pose: 1, shots: [], bad: 0, flash: 0, vx: h.x, vy: h.y, busy: 0, nag: 0, next: null, after: null }),
  update(h, dt) {
    const d = h.d, m = h.mode, k = Math.min(1, dt * 11); d.flash = Math.max(0, d.flash - dt * 2.6); d.busy = Math.max(0, d.busy - dt); d.vx += (clamp(h.x, W / 2, 606 - W / 2) - d.vx) * k; d.vy += (clamp(h.y, V / 2 + 7, 330 - V / 2 - 7) - d.vy) * k;
    if (d.after && h.T >= d.after.T) { const a = d.after; d.after = null; say(h, a.line, 2); snd(h, a.ok ? (d.pose === 3 ? 'mm' : 'laugh') : 'what'); }
    if (m === 'in') { at(h, 0.5, 'a', () => { say(h, L.ask, 2.4); snd(h, 'hm'); }); if (h.t > 1) go(h, 'shoot'); }
    else if (m === 'shoot') {
      h.idle += dt; if (h.idle > H.PHOTO_NAG_SEC) { h.idle = 0; if (++d.nag % 2) { say(h, L.nag, 2); snd(h, 'hm'); } else if (!d.next) { d.vx = 305; d.vy = 102.5; shoot(h); } }
      if (d.next && h.t > d.next.t) { const p = d.next.pose; d.next = null; if (p > 3) go(h, 'grab'); else { d.pose = p; d.flash = 0.35; snd(h, 'cloth'); say(h, p === 2 ? L.warm : L.more, 2.2); snd(h, 'hm'); } }
    } else if (m === 'grab') { at(h, 0.02, 'a', () => { snd(h, 'whoosh', 'laugh'); say(h, L.mine, 1.6); }); at(h, 1.5, 'f', () => { d.flash = 1; snd(h, 'shutter'); }); if (h.t > 1.62) go(h, 'album'); }
    else if (m === 'album') { at(h, 0.5, 'a', () => snd(h, 'laugh')); photoAlbum(d).forEach((_, i) => at(h, 0.2 + i * H.PHOTO_POLA_SEC, 'p' + i, () => snd(h, 'pat'))); at(h, 2.2, 'b', () => { say(h, L.him, 99); snd(h, 'mm'); }); if (h.t > 4) go(h, 'end'); }
    else lastWord(h);
  },
  down(h) { if (h.mode === 'shoot') { if (h.t > 0.3 && !h.d.next && !h.d.busy) shoot(h); } else if (h.mode === 'end') lastClick(h); },
});
/** The polaroids: his last five, then the one of him. */
export const photoAlbum = (d: PhotoD): (Shot | null)[] => [...d.shots.slice(-5), null];
export const photoHand = (): PhotoHand | null => { const h = handNow(); return h?.kind === 'photo' ? h as PhotoHand : null; };
