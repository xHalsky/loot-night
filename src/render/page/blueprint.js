// ===========================================================================
// The plan, taken off the wall (redesign of the build's plan window, src/ui/plan.ts v0.49.8 and panels.ts planHtml).
// The build gives the content: the layout (walls with their openings, door swings, windows, furniture, room names,
// your gold YOU), what the crack shows, the title, the subtitle and the note. It never marks where she is. The look: a blueprint sheet in pixels, her panel's 16 colours plus four blueprint blues of its
// own (paper, grid, pencil, the paper's edge), Tiny5 only; walls 2 px in chalk white, furniture 1 px in pale pencil,
// a faint 8 px grid, what the crack shows as a lighter wedge; masking tape at the top corners, a curled corner, a
// shadow. Over her panel; everything behind it dims with a 50% void checker (the PC-98 way).
// ===========================================================================
const PLAN_PAL = [...PC98, '#10294f', '#1b4683', '#265599', '#9fbde6'];
const PL = { edge: 16, paper: 17, grid: 18, pencil: 19 };
const PLAN_RGB = PLAN_PAL.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const PLAN_AT = { x: 8, y: 38, w: 196 };          // the sheet on the 640 x 360 frame
const PLAN_S = 0.92, PLAN_O = [6, 37];            // sheet units (0..200) to sheet px, and where the drawing starts
// The layout, one set of data for the big sheet and the lean's minimap (planMini). It follows the lean's flat (data/leanFlat.ts): from your door,
// left to right, the living room, the kitchen, the wall between two doorways he starts on, the bedroom, the bathroom. Sheet units, 0..200.
const PLAN_WALLS9 = [
  [2, 2, 154, 2], [2, 2, 2, 198], [2, 198, 128, 198],                                             // outer: north, west, south
  [154, 2, 154, 80], [154, 46, 198, 46], [198, 46, 198, 114], [154, 110, 154, 114],                // the bedroom's east wall, down to the bathroom's doorway 80..110; the bathroom
  [60, 2, 60, 74], [60, 114, 60, 198],                                                            // the living room's east wall; open to the hallway 74..114
  [60, 72, 84, 72], [102, 72, 108, 72], [126, 72, 154, 72],                                       // the hallway's north wall: the kitchen's opening 84..102, the bedroom's door 108..126
  [105, 2, 105, 72],                                                                              // kitchen | bedroom
  [60, 114, 90, 114], [106, 114, 198, 114],                                                       // the hallway's south wall: your door 90..106 (no front door on it: #64)
  [128, 114, 128, 198],                                                                           // your room's east wall
];
const PLAN_WINDOWS = [[2, 36, 2, 64], [66, 2, 76, 2], [118, 2, 142, 2], [2, 128, 2, 176], [76, 198, 112, 198]];
const PLAN_NOTE = 'She hears you best from the kitchen, the living room and the hallway. A bit less from the bedroom, least from the bathroom. Lean in and look left for the living room and the kitchen, right for the bedroom and the bathroom.';
// furniture: [shape, numbers..., on the minimap too]. r: x, y, w, h, rounding; e: cx, cy, rx, ry; l: x0, y0, x1, y1; v: x, y0, y1 (2 px on a wall)
const PLAN_FURN = [
  ['v', [4, 72, 104], 1], ['r', [20, 73, 14, 30, 4], 1], ['r', [22, 66, 8, 6, 0], 0], ['e', [8, 67, 3, 3], 0], ['r', [8, 37, 9, 27, 0], 1], ['e', [10, 30, 4, 4], 0],   // the TV, the couch (its back to you), side table, lamp, yoga mat, plant
  ['r', [6, 6, 44, 9, 0], 0], ['e', [30, 140, 11, 11], 0], ['r', [46, 124, 11, 44, 0], 0], ['r', [18, 178, 28, 14, 0], 0],                                                  // further in: shelves, the round table, a sideboard, a low cabinet
  ['r', [63, 5, 25, 12, 0], 1], ['r', [66, 8, 8, 6, 0], 0], ['e', [82, 11, 2, 2], 0], ['r', [92, 5, 10, 13, 0], 1],                                                        // the counter with the sink and the kettle, the fridge
  ['r', [107, 5, 6, 8, 0], 0], ['r', [115, 5, 23, 36, 0], 1], ['r', [117, 8, 8, 7, 0], 0], ['r', [128, 8, 8, 7, 0], 0], ['l', [115, 20, 138, 20], 1], ['r', [142, 5, 10, 14, 0], 1],   // nightstand, bed, pillows, duvet, wardrobe
  ['r', [186, 56, 10, 12, 0], 0], ['r', [168, 73, 28, 17, 6], 1], ['r', [182, 103, 12, 9, 0], 1], ['e', [188, 107, 3, 2], 0], ['r', [157, 49, 14, 14, 0], 0], ['e', [176, 53, 4, 4], 0],   // bench, tub (its end to the door), basin, shower, toilet
  ['r', [74, 181, 40, 13, 0], 1], ['l', [84, 191, 104, 191], 0], ['e', [94, 171, 7, 7], 0], ['r', [63, 126, 18, 38, 0], 0], ['r', [66, 129, 12, 8, 0], 0],              // your desk and monitor (the door is behind you), chair, your bed
];
const PLAN_SWINGS = [[108, 72, 108, 54, 108, 72, 18, 270, 360], [90, 114, 90, 130, 90, 114, 16, 0, 90]];   // the leaf, then its arc: the bedroom's, yours
// what the lean shows, room by room: the far wall each picture is, from its left end to its right [x0, y0, x1, y1]
const PLAN_FAR = { living: [3, 111, 3, 31], kitchen: [61, 3, 103, 3], bedroom: [107, 3, 153, 3], bathroom: [197, 49, 197, 112] };
const PLAN_NAMES = { living: 'LIVING ROOM', kitchen: 'KITCHEN', bedroom: 'BEDROOM', bathroom: 'BATHROOM' };
const PLAN_JOIN = 34;   // px either side of a join between two rooms: he looks along the wall's end there
const pu = (u) => Math.round(u * PLAN_S);
// from a point, along an angle (radians, 0 = +x, up is negative): where the first wall stops it
function planRay(o, a, walls) {
  const d = [Math.cos(a), Math.sin(a)]; let best = 400;
  for (const [x0, y0, x1, y1] of walls) { const ex = x1 - x0, ey = y1 - y0, den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) continue; const t = ((x0 - o[0]) * ey - (y0 - o[1]) * ex) / den, u = ((x0 - o[0]) * d[1] - (y0 - o[1]) * d[0]) / den; if (t > 1e-6 && u >= 0 && u <= 1 && t < best) best = t; }
  return [o[0] + d[0] * best, o[1] + d[1] * best];
}
// what the crack can show: every direction out of the gap at your door's latch, stopped by the walls
function planFan(L = PLAN_PAGE) {
  const pts = [L.latch]; for (let a = -179.5; a <= -0.5; a += 0.5) pts.push(planRay(L.latch, a * Math.PI / 180, L.walls));
  return pts;
}
let PLAN_BUF = null, PLAN_CANVAS = null;
function planLine(x0, y0, x1, y1, c, dash = 0) {   // Bresenham, optional dashes (n on, n off)
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, k = 0;
  for (;;) { if (!dash || Math.floor(k / dash) % 2 === 0) putI(x0, y0, c); k++; if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
function planRect(x, y, w, h, c, r = 0) {   // an outline in sheet units; r rounds the corners by a pixel or two
  const X0 = PLAN_O[0] + pu(x), Y0 = PLAN_O[1] + pu(y), X1 = PLAN_O[0] + pu(x + w), Y1 = PLAN_O[1] + pu(y + h), k = r ? (r > 4 ? 2 : 1) : 0;
  for (let i = X0 + k; i <= X1 - k; i++) { putI(i, Y0, c); putI(i, Y1, c); }
  for (let j = Y0 + k; j <= Y1 - k; j++) { putI(X0, j, c); putI(X1, j, c); }
  if (k === 2) for (const [ax, ay, sx, sy] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X0, Y1, 1, -1], [X1, Y1, -1, -1]]) putI(ax + sx, ay + sy, c);
}
function planEllipse(cx, cy, rx, ry, c) {
  const X = PLAN_O[0] + cx * PLAN_S, Y = PLAN_O[1] + cy * PLAN_S, RX = rx * PLAN_S, RY = ry * PLAN_S, seen = new Set();
  for (let a = 0; a < 360; a += 1) { const x = Math.round(X + RX * Math.cos((a * Math.PI) / 180)), y = Math.round(Y + RY * Math.sin((a * Math.PI) / 180)), k = x + ',' + y; if (!seen.has(k)) { seen.add(k); putI(x, y, c); } }
}
function planArc(cx, cy, r, a0, a1, c) {   // degrees, 0 = +x, 90 = +y (down)
  const X = PLAN_O[0] + cx * PLAN_S, Y = PLAN_O[1] + cy * PLAN_S, R = r * PLAN_S;
  for (let a = a0; a <= a1; a += 0.5) putI(Math.round(X + R * Math.cos((a * Math.PI) / 180)), Math.round(Y + R * Math.sin((a * Math.PI) / 180)), c);
}
const ux = (u) => PLAN_O[0] + pu(u), uy = (u) => PLAN_O[1] + pu(u);
// the page's layout: the plan as approved for the lean (grid doc 7l); the game passes its own (planLayout, below)
const PLAN_PAGE = {
  walls: PLAN_WALLS9, windows: PLAN_WINDOWS, note: PLAN_NOTE, latch: [104.5, 112], stops: [], digits: [],
  labels: [['LIVING', 32, 119], ['KITCHEN', 82, 53], ['BEDROOM', 130, 53], ['BATH', 169, 105], ['HALLWAY', 107, 97], ['YOU', 94, 158, true]],
  under() {
    const P_ = PL.pencil;
    for (const [k, a] of PLAN_FURN) {
      if (k === 'r') planRect(a[0], a[1], a[2], a[3], P_, a[4]); else if (k === 'e') planEllipse(a[0], a[1], a[2], a[3], P_);
      else if (k === 'l') planLine(ux(a[0]), uy(a[1]), ux(a[2]), uy(a[3]), P_);
      else for (let j = uy(a[1]); j <= uy(a[2]); j++) { putI(ux(a[0]), j, P_); putI(ux(a[0]) + 1, j, P_); }
    }
    for (const [x0, y0, x1, y1, cx, cy, r, a0, a1] of PLAN_SWINGS) { planLine(ux(x0), uy(y0), ux(x1), uy(y1), P_); planArc(cx, cy, r, a0, a1, P_); }
  },
  over() {},
};
function planSheet(t, L = PLAN_PAGE) {
  const W = PLAN_AT.w;
  // the note wraps to the sheet; its height sets the sheet's
  const noteW = W - 14, words = L.note.split(' '), note = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (measure(n, 'tiny') > noteW && cur) { note.push(cur); cur = w; } else cur = n; }
  if (cur) note.push(cur);
  const H = PLAN_O[1] + pu(200) + 8 + note.length * 9 + 6;
  const CW = W + 8, CH = H + 10;
  if (!PLAN_BUF || PLAN_BUF.w !== CW || PLAN_BUF.h !== CH) { PLAN_BUF = mkBuf(CW, CH, true); PLAN_CANVAS = document.createElement('canvas'); PLAN_CANVAS.width = CW; PLAN_CANVAS.height = CH; }
  setRes(CW, CH); CLIP = null; const F = PLAN_BUF; F.I.fill(-1); bind(F);
  const oy = 4;   // the tape overhangs the top
  // shadow (a void checker, 3 px down and right), the paper with its edge, the grid
  for (let j = 3; j < H + 3; j++) for (let i = 3; i < W + 3; i++) if (((i + j) & 1) === 0) putI(i, j + oy, C9.void);
  rectI(0, oy, W, H, PL.paper); frameI(0, oy, W, H, PL.edge);
  for (let j = oy + 1; j < oy + H - 1; j++) for (let i = 1; i < W - 1; i++) if ((i - PLAN_O[0]) % 8 === 0 || (j - oy - PLAN_O[1]) % 8 === 0) putI(i, j, PL.grid);
  // title, subtitle, the close box
  text('THE PLAN', 7, oy + 8, 'head', C9.moon);
  text('who hears you, what the crack shows', 7, oy + 24, 'tiny', PL.pencil);
  win9(W - 17, oy + 8, 12, 12, { fill: PL.edge, hi: PL.grid, lo: C9.void, edge: PL.pencil, shadow: false });
  [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [0, 4], [1, 3], [3, 1], [4, 0]].forEach(([i, j]) => putI(W - 13 + i, oy + 12 + j, C9.rose));
  PLAN_O[1] += oy;
  // the drawing: paper under it (the grid stops at its frame), a 1 px pencil frame round it
  rectI(ux(0) - 2, uy(0) - 2, pu(200) + 5, pu(200) + 5, PL.paper);
  for (let j = uy(0) - 2; j <= uy(200) + 2; j++) for (let i = ux(0) - 2; i <= ux(200) + 2; i++) if ((i - ux(0)) % 8 === 0 && (j - uy(0)) % 8 === 0) putI(i, j, PL.grid);
  // what the crack shows: the wedge from your door down the hallway, a lighter checker
  const fan = planFan(L).map(([a, b]) => [ux(a), uy(b)]);
  let fx0 = 1e9, fx1 = -1e9, fy0 = 1e9, fy1 = -1e9; for (const [a, b] of fan) { fx0 = Math.min(fx0, a); fx1 = Math.max(fx1, a); fy0 = Math.min(fy0, b); fy1 = Math.max(fy1, b); }
  for (let j = fy0; j <= fy1; j++) for (let i = fx0; i <= fx1; i++) {
    let c = false; for (let k = 0, m = fan.length - 1; k < fan.length; m = k++) { const [xk, yk] = fan[k], [xm, ym] = fan[m]; if ((yk > j) !== (ym > j) && i < (xm - xk) * (j - yk) / (ym - yk) + xk) c = !c; }
    if (c && ((i + j) & 1)) putI(i, j, PL.grid);
  }
  const P_ = PL.pencil;
  L.under();
  // walls: 2 px chalk, their openings left open
  for (const [a, b, c, d] of L.walls) {
    const x0 = ux(a), y0 = uy(b), x1 = ux(c), y1 = uy(d);
    if (y0 === y1) for (let i = Math.min(x0, x1); i <= Math.max(x0, x1) + 1; i++) { putI(i, y0, C9.moon); putI(i, y0 + 1, C9.moon); }
    else for (let j = Math.min(y0, y1); j <= Math.max(y0, y1) + 1; j++) { putI(x0, j, C9.moon); putI(x0 + 1, j, C9.moon); }
  }
  // windows: the outer wall gives way to a thin double line
  for (const [a, b, c, d] of L.windows) {
    const x0 = ux(a), y0 = uy(b), x1 = ux(c), y1 = uy(d);
    if (b === d && b < 100) for (let i = x0; i <= x1; i++) { putI(i, y0, C9.moon); putI(i, y0 + 1, PL.paper); putI(i, uy(5), P_); }       // top wall
    else if (b === d) for (let i = x0; i <= x1; i++) { putI(i, y0 + 1, C9.moon); putI(i, y0, PL.paper); putI(i, uy(195), P_); }       // bottom wall
    else for (let j = y0; j <= y1; j++) { putI(x0, j, C9.moon); putI(x0 + 1, j, PL.paper); putI(ux(5), j, P_); }                      // left wall
  }
  L.over();
  // the line of sight from your door, dashed in her pink, and its 1 2 3
  for (const [x, y] of L.stops) planLine(ux(L.latch[0]), uy(Math.round(L.latch[1])), ux(x), uy(y), C9.rose, 2);
  for (const [n, x, y] of L.digits) text(n, ux(x), uy(y) - 3, 'tiny', C9.rose, { align: 'c', outline: PL.paper });
  // room names (chalk), YOU in gold
  for (const [s2, x, y, gold] of L.labels) text(s2, ux(x), uy(y) - 6, 'tiny', gold ? C9.gold : C9.moon, { align: 'c', outline: PL.paper });
  PLAN_O[1] -= oy;
  // the note, the digits in her pink
  let ny = oy + PLAN_O[1] + pu(200) + 8;
  for (const l of note) {
    let x = 7;
    for (const part of l.split(/(\b[123]\b)/)) { if (!part) continue; x += text(part, x, ny, 'tiny', /^[123]$/.test(part) ? C9.rose : PL.pencil); }
    ny += 9;
  }
  // a curled corner, bottom right: the corner folds up over the sheet, showing the paper's pale back
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
    const x = W - 10 + i, y = oy + H - 10 + j, d = i + j;
    if (d > 9) putI(x, y, ((x + y) & 1) ? C9.void : -1);                 // cut away: the shadow shows through
    else if (d === 9) putI(x, y, PL.edge);                               // the fold
    else if (d >= 2) putI(x, y, i === 0 || j === 0 ? PL.edge : d >= 7 ? C9.moon : PL.pencil);   // the flap
  }
  // masking tape over the top corners: beige, half see-through, torn ends
  const tape = (x0, slant) => {
    for (let j = 0; j < 10; j++) for (let i = 0; i < 30; i++) {
      const x = x0 + i + Math.round((j - 5) * slant * 0.3);
      if ((i === 0 || i === 29) && (j & 1)) continue;                      // torn ends
      putI(x, j, j === 0 ? C9.moon : j === 9 ? C9.tan : C9.beige);
    }
  };
  tape(3, 1); tape(W - 33, -1);
  const ctx = PLAN_CANVAS.getContext('2d'), img = ctx.createImageData(CW, CH), D = img.data;
  for (let k = 0; k < CW * CH; k++) { const q = F.I[k]; if (q < 0) continue; const c = PLAN_RGB[q]; D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return PLAN_CANVAS;
}
// onto the 640 x 360 frame: everything behind dims to 42% (the energy break's dim: each colour back to the nearest
// of the desk's and her colours, a light ordered dither), a soft shadow round the sheet, then the sheet
const DIM_PAL = [...EB_RGB, ...PC98_RGB], DIM_LUT = new Int16Array(1 << 18).fill(-1);   // 6 bits a channel -> palette index
function dimNearest(r, g, b) {
  const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2); let q = DIM_LUT[key];
  if (q < 0) { let best = 1e9; DIM_PAL.forEach((c, i) => { const d = (c[0] - r) ** 2 * 0.3 + (c[1] - g) ** 2 * 0.59 + (c[2] - b) ** 2 * 0.11; if (d < best) { best = d; q = i; } }); DIM_LUT[key] = q; }
  return DIM_PAL[q];
}

// ---------------------------------------------------------------- live (V9, #74): the game's plan
// The game passes its apartment as data (ui/plan.ts): walls, windows, furniture as simple shapes in sheet units, door
// swings, the crack's stops and their digits, the room names and the note. Until the plan change (V12) it is the
// build's layout, drawn in the page's look.
function planLayout(G) {
  if (G.page) return PLAN_PAGE;
  const P_ = PL.pencil;
  return {
    walls: G.walls, windows: G.windows, note: G.note, latch: G.latch, stops: G.stops, digits: G.digits, labels: G.labels,
    under() {
      for (const f of G.furniture) {
        const [k, ...a] = f;
        if (k === 'r') planRect(a[0], a[1], a[2], a[3], P_, a[4] || 0);
        else if (k === 'e') planEllipse(a[0], a[1], a[2], a[3], P_);
        else if (k === 'l') planLine(ux(a[0]), uy(a[1]), ux(a[2]), uy(a[3]), P_);
        else if (k === 'p') for (let i = 0; i + 3 < a.length; i += 2) planLine(ux(a[i]), uy(a[i + 1]), ux(a[i + 2]), uy(a[i + 3]), P_);
        else if (k === 'v') for (let j = uy(a[1]); j <= uy(a[2]); j++) { putI(ux(a[0]), j, P_); putI(ux(a[0]) + 1, j, P_); }   // 2 px, on a wall (a TV, a monitor)
      }
      for (const [x0, y0, x1, y1, cx, cy, r, a0, a1] of G.swings) { planLine(ux(x0), uy(y0), ux(x1), uy(y1), P_); planArc(cx, cy, r, a0, a1, P_); }
    },
    over() {},
  };
}
let PLAN_LIVE = null, PLAN_LIVE_G = null, PLAN_OUT = null, PLAN_K = null;
// the dim behind the sheet: per pixel, the 42% (softer in the shadow round the sheet) and the ordered dither's offset,
// worked out once for where the sheet sits
function planDimTable(SW, SH) {
  const X = PLAN_AT.x, Y = PLAN_AT.y - 4, K = new Float32Array(640 * 360), TH = new Float32Array(640 * 360);
  for (let j = 0; j < 360; j++) for (let i = 0; i < 640; i++) {
    const ex = Math.max(X + 2 - i - 0.5, i + 0.5 - (X + SW + 2), 0), ey = Math.max(Y + 4 - j - 0.5, j + 0.5 - (Y + SH + 4), 0), d = Math.hypot(ex, ey);
    K[j * 640 + i] = 0.42 * (d < 8 ? 0.55 + 0.45 * (d / 8) : 1); TH[j * 640 + i] = (BAYER8[((j & 7) << 3) | (i & 7)] - 0.5) * 16;
  }
  return { K, TH, SW, SH };
}
// frame: the 640 x 360 picture behind (her panel and the right screen), or null to keep the last; G: the game's layout
function drawPlanLive(frame, G, t) {
  if (PLAN_LIVE_G !== G) { PLAN_LIVE_G = G; const c = planSheet(t, planLayout(G)); PLAN_LIVE = document.createElement('canvas'); PLAN_LIVE.width = c.width; PLAN_LIVE.height = c.height; PLAN_LIVE.getContext('2d').drawImage(c, 0, 0); }
  const SW = PLAN_LIVE.width, SH = PLAN_LIVE.height, X = PLAN_AT.x, Y = PLAN_AT.y - 4;
  if (!PLAN_OUT) { PLAN_OUT = document.createElement('canvas'); PLAN_OUT.width = 640; PLAN_OUT.height = 360; }
  if (!PLAN_K || PLAN_K.SW !== SW || PLAN_K.SH !== SH) PLAN_K = planDimTable(SW, SH);
  const ctx = PLAN_OUT.getContext('2d', { willReadFrequently: true });
  if (frame) {
    ctx.drawImage(frame, 0, 0);
    const img = ctx.getImageData(0, 0, 640, 360), D = img.data, { K, TH } = PLAN_K;
    for (let p = 0, o = 0; p < 640 * 360; p++, o += 4) {
      const k = K[p], th = TH[p];
      const c = dimNearest(Math.max(0, Math.min(255, (D[o] * k + th + 0.5) | 0)), Math.max(0, Math.min(255, (D[o + 1] * k + th + 0.5) | 0)), Math.max(0, Math.min(255, (D[o + 2] * k + th + 0.5) | 0)));
      D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2];
    }
    ctx.putImageData(img, 0, 0);
    ctx.drawImage(PLAN_LIVE, X, Y);
  }
  // the close box (the sheet's top right), and the sheet itself (a click on it does nothing; anywhere else closes)
  return { canvas: PLAN_OUT, hits: [{ x: X + PLAN_AT.w - 17, y: Y + 4 + 8, w: 12, h: 12, act: 'planClose', arg: '', tip: 'Close (Esc)' }, { x: X, y: Y, w: PLAN_AT.w, h: SH - 10 + 4, act: '', arg: '', tip: '' }] };
}

// ---------------------------------------------------------------- the lean's minimap
// A scrap of the same plan, darker, in the lean's lower right corner, on the dark wall beside the door: where he looks. The cone is what the slit really
// shows, stopped by the walls; the room he looks into is lit and named. It never marks her: with her on it there is no search.
const MINI = { s: 0.5, w: 108, h: 118, ox: 4, oy: 4, half: 0.075 };   // half: the cone is never thinner than this (radians), or it can't be read
const MINI_FLOOR = { living: [[2, 2, 60, 198]], kitchen: [[60, 2, 105, 72]], bedroom: [[105, 2, 154, 72]], bathroom: [[154, 46, 198, 114]] };
/** The angle from your door to what the flat shows at x (leanFlat px): along each room's far wall, sweeping over the wall ends between rooms. */
function planLook(x, rooms) {
  const o = PLAN_PAGE.latch, at = (r, k) => { const [x0, y0, x1, y1] = PLAN_FAR[r.id]; return Math.atan2(y0 + (y1 - y0) * k - o[1], x0 + (x1 - x0) * k - o[0]); };
  const last = rooms[rooms.length - 1], X = Math.max(0, Math.min(last.x + last.w - 1, x)), n = rooms.findIndex((r) => X < r.x + r.w), r = rooms[n], J = PLAN_JOIN;
  const inR = (q, v) => at(q, (v - q.x) / q.w);
  for (const [a, b] of [[rooms[n - 1], r], [r, rooms[n + 1]]]) if (a && b && Math.abs(X - b.x) < J) { const k = (X - b.x + J) / (2 * J), p = inR(a, b.x - J), q = inR(b, b.x + J); return p + (q - p) * k; }
  return inR(r, X);
}
function planMini(ctx, X0, Y0, o) {
  const { s, w, h, ox, oy } = MINI, mx = (u) => ox + Math.round(u * s), my = (u) => oy + Math.round(u * s);
  const id = (o.rooms.find((r) => o.x < r.x + r.w) || o.rooms[3]).id, onWall = o.rooms.some((r) => r.x > 0 && Math.abs(o.x - r.x) < PLAN_JOIN), start = Math.abs(o.x - o.flat.start) < PLAN_JOIN;
  const I = new Uint8Array(w * h).fill(PL.edge), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) I[y * w + x] = c; };
  if (!start) for (const [a, b, c, d] of MINI_FLOOR[id]) for (let y = my(b); y <= my(d); y++) for (let x = mx(a); x <= mx(c); x++) put(x, y, PL.paper);
  // the cone, under the walls and the furniture
  const mid = planLook(o.x, o.rooms), hs = (o.slit || 160) / 2, a0 = Math.min(planLook(o.x - hs, o.rooms), mid - MINI.half), a1 = Math.max(planLook(o.x + hs, o.rooms), mid + MINI.half);
  const L = PLAN_PAGE.latch, end = planRay(L, mid, PLAN_WALLS9), far = Math.hypot(end[0] - L[0], end[1] - L[1]), fan = [[ox + L[0] * s, oy + L[1] * s]];
  for (let k = 0; k <= 12; k++) { let p = planRay(L, a0 + (a1 - a0) * k / 12, PLAN_WALLS9); const q = far / Math.hypot(p[0] - L[0], p[1] - L[1]); if (onWall && q < 1) p = [L[0] + (p[0] - L[0]) * q, L[1] + (p[1] - L[1]) * q]; fan.push([ox + p[0] * s, oy + p[1] * s]); }   // on a wall's end nothing slips past it
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = false; for (let k = 0, m = fan.length - 1; k < fan.length; m = k++) { const [xk, yk] = fan[k], [xm, ym] = fan[m]; if ((yk > j + 0.5) !== (ym > j + 0.5) && i + 0.5 < (xm - xk) * (j + 0.5 - yk) / (ym - yk) + xk) c = !c; } if (c) put(i, j, C9.beige); }
  for (let k = 0; k < 196; k++) put(Math.floor(ox + (L[0] + (end[0] - L[0]) * k / 200) * s), Math.floor(oy + (L[1] + (end[1] - L[1]) * k / 200) * s), C9.beige);   // its middle, so the tip never breaks up
  const line = (x0, y0, x1, y1, c) => { for (let j = Math.min(y0, y1); j <= Math.max(y0, y1); j++) for (let i = Math.min(x0, x1); i <= Math.max(x0, x1); i++) put(i, j, c); };
  for (const [k, a, mini] of PLAN_FURN) { if (!mini) continue;
    if (k === 'v') line(mx(a[0]), my(a[1]), mx(a[0]), my(a[2]), PL.pencil); else if (k === 'l') line(mx(a[0]), my(a[1]), mx(a[2]), my(a[3]), PL.pencil);
    else { const x0 = mx(a[0]), y0 = my(a[1]), x1 = mx(a[0] + a[2]), y1 = my(a[1] + a[3]), r = a[4] ? 1 : 0; line(x0 + r, y0, x1 - r, y0, PL.pencil); line(x0 + r, y1, x1 - r, y1, PL.pencil); line(x0, y0 + r, x0, y1 - r, PL.pencil); line(x1, y0 + r, x1, y1 - r, PL.pencil); } }
  for (const [a, b, c, d] of PLAN_WALLS9) line(mx(a), my(b), mx(c), my(d), C9.moon);
  line(mx(94) - 1, my(158) - 1, mx(94) + 1, my(158) + 1, C9.gold);   // you
  for (let i = 0; i < w; i++) { put(i, 0, PL.paper); put(i, h - 1, PL.paper); } for (let j = 0; j < h; j++) { put(0, j, PL.paper); put(w - 1, j, PL.paper); }
  const g = glyphs(start ? 'HALLWAY' : PLAN_NAMES[id], 'tiny'), gx = Math.round((w - g.w) / 2), gy = h - 11; for (let k = 0; k < g.pts.length; k += 2) put(gx + g.pts[k], gy + g.pts[k + 1], C9.moon);
  // the arrow the way he pushes, either side of the name
  const ps = o.push || 0; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = -i; j <= i; j++) put(d < 0 ? 5 + i : w - 6 - i, gy + 3 + j, d * ps > 0.13 ? C9.gold : PL.pencil);
  const img = ctx.createImageData(w, h); for (let k = 0; k < w * h; k++) { const c = PLAN_RGB[I[k]]; img.data[k * 4] = c[0]; img.data[k * 4 + 1] = c[1]; img.data[k * 4 + 2] = c[2]; img.data[k * 4 + 3] = 255; }
  ctx.putImageData(img, X0, Y0);
  ctx.fillStyle = PC98[C9.beige]; ctx.fillRect(X0 + (w >> 1) - 11, Y0 - 3, 22, 6); ctx.fillStyle = PC98[C9.tan]; ctx.fillRect(X0 + (w >> 1) - 11, Y0 + 2, 22, 1);   // masking tape
  LEAN_LAST.mini = { x: X0, y: Y0, w, h, room: start ? 'hallway' : id, cone: [a0, a1], end };
}
