// ===========================================================================
// Q4: the Excel clicker (#182 to #186; claude/loot-night-q4-handoff.md; the approved reference is design-archive-0.158:design/q4/page/q4r.js,
// whose drawing this is, as it is). One Excel 97 sheet laid out as tables in cells, each in its own space: left, the
// report and YOUR JOB (the three steps in order, how to do each, what each pays); right, Q4 TONIGHT (the money, what
// just paid and why, the next title) and MACROS (all six, always). The toys sit on the toolbar with their names.
// Nothing floats over anything and nothing scrolls; only HR's mail covers the sheet, and particles cross it for a moment.
// One pixel grid: Tiny5 8 px, Silkscreen Bold 8 px for headers, Micro 5 for the stamps, and one numeral built at the
// grid's own pixel for the money (Q4R_BIG). The rules are the game's (systems/q4.ts): this draws its view
// (render/q4View.ts, shaped like the reference's run state S) and says what a click means (q4Hit). Desk palette.
// ===========================================================================
// Excel's pointers: the Windows arrow, the fat white cell cross, the thin black fill cross
const PTR_ARROW = ['v.......', 'vv......', 'vMv.....', 'vMMv....', 'vMMMv...', 'vMMMMv..', 'vMMMMMv.', 'vMMMMMMv', 'vMMMvvvv', 'vMvMv...', 'vv.vMv..', 'v...vMv.', '.....vv.'];
const PTR_CELL = ['...vvvv...', '...vMMv...', '...vMMv...', 'vvvvMMvvvv', 'vMMMMMMMMv', 'vMMMMMMMMv', 'vvvvMMvvvv', '...vMMv...', '...vMMv...', '...vvvv...'];
const PTR_FILL = ['...v...', '...v...', '...v...', 'vvvvvvv', '...v...', '...v...', '...v...'];
const ptr = (rows, x, y) => sprite(Math.round(x), Math.round(y), rows);
// Excel's pointers as CSS cursors (2x) for the game: the arrow, the fat white cell cross, the thin black fill cross
const Q4_CUR = {};
function q4Cursor(kind) {
  if (Q4_CUR[kind]) return Q4_CUR[kind];
  const rows = kind === 'cell' ? PTR_CELL : kind === 'fill' ? PTR_FILL : PTR_ARROW, w = rows[0].length, h = rows.length;
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d');
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = ch === 'v' ? '#000' : '#fff'; g.fillRect(i * 2, j * 2, 2, 2); }));
  const hx = kind === 'arrow' ? 0 : w, hy = kind === 'arrow' ? 0 : h;
  return (Q4_CUR[kind] = `url(${c.toDataURL()}) ${hx} ${hy}, ${kind === 'arrow' ? 'default' : 'crosshair'}`);
}
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const TITLES = ['Intern', 'Junior Analyst', 'Analyst', 'Senior Analyst', 'Team Lead', 'Manager', 'Director'];
function shadowFlat(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ((i + j) & 1) putI(i, j, P.u1); }
// the stamps' looks (their odds, pay and freeze are the game's: tuning.ts Q4_STAMPS)
const Q4R_ST = {
  none: { x: 1 },
  CHECKED: { x: 2, col: () => P.g5, cn: 'g5', tick: true },
  TIDY: { x: 4, col: () => P.steel, cn: 'steel' },
  BALANCED: { x: 10, col: () => P.arcane, cn: 'arcane', thick: true },
  'AUDIT-PROOF': { x: 50, col: () => P.ember, cn: 'ember', thick: true, seal: true },
};
const Q4R_ORDER = ['none', 'CHECKED', 'TIDY', 'BALANCED', 'AUDIT-PROOF'];
const Q4R_REG = ['North', 'South', 'East', 'West', 'Online'], Q4R_MON = ['Oct', 'Nov', 'Dec'];
// the sheet: 12 rows of 12 px from y 64; columns as below (row headers 0 to 14). Gridlines are off: the tables carry borders.
const Q4R_SHEET = [['A', 14, 46], ['B', 60, 52], ['C', 112, 52], ['D', 164, 52], ['E', 216, 6], ['F', 222, 88], ['G', 310, 78], ['H', 388, 18], ['I', 406, 66]];
const q4rY = (r) => 64 + (r - 1) * 12;
const q4rCell = (i) => [60 + Math.floor(i / 5) * 52, q4rY(2 + (i % 5)), 52, 12];
const q4rTot = (c) => [60 + c * 52, q4rY(7), 52, 12];
const q4rRev = (c) => [60 + c * 52, q4rY(8), 52, 12];
const q4rStep = (k) => [14, q4rY(10 + k), 202, 12];
const q4rMacRow = (k) => [222, q4rY(7 + k), 250, 12];
const q4rBuy = (k) => [407, q4rY(7 + k) + 1, 64, 10];
let Q4R_HUSTLE = null;   // the Hustle chip's rect, this frame (its status-bar tip)
const Q4R_TABLE = [14, q4rY(1), 202, 96], Q4R_JOB = [14, q4rY(9), 202, 48], Q4R_MONEY = [222, q4rY(1), 250, 60], Q4R_MACS = [222, q4rY(6), 250, 84];
const q4rMoney = (v) => '$' + (v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2));
const q4rVal = (sheet, i) => 180 + Math.floor(hash(i + 1, sheet + 3, 77) * 2300);
const q4rHustle = (t, tin) => Math.max(1, 3 - (2 * Math.max(0, t - tin)) / Q4R_C.hustle);
const q4rEase = (k) => 1 - (1 - clamp(k)) ** 3;
const inR = (x, y, [rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh;
const q4rAddr = (i) => 'BCD'[Math.floor(i / 5)] + (2 + (i % 5));
// the toys, on the toolbar with their names: [id, x, w, label] (the titles that unlock them: the view's toyAt)
const Q4R_TOYS = [['sum', 104, 46, 'AutoSum'], ['sort', 151, 32, 'Sort'], ['fill', 184, 48, 'Fill Down'], ['pivot', 233, 52, 'PivotTable']];
const Q4R_STD = [['new', 4], ['open', 19], ['save', 34], ['cut', 54], ['copy', 69], ['paste', 84]];
const Q4R_SHORT = ['Intern', 'Jr. Analyst', 'Analyst', 'Sr. Analyst', 'Team Lead', 'Manager', 'Director'];
// the step YOUR JOB is on: 0 type, 1 sum, 2 save
const q4rStepNow = (S) => (S.full >= 0 ? 1 : S.ready ? 2 : (S.canType ?? S.cells.includes(null)) ? 0 : 1);
// ---------------------------------------------------------------- drawing pieces
// the money's numeral: built at the grid's own pixel (9 x 13, 2 px stems, 1 px shaping), used for the money only
const Q4R_BIG = {
  0: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX....XXX', 'XX...X.XX', 'XX..X..XX', 'XX.X...XX', 'XXX....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  1: ['...XXX...', '..XXXX...', '.XX.XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '.XXXXXXX.', '.XXXXXXX.'],
  2: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', '......XXX', '......XX.', '.....XXX.', '....XXX..', '...XXX...', '..XXX....', '.XXX.....', 'XXX......', 'XXXXXXXXX', 'XXXXXXXXX'],
  3: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', '......XXX', '......XX.', '...XXXXX.', '...XXXXX.', '......XX.', '......XXX', '......XXX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  4: ['.....XXX.', '....XXXX.', '...XX.XX.', '..XX..XX.', '.XX...XX.', 'XX....XX.', 'XX....XX.', 'XXXXXXXXX', 'XXXXXXXXX', '......XX.', '......XX.', '......XX.', '......XX.'],
  5: ['XXXXXXXX.', 'XXXXXXXX.', 'XX.......', 'XX.......', 'XXXXXX...', 'XXXXXXXX.', '.....XXX.', '......XXX', '......XXX', '......XXX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  6: ['...XXXX..', '..XXXXX..', '.XXX.....', 'XXX......', 'XX.......', 'XX.XXXX..', 'XXXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  7: ['XXXXXXXXX', 'XXXXXXXXX', '......XXX', '......XX.', '.....XXX.', '.....XX..', '....XXX..', '....XX...', '...XXX...', '...XX....', '...XX....', '...XX....', '...XX....'],
  8: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  9: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXXX', '..XXXX.XX', '.......XX', '......XXX', '.....XXX.', '..XXXXX..', '..XXXX...'],
  $: ['....X....', '..XXXXX..', '.XXXXXXX.', 'XXX.X..XX', 'XX..X....', 'XXX.X....', '.XXXXXX..', '...XXXXX.', '....X.XXX', '....X..XX', 'XX..X.XXX', '.XXXXXXX.', '..XXXXX..'],
  '.': ['..', '..', '..', '..', '..', '..', '..', '..', '..', '..', '..', 'XX', 'XX'],
  ',': ['..', '..', '..', '..', '..', '..', '..', '..', '..', '..', 'XX', 'XX', '.X'],
};
function q4rBigText(s, x, y, idx, shade) {
  let cx = x;
  for (const ch of s) { const g = Q4R_BIG[ch]; if (!g) { cx += 4; continue; }
    g.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X') putI(cx + i, y + j, shade != null && j >= 11 ? shade : idx); }));
    cx += g[0].length + 2; }
  return cx - x - 2;
}
const q4rBigW = (s) => [...s].reduce((a, ch) => a + (Q4R_BIG[ch] ? Q4R_BIG[ch][0].length + 2 : 4), 0) - 2;
// the toolbar's icons that do nothing (#203): their ink and gold soften toward the face
const Q4R_SOFT = (c) => (c === P.u1 ? P.u4 : c === P.gold ? P.pale : c);
function q4rTool(id, x, y, c, rot = 0) {
  const k = (n) => c(n);
  if (id === 'new') { rectI(x + 1, y, 6, 8, k(P.moon)); frameI(x + 1, y, 6, 8, k(P.u1)); }
  else if (id === 'open') { rectI(x, y + 2, 8, 6, k(P.gold)); frameI(x, y + 2, 8, 6, k(P.u1)); rectI(x, y + 1, 3, 1, k(P.u1)); }
  else if (id === 'save') { rectI(x, y, 8, 8, k(P.u1)); rectI(x + 2, y + 1, 4, 2, k(P.moon)); rectI(x + 1, y + 5, 6, 3, k(P.moon)); }
  else if (id === 'cut') { lineI(x + 1, y, x + 6, y + 7, k(P.u1)); lineI(x + 6, y, x + 1, y + 7, k(P.u1)); }
  else if (id === 'copy') { frameI(x, y, 5, 6, k(P.u1)); rectI(x + 3, y + 2, 5, 6, k(P.moon)); frameI(x + 3, y + 2, 5, 6, k(P.u1)); }
  else if (id === 'paste') { rectI(x + 1, y + 1, 6, 7, k(P.u5)); rectI(x + 2, y, 4, 2, k(P.u1)); rectI(x + 2, y + 3, 4, 4, k(P.moon)); }
  else if (id === 'sum') glyph('sigma', x + 1, y + 1, k(P.u1));
  else if (id === 'sort') { text('A', x, y + 1, 'tiny', k(P.u1)); lineI(x + 6, y, x + 6, y + 7, k(P.u1)); putI(x + 5, y + 6, k(P.u1)); putI(x + 7, y + 6, k(P.u1)); }
  else if (id === 'fill') { frameI(x, y, 8, 3, k(P.u1)); rectI(x + 1, y + 1, 6, 1, k(P.moon)); lineI(x + 4, y + 3, x + 4, y + 7, k(P.u1)); lineI(x + 2, y + 5, x + 4, y + 7, k(P.u1)); lineI(x + 6, y + 5, x + 4, y + 7, k(P.u1)); }
  else if (id === 'pivot') {   // a little table that turns a quarter at a time
    const R = (i, j) => { for (let n = 0; n < rot; n++) [i, j] = [7 - j, i]; return [i, j]; };
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const [a, b] = R(i, j); const edge = i === 0 || j === 0 || i === 7 || j === 7, head = j <= 2, side = i <= 2;
      putI(x + a, y + b, k(edge ? P.u1 : head && side ? P.u1 : head ? P.wnavy : side ? P.wsky : P.moon)); }
  }
}
function q4rGoldFace(x, y, w, h, pressed, pulse) {
  rectI(x, y, w, h, P.gold);
  if (pressed) { rectI(x, y, w, 1, P.u1); rectI(x, y, 1, h, P.u1); rectI(x + 1, y + 1, w - 2, 1, P.copper); rectI(x + 1, y + 1, 1, h - 2, P.copper); return; }
  rectI(x, y, w - 1, 1, P.pale); rectI(x, y, 1, h - 1, P.pale); rectI(x, y + h - 1, w, 1, P.u1); rectI(x + w - 1, y, 1, h, P.u1);
  if (pulse) { rectI(x + 1, y + 1, w - 3, 1, P.pale); }
}
function q4rEtched(s, x, y, o = {}) { text(s, x + 1, y + 1, 'tiny', P.moon, o); text(s, x, y, 'tiny', P.u5, o); }
// a stamp, sized to a 52 x 12 Review cell: Micro 5, a 1 px ring (2 px for BALANCED and AUDIT-PROOF), ink dropouts
function q4rStamp(st, cx, y, dt, seed) {
  const D = Q4R_ST[st]; if (!D || !D.col || dt < 0) return;
  const col = D.col(), b = D.thick ? 2 : 1, tw = measure(st, 'micro'), w = tw + (D.tick ? 6 : 0) + 2 * (b + 2), h = 11;
  const x = Math.round(cx - w / 2), yy = y - (dt < 0.05 ? 1 : 0) + (st === 'BALANCED' && dt < 0.18 ? Math.round(Math.sin(dt * 90)) : 0);
  const ink = (i, j) => { if (hash(i, j, seed) > 0.08) putI(i, j, col); };
  for (let n = 0; n < b; n++) { for (let i = x + n; i < x + w - n; i++) { ink(i, yy + n); ink(i, yy + h - 1 - n); } for (let j = yy + n; j < yy + h - n; j++) { ink(x + n, j); ink(x + w - 1 - n, j); } }
  if (D.seal) for (const [i, j] of [[x - 1, yy - 1], [x + w, yy - 1], [x - 1, yy + h], [x + w, yy + h]]) putI(i, j, col);
  let tx = x + b + 2; if (D.tick) { glyph('check', tx, yy + 4, col); tx += 6; }
  text(st, tx, yy + 3, 'micro', col);
}
// ---------------------------------------------------------------- particles, at the grid's own pixel
const Q4R_COIN = ['.CCC.', 'CPGGC', 'CGPGC', 'CGGGC', '.CCC.'];
const Q4R_CLIPV = ['.XX.', 'X..X', 'X.XX', 'X.XX', 'X.XX', 'X..X', '.XX.'];   // a paper clip, turned as it tumbles
const Q4R_BALL = ['..KKK..', '.KMMUK.', 'KMUMMMK', 'KMMMUMK', 'KUMMMMK', '.KMUMK.', '..KKK..'];   // the mail, crumpled
function q4rSprite(rows, x, y, map) { rows.forEach((r, j) => [...r].forEach((c, i) => { const m = map[c]; if (m != null) putI(x + i, y + j, m); })); }
function q4rCoin(x, y) { q4rSprite(Q4R_COIN, x - 2, y - 2, { G: P.gold, P: P.pale, C: P.copper }); }
const Q4R_BILL = ['DDDDDDDD', 'DGGGGGGD', 'DGLMMLGD', 'DGGGGGGD', 'DDDDDDDD'];
function q4rBill(x, y, flip) { q4rSprite(flip ? ['.DDDDDD.', 'DGGLMGGD', 'DDDDDDDD'] : Q4R_BILL, x - 4, y - (flip ? 1 : 2), { D: P.g4, G: P.g5, L: P.g6, M: P.moon }); }   // it flips as it flies
function q4rStar(x, y, s, col) {   // a twinkle: a dot, a 3 x 3 plus, a 5 x 5 plus, or a 7 x 7 one with its diagonals
  putI(x, y, s ? P.pale : col); if (s < 1) return;
  const arm = col === P.pale ? P.gold : col;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { putI(x + dx, y + dy, arm); if (s > 1) putI(x + 2 * dx, y + 2 * dy, arm); if (s > 2) putI(x + 3 * dx, y + 3 * dy, arm); }
  if (s > 2) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) putI(x + dx, y + dy, arm);
}
const q4rMoneyAt = (seed, j) => [234 + Math.floor(hash(seed, j, 9) * 40), 84 + Math.floor(hash(seed, j, 10) * 6)];
function q4rFx(S, T, top) {
  for (const f of S.fx) {
    if (T < f.t) continue;
    if (f.k === 'fly') {
      if (top) continue;
      if (T > f.t + f.dur + f.stag * f.n + 0.2) continue;
      for (let j = 0; j < f.n; j++) {
        const tj = f.t + j * f.stag, k = (T - tj) / f.dur; if (k < 0) continue;
        const [tx, ty] = f.to || q4rMoneyAt(f.seed, j);
        if (k >= 1) { const g = (k - 1) * f.dur; if (g < 0.18 && !f.to) q4rStar(tx, ty, g < 0.05 ? 1 : g < 0.12 ? (f.item === 'bill' ? 3 : 2) : 1, P.gold); continue; }   // the glint as it lands
        const e = k * k * (3 - 2 * k), x0 = f.x + (hash(f.seed, j, 3) - 0.5) * 8, y0 = f.y + (hash(f.seed, j, 4) - 0.5) * 4;
        const cx = (x0 + tx) / 2 + (hash(f.seed, j, 5) - 0.5) * 30, cy = Math.min(y0, ty) - 18 - hash(f.seed, j, 6) * 22;
        const x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cy + e * e * ty;
        if (f.item === 'bill') q4rBill(Math.round(x), Math.round(y), Math.floor(k * 8 + j) % 3 === 0); else q4rCoin(Math.round(x), Math.round(y));
      }
      continue;
    }
    if (!!f.top !== !!top) continue;
    const age = T - f.t; if (age > f.life) continue;
    for (let j = 0; j < f.n; j++) {
      const life = f.life * (0.6 + 0.4 * hash(f.seed, j, 1)); if (age > life) continue;
      if (f.shape === 'confetti' && age > life - 0.3 && (Math.floor(age * 20 + j) & 1)) continue;   // it blinks out
      const [a0, a1] = f.cone || [0, Math.PI * 2], a = a0 + hash(f.seed, j, 2) * (a1 - a0), sp = f.sp * (0.35 + 0.65 * hash(f.seed, j, 3));
      const ox = f.area ? hash(f.seed, j, 4) * f.area[0] : 0, oy = f.area ? hash(f.seed, j, 5) * f.area[1] : 0;
      const drag = 1 - 0.35 * (age / f.life), px = f.x + ox + Math.cos(a) * sp * age * drag, py = f.y + oy + Math.sin(a) * sp * age * drag + 0.5 * f.g * age * age;
      const col = P[f.cols[j % f.cols.length]], x = Math.round(px), y = Math.round(py), fade = age / life;
      if (f.shape === 'dot') { putI(x, y, col); if (fade < 0.5) putI(x + 1, y, col); }
      else if (f.shape === 'spark') { putI(x, y, col); if (fade < 0.7) { putI(Math.round(px - Math.cos(a) * 1.5), Math.round(py - Math.sin(a) * 1.5), col === P.pale ? P.gold : col); putI(Math.round(px - Math.cos(a) * 3), Math.round(py - Math.sin(a) * 3), col === P.pale || col === P.gold ? P.copper : col); } }
      else if (f.shape === 'star') q4rStar(x, y, fade < 0.15 ? 1 : fade < 0.35 ? 2 : fade < 0.55 ? (f.big ? 3 : 2) : fade < 0.8 ? 1 : 0, col);
      else if (f.shape === 'paper') { rectI(x, y, 3, 2, P.moon); frameI(x - 1, y - 1, 5, 4, P.u5); }
      else if (f.shape === 'chad') { const sx = x + Math.round(Math.sin(age * 3 + j) * 3), edge = Math.floor(age * 7 + j) % 4 === 0; rectI(sx, y, 2, edge ? 1 : 2, col); putI(sx + 2, y + 1, P.u5); if (!edge) putI(sx + 1, y + 2, P.u5); }
      else if (f.shape === 'clip') { const sx = x + Math.round(Math.sin(age * 2 + j) * 4), rows = Q4R_CLIPV, flip = Math.floor(age * 4 + j) & 1; rows.forEach((r, a) => [...r].forEach((c, b) => { if (c === 'X') putI(flip ? sx + a : sx + b, flip ? y + b : y + a, col); })); }
      else if (f.shape === 'sticky') { const sx = x + Math.round(Math.sin(age * 2.5 + j) * 5), edge = Math.floor(age * 5 + j) % 3 === 0, h = edge ? 2 : 5; rectI(sx, y, 5, h, P.pale); rectI(sx, y, 5, 1, P.gold); rectI(sx + 5, y + 1, 1, h, P.u5); rectI(sx + 1, y + h, 5, 1, P.u5); }
      else if (f.shape === 'confetti') { const sx = x + Math.round(Math.sin(age * 7 + j) * 3), ph = Math.floor(age * 12 + j) % 3; rectI(sx, y, ph === 0 ? 3 : ph === 1 ? 2 : 1, ph === 0 ? 1 : 2, col); }
    }
  }
}
function q4rCheck(x, y, w, h, a, b) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) putI(i, j, (i + j) & 1 ? a : b); }
// a trophy (original clip art) for the promotion
function q4rTrophy(x, y) {
  const R = ['.GGGGGGGG.', 'GPGGGGGGCG', 'G.GPGGGC.G', 'G.GPGGGC.G', '.GGPGGGCG.', '..GGGGCG..', '...GGCG...', '....GC....', '....GC....', '...CCCC...', '..UUUUUU..', '..UUUUUU..'];
  R.forEach((r, j) => [...r].forEach((c, i) => { const m = { G: P.gold, P: P.pale, C: P.copper, U: P.u1 }[c]; if (m != null) putI(x + i, y + j, m); }));
}
const Q4R_UNLOCKS = ['', 'New on your toolbar: Sort and Fill Down (Ctrl+D). And you can hire an Intern.', 'New on your toolbar: PivotTable. New macro: VLOOKUP.', 'New macros: AutoSum, Conditional Formatting and the Pivot macro.', 'Your team is proud of you.', 'New macro: Power Query.', 'The corner office is yours.'];
const Q4R_MAIL = [102, 44, 270, 162];
function q4rMailIcon8(x, y) { rectI(x, y + 1, 8, 6, P.moon); frameI(x, y + 1, 8, 6, P.u1); lineI(x, y + 1, x + 3, y + 4, P.u1); lineI(x + 7, y + 1, x + 4, y + 4, P.u1); }
function q4rMailTool(id, x, y) {
  if (id === 'reply' || id === 'all') { lineI(x + 1, y + 3, x + 6, y + 3, P.wnavy); lineI(x + 1, y + 3, x + 3, y + 1, P.wnavy); lineI(x + 1, y + 3, x + 3, y + 5, P.wnavy); rectI(x + 6, y + 3, 1, 4, P.wnavy); if (id === 'all') { putI(x + 4, y + 1, P.wnavy); putI(x + 4, y + 5, P.wnavy); } }
  else if (id === 'fwd') { lineI(x, y + 3, x + 5, y + 3, P.wnavy); lineI(x + 5, y + 3, x + 3, y + 1, P.wnavy); lineI(x + 5, y + 3, x + 3, y + 5, P.wnavy); rectI(x, y + 3, 1, 4, P.wnavy); }
  else if (id === 'print') { rectI(x + 2, y, 4, 3, P.moon); frameI(x + 2, y, 4, 3, P.u4); rectI(x, y + 3, 8, 3, P.u5); frameI(x, y + 3, 8, 3, P.u1); rectI(x + 2, y + 6, 4, 2, P.moon); }
  else if (id === 'del') { lineI(x, y, x + 6, y + 6, P.u1); lineI(x + 1, y, x + 7, y + 6, P.u1); lineI(x + 6, y, x, y + 6, P.u1); lineI(x + 7, y, x + 1, y + 6, P.u1); }
  else if (id === 'up' || id === 'dn') { for (let j = 0; j < 4; j++) rectI(x + 3 - j, y + (id === 'up' ? 1 + j : 4 - j), 1 + 2 * j, 1, P.u1); }
}
const Q4R_MAILTOOLS = [['reply', 'Reply', 32], ['all', 'Reply All', 47], ['fwd', 'Forward', 41], null, ['print', '', 15], ['del', 'Delete', 35], null, ['up', '', 14], ['dn', '', 14]];
// the promotion arrives as mail from HR: a read note in the style of a 90s office mail client (original; no real product's logo)
const q4rZoom = (from, to, s) => from.map((v, i) => Math.round(lerp(v, to[i], s)));
function q4rDots(x, y, w, h) { for (let i = x; i < x + w; i += 2) { putI(i, y, P.u1); putI(i, y + h - 1, P.u1); } for (let j = y; j < y + h; j += 2) { putI(x, j, P.u1); putI(x + w - 1, j, P.u1); } }
function q4rPromo(k, title, hov) {
  const [x, y, w, h] = Q4R_MAIL;
  if (k < 0.2) {   // Windows' zoom: outlines grow from the tray's new-mail envelope to the window
    for (const d of [0, 0.07, 0.14]) { const s = clamp((k - d) / 0.2 * 1.2); if (s > 0) q4rDots(...q4rZoom([452, 224, 12, 6], Q4R_MAIL, s)); }
    return;
  }
  shadowFlat(x + 3, y + 3, w, h);
  const [cx, cy, cw, ch] = w98Window(x, y, w, h, 'Congratulations on your promotion! - Message', { icon: q4rMailIcon8 });
  let mx = cx + 4; for (const m of ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Compose', 'Help']) { text(m, mx, cy + 2, 'tiny', P.u1); putI(mx, cy + 7, P.u1); mx += measure(m, 'tiny') + 8; }
  rectI(cx, cy + 10, cw, 1, P.u5); rectI(cx, cy + 11, cw, 1, P.moon);
  let tx = cx + 3; for (const t of Q4R_MAILTOOLS) {
    if (!t) { rectI(tx + 1, cy + 14, 1, 11, P.u5); rectI(tx + 2, cy + 14, 1, 11, P.moon); tx += 6; continue; }
    const [id, lab, bw] = t; if (id === 'del' && hov && inR(hov.x, hov.y, [tx, cy + 13, bw, 13])) w98Raised(tx, cy + 13, bw, 13);
    q4rMailTool(id, tx + 3, cy + 16); if (lab) text(lab, tx + 13, cy + 17, 'tiny', P.u1); tx += bw + 1;
  }
  rectI(cx, cy + 27, cw, 1, P.u5);
  rectI(cx + 2, cy + 29, cw - 4, 9, P.pale); frameI(cx + 2, cy + 29, cw - 4, 9, P.u4);   // the high-importance bar
  text('!', cx + 6, cy + 31, 'silkb', P.crimson); text('This message was sent with High importance.', cx + 13, cy + 31, 'tiny', P.u1);
  [['From:', 'Human Resources'], ['To:', 'you'], ['Sent:', 'Mon 20:06'], ['Subject:', 'Congratulations on your promotion!']].forEach(([a, b], r) => {
    text(a, cx + 40, cy + 42 + r * 8, 'tiny', P.u4, { align: 'r' }); text(b, cx + 45, cy + 42 + r * 8, 'tiny', P.u1); });
  const by = cy + 75, bh = ch - 77; w98Sunken(cx + 2, by, cw - 4, bh, P.moon);
  const lines = ['Hi,', ...wrapTiny('Congratulations! Effective immediately you are ' + (/^[AEIOU]/.test(TITLES[title]) ? 'an ' : 'a ') + TITLES[title] + '. Your pay is up 25%.', 196), ...wrapTiny(Q4R_UNLOCKS[title], 196), 'Keep up the great work!', 'HR'];
  lines.forEach((l, i) => text(l, cx + 7, by + 5 + i * 8, 'tiny', P.u1));
  q4rTrophy(cx + cw - 22, by + 5);   // clip art, pasted into the mail
  const sk = k - 0.75; if (sk >= 0) { const sx = cx + cw - 44, sy = by + bh - 16 - (sk < 0.05 ? 1 : 0), tw = measure('APPROVED', 'micro'), sw = tw + 8;   // HR's own APPROVED stamp thunks onto the letter
    for (let n = 0; n < 2; n++) { for (let i = sx - sw / 2 + n; i < sx + sw / 2 - n; i++) { if (hash(i, sy + n, 5) > 0.08) putI(Math.round(i), sy + n, P.g5); if (hash(i, sy + 10 - n, 5) > 0.08) putI(Math.round(i), sy + 10 - n, P.g5); } for (let j = sy + n; j < sy + 11 - n; j++) { putI(Math.round(sx - sw / 2 + n), j, P.g5); putI(Math.round(sx + sw / 2 - 1 - n), j, P.g5); } }
    text('APPROVED', Math.round(sx - tw / 2), sy + 3, 'micro', P.g5); }
}
function q4rPromoGone(k) {   // closed: the mail crumples (outlines shrink to a ball) and drops into the bin
  const [x, y, w, h] = Q4R_MAIL, c = [x + w / 2 - 3, y + h / 2 - 3, 7, 7];
  if (k < 0.2) { for (const d of [0, 0.06, 0.12]) { const s = clamp((k - d) / 0.2 * 1.2); if (s < 1) q4rDots(...q4rZoom(Q4R_MAIL, c, s)); } return; }
  const f = clamp((k - 0.2) / 0.26), yy = Math.round(c[1] + (240 - c[1]) * f * f);
  q4rSprite(Q4R_BALL, c[0], yy, { K: P.u4, M: P.moon, U: P.u5 });
}

// ---------------------------------------------------------------- the frame
let Q4R_CANVAS = null, Q4R_TMP = null;
function drawQ4Live(S, tc, v = DESK_VARIANT) {
  if (!Q4R_CANVAS) { Q4R_CANVAS = document.createElement('canvas'); Q4R_CANVAS.width = GS_W; Q4R_CANVAS.height = GS_H; Q4R_TMP = document.createElement('canvas'); Q4R_TMP.width = GS_W; Q4R_TMP.height = GS_H; }
  const T = S.T, C = S.C;
  setRes(GS_W, GS_H);
  const F = buf('q4r', GS_W, GS_H); clearFrame(F); bind(F); CLIP = null;
  rectI(0, 0, W, H, P.u6);
  const showPrev = S.prev && T < S.clearT, cells = showPrev ? S.prev.cells : S.cells, sums = showPrev ? S.prev.sums : S.sums;
  const pressed = (id) => S.press.some(([t, p]) => p === id && T >= t && T < t + 0.12), pulse = Math.floor(tc * 2.5) & 1, blink = Math.floor(tc * 2) & 1;
  const hov = S.hover;
  const crunch = T >= S.crunchFrom && T < S.crunchUntil, x2 = T >= S.x2From && T < S.x2Until, sp = S.gold, step = showPrev ? 2 : q4rStepNow(S);
  const flipping = T >= S.sortT && T < S.sortT + 0.6;
  // ---- the window: the file's version climbs with each Save
  // What looks clickable but does nothing for the job (#203) is a little softer, as the taskbar's Start (#117): the
  // caption buttons, the menus, the toolbar's New, Open, Cut, Copy and Paste, the zoom, the name box and formula bar,
  // the column and row headers, the other sheet tabs and their arrows. Labels go u4, bevels lose their dark outline,
  // fields go to the face colour, and none of them lights up under the pointer. A click on them still answers (busy).
  w98Title(1, 1, W - 2, 'Microsoft Excel - Q4_report_FINAL_v' + (3 + S.saves - (showPrev ? 1 : 0)) + '.xls', { icon: xlIcon8, soft: true });
  const menu = q4rMenu();
  for (const [m, mx] of menu) { text(m, mx, 15, 'tiny', P.u4); putI(mx, 20, P.u4); }
  rectI(0, 22, W, 1, P.u5); rectI(0, 23, W, 1, P.moon);
  // ---- the toolbar: the usual six, then the toys with their names, then the zoom
  for (const [id, tx] of Q4R_STD) {
    const gold = id === 'save' && S.saveGold;
    if (gold) q4rGoldFace(tx, 25, 14, 13, pressed('save'), pulse); else if (id === 'save' && hov && inR(hov.x, hov.y, [tx, 25, 14, 13])) w98Raised(tx, 25, 14, 13);
    q4rTool(id, tx + 3, 27, id === 'save' ? (c) => c : Q4R_SOFT);
  }
  for (const sx of [49, 99, 289]) { rectI(sx + 1, 26, 1, 11, P.u5); rectI(sx + 2, 26, 1, 11, P.moon); }
  for (const [id, tx, tw, lab] of Q4R_TOYS) {
    const at = S.toyAt[id], lock = S.tShown < at, isHov = hov && inR(hov.x, hov.y, [tx, 25, tw, 13]);
    const gold = !lock && ((id === 'sum' && S.full >= 0 && !showPrev) || (id === 'sort' && S.sortCharge >= 1));
    if (gold) q4rGoldFace(tx, 25, tw, 13, pressed(id), pulse);
    else if (pressed(id)) w98Down(tx, 25, tw, 13);
    else if (isHov && !lock) w98Raised(tx, 25, tw, 13);
    if (!lock && T - S.unlockT < 2.5 && at === S.tShown && at > 0 && blink) frameI(tx - 1, 24, tw + 2, 15, P.gold);   // just unlocked
    const rot = id === 'pivot' ? S.pivotT.filter((t) => t <= T).length % 4 : 0;
    if (lock) { q4rTool(id, tx + 4, 29, () => P.moon); q4rTool(id, tx + 3, 28, () => P.u5); q4rEtched(lab, tx + 13, 29); }
    else { q4rTool(id, tx + 3, 28, (c) => c, rot); text(lab, tx + 13, 29, 'tiny', P.u1); }
    if (id === 'sort' && !lock && S.sortCharge < 1) { const n = Math.round((tw - 4) * S.sortCharge); rectI(tx + 2, 36, tw - 4, 1, P.u5); rectI(tx + 2, 36, n, 1, P.wnavy); }   // Sort charges as you type
    if (id === 'fill' && !lock && T < S.fillReady) { const n = Math.round((tw - 4) * (1 - (S.fillReady - T) / C.fillCd)); rectI(tx + 2, 36, tw - 4, 1, P.u5); rectI(tx + 2, 36, n, 1, P.wnavy); }
  }
  w98Sunken(294, 26, 30, 11, P.u6); text('100%', 297, 29, 'tiny', P.u4);
  // ---- the formula bar: the cell being typed (Excel's edit mode), or the sum
  rectI(0, 39, W, 1, P.u5);
  w98Sunken(2, 41, 40, 11, P.u6); w98Sunken(56, 41, W - 58, 11, P.u6); text('=', 46, 44, 'tiny', P.u5);
  const dg = C.digit ?? 0.03, typed = (c) => (c.d != null ? Math.min(c.d, fmt(c.v).length) + (c.d >= fmt(c.v).length ? 2 : 0) : Math.floor((T - c.t) / dg) + 1);   // digits showing: yours a key a digit, the Intern's rolling in
  const editing = cells.map((c, i) => c && T >= c.t && (c.d != null ? c.d < fmt(c.v).length : T - c.t < dg * (fmt(c.v).length + 2)) ? i : -1).filter((i) => i >= 0).pop();
  const summing = sums.find((s) => s && T >= s.t && T < s.land + 0.3);
  const nextI = cells.findIndex((c) => !c || T < c.t);   // a cell typed ahead waits its turn: the caret stays on it
  if (editing != null) { const c = cells[editing]; text(q4rAddr(editing), 6, 44, 'tiny', P.u1); text(fmt(c.v).slice(0, typed(c)), 60, 44, 'tiny', P.u1); }
  else if (summing) { const L = 'BCD'[summing.c]; text(L + '7', 6, 44, 'tiny', P.u1); text('=SUM(' + L + '2:' + L + '6)', 60, 44, 'tiny', P.u1); }
  else if (nextI >= 0 && !showPrev) text(q4rAddr(nextI), 6, 44, 'tiny', P.u1);
  // ---- the sheet: column letters, row numbers; gridlines off, the tables carry borders
  const top = 54, gy = 64, gh = 144;
  rectI(0, top, W, 10, P.u6); rectI(0, top + 9, W, 1, P.u5);
  for (const [c, x, w] of Q4R_SHEET) { rectI(x + w - 1, top, 1, 10, P.u5); text(c, x + w / 2, top + 2, 'tiny', P.u4, { align: 'c' }); }
  rectI(14, gy, W - 15, gh, P.moon);
  for (let r = 1; r <= 12; r++) { const y = q4rY(r); w98Soft(0, y, 14, 12); text(String(r), 7, y + 4, 'tiny', P.u4, { align: 'c' }); }
  const navy = (x, y, w, h, s, right, rcol = P.wsky) => { rectI(x, y, w, h, P.wnavy); text(s, x + 4, y + 4, 'silkb', P.moon); if (right) text(right, x + w - 4, y + 4, 'tiny', rcol, { align: 'r' }); };
  const box = (x, y, w, h) => frameI(x, y, w + 1, h + 1, P.u4);
  // ---- the report (A to D, rows 1 to 8)
  const inner = crunch ? P.gold : P.u6;
  navy(14, q4rY(1), 202, 12, 'Region'); Q4R_MON.forEach((m, c) => text(m, 60 + c * 52 + 48, q4rY(1) + 4, 'silkb', P.moon, { align: 'r' }));
  for (let r = 2; r <= 8; r++) rectI(14, q4rY(r) + 11, 202, 1, r === 6 ? P.u1 : inner);
  for (const x of [59, 111, 163]) rectI(x, q4rY(2), 1, 72, inner);
  Q4R_REG.forEach((n, r) => text(n, 18, q4rY(2 + r) + 4, 'tiny', P.u1));
  text('Total', 18, q4rY(7) + 4, 'silkb', P.u1); text('Review', 18, q4rY(8) + 4, 'tiny', P.u4);
  box(14, q4rY(1), 202, 96);
  // hovered cell (play): a faint gold outline invites
  if (hov && !S.promoOn && inR(hov.x, hov.y, [60, q4rY(2), 156, 72])) { const c = Math.floor((hov.x - 60) / 52), r = Math.floor((hov.y - q4rY(2)) / 12); if (r < 5) { const [x, y, w] = q4rCell(c * 5 + r); for (let i = x + 1; i < x + w - 1; i += 2) { putI(i, y, P.gold); putI(i, y + 10, P.gold); } } }
  // the cells: digits appear one by one, left-aligned with a caret (Excel's edit mode), then snap right; a paid cell flashes moss
  cells.forEach((c, i) => {
    if (!c || T < c.t) return;
    const s = fmt(c.v), n = typed(c), [x, y, w] = q4rCell(i), ink = c.by === 'you' ? P.u1 : P.u4, half = c.d != null && c.d < s.length;
    if (half) rectI(x, y, w - 1, 11, P.moon);   // half typed: no flash yet, it pays on its last digit
    else if (T - c.t < 0.1) rectI(x, y, w - 1, 11, P.pale); else if (T - c.t < 0.25) rectI(x, y, w - 1, 11, P.g6);
    if (flipping) { rectI(x + 2, y + 1, w - 5, 9, P.u1); rectI(x + 2, y + 5, w - 5, 1, P.u4); const r2 = String(Math.floor(hash(i, Math.floor(tc * 24), 12) * 9000 + 1000)); text(r2, x + w - 5, y + 3, 'tiny', P.moon, { align: 'r' }); return; }
    if (n < s.length + 2) { const part = s.slice(0, n); text(part, x + 3, y + 4, 'tiny', ink); rectI(x + 4 + measure(part, 'tiny'), y + 2, 1, 8, P.u1); }
    else text(s, x + w - 5, y + 4, 'tiny', ink, { align: 'r' });
  });
  // the totals: gold when the month is full (click it, or Space); then they count up
  for (let c = 0; c < 3; c++) {
    const [x, y, w] = q4rTot(c), s = sums[c];
    if (s) {
      const k = clamp((T - s.t) / C.roll), shown = k >= 1 ? s.total : Math.floor(s.total * q4rEase(k));
      if (pressed('sum' + c)) q4rGoldFace(x, y, w - 1, 11, true, false);
      text(fmt(shown), x + w - 5, y + 4, 'silkb', P.u1, { align: 'r' });
    } else if (S.full === c && !showPrev) {
      q4rGoldFace(x, y, w - 1, 11, false, pulse); glyph('sigma', x + 4, y + 3, P.u1); text(sp === 'sum' ? 'Space' : 'Sum', x + w - 5, y + 4, 'tiny', P.u1, { align: 'r' });
    }
  }
  // the Review row: each month's stamp lands in its own cell
  for (let c = 0; c < 3; c++) { const s = sums[c], [x, y, w] = q4rRev(c); if (!s) continue; if (T >= s.land && T < s.land + 0.1) rectI(x, y, w - 1, 11, P.pale);
    if (T >= s.land) { if (s.st === 'none') text('-', x + w / 2, y + 4, 'tiny', P.u5, { align: 'c' }); else q4rStamp(s.st, x + w / 2, y, T - s.land, 11 + c + 3 * (showPrev ? S.prev.sheet : S.sheet)); } }
  // the next empty cell marches gold, with a caret that asks to be typed into
  if (nextI >= 0 && S.full < 0 && !showPrev && editing == null && !flipping && !S.promoOn) {
    const [x, y, w] = q4rCell(nextI); smMarch(x, y, w - 1, 11, tc); if (blink) rectI(x + 3, y + 2, 1, 8, P.u1);
  }
  // the Intern's own cursor: a grey dotted frame where he is typing
  if (S.intern && T - S.internLast < 0.5 && S.internCell >= 0 && !showPrev) { const [x, y, w] = q4rCell(S.internCell); for (let i = x; i < x + w - 1; i += 2) { putI(i, y, P.u4); putI(i, y + 10, P.u4); } for (let j = y; j < y + 11; j += 2) { putI(x, j, P.u4); putI(x + w - 2, j, P.u4); } }
  // a golden cell: gold with its number, a bar along its foot that runs out in 4 s
  if (S.goldNow) { const g = S.goldNow, age = T - g.t, [x, y, w] = q4rCell(g.i), c = cells[g.i];
    rectI(x, y, w - 1, 11, P.gold); rectI(x, y, w - 1, 1, P.pale); text('$', x + 3, y + 4, 'tiny', P.u1); if (c) text(fmt(c.v), x + w - 5, y + 4, 'tiny', P.u1, { align: 'r' });
    rectI(x, y + 10, Math.round((w - 1) * (1 - age / C.goldLife)), 1, P.copper);
    if (Math.floor(tc * 6) & 1) putI(x + 6 + Math.floor(hash(Math.floor(tc * 6), 1, 3) * (w - 12)), y + 2, P.moon); }
  // ---- YOUR JOB: the three steps in order, what each pays; the step you're on is gold
  navy(14, q4rY(9), 202, 12, 'Your job', S.tShown >= 1 ? 'Fill Down: Ctrl+D' : '');
  const hustle = S.hustleX * S.mult, done = cells.filter((c) => c && T >= c.t && !(c.d != null && c.d < fmt(c.v).length)).length, nsum = sums.filter(Boolean).length;
  const steps = [   // (done: cells all in)
    ['1', 'Type the sales: 3 keys', done + '/15', q4rMoney(S.cellNow) + ' a cell'],
    ['2', 'Sum each month: Space', nsum + '/3', q4rMoney(C.sum * hustle) + ' a month'],
    ['3', 'Save the report: Ctrl+S', S.ready ? '1/1' : '0/1', q4rMoney(C.save * hustle) + ' + stamps'],
  ];
  steps.forEach(([n, s, cnt, pay], k) => {
    const [x, y, w] = q4rStep(k), cur = k === step && !S.promoOn, ok = k === 0 ? done === 15 : k === 1 ? nsum === 3 : showPrev;
    if (cur) q4rGoldFace(x + 1, y, w - 1, 11, k === 2 && pressed('save'), pulse);
    if (ok && !cur) glyph('check', x + 3, y + 3, P.g5); else text(n, x + 5, y + 4, 'silkb', cur ? P.u1 : P.u4);
    text(s, x + 14, y + 4, 'tiny', cur ? P.u1 : ok ? P.u4 : P.u1);
    text(cnt, x + 126, y + 4, 'tiny', cur ? P.u1 : P.u4, { align: 'r' });
    text(pay, x + w - 4, y + 4, 'tiny', cur ? P.u1 : P.g3, { align: 'r' });
    if (k < 2) rectI(x + 1, y + 11, w - 1, 1, P.u6);
  });
  box(14, q4rY(9), 202, 48);
  // ---- TONIGHT'S PAY: the money, what the last thing paid and why, the next title
  { const [x, y, w] = Q4R_MONEY;
    navy(x, y, w, 12, "Tonight's pay");   // Q4 is a design name (#196): tonight's Excel earnings
    let cx = x + w - 4;   // the multipliers, right to left, each in its own chip
    Q4R_HUSTLE = null;
    const titleR = x + 4 + measure("Tonight's pay", 'silkb') + 4;   // the chips never cover the header's words: short forms when it's tight
    for (const [on, lab0, col] of [[true, 'Hustle x' + S.hustleX.toFixed(1), P.copper], [x2, 'Sort x2 ' + Math.ceil(S.x2Until - T) + 's', P.gold], [crunch, 'Crunch x5 ' + Math.ceil(S.crunchUntil - T) + 's', P.gold]]) {
      if (!on) continue; let lab = lab0; if (cx - measure(lab, 'tiny') - 6 < titleR) lab = lab.replace(/^\w+ /, ''); const cw = measure(lab, 'tiny') + 6; cx -= cw; rectI(cx, y + 2, cw, 8, col); text(lab, cx + 3, y + 4, 'tiny', P.u1);
      if (!Q4R_HUSTLE) Q4R_HUSTLE = [cx, y + 1, cw, 10];   // the first chip is Hustle's: hovered, the status bar explains it (#196)
      cx -= 3; }
    const bump = S.pay.some(([t]) => T - t >= 0 && T - t < 0.06) ? 1 : 0, money = q4rMoney(Math.max(0, S.shownTonight ?? S.shownWallet));   // tonight's Q4 earnings (Paweł, 2026-11-29)
    q4rBigText(money, x + 6, y + 17 - bump, P.g3, P.g4);
    const rx = x + 166;
    text(S.intern ? 'Macros pay' : 'A cell pays', rx, y + 16, 'tiny', P.u4);
    text(S.intern ? q4rMoney(S.rate) + ' a second' : q4rMoney(S.cellNow), rx, y + 25, 'tiny', P.g3);
    // the ledger: the last thing that paid (or cost), and what it was
    const L = S.log.filter((l) => l.t <= T).pop(), ly = q4rY(4);
    rectI(x + 1, ly, w - 1, 1, P.u6);
    if (L) { if (T - L.t < 0.15) rectI(x + 1, ly + 1, w - 1, 10, L.amt < 0 ? P.u6 : P.g6);
      const D = L.st && Q4R_ST[L.st]; text(L.s, x + 4, ly + 4, 'tiny', D && D.col ? D.col() : P.u1);
      if (L.amt) text((L.amt < 0 ? '-' : '+') + q4rMoney(Math.abs(L.amt)), x + w - 4, ly + 4, 'tiny', L.amt < 0 ? P.crimson : P.g3, { align: 'r' }); }
    else text('Typing pays. So does everything else.', x + 4, ly + 4, 'tiny', P.u4);
    // the next title
    const ty = q4rY(5), tS = S.tShown, need = S.at[Math.min(6, tS + 1)], from = S.at[tS], life = S.life - (S.wallet - S.shownWallet), k = clamp((life - from) / (need - from));
    rectI(x + 1, ty, w - 1, 1, P.u6);
    text(TITLES[tS], x + 4, ty + 4, 'tiny', P.u1);
    const bx = x + 64, bw = 92; rectI(bx, ty + 2, bw, 8, P.moon); frameI(bx, ty + 2, bw, 8, P.u5); rectI(bx + 1, ty + 3, Math.round((bw - 2) * k), 6, P.g6); rectI(bx + 1, ty + 3, Math.round((bw - 2) * k), 1, P.g5);
    text(Q4R_SHORT[Math.min(6, tS + 1)] + ' at ' + q4rMoney(need).replace('.00', ''), x + w - 4, ty + 4, 'tiny', P.u4, { align: 'r' });
    box(x, y, w - 1, 60);
  }
  // ---- MACROS: all six, each in its own row
  { const [x, y, w] = Q4R_MACS;
    navy(x, y, w, 12, 'Macros', S.focus ? 'Up, Down, Enter: buy   Esc' : 'They work while you play.  Alt+M');
    S.mac.forEach((m, k) => {
      const [rx, ry] = q4rMacRow(k), [bx, by, bw, bh] = q4rBuy(k), locked = S.tShown < m.at, c = m.cost, owned = m.own, have = m.have ?? S.shownWallet, ok = !locked && have >= c;   // the first Intern: saved up from Q4's own pay
      if (k) rectI(x + 1, ry, w - 1, 1, P.u6);
      if (locked) { q4rEtched(m.name, rx + 4, ry + 4); q4rEtched(m.fx, rx + 92, ry + 4); q4rEtched('at ' + Q4R_SHORT[m.at], bx + bw / 2, ry + 4, { align: 'c' }); }
      else {
        text(m.name, rx + 4, ry + 4, 'tiny', P.u1); text(m.fx, rx + 92, ry + 4, 'tiny', P.u4);
        if (owned) text('x' + owned, 397, ry + 4, 'tiny', P.copper, { align: 'c' });
        if (ok) q4rGoldFace(bx, by, bw, bh, T - S.buyT < 0.12 && S.buyK === k, pulse && !owned);
        else { w98Raised(bx, by, bw, bh); const n = Math.round((bw - 4) * clamp(have / c)); rectI(bx + 2, by + 2, n, bh - 4, P.g6); }   // fills as you save up
        text((ok ? 'Buy ' : '') + q4rMoney(c), bx + bw / 2, by + 3, 'tiny', P.u1, { align: 'c' });
      }
      if (S.focus && S.focusK === k) for (let i = rx + 1; i < rx + w - 1; i += 2) { putI(i, ry + 1, P.u1); putI(i, ry + 10, P.u1); }
    });
    box(x, y, w - 1, 84);
  }
  // AUDIT-PROOF flashes the whole sheet copper for 0.15 s (so the room flashes too)
  const audit = sums.find((s) => s && s.st === 'AUDIT-PROOF' && T >= s.land && T < s.land + 0.15);
  if (audit) for (let j = gy; j < gy + gh; j++) for (let i = 14; i < W - 1; i++) if (((i + j) & 1) && B.I[j * W + i] === P.moon) B.I[j * W + i] = P.ember;
  // ---- the sheet tabs, the status bar (what to do now, or why that click didn't work; the last key)
  const sy2 = 209; rectI(0, sy2 - 1, W, 1, P.u5);
  [['Q4', true], ['Q3_old', false], ['Sheet3', false]].forEach(([n, on], k) => { const x = 30 + k * 44; rectI(x, sy2, 42, 10, on ? P.moon : P.u6); frameI(x, sy2 - (on ? 1 : 0), 42, on ? 11 : 10, on ? P.u1 : P.u5); if (on) rectI(x + 1, sy2 - 1, 40, 1, P.moon); text(n, x + 21, sy2 + 3, 'tiny', on ? P.u1 : P.u4, { align: 'c' }); });
  for (const k of [0, 1]) w98Soft(4 + k * 11, sy2, 10, 10);
  const stY = H - 11; rectI(0, stY - 1, W, 1, P.moon);
  const lastSt = S.status.filter(([t]) => T - t >= 0 && T - t < 1.6).pop();
  const hovHustle = S.hustleTip && hov && Q4R_HUSTLE && inR(hov.x, hov.y, Q4R_HUSTLE);
  const status = lastSt ? lastSt[1] : hovHustle ? S.hustleTip : S.promoOn ? 'New mail from HR. Enter, or click to close it.' : T - S.saveT < 1.3 ? 'Saved as Q4_report_FINAL_v' + (3 + S.saves) + '.xls.'
    : S.goldNow ? 'A golden cell! Click it, or Space.' : S.full >= 0 ? 'Month full. Click its Total, or Space.' : S.saveGold ? 'Report done. Save it: Ctrl+S, or the floppy.'
    : S.unlockT > 0 && T - S.unlockT < 4 ? (S.tShown === 1 ? 'New: Sort and Fill Down. You can hire an Intern.' : 'New on the toolbar: PivotTable.') : sp === 'buy' ? 'You can hire an Intern: Space, or click Buy.'
    : S.intern && !S.canType ? 'Sheet full. The Intern waits for you.' : S.intern && T - S.internLast < 0.5 ? 'The Intern is typing.' : S.lastIn == null ? 'Type anything.' : editing != null ? 'Enter' : 'Ready';
  w98Sunken(2, stY, W - 46, 10, P.u6); text(status, 5, stY + 3, 'tiny', lastSt && lastSt[2] ? P.crimson : P.u1);
  w98Sunken(W - 42, stY, 40, 10, P.u6);
  { const kf = S.keys.filter((k) => T - k.t >= 0 && T - k.t < 0.3).pop(); if (kf) { const kw = measure(kf.k, 'tiny') + 6; w98Down(W - 22 - kw / 2, stY + 1, kw, 8); text(kf.k, W - 22, stY + 3, 'tiny', P.u1, { align: 'c' }); } else text('NUM', W - 6, stY + 3, 'tiny', P.u1, { align: 'r' }); }
  if (S.goldNow) { const [x, y, w] = q4rCell(S.goldNow.i);   // three twinkles take turns round a golden cell
    for (let k = 0; k < 3; k++) { const ph = T * 1.6 + k / 3, n = Math.floor(ph), f = ph - n, side = Math.floor(hash(n, k, 21) * 4), u = hash(n, k, 22);
      const [sx, sy] = side === 0 ? [x + u * w, y - 2] : side === 1 ? [x + u * w, y + 12] : side === 2 ? [x - 2, y + u * 11] : [x + w + 1, y + u * 11];
      q4rStar(Math.round(sx), Math.round(sy), f < 0.3 ? 1 : f < 0.6 ? 2 : f < 0.85 ? 1 : 0, P.gold); } }
  if (crunch) for (let k = Math.max(0, Math.floor((T - S.crunchFrom - 1.1) / 0.035)); S.crunchFrom + k * 0.035 <= T; k++) {   // Crunch time: embers rise off the report
    const ts = S.crunchFrom + k * 0.035, age = T - ts; if (age > 1.1 * (0.6 + 0.4 * hash(k, 3, 41)) || ts > S.crunchUntil) continue;
    const x = Math.round(62 + hash(k, 1, 41) * 152 + Math.sin(age * 7 + k) * 2), y = Math.round(q4rY(8) - 2 - age * 55 * (0.6 + 0.4 * hash(k, 2, 41)));
    putI(x, y, k % 3 === 0 ? P.pale : k & 1 ? P.gold : P.ember); putI(x, y + 1, P.copper); if (age < 0.5) putI(x, y + 2, P.copper); }
  q4rFx(S, T);
  if (S.promoOn) q4rPromo(T - S.promoT, S.promoTitle, hov, S.promoSent);
  else if (S.promoT != null && T >= S.promoEnd && T < S.promoEnd + 0.5) q4rPromoGone(T - S.promoEnd);
  if (S.promoT != null && T < S.promoEnd + 4) q4rFx(S, T, true);
  // the reference's scripted pointer, for the stills only (test/q4stills.py); the game uses CSS cursors (q4Cursor)
  if (S.ptr) { const pa = S.ptr, overCell = inR(pa.x, pa.y, [14, gy, 202, 96]) && !S.promoOn, d = pa.down ? 1 : 0; if (overCell) ptr(PTR_CELL, pa.x - 4 + d, pa.y - 4 + d); else ptr(PTR_ARROW, pa.x + d, pa.y + d); }
  usePal(deskSet(v));
  composeInto(Q4R_CANVAS.getContext('2d'), F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
  usePal(PAL_BASE);
  const shk = sums.find((q) => q && q.st === 'AUDIT-PROOF' && T >= q.land && T < q.land + 0.3);
  if (shk) {
    const dt = T - shk.land, a = 3 * (1 - dt / 0.3), dx = Math.round(Math.sin(dt * 70) * a), dy = Math.round(Math.cos(dt * 53) * a * 0.6), g = Q4R_TMP.getContext('2d'), c = Q4R_CANVAS.getContext('2d');
    g.clearRect(0, 0, GS_W, GS_H); g.drawImage(Q4R_CANVAS, 0, 0); c.fillStyle = '#0a0814'; c.fillRect(0, 0, GS_W, GS_H); c.drawImage(Q4R_TMP, dx, dy); }
  return Q4R_CANVAS;
}
let Q4R_MENU_C = null;
const q4rMenu = () => Q4R_MENU_C || (Q4R_MENU_C = (() => { let mx = 6; return ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Data', 'Window', 'Help'].map((m) => { const r = [m, mx, measure(m, 'tiny')]; mx += r[2] + 9; return r; }); })());
const Q4R_JOKES = { File: 'File. Busy, busy.', Edit: 'Edited. Very busy.', View: 'Viewed. Nice view.', Insert: 'Inserted nothing.', Format: 'Formatted. Looks pro.', Tools: 'Tools. Very pro.', Data: 'So much data.', Window: 'One window is enough.', Help: 'No help is coming.',
  new: 'New sheet? Finish this one.', open: 'Q3_old.xls can wait.', cut: 'Cut. Nobody noticed.', copy: 'Copied. Nobody checks.', paste: 'Pasted. Looks busy.', zoom: '100%. Looks busy.', money: 'Counted the money again.', title: 'Read the job title again.' };

// ---------------------------------------------------------------- what a click means (the mouse); the keys are the game's (systems/q4.ts, q4Key)
const q4rLockedTip = (at) => 'Unlocks at ' + TITLES[at] + '.';
function q4Hit(x, y, S) {
  if (S.promoOn) return { a: 'closePromo' };
  const gi = S.goldNow ? S.goldNow.i : -1;
  if (gi >= 0 && inR(x, y, q4rCell(gi))) return { a: 'gold' };
  // the toolbar
  if (y >= 25 && y < 38) {
    const toy = Q4R_TOYS.find(([, tx, tw]) => x >= tx && x < tx + tw);
    if (toy) { const [id] = toy, at = S.toyAt[id]; if (S.tShown < at) return { a: 'ding', tip: q4rLockedTip(at) };
      if (id === 'sum') return S.full >= 0 ? { a: 'sum' } : { a: 'ding', tip: 'Fill a month first.' };
      if (id === 'sort') return S.sortCharge >= 1 ? { a: 'sort' } : { a: 'ding', tip: 'Sort charges as you type.' };
      if (id === 'fill') return S.fillOk ? { a: 'fill' } : { a: 'ding', tip: S.canType ? 'Fill Down is resting.' : 'Nothing to fill.' };
      return { a: 'pivot' }; }
    const t = Q4R_STD.find(([, tx]) => x >= tx && x < tx + 14);
    if (t) { if (t[0] === 'save') return S.ready ? { a: 'save' } : { a: 'ding', tip: 'Sum all three months first.' }; return { a: 'busy', tip: Q4R_JOKES[t[0]] }; }
    if (x >= 294 && x < 324) return { a: 'busy', tip: Q4R_JOKES.zoom };
    return { a: 'busy', tip: 'Toolbar. Looks busy.' };
  }
  if (y >= 13 && y < 22) { const m = q4rMenu().find(([, mx, mw]) => x >= mx - 3 && x < mx + mw + 3); if (m) return { a: 'busy', tip: Q4R_JOKES[m[0]] }; }
  if (y < 13) return x >= 440 ? { a: 'ding', tip: 'Tab goes back to the game.' } : { a: 'busy', tip: 'Looks busy.' };
  // the report: Totals sum, everything else types
  for (let c = 0; c < 3; c++) if (inR(x, y, q4rTot(c))) { if (S.full === c) return { a: 'sum', c }; return S.sums[c] ? { a: 'ding', tip: Q4R_MON[c] + ' is summed.' } : { a: 'ding', tip: 'Fill ' + Q4R_MON[c] + ' first.' }; }
  const typeOr = () => (S.canType ? { a: 'type' } : S.full >= 0 ? { a: 'sum' } : S.ready ? { a: 'ding', tip: 'Report done. Save it: the floppy, or Ctrl+S.' } : { a: 'ding', tip: 'Month full. Sum it.' });   // a click on the report types a digit, then sums; never saves
  if (inR(x, y, Q4R_TABLE)) return typeOr();
  // YOUR JOB: each step is a button for itself
  for (let k = 0; k < 3; k++) if (inR(x, y, q4rStep(k))) {
    if (k === 0) return typeOr();
    if (k === 1) return S.full >= 0 ? { a: 'sum' } : { a: 'ding', tip: 'Fill a month first.' };
    return S.ready ? { a: 'save' } : { a: 'ding', tip: 'Sum all three months first.' };
  }
  if (inR(x, y, Q4R_JOB)) return { a: 'busy', tip: 'Read the job again.' };
  // MACROS: each row's Buy
  for (let k = 0; k < 6; k++) if (inR(x, y, q4rMacRow(k))) { const m = S.mac[k];
    if (S.tShown < m.at) return { a: 'ding', tip: q4rLockedTip(m.at) };
    if (!inR(x, y, q4rBuy(k))) return { a: 'busy', tip: 'Read about ' + m.name + '.' };
    return S.wallet >= m.cost ? { a: 'buy', id: m.id } : { a: 'ding', tip: 'Not enough money yet: ' + q4rMoney(m.cost) + '.' }; }
  if (inR(x, y, Q4R_MACS)) return { a: 'busy', tip: 'Macros. Very pro.' };
  if (inR(x, y, Q4R_MONEY)) return { a: 'busy', tip: y >= q4rY(5) ? Q4R_JOKES.title : Q4R_JOKES.money };
  if (y >= 209 && y < 219) { const k = Math.floor((x - 30) / 44); if (x >= 30 && k >= 0 && k < 3) return { a: 'busy', tip: ['This one.', 'Last quarter. Don\'t look.', 'Empty, like Sheet2.'][k] }; }
  return { a: 'busy', tip: 'Clicked a cell. Looks busy.' };
}

// ---------------------------------------------------------------- a still Q4 for the page's own desk mockup (drawDesk)
const Q4_DEMO = (t) => ({ T: 5, hover: null, C: { cell: 0.05, sum: 0.6, save: 1.2, fillCd: 6, goldLife: 4, roll: 0.4 }, at: [0, 75, 600, 3000, 12000, 50000, 200000],
  toyAt: { sum: 0, sort: 1, fill: 1, pivot: 2 }, sheet: 0, cells: [1204, 980, 1415, 760, 2210, 610, 0, 0, 0, 0, 0, 0, 0, 0, 0].map((v) => (v ? { v, t: -50, by: 'you' } : null)),
  sums: [{ c: 0, t: -49, land: -48, total: 6569, st: 'CHECKED', amt: 0 }, null, null], saves: 0, prev: null, clearT: -99, saveT: -99, life: 4.2, title: 0, tShown: 0,
  wallet: 4.2, shownWallet: 4.2, pay: [], mult: 1, hustleX: 1.8, cellNow: 0.09, rate: 0, full: -1, ready: false, saveGold: false, goldNow: null, promoOn: false,
  fillOk: false, gold: null, promoT: null, promoEnd: null, promoTitle: 0, promoSent: '', log: [{ t: 4, s: 'C2 typed', amt: 0.09 }], status: [], keys: [], press: [], fx: [],
  crunchFrom: -99, crunchUntil: -99, x2From: -99, x2Until: -99, sortCharge: 0, sortT: -99, fillReady: -99, fillT: -99, pivotT: [], unlockT: -99, buyT: -99, buyK: -1,
  focus: false, focusK: 0, lastIn: 4, internLast: -99, internCell: -1, intern: 0,
  mac: [['intern', 'Intern', 'Types a cell every 2 s', 0, 15], ['vlookup', 'VLOOKUP', 'Cells pay +25%', 2, 300], ['autosum', 'AutoSum', 'Sums and saves', 3, 1500],
    ['condfmt', 'Conditional Formatting', 'Better stamps', 3, 2000], ['pivotm', 'Pivot macro', 'Spins the Pivot', 3, 4000], ['pq', 'Power Query', 'Macros earn x2', 5, 20000]].map(([id, name, fx, at, cost]) => ({ id, name, fx, at, cost, own: 0 })) });
function drawQ4(t, v = DESK_VARIANT) { return drawQ4Live(Q4_DEMO(t), t, v); }
