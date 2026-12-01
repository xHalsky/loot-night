// ===========================================================================
// Ravenhold's buildings in the Age of Judgment's lore (#224; aoj-world.md §5). Paweł picked "built from the angel"
// (2026-12-01) out of three mockups: Ravenhold is scavenged from the fallen angel it stands in. Its important buildings
// are made of the wreck: the services and the plots are riveted plates, feather blades, joints and lenses, the
// angels' crimson burning in them as lamps. Its people scrape by in shacks of planks and scrap; the Church's faith
// stands in the plaza, an iron angel saint on a plinth (it replaced the fountain).
// Rules (aoj-world §2): Moonwell 32 only; iron is the stone family; crimson is the angels' (a lens, an eye, a spark);
// gilding is umber's highs; gold stays loot (warm window light stays the town's).
// ===========================================================================
// ---------------------------------------------------------------- shared bits
function loreCandle(x, y, h = 2) { for (let j = 0; j < h; j++) put(x, y - j, 0.86 - j * 0.05, M_UMBER, 0); put(x, y - h, 0.95, M_LOOT, 1); }
const loreFlames = (x, y, n, sp = 2) => Array.from({ length: n }, (_, k) => [x + k * sp, y - (k % 2) - 2 - (k % 3 === 1 ? 1 : 0)]);   // where loreCandles' flames are
function loreCandles(x, y, n, sp = 2) { for (let k = 0; k < n; k++) loreCandle(x + k * sp, y - (k % 2), 2 + (k % 3 === 1 ? 1 : 0)); }
function loreFlicker(pts, t, lights, r = 10, i = 0.3) { for (const [x, y, s] of pts) { const f = 0.75 + 0.25 * Math.sin(t * 11 + (s ?? x)); put(x, y, f, M_LOOT, 1); lights.push({ x, y, r, i: i * f, c: WARMC }); } }
function loreChain(x0, y0, x1, y1) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k <= n; k++) { const q = k / n, sag = Math.sin(q * Math.PI) * 0.12 * n; put(Math.round(lerp(x0, x1, q)), Math.round(lerp(y0, y1, q) + sag), k & 1 ? 0.3 : 0.62, M_STONE, 0); } }
function loreSteps(x0, x1, y, n, v = 0.6, mat = M_STONE) { for (let k = 0; k < n; k++) for (let x = x0 - k; x <= x1 + k; x++) { put(x, y + k * 2, v - k * 0.05 - ((x * 5 + k * 3) % 9 === 0 ? 0.12 : 0) - 0.1 * ((x - x0) / (x1 - x0 + 1)), mat, 0); put(x, y + k * 2 + 1, v * 0.5, mat, 0); } }
// a lit doorway seen from the street: dark at the top, warm light pooling on the floor inside
function loreDoorway(x0, y0, w, h, o = {}) {
  const pointed = o.pointed !== false, cx = x0 + w / 2;
  for (let y = y0 - 2; y < y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) {
    const ins = pointed ? cathArch(x, y, cx, w / 2, y0 + Math.round(w * 0.5), y0 + h - 1) : x >= x0 && x < x0 + w && y >= y0;
    const ring = pointed ? cathArch(x, y, cx, w / 2 + 1, y0 + Math.round(w * 0.5), y0 + h) : (x === x0 - 1 || x === x0 + w || y === y0 - 1) && y >= y0 - 1;
    if (ins) { const q = (y - y0) / h; if (q < 0.45) put(x, y, 0.06 + 0.1 * q, M_DUSK, 0); else put(x, y, 0.42 + 0.5 * (q - 0.45) / 0.55 + 0.05 * hash(x, y, 7), M_LOOT, 1); }
    else if (ring) put(x, y, (x < cx ? 0.6 : 0.3), o.frame ?? M_STONE, 0);
  }
}
// a pointed arch opening, filled by fill(x, y) inside; a ring of voussoirs round it
function loreArch(x0, y0, w, h, fill, o = {}) {
  const cx = x0 + w / 2, spring = y0 + Math.round(w * 0.55);
  const inside = (x, y, ww) => cathArch(x, y, cx, ww / 2, spring, y0 + h - 1);
  for (let y = y0 - 3; y < y0 + h; y++) for (let x = x0 - 2; x < x0 + w + 2; x++) {
    if (inside(x, y, w)) fill(x, y);
    else if (o.ring !== false && inside(x, y, w + 3)) put(x, y, (x < cx ? 0.6 : 0.3) - ((x + y) % 4 === 0 ? 0.1 : 0), o.ringMat ?? M_STONE, 0);
  }
}
// an iron plate wall: courses of riveted plates, lit from the upper left, rust in streaks
function loreIronWall(x0, y0, w, h, o = {}) {
  const pw = o.pw ?? 9, ph = o.ph ?? 6, base = o.v ?? 0.24, sd = o.sd ?? 7;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const r = Math.floor((y - y0) / ph), off = (r & 1) * Math.floor(pw / 2), c = Math.floor((x - x0 + off) / pw), lx = (x - x0 + off) % pw, ly = (y - y0) % ph;
    let v = base + 0.08 * (hash(c, r, sd) - 0.5) - 0.1 * ((x - x0) / w);
    if (ly === 0) v += 0.16; else if (ly === ph - 1) v -= 0.12;
    if (lx === 0) v += 0.08; else if (lx === pw - 1) v -= 0.1;
    if ((lx === 1 || lx === pw - 2) && (ly === 1 || ly === ph - 2)) v = 0.66;   // rivets
    let m = M_STONE;
    const rs = fbm(x * 0.35, y * 0.12, sd + 3); if (rs > 0.64 && ly > 0) { m = M_UMBER; v = 0.3 + (rs - 0.64) * 0.8; }
    put(x, y, v, m, 0);
  }
}
// a curved iron shape in courses of riveted plates (a helm, a breastplate): lam is its light 0..1, curve bends the
// courses like hoops round it
function loreIronShell(x0, y0, x1, y1, inside, lam, o = {}) {
  const ph = o.ph ?? 6, sd = o.sd ?? 9;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!inside(x, y)) continue;
    const L = lam(x, y), cy = y + (o.curve ? o.curve(x, y) : 0), r = Math.floor(cy / ph), ly = ((cy % ph) + ph) % ph, c = Math.floor((x + (r & 1) * 5) / 11), lx = (x + (r & 1) * 5) % 11;
    let v = 0.1 + 0.36 * L + 0.05 * (hash(c, r, sd) - 0.5);
    if (ly === 0) v += 0.12 * L + 0.04; else if (ly === ph - 1) v -= 0.1;
    if (lx === 0) v -= 0.06;
    if (ly === 2 && (lx === 2 || lx === 8)) v = 0.3 + 0.4 * L;   // rivets
    let m = M_STONE; const rs = fbm(x * 0.3, y * 0.1, sd + 3); if (rs > 0.66 && ly > 0) { m = M_UMBER; v = 0.24 + (rs - 0.66) * 0.9; }
    put(x, y, v, m, 0);
  }
}
// a long iron feather: a blade with a spine, lit edge up, from (x0, y0) along the angle, with barbs
function loreFeather(x0, y0, ang, len, wid, o = {}) {
  const ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca;
  for (let s = 0; s <= len; s += 0.5) {
    const q = s / len, hw = wid * Math.sin(Math.min(1, q * 1.3) * Math.PI / 2) * (1 - q * q * 0.85);
    for (let o2 = -hw; o2 <= hw; o2 += 0.5) {
      const x = Math.round(x0 + ca * s + nx * o2), y = Math.round(y0 + sa * s + ny * o2), u = (o2 + hw) / (2 * hw || 1);
      let v = (o.v ?? 0.3) + (u < 0.25 ? 0.26 : u > 0.8 ? -0.14 : 0) - 0.08 * q;
      if (Math.abs(o2) < 0.5) v = (o.v ?? 0.3) + 0.36;   // the spine
      if (Math.floor(s) % 5 === 0 && Math.abs(o2) > 0.6) v -= 0.08;   // barbs
      put(x, y, v, o.mat ?? M_STONE, 0);
    }
  }
}

// tarred boards: dark planks with a sheen of pitch, gaps between boards
function loreTar(x0, y0, w, h, o = {}) {
  const vp = vplanks(o.sd ?? 401, o.bw ?? 3);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    let v = (o.v ?? 0.16) + vp(x, y) * 0.7 - 0.06 * ((x - x0) / w) + (fbm(x * 0.6, y * 0.08, o.sd ?? 401) > 0.62 ? 0.08 : 0);
    if (y === y0) v *= 0.5;
    put(x, y, v, o.mat ?? M_DUSK, 0);
  }
}
// a jettied storey: a tarred wall over a beam, the floor above sticking out a pixel or two
function loreJetty(x0, y, w) { for (let x = x0 - 1; x <= x0 + w; x++) { put(x, y, 0.5 - (x - x0) * 0.004, M_UMBER, 0); put(x, y + 1, 0.22, M_UMBER, 0); } for (let x = x0; x < x0 + w; x += 4) put(x, y + 2, 0.3, M_UMBER, 0); }
// a crow: four pixels of black with a beak
function loreCrow(x, y, f = 1) { put(x, y, 0.12, M_DUSK, 0); put(x + f, y, 0.1, M_DUSK, 0); put(x + 2 * f, y - 1, 0.14, M_DUSK, 0); put(x + 3 * f, y - 1, 0.4, M_UMBER, 0); put(x + f, y + 1, 0.06, M_DUSK, 0); }
// ---------------------------------------------------------------- the services
// The Appraiser is the Eye: one of the fallen angel's eyes, the size of a house, set upright in its iron orbit on a
// timber scaffold; its lens still glows crimson, and the appraiser reads items through it from a deck. An iron-plate
// shack at its foot under a roof of iron feathers.
function aojAppraiser() {
  DXV = 9;
  loreIronWall(7, 50, 48, 17, { v: 0.26, sd: 301 });
  for (let k = 0; k < 7; k++) loreFeather(4 + k * 7.5, 44 + (k & 1), 0.32, 12, 2.6, { v: 0.26 });   // the roof: feathers laid like shingles
  for (let x = 6; x <= 56; x++) put(x, 49, 0.12, M_STONE, 0);
  door16(29, 57, 6, 10, { frame: M_STONE, fv: 0.44, arch: false });
  win16(13, 55, 4, 4, { glass: M_DANGER, frame: M_STONE, fv: 0.42, noMull: true }); win16(45, 55, 4, 4, { frame: M_STONE, fv: 0.42 });
  // the scaffold: two timber legs, braces, a deck
  DXV = 14;
  for (const lx of [16, 52]) for (let y = 18; y <= 49; y++) { put(lx, y, 0.5, M_UMBER, 0); put(lx + 1, y, 0.28, M_UMBER, 0); }
  line(18, 46, 51, 30, 0.38, M_UMBER, 0); line(18, 30, 51, 46, 0.3, M_UMBER, 0);
  for (let x = 13; x <= 55; x++) { put(x, 43, 0.62 - (x - 13) * 0.006, M_UMBER, 0); put(x, 44, 0.3, M_UMBER, 0); if (x % 4 === 1) for (let j = 40; j <= 42; j++) put(x, j, 0.42, M_UMBER, 0); }
  for (let x = 13; x <= 55; x++) put(x, 40, 0.5, M_UMBER, 0);
  // the orbit: a riveted ring of plate, a brow plate over it
  const cx = 34.5, cy = 23.5;
  for (let y = 4; y <= 43; y++) for (let x = 13; x <= 56; x++) {
    const d = Math.hypot((x + 0.5 - cx) / 1.25, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx);
    if (d > 16 || d < 11.5) continue;
    const lit = 0.5 + 0.5 * Math.cos(a + 2.35), seg = Math.floor((a + 3.2) * 2.2);
    let v = 0.16 + 0.34 * lit + 0.05 * hash(seg, 0, 302);
    if (d > 15.2) v -= 0.12; if (d < 12.2) v += 0.14;
    if (Math.abs(((a + 3.2) * 2.2) % 1) < 0.08) v = 0.08;
    if (Math.abs(d - 13.8) < 0.5 && Math.floor((a + 3.2) * 12) % 2 === 0) v = 0.72;   // rivets
    put(x, y, v, M_STONE, 0);
  }
  // the lens: dark glass, rings of crimson, a slit pupil, a highlight
  for (let y = 9; y <= 38; y++) for (let x = 19; x <= 50; x++) {
    const d = Math.hypot((x + 0.5 - cx) / 1.25, y + 0.5 - cy); if (d >= 11.5) continue;
    let v = 0.06 + 0.06 * (1 - d / 11.5), m = M_DUSK, e = 0;
    if (d < 10 && d > 3.2) { v = 0.42 + 0.3 * Math.sin(d * 2.2) * Math.sin(d * 2.2) + 0.14 * hash(Math.floor(Math.atan2(y - cy, x - cx) * 7), 0, 303) - (d > 9 ? 0.2 : 0); m = M_DANGER; e = 1; }
    if (Math.abs(x + 0.5 - cx) < 1.2 && d < 7.5) { v = 0.04; m = M_DUSK; e = 0; }
    if (Math.hypot(x - 29, y - 17) < 1.6) { v = 0.9; m = M_STONE; e = 1; }
    put(x, y, v, m, e);
  }
  plate([[17, 9], [24, 3], [46, 3], [53, 9], [44, 7], [26, 7]], 0.22, 0.6);   // the brow
  rustPatch(20, 30, 10, 8, 304); rustPatch(44, 12, 8, 10, 305);
  DXV = 0;
  tl(cx, cy, 40, 0.7, CRIMSONC); tl(15, 57, 12, 0.35, CRIMSONC); tl(46, 57, 12, 0.35, WARMC); tl(32, 62, 14, 0.3, WARMC);
}
// The Auction House is Under the Wing: one of the angel's wings, fallen across a hall of riveted plate, its feathers
// the roof; chains hold it to iron posts; a crimson lens burns at its joint. Lots on chained pedestals.
function aojAuction() {
  DXV = 12;
  loreIronWall(221, 28, 38, 32, { v: 0.28, sd: 311, pw: 10, ph: 7 });
  loreDoorway(234, 41, 11, 19, { pointed: false });
  for (let x = 233; x <= 246; x++) { put(x, 38, 0.66, M_STONE, 0); put(x, 39, 0.3, M_STONE, 0); }
  win16(225, 38, 4, 6, { frame: M_STONE, fv: 0.46 }); win16(251, 38, 4, 6, { frame: M_STONE, fv: 0.46 });
  // the wing: feathers fanned from the joint at the upper right, down over the hall to the left
  DXV = 16;
  for (let k = 0; k < 9; k++) loreFeather(260 - k * 0.5, 8 + k * 0.7, Math.PI - 0.2 - k * 0.075, 44 - k * 2.6, 3.4, { v: 0.26 + (k & 1) * 0.06 });
  for (let k = 0; k < 6; k++) loreFeather(262, 10 + k * 2.5, Math.PI - 0.8 - k * 0.12, 22 - k * 1.6, 2.6, { v: 0.22 });
  // the joint: a riveted knuckle, its lens burning
  ellipse(261.5, 8.5, 5, 5, (x, y) => 0.2 + 0.4 * clamp((265 - x + 12 - y) / 14), M_STONE, 0);
  rivets(257, 5, 265, 5, 4); eyeLight(261, 8, 0, 3, true);
  // chains to posts at the corners
  for (const [px, py, cx2, cy2] of [[218, 60, 222, 22], [262, 60, 262, 13]]) { for (let y = py - 18; y <= py; y++) { put(px, y, 0.52, M_STONE, 0); put(px + 1, y, 0.24, M_STONE, 0); } loreChain(px, py - 18, cx2, cy2); }
  // lots: crimson shards in cages on pedestals; steps of plate
  DXV = 5;
  for (const px of [223, 252]) { block(px, 57, 6, 6, 2, { mat: M_STONE, v: 0.4 }); for (let y = 50; y <= 56; y++) { put(px, y, 0.5, M_STONE, 0); put(px + 5, y, 0.3, M_STONE, 0); if (y % 2 === 0) for (let x = px + 1; x <= px + 4; x++) put(x, y, 0.36, M_STONE, 0); } put(px + 2, 53, 0.9, M_DANGER, 1); put(px + 3, 54, 0.7, M_DANGER, 1); }
  DXV = 1; loreSteps(231, 248, 61, 3, 0.48);
  DXV = 0;
  tl(239, 52, 26, 0.5, WARMC); tl(261, 8, 22, 0.55, CRIMSONC); tl(226, 54, 10, 0.4, CRIMSONC); tl(255, 54, 10, 0.4, CRIMSONC);
}
// The Merchant is the Helm: an angel's helm, fallen on its side, cut open at the front and turned into a shop; wares
// hang on chains in the opening; its visor slit burns crimson.
function aojMerchant() {
  DXV = 13;
  const cx = 241, cy = 104;
  const inHelm = (x, y) => y <= 126 && Math.hypot((x + 0.5 - cx) / 25, (y + 0.5 - cy) / 23) < 1;
  loreIronShell(216, 80, 267, 126, inHelm, (x, y) => clamp(0.6 - 0.55 * (x + 0.5 - cx) / 25 - 0.45 * (y + 0.5 - cy) / 23), { sd: 321, curve: (x) => -Math.round(((x + 0.5 - cx) / 25) ** 2 * 6) });
  for (let y = 80; y <= 126; y++) for (let x = 216; x <= 267; x++) { if (!inHelm(x, y)) continue; const d = Math.hypot((x + 0.5 - cx) / 25, (y + 0.5 - cy) / 23); if (d > 0.94) put(x, y, 0.08, M_STONE, 0); else if (Math.abs((x + 0.5 - cx) / 25 + 0.22 * (y + 0.5 - cy) / 23) < 0.04 && y < 99) put(x, y, 0.7, M_STONE, 0); }
  rustPatch(250, 90, 12, 14, 322); rustPatch(222, 112, 10, 8, 323);
  for (let a = -1.4; a <= 1.4; a += 0.18) put(Math.round(cx + Math.cos(a - Math.PI / 2) * 21), Math.round(cy + Math.sin(a - Math.PI / 2) * 19), 0.72, M_STONE, 0);   // a row of rivets
  // the visor slit: crimson
  for (let x = 228; x <= 258; x++) for (let y = 92; y <= 94; y++) put(x, y, y === 93 ? 0.95 : 0.55, M_DANGER, 1);
  // the opening cut in the front: the shop inside, a counter, wares on chains
  for (let y = 99; y <= 126; y++) for (let x = 226; x <= 256; x++) {
    const top = 99 + Math.round(Math.abs(x + 0.5 - 241) ** 2 / 40); if (y < top) continue;
    let v = 0.08 + 0.12 * ((y - 99) / 27), m = M_DUSK;
    if (y >= 117 && y <= 118) { v = y === 117 ? 0.6 : 0.38; m = M_UMBER; }
    if (y > 118) { v = 0.24 + vplanks(324)(x, y) * 0.5; m = M_UMBER; }
    if (y === top) { v = 0.7; m = M_STONE; }
    put(x, y, v, m, 0);
  }
  for (const [hx, n, m] of [[230, 6, M_STONE], [236, 4, M_UMBER], [244, 5, M_STONE], [251, 6, M_UMBER]]) { for (let j = 0; j < n; j++) put(hx, 101 + j, j & 1 ? 0.3 : 0.6, M_STONE, 0); rect(hx - 1, 101 + n, 3, 3, 0.62, m, 0); put(hx - 1, 101 + n, 0.85, m, 0); }
  for (let k = 0; k < 5; k++) put(232 + k * 5, 116, 0.86, [M_LOOT, M_UMBER, M_MAGIC, M_LOOT, M_MOSS][k], 1);
  // the crest: a fan of feathers on top
  DXV = 16;
  for (let k = 0; k < 4; k++) loreFeather(236 + k * 3, 82, -Math.PI / 2 - 0.6 + k * 0.38, 9 - k, 1.6, { v: 0.36 });
  DXV = 0;
  tl(241, 93, 30, 0.55, CRIMSONC); tl(241, 112, 22, 0.5, WARMC);
}
// The Salvage Forge is the Smelter: a furnace built into the angel's breastplate where it lies breached; molten angel
// iron runs crimson; a crane made of a jointed iron finger lifts slag; the chimney is a hollow iron bone.
function aojForge() {
  DXV = 14;
  // the breastplate: a great curved plate leaning back, ribbed, breached in the middle
  const inPlate = (x, y) => Math.hypot((x + 0.5 - 203) / 26, (y + 0.5 - 188) / 50) < 1;
  loreIronShell(178, 138, 228, 188, inPlate, (x, y) => clamp(0.66 - 0.7 * (x + 0.5 - 203) / 26 - 0.25 * (y + 0.5 - 188) / 50), { sd: 341, ph: 7, curve: (x) => -Math.round(((x + 0.5 - 203) / 26) ** 2 * 7) });
  for (let y = 138; y <= 188; y++) for (let x = 178; x <= 228; x++) { if (!inPlate(x, y)) continue; const ex = (x + 0.5 - 203) / 26; if (Math.hypot(ex, (y + 0.5 - 188) / 50) > 0.95) put(x, y, 0.08, M_STONE, 0); else if (Math.abs(ex) < 0.03) put(x, y, 0.62 - 0.1 * ((y - 138) / 50), M_STONE, 0); }
  rustPatch(184, 150, 12, 14, 342); rustPatch(214, 160, 10, 12, 343);
  // the breach: a ragged hole, the furnace's glow inside, molten iron in a trough
  for (let y = 158; y <= 188; y++) for (let x = 188; x <= 218; x++) {
    const r = 11 + 2.5 * (fbm(Math.atan2(y - 176, x - 203) * 2, 0, 344) - 0.5) * 2, d = Math.hypot(x + 0.5 - 203, (y + 0.5 - 178) * 1.15);
    if (d > r) continue;
    if (d > r - 1.2) { put(x, y, 0.7, M_STONE, 0); continue; }
    const q = (y - 160) / 28; put(x, y, y > 180 ? 0.85 + 0.15 * hash(x, y, 9) : 0.12 + 0.5 * q * q, y > 180 ? M_DANGER : M_DUSK, y > 180 ? 1 : 0);
  }
  // the chimney: a hollow iron bone, knuckled at the top
  DXV = 18;
  for (let y = 128; y <= 156; y++) { const w = y < 134 ? 9 : 7, x0 = y < 134 ? 213 : 214; for (let x = x0; x < x0 + w; x++) put(x, y, 0.2 + 0.5 * clamp(1 - (x - x0) / w) - (y < 124 ? 0.1 : 0) + (y % 8 === 0 ? -0.08 : 0), M_STONE, 0); }
  ellipse(217.5, 127.5, 5, 2.5, 0.08, M_DUSK, 0);
  // the anvil at its foot, a quench trough
  DXV = 4;
  for (let x = 183; x <= 189; x++) { put(x, 184, x < 186 ? 0.72 : 0.5, M_STONE, 0); put(x, 185, 0.3, M_STONE, 0); }
  for (let y = 186; y <= 188; y++) { put(185, y, 0.5, M_STONE, 0); put(186, y, 0.3, M_STONE, 0); }
  for (let x = 220; x <= 226; x++) { put(x, 185, 0.5, M_STONE, 0); put(x, 186, 0.36, M_STONE, 1); put(x, 187, 0.16, M_STONE, 0); }
  DXV = 0;
  tl(203, 182, 46, 0.95, CRIMSONC);
}
// each building's life, in its own coordinates (the town moves it with its building, #224)
function appraiserLife(t, lights) {   // the Eye watches: its lens brightens and its slit narrows; the appraiser at it
  const k = 0.5 + 0.5 * Math.sin(t * 0.9);
  lights.push({ x: 34, y: 24, r: 34, i: 0.25 + 0.2 * k, c: CRIMSONC });
  for (let y = 17; y <= 30; y++) put(34, y, 0.06 + 0.1 * k, M_DANGER, 1);
  folk(30, 41, 'mage', t, 0, 1);
}
function auctionLife(t, lights) { lights.push({ x: 261, y: 8, r: 18, i: 0.3 + 0.15 * Math.sin(t * 1.3), c: CRIMSONC }); }   // the wing's joint breathes
function forgeLife(t, lights) {   // the smelter roars, the smith hammers at the anvil, sparks fly from the bone chimney
  for (let k2 = 0; k2 < 12; k2++) { const x = 193 + k2 * 2, h = 1 + Math.round(3 * (0.5 + 0.5 * Math.sin(t * 8 + k2 * 1.9))); for (let j = 0; j < h; j++) put(x, 181 - j, 0.95 - j * 0.15, M_DANGER, 1); }
  lights.push({ x: 203, y: 182, r: 44, i: 0.3 + 0.15 * Math.sin(t * 7), c: CRIMSONC });
  const hit = (t * 2.2) % 1 < 0.15; folk(181, 189, 'smith', t, 0, 1, { raise: hit ? null : M_STONE });
  if (hit) { put(188, 182, 1, M_LOOT, 1); put(190, 181, 0.9, M_LOOT, 1); lights.push({ x: 187, y: 183, r: 10, i: 0.5, c: FIREC }); }
  for (let k2 = 0; k2 < 5; k2++) { const q = (t * 0.45 + k2 / 5) % 1; put(Math.round(218 + Math.sin(q * 8 + k2) * 3), Math.round(127 - q * 24), 1 - q * 0.7, M_DANGER, 1); }
}


// ---------------------------------------------------------------- the plots, built (Lv 1; Lv 2 and 3 show Lv 1, #81)
// Library: a hall vaulted by a section of the angel's spine, the gaps between its hoops plated over; its round end
// wall holds a great window full of shelves; books stacked outside, a lectern with a chained book.
function aojLibrary() {
  DXV = 14;
  const cx = 100.5, x0 = 84, x1 = 117, hw = (x1 - x0 + 1) / 2;
  // the vault going back: hoops (the vertebrae) and the plates between, shaded as a cylinder lit from the left
  for (let y = 9; y <= 30; y++) for (let x = x0; x <= x1; x++) {
    const u = (x + 0.5 - cx) / hw, lam = clamp(0.58 - 0.62 * u) * Math.sqrt(Math.max(0, 1 - u * u * 0.85)), band = (y - 9) % 5;
    let v = 0.1 + 0.34 * lam, m = M_STONE;
    if (band === 0) v += 0.2 * lam + 0.04; else if (band === 1) v += 0.08 * lam; else if (band === 4) v -= 0.08;
    if (band > 1 && fbm(x * 0.3, y * 0.3, 501) > 0.66) { m = M_UMBER; v = 0.24 + 0.2 * lam; }
    put(x, y, v, m, 0);
  }
  for (let y = 9; y <= 30; y += 5) { put(x0 - 1, y, 0.5, M_STONE, 0); put(x1 + 1, y, 0.2, M_STONE, 0); }   // the hoops stand proud
  for (const [sx, h] of [[100, 5], [96, 3], [105, 3]]) for (let j = 0; j < h; j++) put(sx, 8 - j, 0.6 - j * 0.08, M_STONE, 0);   // a vertebra's spines on the ridge
  // the round end wall: plates in a half-disc over a rectangle
  const inWall = (x, y) => x >= x0 - 1 && x <= x1 + 1 && y <= 64 && (y >= 38 || Math.hypot(x + 0.5 - cx, (y + 0.5 - 38) * 1.1) < hw + 1);
  loreIronShell(x0 - 1, 20, x1 + 1, 64, inWall, (x) => clamp(0.6 - 0.5 * (x + 0.5 - cx) / hw), { sd: 502, ph: 6 });
  for (let a = 0; a < 80; a++) { const an = Math.PI + (a / 80) * Math.PI, x = Math.round(cx + Math.cos(an) * (hw + 1)), y = Math.round(38 + Math.sin(an) * (hw + 1) / 1.1); put(x, y, x < cx ? 0.66 : 0.3, M_STONE, 0); }
  // the great window: shelves of books in warm light
  for (let y = 25; y <= 45; y++) for (let x = 90; x <= 111; x++) {
    const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - 36) * 1.05); if (d > 10.5) continue;
    if (d > 9.2) { put(x, y, x < cx ? 0.62 : 0.3, M_STONE, 0); continue; }
    if (Math.abs(x + 0.5 - cx) < 0.8 || (y - 26) % 5 === 0) { put(x, y, 0.16, M_UMBER, 0); continue; }   // mullion, shelves
    const book = hash(x, Math.floor((y - 26) / 5), 503);
    put(x, y, 0.5 + 0.4 * book, book > 0.75 ? M_UMBER : book > 0.5 ? M_MAGIC : book > 0.25 ? M_MOSS : M_LOOT, 1);
  }
  loreDoorway(96, 51, 9, 13, { pointed: false });
  for (let x = 95; x <= 105; x++) put(x, 49, 0.62, M_STONE, 0);
  // book stacks, a lectern with a chained book, a hanging lamp
  DXV = 4;
  for (const [bx, by] of [[86, 61], [110, 62]]) for (let k = 0; k < 3; k++) { const m = [M_MAGIC, M_UMBER, M_MOSS][k], x = bx + (k & 1); for (let i = 0; i < 5; i++) { put(x + i, by - k * 2, 0.86 - i * 0.04, M_UMBER, 0); put(x + i, by - k * 2 + 1, 0.56 - i * 0.04, m, 0); } }
  DXV = 6;
  for (let y = 60; y <= 67; y++) put(116, y, 0.4, M_STONE, 0); for (let x = 113; x <= 119; x++) put(x, 59, 0.62 - (x - 113) * 0.05, M_UMBER, 0); loreChain(116, 60, 119, 66);
  DXV = 0;
  tl(cx, 36, 30, 0.6, WARMC); tl(cx, 60, 18, 0.45, WARMC);
}
// Treasury: the Vault, squat and riveted, crowned with blades; its door is a joint's round plate, bolted and wheeled;
// a crimson lens over it, torches either side, slits with a glint of gold behind their bars
function aojTreasury() {
  DXV = 12;
  loreIronWall(283, 28, 44, 34, { v: 0.24, sd: 511, pw: 12, ph: 8 });
  for (let x = 281; x <= 328; x++) { for (let y = 22; y <= 27; y++) put(x, y, (y === 22 ? 0.62 : y === 27 ? 0.14 : 0.38) - 0.12 * ((x - 281) / 47) + ((x - 281) % 8 === 0 ? -0.1 : 0), M_STONE, 0); if ((x - 281) % 8 === 4) put(x, 24, 0.72, M_STONE, 0); }
  DXV = 16;
  for (let k = 0; k < 9; k++) loreFeather(283 + k * 5.2, 23, -Math.PI / 2 + (k - 4) * 0.05, 9 + (k % 3), 1.6, { v: 0.34 });   // the crown of blades
  DXV = 8;
  for (const [bx, d] of [[281, -1], [325, 1]]) plate([[bx, 62], [bx + 2 * d, 32], [bx + 3 * d, 32], [bx + 3 * d, 62]], 0.18, 0.5);   // buttress plates
  // the vault door: concentric rings, bolts, the wheel
  for (let y = 40; y <= 61; y++) for (let x = 295; x <= 316; x++) {
    const d = Math.hypot(x + 0.5 - 305.5, y + 0.5 - 51), a = Math.atan2(y + 0.5 - 51, x + 0.5 - 305.5); if (d > 10.5) continue;
    const lit = clamp(0.5 - 0.5 * Math.cos(a + 2.4));   // 1 at the upper left
    let v = 0.26 + 0.4 * lit - (Math.floor(d) % 3 === 0 ? 0.12 : 0);
    if (d > 9.4) v = 0.14 + 0.6 * lit; if (Math.abs(d - 8.1) < 0.5 && Math.floor((a + 3.2) * 3.2) % 2 === 0) v = 0.92;
    if (d < 4.2 && (Math.abs(Math.sin(a * 2)) < 0.25 || Math.abs(d - 3.6) < 0.6)) v = 0.82;
    put(x, y, v, M_STONE, 0);
  }
  put(305, 51, 0.95, M_LOOT, 1);
  eyeLight(305, 36, 0, 5, true);
  for (const wx of [287, 320]) { for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const bar = i % 2 === 1; put(wx + i, 38 + j, bar ? 0.56 : 0.58 + 0.24 * (j > 3 ? 1 : 0), bar ? M_STONE : M_LOOT, bar ? 0 : 1); } tl(wx + 2, 42, 12, 0.3, WARMC); }
  for (const tx of [292, 318]) { put(tx, 49, 0.3, M_UMBER, 0); put(tx, 48, 0.9, M_LOOT, 1); put(tx, 47, 0.75, M_LOOT, 1); tl(tx, 47, 18, 0.55, WARMC); }
  DXV = 1; loreSteps(296, 314, 62, 2, 0.46);
  DXV = 0;
  tl(305, 36, 18, 0.5, CRIMSONC);
}
// Training Grounds: a sand yard fenced with iron feathers driven into the ground; its gate two ribs leaning together;
// dummies of armour pieces on posts (a helm, a breastplate), round plates for targets, a rack of blades, scrap heaps
function aojTraining() {   // drawn from its slot's corner (51 x 68)
  DXV = 0;
  for (let y = 12; y <= 63; y++) for (let x = 0; x <= 50; x++) {
    const d = Math.min(x - 1, 49 - x, y - 14, 62 - y) + 3 * (fbm(x * 0.25, y * 0.25, 93) - 0.5); if (d < 0) continue;
    let v = 0.36 + dirtV(x, y, 0.28); if (d < 1.5) v -= 0.1;
    put(x, y, v, M_UMBER, 0);
  }
  for (let a = 0; a < 70; a++) { const an = (a / 70) * 6.283; put(Math.round(25 + Math.cos(an) * 10), Math.round(46 + Math.sin(an) * 5.5), 0.86, M_UMBER, 0); }
  DXV = 3;
  for (let k = 0; k < 6; k++) { const an = (k / 6) * 6.283 + 0.5, px = Math.round(25 + Math.cos(an) * 10), py = Math.round(46 + Math.sin(an) * 5.5); put(px, py - 2, 0.7, M_STONE, 0); put(px, py - 1, 0.5, M_STONE, 0); put(px, py, 0.34, M_STONE, 0); }
  // the fence: feathers driven in edge-on, pointed, leaning a little either way
  DXV = 9;
  for (let x = 1; x <= 48; x += 3) {
    if (x >= 16 && x <= 33) continue;
    const top = 8 + Math.floor(hash(x, 0, 521) * 3), lean = hash(x, 1, 521) > 0.5 ? 1 : 0;
    for (let y = top; y <= 18; y++) { const xx = x + (y < top + 3 ? lean : 0); put(xx, y, y === top ? 0.7 : 0.46 - (y - top) * 0.01, M_STONE, 0); put(xx + 1, y, y === top ? 0.3 : 0.22, M_STONE, 0); }
  }
  for (let y = 19; y <= 59; y += 3) { put(1, y, 0.5, M_STONE, 0); put(1, y + 1, 0.4, M_STONE, 0); put(49, y, 0.3, M_STONE, 0); put(49, y + 1, 0.22, M_STONE, 0); }
  for (let x = 1; x <= 48; x += 3) { if (x >= 19 && x <= 30) continue; put(x, 61, 0.56, M_STONE, 0); put(x, 62, 0.4, M_STONE, 0); put(x + 1, 62, 0.24, M_STONE, 0); }
  // the gate: two ribs leaning together, the Church's banner with the broken halo
  DXV = 14;
  for (const [sx, dir] of [[18, 1], [32, -1]]) for (let k = 0; k <= 24; k++) { const q = k / 24, x = Math.round(sx + dir * 6 * Math.sin(q * Math.PI / 2) ** 1.6), y = Math.round(18 - 17 * q); for (let i = 0; i < 2; i++) put(x + i * dir, y, (dir > 0 ? (i ? 0.36 : 0.62) : (i ? 0.62 : 0.3)) - (k % 6 === 0 ? 0.12 : 0), M_STONE, 0); }
  for (let x = 19; x <= 31; x++) put(x, 4, x === 19 || x === 31 ? 0.7 : 0.5, M_STONE, 0);
  for (let y = 5; y <= 15; y++) for (let x = 21; x <= 29; x++) { if (y >= 14 && Math.abs(x - 25) < 1 + (y - 14) * 2) continue; put(x, y, 0.52 - (x - 21) * 0.03 - (y === 15 ? 0.1 : 0), M_DUSK, 0); }
  brokenHalo(25.5, 9.5, 2.5, 0.95, M_UMBER, 0, { spark: false });
  // dummies: a post, a breastplate, a helm with a visor slit
  DXV = 8;
  for (const [dx, dy] of [[8, 26], [9, 42]]) {
    for (let j = 0; j < 9; j++) put(dx, dy + j, 0.34, M_UMBER, 0);
    for (let i = -3; i <= 4; i++) put(dx + i, dy + 1, 0.4 - i * 0.02, M_UMBER, 0);
    for (let y = dy - 2; y <= dy + 4; y++) for (let x = dx - 2; x <= dx + 2; x++) { const e = Math.hypot((x + 0.5 - dx - 0.5) / 2.6, (y + 0.5 - dy - 1) / 3.6); if (e < 1) put(x, y, 0.62 - 0.14 * (x - dx) - (y === dy + 1 ? 0.12 : 0), M_STONE, 0); }
    for (let y = dy - 6; y <= dy - 3; y++) for (let x = dx - 1; x <= dx + 1; x++) put(x, y, 0.62 - (x - dx) * 0.16 - (y === dy - 5 && x !== dx - 1 ? 0.5 : 0), M_STONE, 0);
  }
  // a target: a round plate on a stand, a dented boss
  { const tx = 43, ty = 27;
    put(tx - 2, ty + 4, 0.4, M_UMBER, 0); put(tx - 3, ty + 5, 0.4, M_UMBER, 0); put(tx + 2, ty + 4, 0.3, M_UMBER, 0); put(tx + 3, ty + 5, 0.3, M_UMBER, 0);
    for (let y = ty - 3; y <= ty + 3; y++) for (let x = tx - 3; x <= tx + 3; x++) { const d = Math.hypot(x - tx, y - ty); if (d <= 3.3) put(x, y, (d < 1.2 ? 0.8 : Math.floor(d) % 2 ? 0.46 : 0.32) - 0.08 * (x - tx) / 3, M_STONE, 0); }
    line(tx + 1, ty - 1, tx + 3, ty - 3, 0.6, M_UMBER, 0); }
  // a rack of blades (feathers cut to swords), a scrap heap
  DXV = 6;
  for (let x = 36; x <= 46; x++) { put(x, 37, 0.56, M_UMBER, 0); put(x, 43, 0.44, M_UMBER, 0); }
  for (let k = 0; k < 5; k++) { const x = 37 + k * 2; for (let y = 34; y <= 44; y++) put(x, y, y < 36 ? 0.9 : 0.62 - (k & 1) * 0.12, M_STONE, 0); put(x, 45, 0.4, M_UMBER, 0); }
  for (const x of [35, 47]) for (let y = 36; y <= 46; y++) put(x, y, 0.36, M_UMBER, 0);
  DXV = 4;
  for (let y = 50; y <= 56; y++) for (let x = 37; x <= 47; x++) { const e = Math.hypot((x + 0.5 - 42) / 5.5, (y + 0.5 - 55) / 4); if (e < 1) put(x, y, 0.2 + 0.3 * hash(x >> 1, y >> 1, 522) - 0.08 * (x - 42) / 5, M_STONE, 0); }
  brazier(5, 58); brazier(45, 58);
  DXV = 0;
  for (const bx of [5, 45]) tl(bx, 56, 26, 0.6, FIREC);
}
function trainingLife(t, lights) {   // two sparring in the ring, the fire baskets
  const sw = Math.sin(t * 5); folk(21 + Math.round(sw), 48, 'knight', t, 0, 1); folk(30 - Math.round(sw), 48, 'folkC', t, 0, -1); if (sw > 0.9) put(26, 43, 1, M_STONE, 1);
  for (const bx of [5, 45]) flame(bx, 57, t, bx * 11, M_LOOT, 3);
}
// Inn: two storeys of patched timber under a fallen pauldron for a roof (the shoulder plate's curve, its riveted rim),
// a stovepipe through it, warm bottle-glass windows, a door spilling light, barrels and a bench
function aojInn() {   // drawn from its slot's corner (51 x 68)
  DXV = 12;
  facade(4, 44, 43, 20, { mat: M_UMBER, v: 0.6, tex: plaster(92), sd: 92, eave: 3, quoins: false });
  timber(4, 47, 43, 15, { step: 8, rails: [0, 14], v: 0.18 });
  facade(2, 30, 47, 14, { mat: M_UMBER, v: 0.42, tex: vplanks(93, 3), sd: 93, eave: 2, plinth: 0, quoins: false, moss: false });
  for (let x = 2; x <= 48; x++) put(x, 43, x % 3 === 0 ? 0.56 : 0.16, M_UMBER, 0);
  // the pauldron: a curved plate laid over the house, rim riveted, its lowest edge overhanging the upper floor
  const inP = (x, y) => y <= 31 && y >= 7 && Math.hypot((x + 0.5 - 25) / 25.5, (y + 0.5 - 34) / 27) < 1;
  loreIronShell(0, 7, 50, 31, inP, (x, y) => clamp(0.62 - 0.55 * (x + 0.5 - 25) / 25.5 - 0.3 * (y + 0.5 - 20) / 14), { sd: 531, ph: 5, curve: (x) => -Math.round(((x + 0.5 - 25) / 25.5) ** 2 * 7) });
  for (let x = 0; x <= 50; x++) for (let y = 7; y <= 32; y++) { if (!inP(x, y)) continue; if (!inP(x, y + 1) || y === 31) { put(x, y, 0.5 - 0.3 * (x / 50), M_STONE, 0); put(x, y + 1, 0.12, M_STONE, 0); if (x % 4 === 0) put(x, y - 1, 0.72, M_STONE, 0); } }
  rustPatch(31, 15, 11, 9, 532);
  CHIMS.push([39, 1]);
  for (let y = 1; y <= 13; y++) { put(38, y, 0.5, M_STONE, 0); put(39, y, 0.3, M_STONE, 0); } put(37, 1, 0.6, M_STONE, 0); put(40, 1, 0.3, M_STONE, 0);
  // bottle-glass windows, the door
  const bottle = (wx, wy) => { for (let j = -1; j <= 5; j++) for (let i = -1; i <= 6; i++) { const fr = j < 0 || j > 4 || i < 0 || i > 5; if (fr) put(wx + i, wy + j, j < 0 || i < 0 ? 0.32 : 0.14, M_UMBER, 0); else { const r = Math.hypot((i % 3) - 1, (j % 3) - 1); put(wx + i, wy + j, r < 0.6 ? 0.98 : 0.7 + 0.1 * hash(i, j, wx), M_LOOT, 1); } } };
  for (const wx of [6, 22, 38]) bottle(wx, 35);
  bottle(7, 50); bottle(37, 50);
  loreDoorway(22, 52, 7, 12, { pointed: false, frame: M_UMBER });
  DXV = 4;
  barrel(0, 59); barrel(5, 60); bench(33, 64, 12);
  DXV = 0;
  tl(25, 46, 32, 0.75, WARMC); tl(25, 60, 14, 0.4, WARMC);
}
function innLife(t, lights) { folk(36, 66, 'folkA', t, 0, -1); folk(42, 66, 'folkB', t, 0, 1); folk(3, 66, 'folkC', t, 0, 1); }   // drinkers on the bench, one by the barrels

// ---------------------------------------------------------------- the homes: a warren, homes built on homes (#224)
// Ravenhold spends what it has on the Church and the trades; its people live crammed into every block the services
// leave, rooms stacked on rooms. A warren fills a block in rows from its back to its front: each row is a run of
// stacks of mismatched rooms (planks, plaster, scrap plates, brick), upper rooms jutting past lower ones on struts or
// set back, narrow dark alleys between some; roofs of plate, shingle, thatch or tarp under barrels, crates, coops,
// rooftop huts and stovepipes; balconies, ladders, stairs, pipes, laundry strung across. Every choice hashes off sd.
// o: { rows: the rows' foot lines, back to front; over: how far past y0 a stack may rise; skip: [[xa, xb]] kept clear
// in the front row; pipes: how many stovepipes may smoke }
function warren(x0, y0, x1, y1, sd, o = {}) {
  const dv = DXV, h = (a, b, c = 0) => hash(a * 7 + c, b, sd), top0 = y0 - (o.over ?? 3), rows = o.rows;
  const dim = (x, y, k) => { if (x < 0 || y < 0 || x >= BW || y >= BH) return; const i = y * BW + x; B.V[i] = clamp(B.V[i] * k); };
  let pipes = o.pipes ?? 3;
  // what a room is built of: the ground floors mostly masonry, the rooms piled on them lighter; iron is rare
  const GROUND = ['stone', 'stone', 'stone', 'stone', 'brick', 'brick', 'plaster', 'plank'];
  const UPPER = ['brick', 'brick', 'brick', 'stone', 'stone', 'stone', 'plaster', 'plaster', 'plaster', 'plank', 'plank', 'paint', 'iron', 'iron'];
  const wall = (kind, x, y, xa, yt, s2) => {   // chunky textures, so each room reads as its colour through the dither
    const lx = x - xa, ly = y - yt;
    if (kind === 'brick') {   // rose-red brick (dusk): a mortar course every third row, a few bricks darker or gone
      const row = Math.floor(ly / 3), off = row & 1 ? 2 : 0;
      if (ly % 3 === 2 || ((lx + off) % 5 === 4 && ly % 3 === 0)) return [0.44, M_DUSK];
      const q = hash((lx + off) / 5 | 0, row, s2); return [q > 0.93 ? 0.3 : 0.62 + 0.1 * q, M_DUSK];
    }
    if (kind === 'stone') {   // grey rubble stone in courses, moss creeping up from the foot
      const row = Math.floor(ly / 3), bw = 4 + Math.floor(hash(row, 0, s2) * 3), cx = Math.floor((lx + row * 2) / bw);
      if (ly % 3 === 2 || (lx + row * 2) % bw === 0) return [0.38, M_STONE];
      if (fbm(x * 0.4, y * 0.5, s2) > 0.72) return [0.44, M_MOSS];
      return [0.56 + 0.12 * hash(cx, row, s2), M_STONE];
    }
    if (kind === 'plaster') {   // whitewash in a timber frame, flaking to the brick behind
      if (lx % 6 === 0 || ly === 0) return [0.3, M_UMBER];
      const f = fbm(x * 0.35, y * 0.35, s2); if (f > 0.7) return [0.6, M_DUSK];
      return [0.78 + 0.08 * f, M_UMBER];
    }
    if (kind === 'paint') { const c = lx >> 1; return [0.44 + 0.06 * hash(c, s2, 3) - (lx % 2 ? 0 : 0.05), M_MOSS]; }   // planks painted green, long ago
    if (kind === 'iron') { const sx = lx % 5 === 0, sy = ly % 4 === 0; if (sx && sy) return [0.72, M_STONE]; if (fbm(x * 0.3, y * 0.3, s2) > 0.7) return [0.42, M_UMBER]; return [0.3 + 0.08 * hash(lx / 5 | 0, ly / 4 | 0, s2) - (sx || sy ? 0.06 : 0), M_STONE]; }
    const c = lx >> 1; return [0.44 + 0.1 * hash(c, s2, 3) - (lx % 2 ? 0 : 0.05) - (hash(x, y, s2) > 0.94 ? 0.08 : 0), M_UMBER];   // planks
  };
  const lamp = (x, y) => { put(x, y - 1, 0.3, M_STONE, 0); put(x, y, 0.95, M_LOOT, 1); tl(x, y + 1, 10, 0.32, WARMC); };
  const tops = [], poles = [];   // each row's stacks, for the lines strung between the rows; the rooftop poles, for the ropes between them
  rows.forEach((base, r) => {
    const front = r === rows.length - 1, cols = []; tops.push(cols);
    let x = x0 - Math.floor(h(r, 1) * 3);
    while (x <= x1) {
      let w = (h(x, r, 32) < 0.2 ? 5 : 7) + Math.floor(h(x, r, 2) * 9); if (x1 - (x + w - 1) < 5) w = x1 - x + 1;
      const skip = front && (o.skip || []).some(([a, b]) => x <= b && x + w - 1 >= a);
      if (!skip) cols.push({ xa: x, xb: x + w - 1, base: front ? base - (h(x, r, 33) < 0.3 ? 1 : 0) : base + Math.round((h(x, r, 33) - 0.5) * 5) });
      else { const nx = (o.skip.find(([a, b]) => x <= b && x + w - 1 >= a))[1] + 1; x = Math.max(nx, x + 1); continue; }
      x += w + (h(x, r, 3) < 0.2 ? 1 + Math.floor(h(x, r, 4) * 2) : 0);
    }
    // each column's stack of rooms
    for (const c of cols) {
      const fb = c.base, avail = fb - top0, tower = h(c.xa, r, 31) < (front ? 0.12 : 0.3);
      let n = (front ? 2 + Math.floor(h(c.xa, r, 5) * 2) : 2 + Math.floor(h(c.xa, r, 5) * 3)) + (tower ? 3 : 0);
      const st = []; let yb = fb, xa = c.xa, xb = c.xb;
      for (let k = 0; k < n; k++) {
        const sh = (k === 0 && front ? 7 : 6) + (h(c.xa, k, 6) > 0.6 ? 1 : 0);
        if (fb - yb + sh + 3 > avail) break;
        if (k > 0) { const q = h(c.xa, k, 7); if (q < 0.3) { xa -= 1 + (q < 0.12 ? 1 : 0); } else if (q < 0.55) xa += 1 + (q < 0.4 ? 1 : 0); const q2 = h(c.xb, k, 8); if (q2 < 0.3) xb += 1 + (q2 < 0.12 ? 1 : 0); else if (q2 < 0.55) xb -= 1 + (q2 < 0.4 ? 1 : 0); xa = Math.max(x0 - 1, xa); xb = Math.min(x1 + 1, xb); if (xb - xa < 4) break; }
        st.push({ xa, xb, yt: yb - sh + 1, yb, kind: (k === 0 ? GROUND : UPPER)[Math.floor(h(c.xa, k, 9) * (k === 0 ? GROUND : UPPER).length)] });
        yb -= sh;
      }
      c.st = st; c.top = st.length ? st[st.length - 1].yt : fb; c.step = 4 + (h(c.xa, r, 55) < 0.4 ? 1 : 0); c.lit = h(c.xb, r, 53) < 0.28 ? 0.5 : 0.1;
    }
    // alleys: dark slots between stacks that don't meet
    for (let k = 0; k < cols.length - 1; k++) { const a = cols[k], b = cols[k + 1]; if (!a.st.length || !b.st.length) continue; const ya = Math.max(a.top, b.top), yz = Math.min(a.base, b.base); for (let x = a.xb + 1; x < b.xa; x++) for (let y = ya; y <= yz; y++) put(x, y, 0.03 + 0.04 * ((y - ya) / Math.max(1, yz - ya)), M_DUSK, 0);
      if (b.xa - a.xb >= 2 && h(a.xb, r, 34) < 0.45) { const by = ya + 3 + Math.floor(h(a.xb, r, 35) * Math.max(1, yz - ya - 6)); for (let x = a.xb - 1; x <= b.xa + 1; x++) { put(x, by, 0.46, M_UMBER, 0); put(x, by + 1, 0.16, M_UMBER, 0); } put(a.xb + 1, by - 2, 0.36, M_UMBER, 0); put(b.xa - 1, by - 2, 0.3, M_UMBER, 0); for (let x = a.xb + 1; x < b.xa; x++) put(x, by - 2, 0.38, M_UMBER, 0); }   // a plank bridge over it
    }
    // the stacks, shortest first, so a taller stack's rooms jut over a lower neighbour's roof
    for (const c of [...cols].sort((a, b) => b.top - a.top)) {
      if (!c.st.length) continue;
      const base = c.base;
      DXV = base - c.top + 2;
      c.st.forEach((s3, k) => {
        const above = c.st[k + 1], below = c.st[k - 1];
        for (let y = s3.yt; y <= s3.yb; y++) for (let x = s3.xa; x <= s3.xb; x++) {
          let [v, m] = wall(s3.kind, x, y, s3.xa, s3.yt, sd * 13 + k * 5 + c.xa);
          v = 0.42 + (v - 0.42) * 0.7;   // calmer than the raw texture, so a room reads as one colour
          if (k === 0) v *= 0.78 + 0.22 * clamp((s3.yb - y) / 5);   // gloom at the foot
          if (x === s3.xa) v += 0.12; else if (x === s3.xb) v -= 0.18;
          if (y === s3.yb) { v = 0.2 + 0.06 * hash(x >> 2, k, sd); m = M_UMBER; }   // the floor beam
          else if (y === s3.yt && above) v *= 0.6;                       // under the room above
          put(x, y, clamp(v), m, 0);
        }
        // a room jutting past the one below: struts down to its wall
        if (below) { if (s3.xa < below.xa) { put(s3.xa, s3.yb + 1, 0.3, M_UMBER, 0); put(s3.xa + 1, s3.yb + 2, 0.26, M_UMBER, 0); for (let x = s3.xa; x < below.xa; x++) dim(x, s3.yb + 1, 0.55); } if (s3.xb > below.xb) { put(s3.xb, s3.yb + 1, 0.24, M_UMBER, 0); put(s3.xb - 1, s3.yb + 2, 0.2, M_UMBER, 0); } }
        // windows: small and many, a few lit, some boarded, a sill
        const wy = s3.yt + 2, ww = 2, wh = s3.yb - s3.yt >= 6 ? 3 : 2;
        for (let wx = s3.xa + 2 + Math.floor(h(c.xa, 0, 10) * 2); wx + ww <= s3.xb - 1; wx += c.step) {
          if (k === 0 && front && h(wx, r, 12) < 0.35) { // a door, dark or lit
            const lit = h(wx, r, 13) < 0.35;
            for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) put(wx + i, s3.yb - 5 + j, lit ? (j < 2 ? 0.08 : 0.6 + 0.1 * j / 5) : 0.05, lit && j >= 2 ? M_LOOT : M_DUSK, lit && j >= 2 ? 1 : 0);
            if (lit) tl(wx + 1, s3.yb - 1, 10, 0.35, WARMC);
            wx += 2; continue;
          }
          const q = h(wx, s3.yt, 14), lit = q < c.lit, board = q > 0.9;
          for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) put(wx + i, wy + j, board ? (i === j ? 0.5 : 0.3) : lit ? 0.62 + 0.26 * hash(wx, j, sd) : 0.04, board ? M_UMBER : lit ? M_LOOT : M_DUSK, lit && !board ? 1 : 0);
          for (let i = 0; i < ww; i++) put(wx + i, wy + wh, 0.5, M_UMBER, 0);
          if (lit && h(wx, wy, 15) < 0.5) tl(wx + 1, wy + 1, 7, 0.22, WARMC);
          if (!lit && !board && h(wx, wy, 16) < 0.18) put(wx + (wx & 1), wy + wh - 1, 0.4, M_MOSS, 0);   // a pot on the sill
        }
      });
      // the roof and what's on it
      const t = c.st[c.st.length - 1], kind = [0, 0, 1, 2, 3, 4, 4][Math.floor(h(c.xa, r, 17) * 7)], rx0 = t.xa - 1, rx1 = t.xb + 1, ry = t.yt;
      const cloth = [M_MAGIC, M_MOSS, M_UMBER][Math.floor(h(c.xa, r, 18) * 3)];
      const RH = kind === 3 ? 3 : 4 + (h(c.xb, r, 54) < 0.3 ? 1 : 0);   // the roof seen from above: a slab, lighter than the walls
      for (let x = rx0; x <= rx1; x++) {
        const u = (x - rx0) / Math.max(1, rx1 - rx0), lean = kind === 1 ? Math.round(u * 2) : 0;
        for (let j = 1; j <= RH; j++) {
          const y = ry - j, back = j === RH, front = j === 1; let v, m;
          if (kind === 0) { m = M_STONE; v = back ? 0.7 : front ? 0.34 : 0.54 - ((x - rx0) % 5 === 0 ? 0.08 : 0) + (j === 2 ? 0.04 : 0); }   // iron plate, seams
          else if (kind === 1) { if (j > RH - lean) continue; m = M_DUSK; v = j === RH - lean ? 0.68 : front ? 0.36 : 0.54 - ((x + j * 2) % 3 === 0 ? 0.1 : 0); }   // shingles, a lean-to
          else if (kind === 2) { m = M_UMBER; v = back ? 0.68 : front ? 0.36 : 0.54 - (hash(x, j, sd) > 0.7 ? 0.08 : 0); }   // thatch
          else if (kind === 3) { const sag = Math.round(Math.sin(u * Math.PI)); m = cloth; v = back ? 0.62 : front ? 0.32 : 0.5; put(x, y + sag, v, m, 0); continue; }   // a tarp
          else { m = M_STONE; v = back ? 0.68 : front ? 0.32 : ((x + j) & 1 ? 0.52 : 0.46); }   // slate
          put(x, y, v, m, 0);
        }
        put(x, ry, 0.08, M_DUSK, 0);   // the eave's shadow
      }
      if (rx1 - rx0 > 5 && kind !== 3) for (let j = 1; j <= RH; j++) { put(rx0, ry - j, 0.24, kind === 1 ? M_DUSK : kind === 2 ? M_UMBER : M_STONE, 0); }   // its shaded end
      DXV += 4;
      const q = h(c.xa, r, 19), cx = t.xa + 1 + Math.floor(h(c.xb, r, 20) * Math.max(1, t.xb - t.xa - 4)), cy = ry - 2;
      if (q < 0.16 && t.xb - t.xa >= 7) {   // a hut on the roof
        const hw = 4 + Math.floor(h(cx, r, 21) * 3);
        for (let y = cy - 4; y <= cy; y++) for (let x = cx; x < cx + hw && x <= t.xb; x++) put(x, y, y === cy - 4 ? 0.5 : (x === cx ? 0.46 : 0.34) - (y === cy ? 0.12 : 0), M_UMBER, 0);
        if (h(cx, r, 22) < 0.5) { put(cx + 1, cy - 2, 0.8, M_LOOT, 1); tl(cx + 1, cy - 2, 7, 0.2, WARMC); }
      } else if (q < 0.34 && pipes > 0) { pipes--; for (let j = 0; j < 5; j++) { put(cx, cy - j, 0.5, M_STONE, 0); put(cx + 1, cy - j, 0.26, M_STONE, 0); } CHIMS.push([cx + 1, cy - 6]); }
      else if (q < 0.48) { for (let j = 0; j < 3; j++) { put(cx, cy - j, 0.5, M_UMBER, 0); put(cx + 1, cy - j, 0.34, M_UMBER, 0); } put(cx, cy - 3, 0.6, M_UMBER, 0); put(cx + 1, cy - 3, 0.44, M_UMBER, 0); }   // a barrel
      else if (q < 0.7) { const ph = 6 + Math.floor(h(cx, r, 50) * 5); for (let j = 0; j < ph; j++) put(cx, cy - j, 0.42, M_UMBER, 0); put(cx - 1, cy - ph + 2, 0.4, M_UMBER, 0); put(cx + 1, cy - ph + 2, 0.34, M_UMBER, 0); if (h(cx, r, 51) < 0.6) { put(cx + 1, cy - ph + 1, 0.5, cloth, 0); put(cx + 2, cy - ph + 1, 0.4, cloth, 0); put(cx + 1, cy - ph + 2 + 1, 0.36, cloth, 0); } poles.push([cx, cy - ph + 1, base]); }   // a pole with a crossbar and a rag
      else if (q < 0.76) { for (let y = cy - 2; y <= cy; y++) for (let x = cx; x < cx + 4; x++) put(x, y, (x + y) % 2 ? 0.16 : 0.4, M_UMBER, 0); }   // a coop
      else if (q < 0.84) { put(cx, cy, 0.5, M_UMBER, 0); put(cx + 1, cy, 0.4, M_UMBER, 0); put(cx + 2, cy, 0.3, M_UMBER, 0); put(cx + 1, cy - 1, 0.46, M_UMBER, 0); }   // crates
      else if (q < 0.9) { put(cx, cy - 2, 0.5, M_STONE, 0); put(cx + 1, cy - 2, 0.3, M_STONE, 0); put(cx, cy - 1, 0.9, M_LOOT, 1); put(cx + 1, cy - 1, 0.7, M_LOOT, 1); put(cx, cy, 0.4, M_STONE, 0); put(cx + 1, cy, 0.3, M_STONE, 0); tl(cx + 1, cy - 1, 8, 0.28, WARMC); }   // a rooftop shrine, a candle in it
      DXV = base - c.top + 2;
      // on the walls: a balcony, a ladder, a pipe, a lantern
      const a = h(c.xa, r, 23);
      if (c.st.length >= 2 && a < 0.3) {   // a balcony on a room above the ground, laundry on its rail
        const s3 = c.st[1], left = h(c.xa, r, 24) < 0.5, bx0 = left ? s3.xa - 2 : s3.xb - 2, bx1 = bx0 + 4;
        for (let x = bx0; x <= bx1; x++) { put(x, s3.yb, 0.5, M_UMBER, 0); put(x, s3.yb - 3, 0.44, M_UMBER, 0); }
        put(bx0, s3.yb - 1, 0.4, M_UMBER, 0); put(bx0, s3.yb - 2, 0.4, M_UMBER, 0); put(bx1, s3.yb - 1, 0.3, M_UMBER, 0); put(bx1, s3.yb - 2, 0.3, M_UMBER, 0);
        put(bx0 + 1, s3.yb - 2, 0.5, cloth, 0); put(bx0 + 1, s3.yb - 1, 0.4, cloth, 0); put(bx0 + 3, s3.yb - 2, 0.6, M_UMBER, 0);
      } else if (c.st.length >= 2 && a < 0.48) {   // a ladder up the side
        const lx = h(c.xb, r, 25) < 0.5 ? c.st[0].xa + 1 : c.st[0].xb - 3;
        for (let y = c.st[1].yt + 1; y <= base; y++) { put(lx, y, 0.56, M_UMBER, 0); put(lx + 2, y, 0.36, M_UMBER, 0); if ((y & 1) === 0) put(lx + 1, y, 0.48, M_UMBER, 0); }
      } else if (front && a < 0.6) {   // outside stairs to the first floor
        const s3 = c.st[0], left = h(c.xa, r, 26) < 0.5;
        for (let k = 0; k <= s3.yb - s3.yt; k++) { const x = left ? s3.xa + 1 + k : s3.xb - 1 - k, y = s3.yb - k; put(x, y, 0.52, M_UMBER, 0); put(x, y + 1, 0.2, M_UMBER, 0); }
      }
      if (h(c.xb, r, 27) < 0.3) { const px = c.st[0].xb - 1; for (let y = c.top; y <= base; y++) { put(px, y, 0.56, M_STONE, 0); if (y % 5 === 0) put(px - 1, y, 0.4, M_STONE, 0); } }   // a drain pipe
      if (h(c.xa, r, 28) < 0.14) lamp(c.st[0].xa + 2, c.st[0].yt - 1);
      // signboards hung down the walls: guild cloths in a few colours, a gilt glyph, now and then one lit from behind
      if (h(c.xb, r, 42) < 0.34) {
        const k = Math.floor(h(c.xa, r, 43) * c.st.length), s3 = c.st[k], left = h(c.xb, r, 44) < 0.5, bx = left ? s3.xa - 1 : s3.xb, len = 5 + Math.floor(h(c.xa, r, 45) * 6);
        const m = [M_MAGIC, M_MOSS, M_DUSK, M_UMBER, M_STONE][Math.floor(h(c.xb, r, 46) * 5)], lit = h(c.xa, r, 47) < 0.25;
        for (let j = 0; j < len; j++) for (let i = 0; i < 2; i++) put(bx + i, s3.yt + 1 + j, (lit ? 0.62 : 0.5) - i * 0.12 - (j === len - 1 ? 0.12 : 0), m, lit ? 1 : 0);
        for (let j = 2; j < len - 1; j += 2) put(bx + (j & 2 ? 0 : 1), s3.yt + 1 + j, 0.88, M_UMBER, lit ? 1 : 0);
        if (lit) tl(bx + 1, s3.yt + 1 + len / 2, 9, 0.22, m === M_MAGIC ? VIOLETC : WARMC);
      }
      // paper lanterns under an eave
      if (h(c.xa, r, 48) < 0.2 && c.st.length >= 2) { const s3 = c.st[1], lx = s3.xa + 2 + Math.floor(h(c.xb, r, 49) * Math.max(1, s3.xb - s3.xa - 4)); put(lx, s3.yt + 1, 0.3, M_STONE, 0); put(lx, s3.yt + 2, 0.92, M_LOOT, 1); put(lx + 1, s3.yt + 2, 0.78, M_LOOT, 1); put(lx, s3.yt + 3, 0.7, M_LOOT, 1); put(lx + 1, s3.yt + 3, 0.6, M_LOOT, 1); tl(lx + 1, s3.yt + 3, 9, 0.3, WARMC); }
    }
    // laundry strung across from stack to stack
    for (let k = 0; k < cols.length - 1; k++) {
      const a = cols[k], b = cols[k + 1]; if (!a.st.length || !b.st.length || h(a.xb, r, 29) > 0.4) continue;
      const y = Math.max(a.top, b.top) + 2 + Math.floor(h(a.xb, r, 30) * 4), xa2 = a.xb - 3, xb2 = b.xa + 3, n2 = xb2 - xa2;
      DXV = Math.min(a.base, b.base) - y;
      for (let x = xa2; x <= xb2; x++) { const sag = Math.round(Math.sin(((x - xa2) / n2) * Math.PI) * 1.5); put(x, y + sag, 0.22, M_DUSK, 0); if ((x - xa2) % 3 === 1 && x < xb2 - 1) { const m = [M_MAGIC, M_UMBER, M_MOSS, M_STONE][Math.floor(hash(x, y, sd) * 4)]; put(x, y + sag + 1, 0.54, m, 0); put(x, y + sag + 2, 0.44, m, 0); } }
    }
  });
  // ropes from pole to pole over the roofs: the web of lines the warren lives under, a rag or a lantern on some
  poles.sort((a, b) => a[0] - b[0]);
  for (let k = 0; k < poles.length - 1; k++) {
    const [ax, ay, ab] = poles[k], [bx, by] = poles[k + 1] ?? [], n2 = bx - ax; if (n2 < 4 || n2 > 30 || Math.abs(by - ay) > 14) continue;
    DXV = Math.max(2, ab - Math.max(ay, by));
    for (let i = 0; i <= n2; i++) { const q = i / n2, x = ax + i, y = Math.round(ay + (by - ay) * q + Math.sin(q * Math.PI) * 2); put(x, y, 0.24, M_DUSK, 0); if (i % 4 === 2 && h(x, y, 52) < 0.5) { const m = [M_MAGIC, M_UMBER, M_MOSS][Math.floor(hash(x, y, sd) * 3)]; put(x, y + 1, 0.52, m, 0); } }
  }
  // ropes strung from the rows behind to the rows in front, over the roofs: laundry, a lantern
  for (let r = 0; r < tops.length - 1; r++) for (const a of tops[r]) {
    if (!a.st.length || h(a.xa, r, 36) > 0.32) continue;
    const near = tops[r + 1].filter((b) => b.st.length && Math.abs((b.xa + b.xb) / 2 - (a.xa + a.xb) / 2) < 16); if (!near.length) continue;
    const b = near[Math.floor(h(a.xb, r, 37) * near.length)], ax = a.xa + 1 + Math.floor(h(a.xa, r, 38) * (a.xb - a.xa - 1)), ay = a.top + 1, bx = b.xa + 1 + Math.floor(h(b.xa, r, 39) * (b.xb - b.xa - 1)), by = b.top + 1;
    const n2 = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); if (n2 < 4) continue;
    DXV = Math.max(2, b.base - by);
    for (let k = 0; k <= n2; k++) { const q = k / n2, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q + Math.sin(q * Math.PI) * 2); put(x, y, 0.2, M_DUSK, 0); if (k % 3 === 1 && k < n2 - 1 && h(x, y, 40) < 0.7) { const m = [M_MAGIC, M_UMBER, M_MOSS, M_STONE][Math.floor(hash(x, y, sd) * 4)]; put(x, y + 1, 0.54, m, 0); put(x, y + 2, 0.42, m, 0); } }
    if (h(a.xa, r, 41) < 0.3) { const q = 0.5, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q + 2); put(x, y + 1, 0.3, M_STONE, 0); put(x, y + 2, 0.95, M_LOOT, 1); tl(x, y + 3, 10, 0.3, WARMC); }
  }
  DXV = dv;
}
function aojHomes() {
  // every bit of the town that isn't a lane, the avenue, the plaza, the court or a plot is homes (#224)
  // homes behind and beside every building too: the buildings are drawn over them, so no ground is left bare
  const top = [14, 27, 40, 53, 67], low = [151, 164, 177, 190, 205];
  warren(0, 0, 130, 67, 611, { rows: top, over: 0, pipes: 3 }); warren(203, 0, 333, 67, 612, { rows: top, over: 0, pipes: 3 });
  warren(0, 138, 116, 205, 615, { rows: low, over: 0, pipes: 3 }); warren(217, 138, 333, 205, 616, { rows: low, over: 0, pipes: 3 });
  warren(0, 77, 115, 137, 601, { rows: [90, 102, 114, 126, 137], over: 1, pipes: 4 });
  warren(218, 77, 333, 137, 603, { rows: [90, 102, 114, 126, 137], over: 1, pipes: 4 });
  warren(117, 131, 160, 205, 604, { rows: [143, 155, 167, 180, 193, 205], over: 0, pipes: 2 });
  warren(173, 131, 216, 205, 610, { rows: [143, 155, 167, 180, 193, 205], over: 0, pipes: 2 });
  warren(0, 215, 160, 231, 605, { rows: [229, 241], over: 0, pipes: 2 }); warren(173, 215, 333, 231, 607, { rows: [229, 241], over: 0, pipes: 2 });
  // a wayside shrine where the warren opens onto the plaza: an iron saint in a niche of plates, candles
  DXV = 10;
  plate([[102, 129], [102, 112], [107, 107], [112, 112], [112, 129]], 0.2, 0.52);
  for (let y = 113; y <= 125; y++) for (let x = 105; x <= 109; x++) put(x, y, 0.06, M_DUSK, 0);
  for (let j = 0; j < 7; j++) put(107, 116 + j, 0.62 - j * 0.04, M_STONE, 0); put(106, 118, 0.44, M_STONE, 0); put(108, 118, 0.3, M_STONE, 0);
  brokenHalo(107.5, 115, 2, 0.9, M_UMBER, 0, { spark: false });
  loreCrow(109, 106);
  DXV = 3; loreCandles(103, 131, 5, 2);
  DXV = 0;
  tl(107, 127, 16, 0.45, WARMC);
}

// ---------------------------------------------------------------- the plaza's saint (it replaced the fountain)
// An iron angel saint on a stepped stone plinth: wings folded down its back, head bowed, hands joined, the gilded
// broken halo over it with the angels' spark; votive candles and cloth offerings round the plinth.
const SAINT = { x: 167, y: 124 };   // the plinth's foot
function plazaSaint() {
  const { x: cx, y: by } = SAINT;
  // a round dais of worn flagstones clears the cobbles round it
  DXV = 0;
  for (let y = by - 8; y <= by + 6; y++) for (let x = cx - 30; x <= cx + 30; x++) {
    const e = Math.hypot((x + 0.5 - cx) / 30, (y + 0.5 - by) / 7); if (e > 1) continue;
    const flag = ((x - cx + 40) % 7 === 0 && (y + 1) % 2 === 0) || (y - by + 9) % 4 === 0;
    put(x, y, e > 0.92 ? 0.5 : (flag ? 0.16 : 0.3 + 0.08 * hash(Math.floor(x / 7), Math.floor(y / 4), 562)) - 0.06 * e, M_STONE, 0);
  }
  DXV = 4;
  [[36, 3], [26, 3], [16, 4]].reduce((y, [w, h]) => { for (let j = 0; j < h; j++) for (let x = cx - w / 2; x < cx + w / 2; x++) { const u = (x - cx + w / 2) / w; put(Math.round(x), y - j, j === h - 1 ? 0.78 - 0.3 * u : 0.52 - 0.34 * u - ((Math.round(x) * 7) % 9 === 0 ? 0.1 : 0), M_STONE, 0); } return y - h; }, by);
  for (let x = cx - 5; x <= cx + 5; x++) put(x, by - 8, x % 2 ? 0.2 : 0.3, M_UMBER, 0);   // an inscription band
  // the figure, drawn into buffers first so it gets dark outlines: round the whole, and between the body and the wings
  const y0 = by - 10, WG = new Map(), BD = new Map(); let buf = WG;
  const set = (x, y, v) => buf.set(x + ',' + y, [x, y, clamp(v)]);
  const inPoly = (px, py, P) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [xa, ya] = P[a], [xb, yb] = P[b]; if ((ya > py) !== (yb > py) && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) c = !c; } return c; };
  // the wings, raised behind it: from the shoulders up past the head (the halo between them), long feathers down the
  // outer side; the left one lit, the right in shade, feather lines along them, the outer edge notched
  const WING = [[3, -19], [6, -24], [8, -30], [10, -35], [12, -40], [13, -34], [14, -27], [14, -20], [13, -12], [11, -5], [9, -9], [7, -14], [5, -17]];
  for (const d of [-1, 1]) for (let y = y0 - 41; y <= y0 - 4; y++) for (let x = cx - 15; x <= cx + 15; x++) {
    const u = (x + 0.5 - cx) * d, w = y + 0.5 - y0; if (!inPoly(u, w, WING)) continue;
    const along = Math.hypot(u - 3, w + 19), out = u - (3 + (-(w + 19)) * 0.38);   // how far along the wing, how far to its outer edge
    let v = d < 0 ? 0.74 - along * 0.008 : 0.3 - along * 0.004;
    if (Math.floor(along) % 4 === 0) v -= d < 0 ? 0.2 : 0.1;                   // feather lines
    if (out > 6 && (Math.floor(w) & 1)) v -= 0.1;                               // the notched outer edge
    if (d < 0 && out < 1.2) v += 0.12;                                          // the lit leading edge
    set(x, y, v);
  }
  buf = BD;
  // the robe, widening to the hem, lit from the left, in folds
  for (let y = y0 - 20; y <= y0; y++) { const hw = 3 + (y - y0 + 20) * 0.19; for (let x = Math.round(cx - hw); x <= Math.round(cx + hw) - 1; x++) { const u = (x + 0.5 - cx) / hw; set(x, y, 0.2 + 0.6 * clamp(0.6 - 0.7 * u) - ((x * 2 + y) % 6 === 0 && y > y0 - 12 ? 0.12 : 0)); } }
  // the sleeves meeting at the joined hands, the hands bright
  for (let k = 0; k <= 4; k++) { set(cx - 4 + k, y0 - 19 + k, 0.86 - k * 0.04); set(cx + 3 - k, y0 - 19 + k, 0.4); }
  set(cx - 1, y0 - 15, 0.95); set(cx, y0 - 15, 0.8); set(cx - 1, y0 - 16, 0.9); set(cx, y0 - 16, 0.7);
  // the head, bowed in its hood, the face in shadow
  for (let y = y0 - 26; y <= y0 - 20; y++) for (let x = cx - 3; x <= cx + 2; x++) { const e = Math.hypot((x + 0.5 - cx) / 3, (y + 0.5 - (y0 - 23)) / 3.6); if (e > 1) continue; set(x, y, 0.84 - 0.5 * clamp((x + 0.5 - cx + 3) / 6) - (y === y0 - 20 ? 0.16 : 0)); }
  set(cx - 1, y0 - 22, 0.12); set(cx, y0 - 22, 0.1); set(cx, y0 - 21, 0.14);
  const draw = (B) => { for (const [x, y, v] of B.values()) put(x, y, v, M_STONE, 0); };
  const ring = (B, other) => { for (const [x, y] of B.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = x + dx + ',' + (y + dy); if (!B.has(k) && !(other && other.has(k))) put(x + dx, y + dy, 0.02, M_DUSK, 0); } };
  DXV = 22;
  ring(WG, BD); draw(WG);
  ring(BD, null);   // the body cut from the wings behind it
  brokenHalo(cx, y0 - 23, 6, 1, M_UMBER, 0, { w: 1, gap: 0.9, bigSpark: true });   // gilded, between the wings, behind the head
  draw(BD);
  rustPatch(cx - 1, y0 - 11, 6, 9, 561, 0.6);
  // offerings: cloth ribbons tied to the plinth, candles along the steps
  DXV = 2;
  for (const [rx, m] of [[cx - 16, M_MAGIC], [cx - 12, M_UMBER], [cx + 11, M_MOSS], [cx + 15, M_MAGIC]]) for (let j = 0; j < 3; j++) put(rx + (j >= 2 ? 1 : 0), by - 2 + j, 0.62 - j * 0.07, m, 0);
  loreCandles(cx - 15, by - 3, 6, 2); loreCandles(cx + 4, by - 3, 6, 2); loreCandles(cx - 10, by - 6, 3, 2); loreCandles(cx + 5, by - 6, 3, 2);
  DXV = 0;
  tl(cx, by - 4, 30, 0.7, WARMC); tl(cx - 4, y0 - 22, 22, 0.35, COLDC); tl(cx + 4, y0 - 29, 12, 0.35, CRIMSONC);
}

function aojLife(F, t, lights) {
  // the saint: candles flicker, pilgrims kneeling at the plinth; the wayside shrine's candles
  const { x: cx, y: by } = SAINT;
  loreFlicker([...loreFlames(cx - 15, by - 3, 6), ...loreFlames(cx + 4, by - 3, 6), ...loreFlames(cx - 10, by - 6, 3), ...loreFlames(cx + 5, by - 6, 3)].filter((_, k) => k % 2 === 0), t, lights, 8, 0.2);
  folk(cx - 22, by + 1, 'cleric', t, 0, 1); folk(cx + 21, by + 2, 'folkB', t, 0, -1); folk(cx - 9, by + 4, 'folkA', t, 0, 1); folk(cx + 8, by + 4, 'folkC', t, 0, -1);
  loreFlicker(loreFlames(103, 131, 5), t, lights, 7, 0.2);   // the wayside shrine
}
