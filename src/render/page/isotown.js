// Ravenhold as an isometric diorama (#230): the approved mockup's mockC.js (design-archive-0.158:design/town-redesign/), its layout, kit,
// ground, cathedral, homes, saint, plan sheet and the static layer's build. The eight buildings are isobuild.js.
// ===========================================================================
// C · THE RELIQUARY: isometric diorama (2:1). Ravenhold is a solid block of stone set in the night (#232: no cut, no
// crypt in its faces). The Defiled Cathedral at the back corner, caged by the angel's ribs, its great door facing you at
// the head of the square. The eight buildings stand in two rows of four along the two back edges, shoulder to
// shoulder on the same 20 x 20 lot, all facing the square (services nearest the cathedral, plots further out).
// The square takes the whole front half for the people; the homes are stacked behind the rows and low along the rim.
// (v2, 2026-12-01: Paweł's layout: the rows on the back edges, a bigger square, the entrance at its head.)
// ===========================================================================
const IS = { ox: 167, oy: 40, N: 108, D: 12, S: 1.6, LW: 18 };   // LW: a lot's width along its row
const isoP = (i, j, z = 0) => [IS.ox + (i - j) * IS.S, IS.oy + (i + j) * IS.S / 2 - z * IS.S];
const isoInv = (x, y, z = 0) => { const a = (x - IS.ox) / IS.S, b = 2 * (y + z * IS.S - IS.oy) / IS.S; return [(a + b) / 2, (b - a) / 2]; };
let CDEP = null, CUR_DEP = 0;
let C_DOOR = null;   // the cathedral's great door: its centre, sill, half-width, springing line and apex (px)
// a polygon whose every pixel asks fn(x, y) for [value, material, emissive] (or null to skip); writes the depth
function polyM(pts, fn) {
  let minY = 1e9, maxY = -1e9; for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
    const sy = j + 0.5, xs = [];
    for (let k = 0; k < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[(k + 1) % pts.length]; if ((y0 <= sy && y1 > sy) || (y1 <= sy && y0 > sy)) xs.push(x0 + ((sy - y0) / (y1 - y0)) * (x1 - x0)); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.ceil(xs[k] - 0.5); i <= Math.floor(xs[k + 1] - 0.5); i++) {
      const r = fn(i, j); if (!r) continue; put(i, j, r[0], r[1], r[2] || 0);
      if (CDEP && i >= 0 && j >= 0 && i < W && j < H) CDEP[j * W + i] = CUR_DEP;
    }
  }
}
// faces of a box: +i (right, in shade), +j (left, lit by the moon), the top; f(a, z) gets the face's own coordinates
// (a: 0 at the face's left edge on screen, z: height) and returns [v, mat, emi]
function faceI(I, j0, j1, z0, z1, f) { polyM([isoP(I, j1, z0), isoP(I, j0, z0), isoP(I, j0, z1), isoP(I, j1, z1)], (x, y) => { const j = I - (x + 0.5 - IS.ox) / IS.S, z = (IS.oy + (I + j) * IS.S / 2 - y - 0.5) / IS.S; return f(j1 - j, z); }); }
function faceJ(J, i0, i1, z0, z1, f) { polyM([isoP(i0, J, z0), isoP(i1, J, z0), isoP(i1, J, z1), isoP(i0, J, z1)], (x, y) => { const i = (x + 0.5 - IS.ox) / IS.S + J, z = (IS.oy + (i + J) * IS.S / 2 - y - 0.5) / IS.S; return f(i - i0, z); }); }
function faceTop(i0, j0, i1, j1, z, f) { polyM([isoP(i0, j0, z), isoP(i1, j0, z), isoP(i1, j1, z), isoP(i0, j1, z)], (x, y) => { const [i, j] = isoInv(x, y, z); return f(i - i0, j - j0); }); }
const flat = (v, m) => () => [v, m];
const tex = (v, m, sd, k = 0.06) => (a, z) => [v + k * (hash(Math.floor(a / 3), Math.floor(z / 2), sd) - 0.5) + ((Math.floor(z) % 4 === 0) ? -0.04 : 0), m];
// a plain box with its two faces and a flat top
function isoBox(i0, j0, di, dj, h, o = {}) {
  const i1 = i0 + di, j1 = j0 + dj, m = o.m ?? M_STONE, v = o.v ?? 0.4, z0 = o.z0 ?? 0;
  faceI(i1, j0, j1, z0, z0 + h, o.fi || tex(v - 0.12, m, 11));
  faceJ(j1, i0, i1, z0, z0 + h, o.fj || tex(v + 0.04, m, 12));
  if (o.top !== false) faceTop(i0, j0, i1, j1, z0 + h, o.ft || ((a, b) => [v + 0.12 + 0.04 * hash(Math.floor(a / 2), Math.floor(b / 2), 13), o.tm ?? m]));
}
// roofs: a pyramid, or a gable with its ridge along i or j
function roofPyr(i0, j0, di, dj, z, rh, m, v, sd = 3) {
  const i1 = i0 + di, j1 = j0 + dj, ap = isoP(i0 + di / 2, j0 + dj / 2, z + rh), sh = shingles(sd, { ch: 2, tw: 3, shadow: 0.1 });
  polyM([isoP(i1, j0, z), isoP(i1, j1, z), ap], (x, y) => [v - 0.1 + sh(x, y) * 0.5, m]);
  polyM([isoP(i1, j1, z), isoP(i0, j1, z), ap], (x, y) => [v + 0.08 + sh(x, y) * 0.5, m]);
}
function roofGable(i0, j0, di, dj, z, rh, m, v, along = 'i', sd = 4) {
  const i1 = i0 + di, j1 = j0 + dj, sh = shingles(sd, { ch: 2, tw: 3, shadow: 0.1 });
  if (along === 'i') {
    const jc = j0 + dj / 2;
    polyM([isoP(i0, j0, z), isoP(i1, j0, z), isoP(i1, jc, z + rh), isoP(i0, jc, z + rh)], (x, y) => [v - 0.04 + sh(x, y) * 0.5, m]);
    polyM([isoP(i0, j1, z), isoP(i1, j1, z), isoP(i1, jc, z + rh), isoP(i0, jc, z + rh)], (x, y) => [v + 0.1 + sh(x, y) * 0.5, m]);
    polyM([isoP(i1, j0, z), isoP(i1, j1, z), isoP(i1, jc, z + rh)], (x, y) => [v - 0.14 + 0.03 * hash(x, y >> 1, 2), M_STONE]);
  } else {
    const ic = i0 + di / 2;
    polyM([isoP(i0, j0, z), isoP(i0, j1, z), isoP(ic, j1, z + rh), isoP(ic, j0, z + rh)], (x, y) => [v + 0.02 + sh(x, y) * 0.5, m]);
    polyM([isoP(i1, j0, z), isoP(i1, j1, z), isoP(ic, j1, z + rh), isoP(ic, j0, z + rh)], (x, y) => [v - 0.12 + sh(x, y) * 0.5, m]);
    polyM([isoP(i0, j1, z), isoP(i1, j1, z), isoP(ic, j1, z + rh)], (x, y) => [v - 0.02 + 0.03 * hash(x, y >> 1, 2), M_STONE]);
  }
}
// a window / door on a face: returns a shader that paints rects (in face coords) over a base shader
function withHoles(base, holes) {
  return (a, z) => {
    for (const hl of holes) { const [ha, hz, hw, hh, kind] = hl; if (a >= ha - 1 && a < ha + hw + 1 && z >= hz - 1 && z < hz + hh + 1) {
      if (a < ha || a >= ha + hw || z < hz || z >= hz + hh) return [0.06, M_DUSK];
      if (kind === 'dark') return [0.08, M_DUSK];
      if (kind === 'fire') { const f = 1 - (z - hz) / hh; return [0.62 + 0.36 * f + 0.06 * (hash(Math.floor(a * 2), Math.floor(z * 2), 9) - 0.5), M_LOOT, 1]; }
      const m = kind === 'violet' ? M_MAGIC : kind === 'crimson' ? M_DANGER : kind === 'cold' ? M_MAGIC : M_LOOT;
      return [(kind === 'cold' ? 0.62 : 0.8) - 0.15 * ((z - hz) / hh) + (Math.floor(a - ha) === Math.floor(hw / 2) && hw > 2 ? -0.25 : 0), m, 1];
    } }
    return base(a, z);
  };
}

// ---------------------------------------------------------------- layout (world units, 0..150 on i and j)
const C_SPOTS = [
  { id: 'merchant', name: 'Merchant', kind: 'service', lot: [8, 36], mark: 'scales' }, { id: 'appraiser', name: 'Appraiser', kind: 'service', lot: [8, 54], mark: 'eye' },
  { id: 'training', name: 'Training Grounds', kind: 'plot', lv: 1, lot: [8, 72], mark: 'swords' }, { id: 'library', name: 'Library', kind: 'plot', lv: 0, lot: [8, 90], mark: 'book' },
  { id: 'auction', name: 'Auction House', kind: 'service', lot: [36, 8], mark: 'gavel' }, { id: 'forge', name: 'Salvage Forge', kind: 'service', lot: [54, 8], mark: 'anvil' },
  { id: 'inn', name: 'Inn', kind: 'plot', lv: 2, lot: [72, 8], mark: 'tankard' }, { id: 'treasury', name: 'Treasury', kind: 'plot', lv: 0, lot: [90, 8], mark: 'coin' },
  { id: 'portal', name: 'Defiled Cathedral', kind: 'gate' },
];
const cZone = (i, j) => {
  if (i < 0 || j < 0 || i >= IS.N || j >= IS.N) return -1;
  if (i >= 40 && i < 98 && j >= 40 && j < 98) return 2;   // the square: the whole front half, for the people
  if (i >= 28 && j >= 28 && (i < 40 || j < 40)) return 1;   // the street along the front of both rows, the forecourt at the door
  for (const sp of C_SPOTS) if (sp.lot && i >= sp.lot[0] && i < sp.lot[0] + (sp.lot[0] === 8 ? 20 : IS.LW) && j >= sp.lot[1] && j < sp.lot[1] + (sp.lot[0] === 8 ? IS.LW : 20)) return 3;
  if ((i < 28 && j < 36) || (j < 28 && i < 36)) return 4;   // the cathedral's ground
  return 0;
};

function cSky() {
  rect(0, 0, W, H, (x, y) => 0.06 + 0.16 * (y / H) ** 1.4 + 0.07 * Math.max(0, fbm(x / 46, y / 12, 911) - 0.5), M_STONE, 1);
  if (ISO_ECL !== true) { const sx = 40 + 16 * (1 - (ISO_MOON ?? 0)) + 0.5, eaten = (x, y) => ISO_MOON != null && Math.hypot(x + 0.5 - sx, y + 0.5 - 26) <= 8.3; ellipse(40, 26, 8, 8, (x, y) => (eaten(x, y) ? 0.02 : Math.hypot(x - 37, y - 23) < 6 ? 0.94 : 0.8), M_STONE, 1); }   // week one: a bite more each night (E6, #547)   // the Eclipse's night (E5, #538): the eaten moon takes its place (isoframe.js draws it)
  for (let y = 0; y < 70; y++) for (let x = 0; x < 110; x++) { const d = Math.hypot(x - 40, y - 26); if (d < 44 && d > 9) { const i = y * W + x; B.V[i] += 0.05 * (1 - d / 44) ** 2; } }
}
// the block's two front faces: solid stone, the left in the moon's light, the right in shade, darker toward a straight
// bottom edge, the top edge and the near corner lit (#232: Paweł, a solid block, no cut and no crypt in it)
function cCut() {
  const L0 = IS.ox - IS.N * IS.S, R0 = IS.ox + IS.N * IS.S, edge = (x) => (x < IS.ox ? IS.oy + IS.N * IS.S / 2 + (x - L0) / 2 : IS.oy + IS.N * IS.S - (x - IS.ox) / 2);
  for (let x = Math.ceil(L0); x <= Math.floor(R0); x++) {
    const ye = edge(x), left = x < IS.ox;
    for (let k = 0; k < IS.D; k++) put(x, Math.round(ye + k), (left ? 0.36 : 0.2) - k * 0.008 + 0.015 * hash(x >> 1, Math.round(ye + k) >> 1, 7) + (k === IS.D - 1 ? -0.08 : 0), M_STONE, 0);
  }
  for (let k = 0; k < IS.D; k++) put(Math.round(IS.ox), Math.round(edge(IS.ox) + k), 0.46 - k * 0.008, M_STONE, 0);   // the near corner
  for (let x = Math.ceil(L0); x <= Math.floor(R0); x++) put(x, Math.round(edge(x)), 0.7, M_STONE, 0);
}
function cGround() {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [i, j] = isoInv(x + 0.5, y + 0.5), z = cZone(i, j); if (z < 0) continue;
    const fi = Math.floor(i), fj = Math.floor(j);
    if (z === 1) { const c = ((fi % 4 === 0) || (fj % 3 === 0)) ? 0.3 : 0.5 + 0.06 * hash(fi >> 2, fj >> 1, 5); put(x, y, fbm(i * 0.1, j * 0.1, 61) > 0.68 ? 0.2 : c, M_STONE, 0); }
    else if (z === 2) { const r = Math.hypot(i - 69, j - 69), jt = (fi % 6 === 0) || (fj % 6 === 0); const jt2 = (fi % 8 === 0) || (fj % 8 === 0), wet = fbm(i * 0.09, j * 0.09, 64) > 0.64; put(x, y, wet ? 0.3 + 0.04 * hash(fi, fj, 2) : r < 17 ? (Math.floor(r) % 3 === 0 ? 0.44 : 0.58) : jt2 ? 0.44 : 0.53 + 0.07 * hash(fi >> 2, fj >> 1, 6) + 0.04 * (fbm(i * 0.2, j * 0.2, 66) - 0.5), M_UMBER, 0); }
    else if (z === 3) put(x, y, (fi % 4 === 0 || fj % 4 === 0) ? 0.3 : 0.44, M_STONE, 0);
    else put(x, y, 0.16 + 0.03 * hash(fi >> 1, fj >> 1, 4), M_DUSK, 0);
  }
}
// the cathedral: a cross of two naves with a crossing tower and spire, crimson rose windows in both gable ends
function cCathedral() {
  CUR_DEP = 40;
  const wall = (v) => (a, z) => [v + 0.05 * (hash(Math.floor(a / 3), Math.floor(z / 3), 21) - 0.5) + (Math.floor(z) % 5 === 0 ? -0.05 : 0) + (Math.floor(a) % 7 === 0 ? 0.05 : 0), M_STONE];
  // the body behind the front: a tall nave block under a steep slate roof, lancets of crimson glass down its sides
  isoBox(3, 3, 22, 22, 30, { v: 0.44, top: false, fi: withHoles(wall(0.3), [[4, 12, 2, 12, 'crimson'], [10, 12, 2, 12, 'crimson'], [16, 12, 2, 12, 'crimson']]), fj: withHoles(wall(0.44), [[4, 12, 2, 12, 'crimson'], [10, 12, 2, 12, 'crimson'], [16, 12, 2, 12, 'crimson']]) });
  roofPyr(2, 2, 24, 24, 30, 16, M_STONE, 0.34, 41);
  // two towers behind the front's shoulders, slate spires up past the frame
  for (const [i0, j0] of [[4, 22], [22, 4]]) {
    CUR_DEP = i0 + j0 + 8;
    isoBox(i0, j0, 9, 9, 46, { v: 0.42, top: false, fi: withHoles(wall(0.34), [[3, 36, 3, 6, 'dark'], [3, 18, 3, 9, 'crimson']]), fj: withHoles(wall(0.5), [[3, 36, 3, 6, 'dark'], [3, 18, 3, 9, 'crimson']]) });
    const ap = isoP(i0 + 4.5, j0 + 4.5, 66), sh = shingles(77 + i0, { ch: 2, tw: 2 });
    polyM([isoP(i0 + 9, j0, 46), isoP(i0 + 9, j0 + 9, 46), ap], (x, y) => [0.2 + sh(x, y) * 0.5, M_STONE]);
    polyM([isoP(i0 + 9, j0 + 9, 46), isoP(i0, j0 + 9, 46), ap], (x, y) => [0.38 + sh(x, y) * 0.5, M_STONE]);
    for (const [i, j] of [[i0 + 9, j0], [i0 + 9, j0 + 9], [i0, j0 + 9]]) { const p = isoP(i, j, 46); rect(p[0] - 1, p[1] - 6, 2, 6, 0.5, M_STONE, 0); }
  }
  // the great front, square to you at the head of the square (a wall on the diagonal reads flat in iso)
  CUR_DEP = 64;
  const [xa, yb] = isoP(28, 36, 0), [xb] = isoP(36, 28, 0), x0 = Math.round(xa), x1 = Math.round(xb), top = Math.round(yb - 40 * IS.S), cx = (x0 + x1) / 2;
  const mas = masonry(x0, top - 20, x1 - x0, 80, 141, { hmin: 3, hmax: 4, lmin: 4, lmax: 7, joint: 0.16, hi: 0.08 });
  const mark = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H && CDEP) CDEP[y * W + x] = 64; };
  for (let y = top - 14; y < yb; y++) for (let x = x0 - 2; x <= x1 + 2; x++) {
    const gable = y < top && Math.abs(x + 0.5 - cx) > (y - top + 14) * ((x1 - x0) / 2 + 2) / 14; if (gable) continue;
    const edge = x < x0 + 2 ? 0.14 : x > x1 - 2 ? -0.12 : 0;
    put(x, y, 0.46 + mas(x, y) * 0.7 + edge + (y === top - 14 + Math.round(Math.abs(x + 0.5 - cx) * 14 / ((x1 - x0) / 2 + 2)) ? 0.2 : 0), M_STONE, 0); mark(x, y);
  }
  for (const bx of [x0 - 3, x1 + 1]) for (let y = top - 6; y < yb; y++) { put(bx, y, bx < cx ? 0.62 : 0.26, M_STONE, 0); put(bx + 1, y, bx < cx ? 0.5 : 0.22, M_STONE, 0); mark(bx, y); mark(bx + 1, y); }
  for (const bx of [x0 - 3, x1 + 1]) { poly([[bx - 1, top - 6], [bx + 1, top - 14], [bx + 3, top - 6]], 0.55, M_STONE, 0); }
  // the rose window
  const ry = top + 4;
  for (let y = ry - 8; y <= ry + 8; y++) for (let x = Math.floor(cx - 8); x <= Math.ceil(cx + 8); x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - ry), a = Math.atan2(y + 0.5 - ry, x + 0.5 - cx); if (d > 7.5) continue;
    if (d > 6.3) put(x, y, 0.66, M_STONE, 0); else if (d < 1.5) put(x, y, 0.95, M_LOOT, 1); else if (Math.abs(Math.sin(a * 4)) < 0.2) put(x, y, 0.16, M_STONE, 0); else put(x, y, 0.55 + 0.35 * (1 - d / 6.3), M_DANGER, 1);
  }
  tl(cx, ry, 30, 0.6, LOREC.crimson);
  // the great door: archivolts round a pointed arch, the leaves ajar on crimson dark
  const dw = 8, spring = yb - 20, apex = spring - 9;
  C_DOOR = { cx, yb, dw, spring, apex };   // for the doors opening (#210, #230: isoframe.js)
  for (let k = 2; k >= 0; k--) {
    const hw = dw + k * 2;
    for (let y = apex - k * 2; y < yb; y++) for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      if (y < spring) { const r = hw * 1.7, ox = x + 0.5 < cx ? cx + hw - r : cx - hw + r; if (Math.hypot(x + 0.5 - ox, y + 0.5 - spring) > r) continue; }
      if (Math.abs(x + 0.5 - cx) > hw) continue;
      put(x, y, k === 0 ? 0.03 : 0.3 + k * 0.1 + (x < cx ? 0.06 : -0.05), k === 0 ? M_DANGER : M_STONE, 0);
    }
  }
  for (const [la, lb, v] of [[cx - dw + 1, cx - 2, 0.32], [cx + 2, cx + dw - 1, 0.24]]) for (let y = spring - 6; y < yb; y++) for (let x = Math.round(la); x <= Math.round(lb); x++) {
    const r = dw * 1.7, ox = x + 0.5 < cx ? cx + dw - r : cx - dw + r; if (y < spring && Math.hypot(x + 0.5 - ox, y + 0.5 - spring) > r) continue;
    put(x, y, v + ((x - Math.round(la)) % 3 === 0 ? -0.06 : 0) + (y % 7 === 0 ? 0.14 : 0), M_UMBER, 0);
  }
  rect(Math.round(cx) - 1, spring - 6, 3, yb - spring + 6, (x, y) => 0.6 + 0.3 * hash(x, y, 2), M_DANGER, 1);
  tl(cx, yb - 8, 34, 0.85, LOREC.crimson);
  brokenHalo(cx, apex - 6, 3, 0.95, M_UMBER, 0, { w: 1, gap: 0.9 });
  // the steps down into the forecourt
  for (let k = 0; k < 3; k++) rect(Math.round(cx - dw - 3 - k * 2), yb + k * 2, Math.round(2 * dw + 7 + k * 4), 2, (x) => (k % 2 ? 0.46 : 0.6) - (x > cx ? 0.06 : 0), M_STONE, 0);
  // defiled: claw marks down the stone
  for (const [sx, sy] of [[x1 - 5, top + 12], [x0 + 2, top + 20]]) for (let k = 0; k < 6; k++) put(sx + (k >> 1), sy + k, 0.12, M_STONE, 0);
}
// the angel's ribs: three pairs rising from behind the block and arching over the cathedral. All of it is the back layer, drawn
// before the ground and everything that stands, so nothing is ever crossed by a rib (Paweł, 2026-12-05); big, to fill the sky
function cAngelRibs() {
  const ribs = [[92, -4, 9], [138, 8, 8], [184, 22, 7]], base = 120;   // [half-span, crown, thickness]
  for (const [rx, top, w] of ribs) {
    for (let k = 0; k <= 260; k++) {
      const q = k / 260 * Math.PI, x = IS.ox - Math.cos(q) * rx, y = base - Math.sin(q) * (base - top);
      for (let s = -w; s <= w; s++) { const nx = -Math.cos(q), ny = -Math.sin(q) * 0.7; put(Math.round(x + nx * s), Math.round(y + ny * s), (s < -w * 0.3 ? 0.58 : 0.4) + 0.03 * hash(k, s, 5), M_STONE, 0); }
    }
  }
  ellipse(IS.ox, 4, 3, 2, 0.95, M_DANGER, 1); tl(IS.ox, 6, 40, 0.6, LOREC.crimson);   // the heart-light at the crown
}
// the homes: stacks of mismatched iso rooms, 1 to 5 high, set back and jutting, crammed into every free cell
const C_HOMES = [];
function cPlanHomes() {
  C_HOMES.length = 0;
  const MATS = [[M_STONE, 0.24], [M_DUSK, 0.24], [M_UMBER, 0.32], [M_STONE, 0.19], [M_UMBER, 0.24], [M_MOSS, 0.22]];
  const free = (i0, j0, di, dj) => { for (let j = j0; j < j0 + dj; j++) for (let i = i0; i < i0 + di; i++) if (cZone(i + 0.5, j + 0.5) !== 0) return false; return true; };
  for (let j = 0; j < IS.N; j += 2) for (let i = 0; i < IS.N; i += 2) {
    if (!free(i, j, 2, 2)) continue;
    let di = 5 + Math.floor(hash(i, j, 1) * 6), dj = 5 + Math.floor(hash(i, j, 2) * 6);
    while (di > 3 && !free(i, j, di, 2)) di--; while (dj > 3 && !free(i, j, di, dj)) dj--;
    if (di < 3 || dj < 3 || !free(i, j, di, dj)) continue;
    // mark it taken (a fake zone) so neighbours don't overlap: a tiny occupancy set
    if (C_HOMES.some((h) => i < h.i + h.di && i + di > h.i && j < h.j + h.dj && j + dj > h.j)) continue;
    const edge = Math.min(i, j, IS.N - i - di, IS.N - j - dj), front = i + j > 160;
    const low = i >= 28 && j >= 28 || i >= 98 || j >= 98; const lv = low ? 1 : 2 + Math.floor(hash(i, j, 3) ** 0.7 * 4);
    C_HOMES.push({ i, j, di, dj, lv, sd: i * 151 + j, mats: Array.from({ length: lv }, (_, k) => MATS[Math.floor(hash(i + k, j, 4) * MATS.length)]) });
  }
}
function cHome(h) {
  CUR_DEP = h.i + h.j + (h.di + h.dj) / 2;
  let z = 0;
  for (let k = 0; k < h.lv; k++) {
    const [m, v] = h.mats[k], s = k && hash(h.i, h.j + k, 5) < 0.4 ? 1 : 0, ji = k && hash(h.i + k, h.j, 6) < 0.3 ? 1 : 0, rh = 5 + Math.floor(hash(h.i, h.j, 7 + k) * 3);
    const i0 = h.i + s, j0 = h.j + ji, di = Math.max(3, h.di - s - (k && hash(h.i, h.j, 9 + k) < 0.3 ? 1 : 0)), dj = Math.max(3, h.dj - ji);
    const holes = []; for (let a = 2; a < Math.max(di, dj) - 1; a += 4) if (hash(h.i + a, h.j + k, 8) < 0.6) holes.push([a, 3, 1, 3, hash(h.i + a, h.j + k, 9) < 0.12 ? 'warm' : 'dark']);
    isoBox(i0, j0, di, dj, rh, { m, v, z0: z, top: k === h.lv - 1 && hash(h.i, h.j, 10) < 0.4, fi: withHoles(tex(v - 0.13, m, h.sd + k), holes.filter((q) => q[0] < dj - 1)), fj: withHoles(tex(v + 0.03, m, h.sd + k + 1), holes.filter((q) => q[0] < di - 1)) });
    for (const hl of holes) if (hl[4] === 'warm') { const p = isoP(i0 + di, j0 + dj - hl[0], z + 4); tl(p[0], p[1], 8, 0.14, WARMC); }
    z += rh;
  }
  const top = h.mats[h.lv - 1];
  if (hash(h.i, h.j, 10) >= 0.4) { if (h.di >= h.dj) roofGable(h.i, h.j, h.di, h.dj, z, 4, M_STONE, 0.22, 'i', h.sd); else roofGable(h.i, h.j, h.di, h.dj, z, 4, M_STONE, 0.22, 'j', h.sd); }
  if (hash(h.i, h.j, 11) < 0.25) { const p = isoP(h.i + 2, h.j + 2, z + 3); rect(p[0], p[1] - 4, 2, 5, 0.26, M_DUSK, 0); CHIMS.push([p[0], p[1] - 5]); }
}

// ---------------------------------------------------------------- the eight buildings, each on its 20 x 20 lot
// ---- the town's fixed people (#236; Paweł: an MMO city diorama): traders at their stalls on the two streets and guards
// at their posts. They never leave their spot. A trader stands at [i, j] behind his counter, which faces the square
// ('i': toward +i, the left street; 'j': toward +j, the right street); his stall is part of the town (cStall), he is
// one of the crowd (isoframe.js). Kept clear of the doors (a lot's door is at its middle, lot + 9).
const ISO_POSTS = [
  { kind: 'trader', i: 35.6, j: 72, face: 'i', ware: 'potions' }, { kind: 'trader', i: 35.6, j: 91, face: 'i', ware: 'fish' },
  { kind: 'trader', i: 72, j: 35.6, face: 'j', ware: 'arms' }, { kind: 'trader', i: 91, j: 35.6, face: 'j', ware: 'cloth' },
  { kind: 'guard', i: 40.5, j: 31.5, f: 1 }, { kind: 'guard', i: 31.5, j: 40.5, f: -1 },       // the foot of the great door's steps
  { kind: 'guard', i: 36.5, j: 57, f: 1 }, { kind: 'guard', i: 57, j: 36.5, f: -1 },           // the streets, by the first buildings
  { kind: 'guard', i: 37, j: 104, f: 1 }, { kind: 'guard', i: 104, j: 37, f: -1 },             // where the streets leave the town
];
// a stall in its own frame: f out from the trader toward his counter, w across it (left to right on screen)
const stallW = (p, f, w) => (p.face === 'i' ? [p.i + f, p.j - w] : [p.i + w, p.j + f]);
/** Whether [i, j] is taken by a post (a stall with a margin round it, or a guard). */
function isoPostAt(i, j, m = 0) {   // m: a margin more (the walkers' paths keep it, so a corner is never cut)
  for (const p of ISO_POSTS) {
    if (p.kind === 'guard') { if (Math.hypot(i - p.i, j - p.j) < 1.4 + m) return p; continue; }
    const f = p.face === 'i' ? i - p.i : j - p.j, w = p.face === 'i' ? p.j - j : i - p.i;
    if (f > -1.6 - m && f < 3.6 + m && Math.abs(w) < 3.8 + m) return p;
  }
  return null;
}
const STALL = {   // the awning's two stripes, the counter's wares
  potions: { a: [M_MAGIC, 0.46], b: [M_UMBER, 0.8] }, fish: { a: [M_LOOT, 0.34], b: [M_UMBER, 0.8] },
  arms: { a: [M_DUSK, 0.42], b: [M_UMBER, 0.76] }, cloth: { a: [M_MOSS, 0.46], b: [M_UMBER, 0.8] },
};
function cStall(p) {
  const S = STALL[p.ware], d = p.i + p.j, P = (f, w, z) => isoP(...stallW(p, f, w), z);
  const pole = (f, w, z1, v) => { const [x, y] = P(f, w, 0), t = P(f, w, z1)[1]; rect(Math.round(x), Math.round(t), 1, Math.round(y - t) + 1, v, M_UMBER, 0); };
  // behind him: the back poles
  CUR_DEP = d - 1; pole(-0.8, -3, 9.8, 0.3); pole(-0.8, 3, 9.8, 0.26);
  // the counter: a cloth in the awning's colour hung over its front, a top lit by the lantern
  CUR_DEP = d + 3;
  const [ai, aj] = stallW(p, 0.9, -2.8), [bi, bj] = stallW(p, 2.5, 2.8);
  const cloth = (sd, k) => (a, z) => [S.a[1] * k + (z > 2.4 ? 0.12 : 0) - (Math.floor(a * 1.3) % 3 === 0 ? 0.06 : 0) + 0.03 * (hash(Math.floor(a), Math.floor(z), sd) - 0.5), S.a[0]];
  const front = p.face === 'i' ? { fi: cloth(41, 0.9), fj: plankF(0.42, 42) } : { fj: cloth(41, 1.05), fi: plankF(0.34, 42) };
  isoBox(Math.min(ai, bi), Math.min(aj, bj), Math.abs(bi - ai), Math.abs(bj - aj), 3, { m: M_UMBER, ...front, ft: (a, b) => [0.72 + 0.04 * hash(Math.floor(a), Math.floor(b), 43), M_UMBER] });
  // its wares, on top
  for (let k = 0; k < 9; k++) {
    const [x, y] = P(1.7, -2.3 + k * 0.58, 3).map(Math.round);
    if (p.ware === 'potions') { const m = [M_MAGIC, M_DANGER, M_MOSS][k % 3]; put(x, y - 1, 0.95, m, 1); put(x, y - 2, 0.75, m, 1); put(x, y - 3, 0.62, M_UMBER, 0); }
    else if (p.ware === 'fish') { if (k % 2) { put(x, y - 1, 0.9, M_STONE, 0); put(x + 1, y - 1, 0.78, M_STONE, 0); put(x - 1, y - 1, 0.6, M_STONE, 0); put(x - 1, y - 2, 0.6, M_STONE, 0); } else put(x, y - 1, 0.5, M_UMBER, 0); }
    else if (p.ware === 'arms') { if (k % 3 === 1) { for (let q = 1; q <= 5; q++) put(x, y - q, q === 5 ? 1 : 0.84, M_STONE, 0); put(x - 1, y - 2, 0.7, M_LOOT, 0); put(x + 1, y - 2, 0.7, M_LOOT, 0); } else if (k % 3 === 2) { rect(x - 1, y - 3, 3, 3, 0.48, M_STONE, 0); put(x, y - 2, 0.9, M_LOOT, 0); } }
    else { const m = [M_DUSK, M_MOSS, M_STONE, M_UMBER][k % 4]; put(x, y - 1, 0.7, m, 0); put(x + 1, y - 1, 0.56, m, 0); put(x, y - 2, 0.84, m, 0); put(x + 1, y - 2, 0.66, m, 0); }
  }
  // the front poles and the striped awning over it all, sloping down toward the square, a scalloped hem
  pole(2.7, -3, 8.4, 0.42); pole(2.7, 3, 8.4, 0.36);
  polyM([P(-1, -3.4, 9.8), P(-1, 3.4, 9.8), P(2.9, 3.4, 8.4), P(2.9, -3.4, 8.4)], (x, y) => {
    const [i, j] = isoInv(x + 0.5, y + 0.5, 9.1), w = p.face === 'i' ? p.j - j : i - p.i, st = Math.floor((w + 3.4) / 1.13) % 2 ? S.a : S.b;
    return [st[1] + 0.04 * (hash(x, y >> 1, 23) - 0.5), st[0]];
  });
  for (let k = 0; k < 7; k++) { const [x, y] = P(2.9, -3 + k, 8.4).map(Math.round); put(x, y + 1, (k % 2 ? S.a : S.b)[1] * 0.85, (k % 2 ? S.a : S.b)[0], 0); }
  // a lantern on the right front pole: the stall's own warm light
  const [lx, ly] = P(2.7, 3, 7).map(Math.round);
  rect(lx - 1, ly - 3, 3, 1, 0.3, M_STONE, 0); glowR(lx - 1, ly - 2, 3, 3, 0.95, M_LOOT); tl(lx, ly - 1, 24, 0.6, WARMC);
}

// ---- where people go (#231; town-iso.md §5): the crowd reads these and carries no positions of its own
/** Walkable ground (#236: the whole square and both streets, Paweł's green): the square (round the saint's plinth and
 *  the fire bowls) to its front edge, where the front rim's homes hide whoever passes behind them (the depth map); the
 *  forecourt at the great door; the street along each row (i or j 33 to 40, clear of the props) to the diorama's edge.
 *  Never lots, props, stalls, a guard's post, homes or the cut. */
function isoWalkable(i, j) {
  for (const [a, b] of [[43, 43], [95, 43], [43, 95], [95, 95]]) if (Math.abs(i - a) < 2 && Math.abs(j - b) < 2) return false;   // the fire bowls
  if (isoPostAt(i, j)) return false;
  if (ISO_ECL && Math.max(Math.abs(i - ECL_ALTAR[0]), Math.abs(j - ECL_ALTAR[1])) < 5.5) return false;   // the Reliquary's altar (E5)
  if (i >= 40 && i < 97 && j >= 40 && j < 97) return Math.hypot(i - 69, j - 69) > 10;   // the square, not the saint's plinth
  if (i >= 28 && i < 40 && j >= 28 && j < 40) return i + j > 71.5 || (i + j > 64 && Math.abs(i - j) > 10);   // the forecourt, below the steps (the steps are the gate's: isoOnSteps)
  if (i >= 33 && i < 40.5 && j >= 33 && j < 106) return true;   // the left row's street, to the edge (past the square it runs between the plot and the front rim's homes); a half unit into the square, so the corner round its end is walkable
  if (j >= 33 && j < 40.5 && i >= 33 && i < 106) return true;   // the right row's street
  return false;
}
/** The great door's three steps (the gate's players wait on them, the portal runner climbs them). */
const isoOnSteps = (i, j) => i >= 28 && j >= 28 && i + j > 64 && i + j <= 71.5 && Math.abs(i - j) <= 10;
/** Named spots: the gate (the players waiting in the forecourt either side of the steps' foot), the
 *  great door's steps (their foot, the door on the top step and its height: the way into the cathedral), the square
 *  (round the saint) and each building's door (its lot's edge + 5, in front of its middle). */
const ISO_PLACES = {
  gate: [[40, 35], [35, 40], [41.5, 37], [37, 41.5]],   // the forecourt, two each side of the way up the steps
  steps: { foot: [36.5, 36.5], door: [34, 34], z: 2 },
  square: [[80, 82], [58, 81], [82, 58], [60, 56], [77, 53]],
  doors: Object.fromEntries(C_SPOTS.filter((s) => s.lot).map((s) => [s.id, s.lot[0] === 8 ? [s.lot[0] + 25, s.lot[1] + 9] : [s.lot[0] + 9, s.lot[1] + 25]])),
};

// the saint on the square: an iron angel on a stepped round plinth, wings raised, the gilded broken halo
function cSaint() {
  const p = isoP(69, 69, 0);
  CUR_DEP = 138;
  for (const [r, h, v] of [[15, 2, 0.5], [11, 2, 0.46], [7, 7, 0.42]]) { const z0 = r === 15 ? 0 : r === 11 ? 2 : 4; for (let y = Math.floor(p[1] - z0 - h - r / 2); y <= p[1] - z0 + r / 2; y++) for (let x = p[0] - r; x <= p[0] + r; x++) { const u = (x + 0.5 - p[0]) / r; if (Math.abs(u) > 1) continue; const yb = p[1] - z0 + Math.sqrt(1 - u * u) * r / 2, yt = p[1] - z0 - h - Math.sqrt(1 - u * u) * r / 2; if (y + 0.5 > yb || y + 0.5 < yt) continue; const top = y + 0.5 < p[1] - z0 - h + Math.sqrt(1 - u * u) * r / 2; put(x, y, top ? v + 0.18 - u * 0.05 : v - u * 0.18, M_STONE, 0); } }
  const cx = p[0], by = p[1] - 11;
  for (const d of [-1, 1]) for (let k = 0; k < 12; k++) { const bx = cx + d * (2 + k), top = Math.round(by - 24 - Math.min(k, 7) * 1.2 + Math.max(0, k - 7) * 2), bot = Math.round(by - 11 - k * 1.1 + Math.max(0, k - 8) * 3); for (let y = top; y < bot; y++) put(bx, y, d < 0 ? 0.84 - k * 0.025 - (y % 3 === 0 ? 0.12 : 0) : 0.5 - k * 0.02 - (y % 3 === 0 ? 0.08 : 0), M_STONE, 0); }
  for (let y = by - 16; y <= by; y++) { const hw = 2 + (y - by + 16) * 0.2; for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) put(x, y, 0.28 + 0.56 * clamp(0.6 - 0.8 * (x + 0.5 - cx) / hw), M_STONE, 0); }
  put(cx - 1, by - 13, 0.95, M_STONE, 0); put(cx, by - 13, 0.8, M_STONE, 0);
  ellipse(cx - 0.5, by - 19, 2.5, 3, (x) => (x < cx ? 0.8 : 0.4), M_STONE, 0);
  brokenHalo(cx - 0.5, by - 20, 5, 1, M_LOOT, 0, { w: 1, gap: 0.9, bigSpark: true });
  loreCandles(cx - 10, p[1] + 2, 4, 2); loreCandles(cx + 4, p[1] + 2, 4, 2);
  tl(cx, p[1] - 4, 30, 0.7, WARMC); tl(cx, by - 21, 12, 0.4, LOREC.crimson);
  for (const [i, j] of [[43, 43], [95, 43], [43, 95], [95, 95]]) { const q = isoP(i, j, 0); rect(q[0], q[1] - 6, 1, 6, 0.3, M_STONE, 0); glowR(q[0] - 1, q[1] - 8, 3, 2, 1); tl(q[0], q[1] - 7, 24, 0.75, FIREC); }
}

// an unbuilt plot: a parchment plan pinned flat on its lot, the building's outline inked on it (self-lit, no light of its own)
function cPlanSheet(sp) {
  const [i0, j0] = sp.lot; CUR_DEP = i0 + j0;
  faceTop(i0 + 1, j0 + 1, i0 + 19, j0 + 19, 0.3, (a, b) => {
    const e = Math.min(a, b, 18 - a, 18 - b), inner = a > 4 && a < 14 && b > 4 && b < 14, edgeIn = inner && (a < 5 || a > 13 || b < 5 || b > 13);
    let v = 0.68 + 0.06 * (fbm(a * 0.5, b * 0.5, 7) - 0.5);
    if (e < 0.8) v = 0.44; else if (e < 1.6) v -= 0.08;
    if (edgeIn || (inner && Math.abs(a - b) < 0.5) || (inner && Math.abs(a + b - 18) < 0.5)) v = 0.42;
    if (Math.abs(a - 9) < 0.5 && b > 13 && b < 17) v = 0.46;
    return [v, M_UMBER, 1];
  });
  for (const [a, b] of [[2, 2], [17, 2], [2, 17], [17, 17]]) { const p = isoP(i0 + a, j0 + b, 0.3); put(p[0], p[1], 0.8, M_DANGER, 1); }
  const c = isoP(i0 + 10, j0 + 10, 0); sp.top = [c[0], c[1] - 2];
}
function buildC(L) {
  C_SPARK.length = 0;
  CDEP = new Float32Array(W * H).fill(-1); L.noShadow = true; L.amb = [0.76, 0.78, 0.98];
  cSky(); cAngelRibs(); cCut(); cGround();
  // everything that stands, back to front
  cPlanHomes();
  const items = [];
  for (const h of C_HOMES) items.push({ d: h.i + h.j + (h.di + h.dj) / 2, f: () => cHome(h) });
  items.push({ d: 30, f: () => tagged(L, 9, cCathedral) });
  for (const sp of C_SPOTS) if (sp.lot) items.push({ d: sp.lot[0] + sp.lot[1] + 20, f: () => { const fn = () => { sp.top = C_DRAW[sp.id](sp.lot); }; tagged(L, C_SPOTS.indexOf(sp) + 1, sp.kind === 'plot' && !sp.lv && !C_ALL_BUILT ? () => cPlanSheet(sp) : fn); } });
  for (const p of ISO_POSTS) if (p.kind === 'trader') items.push({ d: p.i + p.j + 3, f: () => cStall(p) });   // the traders' stalls (#236)
  items.push({ d: 140, f: () => { const V0 = L.V.slice(); cSaint(); for (let k = 0; k < V0.length; k++) if (L.V[k] !== V0[k] && CDEP[k] < 140) CDEP[k] = 140; if (ISO_ECL === true) eclDrape(L, V0); } });
  if (ISO_ECL) items.push(...eclTownItems(L));   // the Eclipse's dressing (E5, #538)
  items.sort((a, b) => a.d - b.d);
  for (const it of items) it.f();
  L.DEP = CDEP; CDEP = null;
  return C_SPOTS;
}
