// ===========================================================================
// C · THE RELIQUARY: isometric diorama (2:1). Ravenhold is a block of ground cut out of the night: the crypt shows in
// the cut under it. The Defiled Cathedral at the back corner, caged by the angel's ribs, its great door facing you at
// the head of the square. The eight buildings stand in two rows of four along the two back edges, shoulder to
// shoulder on the same 20 x 20 lot, all facing the square (services nearest the cathedral, plots further out).
// The square takes the whole front half for the people; the homes are stacked behind the rows and low along the rim.
// (v2, 2026-12-01: Paweł's layout: the rows on the back edges, a bigger square, the entrance at its head.)
// ===========================================================================
const IS = { ox: 167, oy: 40, N: 108, D: 12, S: 1.6, LW: 18 };   // LW: a lot's width along its row
const isoP = (i, j, z = 0) => [IS.ox + (i - j) * IS.S, IS.oy + (i + j) * IS.S / 2 - z * IS.S];
const isoInv = (x, y, z = 0) => { const a = (x - IS.ox) / IS.S, b = 2 * (y + z * IS.S - IS.oy) / IS.S; return [(a + b) / 2, (b - a) / 2]; };
let CDEP = null, CUR_DEP = 0;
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
const C_ST = [[34, 40], [76, 82]];   // the ring round the square (only round it)   // the street bands, on both axes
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
  ellipse(40, 26, 8, 8, (x, y) => (Math.hypot(x - 37, y - 23) < 6 ? 0.94 : 0.8), M_STONE, 1);
  for (let y = 0; y < 70; y++) for (let x = 0; x < 110; x++) { const d = Math.hypot(x - 40, y - 26); if (d < 44 && d > 9) { const i = y * W + x; B.V[i] += 0.05 * (1 - d / 44) ** 2; } }
}
// the cut under the block: earth and old stone, the crypt's vaults glowing crimson in it
function cCut() {
  const L0 = IS.ox - IS.N * IS.S, R0 = IS.ox + IS.N * IS.S, edge = (x) => (x < IS.ox ? IS.oy + IS.N * IS.S / 2 + (x - L0) / 2 : IS.oy + IS.N * IS.S - (x - IS.ox) / 2);
  for (let x = Math.ceil(L0); x <= Math.floor(R0); x++) {
    const ye = edge(x), left = x < IS.ox;
    for (let k = 0; k < IS.D + 4 * hash(x >> 2, 1, 5); k++) {
      const y = Math.round(ye + k), layer = Math.floor((k + 3 * Math.sin(x / 9)) / 6);
      put(x, y, (left ? 0.3 : 0.18) - k * 0.006 + [0.02, -0.04, 0.03, -0.02, 0][layer % 5] + 0.04 * hash(x >> 1, y >> 1, 7), layer % 2 ? M_UMBER : M_STONE, 0);
    }
  }
  // the crypt below, seen in the cut as a vaulted passage running under the town: dark bays between stone piers,
  // a faint crimson glow low in some, a candle or a skull (the town sits on its dungeon)
  for (let x = Math.ceil(L0) + 3; x <= Math.floor(R0) - 3; x++) {
    const ye = edge(x), b = ((Math.floor(x - L0) % 15) + 15) % 15, left = x < IS.ox, bay = Math.floor((x - L0) / 15);
    if (Math.abs(x - IS.ox) < 4) continue;
    const top = b < 2 ? 99 : 4 + 2.4 * (1 - Math.sin(Math.PI * (b - 2) / 12.5)), floor = 10;
    for (let k = Math.ceil(top); k <= floor; k++) { const y = Math.round(ye + k), glow = hash(bay, 3, 7) < 0.45 ? clamp((k - 6) / 4) : 0; put(x, y, glow ? 0.3 + 0.35 * glow : 0.03, glow ? M_DANGER : M_DUSK, glow ? 1 : 0); }
    if (b >= 2) put(x, Math.round(ye + top - 1), (left ? 0.5 : 0.36), M_STONE, 0);
    if (b === 8 && hash(bay, 5, 7) < 0.5) { put(x, Math.round(ye + floor - 1), 1, M_LOOT, 1); put(x, Math.round(ye + floor - 2), 0.85, M_LOOT, 1); }
    if (b === 5 && hash(bay, 6, 7) < 0.4) { put(x, Math.round(ye + floor), 0.8, M_UMBER, 0); put(x + 1, Math.round(ye + floor), 0.7, M_UMBER, 0); }
    if (b === 7 && hash(bay, 3, 7) < 0.45) tl(x, ye + 9, 12, 0.3, LOREC.crimson);
  }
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
// the angel's ribs: three pairs rising from behind the block and arching over the cathedral
function cAngelRibs(front) {
  const ribs = [[66, 2, 6], [96, 10, 5], [126, 24, 4]];
  for (const [rx, top, w] of ribs) {
    for (let k = 0; k <= 200; k++) {
      const q = k / 200 * Math.PI, x = IS.ox - Math.cos(q) * rx, y = 84 - Math.sin(q) * (84 - top);
      if (front ? (q > 0.6 && q < 2.54) : (q <= 0.6 || q >= 2.54)) continue;
      for (let s = -w; s <= w; s++) { const nx = -Math.cos(q), ny = -Math.sin(q) * 0.7; put(Math.round(x + nx * s), Math.round(y + ny * s), (s < -w * 0.3 ? 0.4 : 0.26) + 0.03 * hash(k, s, 5), M_STONE, 0); }
    }
  }
  if (front) { ellipse(IS.ox, 4, 3, 2, 0.95, M_DANGER, 1); tl(IS.ox, 6, 40, 0.6, LOREC.crimson); }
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
function cAppraiser([i0, j0]) {   // a round violet tower, a great iron eye on its face, a fish-scale cone
  const ci = i0 + 10, cj = j0 + 10, p0 = isoP(ci, cj, 0), r = 8, rx = r * Math.SQRT2 * IS.S, ry = rx / 2, h = Math.round(28 * IS.S), sc = scales(91);
  for (let y = Math.floor(p0[1] - h - ry); y <= Math.ceil(p0[1] + ry); y++) for (let x = Math.floor(p0[0] - rx); x <= Math.ceil(p0[0] + rx); x++) {
    const u = (x + 0.5 - p0[0]) / rx; if (Math.abs(u) > 1) continue;
    const yb = p0[1] + Math.sqrt(1 - u * u) * ry, yt = p0[1] - h - Math.sqrt(1 - u * u) * ry;
    if (y + 0.5 > yb || y + 0.5 < p0[1] - h + Math.sqrt(1 - u * u) * ry * 0) continue;
    if (y + 0.5 < p0[1] - h) continue;
    put(x, y, 0.4 - u * 0.18 + 0.05 * hash(x, Math.floor(y / 3), 9) + ((Math.floor(y) % 5) === 0 ? -0.05 : 0), M_DUSK, 0); if (CDEP) CDEP[y * W + x] = i0 + j0 + 20;
  }
  // the cone
  const ap = [p0[0], p0[1] - h - 22];
  for (let y = ap[1]; y <= p0[1] - h + ry; y++) for (let x = Math.floor(p0[0] - rx - 1); x <= Math.ceil(p0[0] + rx + 1); x++) {
    const t = (y - ap[1]) / (22 + ry), w = (rx + 1) * Math.min(1, (y - ap[1]) / 22); if (Math.abs(x + 0.5 - p0[0]) > w) continue;
    const ylim = p0[1] - h + Math.sqrt(Math.max(0, 1 - ((x + 0.5 - p0[0]) / (rx + 1)) ** 2)) * ry; if (y > ylim) continue;
    put(x, y, 0.36 - (x - p0[0]) / rx * 0.18 + sc(x, y) * 0.6, M_DUSK, 0);
  }
  put(ap[0], ap[1] - 1, 1, M_MAGIC, 1);
  // the eye, on the tower's face toward the viewer
  const ex = p0[0], ey = p0[1] - Math.round(20 * IS.S);
  for (let y = ey - 6; y <= ey + 6; y++) for (let x = ex - 9; x <= ex + 9; x++) { const e = Math.hypot((x + 0.5 - ex) / 9, (y + 0.5 - ey) / 5.5); if (e > 1) continue; put(x, y, e > 0.72 ? (y < ey ? 0.72 : 0.36) : 0.1, M_STONE, 0); }
  ellipse(ex, ey, 3.5, 3.5, (x, y) => 0.45 + 0.5 * (1 - Math.hypot(x + 0.5 - ex, y + 0.5 - ey) / 3.5), M_MAGIC, 1); rect(ex, ey - 3, 1, 6, 0.02, M_DUSK, 1); put(ex - 1, ey - 2, 1, M_STONE, 1);
  for (let k = -2; k <= 2; k++) line(ex + k * 4, ey - 5, ex + k * 5, ey - 8 - (2 - Math.abs(k)), 0.62, M_STONE, 0);
  tl(ex, ey, 30, 0.6, VIOLETC);
  const d = isoP(ci + 6, cj + 6, 0); rect(d[0] - 2, d[1] - 9, 5, 8, 0.05, M_DUSK, 0); glowR(d[0] - 1, d[1] - 8, 3, 7, 0.6, M_MAGIC); tl(d[0], d[1] - 4, 16, 0.4, VIOLETC);
  return [p0[0], p0[1] - h - 24];
}
function cMerchant([i0, j0]) {   // a fallen great helm: its riveted dome, the T of the visor lit as the shop window; a striped stall
  const ci = i0 + 9, cj = j0 + 9, p = isoP(ci, cj, 0), rx = 15, ryb = 7, hh = 22;
  for (let y = Math.floor(p[1] - hh - 8); y <= p[1] + ryb; y++) for (let x = p[0] - rx; x <= p[0] + rx; x++) {
    const u = (x + 0.5 - p[0]) / rx; if (Math.abs(u) > 1) continue;
    const yb = p[1] + Math.sqrt(1 - u * u) * ryb, yt = p[1] - hh * Math.sqrt(1 - u * u) - 6 * Math.sqrt(1 - u * u); if (y + 0.5 > yb || y + 0.5 < yt) continue;
    const nz = (p[1] - y) / (hh + 6);
    put(x, y, 0.4 - u * 0.24 + nz * 0.08 + (Math.abs(x + 0.5 - p[0]) < 1.2 ? 0.14 : 0) + 0.04 * hash(x >> 1, y >> 1, 4), M_STONE, 0); if (CDEP) CDEP[y * W + x] = i0 + j0 + 20;
  }
  for (let a = 0; a < 18; a++) { const u = -0.9 + a * 0.1; put(Math.round(p[0] + u * rx), Math.round(p[1] - 6 + Math.sqrt(1 - u * u) * 4), 0.82, M_STONE, 0); }
  rect(p[0] - 9, p[1] - 20, 18, 3, 0.05, M_DUSK, 0); rect(p[0] - 2, p[1] - 20, 4, 15, 0.05, M_DUSK, 0);
  glowR(p[0] - 8, p[1] - 19, 16, 1, 0.9); glowR(p[0] - 1, p[1] - 19, 2, 13, 0.7); tl(p[0], p[1] - 14, 26, 0.55, WARMC);
  rustPatch(p[0] + 4, p[1] - 12, 6, 6, 411, 0.6);
  // the stall at its foot
  CUR_DEP = i0 + j0 + 36;
  isoBox(i0 + 14, j0 + 13, 5, 6, 6, { m: M_UMBER, v: 0.4, top: false });
  faceTop(i0 + 13, j0 + 12, i0 + 20, j0 + 20, 9, (a, b) => [Math.floor(a / 1.5) % 2 ? 0.58 : 0.8, Math.floor(a / 1.5) % 2 ? M_DANGER : M_UMBER]);
  for (let k = 0; k < 4; k++) { const q = isoP(i0 + 19, j0 + 13 + k * 1.6, 3); put(q[0], q[1], 0.9, [M_MOSS, M_LOOT, M_DANGER, M_MAGIC][k], 1); }
  return [p[0], p[1] - hh - 8];
}
function cAuction([i0, j0]) {   // a pale hall with columns, a fallen wing of iron feathers over its roof, a gold coin cupola
  CUR_DEP = i0 + j0 + 20;
  const cols = (a, z) => [((Math.floor(a) % 4) < 1 ? 0.86 : (Math.floor(a) % 4) < 2 ? 0.66 : 0.12) - (z > 16 ? 0 : 0), (Math.floor(a) % 4) < 2 ? M_UMBER : M_DUSK, 0];
  isoBox(i0 + 2, j0 + 2, 16, 16, 18, { m: M_UMBER, v: 0.62, top: false, fi: (a, z) => (z > 15 ? [0.6, M_UMBER] : cols(a, z)), fj: (a, z) => (z > 15 ? [0.8, M_UMBER] : cols(a + 2, z)) });
  roofPyr(i0 + 1, j0 + 1, 18, 18, 18, 10, M_UMBER, 0.6, 61);
  // the lots glowing in rarity colours inside
  for (const [k, m] of [[5, M_MAGIC], [11, M_LOOT]]) { const q = isoP(i0 + 18, j0 + 18 - k, 6); put(q[0], q[1], 1, m, 1); put(q[0], q[1] - 1, 0.8, m, 1); tl(q[0], q[1], 14, 0.45, m === M_MAGIC ? VIOLETC : WARMC); }
  // the wing: feathers laid down the roof's slopes from the apex
  const ap = isoP(i0 + 10, j0 + 10, 28);
  for (let f = 0; f < 11; f++) { const q = 0.35 + f * 0.24, len = 14 + (f % 3) * 3; for (let s = 2; s < len; s++) for (let w = 0; w < 2; w++) { const x = Math.round(ap[0] + Math.cos(q) * s * 1.4 - 6 + w), y = Math.round(ap[1] + Math.sin(q) * s * 0.7 + s * 0.35); put(x, y, (w ? 0.42 : 0.66) - s * 0.01, M_STONE, 0); } }
  ellipse(ap[0], ap[1] - 2, 3, 3, (x, y) => (Math.hypot(x - ap[0] + 1, y - ap[1] + 3) < 1.5 ? 1 : 0.8), M_LOOT, 1); tl(ap[0], ap[1], 20, 0.5, WARMC);
  return [ap[0], ap[1] - 6];
}
function cForge([i0, j0]) {   // the Salvage Forge: rubble walls, a breached breastplate on its face with the furnace in the breach, a bone chimney
  CUR_DEP = i0 + j0 + 20;
  const rub = (v) => (a, z) => [v + 0.08 * (hash(Math.floor(a / 2), Math.floor(z / 2), 31) - 0.5) + (Math.floor(z) % 3 === 0 ? -0.06 : 0), M_STONE];
  isoBox(i0 + 2, j0 + 2, 16, 16, 16, { v: 0.28, top: false, fi: rub(0.18), fj: rub(0.3) });
  roofGable(i0 + 1, j0 + 1, 18, 18, 16, 7, M_STONE, 0.18, 'j', 71);
  // the breastplate on the left face, the breach glowing
  const p = isoP(i0 + 10, j0 + 18, 9);
  for (let y = p[1] - 9; y <= p[1] + 8; y++) for (let x = p[0] - 8; x <= p[0] + 8; x++) { const u = (x - p[0]) / 8, w2 = 1 - Math.max(0, (y - p[1]) / 9) * 0.5; if (Math.abs(u) > w2) continue; put(x, y + Math.round((x - p[0]) * 0.5), 0.52 - u * 0.2 + (x === p[0] ? 0.15 : 0), M_STONE, 0); }
  for (let y = p[1] - 5; y <= p[1] + 5; y++) for (let x = p[0] - 4; x <= p[0] + 4; x++) { const d = Math.hypot((x - p[0]) / 4, (y - p[1]) / 5) + 0.4 * (hash(x, y, 33) - 0.5); if (d > 1) continue; put(x, y + Math.round((x - p[0]) * 0.5), d > 0.8 ? 0.06 : 0.62 + 0.36 * (1 - d), d > 0.8 ? M_DUSK : M_LOOT, d > 0.8 ? 0 : 1); }
  tl(p[0], p[1], 40, 0.95, FIREC);
  // the chimney: bone-iron vertebrae, tall
  CUR_DEP = i0 + j0 + 12;
  isoBox(i0 + 3, j0 + 3, 4, 4, 46, { v: 0.4, fi: (a, z) => [0.26 + (Math.floor(z) % 5 === 0 ? -0.1 : 0), M_STONE], fj: (a, z) => [0.44 + (Math.floor(z) % 5 === 0 ? -0.12 : 0), M_STONE] });
  const c = isoP(i0 + 5, j0 + 5, 46); CHIMS.push([c[0], c[1] - 1]);
  // the heap of broken blades by the door
  const hp = isoP(i0 + 18, j0 + 6, 0); for (let k = 0; k < 10; k++) line(hp[0] + k - 4, hp[1] - (k % 3), hp[0] + k - 2, hp[1] - 4 - (k % 2), 0.7, M_STONE, 0);
  return [c[0], c[1] - 4];
}
function cLibrary([i0, j0]) {   // a tall nave, the angel's spine along its ridge, cold lancets
  CUR_DEP = i0 + j0 + 20;
  const wall = (v, holes) => withHoles((a, z) => [v + 0.05 * (hash(Math.floor(a / 3), Math.floor(z / 3), 41) - 0.5) + (Math.floor(z) % 5 === 0 ? -0.04 : 0), M_STONE], holes);
  isoBox(i0 + 2, j0 + 4, 16, 12, 20, { v: 0.36, top: false, fi: wall(0.24, [[4, 4, 3, 11, 'cold']]), fj: wall(0.4, [[3, 4, 2, 11, 'cold'], [7, 4, 2, 11, 'cold'], [11, 4, 2, 11, 'cold']]) });
  roofGable(i0 + 2, j0 + 4, 16, 12, 20, 9, M_STONE, 0.3, 'i', 81);
  for (let k = 0; k < 5; k++) { const q = isoP(i0 + 3 + k * 3.4, j0 + 10, 29); ellipse(q[0], q[1], 2, 1.5, 0.72, M_STONE, 0); put(q[0], q[1] - 3, 0.82, M_STONE, 0); put(q[0], q[1] - 2, 0.7, M_STONE, 0); }
  const d = isoP(i0 + 18, j0 + 10, 0); rect(d[0] - 2, d[1] - 9, 4, 8, 0.05, M_DUSK, 0); glowR(d[0] - 1, d[1] - 8, 2, 7, 0.7);
  return [isoP(i0 + 10, j0 + 10, 30)[0], isoP(i0 + 10, j0 + 10, 30)[1] - 6];
}
function cTraining([i0, j0]) {   // a sand yard fenced with the angel's iron feathers: dummies, a target, two sparring, the banner
  CUR_DEP = i0 + j0 + 20;
  faceTop(i0 + 1, j0 + 1, i0 + 19, j0 + 19, 0.5, (a, b) => [0.42 + 0.08 * (fbm(a * 0.4, b * 0.4, 5) - 0.5), M_UMBER]);
  for (let k = 0; k <= 18; k += 2) for (const [i, j] of [[i0 + 1 + k, j0 + 1], [i0 + 1, j0 + 1 + k]]) { const p = isoP(i, j, 0); rect(p[0], p[1] - 9, 1, 9, 0.5, M_STONE, 0); put(p[0], p[1] - 10, 0.75, M_STONE, 0); }
  for (const [di, dj] of [[5, 6], [5, 12]]) { const p = isoP(i0 + di, j0 + dj, 0); rect(p[0], p[1] - 8, 1, 8, 0.4, M_UMBER, 0); rect(p[0] - 2, p[1] - 6, 5, 1, 0.62, M_UMBER, 0); rect(p[0] - 1, p[1] - 5, 3, 3, 0.7, M_UMBER, 0); put(p[0], p[1] - 9, 0.75, M_UMBER, 0); }
  { const p = isoP(i0 + 14, j0 + 5, 0); ellipse(p[0], p[1] - 7, 3, 3, (x, y) => (Math.hypot(x - p[0], y - p[1] + 7) < 1.2 ? 0.9 : Math.hypot(x - p[0], y - p[1] + 7) < 2.2 ? 0.55 : 0.8), M_DANGER, 0); rect(p[0], p[1] - 4, 1, 4, 0.4, M_UMBER, 0); }
  for (let k = 0; k <= 18; k += 2) for (const [i, j] of [[i0 + 19, j0 + 1 + k], [i0 + 1 + k, j0 + 19]]) { const p = isoP(i, j, 0); rect(p[0], p[1] - 9, 1, 9, k % 4 ? 0.36 : 0.56, M_STONE, 0); put(p[0], p[1] - 10, 0.75, M_STONE, 0); }
  const b = isoP(i0 + 19, j0 + 19, 0); rect(b[0], b[1] - 22, 1, 22, 0.5, M_UMBER, 0);
  for (let y = 0; y < 10; y++) for (let x = 1; x < 8; x++) { if (y > 7 && Math.abs(x - 4) < y - 7) continue; put(b[0] + x, b[1] - 22 + y, 0.56 - x * 0.02, M_DANGER, 0); }
  line(b[0] + 2, b[1] - 20, b[0] + 6, b[1] - 15, 0.9, M_STONE, 0); line(b[0] + 6, b[1] - 20, b[0] + 2, b[1] - 15, 0.9, M_STONE, 0);
  for (const [i, j] of [[i0 + 19, j0 + 8], [i0 + 8, j0 + 19]]) { const p = isoP(i, j, 10); glowR(p[0], p[1] - 1, 1, 2, 1); tl(p[0], p[1], 16, 0.6, FIREC); }
  return [b[0], b[1] - 24];
}
function cInn([i0, j0]) {   // the Inn: half-timbered, warm windows, its roof the fallen pauldron's curved plate lames, the tankard sign
  CUR_DEP = i0 + j0 + 20;
  const tim = (v, holes) => withHoles((a, z) => [(Math.floor(a) % 5 === 0 || Math.floor(z) === 9 || Math.floor(z) === 0) ? 0.22 : v + 0.03 * hash(Math.floor(a), Math.floor(z / 2), 3), (Math.floor(a) % 5 === 0 || Math.floor(z) === 9) ? M_UMBER : M_UMBER], holes);
  isoBox(i0 + 2, j0 + 2, 16, 16, 18, { m: M_UMBER, v: 0.6, top: false, fi: tim(0.46, [[3, 11, 3, 4, 'warm'], [11, 11, 3, 4, 'warm'], [7, 0, 3, 7, 'warm']]), fj: tim(0.66, [[3, 11, 3, 4, 'warm'], [11, 11, 3, 4, 'warm'], [4, 2, 3, 4, 'warm']]) });
  for (const [a, b] of [[isoP(i0 + 18, j0 + 9, 4), 1], [isoP(i0 + 9, j0 + 18, 4), 1]]) tl(a[0], a[1], 22, 0.55, WARMC);
  for (let k = 0; k < 3; k++) { const z = 18 + k * 4, s = k * 2; roofPyr(i0 + 1 + s, j0 + 1 + s, 18 - 2 * s, 18 - 2 * s, z, 6 - k, M_STONE, 0.42 + k * 0.04, 51 + k); }
  const c = isoP(i0 + 6, j0 + 6, 32); rect(c[0], c[1] - 6, 3, 7, 0.28, M_DUSK, 0); CHIMS.push([c[0] + 1, c[1] - 7]);
  const s = isoP(i0 + 18, j0 + 15, 14); rect(s[0], s[1] - 1, 4, 1, 0.4, M_UMBER, 0); sprite(s[0] + 1, s[1], MARK.tankard.map((r) => r.slice(0, 6)), { O: 'u6', Y: 'gold', u: 'u4' });
  return [isoP(i0 + 10, j0 + 10, 34)[0], isoP(i0 + 10, j0 + 10, 34)[1] - 4];
}
function cTreasury([i0, j0]) {   // a squat vault, a crown of the angel's blades round its parapet, a round plate door with a broken-halo lock
  CUR_DEP = i0 + j0 + 20;
  const band = (v) => (a, z) => [(Math.floor(z) === 14 || Math.floor(z) === 2) ? 0.9 : v + 0.05 * (hash(Math.floor(a / 3), Math.floor(z / 3), 51) - 0.5), (Math.floor(z) === 14 || Math.floor(z) === 2) ? M_LOOT : M_STONE];
  isoBox(i0 + 2, j0 + 2, 16, 16, 16, { v: 0.42, fi: band(0.28), fj: band(0.44), ft: (a, b) => [0.5 + 0.04 * hash(a >> 1, b >> 1, 3), M_STONE] });
  for (let k = 0; k <= 16; k += 2) for (const [i, j] of [[i0 + 18, j0 + 2 + k], [i0 + 2 + k, j0 + 18]]) { const p = isoP(i, j, 16), h = 5 + (k === 8 ? 5 : k % 4 ? 1 : 3); rect(p[0], p[1] - h, 1, h, 0.86, M_STONE, 0); put(p[0], p[1], 0.9, M_LOOT, 0); }
  const d = isoP(i0 + 10, j0 + 18, 7);
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { if (Math.hypot(x, y * 1.15) > 6) continue; put(d[0] + x, d[1] + y + Math.round(x * 0.5), Math.hypot(x, y) > 5 ? 0.06 : 0.55 - x * 0.02, Math.hypot(x, y) > 5 ? M_DUSK : M_STONE, 0); }
  brokenHalo(d[0], d[1], 3, 0.95, M_LOOT, 0, { w: 1, gap: 0.8 });
  return [isoP(i0 + 10, j0 + 10, 26)[0], isoP(i0 + 10, j0 + 10, 26)[1]];
}
const C_DRAW = { appraiser: cAppraiser, merchant: cMerchant, auction: cAuction, forge: cForge, library: cLibrary, training: cTraining, inn: cInn, treasury: cTreasury };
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
  cSky(); cAngelRibs(false); cCut(); cGround();
  // everything that stands, back to front
  cPlanHomes();
  const items = [];
  for (const h of C_HOMES) items.push({ d: h.i + h.j + (h.di + h.dj) / 2, f: () => cHome(h) });
  items.push({ d: 30, f: () => tagged(L, 9, cCathedral) });
  for (const sp of C_SPOTS) if (sp.lot) items.push({ d: sp.lot[0] + sp.lot[1] + 20, f: () => { const fn = () => { sp.top = C_DRAW[sp.id](sp.lot); }; tagged(L, C_SPOTS.indexOf(sp) + 1, sp.kind === 'plot' && !sp.lv && !C_ALL_BUILT ? () => cPlanSheet(sp) : fn); } });
  items.push({ d: 140, f: () => { const V0 = L.V.slice(); cSaint(); for (let k = 0; k < V0.length; k++) if (L.V[k] !== V0[k] && CDEP[k] < 140) CDEP[k] = 140; } });
  items.sort((a, b) => a.d - b.d);
  for (const it of items) it.f();
  cAngelRibs(true);
  L.DEP = CDEP; CDEP = null;
  return C_SPOTS;
}
// people walk the four streets and stand about the square; hidden where a building stands in front of them
function cFolk(F, L, i, j, kind, t, walk, lights, o = {}) {
  const [x, y] = isoP(i, j, 0), d = i + j;
  const V0 = F.V.slice ? null : null;
  const xs = Math.round(x), ys = Math.round(y);
  for (let yy = ys - 10; yy <= ys; yy++) for (let xx = xs - 2; xx <= xs + 3; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; }
  // draw into a scratch tag so we can undo the pixels a nearer building covers
  const save = []; for (let yy = ys - 10; yy <= ys + 1; yy++) for (let xx = xs - 2; xx <= xs + 3; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const k = yy * W + xx; save.push([k, F.V[k], F.M[k], F.E[k], F.T[k]]); }
  TAG = 1; folk(x, y, kind, t, walk, o.face || 1, { lantern: o.lantern, lights }); TAG = 0;
  for (const [k, v, m, e, tg] of save) if (L.DEP[k] > d) { F.V[k] = v; F.M[k] = m; F.E[k] = e; F.T[k] = tg; }
}
// walkers: along the street in front of each row (to the rim and back), and wandering the square
const C_WALK = Array.from({ length: 16 }, (_, k) => ({ k, kind: ['folkA', 'knight', 'folkB', 'mage', 'folkC', 'rogue', 'cleric', 'folkA'][k % 8], off: hash(k, 1, 44), sp: 0.01 + hash(k, 2, 44) * 0.012, lantern: k % 5 === 3 }));
function cWalkPos(w, t) {
  const q = ((w.off + t * w.sp) % 1 + 1) % 1, u = q < 0.5 ? q * 2 : 2 - q * 2, along = 30 + u * 88, lane = 30 + (w.k % 3) * 2;
  return w.k % 2 ? [lane, along] : [along, lane];
}
// the square's people: each drifts on its own slow loop round a home spot (players and townsfolk)
const C_SQ = Array.from({ length: 34 }, (_, k) => ({ k, i: 42 + hash(k, 1, 55) * 58, j: 42 + hash(k, 2, 55) * 58, r: 3 + hash(k, 3, 55) * 7, sp: 0.15 + hash(k, 4, 55) * 0.25, kind: ['knight', 'mage', 'rogue', 'cleric', 'folkA', 'knight', 'folkB', 'mage', 'cleric', 'folkC', 'bard', 'kid'][k % 12] }));
function frameC(F, t, lights, L, o) {
  for (let k = 0; k < CHIMS.length; k++) if (k % 2 === 0) smoke(CHIMS[k][0], CHIMS[k][1], t, k, 12);
  const ppl = [];
  for (const w of C_WALK) { const [i, j] = cWalkPos(w, t); ppl.push([i, j, w.kind, 1, w.lantern]); }
  for (const p of C_SQ) { const a = t * p.sp + p.k; let i = p.i + Math.cos(a) * p.r, j = p.j + Math.sin(a * 0.8) * p.r; if (Math.hypot(i - 77, j - 77) < 14) { i += (i - 77) * 0.6; j += (j - 77) * 0.6; } ppl.push([i, j, p.kind, Math.floor(t * 0.5 + p.k) % 3 ? 1 : 0, false]); }
  for (let k = 0; k < 12; k++) { const q = k / 12 * 6.283 + t * 0.04 * (k % 2 ? 1 : -1), r = 15 + (k % 2) * 3; ppl.push([77 + Math.cos(q) * r, 77 + Math.sin(q) * r, ['knight', 'mage', 'rogue', 'cleric', 'folkA', 'folkB'][k % 6], 0, false]); }
  for (let k = 0; k < 6; k++) ppl.push([33 + (k % 3) * 2.5, 33 + Math.floor(k / 3) * 2.5 + (k % 3) * -1, ['knight', 'mage', 'rogue', 'cleric', 'guard', 'knight'][k], 0, false]);
  ppl.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [i, j, kind, walk, lantern] of ppl) cFolk(F, L, i, j, kind, t, walk, lights, { lantern });
  rainFx(F, t, 280, (x, y) => { const [i, j] = isoInv(x, y); return cZone(i, j) >= 1 && cZone(i, j) <= 3; });
  const hot = o.hover ?? 'training', hk = C_SPOTS.findIndex((s) => s.id === hot) + 1;
  halo(L, hk, t, hot === 'portal' ? M_DANGER : M_LOOT);
  for (const sp of C_SPOTS) {
    if (sp.kind === 'gate') { const p = isoP(32, 32, 0); plaque(sp.name, p[0], p[1] + 3, { hot: hot === 'portal', red: true }); continue; }
    const plot = sp.kind === 'plot', plan = plot && !sp.lv, [tx, ty] = sp.top, x = Math.round(tx - 5), y = Math.round(ty - 12), on = sp.id === hot;
    shadowU(x, y, 11, 11, { k: 0.5, r: 2, dx: 1, dy: 2 });
    rectI(x, y, 11, 11, P.void); rectI(x + 1, y + 1, 9, 9, on ? P.u4 : plan ? P.u5 : P.u2); rectI(x + 1, y + 1, 9, 1, on ? P.u6 : plan ? P.u6 : P.u3);
    sprite(x + 2, y + 2, MARK[sp.mark], plan ? { O: 'u2', Y: 'u3', X: 'u3', M: 'u2', u: 'u3' } : { O: on ? 'moon' : 'u6', Y: 'gold', X: 'arcane', M: 'moon', u: 'u4' });
    putI(x + 5, y + 11, P.void); putI(x + 5, y + 12, P.void);
    if (plot) for (let k = 0; k < 3; k++) { putI(x + 1 + k * 3, y + 13, P.void); putI(x + 2 + k * 3, y + 13, k < sp.lv ? P.gold : P.u2); putI(x + 3 + k * 3, y + 13, P.void); }
    if (on) plaque(sp.name, tx, y - 10, { hot: true, pips: plot ? sp.lv : null });
  }
  text('Ravenhold', 4, 3, 'tiny', P.u6, { shadow: P.void });
  const hs = C_SPOTS[hk - 1];
  if (hs && hs.lot) { tipBox(8, 184, hs.name, [['Level 1: Attack +10%.', P.u5], ['Upgrade: Attack +18%.', P.u6], ['600 gold and 14 Souls, 15 min', P.gold]], {}); }
}
MOCKS.C = (t, o) => runMock('C', buildC, frameC, t, o);
