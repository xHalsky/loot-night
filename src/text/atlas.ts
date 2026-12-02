// The game's text, drawn from baked bitmaps (#247). No font file, no document.fonts, no fillText, no DOM text, no
// font-weight: the browser never rasterizes a glyph. tools/fonts/bake.py cuts every face from its font file with FreeType
// in mono mode (no anti-aliasing, no hinting) at the size the game asks for, into src/text/glyphs.gen.ts; this file lays
// a string out from those bitmaps and hands back its ink as points (the engine's palette writes), or blits it onto a
// canvas at whole pixels. The same string gives the same pixels in every browser, at every devicePixelRatio.
//
// A pixel face's layout is the one the engine had when the browser drew the glyphs (#237): the advance of each glyph as
// the font gives it, GPOS kerning where the face has any, a glyph at a time on whole pixels for a `snap` face (Jersey 10:
// its advances are 0.06 % short), the string's width rounded once. A character a face lacks draws a hollow box (and warns
// once in dev): never another font's glyph.
import { PIXEL_FACES, DISPLAY_FACES, type PixelFace, type DisplayFace } from './glyphs.gen';

export const TEXT_BACKEND = 'atlas';
export type Laid = { w: number; pts: number[] };

let DEV = false;
/** Dev: warn in the console, once, for each character a face lacks and each size a display face was not baked at. */
export function setTextDev(on: boolean) { DEV = on; }
/** Every (face, character) that was asked for and is not in the atlas, with how many times: for the tests and F1. */
export const missing = new Map<string, number>();
function lack(face: string, cp: number) {
  const k = `${face} U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
  const n = missing.get(k) ?? 0; missing.set(k, n + 1);
  if (n === 0 && DEV) console.warn(`[text] face "${face}" has no glyph for ${JSON.stringify(String.fromCodePoint(cp))} (U+${cp.toString(16).toUpperCase().padStart(4, '0')}): a box is drawn`);
}

const BLOBS = new Map<string, Uint8Array>();
function blob(f: { id: string; bits: string }): Uint8Array {
  let b = BLOBS.get(f.id);
  if (!b) { const s = atob(f.bits); b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); BLOBS.set(f.id, b); }
  return b;
}
const bit = (b: Uint8Array, off: number, k: number) => (b[off + (k >> 3)] >> (7 - (k & 7))) & 1;

/** The face's ids (the text styles of the engine). */
export const faceIds = () => Object.keys(PIXEL_FACES);
export const hasFace = (id: string) => id in PIXEL_FACES;
export const faceInfo = (id: string) => { const F = PIXEL_FACES[id]; return F ? { size: F.size, cap: F.cap, dx: F.dx, snap: F.snap } : null; };
export const hasGlyph = (id: string, ch: string) => !!PIXEL_FACES[id]?.g[ch.codePointAt(0)!];

/** The hollow box for a character a face lacks: cap tall, about 0.7 cap wide. */
function box(F: { cap: number }, pen: number, pts: number[]) {
  const bw = Math.max(3, Math.round(F.cap * 0.7)), bh = F.cap;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) if (j === 0 || j === bh - 1 || i === 0 || i === bw - 1) pts.push(pen + i, j);
  return bw + 1;
}

/** A string in a pixel face: its width and its ink as [x, y, x, y, ...], x from the pen, y from the top of the capitals. */
export function layout(face: string, str: string, ls = 0): Laid {
  const F: PixelFace | undefined = PIXEL_FACES[face];
  if (!F) throw new Error(`[text] no face "${face}"`);
  const b = blob(F), pts: number[] = [];
  let fp = 0, prev = 0;
  for (const ch of str) {
    const cp = ch.codePointAt(0)!, g = F.g[cp];
    if (F.snap) {   // a glyph at a time on whole pixels
      const x = Math.round(fp);
      if (!g) { lack(face, cp); fp += Math.round(box(F, x, pts) + ls); continue; }
      const [adv, ox, top, w, h, off] = g;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bit(b, off, j * w + i)) pts.push(x + ox + i, top + j + F.cap);
      fp += Math.round(adv + ls);
      continue;
    }
    if (prev && F.kern[String.fromCodePoint(prev) + ch]) fp += F.kern[String.fromCodePoint(prev) + ch];
    const x = Math.round(fp);
    if (!g) { lack(face, cp); fp += box(F, x, pts) + ls; prev = cp; continue; }
    const [adv, ox, top, w, h, off] = g;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bit(b, off, j * w + i)) pts.push(x + ox + i, top + j + F.cap);
    fp += adv + ls; prev = cp;
  }
  return { w: Math.round(fp) - ls, pts };
}
export { layout as layoutText };

// ---- display faces: the logos' outline faces at their sizes, and the webcam panel's marks ------------------------------
export type DisplayInk = {
  /** ink as [x, y, ...]: x from the pen's origin, y from the baseline (negative up) */
  pts: number[];
  /** the ink's box as the browser would have measured it (float px, from the outline): left of the pen, right, over the baseline, under it */
  left: number; right: number; asc: number; desc: number;
  /** the string's advance without the last letter spacing; the face's cap height at this size */
  adv: number; capH: number;
};
const dsizes = (F: DisplayFace) => Object.keys(F.sizes).map(Number);
function nearest(F: DisplayFace, size: number) {
  const s = F.sizes[size]; if (s) return { size, s };
  const all = dsizes(F); if (!all.length) throw new Error(`[text] display face ${F.id} has no sizes`);
  const n = all.reduce((a, c) => (Math.abs(c - size) < Math.abs(a - size) ? c : a));
  if (DEV) console.warn(`[text] display face "${F.id}" was not baked at ${size} px: ${n} px is used`);
  const k = `${F.id} @${size}`; missing.set(k, (missing.get(k) ?? 0) + 1);
  return { size: n, s: F.sizes[n] };
}
/** A string in a display face at a size: whole-pixel glyphs, kerning from the baked pair table, letter spacing `ls`. */
export function displayInk(id: string, size: number, str: string, ls = 0): DisplayInk {
  const F: DisplayFace | undefined = DISPLAY_FACES[id];
  if (!F) throw new Error(`[text] no display face "${id}"`);
  const { s } = nearest(F, size), b = blob(F), pts: number[] = [];
  let fp = 0, prev = '', left = Infinity, right = -Infinity, asc = -Infinity, desc = -Infinity, n = 0;
  for (const ch of str) {
    const cp = ch.codePointAt(0)!, g = s.g[cp];
    if (prev && s.kern[prev + ch]) fp += s.kern[prev + ch];
    const x = Math.round(fp);
    if (!g) {
      lack(id, cp); const bw = Math.max(3, Math.round(s.capH * 0.6)), bh = Math.max(3, Math.round(s.capH));
      for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) if (j === 0 || j === bh - 1 || i === 0 || i === bw - 1) pts.push(x + i, -bh + j);
      fp += bw + 2 + ls; prev = ch; continue;
    }
    const [adv, ox, top, w, h, off, x0, x1, y0, y1] = g;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bit(b, off, j * w + i)) pts.push(x + ox + i, top + j);
    if (w && h) { left = Math.min(left, fp + x0); right = Math.max(right, fp + x1); asc = Math.max(asc, y1); desc = Math.max(desc, -y0); }
    fp += adv + ls; prev = ch; n++;
  }
  if (!isFinite(left)) { left = 0; right = 0; asc = 0; desc = 0; }
  return { pts, left, right, asc, desc, adv: fp - ls, capH: s.capH };
}

// ---- onto a canvas: whole pixels, no smoothing ----------------------------------------------------------------------
const BLIT = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function hexRgb(color: string): [number, number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(color) ?? /^#([0-9a-f]{3})$/i.exec(color);
  if (m) { let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255]; }
  const r = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(color);
  if (r) return [+r[1], +r[2], +r[3], Math.round((r[4] === undefined ? 1 : +r[4]) * 255)];
  throw new Error(`[text] colour "${color}" is not #rgb, #rrggbb or rgb(a)()`);
}
function sprite(key: string, pts: number[], color: string): { c: HTMLCanvasElement; ox: number; oy: number } {
  let s = BLIT.get(key); if (s) return s;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < pts.length; k += 2) { x0 = Math.min(x0, pts[k]); x1 = Math.max(x1, pts[k]); y0 = Math.min(y0, pts[k + 1]); y1 = Math.max(y1, pts[k + 1]); }
  if (x1 < x0) { x0 = y0 = 0; x1 = y1 = -1; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h);
  const g = c.getContext('2d')!, im = g.createImageData(c.width, c.height), [r, gr, bl, a] = hexRgb(color);
  for (let k = 0; k < pts.length; k += 2) { const o = ((pts[k + 1] - y0) * c.width + (pts[k] - x0)) * 4; im.data[o] = r; im.data[o + 1] = gr; im.data[o + 2] = bl; im.data[o + 3] = a; }
  g.putImageData(im, 0, 0);
  s = { c, ox: x0, oy: y0 }; if (BLIT.size > 400) BLIT.clear(); BLIT.set(key, s); return s;
}
/** A pixel-face string onto a canvas: its top-of-capitals at y, its pen at x (align 'c' centres it, 'r' ends it at x), whole pixels. */
export function drawText(g: CanvasRenderingContext2D, face: string, str: string, x: number, y: number, color: string, o: { align?: 'l' | 'c' | 'r'; ls?: number } = {}): number {
  const L = layout(face, str, o.ls ?? 0), s = sprite(`${face}|${o.ls ?? 0}|${color}|${str}`, L.pts, color);
  const x0 = Math.round(o.align === 'c' ? x - L.w / 2 : o.align === 'r' ? x - L.w : x);
  g.drawImage(s.c, x0 + s.ox, Math.round(y) + s.oy); return L.w;
}
/** A display-face string onto a canvas: its baseline at y, its pen at x (align as above), whole pixels. */
export function drawDisplay(g: CanvasRenderingContext2D, id: string, size: number, str: string, x: number, y: number, color: string, o: { align?: 'l' | 'c' | 'r'; ls?: number } = {}): number {
  const I = displayInk(id, size, str, o.ls ?? 0), s = sprite(`${id}@${size}|${o.ls ?? 0}|${color}|${str}`, I.pts, color);
  const x0 = Math.round(o.align === 'c' ? x - I.adv / 2 : o.align === 'r' ? x - I.adv : x);
  g.drawImage(s.c, x0 + s.ox, Math.round(y) + s.oy); return I.adv;
}
/** A pixel-face string as a canvas (for the DOM's few labels): the string's width, and a canvas exactly as wide as its ink is tall. */
export function textCanvas(face: string, str: string, color: string, o: { ls?: number; pad?: number } = {}): HTMLCanvasElement {
  const F = PIXEL_FACES[face], L = layout(face, str, o.ls ?? 0), pad = o.pad ?? 0;
  const c = document.createElement('canvas'); c.width = Math.max(1, L.w + pad * 2); c.height = F.cap + 4 + pad * 2;
  drawText(c.getContext('2d')!, face, str, pad, pad + 2, color, { ls: o.ls }); return c;
}
