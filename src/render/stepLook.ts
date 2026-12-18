// The step's look (#473; claude/loot-night-step-look.md): the geometry of the dim round a step's target. Pure, no drawing.
//   shape   the target's own pixels (a click mask, the phone's body, or a rectangle), clipped to the target's layer
//   lit     the shape dilated by a round STEP_PAD: every pixel within STEP_PAD + 0.5 of it stays as the game draws it
//   outline the 1 px line of pixels just outside lit, touching it edge to edge (4-neighbour): gold, static
//   dist    for the pixels outside lit: how far from the outline (1 = the first pixel past it), up to STEP_RAMP + 1; the dim
//           (shade, then the checker) comes in over STEP_RAMP px by the 4 x 4 Bayer threshold on that distance
// The page code (render/page/small.js drawStep) paints from it; test/steplook.ts checks the numbers.
export type R4 = [number, number, number, number];
export interface StepShape {
  rect: R4;                                   // the shape's bounds in frame px
  mask?: (x: number, y: number) => boolean;   // frame px: only its own pixels (none: the whole rectangle)
  clip: R4;                                   // the target's own layer: the lit area and the outline stop at its edge
}
export interface StepLook {
  w: number; h: number;
  lit: Uint8Array;        // 1 = stays as drawn
  outline: Uint8Array;    // 1 = gold line
  dist: Float32Array;     // outside lit: distance from the outline (0 on it); 99 = far
  bounds: R4 | null;      // of lit and the outline together
}
export const FRAME_W = 640, FRAME_H = 360;

/** The offsets of a round dilation: every (dx, dy) within pad + 0.5. */
export function discOffsets(pad: number): [number, number][] {
  const out: [number, number][] = [], r = pad + 0.5, n = Math.ceil(r);
  for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= r * r) out.push([dx, dy]);
  return out;
}

export function buildLook(shapes: (StepShape | null)[], pad: number, ramp: number): StepLook {
  const W = FRAME_W, H = FRAME_H, shape = new Uint8Array(W * H), lit = new Uint8Array(W * H), outline = new Uint8Array(W * H);
  const dist = new Float32Array(W * H).fill(99);
  const clips: R4[] = [];
  for (const s of shapes) {
    if (!s) continue;
    clips.push(s.clip);
    const [cx, cy, cw, ch] = s.clip, [rx, ry, rw, rh] = s.rect;
    const x0 = Math.max(rx, cx, 0), y0 = Math.max(ry, cy, 0), x1 = Math.min(rx + rw, cx + cw, W), y1 = Math.min(ry + rh, cy + ch, H);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (!s.mask || s.mask(x, y)) shape[y * W + x] = 1;
  }
  const inClip = (x: number, y: number) => clips.some(([cx, cy, cw, ch]) => x >= cx && y >= cy && x < cx + cw && y < cy + ch);
  const offs = discOffsets(pad);
  // dilate: from each shape pixel's edge only (interior pixels add nothing the edge doesn't)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!shape[y * W + x]) continue;
    for (const [dx, dy] of offs) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && inClip(X, Y)) lit[Y * W + X] = 1; }
  }
  let bx0 = W, by0 = H, bx1 = -1, by1 = -1;
  const edge: number[] = [];   // lit pixels with a non-lit 4-neighbour
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (lit[k]) {
      const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
      let isEdge = false;
      for (const [X, Y] of nb) { if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (!lit[Y * W + X]) { isEdge = true; if (inClip(X, Y)) outline[Y * W + X] = 1; } }
      if (isEdge) edge.push(k);
      bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y);
    }
  }
  // dist: Euclidean from the nearest lit pixel (only edge pixels matter), less 1: the outline is 0
  const R = ramp + 2, rr = R * R;
  const best = new Float32Array(W * H).fill(1e9);
  for (const k of edge) {
    const ex = k % W, ey = (k / W) | 0;
    for (let dy = -R; dy <= R; dy++) { const Y = ey + dy; if (Y < 0 || Y >= H) continue; for (let dx = -R; dx <= R; dx++) { const q = dx * dx + dy * dy; if (q > rr) continue; const X = ex + dx; if (X < 0 || X >= W) continue; const i = Y * W + X; if (q < best[i]) best[i] = q; } }
  }
  for (let i = 0; i < W * H; i++) if (!lit[i] && best[i] < 1e9) dist[i] = Math.max(0, Math.sqrt(best[i]) - 1);
  for (let i = 0; i < W * H; i++) if (outline[i]) { const x = i % W, y = (i / W) | 0; bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
  return { w: W, h: H, lit, outline, dist, bounds: bx1 < 0 ? null : [bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1] };
}

/** The 4 x 4 Bayer matrix as thresholds in (0, 1). */
export const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => (v + 0.5) / 16));
/** Is the dim on at this pixel? (outside lit and not the outline). It comes in with the distance from the outline over `ramp` px. */
export function dimmed(look: StepLook, x: number, y: number, ramp: number): boolean {
  const k = y * look.w + x;
  if (look.lit[k] || look.outline[k]) return false;
  const s = Math.min(1, look.dist[k] / ramp);
  return s > BAYER4[y & 3][x & 3] - 1e-9 || s >= 1;
}
