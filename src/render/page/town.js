// ===========================================================================
// Ravenhold at night: top-down 3/4 town (SNES jRPG angle) on the 640x360 grid.
// Layout from the UI inventory §6, halved. The static town is a cached, lit layer with its
// static lights baked into a light map (F.LM); life, fire, the vortex and the UI go on top each frame.
// ===========================================================================
const TW = { ew: [[69, 10], [131, 12], [191, 9]], ns: [[68, 10], [265, 10]], ave: [157, 20], plaza: [116, 79, 102, 52], court: [131, 52, 72, 17] };
const SPOTS = [
  { id: 'portal', name: 'Defiled Cathedral', kind: 'gate', box: [134, 0, 66, 63], line: 'Purge what woke below', lines: ['Click: start a run in the dungeon.', 'Getting there takes {travel} min of tonight.'] },   // the way down (#210; was the Dungeon Portal)
  { id: 'appraiser', name: 'Appraiser', kind: 'service', box: [2, 0, 65, 69], line: 'Identifies unknown items', lines: ['Reveals what unknown items do.', 'Epic and legendary loot drops unknown.', 'Costs gold.'], sign: [34, 70], mark: 'eye' },
  { id: 'library', name: 'Library', kind: 'plot', lv: 1, box: [82, 5, 38, 64], sign: [100, 70], mark: 'book' },
  { id: 'auction', name: 'Auction House', kind: 'service', box: [216, 0, 50, 69], line: 'Sells loot for real money', lines: ['Sells loot for real-life dollars.', 'Paid tomorrow morning: spend it', 'in the Shop app on your phone.'], sign: [241, 70], mark: 'gavel' },
  { id: 'treasury', name: 'Treasury', kind: 'plot', lv: 0, box: [276, 15, 56, 54], sign: [304, 70], mark: 'coin' },
  { id: 'merchant', name: 'Merchant', kind: 'service', box: [199, 81, 65, 49], line: 'Buys loot for gold', lines: ['Buys your loot for gold, paid at once.', 'Gambles: gold for a random item', 'of the slot you pick.'], sign: [242, 132], mark: 'scales' },
  { id: 'training', name: 'Training Grounds', kind: 'plot', lv: 1, box: [79, 143, 77, 47], sign: [117, 192], mark: 'swords' },
  { id: 'forge', name: 'Salvage Forge', kind: 'service', box: [178, 132, 86, 58], line: 'Melts gear into Souls', lines: ['Melts loot you do not need into Souls.', 'Rerolls one stat of an item for gold.'], sign: [221, 192], mark: 'anvil' },
  { id: 'inn', name: 'Inn', kind: 'plot', lv: 1, box: [276, 134, 56, 56], sign: [304, 192], mark: 'tankard' },
];
// the build's city (src/data/city.ts): gold and Souls (were scraps) per level
const BUILD = {
  training: { name: 'Training Grounds', fx: (l) => `Attack +${[0, 10, 18, 25][l]}%`, cost: [[250, 6], [600, 14], [1300, 26]] },
  inn: { name: 'Inn', fx: (l) => `Max HP +${[0, 10, 18, 25][l]}%`, cost: [[250, 6], [600, 14], [1300, 26]] },
  library: { name: 'Library', fx: (l) => `Cooldowns -${[0, 8, 15, 22][l]}%`, cost: [[350, 8], [800, 18], [1600, 32]] },
  treasury: { name: 'Treasury', fx: (l) => `Bag +${l * 2} slots`, cost: [[400, 10], [900, 20], [1800, 36]] },
};
const MARK = {
  eye: ['.......', '..OOO..', '.O.X.O.', 'O.XXX.O', '.O.X.O.', '..OOO..', '.......'],
  book: ['.......', 'OOO.OOO', 'OuO.OuO', 'OOO.OOO', 'OuO.OuO', 'OOOOOOO', '.......'],
  gavel: ['OOO....', 'OOOO...', '.OOOO..', '..O.O..', '....O..', '.....O.', '.OOOOOO'],
  coin: ['..OOO..', '.OYYYO.', 'OYOOOYO', 'OYO.OYO', 'OYOOOYO', '.OYYYO.', '..OOO..'],
  scales: ['...O...', 'OOOOOOO', 'O..O..O', 'O..O..O', 'OO.O.OO', '...O...', '..OOO..'],
  swords: ['M.....M', '.M...M.', '..M.M..', '...M...', '..M.M..', 'OO...OO', 'O.....O'],
  anvil: ['.......', 'OOOOOO.', '.OOOOOO', '..OOO..', '..OOO..', '.OOOOO.', '.......'],
  tankard: ['OOOOO..', 'OYYYO..', 'O...OO.', 'O...O.O', 'O...OO.', 'O...O..', 'OOOOO..'],
};


// ---------------------------------------------------------------- light map
const TLIGHTS = [];
function tl(x, y, r, i, c) { TLIGHTS.push({ x, y, r, i, c }); }
const WARMC = [1.25, 0.95, 0.62], VIOLETC = [0.95, 0.65, 1.5], COLDC = [0.7, 0.85, 1.3], FIREC = [1.35, 0.85, 0.5];
function bakeLM(L) {
  L.LM = new Float32Array(W * H * 3);
  for (const l of TLIGHTS) {
    const c = l.c, s = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, n = [c[0] / s, c[1] / s, c[2] / s];
    for (let y = Math.max(0, Math.floor(l.y - l.r)); y < Math.min(H, l.y + l.r); y++) for (let x = Math.max(0, Math.floor(l.x - l.r)); x < Math.min(W, l.x + l.r); x++) {
      const d = Math.hypot(x + 0.5 - l.x, (y + 0.5 - l.y) * 1.15); if (d >= l.r) continue;
      const f = (1 - d / l.r) ** 2 * l.i * 1.35, k = (y * W + x) * 3; L.LM[k] += n[0] * f; L.LM[k + 1] += n[1] * f; L.LM[k + 2] += n[2] * f;
    }
  }
}
const CHIMS = [];

// ---------------------------------------------------------------- ground: grass, worn dirt, cobbled streets with ragged edges, paved plaza and court
function paintGround() {
  const streets = [...TW.ew.map(([y, h]) => [-20, y, W + 40, h]), ...TW.ns.map(([x, w]) => [x, 10, w, H + 20]), [TW.ave[0], 131, TW.ave[1], H + 20]];
  const sdist = (x, y, r) => Math.min(x - r[0] + 0.5, r[0] + r[2] - 0.5 - x, y - r[1] + 0.5, r[1] + r[3] - 0.5 - y);
  const plaza = masonry(TW.plaza[0], TW.plaza[1], TW.plaza[2], TW.plaza[3], 77, { hmin: 4, hmax: 5, lmin: 6, lmax: 11, joint: 0.22, hi: 0.09, vary: 0.14, bridge: 0.1 });
  const court = masonry(TW.court[0], TW.court[1], TW.court[2], TW.court[3], 78, { hmin: 4, hmax: 5, lmin: 5, lmax: 9, joint: 0.22, hi: 0.09, bridge: 0.1 });
  DXV = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = (fbm(x * 0.35, y * 0.35, 82) - 0.5) * 3.4;
    let ds = -99; for (const r of streets) ds = Math.max(ds, sdist(x, y, r));
    const dp = sdist(x, y, TW.plaza) + n * 0.3, dc = sdist(x, y, TW.court) + n * 0.3;
    if (dp > 0 || dc > 0) {
      const P = dp > 0, d = (P ? plaza : court)(x, y);
      if (d < -0.07 && fbm(x * 0.25, y * 0.25, 86) > 0.62) { put(x, y, 0.3, M_MOSS, 0); continue; }
      put(x, y, (P ? 0.54 : 0.46) + d + 0.08 * (fbm(x * 0.1, y * 0.1, 87) - 0.5), P ? M_UMBER : M_STONE, 0);
      continue;
    }
    if (ds + n > 0) {
      const c = cobbleV(x, y, 0.29 + 0.06 * (fbm(x * 0.05, y * 0.05, 88) - 0.5), 5, 4);
      if (c >= 0) put(x, y, c, M_STONE, 0);
      else if (fbm(x * 0.2, y * 0.2, 85) > 0.63 || ds + n < 1.2) put(x, y, 0.26, M_MOSS, 0);
      else put(x, y, 0.18, M_STONE, 0);
      continue;
    }
    if (ds + n > -2.2 + 1.6 * fbm(x * 0.3, y * 0.3, 84)) { put(x, y, dirtV(x, y), M_UMBER, 0); continue; }
    put(x, y, grassV(x, y), M_MOSS, 0);
  }
  // the cliff along the top: boulders, a grass lip, a dark foot
  DXV = 5;
  for (let x = 0; x < W; x++) {
    const edge = 10 + Math.round(2.5 * fbm(x * 0.12, 3, 61)), lip = 1 + Math.round(2 * fbm(x * 0.3, 0, 63));
    for (let y = 0; y <= edge; y++) {
      if (y < lip) { put(x, y, grassV(x, y) + 0.08, M_MOSS, 0); continue; }
      put(x, y, rockV(x, y, 0.27, 8, 5) * (y === edge ? 0.45 : y === lip ? 0.8 : 1), M_STONE, 0);
    }
  }
  DXV = 0;
}
function brazier(bx, by) {
  const d = DXV; DXV = 4;
  for (let i = -2; i <= 2; i++) { put(bx + i, by, i === -2 ? 0.58 : 0.46 - i * 0.05, M_STONE, 0); if (Math.abs(i) < 2) put(bx + i, by + 1, 0.26 - i * 0.04, M_STONE, 0); }
  put(bx - 1, by + 2, 0.32, M_STONE, 0); put(bx + 1, by + 2, 0.22, M_STONE, 0); put(bx - 2, by + 3, 0.3, M_STONE, 0); put(bx + 2, by + 3, 0.18, M_STONE, 0); put(bx, by + 3, 0.22, M_STONE, 0);
  DXV = d;
}
function lampPost(lx, ly) {
  const d = DXV; DXV = 7;
  put(lx - 1, ly, 0.4, M_STONE, 0); put(lx, ly, 0.34, M_STONE, 0); put(lx + 1, ly, 0.22, M_STONE, 0);
  for (let j = 1; j < 7; j++) put(lx, ly - j, j === 6 ? 0.5 : 0.36 - (j & 1) * 0.04, M_STONE, 0);
  DXV = d;
}
function cart(x, y) {
  const d = DXV; DXV = 5;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) put(x + i, y + j, j === 0 ? 0.62 - i * 0.02 : j === 3 ? 0.2 : 0.42 - (i % 3 === 0 ? 0.1 : 0), M_UMBER, 0);
  for (let i = 0; i < 9; i++) { const h = hash(x + i, y, 5); if (h > 0.3) put(x + 1 + i, y - 1, 0.7, h > 0.7 ? M_LOOT : M_UMBER, 0); }
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const e = Math.hypot(i - 2, j - 2); if (e > 2.5) continue; put(x + 2 + i, y + 3 + j, e > 1.6 ? 0.46 - (i + j) * 0.03 : e < 0.7 ? 0.5 : (i + j) % 2 ? 0.08 : 0.3, M_UMBER, 0); }
  line(x + 11, y + 1, x + 15, y + 3, 0.4, M_UMBER, 0);
  DXV = d;
}
function skull(x, y, v = 0.82) {
  ['.ooo.', 'ooooo', 'oxoxo', '.ooo.', '.o.o.'].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'o') put(x + i, y + j, v - i * 0.06 - (j === 4 ? 0.2 : 0), M_UMBER, 0); else if (c === 'x') put(x + i, y + j, 0.04, M_DUSK, 0); }));
}
function grave(x, y, kind) {
  const d = DXV; DXV = 5;
  for (let i = -1; i <= 5; i++) { put(x + i, y + 7, dirtV(x + i, y + 7, 0.3), M_UMBER, 0); put(x + i, y + 8, dirtV(x + i, y + 8, 0.2), M_UMBER, 0); }
  if (kind) { for (let j = 0; j < 7; j++) put(x + 2, y + j, 0.5 - j * 0.02, M_STONE, 0); for (let i = 0; i < 5; i++) put(x + i, y + 2, i === 4 ? 0.3 : 0.56, M_STONE, 0); put(x + 3, y + 3, 0.22, M_STONE, 0); }
  else ['.ooo.', 'ooooo', 'ooooo', 'ooooo', 'ooooo', 'ooooo', 'mmmmm'].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'o') put(x + i, y + j, 0.56 - i * 0.07 + (j === 0 ? 0.06 : 0) - (i === 2 && j > 1 && j < 5 ? 0.14 : 0), M_STONE, 0); else if (c === 'm') put(x + i, y + j, 0.32, M_MOSS, 0); }));
  DXV = d;
}
function banner(x, y, len, mat, emblem) { // hanging cloth, three columns of folds, a swallowtail
  for (let j = 0; j < len; j++) for (let i = 0; i < 3; i++) { if (j === len - 1 && i === 1) continue; put(x + i, y + j, [0.56, 0.44, 0.3][i] + (j === 0 ? 0.1 : 0), mat, 0); }
  if (emblem) put(x + 1, y + 3, 0.95, emblem, 1);
}


// ---------------------------------------------------------------- the buildings
// The cathedral (#210; it replaced the Dungeon Portal): the Church's great west front under the angel's ribs, the way
// down into its crypt. Dark and menacing: soot-black stone streaked by the rain, two towers whose spires run off the
// top of the map, a steep gable with the broken halo, a rose window and lancets glowing crimson like the fallen
// angels' eyes, a deep pointed portal of three orders round iron-bound doors (they open, town.js townLife, when the
// party goes in), buttresses with pinnacles, gargoyles, worn steps, graves either side, fire bowls.
const CATH = { cx: 167, door: [160, 174, 40, 54] };   // the great doors' box (x0, x1, top, sill)
const CRIMSONC = [1.7, 0.45, 0.55];
function cathArch(x, y, cx, hw, spring, bot) {   // inside a pointed (equilateral) arch: springing at y spring, its foot at bot
  const d = Math.abs(x + 0.5 - cx); if (d > hw || y > bot) return false;
  if (y >= spring) return true;
  const c = x + 0.5 < cx ? cx + hw : cx - hw, q = (2 * hw) ** 2 - (x + 0.5 - c) ** 2;
  return q > 0 && y + 0.5 >= spring - Math.sqrt(q) * 0.62;
}
function cathLancet(cx, top, bot, hw, glow) {   // a tall pointed window: crimson glass, a mullion, a stone frame
  for (let y = top - 1; y <= bot + 1; y++) for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
    const inn = cathArch(x, y, cx + 0.5, hw, top + hw + 1, bot), out = cathArch(x, y, cx + 0.5, hw + 1, top + hw + 1, bot + 1);
    if (inn) put(x, y, (x === Math.round(cx) && hw > 1 ? 0.12 : glow * (0.75 + 0.25 * hash(x, y >> 1, 811))) , x === Math.round(cx) && hw > 1 ? M_STONE : M_DANGER, x === Math.round(cx) && hw > 1 ? 0 : 1);
    else if (out) put(x, y, x < cx ? 0.5 : 0.26, M_STONE, 0);
  }
}
function cathPinnacle(x, y, h) {   // a buttress's pinnacle: a stone needle with crockets
  for (let j = 0; j < h; j++) { const w = j < h - 3 ? 1 : 0; for (let i = -w; i <= w; i++) put(x + i, y - j, i < 0 ? 0.46 : i > 0 ? 0.18 : 0.32, M_STONE, 0); if (j % 3 === 1 && j < h - 2) { put(x - 2, y - j, 0.4, M_STONE, 0); put(x + 2, y - j, 0.16, M_STONE, 0); } }
  put(x, y - h, 0.6, M_STONE, 0);
}
function cathSpire(cx, base, hw, tip) {   // a steep slate spire from the tower's top up past the map's edge: lit on the left
  for (let y = tip; y <= base; y++) {
    const w = hw * (y - tip) / (base - tip);
    for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
      const u = (x + 0.5 - cx) / Math.max(0.6, w), course = (y - tip) % 4 === 0, slate = (x + ((y >> 2) & 1) * 2) % 4 === 0;
      let v = u < -0.15 ? 0.36 : u < 0.2 ? 0.24 : 0.12;
      if (course) v -= 0.08; else if (slate) v -= 0.04;
      if (Math.abs(u) > 0.85) v = u < 0 ? 0.5 : 0.06;   // its edges: the moon on the left, the dark on the right
      put(x, y, v, M_DUSK, 0);
    }
  }
}
function cathGargoyle(x, y, dir) {   // a hunched stone beast on the corner, leaning out
  [[0, 0], [dir, 0], [2 * dir, 0], [dir, -1], [2 * dir, -1], [3 * dir, -1], [3 * dir, 0], [4 * dir, 1], [dir, 1], [0, 1]].forEach(([i, j], k) => put(x + i, y + j, k < 3 ? 0.36 : k === 5 ? 0.5 : 0.22, M_STONE, 0));
  put(x + 3 * dir, y - 1, 0.7, M_DANGER, 1);   // an ember in its eye
}
function bCathedral() {
  const { cx } = CATH, sd = 913;
  DXV = 14;
  // the nave's steep roof, running back from the gable: dark slate, seen from above between the towers
  frontGable(150, -10, 35, 12, 14, { mat: M_DUSK, v: 0.26, shade: true, tw: 3 });
  // the towers, each a tall shaft of stone; their spires (steep slate cones) run off the top of the map
  for (const [x0, flip] of [[136, 0], [184, 1]]) {
    facade(x0, 12, 15, 43, { mat: M_STONE, v: 0.36, sd: sd + x0, eave: 1, side: 0.2, m: { hmin: 3, hmax: 4, lmin: 3, lmax: 6, joint: 0.18, hi: 0.1 } });
    cathSpire(x0 + 7, 9, 8, -26);
    for (let x = x0 - 1; x <= x0 + 15; x++) { put(x, 11, 0.6 - (x - x0) * 0.02, M_STONE, 0); put(x, 12, 0.16, M_STONE, 0); if ((x - x0) % 3 === 0) { put(x, 10, 0.54, M_STONE, 0); put(x, 9, 0.46, M_STONE, 0); } }   // the parapet's merlons
    cathLancet(x0 + 7, 15, 28, 2, 0.85);   // the belfry's lancet
    cathLancet(x0 + 7, 34, 46, 1, 0.7);
    for (let y = 30; y <= 31; y++) for (let x = x0; x < x0 + 15; x++) put(x, y, y === 30 ? 0.52 - (x - x0) * 0.015 : 0.14, M_STONE, 0);   // a string course
    for (let y = 12; y < 55; y++) { put(x0, y, 0.62, M_STONE, 0); put(x0 + 14, y, 0.12, M_STONE, 0); }   // the lit corner, the shaded one
    cathGargoyle(flip ? x0 + 15 : x0 - 1, 14, flip ? 1 : -1);
  }
  // the west front between them
  facade(151, 20, 33, 35, { mat: M_STONE, v: 0.34, sd: sd + 3, eave: 0, side: 0.12, m: { hmin: 3, hmax: 4, lmin: 4, lmax: 7, joint: 0.18, hi: 0.1 } });
  frontGable(150, 6, 35, 4, 12, { mat: M_STONE, v: 0.36, shade: false, tw: 4 });   // the gable's stone face
  for (let x = 150; x <= 184; x++) { const ax = Math.abs(x - cx), y = Math.round(6 + 4 + (12 * ax) / 17.5); put(x, y, 0.5, M_STONE, 0); put(x, y + 1, 0.16, M_STONE, 0); }   // its coping
  brokenHalo(cx + 0.5, 12.5, 3, 0.9, M_UMBER, 0, { spark: true });   // the Church's sign on the gable
  // the rose window: tracery round a crimson eye
  for (let y = 18; y <= 34; y++) for (let x = 158; x <= 176; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - 26, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d < 6.6) { const spoke = Math.abs(((a / (Math.PI / 6)) % 1 + 1) % 1 - 0.5) > 0.4, hub = d < 1.8;
      put(x, y, hub ? 0.95 : spoke || (d > 4 && d < 4.8) ? 0.14 : 0.6 + 0.35 * (1 - d / 6.6), hub ? M_DANGER : spoke || (d > 4 && d < 4.8) ? M_STONE : (Math.round(a * 1.9) & 1 ? M_DANGER : M_MAGIC), hub || !(spoke || (d > 4 && d < 4.8)) ? 1 : 0); }
    else if (d < 8.2) put(x, y, (d < 7.4 ? 0.56 : 0.22) + (dx < 0 ? 0.06 : -0.1), M_STONE, 0);
  }
  // the great portal: three orders of voussoirs stepping in to the doors, the tympanum with the halo, the doors shut
  const [dx0, dx1, dtop, sill] = CATH.door;
  for (let order = 3; order >= 0; order--) {
    const hw = 7 + order * 2;
    for (let y = dtop - 12; y <= sill; y++) for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
      if (!cathArch(x, y, cx, hw, 44 - order, sill) || (order > 0 && cathArch(x, y, cx, hw - 2, 44 - order + 1, sill))) continue;
      if (order === 0) continue;
      const joint = y >= 44 - order ? (y - 44) % 4 === 0 : ((x + y * 2) % 5 === 0);
      put(x, y, joint ? 0.12 : 0.24 + order * 0.07 + (x < cx ? 0.06 : -0.08), M_STONE, 0);
    }
  }
  for (let y = dtop - 10; y < dtop + 2; y++) for (let x = dx0; x < dx1; x++) if (cathArch(x, y, cx, 7, 44, sill)) put(x, y, 0.2 + (hash(x, y, 917) - 0.5) * 0.05, M_STONE, 0);   // the tympanum
  brokenHalo(cx + 0.5, dtop - 4.5, 2.5, 0.7, M_UMBER, 0, {});
  cathDoors(0, 0);
  // buttresses at the front's corners, a pinnacle on each
  for (const bx of [150, 182]) {
    for (let y = 22; y <= 55; y++) for (let i = 0; i < 3; i++) put(bx + i, y, (i === 0 ? 0.44 : i === 1 ? 0.3 : 0.16) - (y - 22) * 0.002 - ((y + bx) % 5 === 0 ? 0.08 : 0), M_STONE, 0);
    for (let y = 36; y <= 37; y++) for (let i = -1; i < 4; i++) put(bx + i, y, y === 36 ? 0.5 : 0.12, M_STONE, 0);   // its set-off
    cathPinnacle(bx + 1, 21, 9);
  }
  // the steps, worn in the middle; braziers (fire bowls) at their foot, graves either side
  DXV = 1;
  for (let k = 0; k < 4; k++) for (let x = 146 - k * 3; x <= 188 + k * 3; x++) {
    const wear = Math.max(0, 1 - Math.abs(x - cx) / 12) * 0.07, jt = hash(Math.floor((x + k * 3) / 6), k, 919) < 0.2 || (x + k * 3) % 6 === 0;
    put(x, 55 + k * 2, 0.42 - k * 0.03 + wear - (jt ? 0.13 : 0) + 0.04 * (GR(x, k) - 0.5) - (x - 146) * 0.0012, M_STONE, 0);
    put(x, 56 + k * 2, 0.18 - (x > cx ? 0.04 : 0), M_STONE, 0);
  }
  for (const [x, y] of [[148, 56], [185, 58], [151, 60], [182, 60]]) { put(x, y, 0.28, M_MOSS, 0); put(x + 1, y, 0.2, M_MOSS, 0); }
  grave(127, 40, 0); grave(122, 48, 1); grave(204, 41, 1); grave(209, 49, 0);
  brazier(141, 53); brazier(193, 53);
  DXV = 0;
  tl(cx, 26, 40, 0.75, CRIMSONC); tl(143, 22, 18, 0.55, CRIMSONC); tl(191, 22, 18, 0.55, CRIMSONC); tl(143, 40, 12, 0.4, CRIMSONC); tl(191, 40, 12, 0.4, CRIMSONC); tl(141, 51, 24, 0.6, FIREC); tl(193, 51, 24, 0.6, FIREC);
}
// the great doors: two iron-bound oak leaves under the tympanum; open (0 to 1) swings them in, narrower and darker,
// showing the nave's dark with its far candles and the crimson glow of the altar
function cathDoors(open, t, lights) {
  const { cx } = CATH, [dx0, dx1, , sill] = CATH.door, top = 44 - 7 * 0.62 * Math.sqrt(3) | 0;
  for (let y = 30; y <= sill; y++) for (let x = dx0; x < dx1; x++) {
    if (!cathArch(x, y, cx, 7, 44, sill) || y < CATH.door[2] - 1) continue;
    let v = 0.03 + 0.05 * open * clamp((y - 44) / 10), m = M_DUSK, e = 0;   // the nave's dark
    if (open > 0.15) {
      if (Math.abs(x + 0.5 - cx) < 1.5 && y > 44 && y < 50) { v = 0.5 * open; m = M_DANGER; e = 1; }   // the altar's glow, far down the nave
      else if ((x === cx - 4 || x === cx + 3) && y === 47) { v = 0.9 * open; m = M_LOOT; e = 1; }   // two candles
    }
    put(x, y, v, m, e);
  }
  const w = Math.max(1, Math.round(7 * (1 - 0.86 * open))), dark = 1 - 0.4 * open;
  for (const side of [-1, 1]) for (let i = 0; i < w; i++) {
    const x = side < 0 ? dx0 + i : dx1 - 1 - i, u = i / Math.max(1, w - 1), plank = Math.floor(u * 3) !== Math.floor(((i + 1) / Math.max(1, w - 1)) * 3) && i < w - 1;
    for (let y = CATH.door[2] - 1; y <= sill; y++) {
      if (!cathArch(x, y, cx, 7, 44, sill)) continue;
      const strap = y === 46 || y === 51 || y === 42;
      put(x, y, (strap ? 0.62 : plank ? 0.14 : 0.34 + 0.06 * hash(Math.floor(u * 3), side, 921) + (i === 0 ? 0.08 : 0)) * dark, strap ? M_STONE : M_UMBER, 0);
    }
    if (i === w - 1) for (const y of [43, 48, 53]) put(x, y, 0.6 * dark, M_STONE, 0);   // studs at the meeting edge
  }
  if (open > 0 && lights) { lights.push({ x: cx, y: 48, r: 26, i: 0.7 * open, c: CRIMSONC }); lights.push({ x: cx, y: sill + 3, r: 18, i: 0.4 * open, c: WARMC }); }
  void top; void t;
}
// Treasury, level 0: cleared ground with ragged edges, stakes and string, a work lamp, a notice board; the vault door
// leaning in a timber frame, gold-banded strongboxes, dressed stone blocks, iron bars, a sand pile, a barrow
function bTreasury0() {
  DXV = 0;
  for (let y = 16; y < 69; y++) for (let x = 276; x < 334; x++) {
    const d = Math.min(x - 276, 333 - x, y - 16, 68 - y) + 5 * (fbm(x * 0.18, y * 0.18, 91) - 0.5); if (d < 0.5) continue;
    let v = dirtV(x, y, 0.28); if (Math.abs(y - 63 + (x - 276) * 0.05) < 0.6 || Math.abs(y - 60 + (x - 276) * 0.05) < 0.6) v -= 0.08;
    put(x, y, v, M_UMBER, 0);
  }
  const sx0 = 284, sy0 = 30, sx1 = 324, sy1 = 62;
  for (let x = sx0; x <= sx1; x++) if (x % 3) { put(x, sy0, 0.62, M_UMBER, 0); put(x, sy1, 0.62, M_UMBER, 0); }
  for (let y = sy0; y <= sy1; y++) if (y % 3) { put(sx0, y, 0.62, M_UMBER, 0); put(sx1, y, 0.62, M_UMBER, 0); }
  DXV = 4;
  for (const [x, y] of [[sx0, sy0], [sx1, sy0], [sx0, sy1], [sx1, sy1], [304, sy0], [304, sy1]]) { for (let j = -3; j <= 0; j++) put(x, y + j, j === -3 ? 0.8 : 0.66, M_UMBER, 0); }
  // sand pile and barrow
  for (let y = 54; y <= 60; y++) for (let x = 290; x <= 304; x++) { const e = Math.hypot((x + 0.5 - 297) / 7, (y + 0.5 - 60) / 6); if (e < 1 && y <= 60) put(x, y, 0.72 - 0.25 * ((x - 297) / 7) - 0.15 * ((y - 55) / 5) + (hash(x >> 1, y, 3) > 0.8 ? 0.06 : 0), M_UMBER, 0); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 7 - j; i++) put(307 + i + j, 57 + j, j === 0 ? 0.54 : 0.34 - i * 0.02, M_STONE, 0);
  put(309, 60, 0.4, M_UMBER, 0); put(310, 61, 0.2, M_UMBER, 0); line(314, 57, 318, 59, 0.5, M_UMBER, 0);
  // the vault door in its frame
  DXV = 9;
  for (let y = 31; y <= 51; y++) { put(296, y, 0.52, M_UMBER, 0); put(297, y, 0.3, M_UMBER, 0); put(312, y, 0.46, M_UMBER, 0); put(313, y, 0.26, M_UMBER, 0); }
  for (let x = 295; x <= 314; x++) { put(x, 31, 0.6 - (x - 295) * 0.01, M_UMBER, 0); put(x, 32, 0.34, M_UMBER, 0); }
  for (let y = 34; y <= 51; y++) for (let x = 298; x <= 312; x++) {
    const d = Math.hypot(x + 0.5 - 305, y + 0.5 - 43); if (d >= 7.2) continue;
    let v = 0.42 + 0.24 * clamp((305 - x) / 7) - 0.1 * clamp((y - 43) / 7);
    if (d > 6.2) v = 0.3 + 0.2 * clamp((305 - x) / 7); else if (Math.abs(d - 5.4) < 0.5) v = (Math.round(Math.atan2(y - 43, x - 305) * 3) & 1) ? 0.72 : 0.22;
    else if (Math.abs(d - 3.4) < 0.5) v -= 0.18;
    put(x, y, v, M_STONE, 0);
  }
  ellipse(305.5, 43.5, 1.8, 1.8, 0.92, M_LOOT, 0); for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) { put(305 + dx, 43 + dy, 0.86, M_LOOT, 0); }
  // strongboxes with gold bands, dressed stone blocks, iron bars
  DXV = 3;
  for (const [bx, by] of [[285, 49], [291, 52], [284, 55]]) { block(bx, by, 6, 5, 2, { mat: M_UMBER, v: 0.42 }); for (let j = 0; j < 5; j++) put(bx + 2, by + j, j < 2 ? 0.92 : 0.76, M_LOOT, 0); for (let i = 0; i < 6; i++) put(bx + i, by + 3, 0.78 - i * 0.04, M_LOOT, 0); }
  block(317, 41, 6, 4, 2, { v: 0.5 }); block(322, 43, 6, 4, 2, { v: 0.46 }); block(318, 45, 6, 4, 2, { v: 0.54 });
  for (let k = 0; k < 4; k++) line(316, 55 + k, 327, 51 + k, 0.56 + (k & 1) * 0.12, M_STONE, 0);
  // work lamp, notice board
  DXV = 8;
  for (let y = 34; y <= 49; y++) put(281, y, 0.4, M_UMBER, 0); put(282, 34, 0.4, M_UMBER, 0); rect(282, 35, 2, 3, 0.95, M_LOOT, 1);
  for (let y = 59; y <= 66; y++) { put(318, y, 0.38, M_UMBER, 0); put(326, y, 0.3, M_UMBER, 0); }
  for (let y = 55; y <= 60; y++) for (let x = 317; x <= 327; x++) put(x, y, y === 55 ? 0.6 : 0.4 - (x - 317) * 0.01, M_UMBER, 0);
  for (const [px, py] of [[319, 57], [323, 57]]) { put(px, py, 0.86, M_UMBER, 0); put(px + 1, py, 0.8, M_UMBER, 0); put(px, py + 1, 0.7, M_UMBER, 0); put(px + 1, py + 1, 0.66, M_UMBER, 0); }
  DXV = 0;
  tl(283, 37, 26, 0.6, WARMC);
}
// ---- the plots follow the build's levels (0.62). The redesign drew the Library, Training Grounds and Inn at Lv 1
// and the Treasury at Lv 0 (grid doc §9); these add the other Lv 0 plots and the Treasury's vault, from the
// inventory §6 and city.md. Lv 2 and 3 show the Lv 1 building until they are drawn.
let TOWN_LV = null, TOWN_KEY = '';   // the levels the cached layer was built for (null: the page's own scene)
const plotLevel = (id) => (TOWN_LV && TOWN_LV[id] != null ? TOWN_LV[id] : SPOTS.find((s) => s.id === id).lv);
const PLOT_BOARD = {};   // an unbuilt plot's notice board: its mark hangs there
// cleared ground with ragged edges, stakes and string, a work lamp and a notice board (as the Treasury's plot)
function plotGround(id, sd) {
  const [bx, by, bw, bh] = SPOTS.find((s) => s.id === id).box;
  DXV = 0;
  for (let y = by + 1; y < by + bh; y++) for (let x = bx; x < bx + bw + 2; x++) {
    const d = Math.min(x - bx, bx + bw + 1 - x, y - by - 1, by + bh - 1 - y) + 5 * (fbm(x * 0.18, y * 0.18, sd) - 0.5); if (d < 0.5) continue;
    put(x, y, dirtV(x, y, 0.28), M_UMBER, 0);
  }
  const sx0 = bx + 8, sy0 = by + 15, sx1 = bx + bw - 8, sy1 = by + bh - 7, mx = Math.round((sx0 + sx1) / 2);
  for (let x = sx0; x <= sx1; x++) if (x % 3) { put(x, sy0, 0.62, M_UMBER, 0); put(x, sy1, 0.62, M_UMBER, 0); }
  for (let y = sy0; y <= sy1; y++) if (y % 3) { put(sx0, y, 0.62, M_UMBER, 0); put(sx1, y, 0.62, M_UMBER, 0); }
  DXV = 4;
  for (const [x, y] of [[sx0, sy0], [sx1, sy0], [sx0, sy1], [sx1, sy1], [mx, sy0], [mx, sy1]]) for (let j = -3; j <= 0; j++) put(x, y + j, j === -3 ? 0.8 : 0.66, M_UMBER, 0);
  DXV = 8;
  const lx = bx + 5, ly = sy0 + 4;
  for (let y = ly; y <= ly + 15; y++) put(lx, y, 0.4, M_UMBER, 0); put(lx + 1, ly, 0.4, M_UMBER, 0); rect(lx + 1, ly + 1, 2, 3, 0.95, M_LOOT, 1);
  const nx = sx1 - 7, ny = sy1 - 7;
  for (let y = ny + 4; y <= ny + 11; y++) { put(nx + 1, y, 0.38, M_UMBER, 0); put(nx + 9, y, 0.3, M_UMBER, 0); }
  for (let y = ny; y <= ny + 5; y++) for (let x = nx; x <= nx + 10; x++) put(x, y, y === ny ? 0.6 : 0.4 - (x - nx) * 0.01, M_UMBER, 0);
  PLOT_BOARD[id] = [nx + 1, ny + 1];
  DXV = 0;
  tl(lx + 2, ly + 3, 26, 0.6, WARMC);
  return [sx0, sy0];
}
function sandPile(cx, by, rx, ry) {
  for (let y = by - ry; y <= by; y++) for (let x = cx - rx; x <= cx + rx; x++) { const e = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - by) / ry); if (e < 1) put(x, y, 0.72 - 0.25 * ((x - cx) / rx) - 0.15 * ((y - by + ry) / ry) + (hash(x >> 1, y, 3) > 0.8 ? 0.06 : 0), M_UMBER, 0); }
}
function planks(x, y, len, n) { for (let k = 0; k < n; k++) line(x, y + 3 + k, x + len, y + k, 0.5 + (k & 1) * 0.14, M_UMBER, 0); }
// Library, Lv 0: stone, planks, crates of books, scrolls, a lectern under a cloth (a scholar waits on the street)
function bLibrary0() {
  const [a, b] = plotGround('library', 93);
  DXV = 3;
  block(a + 3, b + 26, 6, 4, 2, { v: 0.5 }); block(a + 8, b + 28, 6, 4, 2, { v: 0.46 }); block(a + 4, b + 30, 6, 4, 2, { v: 0.54 });
  planks(a + 3, b + 4, 12, 4);
  for (const [cx, cy] of [[a + 18, b + 6], [a + 25, b + 8], [a + 20, b + 14]]) { crate(cx, cy, 6, 6); for (let i = 1; i < 5; i++) { const m = [M_DANGER, M_MAGIC, M_MOSS, M_LOOT][(i + cx) % 4]; put(cx + i, cy, 0.62, m, 0); put(cx + i, cy + 1, 0.44, m, 0); } }
  for (const [x, y] of [[a + 4, b + 14], [a + 6, b + 16], [a + 3, b + 18]]) { for (let i = 0; i < 5; i++) put(x + i, y, i === 0 || i === 4 ? 0.6 : 0.86, M_UMBER, 0); put(x + 1, y + 1, 0.3, M_UMBER, 0); put(x + 3, y + 1, 0.26, M_UMBER, 0); }
  DXV = 6;
  const lx = a + 27, ly = b + 20;
  for (let j = 0; j < 9; j++) for (let i = -Math.min(j, 4); i <= Math.min(j, 4); i++) put(lx + i, ly + j, 0.42 - i * 0.04 - (j === 8 ? 0.1 : 0) + (hash(i, j, 9) > 0.8 ? 0.06 : 0), M_DUSK, 0);
  put(lx - 2, ly + 9, 0.3, M_UMBER, 0); put(lx + 2, ly + 9, 0.24, M_UMBER, 0);
  DXV = 0;
}
// Training Grounds, Lv 0: logs, fence posts, a straw dummy on its back, a crate of practice swords, a target, sand
function bTraining0() {
  const [a, b] = plotGround('training', 94);
  DXV = 4;
  woodpile(a + 3, b + 3, 10, 6);
  for (let k = 0; k < 3; k++) line(a + 15, b + 5 + k * 2, a + 27, b + 3 + k * 2, 0.58 - k * 0.06, M_UMBER, 0);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) put(a + 32 + i, b + 5 + j, 0.6 - j * 0.12 + (hash(i, j, 4) > 0.7 ? 0.08 : 0), M_LOOT, 0);
  line(a + 35, b + 3, a + 35, b + 9, 0.42, M_UMBER, 0); ellipse(a + 43, b + 6.5, 2, 2, 0.58, M_UMBER, 0);
  crate(a + 5, b + 14, 7, 6); for (const i of [1, 3, 5]) for (let j = 1; j <= 4; j++) put(a + 5 + i, b + 14 - j, j === 4 ? 0.9 : 0.66, M_STONE, 0);
  const tx = a + 19, ty = b + 16;
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i, j); if (d > 3.4) continue; put(tx + i, ty + j, d > 2.4 ? 0.5 : d > 1.3 ? 0.85 : 0.62, d > 2.4 || d <= 1.3 ? M_DANGER : M_UMBER, 0); }
  line(tx + 2, ty + 3, tx + 4, ty + 6, 0.36, M_UMBER, 0);
  sandPile(a + 37, b + 22, 8, 6);
  DXV = 0;
}
// Inn, Lv 0: stacked kegs, planks, a table and benches, the tankard sign leaning, a hay cart
function bInn0() {
  const [a, b] = plotGround('inn', 95);
  DXV = 4;
  barrel(a + 3, b + 3); barrel(a + 8, b + 4);
  barrelSide(a + 3, b + 16); barrelSide(a + 8, b + 16); barrelSide(a + 5, b + 12);
  planks(a + 15, b + 2, 12, 4);
  bench(a + 15, b + 12, 10);
  for (let i = 0; i < 10; i++) { put(a + 15 + i, b + 15, 0.66 - i * 0.02, M_UMBER, 0); put(a + 15 + i, b + 16, 0.48 - i * 0.02, M_UMBER, 0); put(a + 15 + i, b + 17, 0.22, M_UMBER, 0); }
  bench(a + 15, b + 19, 10);
  const sx = a + 11, sy = b + 9;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) put(sx + i, sy + j, i === 0 || j === 0 || i === 5 || j === 5 ? 0.3 : 0.46, M_UMBER, 0);
  for (const [i, j] of [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [4, 3]]) put(sx + i, sy + j, i === 4 ? 0.62 : 0.85 - j * 0.06, M_LOOT, 0);
  cart(a + 25, b + 6); for (let i = 0; i < 9; i++) { const h = 2 + Math.round(1.5 * Math.sin((i + 0.5) / 9 * Math.PI)); for (let j = 0; j < h; j++) put(a + 26 + i, b + 5 - j, 0.5 + 0.1 * (h - j) / h + (hash(i, j, 6) > 0.75 ? 0.1 : 0), M_LOOT, 0); }
  DXV = 0;
}
// the homes and the trees (#224: fewer homes, more room between the buildings)
function bScenery() {
  aojHomes();   // the homes (#224): shacks for people who scrape by, a wayside shrine where the chapel stood (townlore.js)
  DXV = 8;
  tree(63, 40, 5, 38); cypress(3, 34, 13, 3, 39); cypress(331, 128, 12, 3, 36); cypress(117, 128, 11, 3, 37); tree(68, 186, 4, 35);
  DXV = 0;
}
// lantern posts at the street corners (flames animated)
const LANTERNS = [[66, 66], [79, 66], [263, 66], [276, 66], [66, 128], [79, 128], [263, 128], [276, 128], [66, 188], [79, 188], [155, 188], [178, 188], [263, 188], [276, 188]];

function buildTownLayer() {
  TLIGHTS.length = 0; CHIMS.length = 0;
  const L = mkBuf(BA_W, GS_H, true); clearFrame(L); bind(L); CLIP = null; MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  L.BT = new Uint8Array(W * H);
  paintGround();
  // what a draw changed is tagged k: a building's spot (for the hover halo), or 255 for solid work the rain's puddles skip
  const mark = (k, fn) => { const V0 = L.V.slice(), M0 = L.M.slice(), E0 = L.E.slice(); fn(); for (let i = 0; i < W * H; i++) if (L.V[i] !== V0[i] || L.M[i] !== M0[i] || L.E[i] !== E0[i]) L.BT[i] = k; };
  const tagBy = (id, fn) => mark(SPOTS.findIndex((s) => s.id === id) + 1, fn);
  mark(255, plazaSaint);   // the iron angel saint (#224; it replaced the fountain)
  for (const [bx, by] of [[121, 84], [212, 84], [121, 125], [212, 125]]) { brazier(bx, by); tl(bx, by - 2, 34, 0.75, FIREC); }
  for (const tx of [134, 199]) { DXV = 7; for (let y = 56; y <= 62; y++) put(tx, y, 0.42, M_UMBER, 0); put(tx - 1, 62, 0.3, M_STONE, 0); put(tx + 1, 62, 0.2, M_STONE, 0); tl(tx, 54, 22, 0.55, FIREC); }
  bScenery();
  // the named buildings, each tagged for the hover halo
  // the Age of Judgment's buildings (#224, townlore.js): built from the angel; an unbuilt plot is its building site
  tagBy('portal', bCathedral); tagBy('appraiser', aojAppraiser); tagBy('library', plotLevel('library') ? aojLibrary : bLibrary0); tagBy('auction', aojAuction);
  tagBy('treasury', plotLevel('treasury') ? aojTreasury : bTreasury0); tagBy('merchant', aojMerchant); tagBy('training', plotLevel('training') ? aojTraining : bTraining0); tagBy('forge', aojForge); tagBy('inn', plotLevel('inn') ? aojInn : bInn0);
  for (const [lx, ly] of LANTERNS) { lampPost(lx, ly); tl(lx, ly - 7, 20, 0.5, WARMC); }
  DXV = 0;
  castShadows(L);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = y * W + x; if (L.E[i] && L.M[i] === M_LOOT && L.V[i] > 0.7 && hash(x, y, 71) < 0.12) tl(x, y + 2, 9, 0.18, WARMC); }
  bakeLM(L);
  L.chimneys = [...CHIMS, [217, 120]];   // the last: the Smelter's bone chimney (sparks)
  return (TOWN_LAYER = L);
}
let TOWN_LAYER = null;
let TOWN_AMB = [0.56, 0.6, 0.84];   // a colder night (#128, the v2 redesign: Ravenhold in rain; was [0.72, 0.72, 0.9])
let TOWN_DITHER = 0.03; // the town is hand-textured pixel art: almost no ordered dither

// ---------------------------------------------------------------- frame
function screenTown(ctx, t, o = {}) {
  setRes(BA_W, GS_H); CX = 167;
  // the live town is rebuilt (and its lights re-baked) only when a building's level changes
  const lv = o.live?.levels ? { library: o.live.levels.library | 0, treasury: o.live.levels.treasury | 0, training: o.live.levels.training | 0, inn: o.live.levels.inn | 0 } : null, key = lv ? JSON.stringify(lv) : '';
  if (key !== TOWN_KEY) { TOWN_LV = lv; TOWN_KEY = key; TOWN_LAYER = null; }
  if (!TOWN_LAYER) ravenholdIron(buildTownLayer());   // Ravenhold in the angel's chest (#128): the puddles, the ribs over the portal
  const L = TOWN_LAYER;
  const F = buf('ba', BA_W, GS_H); bind(F); CLIP = null;
  F.V.set(L.V); F.M.set(L.M); F.E.set(L.E); F.A.set(L.A); F.T.fill(0); F.DX.fill(0); F.I.set(L.I); F.G.fill(1); F.X.fill(0); F.LM = L.LM;
  MAT = M_STONE; EMI = 0; TAG = 0;
  const lights = [];
  if (o.preview) { const LMs = F.LM, ds = VIEW.strength; VIEW.strength = TOWN_DITHER; F.LM = null; composeInto(ctx, F, { lights, ambient: [0.85, 0.85, 0.9], tint: 0, vig: 0 }, 0); F.LM = LMs; VIEW.strength = ds; return; }
  if (!o.noLife) { townLife(F, t, lights, o); townRain(F, t, lights); }   // it always rains (#128): over the town, under its UI
  if (!o.noUI) townUI(F, t, lights, o);
  if (o.runCard) {   // the run end card (#206): what the run banked or lost, for a moment over the city
    const w = 150; let h = 8; for (const [k, s] of o.runCard.lines) h += tipLineH(k, s, w);
    tipCard(Math.round(BA_W / 2 - w / 2), Math.round(GS_H / 2 - h / 2) - 8, w, o.runCard.lines.map(([k, s]) => [k, s, null]), { mat: o.runCard.banked ? M_MOSS : M_DANGER });
  }
  const ds = VIEW.strength; VIEW.strength = TOWN_DITHER;
  composeInto(ctx, F, { lights, ambient: TOWN_AMB, tint: 0.26, vig: 0 }, 0);
  VIEW.strength = ds;
}
// ---------------------------------------------------------------- townsfolk: 6 px tall, 3 wide
const FOLK = {
  knight: { hd: [M_STONE, 0.75], bd: [M_STONE, 0.55], lg: [M_STONE, 0.35] },
  mage: { hd: [M_DUSK, 0.45], bd: [M_DUSK, 0.38], lg: [M_DUSK, 0.3], staff: true },
  archer: { hd: [M_MOSS, 0.45], bd: [M_MOSS, 0.38], lg: [M_UMBER, 0.3], bow: true },
  rogue: { hd: [M_DUSK, 0.2], bd: [M_DUSK, 0.22], lg: [M_DUSK, 0.18] },
  cleric: { hd: [M_UMBER, 0.85], bd: [M_UMBER, 0.78], lg: [M_UMBER, 0.6] },
  guard: { hd: [M_STONE, 0.7], bd: [M_DANGER, 0.6], lg: [M_STONE, 0.3], spear: true },
  folkA: { hd: [M_UMBER, 0.55], bd: [M_UMBER, 0.42], lg: [M_UMBER, 0.28] },
  folkB: { hd: [M_UMBER, 0.55], bd: [M_DUSK, 0.45], lg: [M_DUSK, 0.28] },
  folkC: { hd: [M_UMBER, 0.55], bd: [M_MOSS, 0.42], lg: [M_UMBER, 0.28] },
  kid: { hd: [M_UMBER, 0.6], bd: [M_DANGER, 0.55], lg: [M_UMBER, 0.3], small: true },
  bard: { hd: [M_UMBER, 0.6], bd: [M_LOOT, 0.55], lg: [M_DUSK, 0.3], lute: true },
  smith: { hd: [M_UMBER, 0.55], bd: [M_UMBER, 0.3], lg: [M_UMBER, 0.22] },
};
function folk(x, y, kind, t, walk = 0, face = 1, o = {}) {
  const K = FOLK[kind] || FOLK.folkA, s = K.small ? 1 : 0, step = walk ? (Math.floor(t * 6 + walk * 7) & 1) : 0;
  x = Math.round(x); y = Math.round(y);
  const H0 = y - 6 + s * 2;
  put(x, H0, K.hd[1] * 0.7, K.hd[0]); put(x + 1, H0, K.hd[1] * 0.7, K.hd[0]);                                  // hair / hood / helm
  put(x, H0 + 1, 0.62, M_UMBER); put(x + 1, H0 + 1, 0.5, M_UMBER);                                             // face
  if (kind === 'knight' || kind === 'guard') { put(x, H0, 0.85, M_STONE); put(x + 1, H0, 0.7, M_STONE); put(x + 1, H0 + 1, 0.3, M_STONE); }
  for (let j = 2; j <= 3 - s; j++) for (let i = -1 + s; i <= 2 - s; i++) put(x + i, H0 + j, K.bd[1] * (i === -1 + s ? 1.15 : i === 2 - s ? 0.8 : 1), K.bd[0]);
  put(x + (step ? -0 : 0), y - 1, K.lg[1], K.lg[0]); put(x + 1, y - 1, K.lg[1] * 0.8, K.lg[0]);
  put(x + (step ? -1 : 0), y, K.lg[1] * 0.8, K.lg[0]); put(x + (step ? 2 : 1), y, K.lg[1] * 0.7, K.lg[0]);
  const hx = face > 0 ? x + 2 : x - 1;
  if (K.staff) { for (let j = 0; j < 7; j++) put(hx, y - 1 - j, 0.4, M_UMBER); put(hx, y - 8, 1, M_MAGIC, 1); o.lights && o.lights.push({ x: hx, y: y - 8, r: 9, i: 0.5, c: VIOLETC }); }
  if (K.spear) { for (let j = 0; j < 9; j++) put(hx, y - 1 - j, 0.4, M_UMBER); put(hx, y - 10, 0.85, M_STONE); }
  if (K.bow) { put(hx, H0 + 1, 0.55, M_UMBER); put(hx, H0 + 2, 0.55, M_UMBER); put(hx, H0 + 3, 0.55, M_UMBER); }
  if (K.lute) { put(hx, H0 + 3, 0.7, M_UMBER); put(hx + face, H0 + 2, 0.55, M_UMBER); }
  if (o.lantern) { put(hx, H0 + 3, 1, M_LOOT, 1); o.lights && o.lights.push({ x: hx, y: H0 + 3, r: 14, i: 0.45, c: WARMC }); }
  if (o.crate) { rect(hx - (face > 0 ? 0 : 1), H0 + 2, 2, 2, 0.45, M_UMBER); }
  if (o.raise) { put(x + 2, H0 - 1, 0.62, M_UMBER); put(x + 2, H0 - 2, 0.9, o.raise, 1); }
}
// walkers on the street grid: each follows a loop of points at its own pace
const ROUTES = [
  [[0, 74], [334, 74]], [[334, 136], [0, 136]], [[0, 196], [334, 196]], [[73, 14], [73, 232]], [[270, 232], [270, 14]],
  [[166, 232], [166, 132]], [[60, 74], [73, 74], [73, 136], [155, 136]], [[334, 74], [270, 74], [270, 196], [180, 196]],
];
const WALKERS = Array.from({ length: 26 }, (_, k) => ({ r: k % ROUTES.length, off: hash(k, 1, 91), sp: 0.012 + hash(k, 2, 91) * 0.012, kind: ['folkA', 'folkB', 'folkC', 'guard', 'folkA', 'archer', 'folkB', 'cleric'][k % 8], lantern: k % 5 === 1, crate: k % 7 === 3 }));
function routePos(R, q) {
  let L = 0; const seg = []; for (let k = 0; k < R.length - 1; k++) { const d = Math.hypot(R[k + 1][0] - R[k][0], R[k + 1][1] - R[k][1]); seg.push(d); L += d; }
  let d = (q % 1) * L; for (let k = 0; k < seg.length; k++) { if (d <= seg[k]) { const f = d / seg[k]; return [lerp(R[k][0], R[k + 1][0], f), lerp(R[k][1], R[k + 1][1], f), Math.sign(R[k + 1][0] - R[k][0]) || 1]; } d -= seg[k]; }
  return [R[R.length - 1][0], R[R.length - 1][1], 1];
}
// the crowds: adventurers in the cathedral's court, townsfolk on the plaza, each building's own people
const CROWD = [
  ...[[138, 60, 'knight'], [144, 63, 'mage'], [150, 59, 'archer'], [156, 64, 'cleric'], [161, 58, 'rogue'], [176, 63, 'knight'], [182, 59, 'mage'], [188, 64, 'archer'], [193, 60, 'cleric'], [171, 66, 'rogue'], [140, 67, 'mage'], [196, 67, 'knight'], [148, 67, 'folkB'], [186, 67, 'folkA']],
  ...[[150, 51, 'guard'], [184, 51, 'guard']],
  ...[[128, 92, 'bard'], [124, 97, 'folkA'], [132, 98, 'folkB'], [127, 101, 'folkC'], [136, 94, 'folkA'], [140, 112, 'folkB'], [194, 114, 'folkC'], [150, 93, 'folkA'], [184, 92, 'folkB'], [196, 124, 'guard'], [140, 126, 'folkC'], [176, 127, 'folkA'], [122, 118, 'folkB']],
  ...[[33, 76, 'mage'], [39, 77, 'folkB'], [256, 80, 'folkA'], [252, 66, 'folkB'], [218, 66, 'folkC'], [212, 64, 'folkA'], [236, 125, 'folkB'], [229, 125, 'smith'], [290, 66, 'guard'], [96, 66, 'cleric'], [114, 66, 'folkC'], [310, 189, 'folkA'], [316, 189, 'folkB'], [294, 189, 'folkC'], [287, 180, 'folkA']],
];
function flame(x, y, t, n, mat = M_LOOT, h = 3) { for (let j = 0; j < h; j++) { const w = j === 0 ? 1 : 0; for (let i = -w; i <= w; i++) put(x + i + (j === h - 1 && hash(n, Math.floor(t * 9), 4) > 0.5 ? 1 : 0), y - j, 1 - j * 0.16 - (i ? 0.1 : 0), mat, 1); } }
function smoke(x, y, t, n, len = 18) { for (let k = 0; k < 6; k++) { const q = ((t * 0.18 + k / 6 + hash(n, 0, 5)) % 1), sx = x + Math.sin(q * 5 + n) * 2 + q * 6, sy = y - q * len, r = 0.6 + q * 2.2; for (let j = Math.floor(sy - r); j <= sy + r; j++) for (let i = Math.floor(sx - r); i <= sx + r; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const d = Math.hypot(i - sx, j - sy) / r; if (d < 1) { const ii = j * W + i; B.X[ii] += (1 - d) * 0.08 * (1 - q); } } } }

function townLife(F, t, lights, o) {
  // the cathedral (#210): its fire bowls, its crimson glass breathing, the great doors swinging open when the party goes in
  for (const bx of [141, 193]) flame(bx, 52, t, bx, M_LOOT, 4);
  lights.push({ x: 167, y: 26, r: 34, i: 0.35 + 0.12 * Math.sin(t * 1.3), c: CRIMSONC });
  const gate = o.live?.gate;
  if (gate != null) cathDoors(Math.min(1, gate / 0.95) ** 0.8, t, lights);
  // court torches, fire bowls, lanterns
  for (const tx of [134, 199]) flame(tx, 55, t, tx, M_LOOT, 3);
  for (const [bx, by] of [[121, 84], [212, 84], [121, 125], [212, 125]]) { flame(bx, by - 1, t, bx + by, M_LOOT, 4); flame(bx - 1, by - 1, t, bx * 3, M_LOOT, 2); flame(bx + 1, by - 1, t, by * 5, M_LOOT, 2); }
  for (const [lx, ly] of LANTERNS) { put(lx - 1, ly - 7, 0.3, M_STONE); put(lx + 1, ly - 7, 0.3, M_STONE); put(lx, ly - 7, 0.9 + 0.1 * Math.sin(t * 7 + lx), M_LOOT, 1); put(lx, ly - 8, 0.4, M_STONE); }
  aojLife(F, t, lights);   // the Age of Judgment's buildings and the saint (#224, townlore.js)
  // chimney smoke everywhere
  for (const [i0, [sx, sy]] of (TOWN_LAYER.chimneys || []).entries()) smoke(sx, sy, t, i0, i0 === TOWN_LAYER.chimneys.length - 1 ? 26 : 16);
  // training grounds: two sparring in the ring (once it is built)
  if (plotLevel('training')) { const sw = Math.sin(t * 5); folk(119 + Math.round(sw), 173, 'knight', t, 0, 1); folk(128 - Math.round(sw), 173, 'folkC', t, 0, -1); if (sw > 0.9) put(124, 168, 1, M_STONE, 1); }
  if (plotLevel('training')) for (const [bx, by] of [[86, 182], [150, 182]]) flame(bx, by - 1, t, bx * 11, M_LOOT, 3);
  // treasury plot: the work lamp flickers, a guard already on watch
  folk(292, 66, 'guard', t, 0, 1);
  // bard's notes rising
  for (let k = 0; k < 3; k++) { const q = (t * 0.4 + k / 3) % 1; const x = Math.round(130 + q * 6 + Math.sin(q * 6) * 2), y = Math.round(86 - q * 14); put(x, y, 0.9 - q * 0.5, M_LOOT, 1); put(x + 1, y - 1, 0.7 - q * 0.4, M_LOOT, 1); put(x + 1, y - 2, 0.7 - q * 0.4, M_LOOT, 1); }
  // crowds and walkers
  CROWD.forEach(([x, y, kind], k) => folk(x, y, kind, t, 0, k % 3 === 0 ? -1 : 1, { lights, raise: (kind === 'folkA' || kind === 'folkC') && y > 60 && y < 70 && x > 205 && x < 262 && Math.floor(t * 0.8 + k) % 4 === 0 ? M_LOOT : null }));
  for (const w of WALKERS) { const [x, y, f] = routePos(ROUTES[w.r], t * w.sp + w.off); folk(x, y + 2, w.kind, t, 1 + w.off, f, { lights, lantern: w.lantern, crate: w.crate }); }
}

// ---------------------------------------------------------------- map UI: halo, trade signs, name signs, overlay, tooltip
const MARK_AT = { appraiser: [52, 44], library: [73, 44], auction: [264, 38], treasury: [318, 56], merchant: [210, 96], training: [114, 141], forge: [226, 158], inn: [325, 158] };
function markSign(id, hot) {
  const plot = SPOTS.find((s) => s.id === id).kind === 'plot', lv = plot ? plotLevel(id) : 1, board = plot && !lv;
  const [x, y] = board ? PLOT_BOARD[id] ?? MARK_AT[id] : id === 'treasury' ? [269, 44] : MARK_AT[id], m = SPOTS.find((s) => s.id === id).mark;
  if (!board && id !== 'training') { put(x + 4, y - 2, 0.4, M_STONE); put(x + 1, y - 2, 0.4, M_STONE); put(x + 2, y - 2, 0.4, M_STONE); put(x + 3, y - 2, 0.4, M_STONE); put(x + 1, y - 1, 0.3, M_STONE); put(x + 7, y - 1, 0.3, M_STONE); }
  if (board || id !== 'training') { rectI(x, y, 9, 9, P.void); rectI(x + 1, y + 1, 7, 7, hot ? P.u3 : P.u2); }
  sprite(x + 1, y + 1, MARK[m], { O: hot ? 'pale' : 'u6', Y: 'gold', X: 'arcane', M: 'moon', u: 'u4' });
}
function nameSign(sp, hot) {
  if (!sp.sign) return;
  const [cx, y] = sp.sign, w = measure(sp.name, 'tiny') + 6, x = Math.round(cx - w / 2);
  shadowU(x, y, w, 8, { k: 0.55, r: 2, dx: 1, dy: 2 });
  for (const px of [x + 2, x + w - 3]) { put(px, y + 8, 0.3, M_UMBER, 0); put(px, y + 9, 0.22, M_UMBER, 0); }
  rectI(x, y, w, 8, P.void); rectI(x + 1, y + 1, w - 2, 6, hot ? P.u3 : P.u2); rectI(x + 1, y + 1, w - 2, 1, hot ? P.u5 : P.u3);
  text(sp.name, x + 3, y + 2, 'tiny', hot ? P.moon : P.u6);
}
function hoverHalo(L, k, t, mat) {
  const sp = SPOTS[k - 1], [bx, by, bw, bh] = sp.box, R = 4, a = 0.5 + 0.5 * Math.sin(t * 2.6);
  const x0 = Math.max(1, bx - 5), x1 = Math.min(W - 2, bx + bw + 5), y0 = Math.max(1, by - 5), y1 = Math.min(H - 2, by + bh + 5);
  const D = new Float32Array((x1 - x0 + 1) * (y1 - y0 + 1)), ww = x1 - x0 + 1, at = (x, y) => (y - y0) * ww + (x - x0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) D[at(x, y)] = L.BT[y * W + x] === k ? 0 : 99;
  for (let y = y0 + 1; y <= y1; y++) for (let x = x0 + 1; x < x1; x++) { const i = at(x, y); if (!D[i]) continue; D[i] = Math.min(D[i], D[i - 1] + 1, D[i - ww] + 1, D[i - ww - 1] + 1.41, D[i - ww + 1] + 1.41); }
  for (let y = y1 - 1; y >= y0; y--) for (let x = x1 - 1; x > x0; x--) { const i = at(x, y); if (!D[i]) continue; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + ww] + 1, D[i + ww + 1] + 1.41, D[i + ww - 1] + 1.41); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = D[at(x, y)], i = y * W + x;
    if (d === 0) { B.X[i] += 0.05 + 0.04 * a; continue; }
    if (d < R) { const g = (1 - d / R) ** 1.2 * (0.6 + 0.4 * a); B.X[i] += g * (mat === M_LOOT ? 1.05 : 0.6); B.M[i] = mixMat(x, y, B.M[i], mat, Math.min(1, g * 2.4)); B.E[i] = 0; }
  }
}
function tooltip(sp, st, t) {
  const lines = [];
  if (sp.kind === 'plot') {
    const b = BUILD[sp.id], lv = st.levels[sp.id], says = st.build?.[sp.id]?.says, fx = (l) => (says ? says[l] : b.fx(l));   // the game's plain words (#222), the page's own short ones
    lines.push([lv ? `Level ${lv}: ${fx(lv)}.` : 'Empty plot. Build here for good.', P.u5]);
    if (lv < 3) { const [g, sc] = b.cost[lv]; lines.push([`${lv ? 'Upgrade' : 'Build'}: ${fx(lv + 1)}.`, P.u6]); lines.push([`${g} gold and ${sc} Souls, ${st.mins?.build ?? 15} min of tonight`, g <= st.gold && sc <= (st.souls ?? st.scraps) ? P.gold : P.u4]); }
    lines.push(['Click: its row in the panel on the right.', P.u4]);
  } else { for (const l of sp.lines || [sp.line]) lines.push([l.replace('{travel}', String(st.mins?.travel ?? 15)), P.u6]); if (sp.sub) lines.push([sp.sub, P.d6]); }
  const tw = Math.max(measure(sp.name.toUpperCase(), 'silkb', 1), ...lines.map(([l]) => measure(l, 'tiny'))) + 14, th = 16 + lines.length * 7;
  let [bx, by, bw, bh] = sp.box; let x = Math.round(bx + bw / 2 - tw / 2), y = by + bh + 12;
  if (y + th > H - 4) y = by - th - 4; if (y < 4) y = by + bh + 12; x = Math.max(4, Math.min(W - tw - 4, x));
  if (sp.id === 'portal') { x = Math.min(204, W - tw - 4); y = 4; }
  shadowU(x, y, tw, th, { k: 0.7, r: 5, dx: 3, dy: 4 });
  leatherU(x + 3, y + 3, tw - 6, th - 6, { v: 0.14, vig: 0.3 });
  mouldU(x, y, tw, th, { mat: sp.id === 'portal' ? M_DANGER : M_UMBER, bosses: false, k: sp.id === 'portal' ? 1.1 : 1 });
  text(sp.name.toUpperCase(), x + 7, y + 6, 'silkb', sp.id === 'portal' ? P.moon : P.u6, { ls: 1, shadow: P.void });
  lines.forEach(([l, c], k) => text(l, x + 7, y + 14 + k * 7, 'tiny', c, { shadow: P.void }));
}
function townUI(F, t, lights, o) {
  const L = TOWN_LAYER, st = { ...SIDE_TOWN };
  const order = ['appraiser', 'treasury', 'portal', 'forge', 'library', 'merchant', 'inn', 'auction', 'training'];
  const hid = o.live ? o.hover : o.hover ?? order[Math.floor(t / 3) % order.length], hk = SPOTS.findIndex((s) => s.id === hid) + 1;
  if (hk > 0) hoverHalo(L, hk, t, hid === 'portal' ? M_DANGER : M_LOOT);
  if (hid === 'portal') lights.push({ x: 167, y: 30, r: 60, i: 0.3 + 0.12 * Math.sin(t * 2.6), c: CRIMSONC });
  for (const id of Object.keys(MARK_AT)) markSign(id, id === hid);
  // the cathedral's name sits over its gable (#210)
  { const w = measure('Defiled Cathedral', 'tiny') + 6, x = Math.round(167 - w / 2), hot = hid === 'portal'; shadowU(x, 0, w, 8, { k: 0.5, r: 2, dx: 1, dy: 2 }); rectI(x, 0, w, 8, P.void); rectI(x + 1, 0, w - 2, 7, hot ? P.d2 : P.u2); rectI(x + 1, 0, w - 2, 1, hot ? P.d4 : P.u3); text('Defiled Cathedral', x + 3, 1, 'tiny', hot ? P.moon : P.u6); }
  for (const sp of SPOTS) nameSign(sp, sp.id === hid);
  smokeU(0, 0, 92, 18, 0.62);
  text('Ravenhold · town', 4, 4, 'tiny', P.u6, { shadow: P.void });
  if (!o.noTip && hk > 0) tooltip(SPOTS[hk - 1], o.live ? { ...st, ...o.live } : st, t);
}
const SIDE_TOWN = { gold: 650, scraps: 26, record: 4, floor: 1, autoSalvage: true, levels: { training: 1, inn: 1, library: 1, treasury: 0 },
  bag: [{ icon: 'armor', r: 'epic', pow: 41 }, { icon: 'ring', r: 'rare', pow: 27 }, { icon: 'boots', r: 'uncommon', pow: 14 }, { icon: 'unknown', r: 'epic' }, { icon: 'map', r: 'rare' }] };
const GEAR5 = ['.u.u.', 'uuuuu', 'uu.uu', 'uuuuu', '.u.u.'];
const PIP_ON = ['..O..', '.OYO.', 'OYYYO', '.OYO.', '..O..'], PIP_OFF = ['..v..', '.v2v.', 'v222v', '.v2v.', '..v..'];
function sidePanelTown(st, t) {
  leatherU(0, 0, W, H, { v: 0.16, vig: 0.45 });
  for (let j = 0; j < H; j++) { putU(0, j, 0.02); putU(1, j, 0.78 + 0.06 * (GR(1, j) - 0.5)); putU(2, j, 0.3); putU(3, j, 0.05); }
  const X0 = 4, PW = W - 4;
  headerBar(X0, 0, PW, 'RAVENHOLD · BUILD', '');
  const order = ['appraiser', 'treasury', 'portal', 'forge', 'library', 'merchant', 'inn', 'auction', 'training'], hid = order[Math.floor(t / 3) % order.length];
  ['training', 'inn', 'library', 'treasury'].forEach((id, k) => {
    const b = BUILD[id], lv = st.levels[id], y = 11 + k * 19, hot = id === hid;
    if (hot) { for (let j = y; j < y + 18; j++) for (let i = X0; i < X0 + PW; i++) putU(i, j, 0.3 - 0.1 * ((j - y) / 18) + 0.03 * (GR(i, j) - 0.5)); rectI(X0, y, 1, 18, P.gold); }
    for (let i = X0 + 2; i < X0 + PW - 2; i++) { putU(i, y + 18, 0.04); putU(i, y + 19, 0.32); }
    const nw = text(b.name, X0 + 4, y + 3, 'tiny', hot ? P.moon : P.u6, { shadow: P.void });
    for (let p = 0; p < 3; p++) sprite(X0 + 7 + nw + p * 6, y + 3, p < lv ? PIP_ON : PIP_OFF, { O: 'gold', Y: 'pale' });
    text(lv >= 3 ? b.fx(lv) : `Next: ${b.fx(lv + 1)}`, X0 + 4, y + 11, 'tiny', P.u5, { shadow: P.void });
    const bw = 40, bx = X0 + PW - bw - 3, by = y + 2;
    if (lv >= 3) { text('MAX LEVEL', bx + bw / 2, by + 5, 'tiny', P.u4, { align: 'c' }); return; }
    const [g, sc] = b.cost[lv], ok = g <= st.gold && sc <= (st.souls ?? st.scraps);
    shadowU(bx, by, bw, 15, { k: 0.5, r: 2, dx: 1, dy: 2 });
    plateU(bx, by, bw, 15, ok ? { top: 0.5, bot: 0.26, hi: 0.82 } : { top: 0.26, bot: 0.16, hi: 0.4, lo: 0.08 });
    text(lv ? 'Upgrade' : 'Build', bx + bw / 2, by + 2, 'tiny', ok ? P.moon : P.u4, { align: 'c', shadow: ok ? P.void : undefined });
    const cs = `${g}g ${sc}`, cw = measure(cs, 'tiny') + 6, cx0 = Math.round(bx + bw / 2 - cw / 2);
    text(cs, cx0, by + 9, 'tiny', ok ? P.gold : P.u4, { shadow: ok ? P.void : undefined }); soulGlyph(cx0 + cw - 5, by + 8, !ok);
  });
  // enter the dungeon
  { const bx = X0 + 2, by = 90, bw = PW - 4, bh = 16;
    shadowU(bx, by, bw, bh, { k: 0.6, r: 3, dx: 1, dy: 2 });
    plateU(bx, by, bw, bh, { mat: M_MAGIC, top: 0.4, bot: 0.3, hi: 0.86, hiMat: M_DUSK, lo: 0.2, grain: 0.03 });
    text(`Enter the dungeon · floor ${st.floor}`, bx + bw / 2, by + 6, 'tiny', P.moon, { align: 'c', shadow: P.void }); }
  // bag, treasury row and footer, as in the dungeon
  headerBar(X0, 113, PW, 'BAG', '');
  const cnt = st.bag.filter(Boolean).length + '/18';
  text(cnt, X0 + 34, 116, 'tiny', P.u6, { shadow: P.void });
  const ax = X0 + PW - 34;
  wellU(ax, 114, 31, 8, { v: 0.08 });
  if (st.autoSalvage) for (let j = 115; j < 121; j++) for (let i = ax + 1; i < ax + 30; i++) putU(i, j, lerp(0.42, 0.2, (j - 115) / 5), M_MOSS);
  sprite(ax + 2, 116, ['.qqq.', 'qssss', '.qq..', '.q.q.']);
  text(st.autoSalvage ? 'AUTO' : 'off', ax + 9, 116, 'tiny', st.autoSalvage ? P.g6 : P.u4, { shadow: P.void });
  for (let k = 0; k < 18; k++) itemCell(X0 + 2 + (k % 6) * 22, 126 + Math.floor(k / 6) * 22, st.bag[k], {});
  const open = st.levels.treasury * 2;
  for (let k = 0; k < 6; k++) itemCell(X0 + 2 + k * 22, 194, null, { locked: k >= open });
  footerMoney(X0, PW, st);
}
