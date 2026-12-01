// ===========================================================================
// A · THE LONG STREET: side view, one street like a stage (Darkest Dungeon hamlet camera, 16-bit).
// The angel's ribs arch over everything; the Defiled Cathedral in the middle with the saint on the square before
// its steps. The town is built on itself: the four services are the street-level shops, a stone gallery runs over
// them and the four plots stand on it, the homes are stacked on top of those up into the dark. Every building is the
// same 58 x 38 frame; each has its name plaque at its foot (the kerb for the shops, the gallery rail for the plots).
// ===========================================================================
const A = { G: 198, curb: 222, deck: 154, sy: 160, py: 114, sx: [2, 62, 215, 275], sw: 58, top: 114 };   // street, kerb, the gallery deck, the shops' and the plots' tops, the four columns
const A_SPOTS = [
  { id: 'appraiser', name: 'Appraiser', kind: 'service', col: 0 }, { id: 'merchant', name: 'Merchant', kind: 'service', col: 1 },
  { id: 'auction', name: 'Auction House', kind: 'service', col: 2 }, { id: 'forge', name: 'Salvage Forge', kind: 'service', col: 3 },
  { id: 'library', name: 'Library', kind: 'plot', lv: 0, col: 0 }, { id: 'training', name: 'Training Grounds', kind: 'plot', lv: 1, col: 1 },
  { id: 'inn', name: 'Inn', kind: 'plot', lv: 2, col: 2 }, { id: 'treasury', name: 'Treasury', kind: 'plot', lv: 0, col: 3 },
  { id: 'portal', name: 'Defiled Cathedral', kind: 'gate' },
];
const A_REFL = [];   // lights that throw a streak down the wet street: [x, y, len]

function aSky() {
  rect(0, 0, W, A.G, (x, y) => 0.07 + 0.2 * (y / 190) ** 1.5 + 0.08 * Math.max(0, fbm(x / 50, y / 14, 901) - 0.5), M_STONE, 1);
  for (let y = 0; y < 80; y++) for (let x = 0; x < 120; x++) { const d = Math.hypot(x - 44, y - 30); if (d < 40) { const i = y * W + x; B.V[i] += 0.06 * (1 - d / 40) ** 2; } }
  ellipse(44, 30, 8, 8, (x, y) => (Math.hypot(x - 41, y - 27) < 6 ? 0.94 : 0.8), M_STONE, 1);
  for (let y = 40; y < 64; y++) for (let x = 0; x < 120; x++) { const c = fbm(x / 30, y / 7, 902); if (c > 0.62) put(x, y, 0.14 + 0.2 * (c - 0.62), M_STONE, 1); }
}
// the fallen angel's ribs: they rise out of the ground behind the town and meet over the cathedral (the town lives in its chest)
function aRibs() {
  const rib = (bx, tx, ty, w, v) => {
    for (const d of [-1, 1]) {
      let px = null, py = null;
      for (let k = 0; k <= 120; k++) {
        const q = k / 120, x0 = 167 + d * (167 - bx), x2 = 167 + d * (167 - tx), cxp = 167 + d * (167 - bx + 8);
        const x = (1 - q) ** 2 * x0 + 2 * (1 - q) * q * cxp + q * q * x2, y = (1 - q) ** 2 * 205 + 2 * (1 - q) * q * 30 + q * q * ty;
        const ww = w * (1 - q * 0.45);
        for (let j = -ww; j <= ww; j++) { const xx = Math.round(x + j * 0.9), yy = Math.round(y - j * 0.3 * d); const e = j / ww; put(xx, yy, v + (e < -0.4 ? 0.12 : e > 0.6 ? -0.06 : 0) + 0.03 * hash(xx, yy, 5), M_STONE, 0); }
        if (k % 14 === 7) { put(Math.round(x), Math.round(y), v + 0.2, M_STONE, 0); }
        px = x; py = y;
      }
    }
  };
  rib(-30, 132, -8, 5, 0.3); rib(10, 140, 2, 4, 0.27); rib(48, 148, 12, 3.4, 0.24);
  // the sternum over the cathedral, the heart-light in it
  for (let x = 128; x <= 206; x++) { const y = -2 + Math.round(((x - 167) / 40) ** 2 * 3); for (let j = 0; j < 5; j++) put(x, y + j, 0.34 - j * 0.05, M_STONE, 0); }
  ellipse(167, 4, 4, 3, 0.95, M_DANGER, 1); tl(167, 6, 46, 0.6, LOREC.crimson);
}
// far skyline: roofs and spires in silhouette, a few lit windows
function aFarCity() {
  for (const [xa, xb, sd] of [[0, 136, 1], [198, 334, 2]]) {
    let x = xa;
    while (x < xb) {
      const w = 6 + Math.floor(hash(x, 1, sd) * 12), top = 70 + Math.floor(hash(x, 2, sd) * 50), peak = hash(x, 3, sd);
      rect(x, top, w, A.G - top, (i, j) => 0.1 + 0.02 * hash(i >> 1, j >> 1, 4), M_STONE, 0);
      if (peak < 0.45) poly([[x - 1, top], [x + w / 2, top - 5 - w * 0.35], [x + w + 1, top]], 0.11, M_STONE, 0);
      else if (peak > 0.85) { rect(x + Math.floor(w / 2) - 1, top - 14, 3, 14, 0.12, M_STONE, 0); poly([[x + w / 2 - 2, top - 14], [x + w / 2, top - 22], [x + w / 2 + 2, top - 14]], 0.12, M_STONE, 0); }
      for (let j = top + 4; j < A.G; j += 6) for (let i = x + 2; i < x + w - 1; i += 4) if (hash(i, j, sd + 9) < 0.04) put(i, j, 0.6, M_LOOT, 1);
      x += w + (hash(x, 4, sd) < 0.3 ? 1 : 0);
    }
  }
}
// the Defiled Cathedral: two towers with slate spires, crimson glass, the great doors ajar on crimson dark
function aCathedral(L) {
  const cx = 167, x0 = 129, x1 = 205, G = A.G;
  const mas = masonry(x0, 0, 76, G, 131, { hmin: 3, hmax: 4, lmin: 5, lmax: 9, joint: 0.16, hi: 0.08 });
  // the nave front and its gable
  rect(149, 52, 36, G - 52, (x, y) => 0.36 + mas(x, y) * 0.7 + 0.04 * (1 - y / G), M_STONE, 0);
  poly([[147, 58], [cx, 30], [187, 58]], (x, y) => 0.4 + mas(x, y) * 0.6, M_STONE, 0);
  line(147, 58, cx, 30, 0.62, M_STONE, 0); line(cx, 30, 187, 58, 0.22, M_STONE, 0);
  // the towers: lit left, shaded right, stepped buttresses
  for (const [tx, v] of [[x0, 0.44], [185, 0.3]]) {
    rect(tx, 24, 20, G - 24, (x, y) => v + mas(x, y) * 0.7 + (x === tx ? 0.12 : x === tx + 19 ? -0.1 : 0), M_STONE, 0);
    for (const yy of [60, 100, 140]) { rect(tx - 1, yy, 22, 2, v + 0.18, M_STONE, 0); rect(tx - 1, yy + 2, 22, 1, 0.1, M_STONE, 0); }
    // the belfry: an open pointed arch with the bell in dark
    rect(tx + 6, 30, 8, 14, 0.04, M_DUSK, 0); poly([[tx + 6, 30], [tx + 10, 25], [tx + 14, 30]], 0.04, M_DUSK, 0); ellipse(tx + 10, 36, 2, 2, 0.4, M_UMBER, 0);
    // two tall lancets of crimson glass
    for (const [ly, lh] of [[68, 26], [108, 26]]) {
      rect(tx + 6, ly, 8, lh, (x, y) => (x === tx + 10 ? 0.25 : 0.66 + 0.25 * (1 - (y - ly) / lh) - (y % 6 === 0 ? 0.25 : 0)), M_DANGER, 1);
      poly([[tx + 6, ly], [tx + 10, ly - 5], [tx + 14, ly]], 0.75, M_DANGER, 1); line(tx + 5, ly + lh, tx + 5, ly - 1, 0.14, M_STONE, 0); line(tx + 14, ly + lh, tx + 14, ly - 1, 0.14, M_STONE, 0);
      tl(tx + 10, ly + lh / 2, 26, 0.4, LOREC.crimson);
    }
    // the spire: slate courses, a cross gone crooked
    const sh = shingles(140 + tx, { ch: 3, tw: 3 });
    poly([[tx - 1, 24], [tx + 10, -14], [tx + 21, 24]], (x, y) => (x < tx + 10 ? 0.32 : 0.16) + sh(x, y) * 0.8, M_STONE, 0);
    for (const px of [tx - 1, tx + 19]) { rect(px, 16, 2, 8, 0.4, M_STONE, 0); put(px, 15, 0.5, M_STONE, 0); }
    // a gargoyle leaning out at the corner
    const gx = tx === x0 ? tx - 3 : tx + 20; rect(gx, 58, 3, 2, 0.3, M_STONE, 0); put(tx === x0 ? gx - 1 : gx + 3, 57, 0.35, M_STONE, 0);
  }
  // the rose window
  for (let y = 60; y <= 92; y++) for (let x = 151; x <= 183; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - 76), a = Math.atan2(y + 0.5 - 76, x + 0.5 - cx);
    if (d > 14) continue;
    if (d > 12) put(x, y, d > 13 ? 0.18 : 0.62, M_STONE, 0);
    else if (d < 2.5) put(x, y, 0.95, M_LOOT, 1);
    else if (Math.abs(Math.sin(a * 4)) < 0.16 || Math.abs(d - 7) < 0.6) put(x, y, 0.14, M_STONE, 0);
    else put(x, y, 0.55 + 0.35 * (1 - d / 12) + 0.08 * hash(x, y, 3), M_DANGER, 1);
  }
  tl(cx, 76, 40, 0.65, LOREC.crimson);
  // the great door: archivolts, iron-bound leaves ajar, crimson dark between them
  const dx0 = 153, dx1 = 181, spring = 150, foot = 182;
  for (let k = 3; k >= 0; k--) {
    const hw = (dx1 - dx0) / 2 + k * 2, top = spring - 14 - k * 2;
    for (let y = top; y < foot; y++) for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      if (y < spring) { const r = hw * 1.7, ox = x + 0.5 < cx ? cx + hw - r : cx - hw + r; if (Math.hypot(x + 0.5 - ox, y + 0.5 - spring) > r) continue; }
      put(x, y, k === 0 ? 0.03 : 0.22 + k * 0.08 + (x < cx ? 0.06 : -0.04), k === 0 ? M_DANGER : M_STONE, 0);
    }
  }
  // the leaves, open a hand's width
  for (const [lx0, lx1, v] of [[154, 164, 0.3], [170, 180, 0.22]]) {
    for (let y = 140; y < foot; y++) for (let x = lx0; x <= lx1; x++) {
      if (y < spring) { const r = 14 * 1.7, ox = x + 0.5 < cx ? cx + 14 - r : cx - 14 + r; if (Math.hypot(x + 0.5 - ox, y + 0.5 - spring) > r) continue; }
      put(x, y, v + ((x - lx0) % 3 === 0 ? -0.06 : 0) + (y % 9 === 0 ? 0.14 : 0), M_UMBER, 0);
    }
  }
  rect(165, 138, 4, foot - 138, (x, y) => 0.55 + 0.3 * hash(x, y, 2), M_DANGER, 1); tl(cx, 170, 30, 0.7, LOREC.crimson);
  // the steps up to it
  [[60, 4], [52, 4], [44, 4], [36, 4]].reduce((y, [w, h]) => { rect(cx - w / 2, y - h, w, h, (x, yy) => (yy === y - h ? 0.6 : 0.3) - (x > cx ? 0.05 : 0) + 0.03 * hash(x, yy, 8), M_STONE, 0); return y - h; }, G);
  // defiled: a torn crimson banner over the door, claw marks, an empty niche where a saint stood
  for (let y = 112; y < 132; y++) for (let x = 160; x <= 174; x++) { if (y > 124 && hash(x, 3, 9) < (y - 124) / 8) continue; put(x, y, 0.5 - (x - 160) * 0.02 + ((x - 160) % 4 === 0 ? -0.12 : 0), M_DANGER, 0); }
  brokenHalo(167, 119, 3, 0.9, M_UMBER, 0, { w: 1, gap: 0.9 });
  for (const [sx, sy] of [[188, 150], [192, 154], [135, 160]]) for (let k = 0; k < 7; k++) put(sx + k, sy + k + (k >> 1), 0.08, M_STONE, 0);
}
// the homes: rooms stacked on the shops, jutting and set back, mismatched materials, laundry, few lights (dim on purpose)
function aWarren(xa, xb, sd) {
  const MATS = [[M_STONE, 0.22], [M_DUSK, 0.24], [M_UMBER, 0.3], [M_STONE, 0.18], [M_UMBER, 0.21], [M_MOSS, 0.2]];
  let x = xa;
  const tops = [];
  while (x < xb) {
    const w = Math.min(xb - x, 9 + Math.floor(hash(x, 1, sd) * 10));
    let y = A.top, k = 0, jut = 0;
    const top = 44 + Math.floor(hash(x, 2, sd) * 44);
    while (y > top) {
      const h = 9 + Math.floor(hash(x, 10 + k, sd) * 6), [m, v0] = MATS[Math.floor(hash(x, 20 + k, sd) * MATS.length)];
      jut = hash(x, 30 + k, sd) < 0.35 ? (hash(x, 40 + k, sd) < 0.5 ? -1 : 1) : 0;
      const rx = x + jut, rw = w - (hash(x, 50 + k, sd) < 0.3 ? 2 : 0), ry = y - h;
      const tex = m === M_DUSK ? masonry(rx, ry, rw, h, sd + k, { hmin: 2, hmax: 2, lmin: 3, lmax: 4, joint: 0.12 }) : m === M_UMBER && v0 < 0.35 ? vplanks(sd + k, 2) : plaster(sd + k);
      rect(rx, ry, rw, h, (i, j) => v0 + tex(i, j) * 0.6 + (i === rx ? 0.06 : 0) + (j === ry ? 0.05 : 0) - (j === y - 1 ? 0.08 : 0), m, 0);
      // windows: small, a few lit
      for (let wx = rx + 2; wx < rx + rw - 2; wx += 5) if (hash(wx, ry, sd) < 0.7) frameWin(wx, ry + 3, 2, 3, hash(wx, ry, sd + 3) < 0.12, { r: 8, i: 0.16, v: 0.7, mull: false });
      // a sill / a ledge, sometimes a balcony rail
      rect(rx - 1, y - 1, rw + 2, 1, 0.12, M_STONE, 0);
      if (hash(x, 60 + k, sd) < 0.18) for (let i = rx - 1; i < rx + rw + 1; i++) { put(i, ry + h - 3, 0.3, M_STONE, 0); if (i % 2 === 0) put(i, ry + h - 2, 0.25, M_STONE, 0); }
      y = ry; k++;
    }
    // the top: a slate pent roof, or a flat roof with a water butt and a shed
    if (hash(x, 70, sd) < 0.6) { const dir = hash(x, 71, sd) < 0.5; poly(dir ? [[x - 1, y], [x + w + 1, y], [x + w + 1, y - 5]] : [[x - 1, y], [x - 1, y - 5], [x + w + 1, y]], (i, j) => 0.2 + shingles(sd)(i, j) * 0.6, M_STONE, 0); }
    else { rect(x, y - 1, w, 1, 0.2, M_STONE, 0); if (w > 9) { ellipse(x + 3, y - 3, 2, 2, 0.3, M_UMBER, 0); rect(x + w - 6, y - 5, 5, 4, 0.24, M_UMBER, 0); } }
    if (hash(x, 72, sd) < 0.3) { rect(x + w - 3, y - 7, 2, 7, 0.26, M_DUSK, 0); CHIMS.push([x + w - 2, y - 8]); }
    tops.push([x, w, y]);
    x += w + (hash(x, 5, sd) < 0.4 ? 1 : 0);
  }
  // laundry strung between the stacks
  for (let k = 0; k + 1 < tops.length; k += 2) {
    const [xa1, wa] = tops[k], ly = A.top - 14 - Math.floor(hash(k, 1, sd) * 40), xs = xa1 + 2, xe = Math.min(xa1 + wa + 14, xb - 2);
    for (let xx = xs; xx < xe; xx++) { const yy = ly + Math.round(Math.sin((xx - xs) / (xe - xs) * Math.PI) * 2); put(xx, yy, 0.4, M_UMBER, 0); if ((xx - xs) % 4 === 1 && hash(xx, k, sd) < 0.7) { const cm = [M_DANGER, M_MOSS, M_UMBER, M_MAGIC][(xx + k) % 4]; rect(xx, yy + 1, 2, 3, cm === M_UMBER ? 0.7 : 0.45, cm, 0); } }
  }
}

// ---------------------------------------------------------------- the eight shopfronts, one frame each (30 x 58)

// ---------------------------------------------------------------- the eight buildings: one frame each, 58 x 38
const FW = 58, FH = 38;
function aWalls(x0, y0, wall, v, sd, o = {}) {   // walls, two pilasters, a cornice, a plinth
  const tex = o.wood ? clapboard(sd, 3) : o.plaster ? plaster(sd) : masonry(x0, y0, FW, FH, sd, { hmin: 3, hmax: 4, lmin: 4, lmax: 8, joint: 0.16 });
  rect(x0, y0, FW, FH, (x, y) => v + tex(x, y) * 0.7 + 0.04 * (1 - (y - y0) / FH), wall, 0);
  rect(x0, y0, 2, FH, (x, y) => (x === x0 ? 0.56 : 0.42) + 0.04 * hash(x, y >> 2, 2), M_STONE, 0);
  rect(x0 + FW - 2, y0, 2, FH, (x, y) => (x === x0 + FW - 2 ? 0.3 : 0.2) + 0.04 * hash(x, y >> 2, 2), M_STONE, 0);
  rect(x0, y0 + FH - 2, FW, 2, 0.18, M_STONE, 0);
}
function aSign(x, y, mark) { rectI(x, y, 9, 9, P.void); rectI(x + 1, y + 1, 7, 7, P.u2); sprite(x + 1, y + 1, MARK[mark], { O: 'u6', Y: 'gold', X: 'arcane', M: 'moon', u: 'u4' }); }
function aDoor(x, y, w, h, o = {}) {   // a deep door, round or pointed head, light inside
  rect(x - 1, y - 1, w + 2, h + 1, 0.04, M_DUSK, 0);
  if (o.pointed) poly([[x - 1, y], [x + w / 2, y - w / 2 - 1], [x + w + 1, y]], 0.04, M_DUSK, 0); else ellipse(x + w / 2, y, w / 2 + 1, 3, 0.04, M_DUSK, 0);
  glowR(x, y, w, h, o.v ?? 0.7, o.mat ?? M_LOOT); tl(x + w / 2, y + h * 0.6, o.r ?? 20, o.i ?? 0.45, o.c ?? WARMC);
}

function aAppraiser(x0, y0) {   // the Eye: an iron eye-socket set in violet slate over the door, star banners, a crystal ball
  aWalls(x0, y0, M_DUSK, 0.34, 21);
  const cx = x0 + 29, cy = y0 + 13;
  for (let y = cy - 11; y <= cy + 11; y++) for (let x = cx - 17; x <= cx + 17; x++) {
    const e = Math.hypot((x + 0.5 - cx) / 16, (y + 0.5 - cy) / 10); if (e > 1) continue;
    put(x, y, e > 0.76 ? (y < cy ? 0.7 : 0.34) - (x > cx ? 0.12 : 0) + ((x * 5 + y) % 4 === 0 ? 0.1 : 0) : 0.1, M_STONE, 0);
  }
  ellipse(cx, cy, 6, 6, (x, y) => 0.42 + 0.55 * (1 - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / 6), M_MAGIC, 1);
  rect(cx, cy - 5, 1, 10, 0.02, M_DUSK, 1); put(cx - 2, cy - 3, 1, M_STONE, 1); put(cx - 3, cy - 2, 0.9, M_STONE, 1);
  for (let k = -3; k <= 3; k++) { const lx = cx + k * 5; line(lx, cy - 9, lx + k, cy - 13 - (3 - Math.abs(k)), 0.6, M_STONE, 0); }
  tl(cx, cy, 34, 0.65, VIOLETC);
  aDoor(cx - 4, y0 + 27, 8, 10, { mat: M_MAGIC, v: 0.6, c: VIOLETC });
  // bays: a crystal ball, a shelf of curios; star banners
  for (const bx of [x0 + 5, x0 + 43]) { rect(bx - 1, y0 + 23, 12, 10, 0.05, M_DUSK, 0); glowR(bx, y0 + 24, 10, 8, 0.5, M_MAGIC); }
  ellipse(x0 + 10, y0 + 28, 3, 3, (x, y) => (Math.hypot(x - x0 - 9, y - y0 - 27) < 1.5 ? 1 : 0.75), M_MAGIC, 1);
  for (let k = 0; k < 4; k++) rect(x0 + 44 + k * 2, y0 + 27 - (k % 2), 1, 3, 0.85, [M_LOOT, M_MOSS, M_DANGER, M_MAGIC][k], 1);
  for (const bx of [x0 + 3, x0 + 53]) for (let j = 0; j < 9; j++) { put(bx, y0 + 2 + j, 0.4, M_DUSK, 0); put(bx + 1, y0 + 2 + j, 0.32, M_DUSK, 0); if (j === 3) put(bx, y0 + 5, 0.95, M_LOOT, 1); }
}
function aMerchant(x0, y0) {   // a shop in a fallen great helm: its cross-shaped visor is the counter, a striped stall beside it
  aWalls(x0, y0, M_UMBER, 0.34, 22, { wood: true });
  // the helm, standing in the front: a riveted iron bucket, the T of the visor open and lit, the merchant in it
  const hx = x0 + 3, hw = 30, top = y0 - 4;
  for (let y = top; y < y0 + FH - 2; y++) for (let x = hx; x < hx + hw; x++) {
    const u = (x + 0.5 - hx) / hw, r = y - top < 6 ? Math.sqrt(1 - ((6 - (y - top)) / 6) ** 2) : 1; if (Math.abs(u - 0.5) > 0.5 * r) continue;
    put(x, y, 0.52 - (u - 0.3) * 0.42 + (Math.abs(x + 0.5 - hx - hw / 2) < 1.2 ? 0.14 : 0) + ((x + y * 3) % 9 === 0 ? 0.04 : 0), M_STONE, 0);
  }
  rivetRow(hx + 2, top + 9, hx + hw - 3, 3, 0.78); rivetRow(hx + 2, y0 + 30, hx + hw - 3, 3, 0.78);
  rect(hx + 4, top + 12, hw - 8, 5, 0.04, M_DUSK, 0); rect(hx + hw / 2 - 3, top + 12, 6, 20, 0.04, M_DUSK, 0);
  glowR(hx + 5, top + 13, hw - 10, 3, 0.85); glowR(hx + hw / 2 - 2, top + 13, 4, 18, 0.62); tl(hx + hw / 2, top + 18, 26, 0.55, WARMC);
  rect(hx + hw / 2 - 1, top + 21, 3, 3, 0.68, M_UMBER, 0); put(hx + hw / 2 - 1, top + 20, 0.4, M_UMBER, 0); put(hx + hw / 2, top + 20, 0.4, M_UMBER, 0);
  for (let k = 0; k < 6; k++) put(hx + 6 + k * 3, top + 15, 0.95, [M_MAGIC, M_DANGER, M_MOSS][k % 3], 1);
  rustPatch(hx + 2, top + 20, 8, 8, 411, 0.6);
  // the stall: red and bone awning, a counter of potions and fruit, crates
  const sx = x0 + 35;
  for (let y = y0 + 6; y <= y0 + 11; y++) for (let x = sx; x < x0 + 56; x++) { if (y === y0 + 11 && (x - sx) % 4 === 0) continue; const s = Math.floor((x - sx) / 4) % 2; put(x, y, s ? 0.55 - (y - y0 - 6) * 0.03 : 0.78 - (y - y0 - 6) * 0.04, s ? M_DANGER : M_UMBER, 0); }
  rect(sx + 1, y0 + 12, 19, 12, 0.05, M_DUSK, 0); glowR(sx + 2, y0 + 13, 17, 10, 0.5);
  for (let bx = sx + 3; bx < sx + 19; bx += 2) rect(bx, y0 + 15, 1, 2, 0.85, [M_MAGIC, M_DANGER, M_MOSS, M_LOOT][bx % 4], 1);
  rect(sx, y0 + 24, 21, 2, 0.58, M_UMBER, 0); rect(sx, y0 + 26, 21, 10, 0.3, M_UMBER, 0);
  for (let bx = sx + 2; bx < sx + 19; bx += 3) ellipse(bx, y0 + 23, 1, 1, 0.7, [M_MOSS, M_LOOT, M_DANGER][bx % 3], 0);
  aSign(x0 + 44, y0 - 1, 'scales');
}
function aAuction(x0, y0) {   // a pale columned hall under a fallen wing of iron feathers, a gold coin, lots glowing in rarity colours
  aWalls(x0, y0, M_UMBER, 0.6, 23);
  rect(x0 + 3, y0 + 9, 52, 27, 0.05, M_DUSK, 0);
  for (const [px, m, rv] of [[x0 + 14, M_MAGIC, 0.78], [x0 + 29, M_LOOT, 0.95], [x0 + 44, M_DANGER, 0.72]]) { rect(px - 3, y0 + 27, 7, 9, 0.6, M_UMBER, 0); rect(px - 2, y0 + 27, 5, 1, 0.8, M_UMBER, 0); rect(px - 1, y0 + 22, 3, 4, rv, m, 1); put(px, y0 + 21, 1, m, 1); tl(px, y0 + 24, 18, 0.5, m === M_MAGIC ? VIOLETC : m === M_LOOT ? WARMC : LOREC.crimson); }
  for (const cx of [x0 + 3, x0 + 20, x0 + 36, x0 + 52]) rect(cx, y0 + 9, 3, 27, (x, y) => (x === cx ? 0.88 : x === cx + 1 ? 0.7 : 0.46) - (y % 3 === 0 ? 0.04 : 0), M_UMBER, 0);
  rect(x0, y0 + 6, FW, 3, (x, y) => (y === y0 + 6 ? 0.86 : 0.6) - (x - x0) * 0.004, M_UMBER, 0);
  ellipse(x0 + 29, y0 + 3, 4, 4, (x, y) => (Math.hypot(x - x0 - 28, y - y0 - 2) < 2.2 ? 1 : 0.8), M_LOOT, 1); tl(x0 + 29, y0 + 3, 20, 0.5, WARMC);
  // the wing: long iron feathers down over the hall's top from its shoulder at the left
  for (let r = 0; r < 3; r++) for (let f = 0; f < 13; f++) {
    const fx = x0 - 3 + f * 4.6, fy = y0 - 5 + r * 3 + (f > 6 ? (f - 6) * 0.7 : 0), len = 8 - r * 2 + (f % 3);
    for (let s = 0; s < len; s++) { if (Math.abs(fx + s * 0.5 - x0 - 29) < 5 && fy + s > y0 - 2) continue; for (let j = 0; j < 2; j++) put(Math.round(fx + s * 0.5), Math.round(fy + s + j), (r === 0 ? 0.6 : 0.46 - r * 0.06) + (j === 0 ? 0.12 : -0.08) - s * 0.012, M_STONE, 0); }
  }
  aSign(x0 + 3, y0 - 1, 'gavel');
}
function aForge(x0, y0) {   // the Salvage Forge: a breached breastplate is its furnace, fire in the breach; a bone chimney up through the town
  aWalls(x0, y0, M_STONE, 0.22, 24);
  const cx = x0 + 18;
  for (let y = y0 - 2; y <= y0 + 30; y++) for (let x = x0 + 2; x <= x0 + 34; x++) {
    const u = (x + 0.5 - cx) / 16, w2 = 1 - ((y - y0 + 2) / 36) ** 2 * 0.45; if (Math.abs(u) > w2) continue;
    put(x, y, 0.5 - u * 0.26 - (y - y0) * 0.004 + (Math.abs(x + 0.5 - cx) < 1 ? 0.16 : 0) + (Math.abs(u) > w2 - 0.08 ? -0.15 : 0), M_STONE, 0);
  }
  rivetRow(x0 + 6, y0 + 1, x0 + 31, 4, 0.8);
  for (let y = y0 + 6; y <= y0 + 30; y++) for (let x = x0 + 9; x <= x0 + 27; x++) {
    const d = Math.hypot((x + 0.5 - cx) / 8, (y + 0.5 - y0 - 20) / 11) + 0.35 * (hash(x, y, 33) - 0.5); if (d > 1) continue;
    put(x, y, d > 0.82 ? 0.08 : 0.6 + 0.38 * (1 - d), d > 0.82 ? M_DUSK : M_LOOT, d > 0.82 ? 0 : 1);
  }
  tl(cx, y0 + 20, 42, 0.95, FIREC);
  // the chimney: a stack of bone-iron vertebrae up past the gallery and the homes
  for (let y = 40; y < y0; y++) { const bx = x0 + 44, w = 6; for (let i = 0; i < w; i++) put(bx + i, y, (i < 2 ? 0.46 : 0.26) + (y % 6 === 0 ? -0.12 : y % 6 === 1 ? 0.08 : 0), M_STONE, 0); }
  rect(x0 + 43, 38, 8, 2, 0.5, M_STONE, 0); CHIMS.push([x0 + 47, 36]);
  // the anvil, the quench barrel, the heap of broken blades
  rect(x0 + 38, y0 + 25, 9, 2, 0.66, M_STONE, 0); rect(x0 + 40, y0 + 27, 4, 5, 0.38, M_STONE, 0); rect(x0 + 38, y0 + 32, 9, 2, 0.3, M_UMBER, 0);
  ellipse(x0 + 52, y0 + 31, 3, 4, 0.34, M_UMBER, 0); rect(x0 + 50, y0 + 28, 5, 1, 0.6, M_STONE, 0);
  for (let k = 0; k < 8; k++) line(x0 + 3 + k, y0 + 35 - (k % 2), x0 + 5 + k, y0 + 31 + (k % 3), 0.72, M_STONE, 0);
  aSign(x0 + 47, y0 + 6, 'anvil');
}
function aLibrary(x0, y0) {   // the angel's spine vaults it: vertebrae along the roof, tall cold-glass lancets, the book over the door
  aWalls(x0, y0, M_STONE, 0.32, 25);
  for (let k = 0; k < 5; k++) { const vx = x0 + 6 + k * 11.5; ellipse(vx, y0, 6, 4, (x) => 0.64 - (x - vx) * 0.05, M_STONE, 0); poly([[vx - 2, y0 - 3], [vx, y0 - 11 - (k === 2 ? 4 : 0)], [vx + 2, y0 - 3]], (x) => 0.68 - (x - vx) * 0.1, M_STONE, 0); }
  for (const lx of [x0 + 6, x0 + 14, x0 + 40, x0 + 48]) { rect(lx - 1, y0 + 6, 6, 22, 0.05, M_DUSK, 0); rect(lx, y0 + 8, 4, 20, (x, y) => (y % 5 === 0 ? 0.3 : 0.68), M_MAGIC, 1); poly([[lx, y0 + 8], [lx + 2, y0 + 5], [lx + 4, y0 + 8]], 0.6, M_MAGIC, 1); tl(lx + 2, y0 + 18, 16, 0.32, COLDC); }
  aDoor(x0 + 25, y0 + 22, 8, 14, { pointed: true });
  aSign(x0 + 25, y0 + 8, 'book');
}
function aTraining(x0, y0) {   // a yard behind a fence of the angel's iron feathers: dummies, targets, two sparring, the banner
  rect(x0, y0, FW, FH, (x, y) => 0.14 + 0.03 * hash(x, y, 2), M_UMBER, 0);
  // behind the fence: the dummies and targets standing up past it
  for (const dx of [8, 22]) { const bx = x0 + dx; rect(bx, y0 + 2, 3, 9, 0.7, M_UMBER, 0); rect(bx - 2, y0 + 5, 7, 1, 0.62, M_UMBER, 0); ellipse(bx + 1.5, y0, 2, 2, 0.75, M_UMBER, 0); }
  for (const dx of [38, 50]) { ellipse(x0 + dx, y0 + 4, 4, 4, (x, y) => [0.75, 0.55, 0.75, 0.5][Math.min(3, Math.floor(Math.hypot(x - x0 - dx + 0.5, y - y0 - 3.5) / 1.1))], M_DANGER, 0); rect(x0 + dx, y0 + 8, 1, 6, 0.4, M_UMBER, 0); }
  // the fence: tall iron feathers, pointed, overlapping
  for (let k = 0; k < 15; k++) { const fx = x0 + k * 4, top = y0 + 8 + (k % 2) * 2; for (let y = top; y < y0 + FH; y++) { const w = y < top + 3 ? 1 : 3; for (let i = 0; i < w; i++) put(fx + i + (w === 1 ? 1 : 0), y, (i === 0 ? 0.6 : i === 1 ? 0.45 : 0.26) - (y - top) * 0.004, M_STONE, 0); } }
  // the gate open in the middle: the yard's sand, two sparring
  rect(x0 + 22, y0 + 18, 14, 20, 0.12, M_UMBER, 0); rect(x0 + 22, y0 + 32, 14, 6, (x, y) => 0.42 + 0.06 * hash(x, y, 4), M_UMBER, 0);
  for (const tx of [x0 + 21, x0 + 36]) { rect(tx, y0 + 14, 1, 7, 0.4, M_UMBER, 0); put(tx, y0 + 13, 1, M_LOOT, 1); put(tx, y0 + 12, 0.9, M_LOOT, 1); tl(tx, y0 + 13, 18, 0.55, FIREC); }
  // the banner: crossed swords on crimson
  for (let y = y0 - 6; y < y0 + 10; y++) for (let x = x0 + 25; x <= x0 + 33; x++) { if (y > y0 + 5 && Math.abs(x - x0 - 29) < y - y0 - 5) continue; put(x, y, 0.55 - (x - x0 - 25) * 0.02, M_DANGER, 0); }
  line(x0 + 26, y0 - 3, x0 + 32, y0 + 4, 0.9, M_STONE, 0); line(x0 + 32, y0 - 3, x0 + 26, y0 + 4, 0.9, M_STONE, 0);
  rect(x0 + 24, y0 - 7, 11, 1, 0.5, M_UMBER, 0);
}
function aInn(x0, y0) {   // the Inn under a fallen pauldron: plate lames for its roof, half-timbered, warm windows, the tankard sign
  aWalls(x0, y0, M_UMBER, 0.64, 27, { plaster: true });
  for (const tx of [x0 + 2, x0 + 15, x0 + 29, x0 + 43, x0 + 55]) rect(tx, y0, 1, FH, 0.2, M_UMBER, 0);
  rect(x0 + 2, y0 + 16, 54, 1, 0.2, M_UMBER, 0); line(x0 + 3, y0 + 15, x0 + 14, y0 + 1, 0.2, M_UMBER, 0); line(x0 + 44, y0 + 1, x0 + 54, y0 + 15, 0.2, M_UMBER, 0);
  for (let k = 2; k >= 0; k--) {
    const top = y0 - 14 + k * 5, cx = x0 + 29;
    for (let y = top; y < top + 10; y++) for (let x = x0 - 3; x <= x0 + 60; x++) { const e = (x + 0.5 - cx) / 33, yy = top + e * e * 8; if (y < yy || y > yy + 6) continue; put(x, y, 0.52 - e * 0.2 - (y - yy) * 0.02 + (y - yy < 1 ? 0.16 : 0), M_STONE, 0); }
    rivetRow(x0 + 4, top + 4, x0 + 54, 6, 0.76);
  }
  frameWin(x0 + 6, y0 + 4, 6, 7, true, { r: 18 }); frameWin(x0 + 46, y0 + 4, 6, 7, true, { r: 18 });
  frameWin(x0 + 6, y0 + 21, 6, 7, true, { r: 18 }); frameWin(x0 + 46, y0 + 21, 6, 7, true, { r: 18 });
  aDoor(x0 + 25, y0 + 22, 8, 14, { v: 0.85, r: 26, i: 0.6 });
  frameWin(x0 + 26, y0 + 5, 6, 6, true, { r: 16 });
  rect(x0 + 35, y0 + 31, 9, 1, 0.45, M_UMBER, 0); put(x0 + 36, y0 + 32, 0.3, M_UMBER, 0); put(x0 + 42, y0 + 32, 0.3, M_UMBER, 0);
  ellipse(x0 + 16, y0 + 32, 2, 3, 0.36, M_UMBER, 0); ellipse(x0 + 20, y0 + 33, 2, 2, 0.32, M_UMBER, 0);
  aSign(x0 + 35, y0 + 18, 'tankard');
}
function aTreasury(x0, y0) {   // a vault crowned with the angel's blades, its door a round plate, the lock a broken halo
  aWalls(x0, y0, M_STONE, 0.4, 28);
  rect(x0, y0 + 2, FW, 2, 0.9, M_LOOT, 0); rect(x0, y0 + 34, FW, 1, 0.8, M_LOOT, 0);
  for (let k = 0; k < 11; k++) { const bx = x0 + 3 + k * 5, h = 8 + (k === 5 ? 8 : k % 2 ? 2 : 5); rect(bx, y0 + 1 - h, 2, h, (x) => (x === bx ? 0.86 : 0.5), M_STONE, 0); put(bx, y0 - h, 0.85, M_STONE, 0); rect(bx - 1, y0, 4, 1, 0.85, M_LOOT, 0); }
  const cx = x0 + 29, cy = y0 + 21;
  ellipse(cx, cy, 12, 12, 0.05, M_DUSK, 0); ellipse(cx, cy, 11, 11, (x, y) => 0.52 - (x - cx) * 0.02 - (y - cy) * 0.02, M_STONE, 0);
  for (let a = 0; a < 16; a++) put(Math.round(cx + Math.cos(a / 16 * 6.283) * 9), Math.round(cy + Math.sin(a / 16 * 6.283) * 9), 0.86, M_STONE, 0);
  brokenHalo(cx, cy, 5, 0.95, M_LOOT, 0, { w: 1, gap: 0.8 });
  for (const bx of [x0 + 6, x0 + 44]) { rect(bx, y0 + 12, 8, 14, 0.05, M_DUSK, 0); for (let k = 0; k < 3; k++) rect(bx + 1, y0 + 14 + k * 4, 6, 3, 0.75, M_LOOT, 0); }
  aSign(x0 + 3, y0 + 26, 'coin');
}
const A_DRAW = { appraiser: aAppraiser, merchant: aMerchant, auction: aAuction, forge: aForge, library: aLibrary, training: aTraining, inn: aInn, treasury: aTreasury };
const aBox = (sp) => [A.sx[sp.col], sp.kind === 'plot' ? A.py : A.sy];

// the gallery: a stone deck on corbels over the shops, an iron rail; a stair up beside the cathedral
function aDeck() {
  for (const [xa, xb] of [[0, 129], [205, 334]]) {
    rect(xa, A.deck, xb - xa, 2, (x) => 0.6 - (x % 7 === 0 ? 0.1 : 0), M_STONE, 0);
    rect(xa, A.deck + 2, xb - xa, 3, (x, y) => 0.3 + 0.04 * hash(x >> 2, y, 3) - (x % 7 === 0 ? 0.08 : 0), M_STONE, 0);
    for (let x = xa + 3; x < xb; x += 9) { rect(x, A.deck + 5, 3, 1, 0.34, M_STONE, 0); put(x + 1, A.deck + 6, 0.24, M_STONE, 0); }
    rect(xa, A.deck + 5, xb - xa, 1, 0.06, M_DUSK, 0);
    // the rail
    rect(xa, A.deck - 6, xb - xa, 1, 0.5, M_STONE, 0);
    for (let x = xa + 1; x < xb; x += 3) rect(x, A.deck - 5, 1, 5, 0.34, M_STONE, 0);
  }
  // stairs from the street up to the gallery, in the gaps beside the cathedral
  for (const [sx, d] of [[120, 1], [205, -1]]) {
    rect(sx, A.deck, 9, A.G - A.deck, 0.05, M_DUSK, 0);
    for (let k = 0; k < 11; k++) { const y = A.G - 4 - k * 4, x = d > 0 ? sx + (k % 2 ? 4 : 0) : sx + (k % 2 ? 0 : 4); rect(x, y, 5, 1, 0.5, M_STONE, 0); rect(x, y + 1, 5, 1, 0.22, M_STONE, 0); }
  }
}
// the street: cobbles foreshortened, wet; the square before the cathedral in flagstones; the kerb
function aStreet() {
  for (let y = A.G; y < A.curb; y++) {
    const d = (y - A.G) / (A.curb - A.G), ch = 2 + Math.floor(d * 4), row = Math.floor(Math.pow(y - A.G, 0.8)), cw = 5 + Math.floor(d * 6);
    for (let x = 0; x < W; x++) {
      const sq = Math.abs(x - 167) < 46 - (1 - d) * 8, off = (row * 3) % cw, lx = (x + off) % cw, ly = (y - A.G) % ch;
      let v = (sq ? 0.4 : 0.27) + 0.06 * (hash(Math.floor((x + off) / cw), row, sq ? 7 : 8) - 0.5) + d * 0.04;
      if (lx === 0 || ly === 0) v -= 0.12; else if (ly === 1) v += 0.04;
      if (fbm(x * 0.08, y * 0.3, 77) > 0.64) v = 0.12 + 0.05 * hash(x, y, 5);
      put(x, y, v, sq ? M_UMBER : M_STONE, 0);
    }
  }
  rect(0, A.G, W, 1, 0.1, M_STONE, 0);
  rect(0, A.curb, W, 1, 0.66, M_STONE, 0); rect(0, A.curb + 1, W, H - A.curb - 1, (x, y) => 0.3 + 0.05 * hash(x >> 3, y, 3) - ((x % 11) === 0 ? 0.1 : 0), M_STONE, 0);
}
// the saint on the square: an iron angel on a stepped plinth, wings raised, head bowed, the gilded broken halo
function aSaint(cx, by) {
  [[30, 2], [24, 2], [16, 8]].reduce((y, [w, h], k) => { rect(cx - w / 2, y - h, w, h, (x, yy) => (yy === y - h ? 0.7 : 0.42) - (x - cx) * 0.008 - (k === 2 && yy === y - 4 && (x - cx) % 2 ? 0.14 : 0), M_STONE, 0); return y - h; }, by);
  const fy = by - 12;
  for (const d of [-1, 1]) for (let k = 0; k < 8; k++) { const bx = cx + d * (2 + k), top = fy - 27 + (k < 4 ? -k : k - 7) + (k > 5 ? 4 : 0), bot = fy - 9 + k; for (let y = top; y < bot; y++) put(bx, y, d < 0 ? 0.74 - k * 0.03 - (y % 3 === 0 ? 0.1 : 0) : 0.36 - k * 0.02 - (y % 3 === 0 ? 0.06 : 0), M_STONE, 0); }
  for (let y = fy - 16; y <= fy; y++) { const hw = 2 + (y - fy + 16) * 0.2; for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) put(x, y, 0.26 + 0.56 * clamp(0.6 - 0.8 * (x + 0.5 - cx) / hw) - ((x + y) % 5 === 0 && y > fy - 9 ? 0.1 : 0), M_STONE, 0); }
  put(cx - 1, fy - 13, 0.95, M_STONE, 0); put(cx, fy - 13, 0.8, M_STONE, 0); put(cx - 1, fy - 12, 0.85, M_STONE, 0);
  ellipse(cx - 0.5, fy - 19, 2.5, 3, (x) => (x < cx ? 0.8 : 0.4), M_STONE, 0); put(cx, fy - 18, 0.1, M_STONE, 0);
  brokenHalo(cx - 0.5, fy - 20, 5, 1, M_LOOT, 0, { w: 1, gap: 0.9, bigSpark: true });
  rustPatch(cx - 2, fy - 9, 5, 7, 561, 0.6);
  loreCandles(cx - 13, by - 2, 4, 2); loreCandles(cx + 7, by - 2, 4, 2);
  tl(cx, by - 4, 28, 0.65, WARMC); tl(cx - 6, fy - 24, 18, 0.35, COLDC); tl(cx, fy - 21, 12, 0.4, LOREC.crimson);
  for (const bx of [cx - 26, cx + 26]) { rect(bx - 1, by - 8, 3, 8, 0.3, M_STONE, 0); rect(bx - 2, by - 10, 5, 2, 0.42, M_STONE, 0); glowR(bx - 1, by - 12, 3, 2, 1); tl(bx, by - 12, 32, 0.8, FIREC); A_REFL.push([bx, by - 10, 10]); }
}

function buildA(L) {
  A_REFL.length = 0; L.noShadow = true;
  aSky(); aFarCity(); aRibs();
  tagged(L, 9, () => aCathedral(L));
  aWarren(0, 129, 3); aWarren(205, 334, 4);
  aDeck();
  for (const sp of A_SPOTS) {
    if (sp.kind === 'gate') continue;
    const [x0, y0] = aBox(sp), fn = () => A_DRAW[sp.id](x0, y0);
    tagged(L, A_SPOTS.indexOf(sp) + 1, sp.kind === 'plot' && !sp.lv ? () => planify(L, fn) : fn);
  }
  // the rail runs in front of the plots' feet; dark alleys between the shops; lanterns on brackets
  for (const [xa, xb] of [[0, 120], [214, 334]]) { rect(xa, A.deck - 6, xb - xa, 1, 0.5, M_STONE, 0); for (let x = xa + 1; x < xb; x += 3) rect(x, A.deck - 5, 1, 5, 0.34, M_STONE, 0); }
  for (const x of [60, 273]) { rect(x, A.sy, 2, A.G - A.sy, 0.03, M_DUSK, 0); rect(x, A.py, 2, A.deck - A.py, 0.03, M_DUSK, 0); }
  for (const [x, y] of [[60, A.sy + 6], [272, A.sy + 6], [60, A.py + 8], [272, A.py + 8]]) { const [lx, ly] = hangLantern(x, y, { dir: 1 }); if (y > A.deck) A_REFL.push([lx, ly, 12]); }
  aStreet(); aSaint(167, 220);
  for (const sp of A_SPOTS) if (sp.kind === 'service') A_REFL.push([A.sx[sp.col] + 29, A.G - 4, 9]);
  return A_SPOTS;
}
// people: adventurers (the players) on the square and the cathedral steps, townsfolk along the street and the gallery
const A_CROWD = [[150, 186, 'knight'], [156, 182, 'mage'], [178, 182, 'cleric'], [184, 186, 'rogue'], [136, 206, 'knight'], [142, 210, 'cleric'], [192, 205, 'mage'], [198, 211, 'archer'], [128, 216, 'rogue'], [206, 216, 'knight'], [146, 196, 'guard'], [188, 196, 'guard'], [96, A.deck, 'folkB'], [100, A.deck, 'folkA'], [240, A.deck, 'bard'], [245, A.deck, 'folkC'], [249, A.deck, 'folkA']];
const A_WALK = Array.from({ length: 18 }, (_, k) => ({ y: k < 14 ? 203 + (k % 5) * 3 : A.deck, off: hash(k, 1, 7) * 400, sp: (8 + hash(k, 2, 7) * 9) * (k % 2 ? 1 : -1), kind: ['folkA', 'folkB', 'folkC', 'knight', 'mage', 'folkA', 'rogue', 'cleric'][k % 8], lantern: k % 4 === 1 }));
function frameA(F, t, lights, L, o) {
  for (const [lx, ly, len] of A_REFL) for (let j = 2; j < len + 8; j++) { const y = Math.max(ly + j, A.G + 1 + j - 2), x = lx + Math.round(Math.sin(t * 3 + j * 0.9 + lx) * 0.7); if (y >= A.curb) break; if (BAYER8[((y & 7) << 3) | (x & 7)] < (1 - j / (len + 8)) * 0.75) put(x, y, 0.8 - j * 0.02, M_UMBER, 1); }
  for (let k = 0; k < CHIMS.length; k++) smoke(CHIMS[k][0], CHIMS[k][1], t, k, 14);
  for (let k = 0; k < 7; k++) { const q = (t * 0.7 + k / 7) % 1, x = 322 + Math.round(Math.sin(k * 3 + t * 4) * 2 + q * 4), y = 36 - Math.round(q * 22); put(x, y, 1 - q * 0.4, M_LOOT, 1); }
  const people = [];
  for (const [x, y, kind] of A_CROWD) people.push([x + Math.round(Math.sin(t * 0.6 + x) * 1.5), y, kind, 0, x < 167 ? 1 : -1, {}]);
  for (const w of A_WALK) {
    let x = ((w.off + t * w.sp) % 380 + 380) % 380 - 20;
    if (w.y === A.deck) { x = ((w.off + t * w.sp) % 240 + 240) % 240; x = x < 120 ? x : x + 94; if (x > 118 && x < 216) continue; }
    else if (x > 118 && x < 216 && w.y < 212) continue;
    people.push([x, w.y, w.kind, 1, Math.sign(w.sp), { lantern: w.lantern, lights }]);
  }
  people.sort((a, b) => a[1] - b[1]);
  for (const [x, y, kind, walk, face, oo] of people) { DXV = 0; TAG = 1; folk(x, y, kind, t, walk, face, oo); TAG = 0; }
  rainFx(F, t, 300, (x, y) => y > A.G && y < A.curb);
  const hot = o.hover ?? 'training', hk = A_SPOTS.findIndex((s) => s.id === hot) + 1;
  halo(L, hk, t, hot === 'portal' ? M_DANGER : M_LOOT);
  for (const sp of A_SPOTS) {
    const plot = sp.kind === 'plot';
    if (sp.kind === 'gate') { plaque(sp.name, 167, A.curb + 1, { hot: hot === 'portal', red: true }); continue; }
    const cx = A.sx[sp.col] + 29;
    plaque(sp.name, cx, plot ? A.deck - 9 : A.curb + 1, { hot: sp.id === hot, pips: plot ? sp.lv : null, plan: plot && !sp.lv });
  }
  text('Ravenhold', 4, 3, 'tiny', P.u6, { shadow: P.void });
  const hs = A_SPOTS[hk - 1];
  if (hs && hs.kind !== 'gate') { const [x0, y0] = aBox(hs); tipBox(x0 + 29, y0 - 14, hs.name, [['Level 1: Attack +10%.', P.u5], ['Upgrade: Attack +18%.', P.u6], ['600 gold and 14 Souls, 15 min', P.gold]], { center: true, above: true }); }
}
MOCKS.A = (t, o) => runMock('A', buildA, frameA, t, o);
