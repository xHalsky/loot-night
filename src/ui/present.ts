// The one picture on screen (#229). Every canvas in the game draws at grid resolution, as it always has; none of them
// is shown by the browser any more (they stay in the DOM at opacity 0, where they still take the pointer). Once a
// frame, present() copies each visible one, in the DOM's paint order, into a single canvas whose backing store is
// exactly the frame in device pixels (640k x 360k), each grid pixel as a k x k square (imageSmoothingEnabled off).
// That canvas sits on a whole device pixel and is sized to its own backing store, so the browser never scales the
// pixel art: what is drawn is what lands on the screen, at any devicePixelRatio. The pointer is mapped back through
// the same numbers (canvasXY).
import { GRID_W, GRID_H } from '../render/grid';

let screenCv: HTMLCanvasElement | null = null, sx: CanvasRenderingContext2D | null = null;
let topCv: HTMLCanvasElement | null = null, tx: CanvasRenderingContext2D | null = null;   // the second frame, over the DOM that sits above the first (#247)
let roots: HTMLElement[] = [];
let K = 2, DPR = 1, OX = 0, OY = 0;   // grid scale, device pixel ratio, the frame's offset in the window (device px)
let grid = false;   // The dev panel's Show grid
let devBox: [number, number] | null = null;   // the frame canvas's size on the screen in device px, as the browser reports it

/** An element that isn't a canvas but shows a picture of the renderer's (the phone's close box): drawn like a canvas. */
const pictures = new Map<HTMLElement, () => CanvasImageSource | null>();
export function pxPicture(e: HTMLElement, pic: () => CanvasImageSource | null) { pictures.set(e, pic); }

/** Set up: the frame canvas (pointer-events none, over the stage) and the containers whose canvases it shows. */
export function presentInit(cv: HTMLCanvasElement, containers: HTMLElement[], top?: HTMLCanvasElement) {
  screenCv = cv; sx = cv.getContext('2d')!; roots = containers;
  if (top) { topCv = top; tx = top.getContext('2d')!; }
  if (typeof ResizeObserver !== 'undefined') {
    try {
      new ResizeObserver(e => { const b = e[0].devicePixelContentBoxSize?.[0]; devBox = b ? [b.inlineSize, b.blockSize] : null; })
        .observe(cv, { box: 'device-pixel-content-box' });
    } catch { /* an older browser: no readout */ }
  }
}
/** The window changed (size, zoom, monitor): the frame canvas's backing store is the frame in device pixels. */
export function presentFit(k: number, dpr: number, ox: number, oy: number) {
  K = k; DPR = dpr; OX = ox; OY = oy;
  if (!screenCv) return;
  if (screenCv.width !== GRID_W * k) screenCv.width = GRID_W * k;
  if (screenCv.height !== GRID_H * k) screenCv.height = GRID_H * k;
  if (topCv) { if (topCv.width !== GRID_W * k) topCv.width = GRID_W * k; if (topCv.height !== GRID_H * k) topCv.height = GRID_H * k; }
}
export const presentScale = () => ({ k: K, dpr: DPR, ox: OX, oy: OY, dev: devBox });
export const showGrid = () => grid;
export function toggleGrid() { grid = !grid; }

// ---- the paint order: the CSS stacking order of the canvases, which the browser used to work out for us
type Node = { e: HTMLElement; z: number };
const paths = new WeakMap<Element, Element[]>();   // each canvas's ancestors up to its container (the DOM is fixed)
function ancestors(e: Element, root: Element): Element[] {
  let a = paths.get(e);
  if (a && a.length && a[a.length - 1].parentElement === root) return a;
  a = []; for (let p = e.parentElement; p && p !== root; p = p.parentElement) a.unshift(p);
  paths.set(e, a); return a;
}
/** The levels of stacking contexts down to the element: each positioned ancestor with a z-index, then the element. */
function zPath(e: HTMLElement, root: HTMLElement): Node[] {
  const out: Node[] = [];
  for (const a of ancestors(e, root)) {
    const cs = getComputedStyle(a);
    if (cs.position !== 'static' && cs.zIndex !== 'auto') out.push({ e: a as HTMLElement, z: Number(cs.zIndex) });
  }
  const z = getComputedStyle(e).zIndex;
  out.push({ e, z: z === 'auto' ? 0 : Number(z) });
  return out;
}
function before(a: Node[], b: Node[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i].e === b[i].e) continue;
    if (a[i].z !== b[i].z) return a[i].z - b[i].z;
    return a[i].e.compareDocumentPosition(b[i].e) & Node_FOLLOWING ? -1 : 1;
  }
  return a.length - b.length;
}
const Node_FOLLOWING = 4;   // Node.DOCUMENT_POSITION_FOLLOWING

type Drawn = { x: number; y: number; w: number; h: number };   // device px in the frame
const drawn = new WeakMap<Element, Drawn>();

// The dev panel (the flicker fix): hundreds of word canvases whose CSS never changes while it is shown. Their paint order,
// visibility, opacity, blur, clipping boxes and background are read once per canvas (a rebuilt line is new canvases, so
// read again) instead of every frame; only where they are is measured each frame. Nothing else is cached: the stage's
// boxes fade and slide by CSS.
const stills: Element[] = [];
export function presentStill(e: Element) { stills.push(e); }
type Style = { path: Node[]; vis: boolean; alpha: number; blur: number; clipEls: Element[]; bg: string };
const styles = new WeakMap<Element, Style>();
function styleOf(e: HTMLElement, root: HTMLElement): Style {
  const keep = stills.some(s => s.contains(e));
  const was = keep ? styles.get(e) : undefined; if (was) return was;
  let alpha = 1, blur = 0; const clipEls: Element[] = [];
  for (const a of ancestors(e, root)) {
    const cs = getComputedStyle(a);
    alpha *= Number(cs.opacity);
    const m = /blur\(([\d.]+)px\)/.exec(cs.filter); if (m) blur += Number(m[1]);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') clipEls.push(a);
  }
  const own = getComputedStyle(e);
  const st: Style = { path: zPath(e, root), vis: own.visibility === 'visible', alpha, blur, clipEls, bg: own.backgroundColor };
  if (keep) styles.set(e, st);
  return st;
}

let gridCv: HTMLCanvasElement | null = null;
/** The step's look (#473): the stage's layers below `stopId`, composed at grid resolution (640 x 360, one grid pixel each) in the
 *  same paint order, alpha, clipping and background as present() gives them. The step's dim reads it back and shades it. */
export function gridFrame(stopId: string): Uint8ClampedArray | null {
  if (!screenCv || !roots.length) return null;
  if (!gridCv) { gridCv = document.createElement('canvas'); gridCv.width = GRID_W; gridCv.height = GRID_H; }
  const g = gridCv.getContext('2d', { willReadFrequently: true })!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, GRID_W, GRID_H); g.imageSmoothingEnabled = false;
  const vp = screenCv.getBoundingClientRect(), u = K / DPR, root = roots[0];
  const layers: { e: HTMLElement; st: Style; r: DOMRect; pic: CanvasImageSource }[] = [];
  const list: HTMLElement[] = [...root.getElementsByTagName('canvas')];
  for (const p of pictures.keys()) if (root.contains(p)) list.push(p);
  for (const e of list) {
    const r = e.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5) continue;
    const st = styleOf(e, root); if (!st.vis) continue;
    const pic = e instanceof HTMLCanvasElement ? (e.width && e.height ? e : null) : pictures.get(e)!();
    if (pic) layers.push({ e, st, r, pic });
  }
  layers.sort((a, b) => before(a.st.path, b.st.path));
  for (const L of layers) {
    if (L.e.id === stopId) break;
    const gx = Math.round((L.r.left - vp.left) / u + 1e-3), gy = Math.round((L.r.top - vp.top) / u + 1e-3);
    const gw = Math.round(L.r.width / u + 1e-3), gh = Math.round(L.r.height / u + 1e-3);
    if (gw <= 0 || gh <= 0 || L.st.alpha <= 0) continue;
    g.save();
    if (L.st.clipEls.length) { g.beginPath(); for (const a of L.st.clipEls) { const b = a.getBoundingClientRect(); g.rect(Math.round((b.left - vp.left) / u), Math.round((b.top - vp.top) / u), Math.round(b.width / u), Math.round(b.height / u)); g.clip(); g.beginPath(); } }
    g.globalAlpha = L.st.alpha;
    if (L.st.bg && L.st.bg !== 'transparent' && L.st.bg !== 'rgba(0, 0, 0, 0)') { g.fillStyle = L.st.bg; g.fillRect(gx, gy, gw, gh); }
    const sw = (L.pic as HTMLCanvasElement).width, sh = (L.pic as HTMLCanvasElement).height;
    g.drawImage(L.pic, 0, 0, sw, sh, gx, gy, gw, gh);
    g.restore();
  }
  return g.getImageData(0, 0, GRID_W, GRID_H).data;
}

let msAvg = 0;
export const presentMs = () => msAvg;
/** Every frame, last: the visible canvases into the frame canvas. */
export function present() {
  if (!screenCv || !sx || !roots.length) return;
  const t0 = performance.now();
  presentFrame();
  const ms = performance.now() - t0; msAvg = msAvg ? msAvg * 0.95 + ms * 0.05 : ms;
}
function presentFrame() {
  if (!screenCv || !sx) return;
  const vp = screenCv.getBoundingClientRect(), u = K / DPR;   // CSS px per grid px
  // root 0 (the stage) is drawn into the frame; root 1 (stageTop: the dev panel, the drag ghost, Skip intro, whose boxes are DOM) into a second
  // frame above that DOM, so their words, the atlas's canvases, are never under a browser-drawn background (#247)
  const gs = [sx, tx ?? sx];
  for (const c of new Set(gs)) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, screenCv.width, screenCv.height); c.imageSmoothingEnabled = false; }
  let g = sx;
  const layers: { e: HTMLElement; root: number; st: Style; r: DOMRect; pic: CanvasImageSource }[] = [];
  roots.forEach((root, ri) => {
    const list: HTMLElement[] = [...root.getElementsByTagName('canvas')];
    for (const p of pictures.keys()) if (root.contains(p)) list.push(p);
    for (const e of list) {
      const r = e.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) continue;   // display: none, here or above
      const st = styleOf(e, root);
      if (!st.vis) continue;
      const pic = e instanceof HTMLCanvasElement ? (e.width && e.height ? e : null) : pictures.get(e)!();
      if (!pic) continue;
      layers.push({ e, root: ri, st, r, pic });
    }
  });
  layers.sort((a, b) => a.root - b.root || before(a.st.path, b.st.path));
  const boxes = new Map<Element, DOMRect>();   // the clipping boxes, measured once a frame
  for (const L of layers) {
    g = gs[Math.min(L.root, gs.length - 1)];
    // where it is, in whole grid px (a canvas between grid pixels would be the old bug again: it snaps)
    // (+ a hair: a box on a half grid pixel rounds the same way at every scale, whatever the float error of that scale (#247))
    const gx = Math.round((L.r.left - vp.left) / u + 1e-3), gy = Math.round((L.r.top - vp.top) / u + 1e-3);
    const gw = Math.round(L.r.width / u + 1e-3), gh = Math.round(L.r.height / u + 1e-3);
    if (gw <= 0 || gh <= 0) continue;
    const d = { x: gx * K, y: gy * K, w: gw * K, h: gh * K };
    drawn.set(L.e, d);
    // what the browser did with CSS: the ancestors' opacity, blur and clipping, the canvas's own background
    const { alpha, blur, bg } = L.st;
    const clips: Drawn[] = L.st.clipEls.map(a => {
      let b = boxes.get(a); if (!b) { b = a.getBoundingClientRect(); boxes.set(a, b); }
      return { x: Math.round((b.left - vp.left) / u) * K, y: Math.round((b.top - vp.top) / u) * K, w: Math.round(b.width / u) * K, h: Math.round(b.height / u) * K };
    });
    if (alpha <= 0) continue;
    g.save();
    if (clips.length) { g.beginPath(); for (const c of clips) { g.rect(c.x, c.y, c.w, c.h); g.clip(); g.beginPath(); } }
    g.globalAlpha = alpha;
    if (blur > 0) g.filter = `blur(${blur * K / 2}px)`;   // CSS px on the x2 stage: K / 2 device px each
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') { g.fillStyle = bg; g.fillRect(d.x, d.y, d.w, d.h); }
    const sw = (L.pic as HTMLCanvasElement).width, sh = (L.pic as HTMLCanvasElement).height;
    g.drawImage(L.pic, 0, 0, sw, sh, d.x, d.y, d.w, d.h);
    g.restore();
  }
  if (grid) drawGrid(sx);
}

/** Show grid (dev panel): a line between grid pixels every 8, brighter every 32, one device pixel wide on the boundary. If the
 *  art lines up with it at every scale, every grid pixel is a whole k x k square. */
function drawGrid(g: CanvasRenderingContext2D) {
  for (let x = 0; x <= GRID_W; x += 8) { g.fillStyle = x % 32 ? 'rgba(80,220,255,.35)' : 'rgba(80,220,255,.7)'; g.fillRect(Math.min(x * K, GRID_W * K - 1), 0, 1, GRID_H * K); }
  for (let y = 0; y <= GRID_H; y += 8) { g.fillStyle = y % 32 ? 'rgba(80,220,255,.35)' : 'rgba(80,220,255,.7)'; g.fillRect(0, Math.min(y * K, GRID_H * K - 1), GRID_W * K, 1); }
}

/** A pointer position in a canvas's own pixels, through the same k, devicePixelRatio and letterbox the picture went
 *  through: the frame's device pixel under the pointer, then where that canvas was drawn. */
export function canvasXY(c: HTMLCanvasElement, ev: { clientX: number; clientY: number }): [number, number] {
  const d = drawn.get(c);
  if (!d || !screenCv) {   // not on screen yet: the DOM's box
    const b = c.getBoundingClientRect(); return [((ev.clientX - b.left) / b.width) * c.width, ((ev.clientY - b.top) / b.height) * c.height];
  }
  const vp = screenCv.getBoundingClientRect();
  const dx = (ev.clientX - vp.left) * DPR, dy = (ev.clientY - vp.top) * DPR;   // device px in the frame
  return [((dx - d.x) / d.w) * c.width, ((dy - d.y) / d.h) * c.height];
}
/** The pointer in grid px of the whole frame. */
export function frameXY(ev: { clientX: number; clientY: number }): [number, number] {
  if (!screenCv) return [0, 0];
  const vp = screenCv.getBoundingClientRect();
  return [((ev.clientX - vp.left) * DPR) / K, ((ev.clientY - vp.top) * DPR) / K];
}
/** For the tests: where each visible canvas was drawn (grid px) and whether its DOM box sits on whole grid pixels. */
export function presentLayers() {
  if (!screenCv) return [];
  const vp = screenCv.getBoundingClientRect(), u = K / DPR, out: { id: string; x: number; y: number; w: number; h: number; off: number }[] = [];
  for (const root of roots) for (const e of [...root.getElementsByTagName('canvas'), ...pictures.keys()] as HTMLElement[]) {
    const r = e.getBoundingClientRect(); if (r.width < 0.5 || getComputedStyle(e).visibility !== 'visible') continue;
    const fx = (r.left - vp.left) / u, fy = (r.top - vp.top) / u, fw = r.width / u, fh = r.height / u;
    out.push({ id: e.id || e.className, x: fx, y: fy, w: fw, h: fh, off: Math.max(...[fx, fy, fw, fh].map(v => Math.abs(v - Math.round(v)))) });
  }
  return out;
}
