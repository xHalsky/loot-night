// Her photo of him (#634): the webcam's own him in his chair, drawn as the webcam draws him (ui/door.ts), for the page to dither the same way and give a silly open mouth (src/render/hands/photo.js).
import { drawChair, drawChairWrap, drawHim } from '../ui/him';
let cv: HTMLCanvasElement | null = null;
/** 144 x 186, twice the grid, him in the middle. */
export function himPhoto(): HTMLCanvasElement {
  if (cv) return cv; cv = document.createElement('canvas'); cv.width = 144; cv.height = 186; const c = cv.getContext('2d', { willReadFrequently: true })!, X = 72, Y = 48;
  c.fillStyle = '#17171d'; c.fillRect(0, 0, 144, 186); const g = c.createRadialGradient(X, Y + 40, 20, X, Y + 40, 120); g.addColorStop(0, 'rgba(120,122,140,.62)'); g.addColorStop(1, 'rgba(120,122,140,0)'); c.fillStyle = g; c.fillRect(0, 0, 144, 186);
  drawChair(c, X, Y); drawHim(c, X, Y, { face: 'neutral', glow: 'rgba(222,232,255,' }); drawChairWrap(c, X, Y); return cv;
}
