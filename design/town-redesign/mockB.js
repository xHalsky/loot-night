// ===========================================================================
// B · THE CROWN: bird's-eye, straight down on the roofs (plan view, 16-bit).
// A round square with the saint in the heart of the map; the Defiled Cathedral to the north, its cross-shaped roof
// caged by the angel's ribs; the eight buildings stand round the square like the hours on a dial, each on the same
// 36 x 36 lot at the end of its own spoke street; the homes are a solid crust of tiny roofs filling everything else,
// down to the south wall and its gate. Each building is read by its roof.
// ===========================================================================
const BC = { x: 167, y: 124, r: 28 };   // the square
const B_LOT = 36;
const B_SPOTS = [
  { id: 'appraiser', name: 'Appraiser', kind: 'service', c: [102, 50] }, { id: 'merchant', name: 'Merchant', kind: 'service', c: [48, 100] },
  { id: 'library', name: 'Library', kind: 'plot', lv: 0, c: [48, 150] }, { id: 'training', name: 'Training Grounds', kind: 'plot', lv: 1, c: [102, 196] },
  { id: 'auction', name: 'Auction House', kind: 'service', c: [232, 50] }, { id: 'forge', name: 'Salvage Forge', kind: 'service', c: [286, 100] },
  { id: 'inn', name: 'Inn', kind: 'plot', lv: 2, c: [286, 150] }, { id: 'treasury', name: 'Treasury', kind: 'plot', lv: 0, c: [232, 196] },
  { id: 'portal', name: 'Defiled Cathedral', kind: 'gate' },
];
let BZ = null;   // zones: 0 homes, 1 street, 2 square, 3 lot, 4 cathedral, 5 wall
function bZones() {
  BZ = new Uint8Array(W * H);
  const set = (x, y, z) => { if (x >= 0 && y >= 0 && x < W && y < H) BZ[y * W + x] = z; };
  const seg = (x0, y0, x1, y1, w, z) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if (i * i + j * j <= w * w) set(Math.round(x + i), Math.round(y + j), z); } };
  // the ring street round the square, the spokes out to each lot, the south avenue to the gate, the cathedral's court
  for (let a = 0; a < 720; a++) { const q = a / 720 * 6.283; seg(BC.x + Math.cos(q) * 84, BC.y + Math.sin(q) * 60, BC.x + Math.cos(q) * 84, BC.y + Math.sin(q) * 60, 4, 1); }
  for (const sp of B_SPOTS) if (sp.c) seg(BC.x, BC.y, sp.c[0], sp.c[1], 4, 1);
  seg(BC.x, BC.y, BC.x, H, 6, 1); seg(BC.x, BC.y, BC.x, 70, 6, 1);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (Math.hypot(x + 0.5 - BC.x, y + 0.5 - BC.y) < BC.r + 2) set(x, y, 2);
  for (const sp of B_SPOTS) if (sp.c) for (let j = -20; j < 20; j++) for (let i = -20; i < 20; i++) set(sp.c[0] + i, sp.c[1] + j, 3);
  for (let y = 0; y < 80; y++) for (let x = 124; x < 211; x++) set(x, y, 4);
  for (let y = 223; y < H; y++) for (let x = 0; x < W; x++) if (BZ[y * W + x] !== 1) set(x, y, 5);
}
const bz = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 9 : BZ[y * W + x]);

function bGround() {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const z = bz(x, y);
    if (z === 1) { const c = cobbleV(x, y, 0.46 + 0.05 * (fbm(x * 0.05, y * 0.05, 88) - 0.5), 4, 3); put(x, y, c >= 0 ? c : 0.12, M_STONE, 0); }
    else if (z === 2) { const r = Math.hypot(x + 0.5 - BC.x, y + 0.5 - BC.y), a = Math.atan2(y + 0.5 - BC.y, x + 0.5 - BC.x), ri = Math.floor(r / 5), seg = Math.floor((a + 3.1416) / 6.283 * (8 + ri * 6)), jt = r % 5 < 0.9 || ((a + 3.1416) / 6.283 * (8 + ri * 6)) % 1 < 0.12; put(x, y, r > BC.r + 0.6 ? 0.66 - (r - BC.r) * 0.1 : (jt ? 0.26 : 0.46 + 0.06 * hash(ri, seg, 4)), M_UMBER, 0); }
    else if (z === 4) { const j = x % 6 === 0 || y % 4 === 0; put(x, y, j ? 0.2 : 0.3 + 0.04 * hash(x >> 2, y >> 2, 4), M_STONE, 0); }
    else if (z === 3) { const j = x % 5 === 0 || y % 5 === 0; put(x, y, j ? 0.2 : 0.33 + 0.05 * hash(x >> 2, y >> 2, 6), M_STONE, 0); }
    else put(x, y, 0.08, M_DUSK, 0);
    if (z === 1 && fbm(x * 0.12, y * 0.12, 61) > 0.66) put(x, y, 0.13, M_STONE, 0);   // puddles
  }
}
// a hipped roof seen from above: four faces, lit from the upper left, slate courses
function hipTop(x, y, w, h, mat, v, sd, ht = 5) {
  const sh = shingles(sd, { ch: 2, tw: 3, shadow: 0.1 });
  DXV = ht;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dl = i, dr = w - 1 - i, dt = j, db = h - 1 - j, m = Math.min(dl, dr, dt, db);
    const face = m === dt ? 0.08 : m === dl ? 0.12 : m === db ? -0.1 : -0.14, ridge = w > h ? (Math.abs(j - (h - 1) / 2) < 0.6 && i >= h / 2 - 1 && i <= w - h / 2) : (Math.abs(i - (w - 1) / 2) < 0.6 && j >= w / 2 - 1 && j <= h - w / 2);
    put(x + i, y + j, v + face + sh(x + i, y + j) * 0.6 + (ridge ? 0.12 : 0) + (m === 0 ? -0.06 : 0), mat, 0);
  }
  DXV = 0;
}
// the homes: a crust of small roofs filling every free cell: split at random, some attached, some with an alley
// between, mixed heights (the tall stacks throw long shadows), hipped, pent or flat with clutter
function bHomes() {
  const MATS = [[M_STONE, 0.22], [M_STONE, 0.17], [M_UMBER, 0.24], [M_DUSK, 0.22], [M_UMBER, 0.19], [M_MOSS, 0.2], [M_DUSK, 0.17]];
  const free = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bz(x + i, y + j) !== 0) return false; return true; };
  const roof = (x, y, w, h, sd) => {
    const [m, v] = MATS[Math.floor(hash(x, y, sd) * MATS.length)], ht = 2 + Math.floor(hash(x, y, sd + 2) ** 2 * 12), kind = hash(x, y, sd + 1);
    if (kind < 0.2 && w > 4 && h > 4) {   // flat, with a water butt or a shed on it
      DXV = ht; rect(x, y, w, h, (i, j) => v - 0.05 + 0.04 * hash(i >> 1, j >> 1, 3) + (i === x || j === y ? 0.1 : i === x + w - 1 || j === y + h - 1 ? -0.06 : 0), m, 0);
      DXV = ht + 2; if (hash(x, y, sd + 6) < 0.5) ellipse(x + 2, y + 2, 1, 1, 0.42, M_UMBER, 0); else rect(x + w - 3, y + 1, 2, 2, 0.36, M_STONE, 0); DXV = 0;
    } else if (kind < 0.45) {   // a pent roof: one slope
      const sh = shingles(sd, { ch: 2, tw: 2, shadow: 0.1 }), hz = w < h;
      DXV = ht; rect(x, y, w, h, (i, j) => v + (hz ? 0.1 - (i - x) / w * 0.2 : 0.1 - (j - y) / h * 0.2) + sh(i, j) * 0.5 + (i === x || j === y ? 0.06 : 0), m, 0); DXV = 0;
    } else hipTop(x, y, w, h, m, v, sd, ht);
    if (hash(x, y, sd + 3) < 0.22 && w > 3) { DXV = ht + 4; const cx = x + 1 + Math.floor(hash(x, y, sd + 4) * (w - 2)), cy = y + Math.floor(hash(x, y, sd + 7) * (h - 1)); rect(cx, cy, 2, 2, 0.3, M_DUSK, 0); put(cx, cy, 0.1, M_DUSK, 0); DXV = 0; CHIMS.push([cx, cy]); }
    if (hash(x, y, sd + 5) < 0.07) { put(x + Math.floor(w / 2), y + Math.floor(h / 2), 0.8, M_LOOT, 1); tl(x + w / 2, y + h / 2, 7, 0.15, WARMC); }
  };
  const bsp = (x, y, w, h, d, sd) => {
    if (w < 3 || h < 3) return;
    const leaf = (w <= 11 && h <= 11 && hash(x, y, sd) < 0.55) || (w <= 6 && h <= 6) || d > 9;
    if (leaf) {
      // the leaf, nibbled at a random side so the blocks don't line up
      const nx = x + (hash(x, y, sd + 8) < 0.3 ? 1 : 0), ny = y + (hash(x, y, sd + 9) < 0.3 ? 1 : 0), nw = w - (nx - x) - (hash(x, y, sd + 10) < 0.3 ? 1 : 0), nh = h - (ny - y) - (hash(x, y, sd + 11) < 0.3 ? 1 : 0);
      if (nw >= 3 && nh >= 3 && free(nx, ny, nw, nh)) { roof(nx, ny, nw, nh, sd); return; }
      if (w < 6 && h < 6) return;
    }
    const gap = hash(x, y, sd + 12) < 0.4 ? 1 : 0, f = 0.3 + 0.4 * hash(x, y, sd + 13);
    if (w >= h) { const k = Math.max(2, Math.floor(w * f)); bsp(x, y, k, h, d + 1, sd * 3 + 1); bsp(x + k + gap, y, w - k - gap, h, d + 1, sd * 3 + 2); }
    else { const k = Math.max(2, Math.floor(h * f)); bsp(x, y, w, k, d + 1, sd * 3 + 4); bsp(x, y + k + gap, w, h - k - gap, d + 1, sd * 3 + 5); }
  };
  bsp(0, 0, W, 223, 0, 7);
  // laundry and ropes across the alleys
  for (let k = 0; k < 60; k++) {
    const x = Math.floor(hash(k, 1, 71) * W), y = Math.floor(hash(k, 2, 71) * H), len = 5 + Math.floor(hash(k, 3, 71) * 7), hz = k % 2;
    let ok = true; for (let s = 0; s < len; s++) { const z = bz(hz ? x + s : x, hz ? y : y + s); if (z !== 0) ok = false; } if (!ok) continue;
    DXV = 14; for (let s = 0; s < len; s++) { const px = hz ? x + s : x, py = hz ? y : y + s; put(px, py, 0.4, M_UMBER, 0); if (s % 3 === 1) put(px + (hz ? 0 : 1), py + (hz ? 1 : 0), 0.62, [M_DANGER, M_MOSS, M_UMBER, M_MAGIC][(k + s) % 4], 0); } DXV = 0;
  }
}
// the south wall and its gate
function bWall() {
  DXV = 8;
  for (let x = 0; x < W; x++) { if (Math.abs(x - BC.x) < 8) continue; for (let y = 224; y < H; y++) put(x, y, (y === 224 ? 0.66 : 0.4) + (x % 6 < 3 && y === 224 ? 0.08 : 0) + 0.04 * hash(x >> 2, y, 4), M_STONE, 0); }
  for (const tx of [BC.x - 16, BC.x + 8]) rect(tx, 220, 8, 12, (x, y) => 0.5 + (y === 220 ? 0.15 : 0) - (x - tx) * 0.02, M_STONE, 0);
  DXV = 0;
  for (const tx of [BC.x - 12, BC.x + 12]) { glowR(tx - 1, 222, 2, 2, 1); tl(tx, 223, 20, 0.6, FIREC); }
}
// the Defiled Cathedral from above: a Latin cross of slate, two towers at its front, crimson glass in the transept ends,
// the great doors onto the square; the angel's ribs arch over it
function bCathedralTop() {
  const cx = BC.x;
  rect(124, 0, 87, 80, (x, y) => 0.24 + 0.04 * hash(x >> 3, y >> 2, 9), M_STONE, 0);
  hipTop(cx - 13, -10, 26, 76, M_STONE, 0.34, 501, 14);   // the nave
  hipTop(cx - 38, 18, 76, 20, M_STONE, 0.34, 502, 13);    // the transept
  ellipse(cx, 28, 9, 9, (x, y) => 0.5 - 0.02 * (x - cx) - 0.02 * (y - 28) + ((Math.round(Math.atan2(y - 28, x - cx) * 3)) % 2 ? 0.06 : 0), M_STONE, 0);   // the crossing's dome
  put(cx, 28, 0.9, M_DANGER, 1); tl(cx, 28, 14, 0.4, LOREC.crimson);
  for (const tx of [cx - 21, cx + 7]) { DXV = 22; for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const d = Math.max(Math.abs(i - 6.5), Math.abs(j - 6.5)); put(tx + i, 56 + j, 0.62 - d * 0.04 - (i > j ? 0.14 : 0) - (i + j > 13 ? 0.06 : 0), M_STONE, 0); } put(tx + 6, 62, 0.95, M_STONE, 0); put(tx + 7, 63, 0.8, M_STONE, 0); DXV = 0; }
  // crimson glass glowing up through the transept ends, the rose window's light spilling on the court
  for (const gx of [cx - 38, cx + 36]) { rect(gx, 22, 2, 12, (x, y) => (y % 3 ? 0.8 : 0.4), M_DANGER, 1); tl(gx + 1, 28, 22, 0.55, LOREC.crimson); }
  rect(cx - 5, 70, 10, 4, 0.04, M_DUSK, 0); rect(cx - 1, 70, 2, 4, 0.8, M_DANGER, 1); tl(cx, 76, 26, 0.6, LOREC.crimson);
  // steps down to the square
  for (let k = 0; k < 3; k++) rect(cx - 12 - k * 2, 74 + k * 2, 24 + k * 4, 2, k % 2 ? 0.46 : 0.58, M_STONE, 0);
  // the defiled court: a toppled saint, claw-scored flagstones
  DXV = 2; rect(cx + 22, 66, 10, 3, 0.4, M_STONE, 0); put(cx + 31, 66, 0.6, M_STONE, 0); DXV = 0;
}
function bRibs() {
  // two pairs of iron ribs rise out of the homes either side and arch over the cathedral (seen from above: bands across it)
  for (const [y0, w, sag] of [[6, 5, 4], [40, 6, 7]]) {
    for (let x = 104; x <= 230; x++) {
      const u = (x - BC.x) / 63, y = Math.round(y0 + sag * u * u), hgt = Math.round(46 * (1 - u * u)) + 6;
      for (let j = 0; j < w; j++) { DXV = Math.min(60, hgt); put(x, y + j, (j === 0 ? 0.66 : j === 1 ? 0.52 : 0.34 - j * 0.02) + (x % 9 === 0 ? -0.08 : 0), M_STONE, 0); }
      if (x % 9 === 4) { DXV = hgt; put(x, y + 1, 0.85, M_STONE, 0); }
    }
  }
  DXV = 0;
  ellipse(BC.x, 9, 3, 2, 0.95, M_DANGER, 1); tl(BC.x, 9, 30, 0.6, LOREC.crimson);
}
// the saint seen from above: a round plinth, the figure's spread wings, the bowed head in its gilded broken halo
function bSaint() {
  const { x: cx, y: cy } = BC;
  DXV = 3; ellipse(cx, cy, 12, 12, (x, y) => 0.5 - 0.012 * (x - cx) - 0.012 * (y - cy) + (Math.abs(Math.hypot(x - cx, y - cy) - 10) < 0.8 ? 0.12 : 0), M_STONE, 0);
  DXV = 6; ellipse(cx, cy, 7, 7, (x, y) => 0.42 - 0.02 * (x - cx) - 0.02 * (y - cy), M_STONE, 0);
  DXV = 22;
  for (const d of [-1, 1]) for (let k = 0; k < 14; k++) { const x = cx + d * (2 + k), y0 = cy - 4 - Math.round(k * 0.35), len = 8 - Math.floor(k / 2.5); for (let j = 0; j < len; j++) put(x, y0 + j, (d < 0 ? 0.82 : 0.5) - k * 0.015 - (j === len - 1 ? 0.14 : 0) - (k % 3 === 2 ? 0.1 : 0) + (j === 0 ? 0.08 : 0), M_STONE, 0); }
  ellipse(cx, cy + 2, 3, 5, (x) => (x < cx ? 0.66 : 0.4), M_STONE, 0);
  ellipse(cx, cy - 2, 2, 2, (x) => (x < cx ? 0.86 : 0.54), M_STONE, 0);
  DXV = 0;
  brokenHalo(cx, cy - 2, 4, 1, M_LOOT, 0, { w: 1, gap: 0.9, bigSpark: true });
  for (let a = 0; a < 10; a++) { const q = a / 10 * 6.283, x = Math.round(cx + Math.cos(q) * 14), y = Math.round(cy + Math.sin(q) * 14); put(x, y, 1, M_LOOT, 1); }
  tl(cx, cy, 34, 0.7, WARMC); tl(cx, cy - 2, 12, 0.35, LOREC.crimson);
  for (const [bx, by] of [[cx - 22, cy - 18], [cx + 22, cy - 18], [cx - 22, cy + 18], [cx + 22, cy + 18]]) { DXV = 5; ellipse(bx, by, 2, 2, 0.3, M_STONE, 0); DXV = 0; put(bx, by, 1, M_LOOT, 1); tl(bx, by, 22, 0.7, FIREC); }
}

// ---------------------------------------------------------------- the eight buildings from above, each on a 36 x 36 lot
function bLot(c, o = {}) { const x = c[0] - 18, y = c[1] - 18; return [x, y]; }
function bAppraiser(c) {   // a round tower: violet fish-scale cone, at its tip a great iron eye staring up at the sky
  const [x, y] = bLot(c), cx = c[0] - 2, cy = c[1] - 2;
  hipTop(x + 20, y + 22, 14, 12, M_DUSK, 0.4, 601, 8);
  const sc = scales(602);
  DXV = 16; ellipse(cx, cy, 14, 14, (i, j) => { const a = Math.atan2(j - cy, i - cx), d = Math.hypot(i - cx, j - cy) / 14; return 0.42 - 0.18 * Math.cos(a + 2.4) * d + sc(i, j) * 0.6 - (d > 0.92 ? 0.08 : 0); }, M_DUSK, 0);
  DXV = 20; ellipse(cx, cy, 6, 5, (i, j) => (Math.hypot((i - cx) / 6, (j - cy) / 5) > 0.75 ? 0.68 : 0.1), M_STONE, 0);
  ellipse(cx, cy, 3, 3, (i, j) => 0.5 + 0.5 * (1 - Math.hypot(i - cx, j - cy) / 3), M_MAGIC, 1); put(cx, cy, 0.05, M_DUSK, 1); put(cx - 1, cy - 1, 1, M_STONE, 1);
  for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283; line(cx + Math.cos(q) * 7, cy + Math.sin(q) * 6, cx + Math.cos(q) * 10, cy + Math.sin(q) * 9, 0.6, M_STONE, 0); }
  DXV = 0; tl(cx, cy, 30, 0.6, VIOLETC);
  // the rune circle on its forecourt
  for (let a = 0; a < 40; a++) { const q = a / 40 * 6.283; if (a % 5 === 0) continue; put(Math.round(c[0] + 10 + Math.cos(q) * 5), Math.round(c[1] + 12 + Math.sin(q) * 4), 0.75, M_MAGIC, 1); }
}
function bMerchant(c) {   // a fallen great helm, its crest ridge to the sky; three striped stalls round its open visor
  const [x, y] = bLot(c), cx = c[0] - 4, cy = c[1] - 4;
  DXV = 14; ellipse(cx, cy, 12, 12, (i, j) => { const a = Math.atan2(j - cy, i - cx), d = Math.hypot(i - cx, j - cy) / 12; return 0.5 - 0.22 * Math.cos(a + 2.4) * d + 0.05 * hash(i, j, 3) - (d > 0.9 ? 0.1 : 0); }, M_STONE, 0);
  DXV = 16; rect(cx - 1, cy - 12, 2, 24, (i) => (i === cx - 1 ? 0.8 : 0.55), M_STONE, 0);
  for (let a = 0; a < 16; a++) { const q = a / 16 * 6.283; put(Math.round(cx + Math.cos(q) * 9), Math.round(cy + Math.sin(q) * 9), 0.8, M_STONE, 0); }
  DXV = 0;
  // the visor slit, open toward the square and lit
  rect(cx + 6, cy + 9, 8, 3, 0.86, M_LOOT, 1); tl(cx + 10, cy + 11, 20, 0.5, WARMC);
  rustPatch(cx - 9, cy - 2, 6, 6, 411, 0.6);
  // stalls: red and bone striped awnings with goods
  for (const [sx, sy] of [[x + 1, y + 27], [x + 26, y + 2], [x + 26, y + 25]]) { DXV = 5; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) put(sx + i, sy + j, Math.floor(i / 2) % 2 ? 0.55 - j * 0.02 : 0.8 - j * 0.03, Math.floor(i / 2) % 2 ? M_DANGER : M_UMBER, 0); DXV = 0; for (let i = 0; i < 9; i += 2) put(sx + i, sy + 7, 0.85, [M_MOSS, M_LOOT, M_DANGER, M_MAGIC][i % 4], 1); }
}
function bAuction(c) {   // a long pale hall with a gold coin cupola, a fallen wing of iron feathers lying across its roof
  const [x, y] = bLot(c);
  hipTop(x + 3, y + 5, 30, 22, M_UMBER, 0.64, 611, 16);
  DXV = 18; ellipse(c[0], c[1] - 2, 4, 4, (i, j) => (Math.hypot(i - c[0] + 1, j - c[1] + 3) < 2 ? 1 : 0.8), M_LOOT, 1); DXV = 0; tl(c[0], c[1] - 2, 24, 0.55, WARMC);
  // the wing: feathers fanning from its shoulder at the hall's top left corner
  for (let f = 0; f < 9; f++) { const q = 0.15 + f * 0.13, len = 16 + f * 2; DXV = 16 - f; for (let s = 4; s < len; s++) for (let w = -1; w <= 0; w++) { const px = Math.round(x + 2 + Math.cos(q) * s - Math.sin(q) * w), py = Math.round(y + 2 + Math.sin(q) * s + Math.cos(q) * w); if (Math.hypot(px - c[0], py - c[1] + 2) < 6) continue; put(px, py, (w === 0 ? 0.7 : 0.44) - s * 0.008, M_STONE, 0); } }
  DXV = 0;
  // columns of its porch and two lots glowing in their rarity colours on the steps
  for (let k = 0; k < 5; k++) { DXV = 8; put(x + 6 + k * 6, y + 29, 0.9, M_UMBER, 0); DXV = 0; }
  for (const [lx, m] of [[x + 9, M_MAGIC], [x + 25, M_LOOT]]) { put(lx, y + 32, 1, m, 1); tl(lx, y + 32, 12, 0.45, m === M_MAGIC ? VIOLETC : WARMC); }
}
function bForge(c) {   // the Salvage Forge: a breastplate for a roof, breached, the furnace glaring up through it; a bone chimney
  const [x, y] = bLot(c), cx = c[0] - 3, cy = c[1] - 3;
  DXV = 12;
  for (let j = -14; j <= 14; j++) for (let i = -13; i <= 13; i++) { const hw = 13 - Math.max(0, j - 4) * 0.9; if (Math.abs(i) > hw) continue; put(cx + i, cy + j, 0.48 - i * 0.016 - j * 0.008 + (i === 0 ? 0.16 : 0) + (Math.abs(i) > hw - 1.2 ? -0.12 : 0), M_STONE, 0); }
  DXV = 0;
  rivetRow(cx - 10, cy - 12, cx + 10, 4, 0.82);
  for (let j = -7; j <= 7; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i / 6, j / 7) + 0.4 * (hash(cx + i, cy + j, 33) - 0.5); if (d > 1) continue; put(cx + i, cy + j, d > 0.8 ? 0.06 : 0.62 + 0.36 * (1 - d), d > 0.8 ? M_DUSK : M_LOOT, d > 0.8 ? 0 : 1); }
  tl(cx, cy, 44, 1, FIREC);
  DXV = 30; ellipse(x + 30, y + 6, 3, 3, (i, j) => (Math.hypot(i - x - 30, j - y - 6) < 1.5 ? 0.06 : 0.6), M_STONE, 0); DXV = 0; CHIMS.push([x + 30, y + 6]);
  // the yard: the anvil, a heap of broken blades, helms and shields
  DXV = 3; rect(x + 4, y + 28, 6, 3, 0.66, M_STONE, 0); DXV = 0;
  for (let k = 0; k < 14; k++) { const px = x + 22 + Math.floor(hash(k, 1, 7) * 10), py = y + 27 + Math.floor(hash(k, 2, 7) * 7); DXV = 2; put(px, py, 0.5 + 0.3 * hash(k, 3, 7), M_STONE, 0); put(px + 1, py, 0.4, M_STONE, 0); }
  DXV = 0;
}
function bLibrary(c) {   // a long nave, the angel's spine laid along its ridge, cold-glass skylights down both sides
  const [x, y] = bLot(c);
  hipTop(x + 4, y + 2, 28, 32, M_STONE, 0.44, 621, 16);
  for (let k = 0; k < 5; k++) { const vy = y + 6 + k * 6; DXV = 18; ellipse(c[0], vy, 4, 2, (i) => 0.75 - (i - c[0]) * 0.06, M_STONE, 0); put(c[0], vy - 2, 0.9, M_STONE, 0); DXV = 0; }
  for (const sx of [x + 8, x + 26]) for (let k = 0; k < 4; k++) { rect(sx, y + 7 + k * 7, 2, 4, 0.72, M_MAGIC, 1); tl(sx + 1, y + 9 + k * 7, 9, 0.25, COLDC); }
}
function bTraining(c) {   // a sand yard ringed by the angel's iron feathers: dummies, targets, a roped ring with two sparring
  const [x, y] = bLot(c);
  rect(x + 2, y + 2, 32, 32, (i, j) => 0.3 + 0.1 * (fbm(i * 0.3, j * 0.3, 31) - 0.5) + (hash(i, j, 5) < 0.06 ? -0.08 : 0), M_MOSS, 0);
  for (let k = 0; k < 32; k++) for (const [px, py] of [[x + 1 + k, y + 1], [x + 1 + k, y + 34], [x + 1, y + 1 + k], [x + 34, y + 1 + k]]) { if (Math.abs(px - c[0]) < 3 && py === y + 34) continue; DXV = 7; put(px, py, k % 2 ? 0.62 : 0.4, M_STONE, 0); }
  DXV = 0;
  for (const [dx, dy] of [[x + 8, y + 8], [x + 8, y + 16], [x + 8, y + 24]]) { DXV = 7; put(dx, dy, 0.72, M_UMBER, 0); put(dx - 1, dy, 0.6, M_UMBER, 0); put(dx + 1, dy, 0.6, M_UMBER, 0); put(dx, dy + 1, 0.5, M_UMBER, 0); DXV = 0; }
  for (let i = 0; i < 12; i++) for (const [px, py] of [[x + 17 + i, y + 9], [x + 17 + i, y + 20], [x + 17, y + 9 + i], [x + 28, y + 9 + i]]) put(px, py, 0.7, M_UMBER, 0);
  for (const [tx, ty] of [[x + 30, y + 27], [x + 24, y + 29]]) { ellipse(tx, ty, 2, 2, (i, j) => (Math.hypot(i - tx, j - ty) < 1 ? 0.9 : 0.55), M_DANGER, 0); }
  for (const [tx, ty] of [[x + 3, y + 3], [x + 32, y + 3]]) { put(tx, ty, 1, M_LOOT, 1); tl(tx, ty, 16, 0.6, FIREC); }
}
function bInn(c) {   // the Inn: a roof of three curved plate lames (the fallen pauldron), a warm chimney, tables outside
  const [x, y] = bLot(c);
  for (let k = 0; k < 3; k++) { DXV = 12 - k * 2; for (let j = 0; j < 10; j++) for (let i = 0; i < 30; i++) { const e = (i - 14.5) / 15, yy = j - e * e * 4; if (yy < 0) continue; put(x + 3 + i, y + 2 + k * 9 + j, 0.56 - e * 0.18 - j * 0.02 - k * 0.03 + (j === 0 ? 0.12 : 0), M_STONE, 0); } }
  DXV = 0; for (let k = 0; k < 3; k++) rivetRow(x + 6, y + 8 + k * 9, x + 30, 5, 0.78);
  DXV = 18; rect(x + 26, y + 3, 3, 3, 0.32, M_DUSK, 0); DXV = 0; put(x + 27, y + 4, 1, M_LOOT, 1); CHIMS.push([x + 27, y + 3]);
  for (const tx of [x + 6, x + 16, x + 26]) { DXV = 3; ellipse(tx, y + 32, 2, 1, 0.5, M_UMBER, 0); DXV = 0; put(tx, y + 31, 1, M_LOOT, 1); tl(tx, y + 32, 10, 0.4, WARMC); }
  frameWin(x + 15, y + 29, 5, 1, true, { r: 18, mull: false });
}
function bTreasury(c) {   // a square vault: the angel's blades set round its parapet like a crown, the round plate door in its roof
  const [x, y] = bLot(c);
  DXV = 12; rect(x + 5, y + 5, 26, 26, (i, j) => 0.4 + 0.04 * hash(i >> 2, j >> 2, 5) - (i - x) * 0.004 - (j - y) * 0.004, M_STONE, 0); DXV = 0;
  for (let k = 0; k < 26; k++) for (const [px, py] of [[x + 5 + k, y + 5], [x + 5 + k, y + 30], [x + 5, y + 5 + k], [x + 30, y + 5 + k]]) put(px, py, 0.85, M_LOOT, 0);
  for (let k = 0; k < 6; k++) { const q = (x + 8 + k * 4); DXV = 16; for (let s = 1; s < 5; s++) { put(q, y + 5 - s, 0.8 - s * 0.05, M_STONE, 0); put(q, y + 30 + s, 0.6 - s * 0.05, M_STONE, 0); put(x + 5 - s, y + 8 + k * 4, 0.8 - s * 0.05, M_STONE, 0); put(x + 30 + s, y + 8 + k * 4, 0.5 - s * 0.05, M_STONE, 0); } }
  DXV = 14; ellipse(c[0], c[1], 8, 8, (i, j) => 0.55 - 0.02 * (i - c[0]) - 0.02 * (j - c[1]), M_STONE, 0); DXV = 0;
  for (let a = 0; a < 14; a++) put(Math.round(c[0] + Math.cos(a / 14 * 6.283) * 6), Math.round(c[1] + Math.sin(a / 14 * 6.283) * 6), 0.88, M_STONE, 0);
  brokenHalo(c[0], c[1], 3, 0.95, M_LOOT, 0, { w: 1, gap: 0.8 });
}
const B_DRAW = { appraiser: bAppraiser, merchant: bMerchant, auction: bAuction, forge: bForge, library: bLibrary, training: bTraining, inn: bInn, treasury: bTreasury };

function buildB(L) {
  bZones(); bGround(); bHomes(); bWall();
  tagged(L, 9, () => { bCathedralTop(); });
  bRibs();
  for (const sp of B_SPOTS) {
    if (sp.kind === 'gate') continue;
    const fn = () => B_DRAW[sp.id](sp.c);
    tagged(L, B_SPOTS.indexOf(sp) + 1, sp.kind === 'plot' && !sp.lv ? () => planify(L, fn) : fn);
  }
  bSaint();
  // lanterns where the spokes meet the ring
  for (let a = 0; a < 16; a++) { const q = (a + 0.5) / 16 * 6.283, lx = Math.round(BC.x + Math.cos(q) * 84), ly = Math.round(BC.y + Math.sin(q) * 60); if (ly < 80) continue; DXV = 8; put(lx, ly, 0.3, M_STONE, 0); DXV = 0; put(lx, ly - 1, 1, M_LOOT, 1); tl(lx, ly, 20, 0.55, WARMC); }
  return B_SPOTS;
}
// folk from above: a head and shoulders, the class colour on the shoulders, walking the ring and the spokes
const TOPK = { knight: [M_STONE, 0.75], mage: [M_MAGIC, 0.6], rogue: [M_DUSK, 0.4], cleric: [M_UMBER, 0.85], folkA: [M_UMBER, 0.45], folkB: [M_DUSK, 0.45], folkC: [M_MOSS, 0.45], guard: [M_DANGER, 0.55] };
function topFolk(x, y, kind, o = {}) {
  const [m, v] = TOPK[kind] || TOPK.folkA; x = Math.round(x); y = Math.round(y);
  TAG = 1; DXV = 4;
  put(x - 1, y, v, m); put(x, y, v * 0.9, m); put(x + 1, y, v * 0.7, m); put(x, y - 1, 0.62, M_UMBER); put(x, y + 1, v * 0.6, m);
  if (o.lantern) { put(x + 1, y + 1, 1, M_LOOT, 1); o.lights.push({ x: x + 1, y: y + 1, r: 12, i: 0.4, c: WARMC }); }
  TAG = 0; DXV = 0;
}
const B_WALK = Array.from({ length: 34 }, (_, k) => ({ k, kind: ['folkA', 'knight', 'folkB', 'mage', 'folkC', 'rogue', 'cleric', 'folkA', 'guard'][k % 9], off: hash(k, 1, 33), sp: (0.01 + hash(k, 2, 33) * 0.012) * (k % 2 ? 1 : -1), lantern: k % 5 === 2 }));
function frameB(F, t, lights, L, o) {
  for (let k = 0; k < CHIMS.length; k++) if (k % 2 === 0) smoke(CHIMS[k][0], CHIMS[k][1], t, k, 10);
  for (const w of B_WALK) {
    let x, y;
    if (w.k < 16) { const q = (w.off + t * w.sp) * 6.283; x = BC.x + Math.cos(q) * 84 + (w.k % 3 - 1) * 2; y = BC.y + Math.sin(q) * 60 + (w.k % 3 - 1) * 2; if (y < 82) continue; }
    else if (w.k < 26) { const sp = B_SPOTS[(w.k - 16) % 8], q = ((w.off + t * Math.abs(w.sp) * 2) % 1), f = q < 0.5 ? q * 2 : 2 - q * 2; x = lerp(BC.x, sp.c[0], 0.35 + f * 0.4) + (w.k % 2); y = lerp(BC.y, sp.c[1], 0.35 + f * 0.4); }
    else { const q = ((w.off + t * Math.abs(w.sp)) % 1); x = BC.x - 3 + (w.k % 3) * 3; y = lerp(H, BC.y + 32, q); }
    topFolk(x, y, w.kind, { lantern: w.lantern, lights });
  }
  // the players gather on the square and on the cathedral steps
  for (let k = 0; k < 18; k++) { const q = k / 18 * 6.283 + t * 0.05 * (k % 2 ? 1 : -1), r = 17 + (k % 3) * 3; topFolk(BC.x + Math.cos(q) * r, BC.y + Math.sin(q) * r, ['knight', 'mage', 'rogue', 'cleric'][k % 4]); }
  for (let k = 0; k < 8; k++) topFolk(BC.x - 14 + k * 4, 82 + (k % 2) * 2, ['knight', 'mage', 'rogue', 'cleric'][k % 4]);
  rainFx(F, t, 260, (x, y) => true);
  const hot = o.hover ?? 'training', hk = B_SPOTS.findIndex((s) => s.id === hot) + 1;
  halo(L, hk, t, hot === 'portal' ? M_DANGER : M_LOOT);
  for (const sp of B_SPOTS) {
    if (sp.kind === 'gate') { plaque(sp.name, BC.x, 86, { hot: hot === 'portal', red: true }); continue; }
    const plot = sp.kind === 'plot';
    plaque(sp.name, sp.c[0], sp.c[1] + 19, { hot: sp.id === hot, pips: plot ? sp.lv : null, plan: plot && !sp.lv });
  }
  text('Ravenhold', 4, 3, 'tiny', P.u6, { shadow: P.void });
  const hs = B_SPOTS[hk - 1];
  if (hs) tipBox(hs.c[0] + 24, hs.c[1] - 20, hs.name, [['Level 1: Attack +10%.', P.u5], ['Upgrade: Attack +18%.', P.u6], ['600 gold and 14 Souls, 15 min', P.gold]], {});
}
MOCKS.B = (t, o) => runMock('B', buildB, frameB, t, o);
