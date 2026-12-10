// Her questions: she leans into your face from the right (#65), over the whole stage on its own canvas (drawLapFx);
// her line and three answers are the renderer's (#207). Rules live in systems/lap.ts. (The dog and the cable fix moved
// to the renderer in V6, #71: render/page/dog.js and cables.js, render/dogView.ts.)
import { S } from '../core/state';
import { drawHerPeek } from './her';
import { herLook } from '../systems/wardrobe';
import { stillImage, allLoaded } from '../render/stillArt';
import { LEANIN_FACES, leaninFace, leaninSpriteId } from '../data/herSprites';

// ---------- her questions: she leans into your face from the right (#65) ----------
// Over the whole stage (the webcam, the monitor, the desk), her body running off the bottom right. She slides in
// along her lean and out the same way. Hotkeys keep working underneath (#9).
const PEEK_X = 780, PEEK_Y = 140;   // the top of her head, stage px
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
  const g = c.createRadialGradient(PEEK_X + 120, PEEK_Y + 90, 20, PEEK_X + 120, PEEK_Y + 90, 420);
  g.addColorStop(0, `rgba(255,170,190,${0.16 * (1 - k)})`); g.addColorStop(1, 'rgba(255,170,190,0)');
  c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
  if (allLoaded(LEANIN_FACES.map(leaninSpriteId))) {   // the pictures (batch 3, #356): on the grid, 2 stage px a pixel, anchored to the frame's bottom right
    const im = stillImage(leaninSpriteId(leaninFace(l)))!;   // they slide along the code-drawn her's path (600, 360 stage px out), in whole grid px
    const gx = 640 - im.naturalWidth + Math.round(ease * 300), gy = 360 - im.naturalHeight + Math.round(ease * 180);
    c.imageSmoothingEnabled = false; c.drawImage(im, gx * 2, gy * 2, im.naturalWidth * 2, im.naturalHeight * 2);
    return;
  }
  drawHerPeek(c, { outfit: look.outfit, face: l.face, blink: (t % 4.1) < 0.13 }, Math.min(2, l.sweet),
    PEEK_X + Math.round(ease * 600 / 3) * 3, PEEK_Y + Math.round((ease * 360 + breathe) / 3) * 3, 1);
}
// Her line and the three answers are the renderer's since #207 (render/page/herask.js, main.ts drawHerAsk).
