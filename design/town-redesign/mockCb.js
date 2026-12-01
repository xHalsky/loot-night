// ===========================================================================
// C, v3: the eight buildings redrawn to read as their trade by their own look, with their work spilling onto the
// pavement in front of them (Paweł: the smithy's anvil and bench before its half-open front, dummies before the
// training yard, crates stacked by the shop; the Appraiser without the cone). Plus Ravenhold's crowd (direction B,
// `claude/loot-night-town-crowd.md`) placed on this town: 9 px townsfolk, 11 px players, names, one chat bubble.
// Every building is drawn in its row's own frame: u runs along its front (left to right on screen), d from its back
// (0) to the lot's front edge (20) and on onto the pavement (20 to 26), z up. The front always faces the square.
// ===========================================================================
let C_ALL_BUILT = false;

function LF(lot) {
  const row = lot[0] === 8 ? 'L' : 'R', [i0, j0] = lot, k = IS.LW / 20;   // u is drawn 0..20 and squeezed to the lot's width
  const W2 = (u, d) => (row === 'L' ? [i0 + d, j0 + (20 - u) * k] : [i0 + u * k, j0 + d]);
  const P = (u, d, z = 0) => { const [i, j] = W2(u, d); return isoP(i, j, z); };
  // the front is in the moon's shade on the left row, lit on the right; the side the other way round
  return { row, i0, j0, W2, P, k, fk: row === 'L' ? 0.02 : 0.06, sk: row === 'L' ? 0.08 : -0.08 };
}
// a box in the local frame: front(a, z) and side(b, z) shaders (a along the front, b depth from its back), top(a, b)
function lbox(F, u0, u1, d0, d1, z0, z1, o) {
  const fr = o.front, sd = o.side || o.front, tp = o.top;
  const k = F.k;
  if (F.row === 'L') {
    const i0 = F.i0 + d0, i1 = F.i0 + d1, j0 = F.j0 + (20 - u1) * k, j1 = F.j0 + (20 - u0) * k;
    faceJ(j1, i0, i1, z0, z1, (a, z) => sd(a, z - z0));
    faceI(i1, j0, j1, z0, z1, (a, z) => fr(a / k, z - z0));
    if (tp) faceTop(i0, j0, i1, j1, z1, (a, b) => tp(((j1 - j0) - b) / k, a));
  } else {
    const i0 = F.i0 + u0 * k, i1 = F.i0 + u1 * k, j0 = F.j0 + d0, j1 = F.j0 + d1;
    faceI(i1, j0, j1, z0, z1, (a, z) => sd((d1 - d0) - a, z - z0));
    faceJ(j1, i0, i1, z0, z1, (a, z) => fr(a / k, z - z0));
    if (tp) faceTop(i0, j0, i1, j1, z1, (a, b) => tp(a / k, b));
  }
}
// roofs in the local frame: U has its ridge along the front (a slope faces you, its gable on the side), D its ridge
// running back (its gable end faces you)
function lroof(F, kind, u0, u1, d0, d1, z, rh, m, v, sd) {
  const [ia, ja] = F.W2(u0, d0), [ib, jb] = F.W2(u1, d1), i0 = Math.min(ia, ib), j0 = Math.min(ja, jb), di = Math.abs(ib - ia), dj = Math.abs(jb - ja);
  const along = kind === 'U' ? (F.row === 'L' ? 'j' : 'i') : (F.row === 'L' ? 'i' : 'j');
  roofGable(i0, j0, di, dj, z, rh, m, v, along, sd);
}
// a sloped plane from the front wall out over the pavement (awnings, lean-tos): stripes along u if striped
function lslope(F, u0, u1, d0, z0, d1, z1, f) {
  polyM([F.P(u0, d0, z0), F.P(u1, d0, z0), F.P(u1, d1, z1), F.P(u0, d1, z1)], (x, y) => f(x, y));
}
const lin = (F, u0, d0, z0, u1, d1, z1, v, m) => { const a = F.P(u0, d0, z0), b = F.P(u1, d1, z1); line(a[0], a[1], b[0], b[1], v, m, 0); };
// shaders
const plasterF = (v, sd) => (a, z) => [v + 0.05 * (hash(Math.floor(a * 1.3), Math.floor(z * 1.3), sd) - 0.5), M_UMBER];
const stoneF = (v, sd, m = M_STONE) => (a, z) => { const r = Math.floor(z * 1.3 / 3), c = Math.floor((a * 1.3 + (r % 2) * 2) / 4); const jt = Math.floor(z * 1.3) % 3 === 0 || Math.floor(a * 1.3 + (r % 2) * 2) % 4 === 0; return [v + (jt ? -0.08 : 0.05 * (hash(c, r, sd) - 0.5)), m]; };
const plankF = (v, sd) => (a, z) => [v + (Math.floor(a * 1.3) % 3 === 0 ? -0.08 : 0.04 * (hash(Math.floor(a * 1.3 / 3), Math.floor(z / 4), sd) - 0.5)), M_UMBER];
const timberF = (v, posts, beams, sd) => (a, z) => { for (const p of posts) if (Math.abs(a - p) < 0.5) return [0.2, M_UMBER]; for (const b of beams) if (Math.abs(z - b) < 0.5) return [0.2, M_UMBER]; return plasterF(v, sd)(a, z); };
// small props, drawn on the pavement in the local frame
function pCrate(F, u, d, s = 3, z0 = 0, v = 0.46) { const fs = (a, z) => [v + (Math.floor(a * 1.3) === 0 || Math.floor(z * 1.3) === 0 || a > s - 0.6 || z > s - 0.6 ? -0.12 : 0) + ((Math.floor(a * 1.3) + Math.floor(z * 1.3)) % 4 === 0 ? 0.05 : 0), M_UMBER]; lbox(F, u, u + s, d, d + s, z0, z0 + s, { front: fs, side: (a, z) => { const r = fs(a, z); return [r[0] + F.sk, r[1]]; }, top: () => [v + 0.12, M_UMBER] }); }
function pBarrel(F, u, d, v = 0.42, m = M_UMBER) { const [x, y] = F.P(u, d, 0), rx = 2.5, h = 7; for (let yy = Math.round(y - h); yy <= Math.round(y); yy++) for (let xx = Math.round(x - rx); xx <= Math.round(x + rx); xx++) { const e = (xx + 0.5 - x) / rx; if (Math.abs(e) > 1) continue; const hoop = yy === Math.round(y - h + 2) || yy === Math.round(y - 2); put(xx, yy, (hoop ? 0.22 : v) - e * 0.16 + (Math.abs(e) < 0.3 ? 0.06 : 0), hoop ? M_STONE : m, 0); } ellipse(x, y - h, rx, 1.2, v + 0.14, m, 0); put(Math.round(x), Math.round(y - h), v - 0.1, m, 0); }
function pSack(F, u, d, v = 0.6) { const [x, y] = F.P(u, d, 0); ellipse(x, y - 2, 2, 2.5, (xx) => v - (xx - x) * 0.08, M_UMBER, 0); put(Math.round(x), Math.round(y - 5), v - 0.1, M_UMBER, 0); }
function pTable(F, u0, u1, d0, d1, h, top = () => [0.56, M_UMBER]) {
  for (const [u, d] of [[u0 + 0.4, d1 - 0.4], [u1 - 0.4, d1 - 0.4], [u1 - 0.4, d0 + 0.4]]) { const [x, y] = F.P(u, d, 0); rect(x, y - h, 1, h, 0.26, M_UMBER, 0); }
  lbox(F, u0, u1, d0, d1, h - 1, h, { front: () => [0.3, M_UMBER], side: () => [0.36, M_UMBER], top });
}
function pDummy(F, u, d) {   // a straw training dummy on a post: sack head, crossbar arms, a slash through its chest
  const [x, y] = F.P(u, d, 0);
  rect(x, y - 15, 1, 15, 0.4, M_UMBER, 0); rect(x - 4, y - 11, 9, 1, 0.5, M_UMBER, 0);
  for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) put(x + i, y - 10 + j, 0.72 - Math.abs(i) * 0.06 + (j % 2 ? -0.05 : 0) + (i === -2 ? 0.06 : 0), M_UMBER, 0);
  ellipse(x + 0.5, y - 13, 2, 2, (xx) => 0.66 - (xx - x) * 0.06, M_UMBER, 0); put(x - 1, y - 13, 0.25, M_UMBER, 0); put(x + 1, y - 13, 0.25, M_UMBER, 0);
  line(x - 2, y - 9, x + 2, y - 6, 0.3, M_DANGER, 0); rect(x - 2, y - 2, 5, 2, 0.32, M_STONE, 0);
}
function pRack(F, u0, u1, d) {   // a weapon rack: two posts, a bar, swords, spears and a shield
  const a = F.P(u0, d, 0), b = F.P(u1, d, 0);
  rect(a[0], a[1] - 9, 1, 9, 0.4, M_UMBER, 0); rect(b[0], b[1] - 9, 1, 9, 0.4, M_UMBER, 0); line(a[0], a[1] - 8, b[0], b[1] - 8, 0.55, M_UMBER, 0); line(a[0], a[1] - 3, b[0], b[1] - 3, 0.45, M_UMBER, 0);
  const n = 5; for (let k = 1; k < n; k++) { const x = Math.round(lerp(a[0], b[0], k / n)), y = Math.round(lerp(a[1], b[1], k / n)); const sp = k % 2; rect(x, y - (sp ? 13 : 10), 1, sp ? 12 : 8, sp ? 0.42 : 0.86, sp ? M_UMBER : M_STONE, 0); put(x, y - (sp ? 14 : 10), 0.9, M_STONE, 0); if (!sp) rect(x - 1, y - 4, 3, 1, 0.7, M_LOOT, 0); }
}
function pAnvil(F, u, d) {   // the anvil on its stump: the horn toward the square
  const [x, y] = F.P(u, d, 0);
  for (let yy = y - 5; yy <= y; yy++) for (let xx = x - 2; xx <= x + 2; xx++) put(xx, yy, 0.36 - (xx - x) * 0.05 + (yy === y - 5 ? 0.1 : 0), M_UMBER, 0);
  rect(x - 1, y - 8, 4, 3, 0.3, M_STONE, 0); rect(x - 3, y - 10, 8, 2, (xx, yy) => (yy === y - 10 ? 0.86 : 0.56) - (xx - x) * 0.03, M_STONE, 0); put(x - 4, y - 9, 0.7, M_STONE, 0); put(x - 5, y - 9, 0.55, M_STONE, 0);
  put(x + 2, y - 11, 1, M_LOOT, 1); put(x + 3, y - 11, 0.8, M_LOOT, 1); rect(x + 4, y - 12, 1, 2, 0.4, M_UMBER, 0);   // a glowing bar on it, the hammer
}
function pLamp(F, u, d, h, mat = M_LOOT, c = WARMC) { const [x, y] = F.P(u, d, 0); rect(x, y - h, 1, h, 0.28, M_STONE, 0); rect(x - 1, y - h - 4, 3, 1, 0.3, M_STONE, 0); glowR(x - 1, y - h - 3, 3, 3, 0.95, mat); rect(x - 1, y - h, 3, 1, 0.3, M_STONE, 0); tl(x, y - h - 2, 24, 0.6, c); }
function pBanner(F, u, d, h, m, emblem) { const [x, y] = F.P(u, d, 0); rect(x, y - h - 2, 1, h + 2, 0.4, M_UMBER, 0); put(x, y - h - 3, 0.85, M_LOOT, 0); rect(x + 1, y - h - 1, 4, 1, 0.5, M_UMBER, 0); for (let j = 0; j < 9; j++) for (let i = 1; i <= 4; i++) { if (j > 6 && (i === 2 || i === 3) && j - 6 > (i === 2 ? 0 : 1)) continue; put(x + i, y - h + j, 0.56 - i * 0.03 + (i === 1 ? 0.06 : 0), m, 0); } if (emblem) put(x + 2, y - h + 3, 0.95, M_LOOT, 0), put(x + 3, y - h + 3, 0.85, M_LOOT, 0); }

// ---------------------------------------------------------------- the left row (fronts face down-right)
function cbMerchant(lot) {   // a general store: a timber shop with a big open counter under a striped awning, goods
  // everywhere, its roof a fallen iron helm (riveted, a crest down its front, a visor slit for a window); crates outside
  const F = LF(lot);
  lbox(F, 2, 18, 3, 16, 0, 10, { front: withHoles(timberF(0.6 + F.fk, [0, 15.5], [9.5], 11), [[2, 1, 10, 7, 'warm'], [13, 0, 2, 8, 'warm']]), side: timberF(0.6 + F.sk, [0, 6.5, 12.5], [9.5], 12) });
  lbox(F, 1.5, 18.5, 2.5, 16.6, 10, 17, { front: withHoles(timberF(0.64 + F.fk, [0, 5, 11, 16.5], [], 13), [[2, 2, 2, 3, 'warm'], [13, 2, 2, 3, 'warm']]), side: timberF(0.64 + F.sk, [0, 7, 13.5], [], 14) });
  // the helm roof: an iron pyramid with a raised crest and a visor slit lit from inside
  const ap = F.P(10, 9.5, 29), base = [F.P(1, 2, 17), F.P(19, 2, 17), F.P(19, 17, 17), F.P(1, 17, 17)];
  polyM([base[3], base[2], ap], (x, y) => [0.54 + F.fk + 0.04 * hash(x >> 1, y >> 1, 3), M_STONE]);
  polyM([base[0], base[3], ap], (x, y) => [0.58 + F.sk + 0.04 * hash(x >> 1, y >> 1, 4), M_STONE]);
  lin(F, 10, 17, 17, 10, 9.5, 29, 0.85, M_STONE); lin(F, 10.6, 17, 17, 10.6, 9.5, 29, 0.6, M_STONE);
  for (let k = 0; k <= 8; k++) { const p = F.P(1.5 + k * 2.1, 17, 17.6); put(p[0], p[1], 0.85, M_STONE, 0); }
  { const a = F.P(5, 15.2, 20.5), b = F.P(15, 15.2, 20.5); line(a[0], a[1], b[0], b[1], 0.05, M_DUSK, 0); line(a[0], a[1] - 1, b[0], b[1] - 1, 0.9, M_LOOT, 1); tl((a[0] + b[0]) / 2, a[1], 18, 0.4, WARMC); }
  rustPatch(F.P(4, 16, 22)[0], F.P(4, 16, 22)[1], 5, 4, 411, 0.62);
  // the striped awning over the counter, its scalloped edge
  lslope(F, 1.5, 13.5, 16, 9.5, 20, 6.5, (x, y) => { const [i, j] = isoInv(x, y, 8); const u = F.row === 'L' ? lot[1] + 20 - j : i - lot[0]; return [Math.floor(u / 1.6) % 2 ? 0.55 : 0.82, Math.floor(u / 1.6) % 2 ? M_DANGER : M_UMBER]; });
  for (let k = 0; k < 7; k++) { const p = F.P(2 + k * 1.7, 20, 6.5); put(p[0], p[1] + 1, 0.5, M_DANGER, 0); }
  // the counter: potions, fruit, a scale; goods hanging inside
  pTable(F, 2.5, 12.5, 16.2, 18.2, 4, (a, b) => [0.6, M_UMBER]);
  for (let k = 0; k < 8; k++) { const p = F.P(3.2 + k * 1.2, 17.2, 4.4); put(p[0], p[1] - 1, 0.92, [M_MAGIC, M_DANGER, M_MOSS, M_LOOT][k % 4], 1); put(p[0], p[1], 0.6, [M_MAGIC, M_DANGER, M_MOSS, M_LOOT][k % 4], 0); }
  tl(F.P(7, 16, 5)[0], F.P(7, 16, 5)[1], 26, 0.6, WARMC);
  // stock on the pavement: stacked crates, barrels, sacks
  pCrate(F, 14.5, 18, 3); pCrate(F, 14.5, 21, 3); pCrate(F, 15, 19, 2.6, 3, 0.52); pCrate(F, 17.5, 19.5, 2.5, 0, 0.4);
  pBarrel(F, 2.5, 21.5); pBarrel(F, 5, 22.5, 0.36); pSack(F, 8, 22); pSack(F, 9.6, 22.8, 0.54);
  const [tx, ty] = F.P(10, 9.5, 30); return [tx, ty - 2];
}
function cbAppraiser(lot) {   // the Appraiser: a narrow tall house of violet stone, the fallen angel's eye raised on its
  // ridge as an iron sculpture looking out over the square, tall violet windows, a bay of curios, star banners; outside a draped table with a brass loupe over a glowing item,
  // a rune circle on the stones, a violet lamp
  const F = LF(lot);
  lbox(F, 3, 17, 4, 15.5, 0, 25, { front: withHoles(stoneF(0.48 + F.fk, 21, M_DUSK), [[1.5, 1, 4, 6, 'violet'], [6, 0, 2.5, 8, 'violet'], [10, 1, 3, 3, 'dark'], [2, 11, 2, 9, 'violet'], [9.5, 11, 2, 9, 'violet'], [6, 12, 1.5, 5, 'dark']]), side: withHoles(stoneF(0.5 + F.sk, 22, M_DUSK), [[3, 13, 2, 4, 'violet'], [3, 4, 2, 4, 'dark']]) });
  // a corbelled cornice, a steep slate roof
  lbox(F, 2.5, 17.5, 3.5, 16, 24, 25.5, { front: () => [0.62 + F.fk, M_STONE], side: () => [0.62 + F.sk, M_STONE] });
  lroof(F, 'U', 2.5, 17.5, 3.5, 16, 25.5, 12, M_DUSK, 0.32, 33);
  // the Eye: an iron sculpture standing on the ridge, set in the plane of the front so it looks out over the square
  // (drawn in the building's own frame, so it turns with the view): an almond socket of riveted iron, iron lashes
  // fanned from its upper lid, the arcane iris and its slit pupil, held up on a post and two struts
  { const dE = 9.75, cu = 10, cz = 45, R = 7.2, H2 = R * 0.62;
    const at = (u, z) => F.P(u, dE, z), dot = (u, z, v, m, e = 0) => { const p = at(u, z); put(Math.round(p[0]), Math.round(p[1]), v, m, e); };
    for (let z = 37.5; z <= cz - H2 + 0.5; z += 0.25) { dot(cu - 0.3, z, 0.6, M_STONE); dot(cu + 0.3, z, 0.38, M_STONE); }
    for (let k = 0; k <= 12; k++) { const q = k / 12; dot(lerp(cu - 3, cu - 0.4, q), lerp(37.6, cz - H2 + 1.5, q), 0.5, M_STONE); dot(lerp(cu + 3, cu + 0.4, q), lerp(37.6, cz - H2 + 1.5, q), 0.34, M_STONE); }
    for (let k = -3; k <= 3; k++) { const q = k * 0.36, du = Math.sin(q), dz = Math.cos(q), x0 = cu + k * R * 0.26, z0 = cz + H2 * (1 - (k * 0.26) ** 2) - 0.3; for (let s2 = 0; s2 <= 2.6 - Math.abs(k) * 0.25; s2 += 0.1) dot(x0 + du * s2, z0 + dz * s2, 0.66 - s2 * 0.08, M_STONE); }
    for (let u = cu - R; u <= cu + R; u += 0.12) for (let z = cz - H2; z <= cz + H2; z += 0.12) {
      const x = (u - cu) / R, lid = H2 * (1 - x * x), dz = z - cz; if (Math.abs(dz) > lid) continue;
      const e = Math.abs(dz) / Math.max(0.01, lid), ri = Math.hypot(u - cu, dz);
      if (e > 0.68) dot(u, z, (dz > 0 ? 0.86 : 0.46) + (Math.round(u * 2) % 5 === 0 && e > 0.85 ? 0.14 : 0), M_STONE);
      else if (ri < H2 * 0.78) dot(u, z, Math.abs(u - cu) < 0.35 ? 0.04 : 0.4 + 0.55 * (1 - ri / (H2 * 0.78)), Math.abs(u - cu) < 0.35 ? M_DUSK : M_MAGIC, 1);
      else dot(u, z, 0.12, M_STONE);
    }
    dot(cu - 1.2, cz + 1.2, 1, M_STONE, 1);
    const c = at(cu, cz); tl(c[0], c[1], 34, 0.7, VIOLETC); tl(c[0], c[1] + 30, 30, 0.35, VIOLETC);
  }
  // tall windows of violet glass up the front
  for (const u of [5.5, 13]) { const p = F.P(u, 15.5, 12); tl(p[0], p[1], 12, 0.3, VIOLETC); }
  // curios in the bay
  { const p = F.P(6, 15.5, 3); for (let k = 0; k < 4; k++) put(p[0] - 3 + k * 2, p[1] - 1 - (k % 2), 0.95, [M_LOOT, M_MOSS, M_DANGER, M_MAGIC][k], 1); }
  // star banners either side of the door
  for (const u of [3.4, 16.6]) { const p = F.P(u, 15.6, 18); for (let j = 0; j < 8; j++) { put(p[0], p[1] + j, 0.42, M_DUSK, 0); put(p[0] + 1, p[1] + j, 0.36, M_DUSK, 0); } put(p[0], p[1] + 3, 0.95, M_LOOT, 0); }
  // the appraisal table: violet cloth, a glowing relic under a brass loupe on its arm, a ledger
  pTable(F, 4, 11, 18, 21, 4, () => [0.46, M_DUSK]);
  { const it = F.P(7, 19.5, 4.6); put(it[0], it[1] - 1, 1, M_LOOT, 1); put(it[0] + 1, it[1] - 1, 0.85, M_LOOT, 1); tl(it[0], it[1], 16, 0.55, WARMC);
    const st = F.P(9.5, 19.5, 4.4); rect(st[0], st[1] - 8, 1, 8, 0.7, M_LOOT, 0); line(st[0], st[1] - 8, it[0] + 2, it[1] - 7, 0.75, M_LOOT, 0);
    for (let a = 0; a < 16; a++) { const q = a / 16 * 6.283; put(Math.round(it[0] + 1 + Math.cos(q) * 2.5), Math.round(it[1] - 5 + Math.sin(q) * 2.5), 0.85, M_LOOT, 0); } put(it[0] + 1, it[1] - 5, 0.75, M_MAGIC, 1);
    const lg = F.P(5, 19, 4.5); rect(lg[0] - 1, lg[1] - 1, 3, 2, 0.85, M_UMBER, 0); }
  // the rune circle on the stones, a violet lamp
  { const c = F.P(14, 22.5, 0); for (let a = 0; a < 44; a++) { if (a % 6 === 0) continue; const q = a / 44 * 6.283; put(Math.round(c[0] + Math.cos(q) * 6), Math.round(c[1] + Math.sin(q) * 3), 0.78, M_MAGIC, 1); } for (let a = 0; a < 6; a++) { const q = a / 6 * 6.283 + 0.3; put(Math.round(c[0] + Math.cos(q) * 4), Math.round(c[1] + Math.sin(q) * 2), 0.95, M_MAGIC, 1); } tl(c[0], c[1], 16, 0.45, VIOLETC); }
  pLamp(F, 17.5, 19, 13, M_MAGIC, VIOLETC);
  const [tx, ty] = F.P(10, 9.75, 54); return [tx, ty];
}
function cbTraining(lot) {   // a sand yard behind a fence of the angel's iron feathers: a roped ring with two sparring,
  // a target, the armoury shed; outside its open gate, two straw dummies and a weapon rack
  const F = LF(lot);
  faceTop(...(() => { const [a1, b1] = F.W2(1, 1), [a2, b2] = F.W2(19, 19); return [Math.min(a1, a2), Math.min(b1, b2), Math.max(a1, a2), Math.max(b1, b2)]; })(), 0.3, (a, b) => [0.6 + 0.08 * (fbm(a * 0.4, b * 0.4, 5) - 0.5) + (hash(Math.floor(a * 1.3), Math.floor(b * 1.3), 6) < 0.05 ? -0.08 : 0), M_UMBER]);
  const post = (u, d, h, v) => { const [x, y] = F.P(u, d, 0); rect(x, y - h, 1, h, v, M_STONE, 0); put(x, y - h - 1, 0.8, M_STONE, 0); };
  for (let u = 1; u <= 19; u += 1) post(u, 1, 9 + (Math.round(u) % 2), 0.5);   // the back fence
  // the armoury shed in the back corner
  lbox(F, 13, 19, 1.5, 7.5, 0, 10, { front: withHoles(plankF(0.42 + F.fk, 31), [[1.5, 0, 3, 6, 'dark']]), side: plankF(0.42 + F.sk, 32) });
  lroof(F, 'U', 12.5, 19.5, 1, 8, 10, 4, M_STONE, 0.3, 34);
  for (let d = 1; d <= 19; d += 1) post(1, d, 9 + (Math.round(d) % 2), 0.72);   // the near side
  // the ring: four posts, rope, two sparring on the sand
  for (const [u, d] of [[4, 6], [11, 6], [11, 13], [4, 13]]) { const [x, y] = F.P(u, d, 0); rect(x, y - 6, 1, 6, 0.5, M_UMBER, 0); }
  for (const [[ua, da], [ub, db]] of [[[4, 6], [11, 6]], [[11, 6], [11, 13]], [[11, 13], [4, 13]], [[4, 13], [4, 6]]]) for (const z of [3, 5]) lin(F, ua, da, z, ub, db, z, 0.72, M_UMBER);
  { DIR = 'B'; const [x, y] = F.P(6.5, 9, 0); npcB(x, y, NPC.trainer, 1.3, 0, 1, {}); const [x2, y2] = F.P(8.5, 10.5, 0); npcB(x2, y2, NPC.folkD, 1.7, 0, -1, {}); }
  { const [x, y] = F.P(15.5, 12, 0); ellipse(x, y - 8, 3, 3, (xx, yy) => [0.8, 0.5, 0.8, 0.5][Math.min(3, Math.floor(Math.hypot(xx - x, yy - y + 8)))], M_DANGER, 0); rect(x - 2, y - 5, 1, 5, 0.4, M_UMBER, 0); rect(x + 2, y - 5, 1, 5, 0.4, M_UMBER, 0); }
  for (let u = 19; u >= 1; u -= 1) if (u < 7 || u > 13) post(u, 19, 8 + (Math.round(u) % 2), 0.66);   // the front fence, the gate open in its middle
  for (const u of [7, 13]) { const [x, y] = F.P(u, 19, 0); rect(x, y - 13, 2, 13, 0.45, M_STONE, 0); glowR(x, y - 15, 2, 2, 1); tl(x, y - 14, 18, 0.6, FIREC); }
  pBanner(F, 7, 19, 13, M_DANGER, true);
  // on the pavement: two dummies, the rack
  pDummy(F, 4, 22.5); pDummy(F, 9.5, 23.5); pRack(F, 13.5, 18, 21.5);
  const [tx, ty] = F.P(10, 10, 18); return [tx, ty];
}
function cbLibrary(lot) {   // a pale stone hall, its gable end to the square: tall lancets of cold glass, buttresses, the
  // angel's spine along its ridge; outside its steps, a lectern with the book open and a cart of books
  const F = LF(lot);
  lbox(F, 2.5, 17.5, 2, 15.5, 0, 20, { front: withHoles(stoneF(0.52 + F.fk, 41), [[2, 5, 2, 11, 'cold'], [11, 5, 2, 11, 'cold'], [6, 0, 3, 10, 'warm'], [6.5, 13, 2, 4, 'cold']]), side: withHoles(stoneF(0.52 + F.sk, 42), [[2, 5, 2, 10, 'cold'], [6, 5, 2, 10, 'cold'], [10, 5, 2, 10, 'cold']]) });
  for (const u of [2.5, 9.5, 16.5]) lbox(F, u - 0.6, u + 0.6, 14.5, 16.5, 0, 16, { front: () => [0.62 + F.fk, M_STONE], side: () => [0.62 + F.sk, M_STONE] });
  lroof(F, 'D', 2, 18, 1.5, 16, 20, 11, M_STONE, 0.3, 43);
  for (let k = 0; k < 6; k++) { const p = F.P(10, 2.5 + k * 2.5, 31); ellipse(p[0], p[1], 2, 1.4, 0.76, M_STONE, 0); put(p[0], p[1] - 2, 0.86, M_STONE, 0); put(p[0], p[1] - 3, 0.7, M_STONE, 0); }
  for (const u of [3, 7, 11, 15]) { const p = F.P(u, 15.5, 10); tl(p[0], p[1], 12, 0.25, COLDC); }
  for (let k = 0; k < 3; k++) lbox(F, 5.5 - k * 0.5, 9.5 + k * 0.5, 15.5 + k, 16.5 + k, 0, 1.2, { front: () => [0.6 - k * 0.04, M_STONE], side: () => [0.5, M_STONE], top: () => [0.66, M_STONE] });
  { const p = F.P(13, 20, 0); rect(p[0], p[1] - 7, 1, 7, 0.4, M_UMBER, 0); rect(p[0] - 2, p[1] - 9, 5, 2, 0.95, M_UMBER, 0); put(p[0], p[1] - 9, 0.5, M_UMBER, 0); }
  pCrate(F, 2.5, 19.5, 3.5, 0, 0.36); { const p = F.P(4.2, 21, 3.5); for (let k = 0; k < 5; k++) rect(p[0] - 3 + k, p[1] - 2, 1, 2, 0.6, [M_DANGER, M_MOSS, M_MAGIC, M_UMBER, M_DANGER][k], 0); }
  pLamp(F, 17, 19, 12);
  const [tx, ty] = F.P(10, 9, 34); return [tx, ty];
}

// ---------------------------------------------------------------- the right row (fronts face down-left)
function cbAuction(lot) {   // the Auction House: a pale hall under a roof of the angel's iron feathers, a columned porch,
  // the gold coin in its pediment; outside the auctioneer's rostrum, lots glowing on two plinths, banners
  const F = LF(lot);
  lbox(F, 2, 18, 2, 13, 0, 17, { front: withHoles(stoneF(0.62 + F.fk, 51, M_UMBER), [[3, 0, 3, 9, 'warm'], [10, 0, 3, 9, 'warm'], [6.8, 11, 2.4, 3, 'warm']]), side: stoneF(0.62 + F.sk, 52, M_UMBER) });
  lroof(F, 'U', 1.5, 18.5, 1.5, 13.5, 17, 10, M_STONE, 0.42, 53);
  { // the feathers: long iron blades down the slope facing you
    const a = F.P(1.5, 13.5, 17), b = F.P(18.5, 13.5, 17), c = F.P(18.5, 7.5, 27), d = F.P(1.5, 7.5, 27);
    polyM([a, b, c, d], (x, y) => { const k = (x * 2 + y * 3) % 9; return [0.46 + F.fk + (k === 0 ? -0.16 : k === 1 ? 0.12 : 0) - (y - c[1]) * 0.004, M_STONE]; });
  }
  // the porch: four columns, an entablature, the pediment with the coin
  for (const u of [2.5, 7.5, 12.5, 17.5]) lbox(F, u - 0.7, u + 0.7, 15, 16.4, 0, 12, { front: (a) => [a < 0.6 ? 0.92 : 0.7, M_UMBER], side: () => [0.5, M_UMBER] });
  lbox(F, 1.5, 18.5, 13, 16.6, 12, 14, { front: () => [0.82 + F.fk, M_UMBER], side: () => [0.7, M_UMBER], top: () => [0.8, M_UMBER] });
  { const l = F.P(1.5, 16.6, 14), r = F.P(18.5, 16.6, 14), t = F.P(10, 16.6, 20); polyM([l, r, t], () => [0.74 + F.fk, M_UMBER]); line(l[0], l[1], t[0], t[1], 0.9, M_UMBER, 0); const c = F.P(10, 16.6, 16.4); ellipse(c[0], c[1], 2.5, 2.5, (x, y) => (Math.hypot(x - c[0] + 0.5, y - c[1] + 0.5) < 1.2 ? 1 : 0.8), M_LOOT, 1); tl(c[0], c[1], 18, 0.5, WARMC); }
  // the rostrum with the gavel, the lots on their plinths, banners
  lbox(F, 8, 12, 18, 20.5, 0, 5, { front: () => [0.4 + F.fk, M_UMBER], side: () => [0.32, M_UMBER], top: () => [0.6, M_UMBER] });
  { const p = F.P(10, 19, 5); rect(p[0], p[1] - 2, 2, 1, 0.5, M_UMBER, 0); rect(p[0] + 1, p[1] - 3, 1, 1, 0.5, M_UMBER, 0); }
  for (const [u, m, c] of [[3.5, M_MAGIC, VIOLETC], [16, M_LOOT, WARMC]]) { lbox(F, u - 1.2, u + 1.2, 19, 21.4, 0, 4, { front: () => [0.7, M_UMBER], side: () => [0.56, M_UMBER], top: () => [0.84, M_UMBER] }); const p = F.P(u, 20.2, 4); put(p[0], p[1] - 2, 1, m, 1); put(p[0], p[1] - 3, 0.85, m, 1); put(p[0] + 1, p[1] - 2, 0.8, m, 1); tl(p[0], p[1] - 2, 16, 0.6, c); }
  pBanner(F, 1, 18, 14, M_DANGER, true); pBanner(F, 19, 18, 14, M_DANGER, true);
  const [tx, ty] = F.P(10, 7.5, 30); return [tx, ty];
}
function cbForge(lot) {   // the Salvage Forge: a soot-dark stone smithy, its front wall one great arch open on the forge
  // fire, the angel's breached breastplate hung over it as the hood, a bone-iron chimney; outside under the sky, the
  // anvil on its stump with a bar glowing on it, a bench of tongs and hammers, the quench barrel, a grindstone, a heap
  // of broken blades and helms waiting for the fire
  const F = LF(lot);
  lbox(F, 2, 18, 3, 15, 0, 15, { front: withHoles(stoneF(0.42 + F.fk, 61), [[2.5, 0, 9, 9, 'fire'], [13.5, 0, 2.5, 7, 'warm']]), side: withHoles(stoneF(0.4 + F.sk, 62), [[4, 6, 2, 3, 'warm']]) });
  lroof(F, 'U', 1.5, 18.5, 2.5, 15.5, 15, 6, M_STONE, 0.3, 63);
  { // soot over the arch, the arch's voussoirs, the hearth and the anvil inside as dark shapes against the fire
    const a = F.P(2.5, 15, 9), b = F.P(11.5, 15, 9); for (let k = 0; k <= 12; k++) { const x = Math.round(lerp(a[0], b[0], k / 12)), y = Math.round(lerp(a[1], b[1], k / 12)) - 1; put(x, y, k % 2 ? 0.6 : 0.4, M_STONE, 0); put(x, y - 1, 0.12, M_DUSK, 0); }
    const h = F.P(5, 15, 0); rect(h[0], h[1] - 4, 7, 4, 0.12, M_DUSK, 0); const n = F.P(9.5, 15, 0); rect(n[0], n[1] - 3, 3, 3, 0.1, M_DUSK, 0); rect(n[0] - 1, n[1] - 4, 5, 1, 0.12, M_DUSK, 0);
    const [x, y] = F.P(7, 15.2, 11.5);   // the hood: the breastplate, the breach glowing
    for (let yy = y - 4; yy <= y + 4; yy++) for (let xx = x - 6; xx <= x + 6; xx++) { const u = (xx - x) / 6, w2 = 1 - Math.max(0, (yy - y) / 4) * 0.5; if (Math.abs(u) > w2) continue; put(xx, yy, 0.66 - u * 0.2 + (xx === x ? 0.16 : 0), M_STONE, 0); }
    for (let yy = y - 2; yy <= y + 1; yy++) for (let xx = x - 2; xx <= x + 2; xx++) { if (Math.hypot(xx - x, yy - y) > 2.2) continue; put(xx, yy, 0.95, M_LOOT, 1); }
    const f = F.P(7, 15, 4); tl(f[0], f[1], 60, 1.3, FIREC); tl(f[0], f[1] + 14, 34, 0.7, FIREC);
  }
  // the chimney: bone-iron vertebrae, tall, sparks
  lbox(F, 13, 16.5, 4, 7.5, 15, 42, { front: (a, z) => [0.4 + F.fk + (Math.floor(z) % 5 === 0 ? -0.14 : Math.floor(z) % 5 === 1 ? 0.1 : 0), M_STONE], side: (a, z) => [0.4 + F.sk + (Math.floor(z) % 5 === 0 ? -0.14 : 0.04), M_STONE], top: () => [0.06, M_DUSK] });
  { const c = F.P(14.7, 5.7, 42); CHIMS.push([c[0], c[1] - 1]); C_SPARK.push([c[0], c[1] - 1]); }
  // outside: the anvil, the bench, the quench barrel steaming, the grindstone, the scrap heap
  pAnvil(F, 9, 20.5);
  pTable(F, 13.5, 19, 17.5, 19.5, 4, () => [0.48, M_UMBER]); for (let k = 0; k < 4; k++) { const p = F.P(14.2 + k * 1.3, 18.5, 4.3); rect(p[0], p[1] - 1, 2, 1, k % 2 ? 0.86 : 0.64, M_STONE, 0); }
  pBarrel(F, 3.5, 19.5, 0.4); { const p = F.P(3.5, 19.5, 7.5); ellipse(p[0], p[1], 2, 1, 0.24, M_STONE, 0); }
  { const p = F.P(5.8, 22.3, 0); ellipse(p[0], p[1] - 5, 1.6, 4, (x) => 0.66 - (x - p[0]) * 0.1, M_STONE, 0); rect(p[0] - 2, p[1] - 2, 5, 2, 0.36, M_UMBER, 0); }
  { const h = F.P(16, 22.5, 0); for (let k = 0; k < 16; k++) { const x = h[0] - 5 + Math.floor(hash(k, 1, 9) * 10), y = h[1] - Math.floor(hash(k, 2, 9) * 4); if (k % 5 === 0) ellipse(x, y - 1, 1.5, 1, 0.66, M_STONE, 0); else line(x, y, x + 2, y - 2 - (k % 2), 0.6 + 0.3 * hash(k, 3, 9), M_STONE, 0); } }
  const [tx, ty] = F.P(9, 8, 26); return [tx, ty];
}
function cbInn(lot) {   // the Inn: a stone ground floor, a jettied half-timbered upper floor, the fallen pauldron's curved
  // plate lames for its roof, warm windows, the tankard sign on its bracket; outside tables and benches, barrels
  const F = LF(lot);
  lbox(F, 2, 18, 2, 15, 0, 9, { front: withHoles(stoneF(0.4 + F.fk, 71), [[1.5, 2, 3, 4, 'warm'], [11.5, 2, 3, 4, 'warm'], [6.5, 0, 3, 7.5, 'warm']]), side: withHoles(stoneF(0.4 + F.sk, 72), [[4, 2, 3, 4, 'warm']]) });
  lbox(F, 1.5, 18.5, 1.5, 16.2, 9, 18, { front: withHoles(timberF(0.68 + F.fk, [0, 4.5, 8.5, 12.5, 16.5], [8.5], 73), [[1.3, 2, 2.4, 4, 'warm'], [5.4, 2, 2.4, 4, 'warm'], [9.6, 2, 2.4, 4, 'warm'], [13.6, 2, 2.4, 4, 'warm']]), side: withHoles(timberF(0.68 + F.sk, [0, 5, 10, 14.5], [8.5], 74), [[6, 2, 2.4, 4, 'warm']]) });
  for (let k = 0; k < 3; k++) { const z = 18 + k * 3.2, s = k * 1.6; lroof(F, 'U', 1 + s * 0.4, 19 - s * 0.4, 1 + s, 16.8 - s, z, 4.4, M_STONE, 0.44 + k * 0.05, 75 + k); }
  { for (let k = 0; k < 3; k++) for (let u = 2; u <= 18; u += 2.5) { const p = F.P(u, 16.6 - k * 1.6, 18.4 + k * 3.2); put(p[0], p[1], 0.86, M_STONE, 0); } }
  lbox(F, 4, 6.5, 6, 8.5, 26, 34, { front: () => [0.3 + F.fk, M_DUSK], side: () => [0.3 + F.sk, M_DUSK], top: () => [0.08, M_DUSK] }); { const c = F.P(5.2, 7.2, 34); CHIMS.push([c[0], c[1] - 1]); }
  // the tankard sign on its bracket, a lantern by the door
  { const b = F.P(17.5, 16.2, 13), e = F.P(17.5, 19.5, 13); line(b[0], b[1], e[0], e[1], 0.4, M_STONE, 0); rectI(e[0] - 5, e[1] + 1, 9, 9, P.void); rectI(e[0] - 4, e[1] + 2, 7, 7, P.u3); sprite(e[0] - 4, e[1] + 2, MARK.tankard, { O: 'u6', Y: 'gold', u: 'u4' }); }
  { const p = F.P(6, 15.2, 8); glowR(p[0] - 1, p[1], 3, 3, 1); tl(p[0], p[1] + 1, 18, 0.5, WARMC); }
  // outside: two tables with benches and mugs, barrels
  for (const u of [2.5, 11.5]) { pTable(F, u, u + 5, 18.5, 20.5, 3.5, () => [0.58, M_UMBER]); lbox(F, u, u + 5, 21, 21.8, 0, 2, { front: () => [0.34, M_UMBER], side: () => [0.3, M_UMBER], top: () => [0.5, M_UMBER] }); for (let k = 0; k < 3; k++) { const m = F.P(u + 1 + k * 1.6, 19.5, 3.8); put(m[0], m[1] - 1, 0.92, M_UMBER, 0); put(m[0], m[1], 0.7, M_LOOT, 0); } const c = F.P(u + 2.5, 19.5, 3.8); put(c[0], c[1] - 2, 1, M_LOOT, 1); tl(c[0], c[1] - 2, 12, 0.4, WARMC); }
  pBarrel(F, 18, 22); pBarrel(F, 19, 19.8, 0.36);
  const [tx, ty] = F.P(10, 9, 32); return [tx, ty];
}
function cbTreasury(lot) {   // the Treasury: a squat banded vault, the angel's blades set round its parapet like a crown,
  // its door a round riveted plate with a broken-halo lock; outside iron bollards on a chain and two strongboxes
  const F = LF(lot);
  const band = (v) => (a, z) => (Math.abs(z - 2) < 0.6 || Math.abs(z - 12) < 0.6 ? [0.88, M_LOOT] : stoneF(v, 81)(a, z));
  lbox(F, 3, 17, 3, 15.5, 0, 14, { front: withHoles(band(0.42 + F.fk), [[1.5, 6, 1.5, 3, 'dark'], [11, 6, 1.5, 3, 'dark']]), side: withHoles(band(0.42 + F.sk), [[5, 6, 1.5, 3, 'dark']]), top: () => [0.5, M_STONE] });
  for (let u = 3.5; u <= 16.6; u += 1.6) { const p = F.P(u, 15.5, 14), h = 5 + (Math.abs(u - 10) < 0.9 ? 6 : Math.round(u * 1.3) % 2 ? 1 : 3); rect(p[0], p[1] - h, 1, h, 0.88, M_STONE, 0); put(p[0], p[1] - h - 1, 0.95, M_STONE, 0); put(p[0], p[1], 0.9, M_LOOT, 0); }
  for (let d = 3.5; d <= 15; d += 1.6) { const p = F.P(F.row === 'L' ? 3 : 17, d, 14), h = 4 + (Math.round(d * 1.3) % 2 ? 1 : 3); rect(p[0], p[1] - h, 1, h, 0.6, M_STONE, 0); }
  { const [x, y] = F.P(10, 15.5, 6.5); for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) { const r = Math.hypot(xx, yy * 1.1); if (r > 7) continue; put(x + xx, y + yy + Math.round(xx * (F.row === 'L' ? -0.5 : 0.5)), r > 6 ? 0.06 : 0.6 - xx * 0.02 - yy * 0.02 + (Math.abs(r - 4.6) < 0.5 ? 0.2 : 0), r > 6 ? M_DUSK : M_STONE, 0); } brokenHalo(x, y, 2.5, 0.95, M_LOOT, 0, { w: 1, gap: 0.8 }); }
  for (const u of [2, 7, 13, 18]) { const p = F.P(u, 20.5, 0); rect(p[0], p[1] - 5, 2, 5, 0.5, M_STONE, 0); put(p[0], p[1] - 6, 0.8, M_STONE, 0); }
  for (const [ua, ub] of [[2, 7], [13, 18]]) { const a = F.P(ua, 20.5, 4), b = F.P(ub, 20.5, 4); for (let k = 0; k <= 10; k++) { const x = Math.round(lerp(a[0], b[0], k / 10)), y = Math.round(lerp(a[1], b[1], k / 10) + Math.sin(k / 10 * Math.PI) * 2); put(x, y, k % 2 ? 0.7 : 0.45, M_STONE, 0); } }
  for (const u of [3, 15]) { lbox(F, u, u + 3, 18, 19.8, 0, 2.4, { front: (a, z) => [Math.abs(z - 1.2) < 0.4 ? 0.9 : 0.36, Math.abs(z - 1.2) < 0.4 ? M_LOOT : M_UMBER], side: () => [0.3, M_UMBER], top: () => [0.46, M_UMBER] }); }
  const [tx, ty] = F.P(10, 9, 30); return [tx, ty];
}
Object.assign(C_DRAW, { merchant: cbMerchant, appraiser: cbAppraiser, training: cbTraining, library: cbLibrary, auction: cbAuction, forge: cbForge, inn: cbInn, treasury: cbTreasury });
const C_SPARK = [];

// ---------------------------------------------------------------- the crowd on this town (direction B)
// townsfolk walk the street in front of each row and cross the square; players run the streets, wait on the
// cathedral's steps (the gate), one dances by the saint, one walks up into the great door every 7 s
const CB_FOLK = Array.from({ length: 22 }, (_, k) => ({ k, kind: ['folkA', 'folkB', 'folkC', 'folkD', 'folkA', 'folkB', 'priest', 'folkC', 'kid', 'folkD'][k % 10], off: hash(k, 1, 61), sp: 0.006 + hash(k, 2, 61) * 0.008, lantern: k % 6 === 2, crate: k % 9 === 4 }));
const CB_IDLE = [[33, 26, 'guard'], [26, 33, 'guard'], [95, 31, 'guard'], [106, 31, 'guard'], [62, 30, 'smith'], [31, 44, 'folkB'], [31, 61, 'folkC'], [31, 82, 'trainer'], [80, 31, 'folkA'], [84, 31, 'folkB'], [64, 76, 'bard'], [62, 74, 'folkA'], [66, 79, 'kid']];
const CB_PLAYERS = PLAYERS.map((p, k) => ({ name: p.name, cls: p.cls, rar: p.rar, k }));
function cbFolkPos(w, t) {
  const q = ((w.off + t * w.sp) % 1 + 1) % 1, u = q < 0.5 ? q * 2 : 2 - q * 2;
  if (w.k < 12) { const along = 30 + u * 76, lane = 35 + (w.k % 3) * 1.6; return [w.k % 2 ? [lane, along] : [along, lane], (w.k % 2 ? 1 : -1) * (q < 0.5 ? 1 : -1)]; }
  // across the square on a slow diagonal loop
  const a = q * 6.283 + w.k, r = 10 + (w.k % 5) * 4; return [[70 + Math.cos(a) * r, 70 + Math.sin(a * 0.9) * r * 0.9], Math.cos(a) > 0 ? -1 : 1];
}
function cbPlayerPos(p, t) {
  const k = p.k;
  if (k < 6) { const q = ((hash(k, 3, 71) + t * (0.035 + hash(k, 4, 71) * 0.02)) % 1), u = q < 0.5 ? q * 2 : 2 - q * 2, along = 32 + u * 72, lane = 36.5 + (k % 2) * 1.5; let dy = 0; const hq = (t * 0.27 + k * 0.37) % 1; if (hq < 0.07) dy = -Math.round(Math.sin(hq / 0.07 * Math.PI) * 3); return { ij: k % 2 ? [lane, along] : [along, lane], dy, face: (k % 2 ? 1 : -1) * (q < 0.5 ? 1 : -1), walk: 1 + k }; }
  if (k < 10) { const spots = [[36, 30], [30, 37], [40, 34], [34, 41]], [i, j] = spots[k - 6]; let dy = 0; if (k % 2) { const hq = (t * 1.1 + k * 0.13) % 1; if (hq < 0.16) dy = -Math.round(Math.sin(hq / 0.16 * Math.PI) * 3); } return { ij: [i, j], dy, face: i > j ? -1 : 1, walk: 0 }; }
  if (k === 10) return { ij: [80, 82], dy: 0, face: Math.floor(t * 2.5) % 2 ? 1 : -1, walk: 0 };
  const a = t * 0.05 + k; return { ij: [58 + Math.cos(a) * 12, 84 + Math.sin(a) * 8], dy: 0, face: Math.cos(a) > 0 ? -1 : 1, walk: 1 + k };
}
function frameC(F, t, lights, L, o) {
  DIR = 'B';
  for (let k = 0; k < CHIMS.length; k++) if (k % 2 === 0 || C_SPARK.some((c) => c[0] === CHIMS[k][0])) smoke(CHIMS[k][0], CHIMS[k][1], t, k, 12);
  for (const [sx, sy] of C_SPARK) for (let k = 0; k < 7; k++) { const q = (t * 0.7 + k / 7) % 1, x = sx + Math.round(Math.sin(k * 3 + t * 4) * 2 + q * 4), y = sy - Math.round(q * 20); put(x, y, 1 - q * 0.4, M_LOOT, 1); }
  rainFx(F, t, 140, (x, y) => { const [i, j] = isoInv(x, y); return cZone(i, j) >= 1 && cZone(i, j) <= 3; });
  // everyone on the map, sorted by depth (i + j); hidden where a nearer building stands
  const people = [];
  for (const w of C_WALK.length ? CB_FOLK : []) { const [[i, j], f] = cbFolkPos(w, t); people.push({ i, j, f, walk: 1 + w.k * 0.3, K: NPC[w.kind], o: { lantern: w.lantern, crate: w.crate, lights } }); }
  for (const [i, j, kind] of CB_IDLE) people.push({ i, j, f: i > j ? -1 : 1, walk: 0, K: NPC[kind], o: {} });
  for (const p of CB_PLAYERS) { const q = cbPlayerPos(p, t); people.push({ i: q.ij[0], j: q.ij[1], f: q.face, walk: q.walk, dy: q.dy, player: p }); }
  { const qq = (t % 7) / 7; if (qq < 0.75) { const f = qq / 0.75, i = lerp(42, 34, f), j = lerp(42, 34, f); people.push({ i, j, f: 1, walk: 1, player: { name: PORTAL_RUNNER.name, cls: PORTAL_RUNNER.cls, rar: PORTAL_RUNNER.rar, k: 99 }, z: f > 0.6 ? (f - 0.6) * 6 : 0, fade: f > 0.85 }); } }
  people.sort((a, b) => a.i + a.j - (b.i + b.j));
  const heads = [];
  for (const pe of people) {
    const [x0, y0] = isoP(pe.i, pe.j, pe.z || 0), x = Math.round(x0), y = Math.round(y0), d = pe.i + pe.j;
    if (x < 2 || y < 14 || x >= W - 4 || y >= H) continue;
    const save = []; for (let yy = y - 16; yy <= y + 2; yy++) for (let xx = x - 5; xx <= x + 6; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const k = yy * W + xx; save.push([k, F.V[k], F.M[k], F.E[k], F.T[k], F.G[k]]); }
    mulEllipse(x + 0.5, y + 0.8, pe.player ? 4 : 3, 1.3, pe.player ? 0.7 : 0.55);
    TAG = pe.player ? 50 : 40;
    if (pe.player) playerFig(x, y + (pe.dy || 0), pe.player, t, pe.walk, pe.f, 'big'); else npcB(x, y, pe.K, t, pe.walk, pe.f, pe.o);
    TAG = 0;
    let vis = true;
    for (const [k, v, m, e, tg, g] of save) if (L.DEP[k] > d + 2) { F.V[k] = v; F.M[k] = m; F.E[k] = e; F.T[k] = tg; F.G[k] = g; if (k === (y - 6) * W + x) vis = false; }
    if (pe.player && vis) { heads.push({ p: pe.player, x: x + 1, y: y - 11 + (pe.dy || 0), foot: y }); lights.push(playerLight(x, y, pe.player, true, 0.5)); }
  }
  outline(F);
  // UI: the hovered building, its signs, the players' names (nearest first, decluttered), one chat bubble
  const hot = o.hover === undefined ? 'training' : o.hover, hk = C_SPOTS.findIndex((s) => s.id === hot) + 1;
  if (hk) halo(L, hk, t, hot === 'portal' ? M_DANGER : M_LOOT);
  const taken = [];
  for (const sp of C_SPOTS) {
    if (sp.kind === 'gate') { const p = isoP(32, 32, 0), w = measure(sp.name, 'tiny') + 6; plaque(sp.name, p[0], p[1] + 3, { hot: hot === 'portal', red: true }); taken.push([p[0] - w / 2, p[1] + 3, w, 8]); continue; }
    const plot = sp.kind === 'plot', plan = plot && !sp.lv && !C_ALL_BUILT, [tx, ty] = sp.top, x = Math.round(tx - 5), y = Math.round(ty - 12), on = sp.id === hot;
    shadowU(x, y, 11, 11, { k: 0.5, r: 2, dx: 1, dy: 2 });
    rectI(x, y, 11, 11, P.void); rectI(x + 1, y + 1, 9, 9, on ? P.u4 : plan ? P.u5 : P.u2); rectI(x + 1, y + 1, 9, 1, on ? P.u6 : P.u3);
    sprite(x + 2, y + 2, MARK[sp.mark], plan ? { O: 'u2', Y: 'u3', X: 'u3', M: 'u2', u: 'u3' } : { O: on ? 'moon' : 'u6', Y: 'gold', X: 'arcane', M: 'moon', u: 'u4' });
    putI(x + 5, y + 11, P.void); putI(x + 5, y + 12, P.void);
    if (plot) for (let k = 0; k < 3; k++) { putI(x + 1 + k * 3, y + 13, P.void); putI(x + 2 + k * 3, y + 13, k < (C_ALL_BUILT ? Math.max(1, sp.lv) : sp.lv) ? P.gold : P.u2); putI(x + 3 + k * 3, y + 13, P.void); }
    taken.push([x - 1, y - 1, 13, 16]);
    if (on) { const [px, pw] = plaque(sp.name, tx, y - 10, { hot: true, pips: plot ? sp.lv : null }); taken.push([px, y - 10, pw, 8]); }
  }
  const c = o.chat === false ? null : chatAt(t), spk = c ? CB_PLAYERS[c.p] : null;
  if (!o.noNames) heads.slice().sort((a, b) => b.foot - a.foot).forEach((h) => { if (spk && h.p === spk) return; const w = measure(h.p.name, 'tiny') + 2, r = [h.x - w / 2, h.y - 7, w, 8]; if (taken.some((q) => r[0] < q[0] + q[2] && q[0] < r[0] + r[2] && r[1] < q[1] + q[3] && q[1] < r[1] + r[3])) return; taken.push(r); nameTag(h.x, h.y + 1, h.p); });
  if (c) { const h = heads.find((q) => q.p === spk); if (h) chatBubble(h.x, h.y - 6, c.line, 'B', h.p, t - c.s); }
  text('Ravenhold', 4, 3, 'tiny', P.u6, { shadow: P.void });
  const hs = C_SPOTS[hk - 1];
  if (hs && hs.lot && !o.noTip) {
    // the tooltip docks in the bottom corner on the hovered building's side, over the night outside the town: never
    // near the building or the pointer, so it never covers the town (Paweł, 2026-12-01)
    const lines = C_TIPS[hs.id] || [[hs.name, P.u6]], tw = Math.max(measure(hs.name.toUpperCase(), 'silkb', 1), ...lines.map(([l]) => measure(l, 'tiny'))) + 14, th = 16 + lines.length * 7;
    const right = hs.lot[0] !== 8; tipBox(right ? W - tw - 4 : 4, H - th - 4, hs.name, lines, {});
  }
}
const C_TIPS = {
  training: [['Level 1: Attack +10%.', P.u5], ['Upgrade: Attack +18%.', P.u6], ['600 gold and 14 Souls, 15 min', P.gold]],
  forge: [['Melts loot you do not need into Souls.', P.u6], ['Rerolls one stat of an item for gold.', P.u6]],
  appraiser: [['Reveals what unknown items do.', P.u6], ['Epic and legendary loot drops unknown.', P.u6], ['Costs gold.', P.u6]],
};
MOCKS.Cbuilt = (t, o) => { C_ALL_BUILT = true; try { return runMock('Cb', buildC, frameC, t, { hover: null, noTip: true, ...o }); } finally { C_ALL_BUILT = false; } };
