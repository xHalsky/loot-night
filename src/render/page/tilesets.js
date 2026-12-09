// ---------------------------------------------------------------------------------------------------------------
// The first biome's three looks (#215; Paweł, 2026-11-30): the party comes in by the cathedral, so floor 1 is the
// cathedral's nave (above ground: pews, stained glass in the dark, candles); the floors under it are its basement
// (the crypt, tombed up: candles, cobwebs, burial shelves, chained dead; the set the testers walk most, so its layers
// are three times as long as the old crypt's); a boss floor is the basement's boss vault (the same stone and iron,
// but the crimson glows up from the cracks, cages and pikes: here it gets real). Each set has its own far hall, its
// own back wall (mid), its own floor, its own front layer, its own mist and light. dungeon.js draws whichever is in
// use (useTileset); the game picks it by floor (render/rpgView.ts tileset).
// ---------------------------------------------------------------------------------------------------------------
const TS_KEYS = ['far', 'mid', 'fore', 'flames', 'lamps', 'beams', 'farFlames', 'foreFlames', 'foreLamps', 'props', 'propP', 'forePillars',
  'floorFn', 'propFn', 'mist', 'ambient', 'tint', 'farGlass', 'midGlass', 'farFx', 'midFx'];
const TS_BUILT = {};
const CRIMSON = [1.7, 0.45, 0.55];
function useTileset(id) {
  if (DG.ts === id) return;
  if (!TS_BUILT[id]) TS_BUILT[id] = buildTileset(id);
  for (const k of TS_KEYS) DG[k] = TS_BUILT[id][k];
  DG.ts = id;
}
function buildTileset(id) {
  const keep = {}; for (const k of TS_KEYS) keep[k] = DG[k];
  for (const k of TS_KEYS) DG[k] = undefined;
  DG.forePillars = [];
  ({ basement: buildBasement, cathedral: buildCathedral, boss: buildBossVault, ossuary: buildOssuary, ossuaryBoss: buildOssuaryBoss, iron: buildIron, ironBoss: buildIronBoss })[id]();   // the second and third acts' sets: biomes.js (#313, #314)
  const out = {}; for (const k of TS_KEYS) out[k] = DG[k];
  for (const k of TS_KEYS) DG[k] = keep[k];
  return out;
}

// ---------------------------------------------------------------- shared bits
function wput(x, y, v, mat = MAT, emi = EMI) { put(((Math.round(x) % BW) + BW) % BW, y, v, mat, emi); }   // wraps round the layer's seam
function cobweb(x, y, r, dx, dy, v = 0.66) {   // a corner's web: threads fanning from the corner, sagging rings across them
  const N = 5;
  for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI / 2; for (let s = 0; s <= r; s++) { const px = x + dx * Math.cos(a) * s, py = y + dy * Math.sin(a) * s; if (s % 1 === 0) put(px, py, v * (1 - s / r * 0.4), M_STONE, 0); } }
  for (const rr of [r * 0.35, r * 0.6, r * 0.85]) for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI / 2, a1 = ((k + 1) / N) * Math.PI / 2;
    for (let q = 0; q <= 6; q++) { const a = a0 + (a1 - a0) * q / 6, sag = Math.sin((q / 6) * Math.PI) * rr * 0.12; put(x + dx * (Math.cos(a) * rr - Math.cos(a) * sag), y + dy * (Math.sin(a) * rr - Math.sin(a) * sag), v * 0.75, M_STONE, 0); }
  }
}
function chainV(x, y0, y1, v = 0.4, mat = M_STONE) {   // a hanging chain: links alternating face-on and edge-on
  for (let y = y0; y < y1; y++) { const k = (y - y0) % 4; if (k === 0 || k === 3) { put(x - 1, y, v * 0.8, mat); put(x + 1, y, v * 0.5, mat); } else put(x, y, k === 1 ? v : v * 0.6, mat); }
}
function shroud(x, y, w, h) {   // a body wrapped in a shroud, lying on a shelf (seen side on)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / (w - 1), bump = Math.abs(u - 0.12) < 0.1 ? 1 : Math.abs(u - 0.75) < 0.2 ? 0.6 : 0.3;
    if (j < h - Math.round(bump * h)) continue;
    put(x + i, y + j, 0.46 + 0.2 * (1 - j / h) - (i % 5 === 0 ? 0.1 : 0), M_UMBER, 0);
  }
}
function pewSide(x0, x1, y, mat = M_UMBER, d = 1) {   // a pew seen side on: backrest, seat, legs, carved ends
  for (let x = x0; x <= x1; x++) {
    for (let j = 0; j < 12; j++) put(x, y + j, (j === 0 ? 0.42 : j % 4 === 3 ? 0.12 : 0.24 + 0.04 * hash(x >> 3, j, 401)) * d, mat, 0);   // the backrest's boards
    put(x, y + 12, 0.48 * d, mat, 0); put(x, y + 13, 0.32 * d, mat, 0); put(x, y + 14, 0.14 * d, mat, 0);   // the seat's edge
  }
  for (const ex of [x0, x1]) {
    for (let j = -4; j < 28; j++) for (let i = -1; i <= 1; i++) put(ex + i, y + j, (i < 0 ? 0.44 : i > 0 ? 0.12 : 0.3) * d, mat, 0);   // the end
    ellipse(ex + 0.5, y - 5, 2.2, 2, 0.4 * d, mat, 0); put(ex, y - 6, 0.56 * d, mat, 0);   // its carved poppyhead
  }
  for (const lx of [x0 + 6, Math.round((x0 + x1) / 2), x1 - 6]) for (let j = 15; j < 28; j++) put(lx, y + j, 0.16 * d, mat, 0);   // the legs under the seat
}
function candleStand(x, y, h, flames, lamps, v = 0.4, light = 0.75) {   // a tall iron candle stand with three candles
  for (let j = 0; j < h; j++) put(x, y - j, j % 9 === 0 ? v + 0.15 : v, M_STONE, 0);
  line(x - 5, y, x + 5, y, v, M_STONE, 0); put(x - 6, y - 1, v, M_STONE, 0); put(x + 6, y - 1, v, M_STONE, 0);
  line(x - 6, y - h, x + 6, y - h, v + 0.1, M_STONE, 0);
  for (const ox of [-6, 0, 6]) { rect(x + ox, y - h - 5, 1, 5, 0.9, M_UMBER, 0); flames.push([x + ox, y - h - 5]); }
  lamps.push([x, y - h - 8, 70, light]);
}

// ---------------------------------------------------------------- the basement: the crypt, tombed up (floors 2 on)
function buildBasement() {
  MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  const FW = 990, MW = 1320, OW = 2100;
  // ---------- FAR: the catacomb hall beyond the arches: niches, coffins, a far stair, candles ----------
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = [];
  rect(0, 0, FW, 128, (x, y) => {
    const row = Math.floor(y / 6), off = (row & 1) * 6, bx = Math.floor((x + off) / 12) % (FW / 12);
    if (y % 6 === 5 || (x + off) % 12 === 11) return 0.05;
    return (0.11 + 0.08 * hash(bx, row, 3)) * lerp(0.45, 1, y / 128);
  });
  for (let k = 0; k < 15; k++) {
    const ax = 33 + k * 66, kind = k % 5;
    for (let y = 56; y < 128; y++) for (let x = ax - 18; x <= ax + 18; x++) {
      if (inPointed(x, y, ax, 84, 12)) put(x, y, kind === 3 ? 0.02 + 0.006 * (y - 56) : 0.02); else if (inPointed(x, y, ax, 84, 15)) put(x, y, 0.2);
    }
    if (kind === 1) { rect(ax - 8, 108, 16, 20, 0.16, M_UMBER); rect(ax - 9, 106, 18, 2, 0.24, M_UMBER); }          // a coffin in the niche
    else if (kind === 3) for (let s = 0; s < 6; s++) rect(ax - 10 + s, 124 - s * 4, 20 - s * 2, 1, 0.14 - s * 0.015);   // a stair going down
    else if (kind === 4) { bones(ax - 6, 125, 0.24); skull(ax - 2, 120, 0.24); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) if ((k + r + c) % 4) skull(ax - 9 + c * 13, 34 + r * 8, 0.18 + 0.06 * hash(k, r, c));
    rect(k * 66 - 3, 40, 6, 88, (x) => 0.13 + 0.08 * Math.sin(clamp((x - k * 66 + 3) / 6) * Math.PI));
    if (kind !== 3) { rect(ax - 1, 122, 1, 3, 0.5, M_UMBER); rect(ax + 2, 123, 1, 2, 0.5, M_UMBER); DG.farFlames.push([ax - 0.5, 121], [ax + 2.5, 122]); }
  }
  rect(0, 128, FW, 22, (x, y) => ((y - 128) % 5 === 0 ? 0.05 : 0.13 + 0.05 * vnoise(x / 3, y, 5, FW / 3)), M_UMBER);
  // the colossal iron ribs of the angel the crypt is dug into (aoj.js ironRibV), one in three bays, one with an eye-light
  for (let k = 0; k < 9; k++) {
    if (k % 3 === 2) continue;
    const xr = 40 + k * 110;
    for (let y = 0; y < 128; y++) { const bow = 16 * ((y - 64) / 64) ** 2, x0 = xr + bow - 8 + (k % 2 ? -4 : 0); for (let x = Math.floor(x0) - 1; x < x0 + 18; x++) { const v = ironRibV(x, y, x0, 17, lerp(0.55, 0.95, y / 128)); if (v >= 0) wput(x, y, v, M_STONE); } }
  }
  put(155, 70, 0.75, M_DANGER, 1); put(156, 70, 0.45, M_DANGER, 1); put(705, 52, 0.75, M_DANGER, 1); put(706, 52, 0.45, M_DANGER, 1);

  // ---------- MID: the crypt's arcade, twelve bays ----------
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = [];
  const bay = (k) => 55 + k * 110;
  const ARCH = [0, 2, 5, 9], springY = 82, hs = 30;
  for (let y = 0; y < FLOOR_Y; y++) for (let x = 0; x < MW; x++) {
    let inA = false, ring = 0;
    for (const k of ARCH) { if (inPointed(x, y, bay(k), springY, hs)) inA = true; }
    if (inA) continue;
    for (const k of ARCH) for (let r = 1; r <= 7; r++) if (inPointed(x, y, bay(k), springY, hs + r) && !inPointed(x, y, bay(k), springY, hs + r - 1)) ring = r;
    if (ring) { put(x, y, [0, 0.1, 0.62, 0.3, 0.5, 0.72, 0.22, 0.4][ring] * lerp(0.6, 1, clamp(y / 90))); continue; }
    const row = Math.floor(y / 8), off = (row & 1) * 9, bx = Math.floor((x + off) / 18) % (MW / 18), ry = y % 8, rx = (x + off) % 18;
    let v;
    if (ry === 7 || rx === 17) v = 0.05;
    else { v = 0.2 + 0.13 * hash(bx, row, 3) + 0.12 * (fbm(x / 5, y / 4, 1, MW / 5) - 0.5); if (ry === 0) v += 0.08; if (ry === 6) v -= 0.05; }
    const damp = y > 96 && vnoise(x / 16, y / 10, 70, MW / 16) > 0.6;
    put(x, y, v * lerp(0.42, 1, clamp((y - 20) / 70)), damp ? M_MOSS : M_STONE);
  }
  for (const k of ARCH) skull(bay(k) - 2, springY - 47, 0.78);
  // bay 2: a portcullis half down
  for (let x = bay(2) - 26; x <= bay(2) + 26; x += 5) for (let y = 40; y < 92; y++) if (inPointed(x, y, bay(2), springY, hs)) put(x, y, y > 86 ? 0.5 : 0.16 + (x % 2) * 0.05);
  for (const y of [60, 76]) for (let x = bay(2) - 28; x <= bay(2) + 28; x++) if (inPointed(x, y, bay(2), springY, hs)) put(x, y, 0.2);
  // bay 5: chains hanging in the arch, a broken gate leaning
  for (const [ox, len] of [[-12, 34], [-3, 50], [9, 26], [16, 42]]) chainV(bay(5) + ox, 44, 44 + len, 0.38);
  for (let x = bay(5) + 6; x <= bay(5) + 24; x += 4) line(x, 146, x + 6, 104, 0.22);
  line(bay(5) + 6, 118, bay(5) + 28, 116, 0.26); line(bay(5) + 4, 136, bay(5) + 26, 134, 0.26);
  // bay 9: an iron gate shut across the arch, the dark beyond it lit from below
  for (let x = bay(9) - 26; x <= bay(9) + 26; x += 6) for (let y = 40; y < 146; y++) if (inPointed(x, y, bay(9), springY, hs)) put(x, y, y > 140 ? 0.5 : 0.24 + (x % 2) * 0.05);
  for (const y of [70, 100, 130]) for (let x = bay(9) - 28; x <= bay(9) + 28; x++) if (inPointed(x, y, bay(9), springY, hs)) put(x, y, 0.3);
  DG.lamps.push([bay(9), 150, 50, 0.45]);
  // bay 1: ossuary niches round the iron angel's alcove, a moon shaft from a grate
  {
    const cx = bay(1);
    rect(cx - 50, 36, 100, 104, (x, y) => 0.1 + 0.05 * vnoise(x / 4, y / 4, 7));
    for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) {
      if (Math.abs(c) <= 1) continue;
      const nx = cx + c * 14 - 5, ny = 40 + r * 16;
      rect(nx, ny + 2, 11, 12, 0.03); ellipse(nx + 5.5, ny + 2.5, 5.5, 3, 0.03); rect(nx - 1, ny + 14, 13, 1, 0.42);
      if ((r + c) % 3 === 0) { bones(nx + 2, ny + 11, 0.55); bones(nx + 2, ny + 9, 0.48); } else skull(nx + 3, ny + 7, 0.62 + 0.15 * hash(r, c, 4));
    }
    rect(cx - 16, 44, 32, 96, 0.03); ellipse(cx, 44, 16, 10, 0.03);
    for (let y = 34; y < 140; y++) for (let x = cx - 19; x <= cx + 19; x++) { const inner = (y >= 44 ? Math.abs(x + 0.5 - cx) <= 16 : Math.hypot((x + 0.5 - cx) / 16, (y + 0.5 - 44) / 10) <= 1), outer = (y >= 44 ? Math.abs(x + 0.5 - cx) <= 19 : Math.hypot((x + 0.5 - cx) / 19, (y + 0.5 - 44) / 12) <= 1); if (outer && !inner) put(x, y, 0.55 + 0.2 * clamp((cx + 19 - x) / 38)); }
    rect(cx - 10, 128, 20, 12, (x) => 0.38 + 0.25 * clamp((cx + 10 - x) / 20)); rect(cx - 11, 127, 22, 1, 0.7);
    for (const [ox, h] of [[-15, 9], [-12, 6], [-18, 5], [13, 8], [16, 5], [11, 4]]) candleWax(cx + ox, 140, h, DG.flames);
    DG.lamps.push([cx - 14, 132, 75, 0.6], [cx + 14, 133, 75, 0.55]);
    rect(cx + 24, 0, 8, 4, 0.95, M_STONE, 1); for (let x = cx + 24; x < cx + 32; x += 2) rect(x, 0, 1, 4, 0.2, M_STONE, 1);
    DG.beams.push([cx + 28, 2, cx - 4, 146, 15]);
    brokenHalo(cx + 0.5, 70.5, 8, 0.62, M_STONE, 0, { gap: 0.7 });
    ironAngelStatue(cx);
  }
  // bay 3: niche wall, the Church's halo on a banner, a sarcophagus with its effigy
  {
    const cx = bay(3);
    for (let r = 0; r < 3; r++) for (let c = -3; c <= 3; c++) { const nx = cx + c * 13 - 5, ny = 44 + r * 15; rect(nx, ny, 10, 9, 0.04); rect(nx - 1, ny + 9, 12, 1, 0.4); skull(nx + 2, ny + 3, 0.5 + 0.2 * hash(r, c, 9)); }
    poly([[cx - 9, 32], [cx + 9, 32], [cx + 9, 86], [cx + 5, 80], [cx + 1, 90], [cx - 3, 82], [cx - 9, 88]], (x, y) => 0.32 + 0.3 * Math.sin(clamp((x - cx + 9.5) / 19) * Math.PI) - ((y - 32) % 10 === 0 ? 0.08 : 0), M_DUSK);
    rect(cx - 11, 30, 22, 2, 0.6, M_UMBER);
    brokenHalo(cx + 0.5, 52.5, 6, 0.86, M_UMBER, 0, { w: 2, gap: 0.8 });
    sarcophagus(cx, 0);
    cobweb(cx - 50, 31, 12, 1, 1);
  }
  // bay 4: burial shelves (loculi): shrouded dead and coffin ends, cobwebs, candle stubs
  {
    const cx = bay(4);
    rect(cx - 48, 34, 96, 110, (x, y) => 0.08 + 0.05 * vnoise(x / 5, y / 4, 31));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
      const sx = cx - 44 + c * 46, sy = 38 + r * 26;
      rect(sx, sy, 42, 20, 0.03); rect(sx - 1, sy + 20, 44, 2, 0.46); rect(sx - 1, sy + 22, 44, 1, 0.16);
      if ((r + c) % 3 === 2) { rect(sx + 3, sy + 8, 14, 12, 0.3, M_UMBER); rect(sx + 3, sy + 8, 14, 1, 0.44, M_UMBER); skull(sx + 26, sy + 14, 0.5); }
      else shroud(sx + 3, sy + 10, 34, 10);
      if ((r + c) % 2 === 0) cobweb(sx, sy, 8, 1, 1, 0.58); else cobweb(sx + 41, sy, 7, -1, 1, 0.58);
      if (r === 3) for (const [ox, h] of [[6, 4], [30, 3]]) candleWax(sx + ox, sy + 20, h, DG.flames);
    }
    DG.lamps.push([cx - 32, 112, 50, 0.45], [cx + 14, 112, 50, 0.4]);
  }
  // bay 6: a sealed tomb door: a stone slab in a deep frame, an iron ring, a skull carved over it, candles at its foot
  {
    const cx = bay(6);
    for (let y = 40; y < 146; y++) for (let x = cx - 30; x <= cx + 30; x++) {
      const ax = Math.abs(x + 0.5 - cx), top = 58 - Math.sqrt(Math.max(0, 30 * 30 - ax * ax)) * 0.55;
      if (y < top) continue;
      const inner = ax < 22 && y > top + 8;
      put(x, y, inner ? 0.3 + 0.12 * (1 - ax / 22) - ((y - 50) % 14 === 0 ? 0.1 : 0) + 0.05 * (vnoise(x / 3, y / 3, 33) - 0.5) : 0.5 - (ax > 26 ? 0.18 : 0) + (x < cx ? 0.06 : -0.06));
    }
    line(cx, 62, cx, 145, 0.12);   // the slab's seam
    ellipse(cx + 0.5, 104, 4, 4, 0.5); ellipse(cx + 0.5, 104, 2.5, 2.5, 0.12);   // the iron ring
    skull(cx - 2, 46, 0.7); bones(cx - 9, 52, 0.55); bones(cx + 3, 52, 0.55);
    for (const [ox, h] of [[-26, 8], [-22, 5], [-18, 3], [19, 4], [23, 7], [27, 5]]) candleWax(cx + ox, 146, h, DG.flames);
    rect(cx - 30, 145, 14, 1, 0.8, M_UMBER); rect(cx + 16, 145, 14, 1, 0.8, M_UMBER);   // wax pooled on the step
    DG.lamps.push([cx - 22, 138, 70, 0.75], [cx + 23, 138, 70, 0.7]);
    cobweb(cx - 30, 48, 14, 1, 1, 0.6); cobweb(cx + 30, 48, 10, -1, 1, 0.6);
  }
  // bay 7: a charnel wall of stacked skulls and long bones, a bone chandelier hanging in front of it
  {
    const cx = bay(7);
    rect(cx - 50, 36, 100, 110, 0.05);
    for (let r = 0; r < 13; r++) for (let c = 0; c < 14; c++) {
      const x = cx - 49 + c * 7 + (r & 1 ? 3 : 0), y = 38 + r * 8;
      if (x > cx + 44) continue;
      if (r % 3 === 2) { line(x, y + 3, x + 6, y + 3, 0.42 - 0.05 * hash(r, c, 71), M_UMBER); line(x, y + 5, x + 6, y + 5, 0.34, M_UMBER); }
      else skull(x, y, 0.36 + 0.22 * hash(r, c, 73) - (r > 9 ? 0.1 : 0));
    }
    chainV(cx, 30, 64, 0.42);
    for (let x = cx - 18; x <= cx + 18; x++) { const y = 64 + Math.round(((x - cx) / 18) ** 2 * 6); put(x, y, 0.62, M_UMBER, 0); put(x, y + 1, 0.3, M_UMBER, 0); }
    for (const ox of [-18, -9, 0, 9, 18]) { const y = 64 + Math.round((ox / 18) ** 2 * 6); skull(cx + ox - 2, y - 2, 0.66); rect(cx + ox, y - 7, 1, 5, 0.9, M_UMBER); DG.flames.push([cx + ox, y - 7]); }
    DG.lamps.push([cx, 58, 95, 0.85]);
  }
  // bay 8: the wall caved in: a crack into the dark, roots through it, rubble and a drip, green damp
  {
    const cx = bay(8);
    for (let y = 30; y < 146; y++) { const w = 3 + 9 * Math.sin(clamp((y - 30) / 116) * Math.PI) + 3 * (vnoise(y / 5, 0, 81) - 0.5), off = 6 * Math.sin(y / 17); for (let x = Math.round(cx + off - w); x <= cx + off + w; x++) put(x, y, 0.015); put(Math.round(cx + off - w - 1), y, 0.5); put(Math.round(cx + off + w + 1), y, 0.12); }
    for (let k = 0; k < 6; k++) { let x = cx - 20 + k * 8, y = 30; for (let s = 0; s < 40 + k * 7; s++) { x += Math.sin(s / 5 + k) * 0.6; y += 1; put(x, y, 0.3 + 0.12 * hash(k, s, 83), M_UMBER, 0); if (s % 9 === 4) put(x + 1, y, 0.22, M_UMBER, 0); } }
    for (let k = 0; k < 30; k++) { const rx = cx - 34 + hash(k, 1, 85) * 68, ry = 146 - hash(k, 2, 85) * 12 * (1 - Math.abs(rx - cx) / 40); rect(rx, ry, 3 + hash(k, 3, 85) * 4, 2 + hash(k, 4, 85) * 3, 0.24 + 0.24 * hash(k, 5, 85)); }
    for (let y = 40; y < 140; y += 3) put(cx + 22, y, 0.36, M_MOSS); for (let y = 56; y < 146; y++) if (vnoise(cx / 9, y / 7, 87) > 0.4) put(cx - 26 + Math.round(4 * vnoise(y / 4, 1, 88)), y, 0.32, M_MOSS);
    cobweb(cx - 55, 31, 16, 1, 1, 0.6);
  }
  // bay 10: a faded fresco of the dance of the dead over a reliquary shelf with candles
  {
    const cx = bay(10);
    rect(cx - 46, 38, 92, 58, (x, y) => 0.26 + 0.08 * vnoise(x / 6, y / 6, 91) - (hash(x >> 2, y >> 2, 92) > 0.86 ? 0.12 : 0), M_UMBER);
    rect(cx - 48, 36, 96, 2, 0.5); rect(cx - 48, 96, 96, 2, 0.5);
    for (let k = 0; k < 6; k++) {   // the dancers: a skeleton leading a robed figure, by the hand, round the wall
      const fx = cx - 40 + k * 15, dead = k % 2 === 0;
      ellipse(fx, 50, 2.5, 3, dead ? 0.66 : 0.4, dead ? M_STONE : M_UMBER);
      line(fx, 53, fx - (dead ? 2 : 0), 74, dead ? 0.62 : 0.14, dead ? M_STONE : M_DUSK);
      if (!dead) poly([[fx - 4, 56], [fx + 4, 56], [fx + 6, 80], [fx - 6, 80]], 0.18, M_DUSK);
      else { for (let j = 56; j < 68; j += 3) line(fx - 3, j, fx + 3, j, 0.5, M_STONE); line(fx, 74, fx - 4, 84, 0.6, M_STONE); line(fx, 74, fx + 4, 84, 0.6, M_STONE); }
      line(fx + 2, 60, fx + 8, 62, dead ? 0.5 : 0.3, dead ? M_STONE : M_UMBER);
    }
    rect(cx - 40, 118, 80, 3, 0.5, M_UMBER); rect(cx - 40, 121, 80, 1, 0.2, M_UMBER);
    for (const [ox, w, h] of [[-36, 12, 9], [-20, 9, 12], [-6, 14, 8], [12, 10, 10], [26, 11, 7]]) { rect(cx + ox, 118 - h, w, h, 0.36 + 0.1 * hash(ox, 0, 93), M_UMBER); rect(cx + ox, 118 - h, w, 1, 0.56, M_UMBER); ellipse(cx + ox + w / 2, 118 - h + 3, 1.5, 1.5, 0.7, M_UMBER); }
    for (const [ox, h] of [[-40, 6], [-24, 4], [-9, 5], [8, 4], [23, 6], [38, 5]]) candleWax(cx + ox, 140, h, DG.flames);
    DG.lamps.push([cx - 20, 130, 70, 0.65], [cx + 20, 130, 70, 0.6]);
    cobweb(cx + 52, 31, 12, -1, 1, 0.6);
  }
  // bay 11: a skeleton chained to the wall by its wrists, a torch in its sconce
  {
    const cx = bay(11);
    for (const sx of [-14, 14]) { rect(cx + sx - 2, 50, 5, 3, 0.5); chainV(cx + sx, 53, 66, 0.42); }
    skull(cx - 2, 64, 0.66);
    line(cx - 14, 66, cx - 4, 74, 0.56); line(cx + 14, 66, cx + 4, 74, 0.56);   // the arms, up to the chains
    for (let j = 72; j < 96; j += 3) line(cx - 5, j, cx + 5, j, 0.52 - (j - 72) * 0.005);   // the ribs
    line(cx, 70, cx, 100, 0.6); ellipse(cx, 101, 5, 2.5, 0.44);
    line(cx - 3, 102, cx - 6, 126, 0.56); line(cx + 3, 102, cx + 2, 126, 0.56); line(cx - 6, 126, cx - 10, 140, 0.5); line(cx + 2, 126, cx + 6, 140, 0.5);
    bones(cx + 10, 144, 0.5);
    // the torch
    rect(cx + 34, 70, 4, 2, 0.5); line(cx + 36, 72, cx + 36, 86, 0.36, M_UMBER); rect(cx + 34, 64, 5, 6, 0.3, M_UMBER);
    DG.flames.push([cx + 36, 64], [cx + 35, 63]); DG.lamps.push([cx + 36, 60, 85, 0.9]);
    cobweb(cx - 55, 31, 14, 1, 1, 0.6); cobweb(cx + 55, 31, 10, -1, 1, 0.6);
  }
  // bay 0: cobwebs in the arch
  cobweb(bay(0) - 28, 66, 12, 1, -1, 0.56);
  // columns: twisted, carved capitals, candelabra brackets (some burned out), cobwebs at the capitals
  for (let k = 0; k <= 12; k++) {
    const cx = k * 110, lit = k % 3 !== 1;
    solomonic(cx, 36, 138, 16); capital(cx, 34, 16); base(cx, 146, 16);
    rect(cx - 10, 84, 20, 2, 0.42, M_UMBER); rect(cx - 1, 84, 2, 8, 0.36, M_UMBER); for (const ox of [-9, 8]) rect(cx + ox, 81, 2, 3, 0.5, M_UMBER);
    for (const [ox, h] of [[-9, 5], [-1, 8], [8, 5]]) candleWax(cx + ox, 81 + (ox === -1 ? 3 : 0), lit ? h : 2, lit && k < 12 ? DG.flames : []);
    if (lit && k < 12) DG.lamps.push([cx, 74, 120, 0.95]);
    if (k % 2 === 0) cobweb(cx + 9, 36, 9, 1, 1, 0.58);
  }
  // cornice with dentils + ribbed vault
  rect(0, 22, MW, 9, (x, y) => (y === 22 ? 0.72 : y === 23 ? 0.12 : y >= 28 ? ((x % 4) < 2 ? 0.55 : 0.18) : 0.45));
  rect(0, 0, MW, 22, (x, y) => 0.06 + 0.06 * (y / 22));
  for (let k = 0; k <= 12; k++) {
    const c0 = k * 110, c1 = c0 + 110;
    for (let x = c0; x <= c1; x++) { const u = (x - c0) / 110, y = Math.round(21 - 19 * Math.sin(u * Math.PI)); wput(x, y, 0.42); wput(x, y + 1, 0.18); }
    for (let x = c0 - 30; x <= c0 + 30; x++) { const y = Math.round(21 - Math.abs(30 - Math.abs(x - c0)) * 0.55); if (y > 2) wput(x, y, 0.3); }
  }
  for (const [cx, len] of [[28, 30], [248, 24], [140, 18], [610, 26], [830, 20], [1070, 32], [1230, 22]]) for (let y = 0; y < len; y += 3) { rect(cx, y, 1, 2, 0.5); rect(cx - 1, y + 2, 3, 1, 0.35); }   // roots and drips from the vault

  // ---------- FORE: three times as many things passing in front ----------
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [90, 900, 1700];
  twistedPillar(90, 0); twistedPillar(1700, 2.1);
  rect(70, 186, 40, 34, 0.035); rect(1680, 190, 40, 30, 0.035);
  // a gibbet cage with its dead
  for (let y = 0; y < 34; y += 4) { rect(330, y, 2, 3, 0.06); rect(329, y + 3, 4, 1, 0.14); }
  ellipse(331, 38, 9, 3, 0.07); rect(322, 38, 19, 1, 0.16);
  for (let x = 322; x <= 340; x += 3) rect(x, 38, 1, 30, x > 335 ? 0.2 : 0.07, x > 335 ? M_UMBER : M_STONE);
  rect(322, 67, 19, 2, 0.08); ellipse(331, 70, 9, 2.5, 0.06);
  skull(327, 45, 0.2); line(329, 51, 329, 60, 0.16, M_UMBER); for (let y = 52; y < 60; y += 2) line(326, y, 333, y, 0.13, M_UMBER);
  // a standing candelabra
  rect(559, 136, 3, 84, (x) => (x === 561 ? 0.22 : 0.05), M_UMBER);
  line(548, 140, 572, 140, 0.06); rect(546, 133, 2, 7, 0.05); rect(573, 133, 2, 7, 0.05);
  rect(552, 205, 18, 3, 0.05); rect(548, 208, 26, 12, 0.04);
  for (const [x, y, h] of [[546, 133, 6], [559, 129, 9], [573, 133, 6]]) { EMI = 0; rect(x, y - h, 2, h, 0.7, M_UMBER); EMI = 1; DG.foreFlames.push([x + 1, y - h]); }
  DG.foreLamps.push([560, 124, 110, 1.0]);
  for (const [x, y] of [[470, 212], [478, 214], [486, 211], [474, 206], [482, 205], [478, 199]]) skull(x, y, 0.16);
  // chains hanging from the vault, a hook on one
  for (const [x, len] of [[742, 60], [752, 92], [766, 44]]) chainV(x, 0, len, 0.08);
  line(752, 92, 752, 98, 0.12); line(752, 98, 756, 100, 0.12); line(756, 100, 757, 96, 0.12);
  // a square pier, cracked, with webs
  rect(884, 0, 34, H, (x, y) => (x < 888 ? 0.08 : x > 912 ? 0.02 : 0.045) + (y % 26 === 0 ? -0.02 : 0)); for (let y = 30; y < 120; y++) put(898 + Math.round(3 * Math.sin(y / 9)), y, 0.015);
  cobweb(918, 40, 20, 1, 1, 0.14); cobweb(884, 160, 18, -1, -1, 0.12);
  // a coffin stood on its end, its lid fallen half off
  poly([[1060, 120], [1084, 112], [1096, 130], [1094, H], [1062, H]], 0.05, M_UMBER); poly([[1090, 116], [1104, 120], [1112, H], [1098, H]], 0.07, M_UMBER);
  skull(1072, 140, 0.14);
  // a curtain of cobweb from the vault
  for (let k = 0; k < 9; k++) { const x0 = 1210 + k * 8; for (let y = 0; y < 60 - Math.abs(k - 4) * 9; y++) put(x0 + Math.round(2 * Math.sin(y / 7 + k)), y, 0.12, M_STONE); }
  for (let y = 8; y < 50; y += 9) for (let x = 1210; x < 1280; x++) if (hash(x, y, 141) > 0.3) put(x, y + Math.round(3 * Math.sin((x - 1210) / 11)), 0.1, M_STONE);
  // a fallen iron angel, its wing a stub against the frame's foot
  poly([[1370, H], [1386, 196], [1410, 188], [1436, 198], [1452, H]], 0.05); ellipse(1398, 186, 7, 6, 0.06); put(1396, 186, 0.6, M_DANGER, 1);
  for (let k = 0; k < 6; k++) line(1420 + k * 3, 196, 1440 + k * 5, 160 + k * 4, 0.04);
  // a lantern on a chain, lit
  chainV(1560, 0, 70, 0.08); rect(1554, 70, 13, 3, 0.1); rect(1555, 73, 11, 14, 0.06); rect(1554, 87, 13, 2, 0.1);
  EMI = 0; rect(1558, 76, 5, 8, 0.6, M_UMBER); EMI = 1; DG.foreFlames.push([1560, 78]); DG.foreLamps.push([1560, 80, 100, 0.85]);
  // rubble, bones and a tipped candle stand
  for (let k = 0; k < 18; k++) rect(1840 + hash(k, 1, 151) * 70, 214 + hash(k, 2, 151) * 14, 4 + hash(k, 3, 151) * 7, 3 + hash(k, 4, 151) * 4, 0.04 + 0.04 * hash(k, 5, 151));
  for (const [x, y] of [[1856, 208], [1870, 211], [1892, 206]]) skull(x, y, 0.15);
  line(1880, 222, 1930, 196, 0.08, M_UMBER);
  // roots hanging from the vault
  for (let k = 0; k < 7; k++) { let x = 1990 + k * 9; for (let y = 0; y < 30 + hash(k, 1, 161) * 50; y++) { x += Math.sin(y / 6 + k) * 0.5; put(x, y, 0.05, M_UMBER); } }
  EMI = 0;
  DG.props = [[60, 172, 's'], [140, 205, 'b'], [230, 183, 'b'], [300, 214, 's'], [410, 176, 'w'], [520, 200, 'b'], [610, 187, 's'], [700, 168, 'c'], [790, 209, 'b'], [860, 180, 's'],
    [960, 190, 'w'], [1050, 210, 'c'], [1140, 174, 'b'], [1230, 202, 's'], [1330, 186, 'b'], [1420, 212, 'w'], [1510, 178, 's'], [1600, 196, 'c'], [1690, 207, 'b']];
  DG.propP = 1760;
  DG.floorFn = drawFloor; DG.propFn = basementProp;
  DG.mist = { a: 1, mat: M_DUSK }; DG.ambient = [0.075, 0.068, 0.15]; DG.tint = 0.28;
}
function twistedPillar(cx, ph) {
  for (let y = 0; y < H; y++) { const hw = 13 * (0.82 + 0.18 * Math.sin(y * 0.35 + ph)); for (let x = Math.floor(cx - hw); x <= cx + hw; x++) { const u = (x - cx + hw) / (2 * hw), sp = Math.sin(y * 0.35 + ph + u * 5); put(x, y, (u > 0.82 && sp > 0 ? 0.24 : 0.03), u > 0.82 ? M_UMBER : M_STONE); } }
}
function sarcophagus(cx, ph) {
  rect(cx - 27, 122, 54, 18, (x) => 0.3 + 0.24 * clamp((cx + 27 - x) / 54));
  for (let k = 0; k < 3; k++) { const px = cx - 23 + k * 16; rect(px, 125, 13, 12, 0.48); rect(px + 1, 126, 11, 10, 0.2); skull(px + 4, 129, 0.55, M_STONE); }
  poly([[cx - 29, 122], [cx + 29, 122], [cx + 27, 117], [cx - 27, 117]], (x) => 0.45 + 0.3 * clamp((cx + 29 - x) / 58));
  ellipse(cx - 20, 114, 3, 3, 0.68); rect(cx - 17, 113, 30, 4, (x) => 0.52 + 0.2 * clamp((cx + 13 - x) / 30)); rect(cx - 4, 111, 4, 2, 0.7); rect(cx + 13, 114, 3, 3, 0.55);
  for (const [ox, h] of [[-24, 7], [-21, 4], [22, 6], [25, 9]]) candleWax(cx + ox, 117, h, DG.flames);
  DG.lamps.push([cx - 22, 110, 80, 0.8], [cx + 23, 109, 80, 0.85]);
}
// the basement's floor props: skulls and bones, a web on the floor, a candle stub
function basementProp(sx, y, kind) {
  if (kind === 's') { skull(sx, y - 4, 0.6); bones(sx + 6, y, 0.5); }
  else if (kind === 'b') { bones(sx, y, 0.55); bones(sx + 3, y - 2, 0.45); }
  else if (kind === 'w') { for (let k = -3; k <= 3; k++) line(sx, y, sx + k * 3, y - 3, 0.36); line(sx - 6, y - 2, sx + 6, y - 2, 0.3); }
  else if (kind === 'c') { rect(sx, y - 4, 2, 4, 0.7, M_UMBER); rect(sx - 2, y, 6, 1, 0.6, M_UMBER); }
}

// ---------------------------------------------------------------- the cathedral: the nave, above ground, at night (floor 1)
// Stained glass in the night: dark panes of colour in lead came, faint (the night sky behind it is brighter than the
// nave; no light comes in), rain running down it outside, and now and then the lightning far off shows its colours for
// an instant. Some panes are broken through to the dark. The glass is marked in a mask, so the frame can work on it.
const GLASS = [M_STONE, M_MAGIC, M_STONE, M_MAGIC, M_DANGER, M_STONE, M_LOOT, M_MOSS];
function stainedLancet(mask, cx, spr, hs, bot, seed, broken = 0.03, medal = true) {
  for (let y = 0; y <= bot + 2; y++) for (let x = Math.floor(cx - hs - 3); x <= cx + hs + 3; x++) {
    if (x < 0 || x >= BW || !inPointed(x, y, cx, spr, hs + 2)) continue;
    if (!inPointed(x, y, cx, spr, hs) || y > bot) { put(x, y, y > bot ? 0.5 : x < cx ? 0.5 : 0.22); continue; }   // the stone frame, lit from the left
    const u = x - Math.floor(cx), d1 = (((u + y) % 5) + 5) % 5, d2 = (((y - u) % 5) + 5) % 5, bar = y > spr && (y - spr) % 16 === 0;
    const my = spr + 10 + Math.round((y - spr - 10) / 22) * 22, dm = Math.hypot(x + 0.5 - cx, y + 0.5 - my), inMed = medal && y > spr && dm < 6.6;
    let v, m;
    if (inMed) {   // a medallion: the broken halo in gold on violet, in a gold ring
      if (dm > 6 || (dm > 3.6 && dm < 4.4 && !(x > cx && y < my))) { put(x, y, 0.03, M_STONE, 0); continue; }
      if (dm > 4.6) { v = 0.3; m = M_LOOT; } else if (dm > 2.6 && dm < 3.6 && !(x > cx && y < my)) { v = 0.34; m = M_LOOT; } else { v = 0.2; m = M_MAGIC; }
      if (dm > 2.4 && dm < 3.8 && x > cx && y < my) { v = 0.32; m = M_DANGER; }   // the gap, a crimson spark in it
    } else {
      if (d1 === 0 || d2 === 0 || bar) { put(x, y, 0.03, M_STONE, 0); continue; }   // the lead
      const cell = Math.floor((u + y) / 5) * 31 + Math.floor((y - u) / 5);
      if (hash(cell, seed, 211) < broken) { put(x, y, hash(x, y, seed + 9) > 0.97 ? 0.55 : 0.05 + 0.03 * clamp((bot - y) / 60), M_STONE, 1); mask[y * BW + x] = 2; continue; }   // broken through: the night sky outside, a star
      m = GLASS[Math.floor(hash(cell, seed, 213) * GLASS.length)];
      v = 0.16 + 0.09 * hash(cell, seed, 217) + 0.07 * clamp((bot - y) / (bot - spr + 20));   // a little brighter high up, where the sky is
    }
    put(x, y, v, m, 1); mask[y * BW + x] = 1;
  }
}
// the frame's work on the glass (cathFx): the rain outside, and the lightning far off (render only: the rules never see it)
function lightningAt(t) {
  const P = 13, k = Math.floor(t / P), at = k * P + 2 + hash(k, 1, 777) * 8, s = t - at;
  if (hash(k, 2, 777) < 0.3 || s < 0 || s > 0.42) return 0;
  return s < 0.07 ? 1 : s < 0.15 ? 0.25 : s < 0.22 ? 0.8 : 0.8 * (1 - (s - 0.22) / 0.2);
}
function glassFx(F, L, mask, ox, t) {
  const lw = L.w, h = Math.min(L.h, H), fl = lightningAt(t);
  for (let y = 0; y < h; y++) {
    const row = y * lw, frow = y * W;
    for (let x = 0; x < W; x++) {
      const lx = (((x + ox) % lw) + lw) % lw; if (!mask[row + lx]) continue;
      const i = frow + x, hc = hash(lx, 0, 431);
      if (hc > 0.72) { const sp = 16 + 18 * hash(lx, 1, 431), d = ((t * sp + hc * 400 - y) % 60 + 60) % 60; if (d < 7) F.V[i] = Math.min(1, F.V[i] + 0.11 * (1 - d / 7)); }   // a drop running down, its trail
      if (fl > 0) F.V[i] = Math.min(1, F.V[i] + fl * (0.32 + 0.22 * hash(lx >> 2, y >> 2, 433)));
    }
  }
}
function clusterPier(cx, y0, y1, d = 1) {   // a clustered pier: a round shaft with two thinner ones at its sides, lit from the left
  for (const [ox, hw] of [[-7, 3.5], [7, 3.5], [0, 5.5]]) for (let y = y0; y < y1; y++) for (let x = Math.floor(cx + ox - hw); x <= cx + ox + hw; x++) {
    const u = clamp((x + 0.5 - (cx + ox - hw)) / (2 * hw)), r = Math.sin(u * Math.PI);
    put(x, y, (0.14 + 0.5 * r * (1 - 0.55 * u)) * d - (u > 0.85 ? 0.06 : 0));
  }
}
function buildCathedral() {
  MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  const FW = 660, MW = 880, OW = 1400;
  // ---------- FAR: the aisle's outer wall through the arcade: tall lancets of glass, a blind arcade, the aisle's pews ----------
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = []; DG.farGlass = new Uint8Array(FW * FLOOR_Y);
  rect(0, 0, FW, FLOOR_Y, (x, y) => {
    const row = Math.floor(y / 7), off = (row & 1) * 8, bx = Math.floor((x + off) / 16);
    if (y % 7 === 6 || (x + off) % 16 === 15) return 0.05;
    return (0.1 + 0.07 * hash(bx, row, 301)) * lerp(0.45, 1, clamp(y / 120));
  });
  for (let k = 0; k < 6; k++) {
    const cx = 55 + k * 110;
    stainedLancet(DG.farGlass, cx, 58, 15, 116, k, k === 2 ? 0.4 : k === 4 ? 0.12 : 0.02);
    rect(cx - 19, 119, 38, 2, 0.5); rect(cx - 19, 121, 38, 1, 0.14);
    if (k !== 2) for (const ox of [-10, -6, 7, 11]) if (hash(k, ox, 303) > 0.3) { rect(cx + ox, 116, 1, 3, 0.55, M_UMBER); DG.farFlames.push([cx + ox + 0.5, 115]); }
    const px = k * 110;   // the wall shaft between the windows, its capital
    rect(px - 4, 0, 8, 124, (x) => 0.12 + 0.2 * Math.sin(clamp((x - px + 4) / 8) * Math.PI)); rect(px - 6, 52, 12, 3, 0.4);
  }
  for (let x = 0; x < FW; x += 22) { for (let y = 126; y < 141; y++) for (let i = 3; i < 19; i++) { const cyy = 130, inA = y >= cyy || Math.hypot(i + 0.5 - 11, (y + 0.5 - cyy) * 1.6) <= 8; if (inA) put(x + i, y, 0.05); } rect(x, 128, 2, 13, 0.3); }   // the blind arcade
  for (let k = 0; k < 12; k++) { const x0 = 8 + k * 55; rect(x0, 137, 40, 1, 0.3, M_UMBER); rect(x0, 138, 40, 5, 0.13, M_UMBER); rect(x0, 143, 40, 1, 0.24, M_UMBER); rect(x0, 135, 2, 13, 0.24, M_UMBER); rect(x0 + 38, 135, 2, 13, 0.18, M_UMBER); }   // the aisle's pews
  rect(0, 146, FW, 4, (x) => 0.1 + 0.04 * hash(x >> 3, 0, 305), M_UMBER);

  // ---------- MID: the nave arcade: clustered piers, pointed arches, the triforium, the clerestory's glass ----------
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = []; DG.midGlass = new Uint8Array(MW * FLOOR_Y);
  const bay = (k) => 55 + k * 110, SPR = 86, HS = 31, OPEN = [0, 1, 3, 4, 5, 6, 7];
  for (let y = 0; y < FLOOR_Y; y++) for (let x = 0; x < MW; x++) {
    let inA = false, ring = 0;
    for (const k of OPEN) if (inPointed(x, y, bay(k), SPR, HS)) inA = true;
    if (inA) continue;
    for (const k of OPEN) for (let r = 1; r <= 6; r++) if (inPointed(x, y, bay(k), SPR, HS + r) && !inPointed(x, y, bay(k), SPR, HS + r - 1)) ring = r;
    if (ring) { put(x, y, [0, 0.12, 0.6, 0.32, 0.55, 0.24, 0.42][ring] * lerp(0.55, 1, clamp(y / 90))); continue; }
    const row = Math.floor(y / 9), off = (row & 1) * 10, bx = Math.floor((x + off) / 20), ry = y % 9;
    let v = (ry === 8 || (x + off) % 20 === 19) ? 0.06 : 0.21 + 0.09 * hash(bx, row, 307) + 0.08 * (fbm(x / 6, y / 5, 309, MW / 6) - 0.5) + (ry === 0 ? 0.06 : 0);
    put(x, y, v * lerp(0.38, 1, clamp((y - 8) / 80)));
  }
  rect(0, 0, MW, 6, (x, y) => 0.04 + 0.01 * y);   // the vault, lost in the dark
  rect(0, 31, MW, 2, (x, y) => (y === 31 ? 0.62 : 0.12));   // the string course
  for (let x = 0; x < MW; x += 14) { for (let y = 36; y < 46; y++) for (let i = 3; i < 12; i++) if (y >= 40 || Math.hypot(i + 0.5 - 7.5, (y + 0.5 - 40) * 1.2) <= 4.5) put(x + i, y, 0.04); rect(x + 1, 36, 2, 10, 0.4); }   // the triforium's blind arches
  rect(0, 46, MW, 2, (x, y) => (y === 46 ? 0.55 : 0.12));
  for (let k = 0; k < 8; k++) for (const ox of [-14, 14]) stainedLancet(DG.midGlass, bay(k) + ox, 14, 6, 28, 20 + k * 2 + (ox > 0 ? 1 : 0), k === 5 && ox < 0 ? 0.35 : 0.03, false);   // the clerestory
  // bay 2: a side chapel walled off: the saint pulled down from its niche, its head on the floor, votive candles, claw marks
  {
    const cx = bay(2);
    for (let y = 52; y < 140; y++) for (let x = cx - 18; x <= cx + 18; x++) { const inN = y >= 64 ? Math.abs(x + 0.5 - cx) <= 15 : Math.hypot((x + 0.5 - cx) / 15, (y + 0.5 - 64) / 12) <= 1, outN = y >= 64 ? Math.abs(x + 0.5 - cx) <= 18 : Math.hypot((x + 0.5 - cx) / 18, (y + 0.5 - 64) / 14) <= 1; if (inN) put(x, y, 0.05 + 0.03 * vnoise(x / 4, y / 4, 311)); else if (outN) put(x, y, 0.5 + 0.18 * clamp((cx + 18 - x) / 36)); }
    rect(cx - 12, 126, 24, 14, (x) => 0.36 + 0.24 * clamp((cx + 12 - x) / 24)); rect(cx - 13, 125, 26, 1, 0.66);   // the plinth
    poly([[cx - 6, 96], [cx + 6, 96], [cx + 9, 125], [cx - 9, 125]], (x) => 0.24 + 0.4 * Math.sin(clamp((x - cx + 9) / 18) * Math.PI));   // the robe, standing: the rest is gone
    rect(cx - 6, 93, 12, 3, (x) => (hash(x, 0, 313) > 0.5 ? 0.5 : 0.2));   // broken at the neck
    brokenHalo(cx + 0.5, 82.5, 8, 0.4, M_UMBER, 0, { gap: 1.4, spark: false });   // its halo, still on the wall, half of it gone
    ellipse(cx + 22, 143, 5, 4, (x) => 0.32 + 0.3 * clamp((cx + 27 - x) / 10)); put(cx + 21, 142, 0.05); put(cx + 24, 142, 0.05);   // the head, on the floor
    for (const [ox, h] of [[-16, 6], [-13, 4], [-10, 8], [10, 5], [13, 7], [16, 3]]) candleWax(cx + ox, 140, h, DG.flames);
    DG.lamps.push([cx - 12, 132, 70, 0.7], [cx + 13, 132, 70, 0.65]);
    for (let j = 0; j < 3; j++) line(cx - 30 + j * 4, 70, cx - 22 + j * 4, 96, 0.06);   // claw marks down the wall
  }
  // the pews along the arcade's foot; one tipped over, one with a shrouded dead on it, hymnals and loose pages
  for (const k of OPEN) {
    const cx = bay(k);
    if (k === 3) {   // tipped over on its back, its legs in the air
      poly([[cx - 30, 140], [cx + 28, 132], [cx + 30, 138], [cx - 28, 146]], (x) => 0.36 + 0.12 * hash(x >> 3, 0, 315), M_UMBER);
      for (const lx of [-22, 0, 22]) line(cx + lx, 138 - lx * 0.14, cx + lx + 3, 124 - lx * 0.14, 0.2, M_UMBER);
      rect(cx - 34, 144, 8, 2, 0.5, M_UMBER);
    } else pewSide(cx - 29, cx + 29, 116, M_UMBER, 1.45);
    if (k === 6) shroud(cx - 20, 118, 36, 10);
    if (k === 1 || k === 5) { rect(cx - 8, 126, 6, 2, 0.5, M_DANGER); rect(cx + 12, 127, 5, 1, 0.7, M_STONE); }   // a hymnal, a page
  }
  // bay 6: a banner of the Church hung in the arch, torn half away
  {
    const cx = bay(6);
    rect(cx - 16, 52, 32, 2, 0.5, M_UMBER);
    poly([[cx - 15, 54], [cx + 15, 54], [cx + 15, 70], [cx + 9, 78], [cx + 4, 72], [cx - 2, 100], [cx - 8, 92], [cx - 15, 104]], (x, y) => 0.28 + 0.24 * Math.sin(clamp((x - cx + 15) / 30) * Math.PI) - ((y - 54) % 9 === 0 ? 0.06 : 0), M_DANGER);
    brokenHalo(cx + 0.5, 66.5, 6, 0.8, M_LOOT, 0, { w: 2, gap: 0.8, spark: false });
    for (const [x, y] of [[cx + 6, 140], [cx + 12, 143], [cx - 4, 145]]) rect(x, y, 4, 2, 0.24, M_DANGER);   // its torn cloth on the floor
  }
  // the piers: clustered shafts from floor to vault, capitals at the springing, iron candle brackets; claw marks on one
  for (let k = 0; k <= 8; k++) {
    const cx = k * 110;
    clusterPier(cx, 0, 146);
    rect(cx - 14, SPR - 6, 28, 5, (x, y) => 0.32 + 0.3 * clamp((cx + 14 - x) / 28) + (y === SPR - 6 ? 0.15 : 0)); rect(cx - 13, SPR - 1, 26, 1, 0.1);
    for (let j = 0; j < 5; j++) put(cx - 12 + j * 6, SPR - 4 + (j & 1), 0.62);   // carved leaves
    base(cx, 146, 22);
    { const lit = k % 3 !== 2; rect(cx - 11, 104, 22, 2, 0.4, M_UMBER); for (const [ox, h] of [[-10, 6], [-1, 9], [8, 5]]) candleWax(cx + ox, 104, lit ? h : 2, lit && k < 8 ? DG.flames : []); if (lit && k < 8) DG.lamps.push([cx, 94, 115, 0.95]); }
    if (k === 5) for (let j = 0; j < 3; j++) line(cx - 4 + j * 3, 58, cx + 2 + j * 3, 80, 0.05);
  }
  // a tall iron candle stand before bays 4 and 7
  candleStand(bay(4) + 36, 146, 40, DG.flames, DG.lamps); candleStand(bay(7) - 34, 146, 34, DG.flames, DG.lamps, 0.4, 0.65);

  // ---------- FORE: pew ends, clustered columns, a chandelier, a censer, a lectern ----------
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [200, 960];
  const clusterSil = (cx) => { for (const [ox, hw] of [[-9, 5], [9, 5], [0, 8]]) for (let y = 0; y < H; y++) for (let x = Math.floor(cx + ox - hw); x <= cx + ox + hw; x++) { const u = (x + 0.5 - (cx + ox - hw)) / (2 * hw); put(x, y, u > 0.8 ? 0.2 : 0.03, u > 0.8 ? M_UMBER : M_STONE); } rect(cx - 20, H - 26, 40, 26, 0.035); rect(cx - 20, H - 27, 40, 1, 0.14, M_UMBER); };
  clusterSil(200); clusterSil(960);
  const pewEnd = (x, top) => { for (let y = top; y < H; y++) for (let i = 0; i < 12; i++) put(x + i, y, i > 9 ? 0.16 : 0.035, i > 9 ? M_UMBER : M_STONE); ellipse(x + 6, top - 3, 6, 5, 0.035); put(x + 10, top - 5, 0.16, M_UMBER); };
  for (const [x, top] of [[60, 186], [380, 190], [640, 184], [1140, 188], [1300, 192]]) pewEnd(x, top);
  // the chandelier: an iron hoop on a chain, its candles lit
  chainV(520, 0, 34, 0.08);
  for (let a = 0; a < 80; a++) { const an = (a / 80) * Math.PI * 2; put(520 + Math.cos(an) * 26, 40 + Math.sin(an) * 4, 0.08); }
  line(494, 40, 520, 30, 0.07); line(546, 40, 520, 30, 0.07);
  for (const ox of [-24, -12, 0, 12, 24]) { const y = 40 + Math.round(Math.sqrt(Math.max(0, 1 - (ox / 26) ** 2)) * 4); EMI = 0; rect(520 + ox, y - 5, 2, 5, 0.7, M_UMBER); EMI = 1; DG.foreFlames.push([521 + ox, y - 5]); }
  DG.foreLamps.push([520, 38, 120, 0.95]);
  // a torn banner from the vault
  poly([[760, 0], [784, 0], [784, 50], [778, 58], [773, 46], [768, 72], [760, 62]], 0.05, M_DANGER);
  // a censer on a long chain, an ember in it
  chainV(1210, 0, 92, 0.08); ellipse(1210, 98, 6, 5, 0.07); rect(1205, 92, 11, 2, 0.12); EMI = 0; put(1210, 96, 0.8, M_UMBER, 1); EMI = 1; DG.foreLamps.push([1210, 96, 34, 0.4]);
  // a candle stand knocked over
  line(700, 220, 748, 176, 0.06); line(701, 220, 749, 176, 0.04); rect(744, 172, 10, 3, 0.07);
  // the lectern: its eagle, a book open on its wings
  rect(1356, 150, 5, 70, (x) => (x === 1360 ? 0.18 : 0.04), M_UMBER); rect(1348, 214, 21, 6, 0.04);
  poly([[1342, 146], [1374, 140], [1376, 146], [1344, 152]], 0.05); ellipse(1360, 138, 4, 4, 0.05); put(1363, 137, 0.2, M_UMBER);
  EMI = 0;
  DG.props = [[50, 176, 'p'], [130, 204, 'g'], [215, 186, 'h'], [300, 212, 'p'], [395, 174, 'c'], [470, 198, 'g'], [560, 188, 'p'], [650, 168, 'h'], [740, 208, 'g'], [830, 180, 'p']];
  DG.propP = 900;
  DG.floorFn = cathFloor; DG.propFn = cathProp;
  DG.farFx = (F, t, ox) => glassFx(F, DG.far, DG.farGlass, ox, t);
  DG.midFx = (F, t, ox) => glassFx(F, DG.mid, DG.midGlass, ox, t);
  DG.mist = { a: 0.75, mat: M_STONE }; DG.ambient = [0.08, 0.08, 0.17]; DG.tint = 0.28;
}
// the nave's floor: marble slabs, dark and pale, a worn crimson runner down the middle, gold at its edges, torn in places
function cathFloor(F, cam) {
  let prevRow = -1;
  for (let y = FLOOR_Y; y < H; y++) {
    const sp = spdAt(y + 0.5), rowF = 7 / sp, row = Math.floor(rowF), joint = row !== prevRow && y > FLOOR_Y;
    prevRow = row;
    const dk = lerp(0.55, 1, (y - FLOOR_Y) / (H - FLOOR_Y)), dx = Math.round(cam * sp), run = y >= 183 && y <= 209, edge = y <= 184 || y >= 208;
    let prevCol = null;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, wx = cam + (x + 0.5 - CX) / sp, col = Math.floor(wx / 30 + (row & 1) * 0.5);
      let v, m = M_STONE;
      const torn = run && !edge && vnoise(wx / 26, y / 6, 611) > 0.76;
      if (run && !torn) {
        if (edge) { v = 0.62 + 0.08 * hash(Math.floor(wx / 3), y, 613); m = M_LOOT; }
        else { v = 0.4 + 0.1 * vnoise(wx / 5, y / 2, 615) + ((Math.floor(wx / 9) + row) % 7 === 0 ? 0.07 : 0); m = M_DANGER; }
      } else if (joint || (prevCol !== null && col !== prevCol)) v = 0.05;
      else {
        const pale = (col + row) & 1;
        v = pale ? 0.56 + 0.08 * hash(col, row, 617) : 0.27 + 0.06 * hash(col, row, 619);
        const vein = Math.abs(vnoise(wx / 9, y / 3, 621 + (col & 3)) - 0.5); if (vein < 0.035) v += pale ? -0.12 : 0.08;
        if (vnoise(wx / 40, y / 8, 623) > 0.8) v *= 0.7;   // soot
      }
      prevCol = col;
      F.V[i] = v * dk; F.M[i] = m; F.E[i] = 0; F.T[i] = 0; F.A[i] = 1; F.DX[i] = dx;
    }
  }
}
// the nave's floor props: loose pages, broken glass, a dropped hymnal, a candle knocked down
function cathProp(sx, y, kind) {
  if (kind === 'p') { rect(sx, y - 2, 5, 3, 0.62, M_STONE); rect(sx + 4, y - 3, 4, 2, 0.5, M_STONE); }
  else if (kind === 'g') { put(sx, y, 0.5, M_MAGIC); put(sx + 2, y - 1, 0.42, M_DANGER); put(sx + 4, y, 0.55, M_STONE); put(sx + 3, y + 1, 0.4, M_LOOT); }
  else if (kind === 'h') { rect(sx, y - 3, 7, 3, 0.3, M_DANGER); rect(sx, y - 3, 7, 1, 0.5, M_LOOT); }
  else if (kind === 'c') { rect(sx, y - 1, 5, 2, 0.7, M_UMBER); rect(sx + 5, y - 1, 3, 1, 0.5, M_UMBER); }
}

// ---------------------------------------------------------------- the boss vault (a boss floor): where it gets real
// The same stone and the angel's iron as the crypt above it, but the crimson glows up out of the cracks, breathing like a
// heart, braziers burn crimson, the dead hang in cages and sit on pikes, and the broken halo stands colossal behind it.
function ironPillar(cx, y0, y1, hw, d = 1) {   // a riveted iron pillar, square, lit from the left
  for (let y = y0; y < y1; y++) for (let x = cx - hw; x <= cx + hw; x++) {
    const u = (x - cx + hw) / (2 * hw);
    let v = (u < 0.15 ? 0.58 : u > 0.85 ? 0.12 : 0.3 - 0.12 * u) * d;
    if ((y - y0) % 24 < 2) v += 0.14 * d;   // a band
    if ((y - y0) % 24 === 6 && (x - cx + hw) % 5 === 2) v = 0.7 * d;   // its rivets
    put(x, y, v, M_STONE);
  }
}
function fissure(mask, x0, y0, len, seed, w = 1) {   // a crack, glowing crimson from below, its pixels marked for the heartbeat
  let x = x0, y = y0;
  for (let s = 0; s < len; s++) {
    x += (hash(s, seed, 701) - 0.5) * 2.2; y += 1;
    for (let j = -w; j <= w; j++) { const px = Math.round(x) + j; if (px < 0 || px >= BW || y >= BH) continue; put(px, y, j === 0 ? 0.85 : 0.5, M_DANGER, 1); mask[y * BW + px] = 1; }
    if (hash(s, seed, 703) > 0.93) fissure(mask, x, y, Math.round(len * 0.3 * hash(s, seed, 705)), seed * 7 + s, 0);
  }
}
function heartFx(F, L, mask, ox, t) {   // the crimson breathes: a slow double beat
  const b = t % 1.7, beat = 0.62 + 0.3 * Math.exp(-b * 7) + 0.2 * Math.exp(-Math.max(0, b - 0.28) * 7) * (b > 0.28 ? 1 : 0), lw = L.w, h = Math.min(L.h, H);
  for (let y = 0; y < h; y++) { const row = y * lw, frow = y * W; for (let x = 0; x < W; x++) { const lx = (((x + ox) % lw) + lw) % lw; if (mask[row + lx]) F.V[frow + x] *= beat; } }
}
function hangCage(cx, top, len, v = 0.4, dead = true) {   // a cage on a chain, a skeleton folded in it
  chainV(cx, 0, top, v * 0.9);
  ellipse(cx, top + 1, 8, 2, v); for (let x = cx - 8; x <= cx + 8; x += 3) line(x, top + 1, x, top + len, x > cx + 3 ? v * 0.5 : v);
  rect(cx - 8, top + len, 17, 2, v); ellipse(cx, top + len + 2, 8, 2, v * 0.8);
  if (dead) { skull(cx - 3, top + 6, 0.55); for (let y = top + 13; y < top + len - 2; y += 3) line(cx - 3, y, cx + 3, y, 0.45, M_UMBER); line(cx + 4, top + len - 4, cx + 7, top + 10, 0.45, M_UMBER); }
}
function vaultBrazier(cx, fy, flames, lamps, v = 0.4) {   // an iron brazier on three legs, crimson fire in it
  line(cx - 7, fy, cx - 3, fy - 16, v); line(cx + 7, fy, cx + 3, fy - 16, v); line(cx, fy, cx, fy - 16, v * 0.7);
  poly([[cx - 9, fy - 22], [cx + 9, fy - 22], [cx + 6, fy - 15], [cx - 6, fy - 15]], (x) => v + 0.2 * clamp((cx - x + 9) / 18));
  rect(cx - 7, fy - 23, 14, 1, 0.5, M_DANGER, 1);
  for (const [ox, h] of [[-6, 4], [-3, 6], [0, 8], [3, 6], [6, 4]]) flames.push([cx + ox, fy - 24, M_DANGER, h]);
  lamps.push([cx, fy - 32, 110, 1.15, CRIMSON]);
}
function buildBossVault() {
  MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  const FW = 660, MW = 880, OW = 1400;
  // ---------- FAR: the great chamber beyond: the colossal broken halo, the angel's ribs, the cracks breathing crimson ----------
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = []; DG.farGlass = new Uint8Array(FW * FLOOR_Y);
  rect(0, 0, FW, FLOOR_Y, (x, y) => {
    const row = Math.floor(y / 10), off = (row & 1) * 11, bx = Math.floor((x + off) / 22);
    if (y % 10 === 9 || (x + off) % 22 === 21) return 0.04;
    return (0.1 + 0.08 * hash(bx, row, 711)) * lerp(0.4, 1, clamp(y / 130));
  }, M_UMBER);
  for (const hx of [165, 495]) {   // the broken halo, colossal, carved into the far wall, crimson in its gap
    for (let w = 0; w < 5; w++) brokenHalo(hx + 0.5, 74.5, 46 - w, w === 0 ? 0.42 : 0.5 - w * 0.05, w === 0 ? M_DANGER : M_STONE, 0, { gap: 0.6, spark: false, emi: w === 0 ? 1 : 0 });   // its rim catches the crimson
    for (let a = -0.3; a <= 0.3; a += 0.02) { const an = -Math.PI / 4 + a; for (let r = 40; r <= 48; r++) { const x = Math.round(hx + Math.cos(an) * r), y = Math.round(74 + Math.sin(an) * r); put(x, y, 0.7 - Math.abs(a), M_DANGER, 1); DG.farGlass[y * FW + x] = 1; } }
  }
  for (let k = 0; k < 6; k++) {   // the angel's ribs, bowed, nearer than the crypt's
    const xr = 50 + k * 110;
    for (let y = 0; y < 140; y++) { const bow = 20 * ((y - 70) / 70) ** 2, x0 = xr + bow - 10; for (let x = Math.floor(x0) - 1; x < x0 + 22; x++) { const v = ironRibV(x, y, x0, 21, lerp(0.5, 0.9, y / 140)); if (v >= 0) wput(x, y, v, M_STONE); } }
  }
  for (const [x, y, len, s] of [[100, 60, 80, 1], [260, 40, 100, 2], [400, 70, 70, 3], [580, 50, 90, 4], [320, 110, 30, 5]]) fissure(DG.farGlass, x, y, len, s);
  for (const cx of [130, 300, 450, 610]) hangCage(cx, 20 + (cx % 40), 22, 0.16, false);
  rect(0, 140, FW, 10, (x, y) => 0.07 + 0.03 * hash(x >> 2, y, 713), M_UMBER);

  // ---------- MID: iron-bound masonry, eight bays ----------
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = []; DG.midGlass = new Uint8Array(MW * FLOOR_Y);
  const bay = (k) => 55 + k * 110, SPR = 84, HS = 32, OPEN = [0, 4, 6];
  for (let y = 0; y < FLOOR_Y; y++) for (let x = 0; x < MW; x++) {
    let inA = false, ring = 0;
    for (const k of OPEN) if (inPointed(x, y, bay(k), SPR, HS)) inA = true;
    if (inA) continue;
    for (const k of OPEN) for (let r = 1; r <= 6; r++) if (inPointed(x, y, bay(k), SPR, HS + r) && !inPointed(x, y, bay(k), SPR, HS + r - 1)) ring = r;
    if (ring) { put(x, y, [0, 0.1, 0.5, 0.26, 0.44, 0.2, 0.36][ring] * lerp(0.6, 1, clamp(y / 90))); continue; }
    const row = Math.floor(y / 12), off = (row & 1) * 14, bx = Math.floor((x + off) / 28), ry = y % 12;
    let v = (ry === 11 || (x + off) % 28 === 27) ? 0.04 : 0.22 + 0.11 * hash(bx, row, 721) + 0.1 * (fbm(x / 6, y / 5, 723, MW / 6) - 0.5) + (ry === 0 ? 0.07 : 0);
    if (y % 48 >= 22 && y % 48 < 26) v = (y % 48 === 22 ? 0.42 : 0.2) + ((x % 9) === 4 && y % 48 === 24 ? 0.4 : 0);   // iron straps with rivets
    const strap = y % 48 >= 22 && y % 48 < 26, hb = hash(bx, row, 725);   // the stone runs to rust and old blood here; the iron stays iron
    put(x, y, v * lerp(0.36, 1, clamp((y - 10) / 80)), strap || v < 0.1 ? M_STONE : hb < 0.55 ? M_UMBER : hb < 0.85 ? M_DANGER : M_STONE);
  }
  // bay 4: a portcullis of iron teeth, raised: only its points show
  for (let x = bay(4) - 27; x <= bay(4) + 27; x += 6) for (let y = 40; y < 66; y++) if (inPointed(x, y, bay(4), SPR, HS)) { put(x, y, 0.3 + (x % 2) * 0.05); if (y === 65) { put(x, 66, 0.4); put(x, 67, 0.5); } }
  rect(bay(4) - 29, 52, 58, 2, 0.32);
  for (const k of OPEN) skull(bay(k) - 2, SPR - 45, 0.7);
  // bay 1: cages hung from the vault, the dead in them
  hangCage(bay(1) - 22, 36, 30, 0.42); hangCage(bay(1) + 16, 52, 26, 0.36); chainV(bay(1) - 2, 26, 96, 0.36);
  for (let k = 0; k < 8; k++) bones(bay(1) - 30 + k * 8, 144 - (k % 3), 0.48);
  // bay 2: the judgment seat: a throne of stone under the broken halo, a crimson brazier at each side
  {
    const cx = bay(2);
    brokenHalo(cx + 0.5, 62.5, 16, 0.6, M_UMBER, 0, { w: 3, gap: 0.7, bigSpark: true });
    poly([[cx - 18, 146], [cx + 18, 146], [cx + 16, 112], [cx - 16, 112]], (x) => 0.3 + 0.3 * clamp((cx + 18 - x) / 36));   // the seat's block
    rect(cx - 12, 82, 24, 32, (x, y) => 0.24 + 0.3 * clamp((cx + 12 - x) / 24) - ((y - 82) % 8 === 0 ? 0.08 : 0)); rect(cx - 14, 80, 28, 3, 0.6);   // its back
    rect(cx - 18, 108, 6, 6, 0.5); rect(cx + 12, 108, 6, 6, 0.3);   // the arms
    rect(cx - 10, 112, 20, 3, 0.5, M_DANGER); skull(cx - 2, 116, 0.6);
    for (let k = 0; k < 5; k++) skull(cx - 24 + k * 11 + (k > 2 ? 4 : 0), 140 + (k & 1), 0.5);
    vaultBrazier(cx - 38, 146, DG.flames, DG.lamps); vaultBrazier(cx + 38, 146, DG.flames, DG.lamps);
  }
  // bay 3: the wall split open, crimson in the crack, rubble at its foot
  {
    const cx = bay(3);
    for (let y = 36; y < 146; y++) { const w = 1 + 4 * Math.sin(clamp((y - 36) / 110) * Math.PI), off = 7 * Math.sin(y / 13); for (let x = Math.round(cx + off - w); x <= cx + off + w; x++) { const g = 1 - Math.abs(x - cx - off) / (w + 1); put(x, y, 0.35 + 0.55 * g, M_DANGER, 1); DG.midGlass[y * MW + x] = 1; } }
    for (let k = 0; k < 26; k++) { const rx = cx - 30 + hash(k, 1, 731) * 60, ry = 146 - hash(k, 2, 731) * 10; rect(rx, ry, 3 + hash(k, 3, 731) * 5, 2 + hash(k, 4, 731) * 3, 0.22 + 0.2 * hash(k, 5, 731)); }
    DG.lamps.push([cx, 100, 110, 0.9, CRIMSON], [cx, 140, 70, 0.7, CRIMSON]);
    fissure(DG.midGlass, cx - 40, 40, 60, 11); fissure(DG.midGlass, cx + 34, 58, 50, 12);
  }
  // bay 5: the angel's iron hand breaking out through the wall, its fingers curled over the floor
  {
    const cx = bay(5);
    ellipse(cx, 96, 30, 26, 0.03); ellipse(cx, 104, 22, 14, 0.12, M_DANGER, 1); ellipse(cx, 106, 14, 8, 0.3, M_DANGER, 1);   // the hole it came through, crimson deep in it
    DG.lamps.push([cx, 100, 80, 0.8, CRIMSON]);
    for (let k = 0; k < 18; k++) { const an = (k / 18) * Math.PI * 2; rect(cx + Math.cos(an) * 30, 96 + Math.sin(an) * 26, 4, 3, 0.4); }
    for (let f = 0; f < 4; f++) {
      const fx0 = cx - 18 + f * 11, len = 34 + (f === 1 || f === 2 ? 8 : 0);
      for (let s = 0; s < len; s++) { const k = s / len, x = fx0 + Math.sin(k * 2.2) * 8, y = 84 + s * 1.3 - k * k * 26; for (let w = -3; w <= 3; w++) { const v = ironRibV(x + w, y, x - 3, 6, 0.85); if (v >= 0) put(x + w, y, v, M_STONE); } if (s % 11 === 5) rect(x - 3, y, 7, 1, 0.66); }
    }
    for (let x = cx - 24; x <= cx + 24; x++) for (let y = 70; y < 90; y++) { const v = ironRibV(x, y, cx - 24, 48, 0.8); if (v >= 0 && Math.hypot((x - cx) / 26, (y - 84) / 12) < 1) put(x, y, v, M_STONE); }
    fissure(DG.midGlass, cx - 34, 120, 26, 13); fissure(DG.midGlass, cx + 30, 116, 30, 14);
  }
  // bay 6: skulls on pikes in a row, banners of the halo, crimson
  {
    const cx = bay(6);
    for (const ox of [-44, 44]) { poly([[cx + ox - 9, 34], [cx + ox + 9, 34], [cx + ox + 9, 92], [cx + ox, 84], [cx + ox - 9, 92]], (x, y) => 0.3 + 0.24 * Math.sin(clamp((x - cx - ox + 9) / 18) * Math.PI) - ((y - 34) % 10 === 0 ? 0.07 : 0), M_DANGER); brokenHalo(cx + ox + 0.5, 52.5, 5, 0.8, M_LOOT, 0, { w: 2, gap: 0.8, spark: false }); rect(cx + ox - 11, 32, 22, 2, 0.55, M_UMBER); }
    for (let k = 0; k < 7; k++) { const px = cx - 30 + k * 10, top = 104 + (k % 3) * 6; line(px + 2, top + 5, px + 2, 146, 0.36); skull(px, top, 0.62 - (k % 2) * 0.1); }
  }
  // bay 7: chains with hooks, a pile of bones, a brazier
  {
    const cx = bay(7);
    for (const [ox, len] of [[-26, 54], [-12, 80], [4, 40], [18, 66]]) { chainV(cx + ox, 34, 34 + len, 0.38); line(cx + ox, 34 + len, cx + ox, 40 + len, 0.5); line(cx + ox, 40 + len, cx + ox + 4, 42 + len, 0.5); line(cx + ox + 4, 42 + len, cx + ox + 5, 38 + len, 0.5); }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6 - r; c++) skull(cx - 20 + c * 7 + r * 3, 140 - r * 5, 0.42 + 0.2 * hash(r, c, 741));
    vaultBrazier(cx + 34, 146, DG.flames, DG.lamps);
  }
  // bay 0's arch: a brazier beside it
  vaultBrazier(bay(0) + 40, 146, DG.flames, DG.lamps);
  // the pillars: riveted iron, between the bays
  for (let k = 0; k <= 8; k++) {
    const cx = k * 110; ironPillar(cx, 0, 146, 9); rect(cx - 13, 138, 26, 8, (x) => 0.3 + 0.3 * clamp((cx + 13 - x) / 26)); rect(cx - 12, 40, 24, 4, 0.5);
    rect(cx - 1, 76, 2, 8, 0.4); rect(cx - 4, 84, 8, 9, 0.2); rect(cx - 5, 83, 10, 1, 0.5); rect(cx - 5, 93, 10, 1, 0.5); rect(cx - 2, 85, 4, 7, 0.85, M_DANGER, 1);   // a lantern of crimson glass
    if (k < 8) { DG.flames.push([cx, 90, M_DANGER, 3]); DG.lamps.push([cx, 88, 105, 0.9, CRIMSON]); }
  }
  rect(0, 0, MW, 30, (x, y) => (y > 24 ? (y === 25 ? 0.5 : 0.16) : 0.04 + 0.04 * y / 24));   // the iron cornice, the dark over it
  for (let x = 2; x < MW; x += 9) for (let j = 0; j < 5; j++) put(x + (j > 2 ? 1 : 0), 30 + j, 0.4 - j * 0.05);   // its spikes, pointing down

  // ---------- FORE: pikes with skulls, iron pillars, a cage, a sagging chain, a brazier ----------
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [150, 860];
  for (const cx of [150, 860]) { for (let y = 0; y < H; y++) for (let x = cx - 14; x <= cx + 14; x++) { const u = (x - cx + 14) / 28; put(x, y, u > 0.82 ? 0.22 : ((y % 30) < 3 ? 0.06 : 0.03), u > 0.82 ? M_DANGER : M_STONE); } rect(cx - 18, H - 22, 36, 22, 0.035); }
  for (const [x, h] of [[330, 46], [344, 60], [358, 40], [1030, 52], [1046, 38], [1250, 58]]) { line(x, H, x, H - h, 0.05); line(x + 1, H, x + 1, H - h, 0.04); put(x, H - h - 1, 0.08); skull(x - 2, H - h - 6, 0.14); }
  for (let x = 420; x <= 700; x++) { const y = Math.round(10 + 34 * Math.sin(((x - 420) / 280) * Math.PI)); put(x, y, (x % 4) < 2 ? 0.1 : 0.05); put(x, y + 1, 0.04); }   // a chain sagging across the vault
  hangCage(600, 44, 34, 0.07, false); skull(597, 52, 0.14);
  vaultBrazier(1160, H - 2, DG.foreFlames, DG.foreLamps, 0.06);
  for (const [x, y] of [[1180, 214], [1190, 212], [1200, 215], [1186, 208], [1196, 207]]) skull(x, y, 0.15);
  EMI = 0;
  DG.props = [[40, 178, 's'], [130, 206, 'k'], [220, 186, 'b'], [300, 212, 's'], [390, 174, 'k'], [480, 199, 'b'], [570, 188, 's'], [660, 168, 'k'], [750, 209, 'b'], [840, 182, 's']];
  DG.propP = 900;
  DG.floorFn = bossFloor; DG.propFn = bossProp;
  DG.farFx = (F, t, ox) => heartFx(F, DG.far, DG.farGlass, ox, t);
  DG.midFx = (F, t, ox) => heartFx(F, DG.mid, DG.midGlass, ox, t);
  DG.mist = { a: 0.9, mat: M_DANGER }; DG.ambient = [0.12, 0.05, 0.075]; DG.tint = 0.5;
}
// the vault's floor: great flags, cracked, crimson glowing up out of the deepest cracks
function bossFloor(F, cam, t) {
  let prevRow = -1;
  const b = (t || 0) % 1.7, beat = 0.62 + 0.3 * Math.exp(-b * 7) + (b > 0.28 ? 0.2 * Math.exp(-(b - 0.28) * 7) : 0);
  for (let y = FLOOR_Y; y < H; y++) {
    const sp = spdAt(y + 0.5), rowF = 6 / sp, row = Math.floor(rowF), joint = row !== prevRow && y > FLOOR_Y;
    prevRow = row;
    const dk = lerp(0.55, 1, (y - FLOOR_Y) / (H - FLOOR_Y)), dx = Math.round(cam * sp);
    let prevCol = null;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, wx = cam + (x + 0.5 - CX) / sp, col = Math.floor(wx / 44 + (row & 1) * 0.5);
      let v, m = hash(col, row, 751) < 0.4 ? M_UMBER : M_STONE, e = 0;
      if (joint || (prevCol !== null && col !== prevCol)) { v = 0.04; m = M_STONE; }
      else {
        v = 0.24 + 0.1 * hash(col, row, 753) + 0.1 * (vnoise(wx / 6, y / 2.4, 755) - 0.5);
        const c = Math.abs(vnoise(wx / 30, rowF * 1.3, 757) - 0.5), deep = vnoise(wx / 70, rowF * 0.6, 759) > 0.55;
        if (c < 0.018) { if (deep) { v = (0.55 + 0.35 * (1 - c / 0.018)) * beat; m = M_DANGER; e = 1; } else { v = 0.05; m = M_STONE; } }
        else if (c < 0.04 && deep) { v += 0.12 * (1 - c / 0.04) * beat; m = M_DANGER; }   // the glow on the stone beside the crack
      }
      prevCol = col;
      F.V[i] = e ? v : v * dk; F.M[i] = m; F.E[i] = e; F.T[i] = 0; F.A[i] = 1; F.DX[i] = dx;
    }
  }
}
function bossProp(sx, y, kind) {
  if (kind === 's') { skull(sx, y - 4, 0.6); bones(sx + 6, y, 0.5); }
  else if (kind === 'b') { bones(sx, y, 0.55); bones(sx + 3, y - 2, 0.45); bones(sx - 4, y + 1, 0.4); }
  else if (kind === 'k') { for (let k = 0; k < 6; k++) put(sx + k * 2, y - (k & 1), 0.36); rect(sx + 12, y - 2, 3, 3, 0.4); }   // a broken length of chain
}
