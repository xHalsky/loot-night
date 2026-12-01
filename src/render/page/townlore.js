// ===========================================================================
// Ravenhold's buildings in the Age of Judgment's lore: three mockups to choose from (#224; aoj-world.md §1, §2, §5).
// The v2 pass gave the town its rain, the ribs, the halo fountain and the cathedral; the services were still the
// 16-bit town's generic fantasy. Each style redraws the four services (Appraiser, Auction House, Merchant, Salvage
// Forge) in their own footprints, with their own life. PK.townStyle('a' | 'b' | 'c') shows one; null, the built town.
//   A · the Church's town: the Church that worships the iron angels runs Ravenhold's trades. Stone, lancets, candles,
//       gilded broken halos (umber), the angels' crimson only in relics.
//   B · built from the angel: Ravenhold scavenged from the wreck it stands in. Riveted iron plates, feather blades,
//       chains, rust, the angels' crimson lenses as its lamps.
//   C · the penitent town: a grim folk-horror town under the Inquisition. Tarred timber, sagging roofs, crows,
//       effigies, tallow light, oaths nailed to doors.
// Rules (aoj-world §2): Moonwell 32 only; iron is the stone family; crimson is the angels' (a relic, a lens); gilding
// is umber's highs; gold stays loot (warm window light stays the town's).
// ===========================================================================
let LORE_STYLE = null;
const loreStyle = () => (LORE_STYLE && LORE_STYLES[LORE_STYLE]) || null;

// ---------------------------------------------------------------- shared bits
function loreCandle(x, y, h = 2) { for (let j = 0; j < h; j++) put(x, y - j, 0.86 - j * 0.05, M_UMBER, 0); put(x, y - h, 0.95, M_LOOT, 1); }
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

// ================================================================ A · the Church's town
// The Appraiser is the Chapel of the Eye: an octagonal stone chapter tower, its spire crowned with the gilded broken
// halo; in its rose window, a relic: an iron angel's eye in a gilded ring, still burning crimson. A small chapel porch
// with a saint's niche and votive candles.
function aAppraiser() {
  DXV = 16;
  const cx = 39.5, r = 10;
  const tex = masonry(29, 18, 22, 50, 141, { hmin: 3, hmax: 4, lmin: 3, lmax: 6, joint: 0.2, hi: 0.1 });
  for (let y = 20; y <= 66; y++) for (let x = 28; x <= 51; x++) {
    const u = (x + 0.5 - cx) / r; if (Math.abs(u) >= 1) continue;
    const facet = Math.floor((u + 1) * 2.5), lam = [0.62, 0.48, 0.34, 0.22, 0.14][facet];   // an octagon: flat faces, not a drum
    let v = lam + tex(x, y) * 0.8 - (y < 23 ? 0.12 : 0);
    if (Math.abs((u + 1) * 2.5 - Math.round((u + 1) * 2.5)) < 0.12) v += 0.1;   // arrises
    put(x, y, v, M_STONE, 0);
  }
  // corbel table and a pierced parapet under the spire
  for (let x = 27; x <= 52; x++) { put(x, 19, 0.66 - (x - 27) * 0.014, M_STONE, 0); put(x, 20, (x % 3 ? 0.42 : 0.1) - (x - 27) * 0.01, M_STONE, 0); put(x, 21, 0.2, M_STONE, 0); }
  for (let x = 28; x <= 51; x += 3) { put(x, 17, 0.6 - (x - 28) * 0.01, M_STONE, 0); put(x, 18, 0.46 - (x - 28) * 0.01, M_STONE, 0); }
  coneRoof(cx, 0, 16, 10, { mat: M_STONE, v: 0.3, ry: 2.5 });
  for (let y = 4; y <= 16; y += 3) { const hw = 10 * (y / 16); put(Math.round(cx - hw), y, 0.6, M_STONE, 0); }   // crockets up the lit edge
  brokenHalo(cx + 0.5, 3, 4, 0.95, M_UMBER, 0, { w: 1, gap: 0.8 });
  // the rose window: tracery round the relic, the iron eye in its gilded ring
  for (let y = 23; y <= 37; y++) for (let x = 32; x <= 47; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - 30), a = Math.atan2(y + 0.5 - 30, x + 0.5 - cx);
    if (d < 4.2) { put(x, y, d < 1.3 ? 1 : d < 2.6 ? 0.74 : 0.34, M_DANGER, 1); continue; }
    if (d < 5) { put(x, y, 0.9 - 0.25 * Math.cos(a + 2.4), M_UMBER, 0); continue; }   // the gilded ring
    if (d < 6.6) { const sp = Math.abs(((a + 3.2) * 6 / 6.283) % 1 - 0.5) < 0.16; put(x, y, sp ? 0.14 : 0.5 + 0.2 * hash(Math.floor((a + 3.2) * 1.9), 1, 9), sp ? M_STONE : M_MAGIC, sp ? 0 : 1); continue; }
    if (d < 7.6) put(x, y, (x < cx ? 0.62 : 0.3) - ((Math.floor((a + 3.2) * 4) & 1) ? 0.08 : 0), M_STONE, 0);
  }
  // two lancets of crimson glass lower down, a buttress at each side
  cathLancet(33, 42, 54, 1, 0.7); cathLancet(45, 42, 54, 1, 0.55);
  for (const bx of [27, 50]) for (let y = 36; y <= 66; y++) { const w = y > 55 ? 3 : 2; for (let i = 0; i < w; i++) put(bx + i - (bx > 40 ? w - 2 : 0), y, (i === 0 ? 0.58 : 0.24) - ((y - 36) % 6 === 0 ? 0.1 : 0), M_STONE, 0); }
  loreDoorway(36, 57, 7, 10);
  // the chapel porch: a low stone nave with a slate roof, a saint's niche over its door, votive candles on a stand
  DXV = 9;
  facade(5, 46, 23, 21, { mat: M_STONE, v: 0.42, sd: 142, m: { hmin: 3, hmax: 4, lmin: 4, lmax: 7 }, quoins: true });
  hipRoof(3, 36, 27, 11, { mat: M_STONE, v: 0.26, tex: scales(143), moss: 0.15 });
  for (let y = 49; y <= 56; y++) for (let x = 13; x <= 19; x++) { const ins = cathArch(x, y, 16.5, 3, 52, 56); if (ins) put(x, y, 0.08, M_DUSK, 0); else if (cathArch(x, y, 16.5, 4, 52, 57)) put(x, y, x < 16 ? 0.62 : 0.32, M_STONE, 0); }
  for (let j = 0; j < 4; j++) put(16, 52 + j, 0.56 - j * 0.04, M_STONE, 0); put(15, 53, 0.4, M_STONE, 0); put(17, 53, 0.3, M_STONE, 0);   // the iron saint
  brokenHalo(17, 51, 2, 0.9, M_UMBER, 0, { spark: false });
  door16(14, 58, 5, 8, { frame: M_STONE, fv: 0.5 });
  win16(7, 53, 3, 5, { arch: true, fv: 0.5 }); win16(23, 53, 3, 5, { arch: true, fv: 0.5 });
  // candle stand by the door, and a row on the steps
  DXV = 3;
  for (let x = 6; x <= 12; x++) put(x, 64, 0.5, M_STONE, 0); for (const x of [6, 12]) for (let y = 65; y <= 67; y++) put(x, y, 0.36, M_STONE, 0);
  loreCandles(7, 63, 3); loreCandles(21, 66, 3);
  DXV = 0;
  tl(cx, 30, 34, 0.6, CRIMSONC); tl(cx, 48, 22, 0.35, CRIMSONC); tl(10, 60, 14, 0.5, WARMC); tl(24, 63, 12, 0.45, WARMC); tl(cx, 62, 18, 0.4, WARMC);
}
// The Auction House is the Tithe Hall: a stone hall under a steep slate gable with a bell-cote; the gilded broken halo
// in a roundel; the auctioneer's stone pulpit over the doors; bids and pardons nailed to boards, sealed in crimson wax.
function aAuction() {
  DXV = 12;
  facade(208, 22, 52, 40, { mat: M_STONE, v: 0.44, sd: 161, m: { hmin: 3, hmax: 4, lmin: 5, lmax: 9 }, eave: 0, quoins: true });
  frontGable(206, 6, 56, 16, 16, { mat: M_STONE, v: 0.24, finial: false, shade: true, tw: 3 });
  // the bell-cote on the ridge: two piers, a pointed opening, the bell
  for (let y = 0; y <= 9; y++) for (let x = 229; x <= 239; x++) {
    const ins = cathArch(x, y, 234.5, 3, 4, 9), out = cathArch(x, y, 234.5, 5.5, 4, 10);
    if (ins) put(x, y, 0.06, M_DUSK, 0); else if (out) put(x, y, x < 234 ? 0.6 : 0.32, M_STONE, 0);
  }
  ellipse(234.5, 6.5, 2, 2.2, (x) => (x < 234 ? 0.92 : 0.62), M_UMBER, 0); put(234, 9, 0.5, M_UMBER, 0);
  // the roundel with the halo
  ellipse(234.5, 24.5, 6.5, 6.5, 0.12, M_STONE, 0);
  for (let a = 0; a < 60; a++) { const an = a / 60 * 6.283; put(Math.round(234.5 + Math.cos(an) * 7), Math.round(24.5 + Math.sin(an) * 7), Math.cos(an + 2.4) > 0 ? 0.66 : 0.3, M_STONE, 0); }
  brokenHalo(235, 25, 4.5, 0.95, M_UMBER, 0, { w: 2, gap: 0.8, bigSpark: true });
  // tall lancets of warm glass
  const warm = [M_LOOT, M_LOOT, M_UMBER];
  lancet(212, 36, 5, 18, 0, warm); lancet(251, 36, 5, 18, 1, warm);
  // the pulpit: a stone drum on a corbel over the doors, the auctioneer stands in it (townLife)
  for (let y = 39; y <= 44; y++) for (let x = 227; x <= 241; x++) { const k = y - 39; if (y === 44 && (x < 230 || x > 238)) continue; put(x, y, (k === 0 ? 0.74 : 0.5 - k * 0.05) - 0.12 * ((x - 227) / 14) - (x % 3 === 0 && k > 0 ? 0.08 : 0), M_STONE, 0); }
  for (let j = 0; j < 4; j++) for (let x = 231 + j; x <= 237 - j; x++) put(x, 45 + j, 0.36 - j * 0.04, M_STONE, 0);
  banner(229, 40, 5, M_DANGER, null); banner(237, 40, 5, M_DANGER, null);
  loreDoorway(229, 49, 11, 13);
  // boards of bids and pardons, crimson seals
  for (const bx of [216, 244]) {
    for (let y = 47; y <= 56; y++) for (let x = bx; x <= bx + 8; x++) put(x, y, (y === 47 || x === bx ? 0.5 : 0.32) + vplanks(bx)(x, y) * 0.4, M_UMBER, 0);
    for (let k = 0; k < 5; k++) { const px = bx + 1 + (k % 3) * 2 + (k > 2 ? 1 : 0), py = 48 + (k > 2 ? 4 : 0); rect(px, py, 2, 3, 0.86 - (k & 1) * 0.08, M_UMBER, 0); put(px + (k & 1), py + 2, 0.7, M_DANGER, 0); }
  }
  for (const [bx, mat] of [[207, M_DANGER], [258, M_DANGER]]) banner(bx, 24, 14, mat, null);
  for (const bx of [207, 258]) brokenHalo(bx + 1.5, 29, 1.5, 0.85, M_UMBER, 0, { spark: false });
  DXV = 1;
  loreSteps(214, 254, 62, 3, 0.62);
  DXV = 3; loreCandles(225, 61, 2, 2); loreCandles(241, 61, 2, 2);
  DXV = 0;
  tl(234, 54, 30, 0.55, WARMC); tl(214, 45, 18, 0.4, WARMC); tl(253, 45, 18, 0.4, WARMC); tl(234, 25, 14, 0.3, CRIMSONC);
}
// The Merchant is the Almonry: a cloister walk of three pointed arches with the stalls under them (candles, votive
// halos hanging, relic jars, bread), the almoners' dormitory above under slates; a candle stand and a pilgrims' cart
function aMerchant() {
  DXV = 11;
  facade(214, 92, 50, 35, { mat: M_STONE, v: 0.44, sd: 181, m: { hmin: 3, hmax: 4, lmin: 4, lmax: 8 } });
  hipRoof(212, 80, 54, 13, { mat: M_STONE, v: 0.26, tex: scales(182), moss: 0.12 });
  CHIMS.push(chimney16(255, 76, 4, 7));
  for (const wx of [219, 229, 239, 249]) win16(wx, 95, 3, 5, { arch: true, fv: 0.5 });
  // the arcade
  const fills = (k) => (x, y) => {
    let v = 0.08 + 0.05 * ((y - 106) / 18), m = M_DUSK, e = 0;
    if (y >= 117 && y <= 118) { v = y === 117 ? 0.62 : 0.4; m = M_UMBER; }   // the counter
    if (y > 118) v = 0.3 + vplanks(183 + k)(x, y) * 0.6, m = M_UMBER;
    put(x, y, v, m, e);
  };
  [217, 232, 247].forEach((ax, k) => loreArch(ax, 104, 13, 22, fills(k)));
  for (const cx of [216, 230, 245, 260]) for (let y = 110; y <= 126; y++) { put(cx, y, 0.6, M_STONE, 0); put(cx + 1, y, 0.36, M_STONE, 0); }
  // under the arches: votive halos hanging, candles, relic jars, loaves
  for (const [hx, hy] of [[220, 110], [226, 112], [235, 110], [241, 112], [250, 110], [256, 112]]) { put(hx, hy - 3, 0.3, M_STONE, 0); put(hx, hy - 2, 0.3, M_STONE, 0); brokenHalo(hx + 0.5, hy + 0.5, 1.6, 0.9, M_UMBER, 0, { spark: false }); }
  loreCandles(219, 116, 4, 2); loreCandles(250, 116, 3, 2);
  for (let k = 0; k < 4; k++) { const jx = 234 + k * 2; put(jx, 115, 0.5, M_STONE, 0); put(jx, 116, 0.62, k & 1 ? M_MAGIC : M_DANGER, 1); }
  for (let k = 0; k < 3; k++) ellipse(240.5 + k * 3, 115.5, 1.2, 0.9, (x) => (x < 240 + k * 3 ? 0.78 : 0.58), M_UMBER, 0);
  // the candle stand on the plaza: an iron tiered rack of tapers
  DXV = 6;
  for (let j = 0; j < 3; j++) { const w = 12 - j * 4, y = 108 - j * 4; for (let x = 205 - w / 2; x <= 205 + w / 2; x++) put(Math.round(x), y, 0.5, M_STONE, 0); for (let k = 0; k <= w / 2; k++) loreCandle(Math.round(205 - w / 2 + k * 2), y - 1, 2); }
  for (let y = 99; y <= 112; y++) put(205, y, 0.42, M_STONE, 0); for (let x = 201; x <= 209; x++) put(x, 112, 0.38, M_STONE, 0);
  // a pilgrims' cart with sacks and a banner pole
  cart(198, 117); sack(201, 115, { mat: M_UMBER }); for (let y = 104; y <= 117; y++) put(211, y, 0.44, M_UMBER, 0); banner(212, 104, 7, M_DANGER, null);
  DXV = 0;
  tl(226, 114, 18, 0.5, WARMC); tl(241, 114, 18, 0.5, WARMC); tl(255, 114, 16, 0.45, WARMC); tl(205, 100, 18, 0.55, WARMC);
}
// The Salvage Forge is the Church's Foundry: a stone foundry hall open on an arch; inside, the crucible of molten
// angel iron, crimson; in the yard a timber gantry with a half-cast bell, bell moulds, ingots. Its tall chimney.
function aForge() {
  DXV = 12;
  facade(179, 154, 46, 34, { mat: M_STONE, v: 0.42, sd: 201, m: { hmin: 3, hmax: 5, lmin: 3, lmax: 7, joint: 0.24, hi: 0.13 } });
  hipRoof(177, 139, 50, 15, { mat: M_STONE, v: 0.36, soot: 0.14, tex: scales(202) });
  // the great arch, the crucible inside
  loreArch(186, 160, 26, 28, (x, y) => {
    const d = Math.hypot((x + 0.5 - 199) / 7, (y + 0.5 - 181) / 3.6);
    if (d < 1) put(x, y, d < 0.55 ? 1 : 0.78, M_DANGER, 1);
    else if (Math.hypot((x + 0.5 - 199) / 8.5, (y + 0.5 - 182) / 5) < 1) put(x, y, 0.4 - 0.2 * ((x - 191) / 16), M_STONE, 0);   // the crucible's lip
    else put(x, y, 0.06 + 0.06 * ((y - 160) / 28), M_DUSK, 0);
  });
  for (let x = 189; x <= 209; x++) put(x, 187, 0.3, M_STONE, 0);
  brokenHalo(199.5, 157, 2.5, 0.9, M_UMBER, 0, { spark: false });   // the keystone's halo
  // tall stone chimney (the smoke and sparks rise from 217, 122)
  DXV = 16;
  const ct = masonry(213, 120, 10, 36, 203, { hmin: 2, hmax: 3, lmin: 2, lmax: 4, joint: 0.2 });
  for (let y = 122; y <= 155; y++) for (let x = 214; x <= 221; x++) put(x, y, 0.46 + ct(x, y) - 0.2 * ((x - 214) / 7) - (y < 126 ? 0.12 : 0), M_STONE, 0);
  for (let x = 213; x <= 222; x++) { put(x, 121, 0.52 - (x - 213) * 0.02, M_STONE, 0); put(x, 120, x === 213 ? 0.4 : 0.06, M_STONE, 0); }
  // the yard: a timber gantry with the half-cast bell, two bell moulds, ingots of angel iron
  DXV = 14;
  for (const gx of [229, 257]) for (let y = 146; y <= 187; y++) { put(gx, y, 0.5, M_UMBER, 0); put(gx + 1, y, 0.28, M_UMBER, 0); }
  for (let x = 227; x <= 260; x++) { put(x, 146, 0.6 - (x - 227) * 0.006, M_UMBER, 0); put(x, 147, 0.34, M_UMBER, 0); }
  line(230, 152, 236, 147, 0.42, M_UMBER, 0); line(256, 152, 250, 147, 0.32, M_UMBER, 0);
  loreChain(243, 148, 243, 155);
  for (let y = 156; y <= 171; y++) { const q = (y - 156) / 15, hw = 2.5 + 5 * q * q + (y > 168 ? 1 : 0); for (let x = Math.round(243.5 - hw); x <= Math.round(243.5 + hw); x++) { const u = (x + 0.5 - 243.5) / hw; put(x, y, (0.86 - 0.42 * (u + 1) / 2) - (y === 171 ? 0.2 : 0) + (y === 165 ? 0.08 : 0), M_UMBER, 0); } }
  brokenHalo(243.5, 163, 2, 0.98, M_UMBER, 0, { spark: false });
  DXV = 6;
  for (const [mx, my] of [[236, 182], [252, 181]]) for (let y = my - 6; y <= my; y++) for (let x = mx - 5; x <= mx + 5; x++) { const e = Math.hypot((x + 0.5 - mx) / 5, (y + 0.5 - my) / 6.5); if (e < 1) put(x, y, 0.5 - 0.22 * ((x - mx) / 5) - 0.08 * hash(x >> 1, y >> 1, 9), M_UMBER, 0); }
  DXV = 3;
  for (let k = 0; k < 5; k++) { const ix = 230 + (k % 3) * 4 + (k > 2 ? 2 : 0), iy = 186 - (k > 2 ? 2 : 0); for (let i = 0; i < 4; i++) { put(ix + i, iy, 0.62 - i * 0.08, M_STONE, 0); put(ix + i, iy + 1, 0.3, M_STONE, 0); } put(ix + 1, iy, 0.7, M_DANGER, 1); }
  DXV = 0;
  tl(199, 180, 46, 0.9, CRIMSONC); tl(243, 162, 16, 0.25, WARMC);
}
function aLife(F, t, lights) {
  // the relic in the rose window breathes; candles flicker; the auctioneer in the pulpit lifts his gavel
  lights.push({ x: 39, y: 30, r: 26, i: 0.3 + 0.12 * Math.sin(t * 1.7), c: CRIMSONC });
  put(39, 30, 0.85 + 0.15 * Math.sin(t * 1.7), M_DANGER, 1);
  loreFlicker([[7, 61], [9, 60], [11, 61], [21, 63], [23, 62], [25, 63]], t, lights, 8, 0.25);
  folk(234, 41, 'cleric', t, 0, 1, { raise: Math.floor(t * 0.9) % 3 === 0 ? M_UMBER : null });
  // the foundry: the crucible boiling crimson, sparks, the founder at the moulds, the chimney's sparks
  for (let k = 0; k < 10; k++) { const x = 193 + k * 1.3, h = 1 + Math.round(2 * (0.5 + 0.5 * Math.sin(t * 7 + k * 2.1))); for (let j = 0; j < h; j++) put(Math.round(x), 179 - j, 0.95 - j * 0.15, M_DANGER, 1); }
  lights.push({ x: 199, y: 180, r: 40, i: 0.3 + 0.12 * Math.sin(t * 6), c: CRIMSONC });
  folk(232, 182, 'smith', t, 0, -1);
  for (let k = 0; k < 5; k++) { const q = (t * 0.5 + k / 5) % 1; put(Math.round(218 + Math.sin(q * 9 + k) * 3), Math.round(122 - q * 22), 1 - q * 0.7, M_DANGER, 1); }
}

// ================================================================ B · built from the angel
// The Appraiser is the Eye: one of the fallen angel's eyes, the size of a house, set upright in its iron orbit on a
// timber scaffold; its lens still glows crimson, and the appraiser reads items through it from a deck. An iron-plate
// shack at its foot under a roof of iron feathers.
function bAppraiserB() {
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
function bAuctionB() {
  DXV = 12;
  loreIronWall(210, 28, 48, 32, { v: 0.28, sd: 311, pw: 10, ph: 7 });
  loreDoorway(228, 41, 12, 19, { pointed: false });
  for (let x = 227; x <= 241; x++) { put(x, 38, 0.66, M_STONE, 0); put(x, 39, 0.3, M_STONE, 0); }
  win16(215, 38, 5, 6, { frame: M_STONE, fv: 0.46 }); win16(249, 38, 5, 6, { frame: M_STONE, fv: 0.46 });
  // the wing: feathers fanned from the joint at the upper right, down over the hall to the left
  DXV = 16;
  for (let k = 0; k < 9; k++) loreFeather(260 - k * 0.6, 8 + k * 0.6, Math.PI - 0.16 - k * 0.07, 58 - k * 3.6, 3.6, { v: 0.26 + (k & 1) * 0.06 });
  for (let k = 0; k < 6; k++) loreFeather(262, 10 + k * 2.5, Math.PI - 0.75 - k * 0.12, 24 - k * 1.8, 2.6, { v: 0.22 });
  // the joint: a riveted knuckle, its lens burning
  ellipse(261.5, 8.5, 5, 5, (x, y) => 0.2 + 0.4 * clamp((265 - x + 12 - y) / 14), M_STONE, 0);
  rivets(257, 5, 265, 5, 4); eyeLight(261, 8, 0, 3, true);
  // chains to posts at the corners
  for (const [px, py, cx2, cy2] of [[206, 60, 214, 18], [262, 60, 262, 13]]) { for (let y = py - 18; y <= py; y++) { put(px, y, 0.52, M_STONE, 0); put(px + 1, y, 0.24, M_STONE, 0); } loreChain(px, py - 18, cx2, cy2); }
  // lots: crimson shards in cages on pedestals; steps of plate
  DXV = 5;
  for (const px of [214, 250]) { block(px, 57, 6, 6, 2, { mat: M_STONE, v: 0.4 }); for (let y = 50; y <= 56; y++) { put(px, y, 0.5, M_STONE, 0); put(px + 5, y, 0.3, M_STONE, 0); if (y % 2 === 0) for (let x = px + 1; x <= px + 4; x++) put(x, y, 0.36, M_STONE, 0); } put(px + 2, 53, 0.9, M_DANGER, 1); put(px + 3, 54, 0.7, M_DANGER, 1); }
  DXV = 1; loreSteps(220, 248, 61, 3, 0.48);
  DXV = 0;
  tl(234, 52, 28, 0.5, WARMC); tl(261, 8, 22, 0.55, CRIMSONC); tl(217, 54, 10, 0.4, CRIMSONC); tl(253, 54, 10, 0.4, CRIMSONC);
}
// The Merchant is the Helm: an angel's helm, fallen on its side, cut open at the front and turned into a shop; wares
// hang on chains in the opening; its visor slit burns crimson. Two stalls roofed with single feathers on the plaza.
function bMerchantB() {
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
  for (let k = 0; k < 5; k++) put(232 + k * 5, 116, 0.86, [M_LOOT, M_DANGER, M_MAGIC, M_LOOT, M_MOSS][k], 1);
  // the crest: a fan of feathers on top
  DXV = 16;
  for (let k = 0; k < 4; k++) loreFeather(236 + k * 3, 82, -Math.PI / 2 - 0.6 + k * 0.38, 9 - k, 1.6, { v: 0.36 });
  // two stalls on the plaza, each roofed with one feather
  DXV = 7;
  for (const [sx, sy] of [[199, 90], [199, 110]]) {
    loreFeather(sx - 2, sy, 0.08, 18, 3, { v: 0.3 });
    for (let j = sy + 2; j < sy + 12; j++) { put(sx, j, 0.46, M_UMBER, 0); put(sx + 13, j, 0.3, M_UMBER, 0); }
    for (let x = sx; x <= sx + 13; x++) { put(x, sy + 9, 0.56, M_STONE, 0); put(x, sy + 10, 0.3, M_STONE, 0); }
    for (let k = 0; k < 5; k++) put(sx + 2 + k * 2, sy + 8, 0.7 - (k & 1) * 0.2, k === 2 ? M_DANGER : M_STONE, k === 2 ? 1 : 0);
  }
  DXV = 0;
  tl(241, 93, 30, 0.55, CRIMSONC); tl(241, 112, 22, 0.5, WARMC); tl(205, 98, 10, 0.3, CRIMSONC); tl(205, 118, 10, 0.3, CRIMSONC);
}
// The Salvage Forge is the Smelter: a furnace built into the angel's breastplate where it lies breached; molten angel
// iron runs crimson; a crane made of a jointed iron finger lifts slag; the chimney is a hollow iron bone.
function bForgeB() {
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
function bLife(F, t, lights) {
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

// ================================================================ C · the penitent town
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
// The Appraiser is the Witness House: a tall, crooked tower-house of tarred timber, each storey jettied out over the
// one below and leaning; a great eye painted on a board; a crow cage on a beam; bone lanterns; a low annex.
function cAppraiser() {
  DXV = 16;
  // three storeys, each a little wider and shifted, leaning right as they climb
  for (const [x0, y0, w, h, sd] of [[26, 50, 20, 17, 411], [25, 34, 23, 16, 412], [27, 18, 24, 16, 413]]) { loreTar(x0, y0, w, h, { sd, v: 0.14 }); loreJetty(x0, y0, w); }
  // a steep, sagging shingle roof with moss, a crooked chimney
  hipRoof(24, 1, 30, 18, { mat: M_DUSK, v: 0.24, tex: shingles(414, { ch: 2, tw: 2 }), moss: 0.35, ri: 13, back: 0.2 });
  CHIMS.push(chimney16(46, 0, 3, 6, { soot: true }));
  // the painted eye: a pale board, the eye in black and umber
  for (let y = 21; y <= 29; y++) for (let x = 30; x <= 47; x++) put(x, y, (y === 21 || y === 29 || x === 30 || x === 47 ? 0.4 : 0.8) + vplanks(415, 3)(x, y) * 0.3, M_UMBER, 0);
  for (let y = 22; y <= 28; y++) for (let x = 31; x <= 46; x++) { const e = ((x + 0.5 - 38.5) / 7.5) ** 2 + ((y + 0.5 - 25.5) / 3) ** 2; if (e < 1 && e > 0.78) put(x, y, 0.08, M_DUSK, 0); const ir = Math.hypot(x + 0.5 - 38.5, (y + 0.5 - 25.5) * 1.3); if (ir < 2.6) put(x, y, ir < 1.2 ? 0.04 : 0.36, ir < 1.2 ? M_DUSK : M_UMBER, 0); }
  // small windows, one lit; the door; sigils cut in the boards
  win16(29, 39, 3, 4, { frame: M_UMBER, fv: 0.3, lit: true, sill: false }); win16(41, 39, 3, 4, { frame: M_UMBER, fv: 0.3, lit: false, sill: false });
  door16(33, 57, 6, 10, { frame: M_UMBER, fv: 0.34, arch: false });
  for (const [sx, sy] of [[28, 56], [42, 54]]) { put(sx, sy, 0.62, M_UMBER, 0); put(sx + 1, sy + 1, 0.62, M_UMBER, 0); put(sx - 1, sy + 1, 0.62, M_UMBER, 0); put(sx, sy + 2, 0.62, M_UMBER, 0); }
  // the beam with the crow cage, a crow on top
  for (let x = 48; x <= 60; x++) { put(x, 35, 0.48, M_UMBER, 0); put(x, 36, 0.24, M_UMBER, 0); }
  line(48, 44, 55, 36, 0.3, M_UMBER, 0);
  loreChain(58, 37, 58, 41);
  for (let y = 42; y <= 50; y++) for (let x = 55; x <= 61; x++) { const e = Math.hypot((x + 0.5 - 58) / 3.5, (y + 0.5 - 47) / 5); if (e >= 1) continue; if (e > 0.78 || (x - 55) % 2 === 0) put(x, y, 0.5 - 0.06 * (x - 55), M_STONE, 0); }
  loreCrow(57, 46); loreCrow(53, 34, -1);
  // the annex: a low lean-to, a bone lantern on a post
  DXV = 8;
  loreTar(6, 52, 20, 15, { sd: 416, v: 0.13 });
  hipRoof(4, 43, 24, 10, { mat: M_DUSK, v: 0.22, tex: shingles(417, { ch: 2, tw: 2 }), moss: 0.4, back: 0.3 });
  win16(10, 56, 4, 4, { frame: M_UMBER, fv: 0.3 }); win16(19, 56, 3, 4, { frame: M_UMBER, fv: 0.3, lit: false });
  DXV = 6;
  for (let y = 56; y <= 67; y++) put(58, y, 0.42, M_UMBER, 0); skull(56, 52, 0.86); put(58, 55, 0.9, M_LOOT, 1);
  DXV = 0;
  tl(30, 41, 12, 0.4, WARMC); tl(12, 58, 12, 0.4, WARMC); tl(58, 55, 14, 0.45, WARMC);
}
// The Auction House is the Oath Hall: a long hall of plaster and black timbers under a heavy sagging roof; a gibbet
// of a sign beam with a hanging scale; bids and oaths nailed to the door; a chained cage holding tonight's lot.
function cAuction() {
  DXV = 12;
  facade(209, 30, 50, 31, { mat: M_UMBER, v: 0.5, tex: plaster(421), sd: 421, quoins: false });
  timber(209, 30, 50, 29, { step: 8, v: 0.12, rails: [0, 13, 28], cross: true });
  loreJetty(209, 43, 50);
  hipRoof(205, 4, 58, 27, { mat: M_DUSK, v: 0.22, tex: shingles(422, { ch: 2, tw: 3, shadow: 0.2 }), moss: 0.3, back: 0.3 });
  for (const dx of [222, 246]) { for (let y = 14; y <= 21; y++) for (let x = dx; x <= dx + 6; x++) put(x, y, y === 14 ? 0.3 : 0.18, M_DUSK, 0); win16(dx + 2, 17, 3, 3, { frame: M_UMBER, fv: 0.3, sill: false, lintel: false }); }   // dormers
  for (const wx of [214, 249]) win16(wx, 33, 4, 5, { frame: M_UMBER, fv: 0.24 });
  win16(214, 47, 4, 5, { frame: M_UMBER, fv: 0.24, lit: false }); win16(249, 47, 4, 5, { frame: M_UMBER, fv: 0.24 });
  // the door with papers nailed over it
  door16(229, 46, 10, 15, { frame: M_UMBER, fv: 0.3, arch: false });
  for (let k = 0; k < 7; k++) { const px = 228 + (k * 5) % 12, py = 42 + Math.floor(k / 3) * 4 + (k & 1); rect(px, py, 3, 3, 0.82 - (k % 3) * 0.08, M_UMBER, 0); put(px + 1, py, 0.2, M_DUSK, 0); }
  // the sign beam: a gibbet arm with a hanging scale
  DXV = 14;
  for (let y = 26; y <= 61; y++) { put(206, y, 0.46, M_UMBER, 0); put(207, y, 0.24, M_UMBER, 0); }
  for (let x = 203; x <= 222; x++) { put(x, 26, 0.5, M_UMBER, 0); put(x, 27, 0.26, M_UMBER, 0); }
  line(208, 34, 215, 27, 0.34, M_UMBER, 0);
  loreChain(219, 28, 219, 33);
  for (let x = 213; x <= 225; x++) put(x, 34, 0.6, M_STONE, 0);
  for (const sx of [213, 225]) { put(sx, 35, 0.4, M_STONE, 0); put(sx, 36, 0.4, M_STONE, 0); for (let x = sx - 2; x <= sx + 2; x++) put(x, 37, 0.56 - (x - sx + 2) * 0.06, M_STONE, 0); }
  // the lot in its cage, chained; black candles on the steps
  DXV = 6;
  for (let y = 50; y <= 61; y++) for (let x = 251; x <= 259; x++) { const bar = (x - 251) % 2 === 0 || y === 50 || y === 61; if (bar) put(x, y, 0.5 - 0.05 * ((x - 251) / 2), M_STONE, 0); }
  put(255, 57, 0.95, M_MAGIC, 1); put(254, 58, 0.7, M_MAGIC, 1); put(256, 58, 0.6, M_MAGIC, 1);
  loreChain(259, 52, 263, 61);
  DXV = 1; loreSteps(222, 246, 62, 2, 0.4, M_UMBER);
  DXV = 3; for (const cx2 of [220, 247]) { for (let j = 0; j < 3; j++) put(cx2, 61 - j, 0.14, M_DUSK, 0); put(cx2, 58, 0.9, M_LOOT, 1); }
  DXV = 0;
  tl(216, 35, 14, 0.35, WARMC); tl(251, 35, 14, 0.35, WARMC); tl(251, 49, 14, 0.35, WARMC); tl(255, 57, 12, 0.4, VIOLETC); tl(220, 58, 10, 0.4, WARMC); tl(247, 58, 10, 0.4, WARMC);
}
// The Merchant is the Peddler's Yard: a deep thatched lean-to on posts over the counter, strings of garlic, herbs,
// bones and charms hanging from its eave; a straw effigy with a crown of twigs bent into the broken halo; a cart
function cMerchant() {
  DXV = 11;
  loreTar(219, 98, 44, 29, { sd: 431, v: 0.12 });
  hipRoof(214, 80, 54, 22, { mat: M_UMBER, v: 0.4, tex: thatch(432), round: [3, 5], lip: 2, moss: 0.25 });
  // posts and the dark yard under the eave, the counter
  for (const px of [217, 240, 263]) for (let y = 100; y <= 126; y++) { put(px, y, 0.44, M_UMBER, 0); put(px + 1, y, 0.24, M_UMBER, 0); }
  for (let x = 218; x <= 262; x++) { put(x, 116, 0.56 - (x - 218) * 0.004, M_UMBER, 0); put(x, 117, 0.32, M_UMBER, 0); for (let y = 118; y <= 124; y++) put(x, y, 0.2 + vplanks(433)(x, y) * 0.6, M_UMBER, 0); }
  // strings hanging from the eave: garlic, herbs, bones, charms
  for (let k = 0; k < 11; k++) {
    const sx = 220 + k * 4, n = 4 + (k * 3) % 4, kind = k % 4;
    for (let j = 0; j < n; j++) put(sx, 102 + j, 0.36, M_UMBER, 0);
    const y = 102 + n;
    if (kind === 0) for (let j = 0; j < 3; j++) { put(sx - 1, y + j, 0.86, M_UMBER, 0); put(sx, y + j, 0.92, M_STONE, 0); }   // garlic
    else if (kind === 1) for (let j = 0; j < 3; j++) { put(sx - 1, y + j, 0.4, M_MOSS, 0); put(sx + 1, y + j, 0.3, M_MOSS, 0); }   // herbs
    else if (kind === 2) { put(sx, y, 0.86, M_UMBER, 0); put(sx - 1, y + 1, 0.8, M_UMBER, 0); put(sx + 1, y + 1, 0.7, M_UMBER, 0); put(sx, y + 2, 0.78, M_UMBER, 0); }   // a bone
    else brokenHalo(sx + 0.5, y + 1.5, 1.6, 0.7, M_UMBER, 0, { spark: false });   // a twig halo
  }
  // goods on the counter: tallow candles, jars, a basket
  loreCandles(222, 115, 3); for (let k = 0; k < 4; k++) { put(236 + k * 2, 114, 0.4, M_STONE, 0); put(236 + k * 2, 115, 0.6, k & 1 ? M_MOSS : M_UMBER, 0); }
  ellipse(252.5, 114.5, 3, 1.6, (x) => (x < 252 ? 0.6 : 0.4), M_UMBER, 0);
  // the straw effigy on the plaza side, a twig halo for a crown; a cart with sacks
  DXV = 14;
  for (let y = 88; y <= 121; y++) put(205, y, 0.42, M_UMBER, 0);
  for (let x = 199; x <= 211; x++) put(x, 96, 0.4, M_UMBER, 0);
  for (let y = 92; y <= 112; y++) { const hw = y < 97 ? 2 : 2 + (y - 97) * 0.22; for (let x = Math.round(205 - hw); x <= Math.round(205 + hw); x++) put(x, y, 0.62 + 0.2 * hash(x, y, 434) - 0.08 * ((x - 205) / hw), M_UMBER, 0); }
  for (const sx of [199, 211]) for (let j = 0; j < 4; j++) put(sx + (sx < 205 ? -j % 2 : j % 2), 96 + j, 0.7, M_UMBER, 0);
  brokenHalo(205.5, 88.5, 3, 0.62, M_UMBER, 0, { spark: false });
  put(204, 93, 0.1, M_DUSK, 0); put(206, 93, 0.1, M_DUSK, 0);
  DXV = 5; cart(199, 118); sack(201, 116, { mat: M_UMBER });
  DXV = 0;
  tl(240, 112, 26, 0.5, WARMC); tl(224, 111, 10, 0.4, WARMC);
}
// The Salvage Forge is the Black Smithy: a low smithy of tarred planks under a sagging roof, a great stone hearth and
// chimney at its end roaring through a wide door; horseshoes nailed in a row against ill luck; a pitch pot on a tripod
// over its own fire; an anvil; a scarecrow by the woodpile
function cForge() {
  DXV = 12;
  loreTar(181, 156, 52, 32, { sd: 441, v: 0.12 });
  hipRoof(178, 140, 58, 18, { mat: M_DUSK, v: 0.22, tex: shingles(442, { ch: 2, tw: 3 }), moss: 0.3, soot: 0.15, back: 0.3 });
  // the hearth: a stone chimney breast at the left, the fire seen through the wide door
  DXV = 16;
  const ct = masonry(186, 120, 14, 68, 443, { hmin: 3, hmax: 4, lmin: 3, lmax: 6, joint: 0.22 });
  for (let y = 122; y <= 187; y++) { const w = y < 150 ? 9 : 14, x0 = y < 150 ? 188 : 186; for (let x = x0; x < x0 + w; x++) put(x, y, 0.4 + ct(x, y) - 0.18 * ((x - x0) / w) - (y < 126 ? 0.12 : 0), M_STONE, 0); }
  for (let x = 187; x <= 197; x++) { put(x, 121, 0.5, M_STONE, 0); put(x, 120, x === 187 ? 0.4 : 0.06, M_STONE, 0); }
  for (let y = 172; y <= 187; y++) for (let x = 189; x <= 197; x++) { const q = (y - 172) / 15; if (y < 175) put(x, y, 0.08, M_STONE, 0); else put(x, y, 0.5 + 0.45 * q, M_LOOT, 1); }
  // the wide door, the glow inside
  for (let y = 166; y <= 187; y++) for (let x = 204; x <= 222; x++) { const q = (y - 166) / 21; if (q < 0.5) put(x, y, 0.05 + 0.08 * q, M_DUSK, 0); else put(x, y, 0.4 + 0.55 * (q - 0.5) / 0.5, M_LOOT, 1); }
  for (let y = 176; y <= 186; y++) { put(210, y, 0.08, M_DUSK, 0); put(215, y, 0.08, M_DUSK, 0); } for (let x = 208; x <= 217; x++) put(x, 176, 0.1, M_DUSK, 0);   // an anvil's silhouette inside
  for (let y = 165; y <= 187; y++) { put(203, y, 0.46, M_UMBER, 0); put(223, y, 0.28, M_UMBER, 0); } for (let x = 203; x <= 223; x++) put(x, 165, 0.5, M_UMBER, 0);
  // horseshoes nailed in a row over the door
  for (let k = 0; k < 5; k++) { const hx = 205 + k * 4; put(hx, 160, 0.6, M_STONE, 0); put(hx + 2, 160, 0.6, M_STONE, 0); put(hx, 161, 0.5, M_STONE, 0); put(hx + 2, 161, 0.5, M_STONE, 0); put(hx + 1, 162, 0.44, M_STONE, 0); }
  // anvil, the pitch pot over its fire, the scarecrow, the woodpile
  DXV = 4;
  for (let x = 229; x <= 237; x++) { put(x, 180, x === 229 ? 0.5 : 0.82 - (x - 229) * 0.03, M_STONE, 0); put(x, 181, 0.46, M_STONE, 0); }
  for (let y = 182; y <= 187; y++) for (let x = 231; x <= 235; x++) put(x, y, 0.36 - (x - 231) * 0.03, M_UMBER, 0);
  DXV = 8;
  line(243, 170, 247, 186, 0.4, M_UMBER, 0); line(253, 170, 249, 186, 0.3, M_UMBER, 0); line(248, 168, 248, 186, 0.34, M_UMBER, 0);
  loreChain(248, 170, 248, 174);
  ellipse(248, 178, 4, 3.4, (x) => (x < 247 ? 0.32 : 0.16), M_STONE, 0); for (let x = 245; x <= 251; x++) put(x, 175, 0.06, M_DUSK, 0);
  DXV = 14;
  for (let y = 152; y <= 187; y++) put(259, y, 0.42, M_UMBER, 0); for (let x = 254; x <= 264; x++) put(x, 160, 0.4, M_UMBER, 0);
  for (let y = 156; y <= 172; y++) { const hw = y < 160 ? 2 : 3; for (let x = 259 - hw; x <= 259 + hw; x++) put(x, y, 0.5 + 0.2 * hash(x, y, 444) - (x > 259 ? 0.12 : 0), y < 160 ? M_UMBER : M_DUSK, 0); }
  for (let x = 256; x <= 262; x++) put(x, 153, 0.18, M_DUSK, 0);
  loreCrow(261, 151);
  DXV = 4; woodpile(238, 182, 10, 5);
  DXV = 0;
  tl(193, 180, 30, 0.75, FIREC); tl(213, 182, 34, 0.7, FIREC); tl(248, 184, 12, 0.4, FIREC);
}
function cLife(F, t, lights) {
  // tallow light flickering, the crows shifting, the smithy's fire through the door, the pitch pot's fire
  lights.push({ x: 213, y: 182, r: 40, i: 0.32 + 0.14 * Math.sin(t * 9), c: FIREC });
  for (let k = 0; k < 10; k++) { const x = 190 + k * 0.8, h = 3 + Math.round(4 * (0.5 + 0.5 * Math.sin(t * 10 + k * 1.7))); for (let j = 0; j < h; j++) put(Math.round(x), 186 - j, 1 - j * 0.09, M_LOOT, 1); }
  for (let k = 0; k < 4; k++) { const h = 1 + Math.round(2 * (0.5 + 0.5 * Math.sin(t * 12 + k))); for (let j = 0; j < h; j++) put(246 + k, 185 - j, 0.95 - j * 0.2, M_LOOT, 1); }
  { const hit = (t * 2) % 1 < 0.15; folk(228, 183, 'smith', t, 0, 1, { raise: hit ? null : M_STONE }); }
  loreFlicker([[58, 55], [220, 58], [247, 58], [222, 112], [224, 111]], t, lights, 8, 0.25);
  if (Math.floor(t * 0.5) % 2) loreCrow(57, 46);
  smoke(192, 118, t, 7, 20);
}

const LORE_STYLES = {
  a: { name: 'The Church’s town', appraiser: aAppraiser, auction: aAuction, merchant: aMerchant, forge: aForge, life: aLife, chimney: [217, 122] },
  b: { name: 'Built from the angel', appraiser: bAppraiserB, auction: bAuctionB, merchant: bMerchantB, forge: bForgeB, life: bLife, chimney: [217, 120] },
  c: { name: 'The penitent town', appraiser: cAppraiser, auction: cAuction, merchant: cMerchant, forge: cForge, life: cLife, chimney: [192, 118] },
};
