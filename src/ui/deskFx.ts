// Her questions: she leans into your face from the right (#65), over the whole stage on its own canvas (drawLapFx);
// her line and three answers are the renderer's (#207). Rules live in systems/lap.ts. (The dog and the cable fix moved
// to the renderer in V6, #71: render/page/dog.js and cables.js, render/dogView.ts.)
import { S } from '../core/state';
import { drawHerPeek } from './her';
import { BAY as BAYER8 } from './him';
import { herLook } from '../systems/wardrobe';
import { stillImage, allLoaded } from '../render/stillArt';
import { LEANIN_FACES, leaninFace, leaninSpriteId } from '../data/herSprites';

// ---------- her questions: she leans into your face from the right (#65) ----------
// Over the whole stage (the webcam, the monitor, the desk), her body running off the bottom right. She slides in
// along her lean and out the same way. Hotkeys keep working underneath (#9).
const PEEK_X = 780, PEEK_Y = 140;   // the top of her head, stage px
/** The warm pink that comes with her (#360): on the 640 x 360 grid, its strength in steps of GLOW_STEP mixed by the 8 x 8 Bayer pattern, so it has no smooth edge inside a grid pixel. `on`: 0 to 1, how far she is in. */
const GLOW = { x: (PEEK_X + 120) / 2, y: (PEEK_Y + 90) / 2, r0: 10, r1: 210, a: 0.16, rgb: [255, 170, 190] }, GLOW_STEP = 0.02;
let glowCv: HTMLCanvasElement | null = null, glowOn = -1, glowAt: Float32Array | null = null, glowPx: ImageData | null = null;
function glow(on: number): HTMLCanvasElement {
  const q = Math.round(on * 64) / 64; if (glowCv && q === glowOn) return glowCv;
  const W = 640, H = 360, cv = (glowCv ??= Object.assign(document.createElement('canvas'), { width: W, height: H })), c = cv.getContext('2d')!; glowOn = q;
  if (!glowAt) { glowAt = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) glowAt[y * W + x] = 1 - Math.min(1, Math.max(0, (Math.hypot(x + 0.5 - GLOW.x, y + 0.5 - GLOW.y) - GLOW.r0) / (GLOW.r1 - GLOW.r0))); }
  if (!glowPx) { glowPx = c.createImageData(W, H); for (let i = 0; i < W * H; i++) glowPx.data.set(GLOW.rgb, i * 4); }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) glowPx.data[i * 4 + 3] = Math.round(Math.floor(glowAt[i] * GLOW.a * q / GLOW_STEP + (BAYER8[(y & 7) * 8 + (x & 7)] + 0.5) / 64) * GLOW_STEP * 255);
  c.putImageData(glowPx, 0, 0); return cv;
}
export function drawLapFx() {
  const cv = document.getElementById('lapFx') as HTMLCanvasElement | null;
  if (!cv) return;
  const c = cv.getContext('2d')!;
  c.clearRect(0, 0, cv.width, cv.height);
  const l = S.g.night?.lap;
  if (!l) return;
  const t = performance.now() / 1000;
  const look = herLook(l.outfit);
  const k = l.stage === 'arrive' ? Math.max(0, l.t / 1.2) : l.stage === 'leave' ? 1 - Math.max(0, l.t / 1.4) : 0;
  const ease = k * k;
  const breathe = Math.sin(t * 1.6) > 0 ? 3 : 0;
  c.fillStyle = `rgba(12,6,12,${0.6 * (1 - k)})`; c.fillRect(0, 0, cv.width, cv.height);
  c.imageSmoothingEnabled = false; c.drawImage(glow(1 - k), 0, 0, cv.width, cv.height);
  if (allLoaded(LEANIN_FACES.map(leaninSpriteId))) {   // the pictures (batch 3, #356): on the grid, 2 stage px a pixel, anchored to the frame's bottom right
    const im = stillImage(leaninSpriteId(leaninFace(l)))!;   // they slide along the code-drawn her's path (600, 360 stage px out), in whole grid px
    const gx = 640 - im.naturalWidth + Math.round(ease * 300), gy = 360 - im.naturalHeight + Math.round(ease * 180);
    c.drawImage(im, gx * 2, gy * 2, im.naturalWidth * 2, im.naturalHeight * 2);
    return;
  }
  drawHerPeek(c, { outfit: look.outfit, face: l.face, blink: (t % 4.1) < 0.13 }, Math.min(2, l.sweet),
    PEEK_X + Math.round(ease * 600 / 3) * 3, PEEK_Y + Math.round((ease * 360 + breathe) / 3) * 3, 1);
}
// Her line and the three answers are the renderer's since #207 (render/page/herask.js, main.ts drawHerAsk).
