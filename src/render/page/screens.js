// ===========================================================================
// Game screen 474x232 = battle area 334x232 + side panel 140x232
// ===========================================================================
const GS_W = 474, GS_H = 232, BA_W = 334, SP_W = 140;
const BUFS = {};
function buf(key, w, h) { return (BUFS[key] = BUFS[key] || mkBuf(w, h, true)); }
function composeInto(ctx, F, r, ox) {
  const img = ctx.createImageData(W, H);
  compose(F, img, r.lights, r.ambient, r.tint, r.vig);
  ctx.putImageData(img, ox, 0);
}

// ---------------------------------------------------------------- shared data


// ---------------------------------------------------------------- screen 1: dungeon, curio

// ---------------------------------------------------------------- screen 2: battle
// the mob: fodder in two close lanes, bunched (back lane 190, front lane 202), the lieutenant behind them on the
// party's own lane (196), between the two. Drawn back to front.
const LANE = { back: 190, mid: CHAR_Y, front: 202 };
const FOES = [
  { id: 's3', kind: 'skel', x: 205, lane: 'back', hp: 0.9, ph: 1.7, o: { scarf: false } },
  { id: 'z2', kind: 'zomb', x: 245, lane: 'back', hp: 1, ph: 2.3, o: { sword: false }, tag: ['TAUNTED', 'd5'] },
  { id: 'necro', kind: 'necro', x: 304, lane: 'mid', hp: 0.92 },
  { id: 's1', kind: 'skel', x: 186, lane: 'front', hp: 0.46, ph: 0, tag: ['STAGGERED', 'u6'] },
  { id: 'z1', kind: 'zomb', x: 226, lane: 'front', hp: 0.8, ph: 0.9 },
  { id: 's2', kind: 'skel', x: 266, lane: 'front', hp: 0.7, ph: 3.1, o: { helm: false, shield: false } },
];
const FOE = Object.fromEntries(FOES.map((f) => [f.id, f]));

// ---------------------------------------------------------------- screen 3: floor map (lit, torn parchment; scribe's ink)
const INK = {
  swords: ['M.......M', '.M.....M.', '..M...M..', '...M.M...', '....M....', '...M.M...', '.uM...Mu.', 'u.......u'],
  chest: ['.MMMMMMM.', 'M.......M', 'MMMMMMMMM', 'M...M...M', 'M..MMM..M', 'M.......M', 'MMMMMMMMM', '.........'],
  skull: ['..MMMMM..', '.M.....M.', 'M.MM.MM.M', 'M.MM.MM.M', 'M...M...M', '.M.....M.', '..M.M.M..', '..MMMMM..'],
  stairs: ['......MMM', '......M..', '....MMM..', '....M....', '..MMM....', '..M......', 'MMM......', '.........'],
  waves: ['.........', '.MM...MM.', 'M..M.M..M', '.........', '.MM...MM.', 'M..M.M..M', '.........', '.........'],
  arrow: ['..M..........', '.MM......M.M.', 'MMMMMMMMMMMMM', '.MM......M.M.', '..M..........'],
  fleur: ['...M...', '..MMM..', '.M.M.M.', 'MM.M.MM', '.MMMMM.', '...M...', '..MMM..'],
};
// ink on parchment: VALUE strokes, lit and dithered with the paper
const INKV = 0.1;
function inkP(x, y, v = INKV, mat = M_DUSK) { put(x, y, v + 0.04 * (hash(x, y, 13) - 0.5), mat, 0); }
function inkLine(x0, y0, x1, y1, v, mat) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5)); for (let k = 0; k <= n; k++) inkP(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), v, mat); }
function inkSprite(name, x, y, v = INKV, mat = M_DUSK, dashed) { INK[name].forEach((r, j) => [...r].forEach((c, i) => { if (c === '.' || (dashed && ((i + j) & 1))) return; inkP(x + i, y + j, c === 'u' ? 0.3 : v, mat); })); }
function inkRing(cx, cy, r, v, mat, from = 0, to = 1, wob = 0, seed = 0) {
  const n = Math.ceil(r * 8);
  for (let k = Math.floor(n * from); k <= n * to; k++) { const an = k / n * 6.283, rr = r + wob * Math.sin(an * 3 + seed) ; inkP(Math.round(cx + Math.cos(an) * rr - 0.5), Math.round(cy + Math.sin(an) * rr - 0.5), v, mat); }
}
const qb = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

const MAP = { nodes: [{ x: 126, y: 50, k: 'swords', note: '3 fights' }, { x: 206, y: 70, k: 'chest', note: 'curio' }, { x: 130, y: 92, k: 'swords', note: '3 fights' }, { x: 210, y: 114, k: 'skull', note: 'elite' }], next: { x: 158, y: 140 }, PX0: 6, PY0: 4, PX1: 327, PY1: 229 };
let MAP_LAYER = null;
function buildMapLayer(cfg) {
  const L = mkBuf(BA_W, GS_H, true); clearFrame(L); bind(L); CLIP = null; MAT = M_UMBER; EMI = 0; TAG = 0; DXV = 0;
  const { PX0: x0, PY0: y0, PX1: x1, PY1: y1 } = MAP, paper = new Uint8Array(W * H);
  // the table: dark oak planks under the map
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const pl = Math.floor(y / 29), gr = fbm(x * 0.03, y * 0.6 + pl * 9, 61);
    put(x, y, (y % 29 === 0 ? 0.04 : 0.17 + 0.09 * gr + 0.03 * hash(pl, 0, 4)) , M_UMBER, 0);
  }
  // torn outline, a corner torn away (bottom left), a corner curled up (bottom right)
  const CURL = 24, C = x1 + y1 - CURL;
  const tear = (x, y) => {
    const dT = y - y0, dB = y1 - y, dL = x - x0, dR = x1 - x;
    const t = (d, c, s) => d - (1.2 + 3.6 * fbm(c * 0.11, s * 13, 71) + (hash(Math.floor(c / 9), s, 72) > 0.86 ? 2.5 : 0));
    let e = Math.min(t(dT, x, 1), t(dB, x, 2), t(dL, y, 3), t(dR, y, 4));
    e = Math.min(e, (x - x0) + (y1 - y) - 22 - 6 * fbm(x * 0.2, y * 0.2, 73));
    return e;
  };
  // cast shadow of the sheet onto the table
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = tear(x - 4, y - 5); if (e > -5) { const k = clamp((e + 5) / 6); B.V[y * W + x] *= 1 - 0.75 * k; }
  }
  // the sheet: mottled vellum, three fold panels at slightly different angles to the light, stains, foxing, scorched edge
  const fx = [x0 + (x1 - x0) / 3, x0 + 2 * (x1 - x0) / 3], fy = y0 + (y1 - y0) * 0.52;
  const rings = [[64, 186, 15, 4], [262, 54, 11, 5]], blots = [[300, 196, 16, 10], [44, 70, 20, 14], [180, 120, 30, 18]];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const e = tear(x, y); if (e < 0) continue;
    if ((x1 - x) + (y1 - y) < CURL) continue;
    paper[y * W + x] = 1;
    let v = 0.9 - 0.1 * fbm(x * 0.045, y * 0.06, 81) - 0.04 * (GR(x, y) - 0.5) - 0.07 * clamp(((x - 150) / 190) ** 2 + ((y - 100) / 150) ** 2);
    const panel = (x < fx[0] ? 0 : x < fx[1] ? 1 : 2) + (y < fy ? 0 : 3);
    v += [0.03, -0.035, 0.015, -0.01, -0.05, 0.0][panel];
    for (const [cx, cy, r, w] of rings) { const d = Math.abs(Math.hypot(x - cx, (y - cy) * 1.1) - r); if (d < w * 0.5) v -= 0.07 * (1 - d / (w * 0.5)) * (0.6 + 0.4 * hash(Math.floor(Math.atan2(y - cy, x - cx) * 6), 1, 82)); }
    for (const [cx, cy, rx, ry] of blots) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d < 1) v -= 0.06 * (1 - d) * fbm(x * 0.15, y * 0.15, 83); }
    if (hash(x >> 1, y >> 1, 84) > 0.993) v -= 0.12;
    const burn = clamp(1 - e / 6);
    v = v * (1 - 0.72 * burn * burn);
    put(x, y, v, e < 0.9 ? M_DUSK : M_UMBER, 0);
  }
  // creases: a dark valley with a lit ridge beside it
  for (let y = y0; y <= y1; y++) for (const cx of fx) { const x = Math.round(cx + 1.5 * Math.sin(y * 0.05)); if (paper[y * W + x]) { put(x, y, B.V[y * W + x] * 0.7); if (paper[y * W + x + 1]) put(x + 1, y, Math.min(1, B.V[y * W + x + 1] + 0.1)); } }
  for (let x = x0; x <= x1; x++) { const y = Math.round(fy + 1.2 * Math.sin(x * 0.04)); if (paper[y * W + x]) { put(x, y, B.V[y * W + x] * 0.7); if (paper[(y + 1) * W + x]) put(x, y + 1, Math.min(1, B.V[(y + 1) * W + x] + 0.09)); } }
  // wrinkles
  for (let k = 0; k < 26; k++) {
    let x = x0 + 12 + hash(k, 1, 91) * (x1 - x0 - 24), y = y0 + 10 + hash(k, 2, 91) * (y1 - y0 - 20), an = hash(k, 3, 91) * 6.28, len = 8 + hash(k, 4, 91) * 22;
    for (let s = 0; s < len; s++) { an += (hash(k, s, 92) - 0.5) * 0.35; x += Math.cos(an); y += Math.sin(an); const xi = Math.round(x), yi = Math.round(y); if (!paper[yi * W + xi] || !paper[(yi + 1) * W + xi]) continue; put(xi, yi, B.V[yi * W + xi] * 0.86); put(xi, yi + 1, Math.min(1, B.V[(yi + 1) * W + xi] + 0.05)); }
  }
  // the curl: back of the sheet, shaded toward the fold, with a shadow under it
  for (let y = y1 - CURL; y <= y1; y++) for (let x = x1 - CURL; x <= x1; x++) {
    if (x + y >= C || tear(x, y) < 0) continue;
    const q = (C - x - y) / CURL;
    put(x, y, 0.8 + 0.18 * (1 - q) - 0.03 * GR(x, y), M_UMBER, 0);
    if (x + y === C - 1) put(x, y, 0.95, M_UMBER, 0);
    if (x === x1 - CURL || y === y1 - CURL || x + y === C - 1 - CURL) inkP(x, y, 0.2);
  }
  for (let y = y1 - CURL - 3; y <= y1; y++) for (let x = x1 - CURL - 3; x <= x1; x++) { const s2 = x + y; if (s2 >= C - CURL - 4 && s2 < C - CURL && paper[y * W + x]) B.V[y * W + x] *= 0.86; }
  // two scorched holes
  for (const [cx, cy, r] of (cfg && cfg.holes) || [[300, 108, 3.2], [96, 214, 2.4]]) for (let y = Math.floor(cy - r - 3); y <= cy + r + 3; y++) for (let x = Math.floor(cx - r - 3); x <= cx + r + 3; x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.2) - r * (0.8 + 0.4 * hash(x, y, 93)); if (d < 0) { put(x, y, 0.12, M_UMBER, 0); paper[y * W + x] = 0; } else if (d < 3 && paper[y * W + x]) put(x, y, B.V[y * W + x] * (0.35 + 0.2 * d), d < 1.2 ? M_DUSK : M_UMBER, 0);
  }
  const P_ = (x, y) => paper[y * W + x];
  const inkIf = (x, y, v, m) => { if (P_(x, y)) inkP(x, y, v, m); };
  // double-ruled border (ink outer, red inner) with corner fleurons
  const bx0 = x0 + 8, by0 = y0 + 8, bx1 = x1 - 8, by1 = y1 - 8;
  for (let x = bx0; x <= bx1; x++) { inkIf(x, by0, 0.16); inkIf(x, by1, 0.16); if (x > bx0 + 2 && x < bx1 - 2) { inkIf(x, by0 + 3, 0.62, M_DANGER); inkIf(x, by1 - 3, 0.62, M_DANGER); } }
  for (let y = by0; y <= by1; y++) { inkIf(bx0, y, 0.16); inkIf(bx1, y, 0.16); if (y > by0 + 2 && y < by1 - 2) { inkIf(bx0 + 3, y, 0.62, M_DANGER); inkIf(bx1 - 3, y, 0.62, M_DANGER); } }
  for (const [cx, cy, sx, sy] of [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx0, by1, 1, -1], [bx1, by1, -1, -1]]) {
    for (let k = 0; k < 7; k++) { const an = k / 6 * 4.4; inkIf(Math.round(cx + sx * (5 + Math.cos(an) * 2.6)), Math.round(cy + sy * (5 + Math.sin(an) * 2.6)), 0.14); }
    inkIf(cx + sx * 5, cy + sy * 5, 0.5, M_DANGER); inkIf(cx + sx, cy + sy, 0.14); inkIf(cx + sx * 2, cy + sy * 2, 0.14);
  }
  // cartouche: a ribbon scroll with swallow-tailed ends folding behind
  const title = cfg ? cfg.title : 'Shadow Crypt', tw = measure(title, 'black'), rw = tw + 22, rx0 = Math.round(167 - rw / 2), ry0 = 8, rh = 15;
  for (const sd of [-1, 1]) {
    const ex = sd < 0 ? rx0 - 11 : rx0 + rw;
    for (let j = 0; j < rh; j++) for (let i = 0; i < 11; i++) {
      const fromEnd = sd < 0 ? i : 10 - i;
      if (Math.abs(j - (rh >> 1)) < 4 - fromEnd * 0.9) continue;
      put(ex + i, ry0 + 4 + j, 0.55 + 0.08 * (j / rh) - (fromEnd > 8 ? 0.12 : 0), M_UMBER, 1);
      if (j === 0 || j === rh - 1) inkP(ex + i, ry0 + 4 + j, 0.12);
    }
    for (let j = 0; j < 4; j++) put(sd < 0 ? rx0 + j - 1 : rx0 + rw - j, ry0 + rh + j - 1, 0.26, M_UMBER, 1);
  }
  for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) {
    const x = rx0 + i, y = ry0 + j;
    if (j === 0 || j === rh - 1 || i === 0 || i === rw - 1) inkP(x, y, 0.12);
    else if (j >= 3 && j <= rh - 3 && i >= 2 && i <= rw - 3) putI(x, y, P.u6);
    else put(x, y, j < 3 ? 0.78 + 0.03 * j : 0.72, M_UMBER, 1);
  }
  for (const ox of [rx0 + 4, rx0 + rw - 5]) { putI(ox, ry0 + 7, P.wine); putI(ox, ry0 + 8, P.wine); putI(ox - 1, ry0 + 7, P.wine); putI(ox + 1, ry0 + 8, P.wine); }
  text(title, 167, ry0 + 3, 'black', P.u1, { align: 'c' });
  text(cfg ? cfg.sub : 'Floor 4 cleared · choose the stairs down', 167, ry0 + 21, 'tiny', P.u1, { align: 'c' });
  if (cfg) { cfg.draw(P_); L.paper = paper; return L; }   // paths.js: the route choice (#52)
  // the descent: inked stair-roads between gilded roundels
  const N = MAP.nodes;
  for (let k = 0; k < N.length - 1; k++) stairRoad(N[k], N[k + 1], k % 2 ? -1 : 1, P_);
  N.forEach((n, k) => {
    roundel(n.x, n.y, String(k + 1), k === 3 ? M_DANGER : k % 2 ? M_STONE : M_DUSK);
    const left = n.x < 167, nw = measure(n.note, 'tiny');
    if (left) { text(n.note, n.x - 13, n.y - 2, 'tiny', P.u1, { align: 'r' }); inkSprite(n.k, n.x - 13 - nw - 13, n.y - 4, 0.12); }
    else { inkSprite(n.k, n.x + 13, n.y - 4, 0.12); text(n.note, n.x + 25, n.y - 2, 'tiny', P.u1); }
  });
  // compass rose: gilded points, inked halves, fleur-de-lis north
  const [cx, cy] = [56, 128];
  inkRing(cx, cy, 15, 0.14); inkRing(cx, cy, 12.5, 0.62, M_DANGER);
  for (let k = 0; k < 32; k++) { const an = k / 32 * 6.283; if (k % 4) inkP(Math.round(cx + Math.cos(an) * 14 - 0.5), Math.round(cy + Math.sin(an) * 14 - 0.5), 0.22); }
  for (let k = 0; k < 8; k++) {
    const an = k * Math.PI / 4 - Math.PI / 2, L = k % 2 ? 9 : 17, wd = k % 2 ? 2 : 3.2;
    for (let s2 = 0; s2 <= L; s2++) for (let o = -wd; o <= wd; o += 0.5) {
      const half = wd * (1 - s2 / L); if (Math.abs(o) > half) continue;
      const x = Math.round(cx + Math.cos(an) * s2 - Math.sin(an) * o), y = Math.round(cy + Math.sin(an) * s2 + Math.cos(an) * o);
      if (k % 2) inkP(x, y, 0.2); else if (o >= 0) put(x, y, 0.84, M_LOOT, 0); else inkP(x, y, 0.12);
    }
  }
  put(cx, cy, 0.95, M_LOOT, 0); inkSprite('fleur', cx - 3, cy - 26, 0.12);
  // wax seal: pressed crimson disc with a raised rim and cross, two short ribbon tails
  const [sx, sy] = [292, 136];
  for (const [tx, sl] of [[-4, -0.5], [4, 0.5]]) for (let s2 = 0; s2 < 11; s2++) for (let o = -2; o <= 2; o++) {
    const x = Math.round(sx + tx + sl * s2 + o), y = sy + 5 + s2; if (s2 === 10 && Math.abs(o) < 1) continue;
    put(x, y, Math.abs(o) === 2 ? 0.12 : 0.36 + 0.05 * o, M_DUSK, 0);
  }
  for (let y = sy - 11; y <= sy + 11; y++) for (let x = sx - 11; x <= sx + 11; x++) {
    const an = Math.atan2(y + 0.5 - sy, x + 0.5 - sx), rr = 9 + 0.9 * Math.sin(an * 6 + 1.3), d = Math.hypot(x + 0.5 - sx, y + 0.5 - sy);
    if (d > rr) continue;
    const nx = (x + 0.5 - sx) / 9, ny = (y + 0.5 - sy) / 9;
    let v;
    if (d > rr - 1) v = 0.5;
    else if (Math.abs(d - 6.3) < 0.8) v = 0.98 - 0.25 * (nx + ny) * 0.5;
    else if (Math.abs(d - 5.3) < 0.6) v = 0.55;
    else v = 0.86 - 0.2 * (nx * 0.6 + ny * 0.8);
    if (d < 4.6 && (Math.abs(x + 0.5 - sx) < 1 || Math.abs(y + 0.5 - sy) < 1)) v = 0.55;
    put(x, y, clamp(v), M_DANGER, 1);
  }
  // marginal doodle: a skull over crossed bones
  const [dx, dy] = [292, 64];
  inkLine(dx - 7, dy + 3, dx + 7, dy + 11, 0.2); inkLine(dx - 7, dy + 11, dx + 7, dy + 3, 0.2);
  inkSprite('skull', dx - 4, dy - 2, 0.12);
  // footer note
  text('Maps from loot add paths. The clock runs at 25% while you choose.', 167, 208, 'tiny', P.u1, { align: 'c' });
  MAP_LAYER = L; MAP_LAYER.paper = paper;
  return L;
}
// gilded roundel: gold leaf ring lit from the top left, enamel field, blackletter numeral
function roundel(cx, cy, num, field, dashed) {
  for (let y = cy - 10; y <= cy + 10; y++) for (let x = cx - 10; x <= cx + 10; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d > 9.2) continue;
    if (dashed) { if (d > 8 && ((Math.round(Math.atan2(dy, dx) * 6)) & 1)) inkP(x, y, 0.22); continue; }
    if (d > 8.4) inkP(x, y, 0.1);
    else if (d > 6.2) put(x, y, clamp(0.78 - 0.3 * (dx * 0.55 + dy * 0.8) / 8 + (d < 6.9 ? -0.18 : 0)), M_LOOT, 0);
    else put(x, y, clamp((field === M_DANGER ? 0.62 : field === M_STONE ? 0.28 : 0.3) + 0.12 * (-(dx + dy) / 9)), field, 0);
  }
  if (!dashed) text(num, cx, cy - 5, 'black', P.pale, { align: 'c', shadow: P.void });
}
// two inked rails with rungs: a stair-road bending between floors
function stairRoad(a, b, bend, paperAt) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const A = [a.x + ux * 10, a.y + uy * 10], Bp = [b.x - ux * 10, b.y - uy * 10], Cc = [(A[0] + Bp[0]) / 2 - uy * 12 * bend, (A[1] + Bp[1]) / 2 + ux * 12 * bend];
  const n = Math.ceil(L * 2.2); let lastR = -9;
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = qb(A[0], Cc[0], Bp[0], t), y = qb(A[1], Cc[1], Bp[1], t);
    const tx = 2 * (1 - t) * (Cc[0] - A[0]) + 2 * t * (Bp[0] - Cc[0]), ty = 2 * (1 - t) * (Cc[1] - A[1]) + 2 * t * (Bp[1] - Cc[1]), tl = Math.hypot(tx, ty), nx = -ty / tl, ny = tx / tl;
    inkP(Math.round(x + nx * 1.6), Math.round(y + ny * 1.6), 0.13); inkP(Math.round(x - nx * 1.6), Math.round(y - ny * 1.6), 0.13);
    const arc = t * L; if (arc - lastR >= 3.5) { lastR = arc; inkP(Math.round(x), Math.round(y), 0.3); }
    for (const ft of [0.25, 0.75]) if (Math.abs(t - ft) < 0.5 / n) { const sd = ft < 0.5 ? 1 : -1; for (let q = 0; q < 6; q++) { const an = q / 5 * 3.4; inkP(Math.round(x + nx * sd * (3 + 2.2 * Math.sin(an)) + (tx / tl) * (2.2 * Math.cos(an) - 1)), Math.round(y + ny * sd * (3 + 2.2 * Math.sin(an)) + (ty / tl) * (2.2 * Math.cos(an) - 1)), 0.16); } }
    if (Math.abs(t - 0.5) < 0.5 / n) {
      for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) { const lob = Math.min(Math.hypot(ox, oy + 1.6), Math.hypot(ox, oy - 1.6), Math.hypot(ox + 1.6, oy), Math.hypot(ox - 1.6, oy)); if (lob < 1.5) put(Math.round(x + ox), Math.round(y + oy), 0.92 - 0.12 * (ox + oy) / 3, M_LOOT, 1); else if (lob < 2.2) inkP(Math.round(x + ox), Math.round(y + oy), 0.12); }
      put(Math.round(x), Math.round(y), 0.9, M_DANGER, 1);
    }
  }
}

// ---------------------------------------------------------------- side panel + assembly
