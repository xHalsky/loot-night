// ---------------------------------------------------------------------------------------------------------------
// The cathedral's second and third acts (#313, #314; Paweł, 2026-12-09; claude/loot-night-biomes.md section 2; docs/design/aoj-world.md §3):
// the Ossuary (floors 6 to 10, umber: skulls, long bones, gilt, candles) and the Iron Saint (floor 11 and deeper: inside the fallen
// angel, stone darks and crimson), each with its own boss vault (floor 10, the Bellringer's belfry; floors 15 and on, the Inquisitor's
// hall). Ports of the approved samples page's sets (design-archive-0.158:design/v2/page/aoj.js, buildOssuary and buildIronSaint) into the
// tilesets' layer format (tilesets.js: far / mid / front, each its own width, three times the old page's), the boss vaults new. Code-drawn
// stand-ins for Paweł's redraw. Colours: the umber family for act 2, stone darks and crimson (the angels' light only) for act 3.
// ---------------------------------------------------------------------------------------------------------------
function skl(x, y, v, mat = M_UMBER, eye = 0.03) {   // a skull, 5 x 5, lit from the left
  ['.###.', '#####', '#o#o#', '##.##', '.#.#.'].forEach((r, j) => [...r].forEach((c, i) => {
    if (c === '#') put(x + i, y + j, clamp(v * (i < 2 ? 1.06 : i > 3 ? 0.74 : 0.92) * (j > 2 ? 0.86 : 1)), mat); else if (c === 'o') put(x + i, y + j, eye, M_DUSK);
  }));
}
function boneH(x, y, len, v, mat = M_UMBER) {   // a long bone laid across, a knob at each end
  for (let i = 1; i < len - 1; i++) { put(x + i, y, v, mat); put(x + i, y + 1, v * 0.6, mat); }
  for (const ex of [x, x + len - 1]) { put(ex, y - 1, v * 0.92, mat); put(ex, y, v, mat); put(ex, y + 1, v * 0.74, mat); put(ex, y + 2, v * 0.5, mat); }
}
function sklW(x, y, v, W_, mat = M_UMBER, eye = 0.03) {   // a skull drawn across a layer's seam (wrapping at width W_)
  ['.###.', '#####', '#o#o#', '##.##', '.#.#.'].forEach((r, j) => [...r].forEach((c, i) => {
    const px = (((x + i) % W_) + W_) % W_;
    if (c === '#') put(px, y + j, clamp(v * (i < 2 ? 1.06 : i > 3 ? 0.74 : 0.92) * (j > 2 ? 0.86 : 1)), mat); else if (c === 'o') put(px, y + j, eye, M_DUSK);
  }));
}
// the Ossuary's candle: wax, a drip, a flame the mid layer lights
function osCandle(x, y, h, flames) { candleWax(x, y, h, flames); }

// ================================================================ act 2: the Ossuary
// Walls of stacked skulls in rows between bands of long bones, pillars of skulls under femur capitals, arches of femurs radiating. A
// jewelled catacomb saint sits in his niche in gilt armour, a reliquary in another, a chandelier of bones hangs from the vault: the main
// light. Packed earth with bone shards for the floor. Warm and close.
function osBoneWall(MW, OPEN, springY, hs) {   // the bone wall: skull rows and femur bands round the open arches, the arches' rings of femurs
  for (let y = 0; y < FLOOR_Y; y++) for (let x = 0; x < MW; x++) {
    let inArch = false; for (const k of OPEN) if (inPointed(x, y, 55 + k * 110, springY, hs)) { inArch = true; break; }
    if (inArch) continue;
    if (y < 30) put(x, y, 0.05 + 0.04 * (y / 30), M_DUSK); else put(x, y, 0.035, M_DUSK);
  }
  for (let row = 0; row < 11; row++) {
    const y0 = 30 + row * 10, dk = lerp(0.58, 1, clamp(row / 8));
    for (let x = (row & 1) * 3; x < MW; x += 6) { let skip = false; for (const k of OPEN) if (inPointed(x + 2, y0 + 2, 55 + k * 110, springY, hs + 5)) { skip = true; break; } if (!skip) skl(x, y0, (0.5 + 0.14 * hash(x, row, 506)) * dk, M_UMBER, 0.02); }
    for (let x = (row & 1) * 7; x < MW; x += 14) { let skip = false; for (const k of OPEN) if (inPointed(x + 7, y0 + 7, 55 + k * 110, springY, hs + 5)) { skip = true; break; } if (!skip) boneH(x, y0 + 6, 13, (0.62 + 0.12 * hash(x, row, 507)) * dk); }
  }
  for (const k of OPEN) {   // an arch of femurs, radiating
    const ax = 55 + k * 110;
    for (let y = 30; y < FLOOR_Y; y++) for (let x = ax - hs - 9; x <= ax + hs + 9; x++) {
      if (x < 0 || x >= MW) continue;
      if (inPointed(x, y, ax, springY, hs)) continue;
      if (!inPointed(x, y, ax, springY, hs + 7)) continue;
      const a = y < springY ? Math.atan2(springY - y, Math.abs(x + 0.5 - ax)) : 0, seg = y < springY ? Math.floor(a / 0.16) : Math.floor((y - springY) / 7);
      const ring = inPointed(x, y, ax, springY, hs + 1) ? 0 : inPointed(x, y, ax, springY, hs + 6) ? 1 : 2;
      let v = ring === 1 ? 0.7 - 0.2 * ((y < springY ? (a / 0.16) % 1 : ((y - springY) % 7) / 7) < 0.2 ? 1 : 0) : 0.3;
      put(x, y, v * lerp(0.7, 1, clamp((y - 30) / 60)) + (x < ax ? 0.04 : -0.06), M_UMBER);
    }
    skl(ax - 2, springY - 45, 0.86, M_UMBER, 0.02);
  }
}
function osPillar(cx, MW, flames, lamps, tall) {   // a pillar of stacked skulls under a femur capital, a ledge of candles
  for (let y = 30; y < 142; y++) for (let x = cx - 9; x <= cx + 9; x++) put((((x) % MW) + MW) % MW, y, 0.03, M_DUSK);   // the dark behind it
  for (let y = 32; y < 140; y += 6) for (let c = 0; c < 3; c++) sklW(cx - 8 + c * 6 + ((y >> 1) & 1 ? 1 : 0) - 1, y, (0.62 + 0.12 * hash(c, y, 508)) * (c === 0 ? 1.06 : c === 2 ? 0.78 : 0.92), MW);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 22; i++) put((((cx - 11 + i) % MW) + MW) % MW, 26 + j * 3, 0.78 - j * 0.1, M_UMBER);
  for (let y = 140; y < 146; y++) for (let x = cx - 12; x < cx + 12; x++) put((((x) % MW) + MW) % MW, y, 0.36 + 0.24 * clamp((cx + 12 - x) / 24), M_UMBER);
  for (let i = 0; i < 20; i++) put((((cx - 10 + i) % MW) + MW) % MW, 84 + (i & 1 ? 0 : 0), 0.44, M_UMBER);
  if (flames) for (const [ox, h] of [[-9, 5], [-1, 8], [8, 5]]) osCandle(cx + ox, 81 + (ox === -1 ? 3 : 0), h, flames);
  if (lamps) lamps.push([cx, 74, 120, tall ? 1.05 : 0.95]);
}
function osSaint(cx, flames, lamps) {   // bay: the jewelled saint seated in his niche, gilt armour on bones, a crown, candles at his feet
  rect(cx - 18, 52, 36, 88, 0.025, M_DUSK); ellipse(cx, 52, 18, 12, 0.025, M_DUSK);
  for (let y = 40; y < 140; y++) for (let x = cx - 21; x <= cx + 21; x++) {
    const inner = y >= 52 ? Math.abs(x + 0.5 - cx) <= 18 : Math.hypot((x + 0.5 - cx) / 18, (y + 0.5 - 52) / 12) <= 1, outer = y >= 52 ? Math.abs(x + 0.5 - cx) <= 21 : Math.hypot((x + 0.5 - cx) / 21, (y + 0.5 - 52) / 14) <= 1;
    if (outer && !inner) put(x, y, 0.52 + 0.3 * clamp((cx - x) / 20), M_UMBER);   // the niche's gilt frame
  }
  rect(cx - 12, 108, 24, 4, 0.5, M_UMBER); rect(cx - 12, 70, 3, 40, 0.42, M_UMBER); rect(cx + 9, 70, 3, 40, 0.32, M_UMBER); rect(cx - 10, 112, 20, 28, (x) => 0.18 + 0.2 * clamp((cx + 10 - x) / 20), M_UMBER);   // the throne
  for (const sd of [-1, 1]) { rect(cx + sd * 4 - 1, 112, 3, 18, (x) => (x === cx + sd * 4 - 1 ? 0.95 : 0.7), M_UMBER); rect(cx + sd * 4 - 2, 130, 5, 3, 0.9, M_UMBER); }   // bone legs, gilt greaves
  poly([[cx - 8, 86], [cx + 8, 86], [cx + 7, 108], [cx - 7, 108]], (x, y) => 0.64 + 0.34 * clamp((cx + 8 - x) / 16) - ((y - 86) % 5 === 0 ? 0.14 : 0), M_UMBER);   // the gilt breastplate
  for (const [gx, gy, m] of [[cx - 3, 92, M_MAGIC], [cx + 3, 92, M_MOSS], [cx, 99, M_MAGIC], [cx - 4, 103, M_MOSS], [cx + 4, 103, M_MAGIC]]) { put(gx, gy, 0.95, m, 1); put(gx + 1, gy, 0.6, m, 1); }   // its gems
  for (let k = 0; k < 3; k++) line(cx - 6, 80 + k * 2, cx + 6, 80 + k * 2, 0.86, M_UMBER);   // ribs above
  for (const sd of [-1, 1]) { line(cx + sd * 8, 86, cx + sd * 11, 100, 0.86, M_UMBER); line(cx + sd * 11, 100, cx + sd * 10, 107, 0.8, M_UMBER); }   // arms on the throne's arms
  line(cx - 12, 94, cx - 12, 74, 0.9, M_UMBER); ellipse(cx - 11.5, 72.5, 2, 2, 0.95, M_UMBER);   // a sceptre
  skl(cx - 2, 71, 0.96, M_UMBER, 0.02);   // the skull wearing a crown
  for (let x = cx - 4; x <= cx + 4; x++) put(x, 70, 0.92, M_UMBER);
  for (const px of [cx - 4, cx - 1, cx + 2, cx + 4]) { put(px, 69, 0.9, M_UMBER); put(px, 68, 0.95, M_UMBER); }
  put(cx, 69, 0.9, M_MAGIC, 1);
  for (const [ox, h] of [[-16, 8], [-13, 5], [-19, 4], [14, 7], [17, 5], [12, 4]]) osCandle(cx + ox, 140, h, flames);
  lamps.push([cx - 14, 130, 80, 0.75], [cx + 14, 131, 80, 0.7], [cx, 96, 50, 0.35]);
}
function osReliquary(cx, fy, flames, lamps) {   // bay: a gilt reliquary on a stand in a niche, a crowned skull behind its glass
  rect(cx - 18, 56, 36, 84, 0.025, M_DUSK); ellipse(cx, 56, 18, 12, 0.025, M_DUSK);
  for (let y = 44; y < 140; y++) for (let x = cx - 21; x <= cx + 21; x++) {
    const inner = y >= 56 ? Math.abs(x + 0.5 - cx) <= 18 : Math.hypot((x + 0.5 - cx) / 18, (y + 0.5 - 56) / 12) <= 1, outer = y >= 56 ? Math.abs(x + 0.5 - cx) <= 21 : Math.hypot((x + 0.5 - cx) / 21, (y + 0.5 - 56) / 14) <= 1;
    if (outer && !inner) put(x, y, 0.5 + 0.3 * clamp((cx - x) / 20), M_UMBER);
  }
  rect(cx - 3, fy - 14, 6, 14, (x) => 0.36 + 0.3 * clamp((cx + 3 - x) / 6), M_UMBER); rect(cx - 9, fy - 2, 18, 2, 0.5, M_UMBER);
  poly([[cx - 13, fy - 34], [cx + 13, fy - 34], [cx + 12, fy - 14], [cx - 12, fy - 14]], (x, y) => 0.62 + 0.32 * clamp((cx + 13 - x) / 26) - ((x + y) % 5 === 0 ? 0.1 : 0), M_UMBER);
  rect(cx - 9, fy - 31, 18, 14, 0.06, M_DUSK); for (let y = fy - 31; y < fy - 17; y++) put(cx - 9 + ((y - fy) & 7), y, 0.3, M_STONE, 1);
  skl(cx - 3, fy - 26, 0.92, M_UMBER, 0.02); for (let x = cx - 4; x <= cx + 2; x++) put(x, fy - 27, 0.95, M_UMBER); for (const px of [cx - 4, cx - 1, cx + 2]) put(px, fy - 28, 0.95, M_UMBER);
  poly([[cx - 14, fy - 34], [cx, fy - 44], [cx + 14, fy - 34]], (x) => 0.7 + 0.28 * clamp((cx + 14 - x) / 28), M_UMBER);
  line(cx, fy - 44, cx, fy - 49, 0.9, M_UMBER); line(cx - 2, fy - 47, cx + 2, fy - 47, 0.9, M_UMBER);
  for (const sx of [cx - 14, cx + 13]) rect(sx, fy - 34, 1, 20, 0.9, M_UMBER);
  osCandle(cx - 18, fy, 6, flames); osCandle(cx + 17, fy, 8, flames);
  lamps.push([cx - 17, fy - 6, 60, 0.6], [cx + 18, fy - 8, 60, 0.6]);
}
function osChandelier(cx, MW, flames, lamps, grand) {   // bay: a chandelier of bones hanging from the vault, candles on its tiers
  for (let y = 0; y < 30; y++) put(cx, y, 0.45, M_UMBER);
  const tier = (ty, rx, n) => {
    for (let k = 0; k < n; k++) { const a = (k / (n - 1)) * Math.PI, x = cx - Math.cos(a) * rx, y = ty + Math.sin(a) * 4; skl(Math.round(x) - 2, Math.round(y), 0.82 - 0.2 * (k / n), M_UMBER, 0.02); }
    for (let x = cx - rx; x <= cx + rx; x++) put(x, ty + 5 + Math.round(Math.sin((x - cx + rx) / (2 * rx) * Math.PI) * 4), 0.7, M_UMBER);
  };
  tier(30, 10, 5); tier(42, 18, 7); tier(56, 26, 9);
  if (grand) tier(70, 34, 11);
  for (let k = 0; k < 9; k++) { const x = cx - 26 + k * 6.5, y = (grand ? 70 : 56) + Math.round(Math.sin(k / 8 * Math.PI) * 4); line(x, y + 6, x, y + 14 + (k % 3) * 3, 0.66, M_UMBER); }
  const cs = [[-10, 30], [10, 30], [-18, 42], [18, 42], [0, 42], [-26, 56], [26, 56], [-13, 56], [13, 56]]; if (grand) cs.push([-34, 70], [34, 70], [-17, 70], [17, 70], [0, 70]);
  for (const [ox, oy] of cs) osCandle(cx + ox, oy, 4, flames);
  lamps.push([cx, 46, 110, 1.1], [cx - 22, 58, 60, 0.5], [cx + 22, 58, 60, 0.5]);
  if (grand) lamps.push([cx, 70, 120, 0.9]);
}
function buildOssuary() {
  MAT = M_UMBER; EMI = 0; TAG = 0; DXV = 0;
  const FW = 660, MW = 880, OW = 1400;
  // ---------- FAR: an endless arcade of skull pillars in the dark ----------
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = [];
  rect(0, 0, FW, 128, (x, y) => 0.04 + 0.03 * vnoise(x / 6, y / 6, 501, FW / 6), M_DUSK);
  for (let k = 0; k < 10; k++) {
    const px = 33 + k * 66;
    for (let y = 30; y < 128; y += 6) for (let c = -1; c <= 1; c++) sklW(px - 2 + c * 5 + ((y / 6) & 1 ? 2 : 0), y, 0.2 + 0.06 * hash(k, y, 502), FW, M_UMBER, 0.02);
    for (let y = 0; y < 30; y++) { const w = 10 + Math.round((30 - y) * 0.9); for (let x = px - w; x <= px + w; x++) if (hash(x, y, 503) > 0.55) wput(x, y, 0.1 + 0.06 * hash(x, y, 504), M_UMBER); }
    DG.farFlames.push([px - 6, 118], [px + 7, 120]);
  }
  rect(0, 128, FW, 22, (x, y) => ((y - 128) % 5 === 0 ? 0.05 : 0.12 + 0.05 * vnoise(x / 3, y, 505, FW / 3)), M_UMBER);
  // ---------- MID: the bone wall, eight bays ----------
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = [];
  osBoneWall(MW, [0, 2, 4, 6], 82, 30);
  for (let k = 0; k <= 8; k++) osPillar(k * 110, MW, k < 8 ? DG.flames : null, k < 8 ? DG.lamps : null);   // k 8 is k 0 across the seam
  osSaint(55 + 110, DG.flames, DG.lamps);                         // bay 1
  osChandelier(55 + 330, MW, DG.flames, DG.lamps);                // bay 3
  osReliquary(55 + 550, 140, DG.flames, DG.lamps);                // bay 5
  osChandelier(55 + 770, MW, DG.flames, DG.lamps, true);          // bay 7, the grand one
  // ---------- FORE: pillars of skulls, a garland of bones, a heap of skulls ----------
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [90, 790];
  for (const sh of [0, 700]) {
    for (let y = 0; y < H; y += 6) for (let c = 0; c < 4; c++) skl(78 + sh + c * 6 + ((y >> 1) & 1 ? 2 : 0), y, 0.12 + (c === 3 ? 0.12 : 0), M_UMBER, 0.01);
    for (let k = 0; k <= 30; k++) { const q = k / 30, x = 300 + sh + q * 70, y = 6 + Math.sin(q * Math.PI) * 26; skl(Math.round(x) - 2, Math.round(y), 0.14, M_UMBER, 0.01); }
    for (const [x, y] of [[470, 212], [478, 214], [486, 211], [474, 206], [482, 205], [478, 199]]) skl(x + sh, y, 0.16, M_UMBER, 0.01);
  }
  EMI = 0;
  DG.props = [[60, 172, 's'], [140, 205, 'b'], [230, 183, 'b'], [300, 214, 's'], [410, 176, 's'], [520, 200, 'b'], [610, 187, 's'], [700, 168, 'b'], [790, 209, 'b'], [860, 180, 's']];
  DG.propP = 900;
  DG.floorFn = floorOssuary; DG.propFn = undefined;
  DG.mist = { a: 0.8, mat: M_UMBER }; DG.ambient = [0.1, 0.07, 0.12]; DG.tint = 0.28;
}
function floorOssuary(F, cam) {   // packed earth with bone shards in it
  for (let y = FLOOR_Y; y < H; y++) {
    const sp = spdAt(y + 0.5), dk = lerp(0.6, 1, (y - FLOOR_Y) / (H - FLOOR_Y)), dx = Math.round(cam * sp);
    for (let x = 0; x < W; x++) {
      const i = y * W + x, wx = cam + (x + 0.5 - CX) / sp, rowF = 9 / sp;
      let v = 0.22 + 0.08 * vnoise(wx / 7, rowF * 2.2, 511) + 0.05 * (hash(Math.floor(wx / 2), Math.floor(rowF * 4), 512) - 0.5), m = M_UMBER;
      const sh = hash(Math.floor(wx / 3), Math.floor(rowF * 3), 513);
      if (sh > 0.93) v = 0.62 + 0.25 * hash(Math.floor(wx), y, 514);
      if (vnoise(wx / 18, rowF * 1.4, 515) > 0.72) { v = 0.08; m = M_DUSK; }
      F.V[i] = v * dk; F.M[i] = m; F.E[i] = 0; F.T[i] = 0; F.A[i] = 1; F.DX[i] = dx;
    }
  }
}

// ================================================================ act 2's boss vault: the Bellringer's belfry (floor 10)
// The bone wall again, but the hall is a belfry: great bells hang in the dark far hall; in the wall two bells of gilt bronze hang from an oak
// beam, their ropes wrapped in bone to the floor; choir stalls of skulls with candles; the chandelier of bones over the aisle. Darker and
// closer than the rooms. No crimson: the umber family only.
function bellShape(cx, top, w, h, v, mat = M_UMBER) {   // a bell hung by its crown: a waisted body, a flared lip, the lip's bright edge
  for (let y = 0; y < h; y++) {
    const q = y / h, hw = (w / 2) * (0.26 + 0.74 * Math.pow(Math.sin(q * Math.PI / 2), 0.7)) * (q > 0.84 ? 1 + (q - 0.84) * 1.8 : 1);   // a dome, straight sides, a flared lip
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x + 0.5 - (cx - hw)) / (2 * hw), band = (y % 12) < 2 ? 0.14 : 0;
      put(x, top + y, clamp((0.18 + 0.7 * (1 - u) * Math.sin(Math.min(1, u * 1.1) * Math.PI)) * v + band), mat);
    }
  }
  rect(Math.floor(cx - w / 2 * 1.19), top + h - 2, Math.ceil(w * 1.19), 2, 0.86 * v, mat);   // the lip's bright edge
  rect(Math.floor(cx - 2), top - 5, 5, 6, 0.5 * v, mat);   // the crown
  ellipse(cx + 0.5, top + h + 1, w / 2 * 1.1, 1.4, 0.04, M_DUSK);   // the dark of the mouth
}
function boneRope(x, y0, y1, v = 0.6) {   // a rope wrapped in small bones: links of pale and dark
  for (let y = y0; y < y1; y++) { const k = (y - y0) % 4; put(x, y, k < 2 ? v : v * 0.42, M_UMBER); if (k === 1) { put(x - 1, y, v * 0.8, M_UMBER); put(x + 1, y, v * 0.5, M_UMBER); } }
}
function buildOssuaryBoss() {
  MAT = M_UMBER; EMI = 0; TAG = 0; DXV = 0;
  const FW = 660, MW = 880, OW = 1400;
  // ---------- FAR: the dark belfry: arches of bone, great bells hanging in the dark ----------
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = [];
  rect(0, 0, FW, 128, (x, y) => 0.035 + 0.03 * vnoise(x / 8, y / 8, 801, FW / 8), M_DUSK);
  for (let k = 0; k < 10; k++) {   // ribs of femurs on the dark vault
    const px = 33 + k * 66;
    for (let y = 0; y < 34; y++) { const w = 6 + Math.round((34 - y) * 0.8); for (let x = px - w; x <= px + w; x++) if (hash(x, y, 802) > 0.6) wput(x, y, 0.1 + 0.06 * hash(x, y, 803), M_UMBER); }
    for (let y = 34; y < 128; y += 7) for (let c = -1; c <= 1; c++) sklW(px - 2 + c * 5 + ((y / 7) & 1 ? 2 : 0), y, 0.14 + 0.05 * hash(k, y, 804), FW, M_UMBER, 0.02);
  }
  for (const [bx, top, w, h] of [[110, 6, 40, 54], [330, 4, 54, 70], [540, 8, 36, 48]]) {   // three great bells, far, dim; the nearest hangs mid-hall
    boneRope(bx, 0, top, 0.22); bellShape(bx, top, w, h, 0.3);
    DG.farFlames.push([bx - w * 0.6, 118]);
  }
  rect(0, 128, FW, 22, (x, y) => ((y - 128) % 5 === 0 ? 0.05 : 0.1 + 0.05 * vnoise(x / 3, y, 805, FW / 3)), M_UMBER);
  // ---------- MID: the bone wall, eight bays; two great bells, choir stalls, the chandelier ----------
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = [];
  osBoneWall(MW, [0, 4], 82, 30);
  for (let k = 0; k <= 8; k++) osPillar(k * 110, MW, k < 8 ? DG.flames : null, k < 8 ? DG.lamps : null, true);
  for (const k of [2, 6]) {   // the great bell, hung from an oak beam, its rope wrapped in bone down to the floor
    const cx = 55 + k * 110, big = k === 2;
    rect(cx - 50, 30, 100, 6, (x, y) => 0.22 + 0.1 * hash(x >> 2, y, 810) + (y === 30 ? 0.2 : 0), M_UMBER);   // the oak beam
    for (let x = cx - 46; x <= cx + 46; x += 8) { put(x, 33, 0.7, M_STONE); }   // its iron pins
    const w = big ? 62 : 46, h = big ? 86 : 64;
    rect(cx - 2, 36, 5, 6, 0.4, M_STONE);   // the iron yoke strap
    bellShape(cx, 42, w, h, big ? 1 : 0.84); boneRope(cx - 18, 36 + 12, 144, 0.62);
    rect(cx - 5, 144, 10, 2, 0.5, M_UMBER); for (let k2 = 0; k2 < 3; k2++) skl(cx - 20 + k2 * 4, 139, 0.78 - 0.1 * k2, M_UMBER, 0.02);
    for (const [ox, hh] of [[-34, 8], [-30, 5], [32, 7], [36, 4]]) osCandle(cx + ox, 144, hh, DG.flames);
    DG.lamps.push([cx - 32, 134, 80, 0.8], [cx + 34, 135, 70, 0.7], [cx, 100, big ? 130 : 90, big ? 0.55 : 0.4]);
  }
  for (const k of [1, 5]) {   // the choir stalls: shelves of skulls with a candle between each, behind iron rails
    const cx = 55 + k * 110;
    rect(cx - 30, 56, 60, 86, 0.03, M_DUSK);
    for (let r = 0; r < 4; r++) {
      const y = 62 + r * 20; rect(cx - 30, y + 12, 60, 3, 0.5, M_UMBER); rect(cx - 30, y + 15, 60, 1, 0.1, M_UMBER);
      for (let c = 0; c < 6; c++) skl(cx - 28 + c * 10, y + 7, 0.6 + 0.12 * hash(c, r, 811), M_UMBER, 0.02);
      if (r % 2 === 0) for (const ox of [-15, 15]) osCandle(cx + ox, y + 12, 5, DG.flames);
    }
    rect(cx - 32, 56, 2, 86, 0.6, M_UMBER); rect(cx + 31, 56, 2, 86, 0.3, M_UMBER);
    DG.lamps.push([cx, 90, 80, 0.55]);
  }
  for (const k of [3, 7]) osChandelier(55 + k * 110, MW, DG.flames, DG.lamps, true);
  // ---------- FORE: a bell rope's pull, a pillar of skulls, a hanging bell's edge in silhouette ----------
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [100, 800];
  for (const sh of [0, 700]) {
    for (let y = 0; y < H; y += 6) for (let c = 0; c < 4; c++) skl(88 + sh + c * 6 + ((y >> 1) & 1 ? 2 : 0), y, 0.11 + (c === 3 ? 0.1 : 0), M_UMBER, 0.01);
    boneRope(360 + sh, 0, 120, 0.1); rect(356 + sh, 118, 9, 5, 0.12, M_UMBER);   // a rope and its worn grip, in silhouette
    for (let k = 0; k <= 26; k++) { const q = k / 26, x = 520 + sh + q * 80, y = 4 + Math.sin(q * Math.PI) * 24; skl(Math.round(x) - 2, Math.round(y), 0.13, M_UMBER, 0.01); }
  }
  EMI = 0;
  DG.props = [[60, 176, 's'], [150, 208, 'b'], [250, 186, 'b'], [340, 212, 's'], [440, 178, 'b'], [540, 202, 's'], [640, 190, 'b'], [730, 170, 's'], [820, 207, 'b']];
  DG.propP = 900;
  DG.floorFn = floorBelfry; DG.propFn = undefined;
  DG.mist = { a: 0.9, mat: M_UMBER }; DG.ambient = [0.095, 0.062, 0.105]; DG.tint = 0.34;
}
function floorBelfry(F, cam) {   // great flags of dark earth stone laid in bone dust, a joint every row
  let prevRow = -1;
  for (let y = FLOOR_Y; y < H; y++) {
    const sp = spdAt(y + 0.5), rowF = 6 / sp, row = Math.floor(rowF), joint = row !== prevRow && y > FLOOR_Y, dk = lerp(0.55, 1, (y - FLOOR_Y) / (H - FLOOR_Y)), dx = Math.round(cam * sp);
    prevRow = row; let prevCol = null;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, wx = cam + (x + 0.5 - CX) / sp, col = Math.floor(wx / 44 + (row & 1) * 0.5);
      let v, m = M_UMBER;
      if (joint || (prevCol !== null && col !== prevCol)) { v = 0.05; m = M_DUSK; }
      else {
        v = 0.2 + 0.09 * hash(col, row, 821) + 0.08 * (vnoise(wx / 6, y / 2.4, 823) - 0.5);
        if (hash(Math.floor(wx / 3), Math.floor(rowF * 4), 825) > 0.95) v = 0.6 + 0.25 * hash(Math.floor(wx), y, 826);   // a bone in the dust
        if (vnoise(wx / 26, rowF * 1.2, 827) > 0.74) { v = 0.07; m = M_DUSK; }
      }
      prevCol = col;
      F.V[i] = v * dk; F.M[i] = m; F.E[i] = 0; F.T[i] = 0; F.A[i] = 1; F.DX[i] = dx;
    }
  }
}

// ================================================================ act 3: the Iron Saint
// Inside the fallen angel: riveted hull plates streaked with rust, colossal ribs at the bay joints, pipes like an organ with crimson vents, a
// gothic tracery plate with crimson light behind it, the great eye (an iron socket of rings round a crimson lens: the room's light), a tear in
// the hull that lets the moon in. An iron grating for the floor. Dark and cold. Stone darks; the crimson is the angel's, always.
function isHull(MW) {   // the riveted plates: staggered rows of 36 x 24, bevel and seams, rust streaks running down from the rivets
  for (let y = 0; y < FLOOR_Y; y++) for (let x = 0; x < MW; x++) {
    const row = Math.floor(y / 24), off = (row & 1) * 18, px = Math.floor((x + off) / 36), fx = (x + off) % 36, fy = y % 24;
    let v = 0.2 + 0.08 * hash(px, row, 603) + 0.06 * (fbm(x / 7, y / 7, 604, MW / 7) - 0.5) - 0.06 * (fy / 24);
    if (fx === 0 || fy === 0) v = 0.03; else if (fx === 1 || fy === 1) v += 0.14;
    if ((fy === 3 || fy === 21) && fx % 5 === 2) v = 0.72; if ((fx === 3 || fx === 33) && fy % 5 === 2) v = 0.66;
    let m = M_STONE;
    if (hash(Math.floor(x / 2), row, 605) > 0.86 && fy > 4 && fy < 4 + 14 * hash(Math.floor(x / 2), row, 606)) { m = M_UMBER; v = 0.22 + 0.12 * hash(x, y, 607); }
    put(x, y, v * lerp(0.5, 1, clamp(y / 90)), m);
  }
}
function isTear(cx, beams, big) {   // a tear in the hull, the night sky and the moon outside; bent plate edges; a cold beam falls from it
  const s = big ? 1.25 : 1, P = [[-26, 24], [-10, 14], [4, 20], [22, 12], [30, 30], [22, 52], [28, 74], [8, 96], [-14, 88], [-28, 66], [-20, 44]].map(([a, b]) => [cx + a * s, b]);
  poly(P, (x, y) => { const sky = 0.16 + 0.22 * (1 - y / 100); return hash(x, y, 608) > 0.985 ? 0.9 : sky; }, M_STONE, 1);
  ellipse(cx + 10 * s, 36, 9, 9, (x, y) => (Math.hypot(x - cx - 6 * s, y - 32) < 8 ? 0.96 : 0.8), M_STONE, 1);   // the moon
  for (let k = 0; k < P.length; k++) { const [x0, y0] = P[k], [x1, y1] = P[(k + 1) % P.length]; line(x0, y0, x1, y1, 0.78, M_STONE); line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, 0.3, M_STONE); }
  beams.push([cx + 6 * s, 30, cx - 30 * s, 146, 22 * s]);
}
function isPipes(cx, lamps, glass, MW) {   // pipes like an organ: banded, bell-mouthed, vents breathing a crimson glow
  rect(cx - 36, 40, 72, 100, 0.03, M_STONE);
  for (let k = 0; k < 11; k++) {
    const px = cx - 33 + k * 6, top = 44 + Math.round(Math.abs(k - 5) * 7 + 6 * hash(k, 1, 609));
    rect(px, top, 5, 140 - top, (x) => [0.18, 0.5, 0.66, 0.42, 0.12][x - px], M_STONE);
    rect(px - 1, top - 2, 7, 2, 0.72, M_STONE); rect(px - 1, top, 7, 1, 0.1, M_STONE);
    for (let y = top + 10; y < 136; y += 16) { rect(px, y, 5, 1, 0.8, M_STONE); rect(px, y + 1, 5, 1, 0.08, M_STONE); }
    if (k % 3 === 1) { rect(px + 1, top + 4, 3, 2, 0.7, M_DANGER, 1); lamps.push([px + 2, top + 5, 30, 0.35, CRIMSON]); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) glass[(top + 4 + j) * MW + px + 1 + i] = 1; }
  }
  rect(cx - 38, 136, 76, 6, (x) => 0.3 + 0.3 * clamp((cx + 38 - x) / 76), M_STONE); rivets(cx - 36, 138, cx + 36, 138, 14, 0.85);
}
function isTracery(cx, lamps, glass, MW) {   // a plate cut in gothic tracery, crimson light behind it
  for (let y = 26; y < 140; y++) for (let x = cx - 32; x <= cx + 32; x++) {
    const inArch = inPointed(x, y, cx, 70, 28), inner = inPointed(x, y, cx, 70, 25);
    if (!inArch) continue;
    if (!inner) { put(x, y, 0.5 + 0.3 * clamp((cx - x) / 30), M_STONE); continue; }
    const u = x + 0.5 - cx, vv = y + 0.5;
    const q1 = Math.hypot(u, vv - 52) < 10 && !(Math.hypot(u, vv - 52) < 2.5), qf = [[-6, 52], [6, 52], [0, 46], [0, 58]].some(([a, b]) => Math.hypot(u - a, vv - b) < 5.4);
    const lancet = (Math.abs(u) > 3 && Math.abs(u) < 11 && vv > 74 && vv < 132) || (Math.abs(u) > 14 && Math.abs(u) < 21 && vv > 82 && vv < 132);
    if (qf || lancet) { put(x, y, 0.42 + 0.4 * clamp(1 - Math.hypot(u, vv - 90) / 50), M_DANGER, 1); glass[y * MW + x] = 1; }
    else put(x, y, 0.14 + 0.1 * clamp((cx - x) / 25) + (q1 && !qf ? 0.2 : 0), M_STONE);
  }
  lamps.push([cx, 90, 90, 0.55, CRIMSON]);
}
function isEye(cx, cy, R, lamps, glass, MW, dead) {   // the great eye: an iron socket of concentric rings, radial bolts, the crimson lens (dead: the lens dark)
  for (let y = cy - R; y <= Math.min(FLOOR_Y - 1, cy + R); y++) for (let x = cx - R; x <= cx + R; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R * 44, a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), lit = 0.5 + 0.5 * Math.cos(a + 2.3);
    if (d > 43.5) continue;
    let v, m = M_STONE, e = 0;
    if (d > 39) v = 0.3 + 0.5 * lit; else if (d > 37) v = 0.05; else if (d > 28) { v = 0.3 + 0.34 * lit; if (Math.abs(((a + Math.PI) / (Math.PI / 8)) % 1 - 0.5) < 0.12 && d > 30 && d < 35) v = 0.92; }
    else if (d > 26) v = 0.04; else if (d > 18) v = 0.22 + 0.22 * lit + ((Math.floor(a * 6) & 1) ? 0.08 : 0); else if (d > 16) v = 0.8 * lit + 0.12;
    else if (dead) v = 0.05 + 0.05 * (1 - d / 16);
    else { m = M_DANGER; e = 1; v = 0.35 + 0.6 * (1 - d / 16) ** 1.4; glass[y * MW + x] = 1; if (Math.hypot(x - cx + 6, y - cy + 6) < 3.5) { m = M_STONE; v = 0.95; e = 0; glass[y * MW + x] = 0; } }
    if (x >= 0 && x < MW) put(x, y, v, m, e);
  }
  if (!dead) lamps.push([cx, cy, R * 3, R > 50 ? 1.5 : 1.25, CRIMSON]);
}
function isRibs(MW, wide) {   // ribs at the bay joints: colossal riveted beams, bowed, a band of dark across each
  for (let k = 0; k <= 8; k++) {
    const xr = k * 110;
    for (let y = 0; y < FLOOR_Y; y++) { const x0 = xr - 12 + 10 * ((y - 70) / 80) ** 2; for (let x = Math.floor(x0) - 1; x < x0 + (wide ? 28 : 24); x++) { const v = ironRibV(x, y, x0, wide ? 27 : 23, 1.15); if (v >= 0 && x >= 0 && x < MW) put(x, y, Math.min(0.95, v), M_STONE); } }
    for (let y = 8; y < 146; y += 34) for (let x = xr - 13; x < xr + 13; x++) if (x >= 0 && x < MW) put(x, y, 0.06, M_STONE);
  }
}
function isFar(FW, ribGap, eyes) {   // the dark hollow of the body, ribs receding, a few far eye-lights
  rect(0, 0, FW, 128, (x, y) => 0.03 + 0.03 * vnoise(x / 9, y / 9, 601, FW / 9), M_STONE);
  for (let k = 0; k < Math.floor(FW / ribGap); k++) { const xr = 20 + k * ribGap; for (let y = 0; y < 128; y++) { const x0 = xr + 10 * ((y - 60) / 60) ** 2 - 5; for (let x = Math.floor(x0); x < x0 + 9; x++) { const v = ironRibV(x, y, x0, 9, 0.5); if (v >= 0) wput(x, y, v * 0.7, M_STONE); } } }
  for (const [x, y] of eyes) { wput(x, y, 0.7, M_DANGER, 1); wput(x + 1, y, 0.4, M_DANGER, 1); }
  rect(0, 128, FW, 22, (x, y) => ((y - 128) % 4 === 0 ? 0.04 : 0.1 + 0.04 * hash(x >> 2, y, 602)), M_STONE);
}
function isFore(OW) {   // a rib in silhouette, a hanging chain, twice round
  for (const sh of [0, 700]) {
    for (let y = 0; y < H; y++) { const x0 = 80 + sh + 8 * ((y - 100) / 120) ** 2; for (let x = Math.floor(x0); x < x0 + 26; x++) { const u = (x - x0) / 26; put(x, y, u > 0.86 ? 0.2 : u > 0.8 ? 0.1 : 0.03 + (y % 10 === 0 && u > 0.2 && u < 0.3 ? 0.18 : 0), M_STONE); } }
    for (let y = 0; y < 60; y += 4) { rect(420 + sh, y, 2, 3, 0.07, M_STONE); rect(419 + sh, y + 3, 4, 1, 0.14, M_STONE); }
  }
}
function buildIron() {
  MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  const FW = 660, MW = 880, OW = 1400;
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = [];
  isFar(FW, 55, [[48, 40], [161, 72], [270, 55], [378, 44], [491, 68], [600, 52]]);
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = []; DG.midGlass = new Uint8Array(MW * FLOOR_Y);
  isHull(MW);
  const bay = (k) => 55 + k * 110;
  isTear(bay(2), DG.beams);
  isPipes(bay(1), DG.lamps, DG.midGlass, MW);
  isTracery(bay(0), DG.lamps, DG.midGlass, MW);
  isEye(bay(3), 98, 48, DG.lamps, DG.midGlass, MW);
  isTracery(bay(4), DG.lamps, DG.midGlass, MW);
  isPipes(bay(5), DG.lamps, DG.midGlass, MW);
  isTear(bay(6), DG.beams);
  // bay 7: a round hatch of iron, a wheel lock, bolted all round
  { const cx = bay(7), cy = 96;
    ellipse(cx, cy, 30, 34, 0.04, M_STONE);
    for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; for (let r = 0; r < 4; r++) put(Math.round(cx + Math.cos(an) * (30 - r)), Math.round(cy + Math.sin(an) * (34 - r)), (0.3 + 0.5 * (0.5 + 0.5 * Math.cos(an + 2.3))) * (1 - r * 0.15), M_STONE); }
    ellipse(cx, cy, 24, 28, (x, y) => 0.2 + 0.12 * clamp((cx + 24 - x) / 48), M_STONE);
    for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; rect(Math.round(cx + Math.cos(an) * 20), Math.round(cy + Math.sin(an) * 24), 2, 2, 0.78, M_STONE); }
    for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI; line(Math.round(cx - Math.cos(an) * 9), Math.round(cy - Math.sin(an) * 9), Math.round(cx + Math.cos(an) * 9), Math.round(cy + Math.sin(an) * 9), 0.62, M_STONE); }   // the wheel's spokes
    ellipse(cx, cy, 4, 4, 0.7, M_STONE);
  }
  isRibs(MW);
  for (const [cx, len] of [[100, 46], [212, 30], [318, 54], [540, 40], [652, 56], [760, 34]]) for (let y = 0; y < len; y += 3) { rect(cx, y, 1, 2, 0.5, M_STONE); rect(cx - 1, y + 2, 3, 1, 0.3, M_STONE); }   // chains hanging from the dark
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [93, 793];
  isFore(OW);
  EMI = 0;
  DG.props = [[100, 190, 'p'], [300, 206, 'k'], [520, 184, 'p'], [740, 202, 'k']];
  DG.propP = 900;
  DG.floorFn = floorIron; DG.propFn = ironProp;
  DG.farFx = undefined; DG.midFx = (F, t, ox) => heartFx(F, DG.mid, DG.midGlass, ox, t);   // the crimson breathes
  DG.mist = { a: 0.6, mat: M_STONE }; DG.ambient = [0.06, 0.055, 0.13]; DG.tint = 0.28;
}
function ironProp(sx, y, kind) {   // a plate-bit with its rivets, or a broken length of chain
  if (kind === 'p') { rect(sx, y - 3, 9, 3, 0.34, M_STONE); rect(sx, y - 3, 9, 1, 0.6, M_STONE); put(sx + 2, y - 2, 0.8, M_STONE); put(sx + 6, y - 2, 0.8, M_STONE); }
  else { for (let k = 0; k < 6; k++) put(sx + k * 2, y - (k & 1), 0.36, M_STONE); rect(sx + 12, y - 2, 3, 3, 0.4, M_STONE); }
}
function floorIron(F, cam) {   // an iron grating on the hull: plates with slotted gaps, a rust patch here and there
  let prevRow = -1;
  for (let y = FLOOR_Y; y < H; y++) {
    const sp = spdAt(y + 0.5), rowF = 9 / sp, row = Math.floor(rowF), joint = row !== prevRow && y > FLOOR_Y, dk = lerp(0.55, 1, (y - FLOOR_Y) / (H - FLOOR_Y)), dx = Math.round(cam * sp);
    prevRow = row;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, wx = cam + (x + 0.5 - CX) / sp, cF = wx / 30, col = Math.floor(cF), fx = cF - col;
      let v = 0.2 + 0.08 * hash(col, row, 611), m = M_STONE;
      if (joint) v = 0.03; else if (fx < 0.04) v = 0.04; else if (fx < 0.08) v += 0.16;
      const gx = (wx / 3) % 1, gy = (rowF * 3) % 1;
      if (!joint && fx > 0.12 && fx < 0.9 && gx < 0.5 && gy < 0.45 && hash(col, row, 612) > 0.4) v = 0.05;
      if (hash(col, row, 613) > 0.88) { v = 0.02; m = M_STONE; }
      if (hash(Math.floor(wx / 4), row, 614) > 0.9 && !joint) { m = M_UMBER; v = 0.24; }
      F.V[i] = v * dk; F.M[i] = m; F.E[i] = 0; F.T[i] = 0; F.A[i] = 1; F.DX[i] = dx;
    }
  }
}

// ================================================================ act 3's boss vault: the Inquisitor's hall (floors 15, 20, ...)
// The same hull, the hall of the angel's face: the great eye fills the wall behind the fight, flanked by tracery plates burning crimson; a tear
// in the hull lets the moon fall across the judgment seat (a riveted iron throne under the broken halo, a brazier at each side); the grating's
// slots glow dull crimson, breathing. Stone darks and the angel's crimson only. (Bays: tear, tracery, seat, EYE, tear, tracery, seat, EYE.)
function buildIronBoss() {
  MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  const FW = 660, MW = 880, OW = 1400;
  DG.far = mkBuf(FW, FLOOR_Y); bind(DG.far); DG.farFlames = [];
  isFar(FW, 44, [[48, 40], [112, 72], [190, 55], [270, 38], [341, 70], [420, 52], [498, 40], [578, 64]]);
  for (const hx of [165, 495]) for (let w = 0; w < 3; w++) brokenHalo(hx + 0.5, 70.5, 40 - w, 0.34 - w * 0.05, M_STONE, 0, { gap: 0.6, spark: false });   // a colossal halo, far
  DG.mid = mkBuf(MW, FLOOR_Y); bind(DG.mid);
  DG.flames = []; DG.lamps = []; DG.beams = []; DG.midGlass = new Uint8Array(MW * FLOOR_Y);
  isHull(MW);
  const bay = (k) => 55 + k * 110;
  isTear(bay(0), DG.beams, true);
  isTracery(bay(1), DG.lamps, DG.midGlass, MW);
  isEye(bay(3), 92, 58, DG.lamps, DG.midGlass, MW);   // the great eye, larger: the room's light; a second one in bay 7, so it is behind the fight wherever it stands
  isTear(bay(4), DG.beams, false);
  isTracery(bay(5), DG.lamps, DG.midGlass, MW);
  isEye(bay(7), 92, 58, DG.lamps, DG.midGlass, MW);
  // bays 2 and 6: the judgment seat: a riveted throne of black iron under the broken halo, a brazier at each side
  for (const k of [2, 6]) {
    const cx = bay(k);
    brokenHalo(cx + 0.5, 56.5, 20, 0.6, M_STONE, 0, { w: 3, gap: 0.7, bigSpark: true });
    poly([[cx - 20, 146], [cx + 20, 146], [cx + 17, 108], [cx - 17, 108]], (x) => 0.26 + 0.28 * clamp((cx + 20 - x) / 40), M_STONE);   // the seat's block
    rect(cx - 13, 76, 26, 34, (x, y) => 0.2 + 0.28 * clamp((cx + 13 - x) / 26) - ((y - 76) % 8 === 0 ? 0.08 : 0), M_STONE); rect(cx - 15, 74, 30, 3, 0.58, M_STONE);   // its back
    rect(cx - 19, 102, 6, 6, 0.5, M_STONE); rect(cx + 13, 102, 6, 6, 0.3, M_STONE);   // the arms
    for (let rv = 0; rv < 5; rv++) put(cx - 10 + rv * 5, 79, 0.8, M_STONE);
    rect(cx - 11, 108, 22, 3, 0.5, M_DANGER, 1);
    vaultBrazier(cx - 40, 146, DG.flames, DG.lamps); vaultBrazier(cx + 40, 146, DG.flames, DG.lamps);
  }
  isRibs(MW, true);
  for (let k = 1; k < 8; k++) { const cx = k * 110; DG.lamps.push([cx, 88, 90, 0.5, CRIMSON]); rect(cx - 2, 84, 4, 8, 0.85, M_DANGER, 1); for (let j = 84; j < 92; j++) for (let i = -2; i <= 1; i++) DG.midGlass[j * MW + (cx + i)] = cx + i >= 0 ? 1 : 0; }   // a lantern of crimson glass on each rib
  DG.fore = mkBuf(OW, H); bind(DG.fore); EMI = 1;
  DG.foreFlames = []; DG.foreLamps = []; DG.forePillars = [93, 793];
  isFore(OW);
  vaultBrazier(1160, H - 2, DG.foreFlames, DG.foreLamps, 0.06);
  EMI = 0;
  DG.props = [[100, 190, 'p'], [300, 206, 'k'], [520, 184, 'p'], [740, 202, 'k']];
  DG.propP = 900;
  DG.floorFn = floorIronBoss; DG.propFn = ironProp;
  DG.farFx = undefined; DG.midFx = (F, t, ox) => heartFx(F, DG.mid, DG.midGlass, ox, t);
  DG.mist = { a: 0.75, mat: M_STONE }; DG.ambient = [0.1, 0.05, 0.1]; DG.tint = 0.4;
}
function floorIronBoss(F, cam, t) {   // the grating, its slots glowing dull crimson from below, breathing with the angel
  let prevRow = -1;
  const b = (t || 0) % 1.7, beat = 0.62 + 0.3 * Math.exp(-b * 7) + (b > 0.28 ? 0.2 * Math.exp(-(b - 0.28) * 7) : 0);
  for (let y = FLOOR_Y; y < H; y++) {
    const sp = spdAt(y + 0.5), rowF = 9 / sp, row = Math.floor(rowF), joint = row !== prevRow && y > FLOOR_Y, dk = lerp(0.55, 1, (y - FLOOR_Y) / (H - FLOOR_Y)), dx = Math.round(cam * sp);
    prevRow = row;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, wx = cam + (x + 0.5 - CX) / sp, cF = wx / 30, col = Math.floor(cF), fx = cF - col;
      let v = 0.2 + 0.08 * hash(col, row, 631), m = M_STONE, e = 0;
      if (joint) v = 0.03; else if (fx < 0.04) v = 0.04; else if (fx < 0.08) v += 0.16;
      const gx = (wx / 3) % 1, gy = (rowF * 3) % 1;
      if (!joint && fx > 0.12 && fx < 0.9 && gx < 0.5 && gy < 0.45 && hash(col, row, 632) > 0.4) { v = 0.3 * beat; m = M_DANGER; e = 1; }   // a slot with the glow below
      F.V[i] = e ? v : v * dk; F.M[i] = m; F.E[i] = e; F.T[i] = 0; F.A[i] = 1; F.DX[i] = dx;
    }
  }
}
