// ===========================================================================
// THE ECLIPSE (#534 to #538; docs/design/eclipse.md): the server event of week one's Sunday, code-drawn placeholders for Paweł's redraw.
// The eaten moon and its corona, the band above the battle, the ice rim on the enemies. White and ice (P.ascW, P.ascI) are the event's and
// the Ascendant tier's alone.
// ===========================================================================
// The moon at (cx, cy), radius r, eaten from the right by share (0 to 1); at 1 a void disc in a white ring. Round it the corona, ice
// thinning out through the ordered dither, its rays slowly turning. o { cor: how far it reaches (px), k: its strength, bead: the diamond
// ring's light (radians), prom: white flares standing on the rim, t }.
function eclDisc(cx, cy, r, share, o = {}) {
  const cor = o.cor ?? 6, k = o.k ?? 1, t = o.t ?? 0, R = r + cor + 1, full = share >= 1, off = 2 * r * (1 - share) + 0.5;
  for (let y = Math.floor(-R); y <= R; y++) for (let x = Math.floor(-R); x <= R; x++) {
    const d = Math.hypot(x + 0.5, y + 0.5), px = Math.round(cx) + x, py = Math.round(cy) + y;
    if (d <= r - 0.4) { const eaten = full || Math.hypot(x + 0.5 - off, y + 0.5) <= r + 0.3; putI(px, py, eaten ? P.void : d > r - 1.6 && x < 0 ? P.u6 : P.moon); continue; }
    if (d <= r + 0.7) { putI(px, py, full ? P.ascW : P.ascI); continue; }
    const q = (d - r) / cor; if (q > 1) continue;
    const a = Math.atan2(y, x), ray = cor > 10 ? 0.72 + 0.2 * Math.sin(a * 5 + t * 0.21) + 0.16 * Math.sin(a * 11 - t * 0.13 + 1.3) : 1, v = k * ray * (1 - q) ** (cor > 10 ? 1.25 : 0.9);
    const th = BAYER8[((py & 7) << 3) | (px & 7)];
    if (v > th) putI(px, py, full && v - 0.62 > th * 0.7 ? P.ascW : P.ascI);
  }
  if (full && o.prom) for (const [a, s] of [[-1.05, 3], [-2.3, 2], [0.15, 2], [0.95, 2], [2.1, 3], [3.2, 2]]) discI(cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1), s + 0.5, P.ascW);
  if (full && o.bead != null) {   // the diamond ring: one bead of light on the rim, its cross of rays
    const bx = Math.round(cx + Math.cos(o.bead) * (r + 1)), by = Math.round(cy + Math.sin(o.bead) * (r + 1)), n = Math.max(2, Math.round(r / 6)), f = Math.sin(t * 2) > 0.7 ? 1 : 0;
    discI(bx, by, Math.max(1, n / 2), P.ascW);
    for (let j = 1; j <= n + 2 + f; j++) for (const [dx, dy] of [[j, 0], [-j, 0], [0, j], [0, -j]]) putI(bx + dx, by + dy, j > n ? P.ascI : P.ascW);
  }
}
// the band above the battle (E2): the moon being eaten, the event, what it gives, a bar filling toward totality; at totality the word and one
// line. v { share, total, clock, name, line, sub, at }
const ECL_BAND = [110, 4, 152, 42];
function eclBand(v, t) {
  const [x, y, w, h] = ECL_BAND;
  shadowU(x, y, w, h, { k: 0.6, r: 4, dx: 2, dy: 3 });
  ascPlate(x, y, w, h);
  eclDisc(x + 20, y + 21, 10, v.share, { cor: 5, k: 0.85, t });
  const tx = x + 40;
  if (v.total) {
    text(v.name, tx, y + 6, 'headL', P.ascW, {});
    text(v.line, tx, y + 27, 'tiny', P.moon, {});
    return;
  }
  text(v.name, tx, y + 6, 'silkb', P.ascW, { ls: 1 });
  text(v.line, tx, y + 15, 'tiny', P.moon, {});
  const bw = w - 47, f = Math.round((bw - 2) * v.share);
  frameI(tx, y + 24, bw, 6, P.u3); rectI(tx + 1, y + 25, bw - 2, 4, P.void);
  rectI(tx + 1, y + 25, f, 4, P.ascI); if (f > 0) rectI(tx + 1, y + 25, f, 1, P.ascW);
  text(v.clock, tx, y + 32, 'tiny', P.u5, {});
  text(v.at, tx + bw, y + 32, 'tiny', P.ascI, { align: 'r' });
}
// the ice rim (E2): one pixel along the top and right edges of every enemy, where the eclipse's light falls. Before the outline pass.
function eclRim(F) {
  for (let y = 1; y < H; y++) for (let x = 0; x < W - 1; x++) {
    const i = y * W + x, T = F.T[i]; if (T < 11) continue;
    if (F.T[i - W] === 0 || F.T[i + 1] === 0) { F.M[i] = M_ASC; F.V[i] = 0.82; F.E[i] = 2; F.X[i] = 0; F.G[i] = 1; }
  }
}
