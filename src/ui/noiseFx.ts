// What she heard, where it came from (the Noise rework N3, #447; claude/loot-night-noise.md §3): a chip (+N gold on a plum
// plate; "+0" lilac when she can't hear it) at the source of each loud Noise event, and his shout over his head in the webcam.
// Its own flat canvas over the stage (640 x 360, 2 stage px a grid px), in her 16 only; text from the atlas. View only: the
// rules (systems/noise.ts) never read it.
import { S, N } from '../core/state';
import { T } from '../config/tuning';
import { PK } from 'virtual:pagekit';
import { drawText, layout } from '../text/atlas';
import { noiseEvents, shoutShown, type ChipAt } from '../systems/noise';
import { viewSec } from '../systems/standstill';
import { textsView } from '../systems/texts';
import { launchHolds } from '../systems/launch';

const HP = 148;                       // her panel's width: the right screen (the desk) starts here
const HEAD: [number, number] = [70, 189];   // the top of his head in the webcam (door.ts HIM_X, HIM_Y and his hair, halved)
const DOOR: [number, number] = [120, 84];   // your door's opening edge (her panel's SAY_SEAM)

let pal: Record<'void' | 'plum' | 'lilac' | 'gold' | 'moon', string> | null = null;
function colours() {
  if (pal) return pal;
  const p = PK.palettes().pc98;   // her 16 (render/page/her.js C9: void 0, plum 1, lilac 3, gold 11, moon 12)
  return (pal = { void: p[0], plum: p[1], lilac: p[3], gold: p[11], moon: p[12] });
}

/** Where she shows in the webcam: his shout never covers her (the doorway, the handle, the peek's crack, the lean's slit). */
export function herInWebcam(): boolean {
  const n = N();
  return n.visit.stage === 'in' || n.visit.stage === 'handle' || n.peek > 0.05 || n.peeking || !!n.lean;
}

/** The anchors, in stage grid px: where a chip's bottom centre sits. */
function anchor(at: ChipAt): [number, number] {
  if (at === 'head') return HEAD;
  if (at === 'door') return DOOR;
  const G = PK.deskGeom();
  if (at === 'keys') return [HP + Math.round((G.keys[0] + G.keys[2]) / 2), Math.round(G.keys[1]) - 1];
  if (at === 'phone') return [HP + Math.max(14, Math.round((G.phone[0] + G.phone[2]) / 2)), Math.round(G.phone[1]) - 1];
  return [HP + Math.round(G.bezel[2]) - 14, Math.round(G.bezel[3]) - 1];   // the bezel's bottom right
}

/** The shout's bubble: her bubble's spiky shout shape (moon fill, void outline, plum caps), the tail down to his head. */
export function shoutBox(line: string): { x: number; y: number; w: number; h: number } {
  const tw = layout('tiny', line).w, w = tw + 38, h = 30;
  const x = Math.max(3, Math.min(HP - 3 - w, HEAD[0] - Math.round(w / 2))), y = HEAD[1] - 8 - h;
  return { x, y, w, h };
}
function bubble(g: CanvasRenderingContext2D, line: string, C: NonNullable<typeof pal>) {
  const { x, y, w, h } = shoutBox(line);
  const cx = x + w / 2, cy = y + h / 2, a = w / 2, b = h / 2, amp = 0.3, freq = 9;
  const inB = (px: number, py: number) => {
    const u = (px + 0.5 - cx) / a, v = (py + 0.5 - cy) / b, r = Math.pow(Math.abs(u) ** 3 + Math.abs(v) ** 3, 1 / 3);
    const th = Math.atan2(v * b, u * a), wv = Math.abs(((th * freq / Math.PI) % 2 + 2) % 2 - 1);
    return r <= 1 - amp * wv;
  };
  // the tail: a short wedge from the bubble's bottom to the top of his head
  const base: [number, number] = [Math.round(cx), y + h - 3], tip = HEAD;
  const dx = tip[0] - base[0], dy = tip[1] - base[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
  const P: [number, number] = [base[0] + ux * dl, base[1] + uy * dl], b1 = [base[0] - uy * 4, base[1] + ux * 4], b2 = [base[0] + uy * 4, base[1] - ux * 4];
  const side = (p: number[], q: number[], r: number[]) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const inT = (px: number, py: number) => {
    const Q = [px + 0.5, py + 0.5], d1 = side(b1, b2, Q), d2 = side(b2, P, Q), d3 = side(P, b1, Q);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  const inside = (px: number, py: number) => inB(px, py) || inT(px, py);
  for (let py = y - 1; py <= HEAD[1]; py++) for (let px = x - 1; px <= x + w; px++) {
    if (!inside(px, py)) continue;
    g.fillStyle = !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1) ? C.void : C.moon;
    g.fillRect(px, py, 1, 1);
  }
  drawText(g, 'tiny', line, Math.round(cx), Math.round(cy) - 3, C.plum, { align: 'c' });
}
function chip(g: CanvasRenderingContext2D, heard: number, cx: number, bottom: number, C: NonNullable<typeof pal>, right = false) {
  const n = Math.round(heard), s = `+${n}`, w = layout('tiny', s).w + 4, x = right ? cx - w : cx - Math.round(w / 2), y = bottom - 7;
  g.fillStyle = C.plum; g.fillRect(x, y, w, 7);
  drawText(g, 'tiny', s, x + 2, y + 1, n > 0 ? C.gold : C.lilac);
}

/** What the canvas shows this frame (the tests read it). */
export function noiseFxView() {
  const n = S.g.night;
  if (!n || !PK.ready() || launchHolds()) return { chips: [], shout: null };
  const sh = shoutShown(), hide = herInWebcam();
  const shout = sh && !hide ? { line: sh.line, src: sh.src, ...shoutBox(sh.line) } : null;
  const chips: { at: ChipAt; heard: number; x: number; y: number; right: boolean; asleep: boolean }[] = [];
  for (const e of noiseEvents) {
    const age = viewSec() - e.t;
    if (age < 0 || age >= T.NOISE_CHIP_SEC) continue;
    const rise = Math.round(T.NOISE_CHIP_RISE * age / T.NOISE_CHIP_SEC);
    if (e.shout && shout && sh && e.t === sh.t) chips.push({ at: 'head', heard: e.heard, x: shout.x + shout.w, y: shout.y + 6 - rise, right: true, asleep: e.asleep });   // on the bubble's top right corner
    else if (e.src === 'buzz' && textsView().some(u => u.buzz)) {   // a text's buzz: at the end of its bubble's header row, still, never over the words
      const pip = PK.deskGeom().stack?.pip;   // where the desk placed the row this frame; not placed yet: nothing for a frame
      if (pip && pip.t === e.t) chips.push({ at: e.at, heard: pip.n, x: HP + pip.x, y: pip.y + 7, right: true, asleep: e.asleep });
    } else { const [x, y] = anchor(e.at); chips.push({ at: e.at, heard: e.heard, x, y: y - rise, right: false, asleep: e.asleep }); }
  }
  return { chips, shout };
}

export function drawNoiseFx() {
  const cv = document.getElementById('noiseFx') as HTMLCanvasElement | null;
  if (!cv) return;
  const g = cv.getContext('2d')!;
  g.clearRect(0, 0, cv.width, cv.height);
  const v = noiseFxView();
  cv.style.display = v.chips.length || v.shout ? 'block' : 'none';
  if (!v.chips.length && !v.shout) return;
  const C = colours();
  if (v.shout) bubble(g, v.shout.line, C);
  for (const c of v.chips) chip(g, c.heard, c.x, c.y, C, c.right);
}
