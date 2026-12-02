// ===========================================================================
// Ravenhold at night: top-down 3/4 town (SNES jRPG angle) on the 640x360 grid.
// Layout from the UI inventory §6, halved. The static town is a cached, lit layer with its
// static lights baked into a light map (F.LM); life, fire, the vortex and the UI go on top each frame.
// ===========================================================================
const SPOTS = [
  { id: 'portal', name: 'Defiled Cathedral', kind: 'gate', box: [134, 0, 66, 63], line: 'Purge what woke below', lines: ['Click: start a run in the dungeon.', 'Getting there takes {travel} min of tonight.'] },   // the way down (#210; was the Dungeon Portal)
  { id: 'appraiser', name: 'Appraiser', kind: 'service', box: [2, 0, 52, 68], line: 'Identifies unknown items', lines: ['Reveals what unknown items do.', 'Epic and legendary loot drops unknown.', 'Costs gold.'], sign: [28, 69], mark: 'eye' },
  { id: 'library', name: 'Library', kind: 'plot', lv: 1, box: [2, 138, 52, 68], sign: [28, 207], mark: 'book' },
  { id: 'auction', name: 'Auction House', kind: 'service', box: [217, 0, 52, 68], line: 'Sells loot for real money', lines: ['Sells loot for real-life dollars.', 'Paid tomorrow morning: spend it', 'in the Shop app on your phone.'], sign: [243, 69], mark: 'gavel' },
  { id: 'treasury', name: 'Treasury', kind: 'plot', lv: 0, box: [280, 138, 52, 68], sign: [306, 207], mark: 'coin' },
  { id: 'merchant', name: 'Merchant', kind: 'service', box: [65, 0, 52, 68], line: 'Buys loot for gold', lines: ['Buys your loot for gold, paid at once.', 'Gambles: gold for a random item', 'of the slot you pick.'], sign: [91, 69], mark: 'scales' },
  { id: 'training', name: 'Training Grounds', kind: 'plot', lv: 1, box: [65, 138, 52, 68], sign: [91, 207], mark: 'swords' },
  { id: 'forge', name: 'Salvage Forge', kind: 'service', box: [280, 0, 52, 68], line: 'Melts gear into Souls', lines: ['Melts loot you do not need into Souls.', 'Rerolls one stat of an item for gold.'], sign: [306, 69], mark: 'anvil' },
  { id: 'inn', name: 'Inn', kind: 'plot', lv: 1, box: [217, 138, 52, 68], sign: [243, 207], mark: 'tankard' },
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
function tl(x, y, r, i, c) { TLIGHTS.push({ x: x + OX, y: y + OY, r, i, c }); }
// draw fn's art moved by (dx, dy): each building keeps its own coordinates and the layout moves it (#224); its chimneys,
// and any lights it pushes onto `lights` (its life, each frame), move with it
function at(dx, dy, fn, lights) {
  const ox = OX, oy = OY, c0 = CHIMS.length, l0 = lights ? lights.length : 0; OX += dx; OY += dy;
  try { fn(); } finally { OX = ox; OY = oy; }
  for (let k = c0; k < CHIMS.length; k++) CHIMS[k] = [CHIMS[k][0] + dx, CHIMS[k][1] + dy];
  if (lights) for (let k = l0; k < lights.length; k++) lights[k] = { ...lights[k], x: lights[k].x + dx, y: lights[k].y + dy };
}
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
function skull(x, y, v = 0.82) {
  ['.ooo.', 'ooooo', 'oxoxo', '.ooo.', '.o.o.'].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'o') put(x + i, y + j, v - i * 0.06 - (j === 4 ? 0.2 : 0), M_UMBER, 0); else if (c === 'x') put(x + i, y + j, 0.04, M_DUSK, 0); }));
}
function banner(x, y, len, mat, emblem) { // hanging cloth, three columns of folds, a swallowtail
  for (let j = 0; j < len; j++) for (let i = 0; i < 3; i++) { if (j === len - 1 && i === 1) continue; put(x + i, y + j, [0.56, 0.44, 0.3][i] + (j === 0 ? 0.1 : 0), mat, 0); }
  if (emblem) put(x + 1, y + 3, 0.95, emblem, 1);
}


// ---------------------------------------------------------------- the buildings
const CRIMSONC = [1.7, 0.45, 0.55];


// ---------------------------------------------------------------- frame
let RUN_CARD_AT = null;   // where the run end card was drawn: the whole card is its button (#225)
// ---------------------------------------------------------------- townsfolk: 6 px tall, 3 wide
// walkers on the street grid: each follows a loop of points at its own pace
const ROUTES = [
  [[0, 72], [334, 72]], [[334, 210], [0, 210]], [[166, 232], [166, 132]], [[166, 132], [166, 210], [0, 210]], [[166, 210], [334, 210]],
];
const WALKERS = Array.from({ length: 26 }, (_, k) => ({ r: k % ROUTES.length, off: hash(k, 1, 91), sp: 0.012 + hash(k, 2, 91) * 0.012, kind: ['folkA', 'folkB', 'folkC', 'guard', 'folkA', 'archer', 'folkB', 'cleric'][k % 8], lantern: k % 5 === 1, crate: k % 7 === 3 }));
function flame(x, y, t, n, mat = M_LOOT, h = 3) { for (let j = 0; j < h; j++) { const w = j === 0 ? 1 : 0; for (let i = -w; i <= w; i++) put(x + i + (j === h - 1 && hash(n, Math.floor(t * 9), 4) > 0.5 ? 1 : 0), y - j, 1 - j * 0.16 - (i ? 0.1 : 0), mat, 1); } }
function smoke(x, y, t, n, len = 18) { x += OX; y += OY; for (let k = 0; k < 6; k++) { const q = ((t * 0.18 + k / 6 + hash(n, 0, 5)) % 1), sx = x + Math.sin(q * 5 + n) * 2 + q * 6, sy = y - q * len, r = 0.6 + q * 2.2; for (let j = Math.floor(sy - r); j <= sy + r; j++) for (let i = Math.floor(sx - r); i <= sx + r; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const d = Math.hypot(i - sx, j - sy) / r; if (d < 1) { const ii = j * W + i; B.X[ii] += (1 - d) * 0.08 * (1 - q); } } } }


// ---------------------------------------------------------------- map UI: halo, trade signs, name signs, overlay, tooltip
const PIP_ON = ['..O..', '.OYO.', 'OYYYO', '.OYO.', '..O..'], PIP_OFF = ['..v..', '.v2v.', 'v222v', '.v2v.', '..v..'];
