// ===========================================================================
// The right screen: desk + monitor, 492 × 360 at x 148 of the 640 × 360 grid. Real life, drawn as modern pixel
// art: a dark room lit almost only by the monitor, whose light takes the colour of what is on screen (sampled
// every frame). Mac OS 8 Platinum chrome on the taskbar, iOS on the phone, flat glass cards for YOU and the feed,
// the Tonight note in a slanted ballpoint hand. The game screen (474 × 232) is pasted in at 9, 8.
// ===========================================================================
const RS_W = 492, RS_H = 360;
const RSZ = { bezel: [4, 3, 484, 260], game: [9, 8, 474, 232], task: [9, 241, 474, 15], desk: [0, 263, 492, 97], phone: [0, 268, 120, 92], keys: [96, 282, 360, 78], you: [338, 267, 151, 26], feed: [338, 296, 151, 61] }   // the YOU card and the game chat: one column from x 338 to the edge (#138);

// ---------------------------------------------------------------- the desk's own palette (three variants + backup)
// Three worlds, one core. Every world palette keeps the same eight anchors in the same slots: the ink (void), the
// paper (moon), and the six meaning colours: gold (money, the next action), crimson (danger), arcane (Tired, magic),
// dusk pink (her), pale cyan (Zone, the headset), moss (HP, money, success). The other 24 slots are the world's own,
// so the desk code (which names slots, not colours) draws in any of them.
const CORE8 = { void: '#0a0814', moon: '#f2efdc', gold: '#f1a934', crimson: '#d23c5a', arcane: '#8b5ad6', d6: '#d9a69c', s6: '#81c1c8', g5: '#749970' };
// slot 32, 'steel', is the knight's class colour (Moonwell's s5): with violet and gold it makes the three class
// colours the desk shares with the game, so a hero's keys light in the colour of his portrait's outline
const STEEL = '#5398b5'; P.steel = 32;
// slot 33, 'ember', is the rogue's class colour (Moonwell's copper): UI-only on the desk, so it never enters the dither
const EMBER = '#c16229'; P.ember = 33;
// slots 34 to 36: the Windows 98 title-bar blues (navy, blue, sky), UI-only, only ever on the monitor's glass (win98.js)
const WIN98 = ['#0b1d5a', '#1f4a9c', '#4a86cf']; P.wnavy = 34; P.wblue = 35; P.wsky = 36;
const deskHexes = (o) => [CORE8.void, o.s1, o.s2, o.s3, o.s4, o.s5, CORE8.s6, o.g1, o.g2, o.g3, o.g4, CORE8.g5, o.g6, o.d1, o.d2, o.d3, o.d4, o.d5, CORE8.d6,
  o.u1, o.u2, o.u3, o.u4, o.u5, o.u6, CORE8.moon, o.wine, o.copper, CORE8.gold, o.pale, CORE8.crimson, CORE8.arcane, STEEL, EMBER, ...WIN98];
const DESK_RAMPS = [
  [P.void, P.s1, P.s2, P.s3, P.s4, P.s5, P.moon],            // hardware: the world's neutrals (no cyan in it: cyan means Zone)
  [P.void, P.d2, P.wine, P.copper, P.gold, P.pale],
  [P.void, P.s2, P.arcane, P.d6, P.moon],
  [P.void, P.d2, P.wine, P.crimson],
  [P.void, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.moon],
  [P.void, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.moon],
  [P.void, P.u1, P.u2, P.u3, P.u4, P.u5, P.u6, P.moon],
];
const DESK_VARIANTS = {
  moonwell: { name: 'Moonwell 32 (backup)', amb: [0.1, 0.09, 0.15], knight: 's5' },
  // A: the home is warm. Walnut, brass, beige, warm graphite; shadows sink to aubergine, highlights to cream. The
  // cold comes only from the screen; a faint warm light from the room behind you (her side) meets it on the desk.
  tungsten: { name: 'A · Tungsten', amb: [0.12, 0.09, 0.08], knight: 's5', behind: [1.35, 0.82, 0.48], hexes: deskHexes({
    s1: '#1a1619', s2: '#2a2428', s3: '#3e373a', s4: '#5b5352', s5: '#8a8079',
    g1: '#141a12', g2: '#22301c', g3: '#34512a', g4: '#50733f', g6: '#b9c693',
    d1: '#1d1316', d2: '#321e23', d3: '#4c2c31', d4: '#6e4144', d5: '#9a6160',
    u1: '#1e130e', u2: '#351f15', u3: '#54301d', u4: '#7a4a2b', u5: '#a9835c', u6: '#d8c6a2',
    wine: '#6e2626', copper: '#c4682c', pale: '#f8dfa0' }) },
  // B: reality is grey. Neutral greys with no hue shift, greige wood, true Platinum grey; the meaning colours and
  // the screen's light are the only colour on the desk.
  graphite: { name: 'B · Graphite (chosen)', amb: [0.145, 0.145, 0.155], knight: 's5', hexes: deskHexes({
    s1: '#17191e', s2: '#24272e', s3: '#363b44', s4: '#525a65', s5: '#828b96',
    g1: '#171b19', g2: '#232b27', g3: '#33473b', g4: '#4c6553', g6: '#b3bdb2',
    d1: '#1b191c', d2: '#2b282c', d3: '#423d43', d4: '#625b62', d5: '#8e858d',
    u1: '#1b1917', u2: '#2b2723', u3: '#433d37', u4: '#625a51', u5: '#8d8479', u6: '#c9c3b8',
    wine: '#5e333a', copper: '#a9744b', pale: '#eee5c6' }) },
  // C: a gamer's room at 2 a.m. Split tone: violet shadows, teal mids, peach highlights; a magenta LED strip
  // behind the monitor washes the wall.
  neon: { name: 'C · Neon', amb: [0.12, 0.07, 0.16], knight: 'moon', led: [1.5, 0.45, 1.15], hexes: deskHexes({
    s1: '#160f26', s2: '#22183e', s3: '#31245c', s4: '#46377d', s5: '#6c5ca6',
    g1: '#0a1c21', g2: '#0c3337', g3: '#0f5049', g4: '#1d7a66', g6: '#92e0bf',
    d1: '#200d28', d2: '#3b123f', d3: '#631c5c', d4: '#962c78', d5: '#d0509a',
    u1: '#22121e', u2: '#3a1c29', u3: '#5d2f36', u4: '#8a4a45', u5: '#c0775e', u6: '#efb38a',
    wine: '#671d3c', copper: '#e57338', pale: '#ffdda6' }) },
};
let DESK_VARIANT = 'graphite';
function deskSet(v) { const d = DESK_VARIANTS[v]; return d.set || (d.set = d.hexes ? makePalSet(d.hexes, DESK_RAMPS, 33) : makePalSet([...PAL_BASE.PAL.slice(0, 32), STEEL, EMBER, ...WIN98], RAMP_IDX, 33)); }

// small glyphs Tiny5 does not have
const GL = {
  star: ['..x..', '.xxx.', 'xxxxx', '.x.x.'],
  check: ['....x', '...x.', 'x.x..', '.x...'],
  cross: ['x..x', '.xx.', '.xx.', 'x..x'],
  bang: ['x', 'x', '.', 'x'],
  power: ['..x..', 'x.x.x', 'x...x', 'x...x', '.xxx.'],
  phone: ['xx...', 'x....', 'x....', '.x..x', '..xxx'],
  bolt: ['..x', '.x.', 'xxx', '.x.', 'x..'],
  lstroke: ['.x..', '.x.x', '.xx.', 'xx..', '.x..', '.x..'],
  sigma: ['xxxx', 'x...', '.x..', 'x...', 'xxxx'],
  batt: ['xxxxx.', 'xxxxxx', 'xxxxx.'],
  wifi: ['.xxx.', 'x...x', '.xxx.', '..x..'],
  // the tray's speaker (#167): the cone, its waves while the music plays; muted, a crimson x where the waves were
  spk: ['...x', '..xx', 'xxxx', 'xxxx', 'xxxx', '..xx', '...x'],
  waves: ['..', 'x.', '.x', '.x', '.x', 'x.', '..'],          // the inner arc, ) facing out of the cone
  waves2: ['x.', '.x', '.x', '.x', '.x', '.x', 'x.'],         // the outer, taller
  mutex: ['x.x', '.x.', 'x.x'],
};
const glyph = (g, x, y, idx) => GL[g].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') putI(x + i, y + j, idx); }));

// ---------------------------------------------------------------- the static layer: room, bezel, desk, mat, keyboard
let DESK_LAYER = null;
const KEYROWS = [
  [['Esc', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['⌫', 2]],
  [['Tab', 1.5], ['Q', 1], ['W', 1], ['E', 1], ['R', 1], ['T', 1], ['Y', 1], ['U', 1], ['I', 1], ['O', 1], ['P', 1], ['[', 1], [']', 1], ['\\', 1.5]],
  [['Caps', 1.75], ['A', 1], ['S', 1], ['D', 1], ['F', 1], ['G', 1], ['H', 1], ['J', 1], ['K', 1], ['L', 1], [';', 1], ['\'', 1], ['Enter', 2.25]],
  [['Shift', 2.25], ['Z', 1], ['X', 1], ['C', 1], ['V', 1], ['B', 1], ['N', 1], ['M', 1], [',', 1], ['.', 1], ['/', 1], ['Shift', 2.75]],
  [['Ctrl', 1.25], ['Opt', 1.25], ['Cmd', 1.25], ['', 6.25], ['Cmd', 1.25], ['Opt', 1.25], ['Fn', 1.25], ['Ctrl', 1.25]],
];
// hotkeys light up in the colour of what they drive: knight steel, rogue ember, mage arcane, priest gold;
// Tab (Excel) green; H (headset, Zone) cyan; G (Goblin Fuel) moss
const KEYLIT = { '1': 'steel', '2': 'steel', '3': 'steel', Q: 'ember', W: 'ember', E: 'ember', A: 'arcane', S: 'arcane', D: 'arcane', Z: 'gold', X: 'gold', C: 'gold', Tab: 'g5', H: 's6', G: 'g5' };
const KEYGLOW = { steel: [0.6, 0.95, 1.3], ember: [1.4, 0.72, 0.42], arcane: [0.95, 0.65, 1.5], gold: [1.3, 0.9, 0.5], g5: [0.7, 1.2, 0.8], s6: [0.6, 1.05, 1.3] };
// ---------------------------------------------------------------- the camera
// First person, looking straight at the monitor; eye level at the monitor's top edge, so the desk's depth lines run
// to a vanishing point at (246, 3). World units: the eye's height above the desk = 1. A point (X across, Z ahead,
// Y up from the desk) lands at x = 246 + f X / Z, y = 3 + f (1 - Y) / Z. The monitor's foot is at Z = f / 260.
const CAM = { cx: 246, cy: 3, f: 479 };
const proj = (X, Z, Y = 0) => [CAM.cx + (CAM.f * X) / Z, CAM.cy + (CAM.f * (1 - Y)) / Z];
const unproj = (x, y, Y = 0) => { const Z = (CAM.f * (1 - Y)) / (y - CAM.cy); return [((x - CAM.cx) * Z) / CAM.f, Z]; };
// convex polygon fill (screen space), fn(x, y) per pixel
function fillPoly(pts, fn) {
  let y0 = Infinity, y1 = -Infinity; for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = Math.max(0, Math.ceil(y0 - 0.5)); y <= Math.min(RS_H - 1, Math.floor(y1 - 0.5)); y++) {
    const yc = y + 0.5; let a = Infinity, b = -Infinity;
    for (let k = 0; k < pts.length; k++) { const [x1, y1_] = pts[k], [x2, y2] = pts[(k + 1) % pts.length]; if ((y1_ <= yc && y2 > yc) || (y2 <= yc && y1_ > yc)) { const x = x1 + ((yc - y1_) * (x2 - x1)) / (y2 - y1_); a = Math.min(a, x); b = Math.max(b, x); } }
    if (a > b) continue;
    for (let x = Math.max(0, Math.ceil(a - 0.5)); x <= Math.min(RS_W - 1, Math.floor(b - 0.5)); x++) fn(x, y);
  }
}
const putW = (x, y, v, m, e = 0) => { put(x, y, v, m, e); B.I[y * W + x] = -1; };   // world pixel over anything

// the keyboard (75 % layout, dark aluminium) and the mat, in world units
const KB = { x0: -0.42, x1: 0.56, zf: 1.57, zn: 1.18, plate: 0.02, cap: 0.032, rim: 0.022, rise: 0.09, sculpt: 0.016 };
const plateY = (Z) => KB.plate + (Z - KB.zn) * KB.rise;   // the typing angle: the back of the keyboard sits higher
KB.u = (KB.x1 - KB.x0 - 2 * KB.rim) / 15;
const MATW = { x0: -0.47, x1: 1.6, zf: 1.71, zn: 1.2 };
const PHONE = { cx: -0.625, cz: 1.47, w: 0.215, l: 0.46, yaw: 0, t: 0.024 };  // square to the desk: its long edges run to the same point as the keyboard's sides
const KEYS = []; // { lab, r, cx, cy, lit }

function deskWood(x, y) {
  const [X, Z] = unproj(x, y);
  let w = 0.36 + 0.1 * (vnoise(X * 2.2, Z * 26, 301) - 0.5) + 0.05 * (vnoise(X * 0.7, Z * 60, 302) - 0.5);
  const streak = vnoise(X * 1.2, Z * 80, 303); if (streak > 0.74) w -= 0.07; else if (streak < 0.2) w += 0.05;
  return w;
}
function buildDeskLayer() {
  const L = mkBuf(RS_W, RS_H, true); clearFrame(L); bind(L); CLIP = null; MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0;
  // the room behind and around the monitor: a dark wall
  for (let y = 0; y < 263; y++) for (let x = 0; x < RS_W; x++) put(x, y, 0.12 + 0.03 * (vnoise(x * 0.1, y * 0.1, 7) - 0.5), M_DUSK, 0);
  // the desk top, the monitor's foot, the mat: one pass over the desk plane
  for (let y = 263; y < RS_H; y++) for (let x = 0; x < RS_W; x++) {
    const [X, Z] = unproj(x, y);
    if (y === 263) { put(x, y, 0.2, M_UMBER, 0); continue; }
    if (Math.abs(X) < 0.19 && Z > 1.755) { const e = Z > 1.83 || Math.abs(X) > 0.18; put(x, y, e ? 0.62 : 0.4 - 0.25 * (X + 0.19) - (Z < 1.765 ? 0.18 : 0), M_STONE, 0); continue; }
    if (X > MATW.x0 && X < MATW.x1 && Z < MATW.zf && Z > MATW.zn) {
      const ex = Math.min(X - MATW.x0, MATW.zf - Z), st = ex > 0.011 && ex < 0.017 && Math.floor((X - MATW.x0 < MATW.zf - Z ? Z : X) * 90) % 2 === 0;
      put(x, y, ex < 0.006 ? 0.22 : st ? 0.3 : 0.11 + 0.02 * (vnoise(X * 20, Z * 30, 9) - 0.5), st ? M_UMBER : M_STONE, 0); continue;
    }
    put(x, y, deskWood(x, y), M_UMBER, 0);
  }
  // keyboard case: the plate (top), its far lip catching the monitor's light, the visible inner side
  const P0 = proj(KB.x0, KB.zf, plateY(KB.zf)), P1 = proj(KB.x1, KB.zf, plateY(KB.zf)), P2 = proj(KB.x1, KB.zn, plateY(KB.zn)), P3 = proj(KB.x0, KB.zn, plateY(KB.zn));
  fillPoly([proj(KB.x0, KB.zf, 0), P0, P3, proj(KB.x0, KB.zn, 0)], (x, y) => putW(x, y, 0.3, M_STONE));           // left side wall (faces you and the centre)
  const KID = new Int16Array(RS_W * RS_H), PLATE = new Uint8Array(RS_W * RS_H);
  fillPoly([P0, P1, P2, P3], (x, y) => { const [, Z] = unproj(x, y, plateY(KB.zf - 0.02)); const lip = KB.zf - Z; putW(x, y, lip < 0.005 ? 0.66 : lip < 0.011 ? 0.46 : 0.1, M_STONE); if (lip >= 0.011) PLATE[y * W + x] = 1; });
  // keys: far rows first; each keycap is a block: a lit top face, a dark front skirt, the side that faces the centre
  KEYS.length = 0;
  KEYROWS.forEach((row, r) => {
    const zf = KB.zf - KB.rim - r * KB.u, zn = zf - KB.u, g = 0.0015, ins = 0.0055;
    let a = KB.x0 + KB.rim;
    for (const [lab, wu] of row) {
      const b = a + wu * KB.u, lit = KEYLIT[lab], ka = a + g, kb = b - g, kzf = zf - g, kzn = zn + g, yb = plateY((zf + zn) / 2), yt = yb + KB.cap, ytf = yt + KB.sculpt;
      const id = KEYS.length + 1, own = (x, y) => { KID[y * W + x] = id; PLATE[y * W + x] = 0; };
      // the cap's top is sculpted: its far edge stands higher, so the face tilts toward you
      const T = [proj(ka + ins, kzf - ins * 0.5, ytf), proj(kb - ins, kzf - ins * 0.5, ytf), proj(kb - ins, kzn + ins * 0.8, yt), proj(ka + ins, kzn + ins * 0.8, yt)];
      const Bs = [proj(ka, kzf, yb), proj(kb, kzf, yb), proj(kb, kzn, yb), proj(ka, kzn, yb)];
      const mid = (ka + kb) / 2;
      if (mid < 0) fillPoly([T[1], Bs[1], Bs[2], T[2]], (x, y) => { putW(x, y, 0.32, M_STONE); own(x, y); });     // right side, facing the centre
      else fillPoly([Bs[0], T[0], T[3], Bs[3]], (x, y) => { putW(x, y, 0.32, M_STONE); own(x, y); });           // left side
      fillPoly([T[3], T[2], Bs[2], Bs[3]], (x, y) => { const q = (y - T[3][1]) / Math.max(1, Bs[3][1] - T[3][1]); putW(x, y, 0.26 - 0.12 * q, M_STONE); own(x, y); });   // front skirt
      fillPoly(T, (x, y) => { const q = (y - T[0][1]) / Math.max(1, T[3][1] - T[0][1]), [X] = unproj(x, y, yt + KB.sculpt * (1 - q)), sx = (X - ka - ins) / (kb - ka - 2 * ins);
        putW(x, y, (q < 0.14 ? 0.74 : 0.54 - 0.08 * q) + (sx < 0.1 ? 0.07 : sx > 0.9 ? -0.08 : 0), M_STONE); own(x, y); });
      const cx = (T[0][0] + T[1][0] + T[2][0] + T[3][0]) / 4, cy = (T[0][1] + T[3][1]) / 2;
      KEYS.push({ lab, r, cx: Math.round(cx), cy: Math.round(cy), lit, base: proj(mid, kzn - 0.004, yb), sx0: Math.ceil(T[3][0]), sx1: Math.floor(T[2][0]) - 1, T3: T[3], T2: T[2], T0: T[0] });
      a = b;
    }
  });
  // underglow: light leaking from under a lit cap, as a line along the lowest visible edge of its skirt
  KEYS.forEach((K, n) => {
    if (!K.lit) return;
    // a line of light along the lowest row of the cap's top face that stays visible across the whole cap (the row in
    // front hides the face's last rows)
    const yTop = Math.round(K.T0[1]), yEnd = Math.round(K.T3[1]); let yl = yEnd;
    for (let x = K.sx0 + 1; x <= K.sx1 - 1; x++) { let yb = -1; for (let y = yTop; y <= yEnd; y++) if (KID[y * W + x] === n + 1) yb = y; if (yb >= 0) yl = Math.min(yl, yb); }
    if (yl < 0 || yl >= RS_H) return;
    const row = []; for (let x = K.sx0; x <= K.sx1; x++) if (KID[yl * W + x] === n + 1) row.push(yl * W + x);
    K.ul = row;   // every lit key's glow is drawn per frame: dark until its night (#103's H; stage layouts §5: a key that does nothing tonight stays unlit)
  });
  DXV = 0;
  return (DESK_LAYER = L);
}

// ---------------------------------------------------------------- desk states (moments)
// hit regions for the live desk (V3, #68): filled while drawDeskLive draws, in right-screen grid px
let DESK_HITS = null;
const dhit = (x, y, w, h, act, arg = '', tip = '') => { if (DESK_HITS) DESK_HITS.push({ x, y, w, h, act, arg: String(arg), tip }); };
const FEED_TAG = { YOU: 'u6', HER: 'd6', PHONE: 'moon', GAME: 'gold', LOOT: 's6', EXCEL: 'g6', DOG: 'copper', NIGHT: 's5', PARTY: 'u5', GUILD: 'u5', HUDZOR: 'arcane', ARKBISHOP: 'g5' };   // the heroes' tags: facade heroNames keeps them on the game's names

// ---------------------------------------------------------------- per-frame pieces
// flat glass cards (iOS widgets): a solid fill, a lit top edge, rounded corners, a soft shadow on the desk
function glassCard(x, y, w, h) {
  shadowU(x, y, w, h, { k: 0.7, r: 5, dx: 2, dy: 4 });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const cr = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (cr) continue;
    const c2 = (i === 0 || i === w - 1) && (j === 1 || j === h - 2) || (j === 0 || j === h - 1) && (i === 1 || i === w - 2);
    putI(x + i, y + j, j === 0 ? P.s3 : c2 || i === 0 || i === w - 1 || j === h - 1 ? P.s2 : P.s1);
  }
}
// the Goblin Fuel can's 6 x 13 button icon (the can canvas, B "Chest Burst"), in its print colours; dark with no cans
const CAN_ICON = { rows: ['.abba.', 'cddcee', 'fghgij', 'klmmln', 'folloi', 'fphppi', 'oqhhhq', 'rqshrt', 'cddcee', 'cooooe', 'cqqqqe', 'cddcee', '.uaau.'],
  pal: { a: '#525a65', b: '#c9c3b8', c: '#452750', d: '#6b3b62', e: '#241939', f: '#7cc21f', g: '#b8e637', h: '#f1a934', i: '#3b8424', j: '#1d4f26', k: '#3f7960', l: '#749970', m: '#aebb89', n: '#135a54', o: '#fae299', p: '#f2efdc', q: '#c16229', r: '#8a614d', s: '#6a4240', t: '#452c3d', u: '#363b44' } };
let YOU_CAN = null;
function canIconOverlay(ctx) {
  if (!YOU_CAN) return;
  const [x, y, cans] = YOU_CAN;
  CAN_ICON.rows.forEach((r, j) => [...r].forEach((ch, i) => {
    if (ch === '.') return;
    let h = CAN_ICON.pal[ch];
    if (!cans) { const v = (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11); h = v > 150 ? '#525a65' : v > 80 ? '#363b44' : '#24272e'; }   // no cans: greyed
    ctx.fillStyle = h; ctx.fillRect(x + i, y + j, 1, 1);
  }));
  if (!cans) { ctx.fillStyle = '#d23c5a'; for (let k = 0; k <= 13; k++) ctx.fillRect(Math.round(x - 1 + k * 8 / 13), y + 13 - k, 1, 1); }   // struck out
}
function youCard(st, t) {
  const [x, y, w, h] = RSZ.you, on = st.you || { tired: true, zone: true, fuel: true };   // the week (#56): what is in tonight
  YOU_CAN = null;
  if (!on.tired && !on.zone && !on.fuel) return;   // Monday: nothing of yours to show yet
  glassCard(x, y, w, h);
  // stage layouts (#488; Paweł 12-19 08:58): the card is laid out for what's on tonight. One meter sits centred against the Drink button
  // (Tuesday, Wednesday: Tired alone); two stack as before; with no Drink button tonight the bars run to the card's right edge.
  const barW = on.fuel ? w - 87 : w - 44, hw = on.fuel ? w - 46 : w;
  const bar = (yy, label, v, max, fill, mark) => {
    text(label, x + 5, yy, 'tiny', P.u5);
    const bx = x + 28, bw = barW; rectI(bx, yy + 1, bw, 3, P.void); rectI(bx, yy + 1, Math.round((bw * v) / max), 3, fill);
    if (v > 0) putI(bx, yy + 1, P.moon);
    if (mark) rectI(bx + Math.round((bw * mark) / max), yy - 1, 1, 7, v >= mark ? P.gold : P.u5);
    text(String(v), bx + bw + 12, yy, 'tiny', P.moon, { align: 'r' });
  };
  const yawn = st.yawn ?? 30;   // where yawning starts (the game passes TIRED_YAWN)
  const rows = [on.tired && 'tired', on.zone && 'zone'].filter(Boolean), one = rows.length === 1;
  rows.forEach((r, i) => {
    const yy = one ? y + 10 : y + 5 + i * 10, hy = one ? y : y + i * 13, hh = one ? h : 13;
    if (r === 'tired') bar(yy, 'TIRED', st.tired, 100, P.arcane, yawn); else bar(yy, 'ZONE', st.zone, 30, P.s6, 0);
    dhit(x, hy, hw, hh, '', '', r);
  });
  if (!on.fuel) return;
  // the Monster button: glows gold (the next action) from the yawn mark while a can is left
  const bx = x + w - 43, by = y + 3, bw = 40, bh = 20, glow = (st.tired >= yawn && st.cans > 0) || st.hideCans, pulse = 0.5 + 0.5 * Math.sin(t * (st.hideCans ? 8 : 4));
  if (glow) for (let j = -2; j < bh + 2; j++) for (let i = -2; i < bw + 2; i++) { const e = i < 0 || j < 0 || i >= bw || j >= bh; if (e && (i + j) % 2 === (pulse > 0.5 ? 0 : 1)) putI(bx + i, by + j, P.copper); }
  rectI(bx, by, bw, bh, glow ? P.gold : st.cans ? P.s3 : P.s2); rectI(bx + 1, by + 1, bw - 2, bh - 2, glow ? P.d2 : P.s2); rectI(bx + 1, by + 1, bw - 2, 1, glow ? P.copper : P.s3);
  // the Goblin Fuel can (its 6 x 13 icon, in its own print colours) goes on after compose: canIconOverlay
  const cx = bx + 3, cy = by + 4; YOU_CAN = [cx, cy - 1, st.cans];
  text(st.hideCans ? 'Hide' : st.cansHidden ? 'Hidden' : 'x' + st.cans, bx + 12, by + 4, 'tiny', st.hideCans ? P.void : st.cans && !st.cansHidden ? P.moon : P.u4);
  if (st.drinkAct) dhit(bx, by, bw, bh, st.drinkAct, '', 'drink'); else dhit(bx, by, bw, bh, '', '', 'drink');
  // a little keycap with G on it
  const kx = bx + bw - 10; rectI(kx, by + 3, 8, 8, P.s3); rectI(kx + 1, by + 3, 6, 6, P.s4); text('G', kx + 4, by + 4, 'tiny', P.moon, { align: 'c' });
  text(st.hideCans ? 'cans' : 'Drink', bx + 12, by + 12, 'tiny', st.hideCans ? P.void : glow ? P.pale : P.u5);
}
// ---------------------------------------------------------------- the game chat (the feed, #138)
// A chat: the newest line at the bottom, every line in full (wrapped, never cut with '...'), all at full brightness
// (the older lines' fade read as a gradient over its bottom, Paweł). In the game it is its own layer over the desk
// (drawFeedLive, PK.feed), drawn above everything on the desk; the desk only lays its shadow. It scrolls back by drag
// and wheel (#140): off is how far back, in px from the newest; at rest it sits on an entry's edge, and an entry the
// top edge would cut is left out (#45). On nights without the YOU card it takes the whole column.
const FEED_X = 338, FEED_W = 151, FEED_B = 357, FEED_LH = 7;
function feedRect(youOn) { const y = youOn ? RSZ.feed[1] : RSZ.you[1]; return [FEED_X, y, FEED_W, FEED_B - y]; }
// each entry's lines: the time, the tag, then the message wrapped, its first line after the tag
const feedTx = () => measure('00:00', 'tiny') + 6;   // the tag's column: after the time
function feedLayout(rows, w) {
  const tx = feedTx(), maxW = w - 7 - tx;
  return rows.map(([tm, tag, msg, rar]) => {
    const tw = measure(tag, 'tiny') + 4, lines = []; let line = '', room = maxW - tw;
    for (const wd of String(msg).split(' ')) {
      const tryS = line ? line + ' ' + wd : wd;
      if (measure(tryS, 'tiny') > room && line) { lines.push(line); line = wd; room = maxW; } else line = tryS;
    }
    lines.push(line);
    return { tm, tag, rar, tw, lines, h: (lines.length - 1) * FEED_LH + 8 };
  });
}
// the card, its lines, the scroll bar and the way back to the newest, into the bound buffer at (ox, oy)
function feedDraw(lay, ox, oy, w, h, off, drag) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const cr = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (cr) continue;
    const c2 = (i === 0 || i === w - 1) && (j === 1 || j === h - 2) || (j === 0 || j === h - 1) && (i === 1 || i === w - 2);
    putI(ox + i, oy + j, j === 0 ? P.s3 : c2 || i === 0 || i === w - 1 || j === h - 1 ? P.s2 : P.s1);
  }
  const top = 3, bot = h - 3, view = bot - top, total = lay.reduce((a, e) => a + e.h, 0), max = Math.max(0, total - view);
  off = Math.max(0, Math.min(max, off));
  const c0 = CLIP; CLIP = [ox + 2, oy + top, ox + w - 2, oy + bot];
  let y = bot + off; const tx = feedTx();
  for (let k = lay.length - 1; k >= 0; k--) {
    const e = lay[k]; y -= e.h;
    if (y + e.h <= top) break;
    if (y >= bot || (!drag && y + e.h > bot + 0.5)) continue;   // at rest an entry either edge would cut is left out (#45)
    if (!drag && y < top - 0.5) break;
    const yy = oy + Math.round(y) + 1;
    text(e.tm, ox + 4, yy, 'tiny', P.u4);
    text(e.tag, ox + tx, yy, 'tiny', P[e.rar || FEED_TAG[e.tag] || 'u6']);
    e.lines.forEach((l, i) => text(l, ox + tx + (i ? 0 : e.tw), yy + i * FEED_LH, 'tiny', P.moon));
  }
  CLIP = c0;
  const stops = [0]; for (let k = lay.length - 1, a = 0; k >= 0 && a < max; k--) { a += lay[k].h; stops.push(Math.min(a, max)); }
  if (max > 0) {   // the scroll bar: a thin track on the right edge, the thumb where you are
    const th = Math.max(6, Math.round(view * view / total)), ty = top + Math.round((view - th) * (1 - off / max));
    rectI(ox + w - 3, oy + top, 1, view, P.s2); rectI(ox + w - 4, oy + ty, 2, th, P.s4);
  }
  let chip = null;
  if (off > 0.5) {   // scrolled back: a chip back to the newest
    const cw = 15, ch = 9, cx = w - 22, cy = h - 13;
    rectI(ox + cx - 1, oy + cy - 1, cw + 2, ch + 2, P.void); rectI(ox + cx, oy + cy, cw, ch, P.s3); rectI(ox + cx, oy + cy, cw, 1, P.s4);
    [[0, 0], [4, 0], [1, 1], [3, 1], [2, 2]].forEach(([i, j]) => putI(ox + cx + 5 + i, oy + cy + 3 + j, P.moon));
    chip = [cx - 2, cy - 2, cw + 4, ch + 4];
  }
  return { max, stops, total, chip, off };
}
// the page's moments (drawDesk): the card into the desk, as before; the game (drawDeskLive): only its shadow, the card
// is the feed's own layer
function feedCard(st, live = false) {
  if (st.feedOff) return;   // the first launch (#273): no game chat until Ravenhold
  const youOn = !!(st.you ? st.you.tired || st.you.zone || st.you.fuel : true), [x, y, w, h] = feedRect(youOn);
  shadowU(x, y, w, h, { k: 0.7, r: 5, dx: 2, dy: 4 });
  if (live) return;
  feedDraw(feedLayout([...(st.feed || [])].reverse(), w), x, y, w, h, 0, false);
}
// the game's feed layer: 151 wide, as tall as the column leaves it; its canvas, where it sits on the right screen, and
// what the scroller needs (how far it goes, the entries' edges, the chip)
let FEED_CANVAS = null, FEED_LAY = null;
function drawFeedLive(rows, youOn, off, drag) {
  const [x, y, w, h] = feedRect(youOn);
  if (!FEED_CANVAS || FEED_CANVAS.width !== w || FEED_CANVAS.height !== h) { FEED_CANVAS = document.createElement('canvas'); FEED_CANVAS.width = w; FEED_CANVAS.height = h; }
  const key = JSON.stringify(rows) + w;
  if (!FEED_LAY || FEED_LAY.key !== key) FEED_LAY = { key, lay: feedLayout(rows, w) };
  setRes(w, h); const F = buf('feed' + h, w, h); F.I.fill(-1); bind(F); CLIP = null;
  const m = feedDraw(FEED_LAY.lay, 0, 0, w, h, off, drag);
  const set = deskSet(DESK_VARIANT), ctx = FEED_CANVAS.getContext('2d'), img = ctx.createImageData(w, h), D = img.data;
  for (let k = 0; k < w * h; k++) { const q = F.I[k]; if (q < 0) continue; const c = set.PAL_RGB[q]; D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return { canvas: FEED_CANVAS, rect: [x, y, w, h], ...m };
}
// the phone, lying flat on the desk, a little turned: graphite rails, Dynamic Island; dark glass that reflects the
// monitor, or the incoming call. Everything is placed through the camera; glyphs stay unscaled (pixel-exact) and sit
// at their projected spots, so the screen keeps its perspective and stays readable.
function phoneLocal(u, v, Y = PHONE.t) { // u across (-1..1), v along (0 top .. 1 bottom) -> screen
  const ca = Math.cos(PHONE.yaw), sa = Math.sin(PHONE.yaw), lx = (u * PHONE.w) / 2, lz = (0.5 - v) * PHONE.l;
  return proj(PHONE.cx + lx * ca + lz * sa, PHONE.cz - lx * sa + lz * ca, Y);
}
function phoneUV(x, y, Y = PHONE.t) { // screen -> phone local (u, v) on the plane at height Y
  const [X, Z] = unproj(x, y, Y), dx = X - PHONE.cx, dz = Z - PHONE.cz, ca = Math.cos(PHONE.yaw), sa = Math.sin(PHONE.yaw);
  const lx = dx * ca - dz * sa, lz = dx * sa + dz * ca;
  return [(lx * 2) / PHONE.w, 0.5 - lz / PHONE.l];
}
// the body as a rounded rectangle in metres (local x across, z along from the far end): its corners are the in-hand
// phone's (r 17 on 124 px across = 0.137 of the width), so it reads as the same phone lying down
const PH_R = 0.137 * PHONE.w;
function phoneSDF(u, v) {   // signed distance to the body's outline in metres, negative inside
  const qx = Math.abs(u * PHONE.w / 2) - (PHONE.w / 2 - PH_R), qz = Math.abs((v - 0.5) * PHONE.l) - (PHONE.l / 2 - PH_R);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - PH_R;
}
// the lying phone's projected box and the keyboard's, in desk grid px, from the camera (never typed in): where the
// incoming texts anchor (textBubbles) and what they may not cover
function phoneBox() {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [u, v, Y] of [[-1, 0], [1, 0], [1, 1], [-1, 1], [-1, 0, 0], [1, 0, 0], [1, 1, 0], [-1, 1, 0]]) { const [x, y] = phoneLocal(u, v, Y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
/** The lying phone's own pixels through the desk camera (#473, the step's outline): its top face and the side that stands up, as the draw
 *  loop in deskPhone finds them (the rounded body by phoneSDF, the right rail by the planes below the top). { x, y, w, h, mask } in desk grid px. */
function phoneShape() {
  const [bx0, by0, bx1] = phoneBox(), x0 = Math.floor(bx0) - 4, x1 = Math.ceil(bx1) + 4, y0 = Math.floor(by0) - 4, w = x1 - x0 + 1, h = RS_H - y0, m = new Uint8Array(w * h);
  let ax = 1e9, ay = 1e9, bx = -1, by = -1;
  for (let y = y0; y < RS_H; y++) for (let x = x0; x <= x1; x++) {
    const [u, v] = phoneUV(x, y); let on = phoneSDF(u, v) <= 0;
    if (!on) for (const f of [0.25, 0.5, 0.75, 0]) { const [us, vs] = phoneUV(x, y, PHONE.t * f); if (phoneSDF(us, vs) <= 0 && us > -0.2) { on = true; break; } }
    if (on) { m[(y - y0) * w + (x - x0)] = 1; ax = Math.min(ax, x); ay = Math.min(ay, y); bx = Math.max(bx, x); by = Math.max(by, y); }
  }
  return bx < 0 ? null : { x: x0, y: y0, w, h, mask: m, bounds: [ax, ay, bx - ax + 1, by - ay + 1] };
}
function kbQuad() { return [proj(KB.x0, KB.zf, plateY(KB.zf)), proj(KB.x1, KB.zf, plateY(KB.zf)), proj(KB.x1, KB.zn, plateY(KB.zn)), proj(KB.x0, KB.zn, plateY(KB.zn))]; }   // the keyboard case, projected
function polyHitsRect(poly, r) {   // a convex polygon and a rectangle [x0, y0, x1, y1]: do they overlap (separating axes)
  const R = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], axes = [[1, 0], [0, 1]];
  for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; axes.push([y1 - y2, x2 - x1]); }
  for (const [ax, ay] of axes) {
    let p0 = 1e18, p1 = -1e18, r0 = 1e18, r1 = -1e18;
    for (const [x, y] of poly) { const v = x * ax + y * ay; p0 = Math.min(p0, v); p1 = Math.max(p1, v); }
    for (const [x, y] of R) { const v = x * ax + y * ay; r0 = Math.min(r0, v); r1 = Math.max(r1, v); }
    if (p1 <= r0 || r1 <= p0) return false;
  }
  return true;
}
function kbBox() {   // the keyboard case's bounding box: the far lip, the near edge and the left wall's foot
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [x, y] of [proj(KB.x0, KB.zf, plateY(KB.zf)), proj(KB.x1, KB.zf, plateY(KB.zf)), proj(KB.x1, KB.zn, plateY(KB.zn)), proj(KB.x0, KB.zn, plateY(KB.zn)), proj(KB.x0, KB.zn, 0)]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
// The incoming texts (#250; fixed 2026-12-04, claude/loot-night-phone-bubbles-fix.md): the phone's own thread bubbles,
// flat at 1:1, stacked straight up from the lying phone's projected top edge: the newest one's tail 2 px above it,
// centred on the phone, older ones above, 2 px apart. At most 3 (TEXTBUB_MAX), 96 px wide, two lines. The first of a
// run from one sender carries the avatar and name in its colour; her texts waiting for an answer carry the gold timer
// chip. The stack never covers the game screen, the taskbar, the YOU card, the game chat or the keyboard: where it
// would, it shifts left (never right), and if it still would, the oldest bubble goes. Every rect comes from the camera
// and RSZ, none typed in.
const TB_GAP = 2, TB_HEAD = 9, TB_IN = 0.15;   // TB_HEAD: the header row inside a bubble (phone.js DESK_HEAD)
const TB_PAD = 5, TB_PIP_GAP = 4, TB_CHIP_GAP = 2;   // the header row's right padding (the left's), and the gaps name to Noise chip to timer chip
const TB_DIM = 0.9;   // while bubbles are up the lying phone's screen is this much ordered-dither black (§D: a hint, the bubbles are what you read)
const TB_DIM_LIGHT = 0.1;   // and its light on the desk at this share of its strength
let TB_LAST = null;   // what the last frame placed: { blocks: [[x, y, w, h]], box, shifted, dropped, pip } (for the tests; pip: where noiseFx.ts draws the buzz's Noise chip)
const chipW = (b) => (b.chip ? measure(b.chip + ' s', 'tiny') + 6 : 0);   // the gold timer chip: it stands 3 px out past the bubble's right edge
/** A header row's width: the avatar and name, then what stands at its right end: the buzz's Noise chip, her timer chip, or both. */
function headW(it) {
  const { z, pip, b } = it, cw = b.chip ? measure('00 s', 'tiny') + 6 : 0;   // two digits kept, so the bubble doesn't narrow at 9 s
  if (!pip && !cw) return z.head.w;
  const right = cw ? cw - 3 + TB_CHIP_GAP : TB_PAD;   // what the row's end keeps clear
  return z.head.nameR + (pip ? TB_PIP_GAP + measure('+' + pip.n, 'tiny') + 4 : 0) + right;
}
// The stack rises from the phone's top edge: the newest bubble's tail tip 3 px above it, centred on the phone. Where it
// would run into the game screen or the taskbar it starts lower instead, over the phone (Paweł, 2026-12-04: it may cover
// the phone). Then, shifting left only, it clears the keyboard and the cards; if it cannot, the oldest bubble goes.
function tbPlace(sub, pcx, py0) {
  const kq = kbQuad(), top = [rz(RSZ.game), rz(RSZ.task)], side = [rz(RSZ.you), rz(RSZ.feed)];
  let yb = Math.round(py0) - 4, W = 0;   // yb: just under the newest bubble; its tail takes yb and yb + 1
  const blocks = [];
  for (let k = sub.length - 1; k >= 0; k--) {
    const it = sub[k], bt = yb - it.z.h - (it.head ? TB_HEAD : 0);
    blocks.unshift({ it, y: bt + (it.head ? TB_HEAD : 0), top: bt, bot: yb, x: 0, w: Math.max(it.z.w, it.head ? headW(it) : 0) });
    W = Math.max(W, blocks[0].w); yb = bt - TB_GAP;
  }
  const x00 = Math.round(pcx - W / 2);
  let dy = 0; for (const [a, , c, d] of top) if (a < x00 + W && c > x00) dy = Math.max(dy, d + 1 - blocks[0].top);   // clear of the screen above
  for (const b of blocks) { b.top += dy; b.y += dy; b.bot += dy; }
  const last = blocks[blocks.length - 1];
  if (last.bot + 3 > RS_H - 1) return null;
  const rect = (b, x, k) => [x - 1, b.top - 1, x + b.w + 1, b.bot + (k === blocks.length - 1 ? 2 : 0) + 1];   // the bubble with its outline (and the newest one's tail)
  const clear = (x) => blocks.every((b, k) => { const r = rect(b, x, k), g = [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1]; return !polyHitsRect(kq, g) && side.every(([a, bb, c, d]) => !(r[0] < c && r[2] > a && r[1] < d && r[3] > bb)); });
  let x0 = x00; while (x0 >= 3 && !clear(x0)) x0--;   // left only
  if (x0 < 3) return null;
  for (const b of blocks) b.x = x0;
  return { blocks, box: [x0 - 1, blocks[0].top - 1, x0 + W + 1, last.bot + 3], shifted: x00 - x0, rect };
}
function textBubbles(st) {
  const L = st.texts; if (!L || !L.length) { TB_LAST = null; return; }
  const all = L.map((b) => ({ b, z: PHONEOS.deskBubbleSize(b.text, b.who), head: false }));
  const py0 = phoneBox()[1], pcx = phoneLocal(0, 0)[0];   // centred on the phone's top edge
  let put = null, n = all.length;
  for (; n >= 1 && !put; n--) {
    const sub = all.slice(all.length - n).map((it, k, a) => ({ ...it, head: k === 0 || a[k - 1].b.who !== it.b.who }));
    // the buzz's Noise chip stands on the header row of its bubble's run (the top one's if that bubble is gone)
    all.forEach((it, i) => { if (!it.b.buzz) return; let h = Math.max(0, i - (all.length - n)); while (!sub[h].head) h--; sub[h].pip = it.b.buzz; });
    put = tbPlace(sub, pcx, py0);
  }
  if (!put) { TB_LAST = { blocks: [], box: null, shifted: 0, dropped: all.length, pip: null }; return; }
  TB_LAST = { blocks: put.blocks.map((q, k) => { const r = put.rect(q, q.x, k); return [r[0], r[1], r[2] - r[0], r[3] - r[1]]; }), box: put.box, shifted: put.shifted, dropped: all.length - put.blocks.length, pip: null };
  put.blocks.forEach((q, k) => {
    const { b, z } = q.it, newest = k === put.blocks.length - 1;
    const rise = Math.min(1, b.age / TB_IN), a = rise * b.a, dy = Math.round(3 * (1 - rise));   // slides up 3 px and fades in over 0.15 s; out over 0.3 s
    if (a <= 0) return;
    FADE_I = a;
    PHONEOS.deskBubble(q.x, q.top + dy, b.text, b.who, z, { w: q.w, head: q.it.head, tail: newest ? Math.max(q.x + 5, Math.min(q.x + q.w - 7, Math.round(pcx))) : null });
    if (q.it.pip) TB_LAST.pip = { ...q.it.pip, x: q.x + q.w - (b.chip ? chipW(b) - 3 + TB_CHIP_GAP : TB_PAD), y: q.top + dy + 1 };   // its right edge and top: 7 rows round the name's letters
    if (b.chip) {   // her text waits for an answer: the gold timer chip on the bubble's top right corner
      const lab = b.chip + ' s', lw = measure(lab, 'tiny') + 6, cx = q.x + q.w - lw + 3, cy = q.top + dy - 4;
      rectI(cx, cy, lw, 9, P.gold); for (const [aa, c] of [[0, 0], [lw - 1, 0], [0, 8], [lw - 1, 8]]) putI(cx + aa, cy + c, -1);
      text(lab, cx + 3, cy + 2, 'tiny', P.void);
    }
    FADE_I = 1;
    dhit(q.x, q.top, q.w, q.bot - q.top, 'phone', b.chat, 'phone');   // a click picks the phone up at that chat
  });
}
function phone(st, t, lights) {
  // what the phone shows (phone.js holds the OS; this is the same OS seen lying on the desk)
  //   off: dark glass with the monitor in it · call: someone is calling (st.caller) · lock: notification banners (st.banners)
  //   down: face down, the back up · downGlow: face down, a message lights the desk round it · hand: it is in your hand
  const S = st.phone || 'off';
  if (S === 'hand') return;   // in your hand (phone.js draws it over the frame): the spot on the desk is empty
  const down = S === 'down' || S === 'downGlow', ring = S === 'call', lit = ring || S === 'lock' || S === 'lowbat' || S === 'dead';
  const jx = ring && Math.floor(t * 18) % 4 < 2 && t % 1.2 < 0.7 ? 1 : 0;
  const corners = [phoneLocal(-1, 0), phoneLocal(1, 0), phoneLocal(1, 1), phoneLocal(-1, 1), phoneLocal(1, 0, 0), phoneLocal(1, 1, 0)];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9; for (const [x, y] of corners) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
  // the lit screen is a texture laid on the glass through the camera (phone.js deskScreen): text, avatar and buttons
  // all in perspective; the wallpaper is material, dithered here in screen space
  const TX = lit ? PHONEOS.deskScreen(st, t) : null, DT = PHONEOS.DT;
  const C = ring ? PHONEOS.CALLERS[st.caller || 'mom'] : null;
  // face down it is silent (#47): only its light shows, a soft cool glow on the desk round it; it pulses during a
  // call and flares on each new message (st.glowKind 'call' | 'msg'; here a message every 3 s)
  const glow = S !== 'downGlow' ? 0 : st.glowKind === 'call' ? 0.55 + 0.45 * Math.sin(t * 4.5) : Math.exp(-((t % 3) / 0.9)) * 0.95 + 0.05;
  for (let y = Math.max(263, Math.floor(y0) - 8); y < RS_H; y++) for (let x = Math.max(0, Math.floor(x0) - 10); x <= Math.min(RS_W - 1, Math.ceil(x1) + 10); x++) {
    const xs = x - jx;
    // top face (glass + frame, or the back when it lies face down)
    const [u, v] = phoneUV(xs, y), sd = phoneSDF(u, v);
    if (sd <= 0) {
      const dep = -sd, ed = dep < 0.0045, rail = dep < 0.0105;
      let val, m = M_STONE, e = 0;
      if (ed) val = u < 0 ? 0.62 : 0.4;                                            // the polished rim catches the monitor
      else if (down) {                                                               // the back: frosted glass, the camera block top left
        val = 0.16 + 0.03 * (u * 0.5 + v);
        const cu = (u + 0.52) / 0.36, cv = (v - 0.13) / 0.1;
        if (Math.abs(cu) < 1 && Math.abs(cv) < 1 && Math.hypot(Math.max(Math.abs(cu) - 0.6, 0), Math.max(Math.abs(cv) - 0.6, 0)) < 0.4) { val = 0.24; const l1 = Math.hypot(cu + 0.4, cv + 0.45), l2 = Math.hypot(cu - 0.4, cv + 0.45), l3 = Math.hypot(cu + 0.4, cv - 0.5); if (Math.min(l1, l2, l3) < 0.42) val = Math.min(l1, l2, l3) < 0.26 ? 0.02 : 0.4; }
      }
      else if (rail) val = 0.07;
      else if (TX) {
        const k = Math.min(DT.h - 1, Math.max(0, Math.floor(v * DT.h))) * DT.w + Math.min(DT.w - 1, Math.max(0, Math.floor((u + 1) * 0.5 * DT.w)));
        if (st.dim && BAYER8[((y & 7) << 3) | (x & 7)] < TB_DIM) { putI(x, y, P.void); continue; }   // bubbles up: only a hint of the screen (§D)
        if (TX.I[k] >= 0) { putI(x, y, TX.I[k]); continue; }
        if (TX.A[k]) { putW(x, y, TX.V[k], TX.M[k], 1); continue; }
        val = 0.03; m = M_DUSK; e = 1;
      }
      else { const q = u * 0.5 + v * 1.4; val = q > 0.35 && q < 0.62 ? 0.18 + 0.06 * (q - 0.35) / 0.27 : 0.05; if (q > 0.33 && q < 0.36) val = 0.32; }
      // Dynamic Island (the lit screens carry their own)
      if (!down && !TX && !rail && Math.abs(u) < 0.17 && v > 0.05 && v < 0.08) { putI(x, y, P.void); continue; }
      putW(x, y, val, m, e); continue;
    }
    // the side that faces the centre of the desk: the right rail, standing up from the desk, round the corners too
    let side = false;
    for (const f of [0.25, 0.5, 0.75, 0]) { const [us, vs] = phoneUV(xs, y, PHONE.t * f); if (phoneSDF(us, vs) <= 0 && us > -0.2) { side = true; break; } }
    if (side) { putW(x, y, 0.3, M_STONE); continue; }
    // face down, a message: the screen's light leaks out from under the phone onto the desk
    if (glow > 0) { const dd = sd - (u > 0 ? 0.012 : 0); if (dd > 0 && dd < 0.05) { const f = (1 - dd / 0.05) ** 1.8 * glow; if (f > BAYER8[((y & 7) << 3) | (x & 7)] * 1.15) putI(x, y, f > 0.8 ? P.moon : f > 0.5 ? P.s5 : f > 0.25 ? P.s4 : P.s3); } }
  }
  const at = (u, v) => { const [x, y] = phoneLocal(u, v); return [Math.round(x) + jx, Math.round(y)]; };
  dhit(Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0) + 1, RS_H - Math.floor(y0), 'phone', '', 'phone');
  if (ring) {   // the red Decline under the slide pill (phone.js deskScreen draws it at 32, 73 on its 64 x 100 texture)
    const [dx, dy] = phoneLocal((32 / DT.w) * 2 - 1, 73 / DT.h);
    dhit(Math.round(dx) - 7, Math.round(dy) - 6, 14, 12, 'decline', '', 'decline');
  }
  if (glow > 0) { const c = at(0.3, 0.45); lights.push({ x: c[0], y: c[1], r: 70, i: 0.9 * glow, c: [0.85, 0.95, 1.2] }); }
  if (ring) {
    // outside the phone, only the gold chip above it: the countdown and the hint in one (gold = the next action)
    const left = st.ringLeft ?? 8 - ((t * 0.96) % 8), lab = 'pick up · ' + Math.ceil(left) + ' s', [cx, cy] = at(0.35, -0.1), lw = measure(lab, 'tiny') + 8;
    rectI(cx - (lw >> 1), cy - 4, lw, 9, P.gold); putI(cx - (lw >> 1), cy - 4, -1); putI(cx - (lw >> 1) + lw - 1, cy - 4, -1); putI(cx - (lw >> 1), cy + 4, -1); putI(cx - (lw >> 1) + lw - 1, cy + 4, -1);
    rectI(cx - (lw >> 1) + 1, cy + 5, lw - 2, 1, P.wine);
    text(lab, cx, cy - 2, 'tiny', P.void, { align: 'c' });
    const c = at(0, 0.45); lights.push({ x: c[0], y: c[1], r: 75, i: 0.55, c: st.caller === 'boys' ? [1.0, 0.85, 1.3] : st.caller === 'courier' ? [0.8, 0.98, 1.25] : [1.15, 0.92, 0.8] });
    if (jx) for (const [u, v] of [[-1.25, 0.3], [-1.3, 0.38], [1.3, 0.3], [1.35, 0.38]]) { const p = at(u, v); putI(p[0], p[1], P.s4); }
  } else if (S === 'lowbat') {
    const c = at(0, 0.4); lights.push({ x: c[0], y: c[1], r: 55, i: 0.35, c: [1.25, 0.75, 0.8] });
  } else if (S === 'lock') {
    const bn = st.banners || [{ who: 'Jessie' }], c = at(0, 0.4);
    if (st.hover) {   // idle, pointed at: it wakes, and a gold chip says what a click does (the ringing chip, no seconds)
      const lab = 'pick up', [cx, cy] = at(0.35, -0.1), lw = measure(lab, 'tiny') + 8;
      rectI(cx - (lw >> 1), cy - 4, lw, 9, P.gold); for (const [a, b] of [[0, -4], [lw - 1, -4], [0, 4], [lw - 1, 4]]) putI(cx - (lw >> 1) + a, cy + b, -1);
      rectI(cx - (lw >> 1) + 1, cy + 5, lw - 2, 1, P.wine); text(lab, cx, cy - 2, 'tiny', P.void, { align: 'c' });
      const q = at(0.15, 0.55); smPtr(q[0], q[1]);
    }
    // the desk light takes the sender's tint: her pink, the boss's moss, The Boys' violet
    const tint = { babe: [1.15, 0.85, 0.9], work: [0.85, 1.15, 0.9], boss: [0.85, 1.15, 0.9], boys: [1.0, 0.85, 1.3] }[st.tint] || (bn.some((b) => b.who === 'Jessie') ? [1.15, 0.85, 0.9] : [0.9, 0.95, 1.1]);
    lights.push({ x: c[0], y: c[1], r: 60, i: 0.35 * (st.dim ? TB_DIM_LIGHT : 1), c: tint });
  }
}
function keyLights(lights, st, lightsOnly, v = DESK_VARIANT) {
  for (const k of KEYS) {
    if (k.cy >= RS_H - 2) continue;
    const off = (k.lab === 'H' && st.you && !st.you.zone) || !!(st.deadKeys && st.deadKeys.includes(k.lab));   // a key that does nothing tonight stays a plain key until its night (#103's H; stage layouts §5)
    if (lightsOnly) { if (k.lit && !off) lights.push({ x: k.base[0], y: k.base[1] + 1, r: 13, i: 0.35, c: KEYGLOW[k.lit] }); continue; }
    let idx = k.lit && !off ? P[k.lit] : P.s3;
    if (k.ul && !off) for (const i of k.ul) putI(i % W, Math.floor(i / W), P[k.lit]);
    if (k.lab === 'R' || k.lab === 'F' || k.lab === '4') idx = P.u2;          // the locked fourth skills
    if (k.lab === 'G' && st.cans === 0) idx = P.u2;                         // Goblin Fuel: dark with no cans
    const { cx, cy } = k;
    if (k.lab === '⌫') { lineI(cx - 2, cy, cx + 2, cy, idx); putI(cx - 3, cy, idx); putI(cx - 2, cy - 1, idx); putI(cx - 2, cy + 1, idx); continue; }
    if (k.lab) text(k.lab, cx, cy - 2, 'tiny', idx, { align: 'c' });
    if (st.hintKey && k.lab === st.hintKey) {   // skills' hint (#302): the key blinks a gold outline with skill slot 1
      const x0 = k.sx0 - 1, x1 = k.sx1 + 1, y0 = cy - 4, y1 = cy + 4;
      for (let x = x0; x <= x1; x++) { putI(x, y0, P.gold); putI(x, y1, P.gold); }
      for (let y = y0; y <= y1; y++) { putI(x0, y, P.gold); putI(x1, y, P.gold); }
    }
  }
}
// the monitor: thin modern bezel, the webcam module on top, a power light
function bezel(st, t) {
  const [x0, y0, w, h] = RSZ.bezel, x1 = x0 + w - 1, y1 = y0 + h - 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const inScreen = x >= 9 && x <= 482 && y >= 8 && y <= 257; if (inScreen) continue;
    const cr = (x - x0 < 3 || x1 - x < 3) && (y - y0 < 3 || y1 - y < 3) && Math.hypot(Math.max(0, Math.max(x0 + 3 - x, x - (x1 - 3)) - 0.5), Math.max(0, Math.max(y0 + 3 - y, y - (y1 - 3)) - 0.5)) > 3; if (cr) continue;
    const outer = x === x0 || y === y0 || x === x1 || y === y1, inner = x === 8 || x === 483 || y === 7 || y === 258;
    let v = 0.13;
    if (outer) v = x === x0 || y === y0 ? 0.3 : 0.08;
    else if (inner) v = y === 258 || x === 483 ? 0.3 : 0.22;   // the inner lip catches the screen's light
    if (y > 258 && y < y1 && !outer) v = 0.11 + (y === 259 ? 0.06 : 0);
    putU(x, y, v, M_STONE);
  }
  // screen glass margins (black)
  for (let x = 9; x <= 482; x++) { putI(x, 240, P.void); putI(x, 256, P.void); putI(x, 257, P.void); }
  // webcam module on the top edge, lens and a green light: it is on
  for (let x = 233; x <= 259; x++) for (let y = 0; y <= 5; y++) { const end = (x === 233 || x === 259) && (y === 0 || y === 5); if (end) continue; putU(x, y, y === 0 ? 0.3 : y === 5 ? 0.08 : 0.15, M_STONE); }
  discI(246, 3, 2.2, P.s1); putI(246, 3, P.void); putI(245, 2, P.s4); putI(251, 3, P.g6); putI(241, 3, P.s2);
  // power light, bottom right of the chin
  putI(x1 - 8, y1 - 2, st.witching ? P.u4 : P.s5);
}
// Zone aura: with the headset on, a cyan glow around the monitor that grows with Zone
function zoneAura(st, t, lights) {
  if (!st.headset) return;
  const k = Math.min(1, st.zone / 30) * (0.8 + 0.2 * Math.sin(t * 2)), [x0, y0, w, h] = RSZ.bezel, x1 = x0 + w - 1, y1 = y0 + h - 1;
  for (let y = 0; y < y1 + 15; y++) for (let x = 0; x < RS_W; x++) {
    if (y >= y0 && y <= y1 && x >= x0) { if (x > x1) continue; x = x1; continue; }   // skip the monitor itself
    const dx = Math.max(x0 - x, x - x1, 0), dy = Math.max(y0 - y, y - y1, 0), d = Math.hypot(dx, dy);
    if (d === 0) continue;
    const f = d < 14 ? (1 - d / 14) ** 1.6 : 0; if (f <= 0) continue;
    const i = y * W + x; if (B.I[i] >= 0) continue;
    B.X[i] += f * k * 0.7; B.M[i] = mixMat(x, y, B.M[i], M_STONE, f * 2 * k);
  }
  // the bezel's outer rim lights up cyan
  const rim = k > 0.5 ? P.s6 : P.s5;
  for (let x = x0 + 3; x <= x1 - 3; x++) { putI(x, y0, rim); putI(x, y1, rim); }
  for (let y = y0 + 3; y <= y1 - 3; y++) { putI(x0, y, rim); putI(x1, y, rim); }
  for (const lx of [30, 130, 246, 362, 462]) lights.push({ x: lx, y: 266, r: 80, i: 0.5 * k, c: [0.55, 1.05, 1.35], sy: 1.6 });
}
// C: a magenta LED strip behind the monitor washes the wall around it
function ledWash(t) {
  const [x0, y0, w, h] = RSZ.bezel, x1 = x0 + w - 1, y1 = y0 + h - 1;
  for (let y = 0; y < 263; y++) for (let x = 0; x < RS_W; x++) {
    if (y >= y0 && y <= y1 && x >= x0 && x <= x1) { x = x1; continue; }
    const i = y * W + x; if (B.I[i] >= 0 || B.M[i] !== M_DUSK) continue;
    B.V[i] = Math.min(1, B.V[i] + 0.3 + 0.05 * Math.sin(t * 1.5));
  }
}
// ---------------------------------------------------------------- monitor light: sampled from what is on screen
// the falloff of the screen's light is fixed; only its colour changes. So the falloff of each of the eight
// screen lamps is precomputed once for the rows they reach, and each frame only re-tints them into the light map.
let SAMP = null, MON_W = null, MON_LM = null; const MON_K = 8, MON_Y0 = 236;
function monWeights() {
  const N = (RS_H - MON_Y0) * RS_W; MON_W = new Float32Array(MON_K * N);
  for (let k = 0; k < MON_K; k++) { const lx = 9 + (k + 0.5) * (474 / MON_K), ly = 252, r = 190, sy = 1.5;
    for (let y = MON_Y0; y < RS_H; y++) for (let x = 0; x < RS_W; x++) { const d = Math.hypot(x + 0.5 - lx, (y + 0.5 - ly) * sy); if (d < r) MON_W[k * N + (y - MON_Y0) * RS_W + x] = (1 - d / r) ** 2; } }
  MON_LM = new Float32Array(RS_W * RS_H * 3);
}
// the static lights, baked once per desk variant: the pale taskbar's fill along the desk's far edge, the keyboard's
// backlight, and the variant's own (A: a warm light from the room behind you; C: the LED strip behind the monitor)
const MON_BASES = {};
function monBase(v) {
  if (MON_BASES[v]) return MON_BASES[v];
  const D = DESK_VARIANTS[v], MON_BASE = (MON_BASES[v] = new Float32Array(RS_W * RS_H * 3));
  const st = []; st.push({ x: 246, y: 258, r: 260, sy: 3.2, i: 0.22, c: [1.15, 1.0, 0.82] }); keyLights(st, { cans: 1 }, true, v);
  if (D.behind) st.push({ x: 190, y: 452, r: 300, sy: 1.25, i: 0.8, c: D.behind });
  if (D.led) for (const lx of [60, 246, 432]) st.push({ x: lx, y: 262, r: 120, sy: 2.6, i: 0.32, c: D.led });
  for (const l of st) { const c = l.c, cs = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, sy = l.sy || 1;
    for (let y = Math.max(0, Math.floor(l.y - l.r / sy)); y < Math.min(RS_H, l.y + l.r / sy); y++) for (let x = Math.max(0, Math.floor(l.x - l.r)); x < Math.min(RS_W, l.x + l.r); x++) {
      const d = Math.hypot(x + 0.5 - l.x, (y + 0.5 - l.y) * sy); if (d >= l.r) continue; const f = (1 - d / l.r) ** 2 * l.i, j = (y * RS_W + x) * 3;
      MON_BASE[j] += (c[0] / cs) * f; MON_BASE[j + 1] += (c[1] / cs) * f; MON_BASE[j + 2] += (c[2] / cs) * f; } }
  return MON_BASE;
}
let MON_LAST = null, MON_TICK = 0, MON_AVG = [0.75, 0.82, 1.1];
function screenLights(src, lights, st, v) {
  if (!SAMP) { SAMP = document.createElement('canvas'); SAMP.width = MON_K; SAMP.height = 2; monWeights(); }
  // the screen's colours drift slowly: sample every few frames, re-tint only when they moved
  if (MON_LAST && MON_LAST.src === src && MON_LAST.v === v && ++MON_TICK % 5) return MON_LM;
  const g = SAMP.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
  g.drawImage(src, 0, 0, src.width, src.height, 0, 0, MON_K, 2);
  const d = g.getImageData(0, 0, MON_K, 2).data, C = [];
  for (let k = 0; k < MON_K; k++) {
    let r = 0, gg = 0, b = 0; for (const row of [0, 1]) { const o = (row * MON_K + k) * 4, wgt = row ? 0.65 : 0.35; r += (d[o] / 255) * wgt; gg += (d[o + 1] / 255) * wgt; b += (d[o + 2] / 255) * wgt; }
    const lum = r * 0.3 + gg * 0.55 + b * 0.15, s = Math.max(0.05, lum), c = [r / s + 0.15, gg / s + 0.15, b / s + 0.25], cs = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, I = (0.18 + lum * 1.9) * 1.35;
    C.push([(c[0] / cs) * I, (c[1] / cs) * I, (c[2] / cs) * I]);
  }
  MON_AVG = [0, 1, 2].map((q) => C.reduce((s, c) => s + c[q], 0) / MON_K);   // the screen's overall light, for his face in her panel
  const sig = C.flat().map((v) => Math.round(v * 40)).join(',');
  if (MON_LAST && MON_LAST.sig === sig && MON_LAST.src === src && MON_LAST.v === v) return MON_LM;
  MON_LAST = { sig, src, v };
  const N = (RS_H - MON_Y0) * RS_W, LM = MON_LM, o3 = MON_Y0 * RS_W * 3;
  LM.set(monBase(v));
  for (let k = 0; k < MON_K; k++) { const [cr, cg, cb] = C[k], base = k * N; for (let i = 0; i < N; i++) { const w = MON_W[base + i]; if (!w) continue; const j = o3 + i * 3; LM[j] += w * cr; LM[j + 1] += w * cg; LM[j + 2] += w * cb; } }
  return LM;
}

// the dog lives in dog.js (drawn over the desk, before the cards)

// ---------------------------------------------------------------- frame
let RS_CANVAS = null;

// ---------------------------------------------------------------- the live desk (V3, #68): the game's own right screen
// drawDesk above shows the page's fixed moments; this draws the same right screen from the game's state (st, from
// src/render/deskView.ts) around the game screen (src: what the monitor shows, 474 x 232, for the light), and
// returns the hit regions of what you can click or hover. The dog and the energy break stay the game's own for now.
// The game's desk (V3): the same pipeline in two halves the game can put on different frames (phase 1 builds the
// frame: geometry, lights, cards, hits; phase 2 lights it and pastes the screen in). Phase 0 does both at once.
const rz = (r) => [r[0], r[1], r[0] + r[2], r[1] + r[3]];
function deskGeom() { return { phone: phoneBox(), keys: kbBox(), keysQuad: kbQuad(), game: rz(RSZ.game), task: rz(RSZ.task), you: rz(RSZ.you), feed: rz(RSZ.feed), bezel: rz(RSZ.bezel), stack: TB_LAST }; }
let DESK_PENDING = null;
function drawDeskLive(src, st, t, phase = 0) {
  const v = DESK_VARIANT, D = DESK_VARIANTS[v], set = deskSet(v);
  if (!RS_CANVAS) { RS_CANVAS = document.createElement('canvas'); RS_CANVAS.width = RS_W; RS_CANVAS.height = RS_H; }
  const ctx = RS_CANVAS.getContext('2d', { willReadFrequently: true });
  setRes(RS_W, RS_H);
  if (phase === 2) return deskLight(ctx, set, D);
  const L = DESK_LAYER || buildDeskLayer();
  const F = buf('desk', RS_W, RS_H); bind(F); CLIP = null;
  F.V.set(L.V); F.M.set(L.M); F.E.set(L.E); F.A.set(L.A); F.I.set(L.I); F.T.fill(0); F.DX.fill(0); F.G.fill(1); F.X.fill(0);
  MAT = M_STONE; EMI = 0; TAG = 0;
  DESK_HITS = [];
  const lights = [];
  F.LM = screenLights(src, lights, st, v);
  for (let y = 8; y < 240; y++) F.I.fill(P.void, y * W + 9, y * W + 483);      // the game screen goes here
  bezel(st, t);
  taskbar98(st, t, st.screen);
  keyLights(lights, st, false, v);
  phone(st, t, lights);
  zoneAura(st, t, lights);
  if (D.led) ledWash(t);
  // the dog (V6, #71): drawn into the desk, under the cards; his hearts, marks and sounds float over the monitor
  const DV = st.dog ? dogView(st, t, { dog: 'game', g: st.dog }) : null, DGV = DV ? drawDog(st, t, set, {}, DV) : null;
  youCard(st, t);
  textBubbles(st);
  feedCard(st, true);   // the game's feed is its own layer (#138): here only its shadow
  if (DGV) dogCard(DGV, t);
  if (DV && st.dog.kind === 'live' && DV.rise > 0.9) dhit(DV.hx - 40, DV.hy - 52, 80, 82, 'dogHead', DV.hx + ',' + DV.hy, '');
  DESK_PENDING = { F, lights, src, hits: DESK_HITS, DV, t }; DESK_HITS = null;
  return phase === 1 ? null : deskLight(ctx, set, D);
}
function deskLight(ctx, set, D) {
  const p = DESK_PENDING; if (!p) return null;
  DESK_PENDING = null; bind(p.F); CLIP = null;
  const ds = VIEW.strength; VIEW.strength = 0.09;
  usePal(set);
  composeInto(ctx, p.F, { lights: p.lights, ambient: D.amb, tint: 0.5, vig: 0 }, 0);
  usePal(PAL_BASE);
  VIEW.strength = ds;
  canIconOverlay(ctx);
  ctx.drawImage(p.src, 0, 0, p.src.width, p.src.height, 9, 8, 474, 232);
  return { canvas: RS_CANVAS, hits: p.hits, overlay: p.DV ? dogOverlayCanvas(p.DV, p.t, set) : null, shake: p.DV ? p.DV.shake : 0 };
}
// the dog's overlay on its own transparent canvas: the game lays it over the monitor's live canvases
let DOG_OV = null;
function dogOverlayCanvas(V, t, set) {
  if (!DOG_OV) { DOG_OV = document.createElement('canvas'); DOG_OV.width = RS_W; DOG_OV.height = RS_H; }
  const g = DOG_OV.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, RS_W, RS_H);
  setRes(RS_W, RS_H); dogOverlay(g, V, t, set);
  return DOG_OV;
}

// ---------------------------------------------------------------- Excel (Tab): a Mac OS 8 spreadsheet window with Tetris in it
const XL_COLS = (() => { const c = [[14, '']]; c.push([54, 'A']); for (let k = 0; k < 10; k++) c.push([16, 'BCDEFGHIJK'[k]]); c.push([44, 'L'], [44, 'M'], [44, 'N'], [44, 'O'], [60, 'P']); return c; })();
