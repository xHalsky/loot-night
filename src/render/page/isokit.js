// ===========================================================================
// Ravenhold as an isometric diorama (#230; docs/design/town-iso.md): the town's small helpers, ported from the
// approved mockup's common.js (design-archive-0.158:design/town-redesign/). The layer's tags, the plan sheet's parchment, the hover halo,
// name plaques, the tooltip card, rain, windows and lanterns.
// ===========================================================================
// everything fn changes is tagged k in L.BT (the hover halo finds a building by it)
function tagged(L, k, fn) {
  const V0 = L.V.slice(), M0 = L.M.slice(), E0 = L.E.slice(); fn();
  for (let i = 0; i < L.V.length; i++) if (L.V[i] !== V0[i] || L.M[i] !== M0[i] || L.E[i] !== E0[i]) L.BT[i] = k;
}
// the hover halo: a breathing glow round the building's own pixels (as in the game)
function halo(L, k, t, mat = M_LOOT, R = 4) {
  const a = 0.5 + 0.5 * Math.sin(t * 2.6);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L.BT[y * W + x] === k) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(1, x0 - R - 1); y0 = Math.max(1, y0 - R - 1); x1 = Math.min(W - 2, x1 + R + 1); y1 = Math.min(H - 2, y1 + R + 1);
  const ww = x1 - x0 + 1, D = new Float32Array(ww * (y1 - y0 + 1)), at = (x, y) => (y - y0) * ww + (x - x0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) D[at(x, y)] = L.BT[y * W + x] === k ? 0 : 99;
  for (let y = y0 + 1; y <= y1; y++) for (let x = x0 + 1; x < x1; x++) { const i = at(x, y); if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - ww] + 1, D[i - ww - 1] + 1.41, D[i - ww + 1] + 1.41); }
  for (let y = y1 - 1; y >= y0; y--) for (let x = x1 - 1; x > x0; x--) { const i = at(x, y); if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + ww] + 1, D[i + ww + 1] + 1.41, D[i + ww - 1] + 1.41); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = D[at(x, y)], i = y * W + x;
    if (d === 0) { B.X[i] += 0.06 + 0.04 * a; continue; }
    if (d < R) { const g = (1 - d / R) ** 1.2 * (0.6 + 0.4 * a); B.X[i] += g * 1.0; B.M[i] = mixMat(x, y, B.M[i], mat, Math.min(1, g * 2.4)); B.E[i] = 0; }
  }
}
// a name plaque: dark plank, bright when hot; plots carry their level as pips, a plan reads "plan"
function plaque(name, cx, y, o = {}) {
  const hot = o.hot, pips = o.pips, w0 = measure(name, 'tiny') + 6, w = w0 + (pips != null ? 12 : 0), x = Math.max(1, Math.min(W - 1 - w, Math.round(cx - w / 2)));
  shadowU(x, y, w, 8, { k: 0.55, r: 2, dx: 1, dy: 2 });
  const plan = o.plan, red = o.red;
  rectI(x, y, w, 8, P.void);
  rectI(x + 1, y + 1, w - 2, 6, hot ? (red ? P.d2 : P.u3) : plan ? P.u4 : red ? P.d1 : P.u2);
  rectI(x + 1, y + 1, w - 2, 1, hot ? (red ? P.d4 : P.u5) : plan ? P.u5 : red ? P.d2 : P.u3);
  text(name, x + 3, y + 2, 'tiny', hot ? P.moon : plan ? P.u1 : P.u6);
  if (pips != null) for (let k = 0; k < 3; k++) { const px = x + w0 + 1 + k * 3; putI(px, y + 3, k < pips ? P.gold : plan ? P.u3 : P.u1); putI(px + 1, y + 3, k < pips ? P.pale : plan ? P.u3 : P.u1); putI(px, y + 4, k < pips ? P.copper : plan ? P.u3 : P.u1); putI(px + 1, y + 4, k < pips ? P.gold : plan ? P.u3 : P.u1); }
  return [x, w];
}
// the tooltip card, as in the game: name in Silkscreen, short plain lines
function tipBox(x, y, name, lines, o = {}) {
  const tw = Math.max(measure(name.toUpperCase(), 'silkb', 1), ...lines.map(([l]) => measure(l, 'tiny'))) + 14, th = 16 + lines.length * 7;
  x = Math.max(3, Math.min(W - tw - 3, Math.round(x - (o.center ? tw / 2 : 0)))); if (o.above) y = y - th;
  shadowU(x, y, tw, th, { k: 0.7, r: 5, dx: 3, dy: 4 });
  leatherU(x + 3, y + 3, tw - 6, th - 6, { v: 0.14, vig: 0.3 });
  mouldU(x, y, tw, th, { mat: o.mat ?? M_UMBER, bosses: false, k: 1 });
  text(name.toUpperCase(), x + 7, y + 6, 'silkb', P.u6, { ls: 1, shadow: P.void });
  lines.forEach(([l, c], k) => text(l, x + 7, y + 14 + k * 7, 'tiny', c, { shadow: P.void }));
  return [x, y, tw, th];
}
// rain: slanted streaks over everything (as townRain), splashes on the ground mask
function rainFx(F, t, n = 300, ground = null) {
  for (let k = 0; k < n; k++) {
    const sp = 150 + hash(k, 2, 801) * 90, y0 = ((t * sp + hash(k, 3, 801) * 900) % (H + 24)) - 12, x0 = hash(k, 1, 801) * (W + 60) - 30 + y0 * 0.22, len = 3 + (k % 3);
    for (let s = 0; s < len; s++) { const x = Math.round(x0 + s * 0.22), y = Math.round(y0 + s); if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (F.I[i] >= 0) continue; F.V[i] = Math.max(F.V[i] * 0.6, 0.48 + 0.2 * (s / len)); F.M[i] = M_STONE; F.E[i] = 1; }
  }
  for (let k = 0; k < 80; k++) {
    const ph = (t * 5 + hash(k, 4, 802) * 7), cyc = Math.floor(ph), f = ph - cyc; if (f > 0.35) continue;
    const x = Math.floor(hash(k, cyc, 803) * W), y = Math.floor(hash(k, cyc, 804) * H), r = f < 0.15 ? 0 : 1;
    if (y >= H - 1 || (ground && !ground(x, y))) continue;
    put(x, y, 0.8, M_STONE, 1); if (r) { put(x - 1, y - 1, 0.6, M_STONE, 1); put(x + 1, y - 1, 0.6, M_STONE, 1); }
  }
}
// small parts
const glowR = (x, y, w, h, v = 0.86, mat = M_LOOT) => rect(x, y, w, h, (i, j) => v - 0.12 * ((j - y) / Math.max(1, h)) + (hash(i, j, 41) < 0.12 ? -0.1 : 0), mat, 1);
function iron(v) { return (x, y) => v + 0.05 * (hash(x, y, 7) - 0.5) + (hash(x >> 2, y >> 2, 8) < 0.1 ? 0.06 : 0); }
const LOREC = { crimson: [1.7, 0.45, 0.55] };
// the saint's candles (from the 0.147 town's townlore.js, which the diorama replaces)
function loreCandle(x, y, h = 2) { for (let j = 0; j < h; j++) put(x, y - j, 0.86 - j * 0.05, M_UMBER, 0); put(x, y - h, 0.95, M_LOOT, 1); }
function loreCandles(x, y, n, sp = 2) { for (let k = 0; k < n; k++) loreCandle(x + k * sp, y - (k % 2), 2 + (k % 3 === 1 ? 1 : 0)); }
