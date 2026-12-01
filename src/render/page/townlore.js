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
  // the scaffold: two timber legs, braces, a deck and a ladder
  DXV = 14;
  for (const lx of [16, 52]) for (let y = 18; y <= 49; y++) { put(lx, y, 0.5, M_UMBER, 0); put(lx + 1, y, 0.28, M_UMBER, 0); }
  line(18, 46, 51, 30, 0.38, M_UMBER, 0); line(18, 30, 51, 46, 0.3, M_UMBER, 0);
  for (let x = 13; x <= 57; x++) { put(x, 43, 0.62 - (x - 13) * 0.006, M_UMBER, 0); put(x, 44, 0.3, M_UMBER, 0); if (x % 4 === 1) for (let j = 40; j <= 42; j++) put(x, j, 0.42, M_UMBER, 0); }
  for (let x = 13; x <= 57; x++) put(x, 40, 0.5, M_UMBER, 0);
  for (let y = 44; y <= 66; y++) { put(56, y, 0.46, M_UMBER, 0); put(59, y, 0.3, M_UMBER, 0); if (y % 3 === 0) for (let x = 57; x <= 58; x++) put(x, y, 0.4, M_UMBER, 0); }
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
  for (let y = 122; y <= 156; y++) { const w = y < 128 ? 9 : 7, x0 = y < 128 ? 213 : 214; for (let x = x0; x < x0 + w; x++) put(x, y, 0.2 + 0.5 * clamp(1 - (x - x0) / w) - (y < 124 ? 0.1 : 0) + (y % 8 === 0 ? -0.08 : 0), M_STONE, 0); }
  ellipse(217.5, 121.5, 5, 2.5, 0.08, M_DUSK, 0);
  // the crane: a post and an iron finger in three segments, a hook with slag
  DXV = 16;
  for (let y = 140; y <= 187; y++) { put(236, y, 0.5, M_UMBER, 0); put(237, y, 0.28, M_UMBER, 0); }
  let px = 237, py = 140;
  for (const [len, ang] of [[12, -0.25], [9, 0.45], [6, 1.25]]) { const nx = px + Math.cos(ang) * len, ny = py + Math.sin(ang) * len; ironRod(px, py, nx, ny, 3); ironJoint(Math.round(px), Math.round(py), 2); px = nx; py = ny; }
  loreChain(Math.round(px), Math.round(py), Math.round(px), Math.round(py) + 10);
  ellipse(px + 0.5, py + 12.5, 2.5, 2, 0.4, M_STONE, 0); put(Math.round(px), Math.round(py) + 12, 0.8, M_DANGER, 1);
  // the slag heap, cracked with crimson; a quench pit
  DXV = 5;
  for (let y = 172; y <= 188; y++) for (let x = 240; x <= 264; x++) { const e = Math.hypot((x + 0.5 - 252) / 12, (y + 0.5 - 188) / 15); if (e >= 1) continue; const cr = fbm(x * 0.5, y * 0.5, 345); put(x, y, cr > 0.62 ? 0.7 + 0.3 * (cr - 0.62) : 0.12 + 0.12 * hash(x >> 1, y >> 1, 346), cr > 0.62 ? M_DANGER : M_STONE, cr > 0.62 ? 1 : 0); }
  for (let y = 182; y <= 187; y++) for (let x = 226; x <= 234; x++) put(x, y, y === 182 ? 0.5 : 0.16 + (y === 183 ? 0.2 : 0), y === 182 ? M_STONE : M_STONE, y === 183 ? 1 : 0);
  DXV = 0;
  tl(203, 182, 46, 0.95, CRIMSONC); tl(252, 180, 22, 0.45, CRIMSONC);
}
function aojServicesLife(F, t, lights) {
  // the Eye watches: its lens brightens and its slit narrows; the visor and the wing's joint breathe; the smelter roars
  const k = 0.5 + 0.5 * Math.sin(t * 0.9);
  lights.push({ x: 34, y: 24, r: 34, i: 0.25 + 0.2 * k, c: CRIMSONC });
  for (let y = 17; y <= 30; y++) put(34, y, 0.06 + 0.1 * k, M_DANGER, 1);
  lights.push({ x: 261, y: 8, r: 18, i: 0.3 + 0.15 * Math.sin(t * 1.3), c: CRIMSONC });
  folk(30, 41, 'mage', t, 0, 1);   // the appraiser on the deck, reading through the eye
  for (let k2 = 0; k2 < 12; k2++) { const x = 193 + k2 * 2, h = 1 + Math.round(3 * (0.5 + 0.5 * Math.sin(t * 8 + k2 * 1.9))); for (let j = 0; j < h; j++) put(x, 181 - j, 0.95 - j * 0.15, M_DANGER, 1); }
  lights.push({ x: 203, y: 182, r: 44, i: 0.3 + 0.15 * Math.sin(t * 7), c: CRIMSONC });
  folk(244, 184, 'smith', t, 0, -1);
  for (let k2 = 0; k2 < 5; k2++) { const q = (t * 0.45 + k2 / 5) % 1; put(Math.round(218 + Math.sin(q * 8 + k2) * 3), Math.round(121 - q * 24), 1 - q * 0.7, M_DANGER, 1); }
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
  for (const [bx, d] of [[279, -1], [325, 1]]) plate([[bx, 62], [bx + 4 * d, 30], [bx + 6 * d, 30], [bx + 6 * d, 62]].map(([x, y]) => [x, y]), 0.18, 0.5);   // buttress plates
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
function aojTraining() {
  DXV = 0;
  for (let y = 144; y <= 190; y++) for (let x = 79; x <= 157; x++) {
    const d = Math.min(x - 80, 156 - x, y - 146, 189 - y) + 3 * (fbm(x * 0.25, y * 0.25, 93) - 0.5); if (d < 0) continue;
    let v = 0.36 + dirtV(x, y, 0.28); if (d < 1.5) v -= 0.1;
    put(x, y, v, M_UMBER, 0);
  }
  for (let a = 0; a < 90; a++) { const an = (a / 90) * 6.283; put(Math.round(124 + Math.cos(an) * 14), Math.round(171 + Math.sin(an) * 7.5), 0.86, M_UMBER, 0); }
  DXV = 3;
  for (let k = 0; k < 8; k++) { const an = (k / 8) * 6.283, px = Math.round(124 + Math.cos(an) * 14), py = Math.round(171 + Math.sin(an) * 7.5); put(px, py - 2, 0.7, M_STONE, 0); put(px, py - 1, 0.5, M_STONE, 0); put(px, py, 0.34, M_STONE, 0); }
  // the fence: feathers driven in edge-on, pointed, leaning a little either way
  DXV = 9;
  for (let x = 80; x <= 155; x += 3) {
    if (x >= 109 && x <= 125) continue;
    const top = 137 + Math.floor(hash(x, 0, 521) * 3), lean = hash(x, 1, 521) > 0.5 ? 1 : 0;
    for (let y = top; y <= 148; y++) { const xx = x + (y < top + 3 ? lean : 0); put(xx, y, y === top ? 0.7 : 0.46 - (y - top) * 0.01, M_STONE, 0); put(xx + 1, y, y === top ? 0.3 : 0.22, M_STONE, 0); }
  }
  for (let y = 149; y <= 187; y += 3) { put(80, y, 0.5, M_STONE, 0); put(80, y + 1, 0.4, M_STONE, 0); put(155, y, 0.3, M_STONE, 0); put(155, y + 1, 0.22, M_STONE, 0); }
  for (let x = 80; x <= 155; x += 3) { if (x >= 109 && x <= 125) continue; put(x, 186, 0.56, M_STONE, 0); put(x, 187, 0.4, M_STONE, 0); put(x + 1, 187, 0.24, M_STONE, 0); }
  // the gate: two ribs leaning together, a crossed-blades banner
  DXV = 14;
  for (const [sx, dir] of [[110, 1], [125, -1]]) for (let k = 0; k <= 30; k++) { const q = k / 30, x = Math.round(sx + dir * 7.5 * Math.sin(q * Math.PI / 2) ** 1.6), y = Math.round(148 - 18 * q); for (let i = 0; i < 2; i++) put(x + i * dir, y, (dir > 0 ? (i ? 0.36 : 0.62) : (i ? 0.62 : 0.3)) - (k % 6 === 0 ? 0.12 : 0), M_STONE, 0); }
  for (let x = 112; x <= 124; x++) put(x, 138, x === 112 || x === 124 ? 0.7 : 0.5, M_STONE, 0);   // the crossbar the banner hangs from (the trade sign is its emblem)
  for (let y = 139; y <= 150; y++) for (let x = 114; x <= 122; x++) { if (y >= 149 && Math.abs(x - 118) < 1 + (y - 149) * 2) continue; put(x, y, 0.66 - (x - 114) * 0.03 - (y === 150 ? 0.1 : 0), M_UMBER, 0); }
  // dummies: a post, a breastplate, a helm with a visor slit
  DXV = 8;
  for (const [dx, dy] of [[90, 160], [100, 166], [92, 176]]) {
    for (let j = 0; j < 9; j++) put(dx, dy + j, 0.34, M_UMBER, 0);
    for (let i = -3; i <= 4; i++) put(dx + i, dy + 1, 0.4 - i * 0.02, M_UMBER, 0);
    for (let y = dy - 2; y <= dy + 4; y++) for (let x = dx - 2; x <= dx + 2; x++) { const e = Math.hypot((x + 0.5 - dx - 0.5) / 2.6, (y + 0.5 - dy - 1) / 3.6); if (e < 1) put(x, y, 0.62 - 0.14 * (x - dx) - (y === dy + 1 ? 0.12 : 0), M_STONE, 0); }
    for (let y = dy - 6; y <= dy - 3; y++) for (let x = dx - 1; x <= dx + 1; x++) put(x, y, 0.62 - (x - dx) * 0.16 - (y === dy - 5 && x !== dx - 1 ? 0.5 : 0), M_STONE, 0);
  }
  // targets: round plates on stands, a dented boss
  for (const [tx, ty] of [[146, 156], [146, 170]]) {
    put(tx - 2, ty + 4, 0.4, M_UMBER, 0); put(tx - 3, ty + 5, 0.4, M_UMBER, 0); put(tx + 2, ty + 4, 0.3, M_UMBER, 0); put(tx + 3, ty + 5, 0.3, M_UMBER, 0);
    for (let y = ty - 3; y <= ty + 3; y++) for (let x = tx - 3; x <= tx + 3; x++) { const d = Math.hypot(x - tx, y - ty); if (d <= 3.3) put(x, y, (d < 1.2 ? 0.8 : Math.floor(d) % 2 ? 0.46 : 0.32) - 0.08 * (x - tx) / 3, M_STONE, 0); }
    line(tx + 1, ty - 1, tx + 3, ty - 3, 0.6, M_UMBER, 0);
  }
  // a rack of blades (feathers cut to swords), scrap heaps for hay bales
  DXV = 6;
  for (let x = 131; x <= 143; x++) { put(x, 150, 0.56, M_UMBER, 0); put(x, 156, 0.44, M_UMBER, 0); }
  for (let k = 0; k < 6; k++) { const x = 132 + k * 2; for (let y = 147; y <= 157; y++) put(x, y, y < 149 ? 0.9 : 0.62 - (k & 1) * 0.12, M_STONE, 0); put(x, 158, 0.4, M_UMBER, 0); }
  for (const x of [130, 144]) for (let y = 149; y <= 159; y++) put(x, y, 0.36, M_UMBER, 0);
  DXV = 4;
  for (const [hx, hy] of [[136, 178], [132, 182]]) for (let y = hy - 3; y <= hy + 2; y++) for (let x = hx - 4; x <= hx + 4; x++) { const e = Math.hypot((x + 0.5 - hx) / 4.5, (y + 0.5 - hy) / 3.5); if (e < 1) put(x, y, 0.2 + 0.3 * hash(x >> 1, y >> 1, 522) - 0.08 * (x - hx) / 4, M_STONE, 0); }
  brazier(86, 182); brazier(150, 182);
  DXV = 0;
  for (const [bx, by] of [[86, 182], [150, 182]]) tl(bx, by - 2, 30, 0.6, FIREC);
}
// Inn: two storeys of patched timber under a fallen pauldron for a roof (the shoulder plate's curve, its riveted rim),
// a stovepipe through it, warm bottle-glass windows, a door spilling light, barrels and a bench
function aojInn() {
  DXV = 12;
  facade(279, 166, 50, 22, { mat: M_UMBER, v: 0.6, tex: plaster(92), sd: 92, eave: 3, quoins: false });
  timber(279, 169, 50, 16, { step: 9, rails: [0, 15], v: 0.18 });
  facade(277, 150, 54, 16, { mat: M_UMBER, v: 0.42, tex: vplanks(93, 3), sd: 93, eave: 2, plinth: 0, quoins: false, moss: false });
  for (let x = 277; x <= 330; x++) put(x, 165, x % 3 === 0 ? 0.56 : 0.16, M_UMBER, 0);
  // the pauldron: a curved plate laid over the house, rim riveted, its lowest edge overhanging the upper floor
  const inP = (x, y) => y <= 152 && y >= 124 && Math.hypot((x + 0.5 - 304) / 31, (y + 0.5 - 156) / 30) < 1;
  loreIronShell(272, 124, 336, 152, inP, (x, y) => clamp(0.62 - 0.55 * (x + 0.5 - 304) / 31 - 0.3 * (y + 0.5 - 140) / 16), { sd: 531, ph: 5, curve: (x) => -Math.round(((x + 0.5 - 304) / 31) ** 2 * 8) });
  for (let x = 272; x <= 336; x++) for (let y = 124; y <= 153; y++) { if (!inP(x, y)) continue; if (!inP(x, y + 1) || y === 152) { put(x, y, 0.5 - 0.3 * ((x - 272) / 64), M_STONE, 0); put(x, y + 1, 0.12, M_STONE, 0); if (x % 4 === 0) put(x, y - 1, 0.72, M_STONE, 0); } }
  rustPatch(312, 134, 12, 10, 532);
  CHIMS.push([318, 120]);
  for (let y = 120; y <= 134; y++) { put(317, y, 0.5, M_STONE, 0); put(318, y, 0.3, M_STONE, 0); } put(316, 120, 0.6, M_STONE, 0); put(319, 120, 0.3, M_STONE, 0);
  // bottle-glass windows, the door
  const bottle = (wx, wy) => { for (let j = -1; j <= 5; j++) for (let i = -1; i <= 6; i++) { const fr = j < 0 || j > 4 || i < 0 || i > 5; if (fr) put(wx + i, wy + j, j < 0 || i < 0 ? 0.32 : 0.14, M_UMBER, 0); else { const r = Math.hypot((i % 3) - 1, (j % 3) - 1); put(wx + i, wy + j, r < 0.6 ? 0.98 : 0.7 + 0.1 * hash(i, j, wx), M_LOOT, 1); } } };
  for (const wx of [282, 300, 318]) bottle(wx, 155);
  bottle(282, 172); bottle(317, 172);
  loreDoorway(299, 175, 7, 12, { pointed: false, frame: M_UMBER });
  DXV = 4;
  barrel(278, 181); barrel(283, 182); barrelSide(280, 177); bench(309, 186, 13);
  DXV = 0;
  tl(304, 168, 34, 0.75, WARMC); tl(302, 182, 14, 0.4, WARMC);
}

// ---------------------------------------------------------------- the homes: shacks for people who scrape by
// patched planks and scrap, a sagging roof patched with a plate or a feather, a stovepipe, one small window, a door of
// boards or a curtain; a rain barrel, junk. o: { thatch, lit, curtain, pipe, lean }
function shack(x0, y0, w, wh, sd, o = {}) {
  const dv = DXV; DXV = 8;
  const rh = Math.max(7, Math.round(w * 0.34)), wy = y0 + rh, vp = vplanks(sd, 2);
  for (let y = wy; y < wy + wh; y++) for (let x = x0 + 1; x < x0 + w - 1; x++) {
    const patch = fbm(x * 0.22, y * 0.22, sd + 1), col = Math.floor((x - x0) / 2);
    let v = 0.34 + vp(x, y) * 0.8 - 0.14 * ((x - x0) / w) + 0.1 * (hash(col, sd, 3) - 0.5), m = M_UMBER;
    if (hash(col, 7, sd) > 0.86 && (y - wy) % 7 < 2) v -= 0.14;   // a missing board's gap
    if (patch > 0.68) { m = M_STONE; v = 0.2 + 0.12 * (1 - (x - x0) / w) + ((x * 3 + y) % 7 === 0 ? 0.4 : 0); }   // a scrap plate nailed over a hole
    if (y === wy) v *= 0.45;
    if (y >= wy + wh - 2) v *= 0.7;
    put(x, y, v, m, 0);
  }
  // the roof: sagging in the middle, patched
  const tex = o.thatch ? thatch(sd + 2) : shingles(sd + 2, { ch: 2, tw: 2, shadow: 0.2 });
  hipRoof(x0 - 1, y0, w + 2, rh + 1, { mat: o.thatch ? M_UMBER : M_DUSK, v: o.thatch ? 0.42 : 0.36, tex, moss: 0.4, round: o.thatch ? [2, 3] : undefined, lip: o.thatch ? 1 : undefined, back: 0.3 });
  const mid = x0 + Math.round(w / 2); for (let x = mid - 3; x <= mid + 3; x++) put(x, y0 + Math.round(rh * 0.6), 0.1, M_DUSK, 0);   // the sag
  const px = x0 + Math.round(w * (0.2 + 0.5 * hash(sd, 1, 4))), py = y0 + Math.round(rh * 0.55);
  if (hash(sd, 2, 4) > 0.5) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) put(px + i, py + j, j === 0 ? 0.5 : 0.3 - i * 0.02, M_STONE, 0); put(px + 1, py + 1, 0.7, M_STONE, 0); put(px + 4, py + 1, 0.7, M_STONE, 0); }
  else loreFeather(px - 2, py - 1, 0.3, 9, 1.6, { v: 0.3 });
  // a stovepipe, leaning
  if (o.pipe !== false) { const sx = x0 + w - 5; for (let j = 0; j < 7; j++) { put(sx + (j > 4 ? 1 : 0), y0 + 2 - j, 0.46, M_STONE, 0); put(sx + 1 + (j > 4 ? 1 : 0), y0 + 2 - j, 0.24, M_STONE, 0); } CHIMS.push([sx + 2, y0 - 5]); }
  // one small window, a door or a curtain
  const wx = x0 + 3, wwy = wy + Math.max(2, Math.round(wh / 2) - 3);
  for (let j = -1; j <= 3; j++) for (let i = -1; i <= 3; i++) { const fr = i < 0 || i > 2 || j < 0 || j > 2; put(wx + i, wwy + j, fr ? (i < 0 || j < 0 ? 0.36 : 0.16) : (o.lit ? 0.62 + 0.2 * (j === 2 ? 1 : 0) : 0.06), fr ? M_UMBER : o.lit ? M_LOOT : M_DUSK, !fr && o.lit ? 1 : 0); }
  if (o.lit) tl(wx + 1, wwy + 1, 12, 0.35, WARMC);
  const dx = x0 + w - 9;
  for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) put(dx + i, wy + wh - 7 + j, o.curtain ? (i === 1 || i === 2 ? 0.34 : 0.44) - j * 0.01 : 0.3 + vp(dx + i, j) * 0.5, o.curtain ? M_MAGIC : M_UMBER, 0);
  if (o.curtain) for (let i = 0; i < 4; i++) put(dx + i, wy + wh - 8, 0.4, M_UMBER, 0);
  DXV = 3;
  if (hash(sd, 5, 4) > 0.4) barrel(x0 - 3, wy + wh - 6, { water: true });
  DXV = dv;
}
// laundry on a line between two poles
function laundry(x0, x1, y) {
  for (const px of [x0, x1]) for (let j = 0; j < 9; j++) put(px, y + j, 0.42, M_UMBER, 0);
  for (let x = x0; x <= x1; x++) put(x, y + Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 1.5), 0.5, M_UMBER, 0);
  for (let k = 0; k < 3; k++) { const cx2 = x0 + 3 + k * Math.floor((x1 - x0 - 4) / 3), m = [M_MAGIC, M_UMBER, M_MOSS][k]; for (let j = 1; j <= 4; j++) for (let i = 0; i < 3; i++) put(cx2 + i, y + 1 + j, 0.5 - i * 0.08 - j * 0.03, m, 0); }
}
// a patch of beans and cabbages in rows, a stick fence
function vegPatch(x0, y0, w, h) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(x, y, (y - y0) % 3 === 2 ? 0.16 : dirtV(x, y, 0.22), M_UMBER, 0);
  for (let y = y0; y < y0 + h; y += 3) for (let x = x0 + 1; x < x0 + w - 1; x += 2) if (hash(x, y, 541) > 0.3) put(x, y, 0.32 + 0.14 * hash(x, y, 542), M_MOSS, 0);
  for (let x = x0 - 1; x <= x0 + w; x += 2) { put(x, y0 + h, 0.4, M_UMBER, 0); put(x, y0 + h - 1, 0.5, M_UMBER, 0); }
}
// scrap and junk piled against a wall
function junk(cx, by, rx) {
  for (let y = by - 4; y <= by; y++) for (let x = cx - rx; x <= cx + rx; x++) { const e = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - by) / 4.5); if (e < 1) put(x, y, 0.16 + 0.28 * hash(x >> 1, y, 543) - 0.06 * (x - cx) / rx, hash(x, y >> 1, 544) > 0.7 ? M_UMBER : M_STONE, 0); }
}
function aojHomes() {
  shack(8, 92, 30, 15, 551, { lit: true, curtain: true });
  laundry(42, 60, 108); vegPatch(42, 116, 20, 9);
  shack(290, 94, 28, 14, 552, { thatch: true, lit: true });
  junk(325, 122, 6); cart(278, 116);
  shack(14, 156, 30, 15, 553, { lit: false });
  vegPatch(48, 168, 14, 10); junk(8, 186, 5);
  for (const [x, sd, o] of [[4, 554, { thatch: true }], [96, 555, { lit: true }], [196, 556, { curtain: true, lit: true }], [300, 557, { thatch: true }]]) shack(x, 202, 26, 13, sd, o);
  // a wayside shrine where the chapel stood: an iron saint in a niche of plates, candles; a few graves, a dead tree
  DXV = 10;
  plate([[92, 120], [92, 104], [97, 99], [102, 104], [102, 120]], 0.18, 0.5);
  for (let y = 105; y <= 116; y++) for (let x = 95; x <= 99; x++) put(x, y, 0.06, M_DUSK, 0);
  for (let j = 0; j < 7; j++) put(97, 108 + j, 0.62 - j * 0.04, M_STONE, 0); put(96, 110, 0.44, M_STONE, 0); put(98, 110, 0.3, M_STONE, 0);
  brokenHalo(97.5, 107, 2, 0.9, M_UMBER, 0, { spark: false });
  DXV = 3; loreCandles(93, 123, 5, 2);
  for (const [gx, gy, k] of [[84, 84, 1], [104, 86, 0], [86, 126, 0]]) grave(gx, gy, k);
  DXV = 10;
  for (let y = 88; y <= 118; y++) put(111, y, 0.3, M_UMBER, 0); line(111, 95, 106, 88, 0.26, M_UMBER, 0); line(111, 100, 115, 93, 0.22, M_UMBER, 0); line(111, 106, 107, 102, 0.24, M_UMBER, 0);
  loreCrow(106, 87);
  DXV = 0;
  tl(97, 118, 16, 0.45, WARMC);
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
  aojServicesLife(F, t, lights);
  // the saint: candles flicker, pilgrims kneeling at the plinth; the wayside shrine's candles
  const { x: cx, y: by } = SAINT;
  loreFlicker([...loreFlames(cx - 15, by - 3, 6), ...loreFlames(cx + 4, by - 3, 6), ...loreFlames(cx - 10, by - 6, 3), ...loreFlames(cx + 5, by - 6, 3)].filter((_, k) => k % 2 === 0), t, lights, 8, 0.2);
  folk(cx - 22, by + 1, 'cleric', t, 0, 1); folk(cx + 21, by + 2, 'folkB', t, 0, -1); folk(cx - 9, by + 4, 'folkA', t, 0, 1); folk(cx + 8, by + 4, 'folkC', t, 0, -1);
  loreFlicker(loreFlames(93, 123, 5), t, lights, 7, 0.2);   // the wayside shrine
}
