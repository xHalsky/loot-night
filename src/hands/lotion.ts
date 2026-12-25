// "My back is so dry." (claude/loot-night-lotion-photos-tights.md §1, #636): he draws whatever he likes on her back until the bottle runs out, then rubs it in. Her talk never stops his hands, and she says she knows what he drew whatever it
// was: nothing here looks at the drawing. In the end his hand is the slippery one. Left alone, the bottle draws a line, the rubbing gives up after a while and she sends him back to work.
import { HANDS as H } from '../config/tuning';
import { addHand, at, clamp, dice, go, handNow, lastClick, lastWord, look, mix, once, say, snd, type Hand } from './shell';

/** Where her back is in the picture: the box everything here is worked out in. */
export const LOTION_BOX = { x: 190, y: 102, w: 300, h: 175 } as const;
const B = LOTION_BOX, BW = B.w, BH = B.h;
/** What lies on her back, a number a grid pixel of the box: the lotion, and where the skin is lotioned (0..1). `n` goes up when they change. */
export const lotionSkin = { cream: new Float32Array(BW * BH), oil: new Float32Array(BW * BH), n: 0 };
/** `len` how much of the bottle is on her, in pixels of line; `still` seconds since he last squeezed; `cover` 0..1 how much of her back he has rubbed; `rubT` how long he has kept at it, `moving` time left of his last stroke; `low` he has
 *  been at her lower back; `lx`, `ly` the light on her skin; `sx`, `sy`, `vx`, `vy` his pointer once it slides; `miss` how often he missed the button; `sq` the squeeze on the bottle. */
export interface LotionD { len: number; still: number; cover: number; wet: Record<number, number>; rubT: number; moving: number; stroke: number; blob: number; low: boolean; lx: number; ly: number; sx: number; sy: number; vx: number; vy: number; miss: number; sq: number }
export type LotionHand = Hand<LotionD>;
export const LOTION_LINES = {
  ask: ['My back is so dry. Be generous.', "Don't be stingy. Winter skin."], cold: ['Cold! Cold cold cold.'], what: ['...What are you drawing?'], knows: ['I know what you drew.'], rub: ['Now rub it in. All of it.', 'Evidence. Rub it in.'],
  there: ['Mmm. Right there.', 'Mmm. Keep going.'], lower: ['Lower.'], stop: ["If you stop, I'm moving out."], idle: ["It won't rub itself in."], tooLow: ['Lower. Not THAT low.'], side: ["That's not my back."], hair: ['Not my hair!'],
  best: ['Mmm. Best hands in the building.'], back: ['Okay. Back to work, mister.'], miss: ['Slippery?', 'Missed.', 'Need a towel?'], last: ["You're gonna grease up the keyboard.", 'Wash your hands. Think of the keyboard.'],
} as const;
export const LOTION_GOLD = { draw: 'Hold to squeeze. Draw whatever you like', rub: 'Hold and rub it in' } as const;
export const LOTION_BTN = { x: 450, y: 280, w: 130, h: 29, label: 'Back to the PC' } as const;
const L = LOTION_LINES;
/** Is this pixel of the picture her back: the browser reads it from the picture's mask (view.ts). */
let skin: (x: number, y: number) => boolean = () => false, cells: Set<number> | null = null;
export const setLotionSkin = (f: typeof skin) => { skin = f; cells = null; };
const cell = (x: number, y: number) => Math.floor(y / 10) * 100 + Math.floor(x / 10);
/** Her back in cells of 10 pixels: how much of it is done is counted in them. */
function backCells(): Set<number> { if (cells) return cells; cells = new Set(); for (let y = 5; y < 330; y += 10) for (let x = 5; x < 606; x += 10) if (skin(x, y)) cells.add(cell(x, y)); return cells; }
/** A soft round brush on `a`: full to a quarter of its radius, then out to nothing. `f`: what each pixel becomes. */
function brush(a: Float32Array, x: number, y: number, r: number, k: number, f: (v: number, k: number) => number) {
  const X = x - B.x, Y = y - B.y; for (let j = Math.max(0, Math.ceil(Y - r)); j <= Math.min(BH - 1, Y + r); j++) for (let i = Math.max(0, Math.ceil(X - r)); i <= Math.min(BW - 1, X + r); i++) { const q = Math.hypot(i - X, j - Y) / r; if (q < 1) { const o = j * BW + i; a[o] = f(a[o], k * Math.min(1, (1 - q) / 0.75)); } } lotionSkin.n++;
}
const squeezing = (h: LotionHand) => h.mode === 'draw' && h.d.len < H.LOTION_TANK_PX;
/** Lotion at (x, y), `px` of line. Only what lands on her skin counts. */
function squeeze(h: LotionHand, x: number, y: number, px: number) {
  if (!skin(Math.round(x), Math.round(y))) return; const d = h.d; d.len += px; d.still = 0; d.sq = 0.14; once(h, 'cold', () => { look(h, 'cold', 1.5); say(h, L.cold, 1.8); snd(h, 'gasp'); }); if ((d.blob += px) > 23) { d.blob = 0; snd(h, 'squirt'); }
  const r = 4.25 + Math.sin(d.len * 0.18) * 1.1, X = x + dice(h) * 0.8 - B.x, Y = y + dice(h) * 0.8 - B.y, C = lotionSkin.cream; for (let j = Math.max(0, Math.ceil(Y - r)); j <= Math.min(BH - 1, Y + r); j++) for (let i = Math.max(0, Math.ceil(X - r)); i <= Math.min(BW - 1, X + r); i++) if (Math.hypot(i - X, j - Y) <= r) C[j * BW + i] = 1; lotionSkin.n++;
}
function rubAt(h: LotionHand, x: number, y: number, k: number) {
  const d = h.d, R = H.LOTION_RUB_PX; brush(lotionSkin.cream, x, y, R, 0.2 * k, (v, a) => v * (1 - a)); if (!skin(Math.round(x), Math.round(y)) && !skin(Math.round(x), Math.round(y) + 12) && !skin(Math.round(x), Math.round(y) - 12)) return;
  brush(lotionSkin.oil, x, y, R * 1.12, 0.16 * k, (v, a) => v + (1 - v) * a); const on = backCells(); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = cell(x + i * 10, y + j * 10); if (on.has(q)) d.wet[q] = Math.min(1, (d.wet[q] ?? 0) + 0.11 * k); }
  let n = 0; for (const v of Object.values(d.wet)) n += v; d.cover = n / Math.max(1, on.size); if (x > 400) d.low = true;
}
/** Where his hand has no business. Each once. */
function zone(h: LotionHand) {
  const { x, y } = h; if (x > 465 && x < 600 && y > 120 && y < 300) once(h, 'low', () => { look(h, 'knows', 1.8); say(h, L.tooLow, 2); snd(h, 'what'); });
  else if (x > 252 && x < 345 && y > 239 && y < 280) once(h, 'side', () => { look(h, 'knows', 1.8); say(h, L.side, 2); snd(h, 'what'); }); else if (x > 100 && x < 225 && y > 100 && y < 215) once(h, 'hair', () => { look(h, 'cold', 1); say(h, L.hair, 1.6); snd(h, 'ow'); });
}
addHand<LotionD>('lotion', {
  start: h => { lotionSkin.cream.fill(0); lotionSkin.oil.fill(0); lotionSkin.n++; return { len: 0, still: 0, cover: 0, wet: {}, rubT: 0, moving: 0, stroke: 0, blob: 0, low: false, lx: 300, ly: 190, sx: h.x, sy: h.y, vx: 0, vy: 0, miss: 0, sq: 0 }; },
  update(h, dt) {
    const d = h.d, m = h.mode; d.sq = Math.max(0, d.sq - dt);
    { const on = m === 'rub' && h.down; d.lx = mix(d.lx, on ? h.x : 340 + Math.sin(h.T * 0.9) * 145, on ? 0.25 : 0.05); d.ly = mix(d.ly, on ? h.y : 190, 0.2); }
    if (m === 'in') { at(h, 0.5, 'a', () => { say(h, L.ask, 2.6); snd(h, 'hm'); }); if (h.t > 1.1) go(h, 'draw'); }
    else if (m === 'draw') {
      d.still += dt; if (d.len > H.LOTION_TANK_PX * 0.42) once(h, 'what', () => { look(h, 'knows', 1.9); say(h, L.what, 1.9); snd(h, 'what'); });
      if (d.len >= H.LOTION_TANK_PX) { snd(h, 'sputter'); go(h, 'rub'); } else if (d.len > H.LOTION_ENOUGH_PX) { if (d.still > H.LOTION_QUIET_SEC) go(h, 'rub'); } else if (d.still > H.LOTION_WAIT_SEC) { for (let i = 0; i < 40; i++) squeeze(h, 310 + i * 3, 150 + Math.sin(i * 0.6) * 13, 4); d.still = 0; }
    } else if (m === 'rub') {
      at(h, 0.05, 'a', () => { look(h, 'knows', 2); say(h, L.knows, 2.1); snd(h, 'hm'); }); at(h, 2.4, 'b', () => { if (d.cover < 0.3) say(h, L.rub, 2); }); h.idle += dt;
      if (h.down && d.moving > 0) { d.rubT += dt; if (d.rubT > 0.7 && h.t > 1.5) look(h, 'melt', 0.5); } else d.rubT = Math.max(0, d.rubT - dt * 2); d.moving = Math.max(0, d.moving - dt);
      if (d.cover > 0.3) once(h, 'm1', () => { say(h, L.there, 2); snd(h, 'mm'); }); if (d.cover > 0.52 && !d.low) once(h, 'm2', () => { say(h, L.lower, 1.8); snd(h, 'hm'); }); if (d.cover > 0.68) once(h, 'm3', () => { say(h, L.stop, 2.2); snd(h, 'mm'); });
      if (h.idle > H.LOTION_IDLE_SEC) { h.idle = 0; say(h, L.idle, 2); snd(h, 'hm'); } if (d.cover >= H.LOTION_DONE || h.t > H.LOTION_GIVE_UP_SEC) go(h, 'fin');
    } else if (m === 'fin') {
      if (h.t < 1.4) { const O = lotionSkin.oil, k = 1 - 0.93 ** (dt * 60); for (let i = 0; i < O.length; i++) O[i] += (1 - O[i]) * k; lotionSkin.n++; }
      at(h, 0.1, 'a', () => { look(h, 'melt', 2.4); say(h, L.best, 2.3); snd(h, 'mm'); }); if (h.t > 2.7) { d.sx = h.x; d.sy = h.y; go(h, 'slip'); }
    } else if (m === 'slip') {
      at(h, 0.2, 'a', () => { say(h, L.back, 2.2); snd(h, 'hm'); }); d.vx += ((h.x - d.sx) * 46 - d.vx * 1.7) * dt; d.vy += ((h.y - d.sy) * 46 - d.vy * 1.7) * dt; d.sx += d.vx * dt; d.sy += d.vy * dt;
      if (d.sx < 4 || d.sx > 602) { d.vx *= -0.7; d.sx = clamp(d.sx, 4, 602); } if (d.sy < 4 || d.sy > 326) { d.vy *= -0.7; d.sy = clamp(d.sy, 4, 326); } if (h.t > H.LOTION_SLIP_SEC) go(h, 'end');
    } else { at(h, 0.1, 'a', () => { look(h, 'knows', 99); say(h, L.last, 99); snd(h, 'laugh'); }); lastWord(h); }
  },
  move(h, ox, oy) {
    if (!h.down) return; const d = h.d, l = Math.hypot(h.x - ox, h.y - oy);
    if (h.mode === 'draw') { const n = Math.max(1, Math.ceil(l / 2)); for (let i = 1; i <= n && squeezing(h); i++) squeeze(h, mix(ox, h.x, i / n), mix(oy, h.y, i / n), l / n); }
    else if (h.mode === 'rub' && h.t > 0.35) { h.idle = 0; const n = Math.max(1, Math.ceil(l / 6)); for (let i = 1; i <= n; i++) rubAt(h, mix(ox, h.x, i / n), mix(oy, h.y, i / n), Math.min(1, l / n / 4.5)); d.moving = 0.18; if ((d.stroke += l) > 60) { d.stroke = 0; snd(h, 'slick'); } zone(h); }
  },
  down(h) {
    const d = h.d; if (h.mode === 'draw') { if (squeezing(h)) squeeze(h, h.x, h.y, 3); } else if (h.mode === 'rub') zone(h); else if (h.mode === 'end') lastClick(h);
    else if (h.mode === 'slip' && h.t > 0.6) { const g = 13 + d.miss * H.LOTION_MISS_PX, b = LOTION_BTN; if (d.sx > b.x - g && d.sx < b.x + b.w + g && d.sy > b.y - g && d.sy < b.y + b.h + g) { snd(h, 'pat'); go(h, 'end'); } else { d.miss++; look(h, 'knows', 1.6); snd(h, 'laugh'); say(h, L.miss, 1.7); } }
  },
});
export const lotionHand = (): LotionHand | null => { const h = handNow(); return h?.kind === 'lotion' ? h as LotionHand : null; };
