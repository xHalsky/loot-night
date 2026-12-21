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
const ECL_BAND = [108, 4, 160, 42];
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

// the Eclipsed (E3, #536), totality's champion: a tall iron husk in a robe of lapped plates, two wings of blackened blades raised behind him,
// the eclipse itself standing where his halo was, crimson eyes under it, a long blade held point down. o { w: the SMASH's wind-up 0..1,
// s: its strike 0..1 }: the blade goes up over the halo and comes down. Depth: the far wing, the halo's glow, the near wing, the robe,
// the arms, the head, the blade in front.
function eclipsedFoe(cx, fy, t, lights, o = {}) {
  const bob = Math.sin(t * 1.1) > 0.75 ? 1 : 0, Y = fy + bob, w = smoothQ(clamp(o.w || 0)), s = clamp(o.s || 0) ** 1.6, S = M_STONE;
  const hx = cx - 1, hy = Y - 83, haloY = Y - 93, spread = 1 + 0.18 * w - 0.1 * s + 0.02 * Math.sin(t * 1.4);
  const wing = (dir, far) => {   // blades fanned from the shoulder, the longest highest
    const sx = cx + dir * 9, sy = Y - 66, d = far ? 0.72 : 1;
    for (let k = 6; k >= 0; k--) {
      const an = -Math.PI / 2 + dir * (0.32 + k * 0.27) * spread, L = 62 - k * 6.5, bx = sx + Math.cos(an) * L, by = sy + Math.sin(an) * L * 0.98 + k * 1.2, nx = -Math.sin(an), ny = Math.cos(an), hw = 4.6 - k * 0.25;
      const B = [[sx + nx * 2, sy + ny * 2 + 4], [sx - nx * 2, sy - ny * 2], [sx + (bx - sx) * 0.62 - nx * hw, sy + (by - sy) * 0.62 - ny * hw], [bx, by], [sx + (bx - sx) * 0.62 + nx * hw, sy + (by - sy) * 0.62 + ny * hw]];
      rimPoly(B, 0.9); plate(B, 0.05 * d, (0.3 + 0.03 * (6 - k)) * d, S, { edge: false, grain: 1 });
      line(B[1][0], B[1][1], B[3][0], B[3][1], 0.5 * d, S); line(sx, sy + 2, bx, by, 0.16 * d, S);
    }
  };
  wing(1, true); wing(-1, false);
  // the robe: seven laps of plate, wider to the floor, torn at the hem
  for (let k = 0; k < 8; k++) {
    const y0 = Y - 64 + k * 8, a = 9.5 + k * 1.15, b = 10.8 + k * 1.2, L = [[cx - a, y0], [cx + a, y0], [cx + b, y0 + 9], [cx - b, y0 + 9]];
    if (k === 0) rimPoly([[cx - 11, Y - 66], [cx + 11, Y - 66], [cx + 20, Y], [cx - 20, Y]], 1.2);
    plate(L, 0.07, 0.34 - 0.012 * k, S, { edge: false, grain: 1 }); line(L[0][0], y0, L[1][0], y0, 0.03, S); line(L[0][0], y0 + 1, L[1][0] - 5, y0 + 1, 0.56 - 0.03 * k, S);
    if (k % 2 === 1) for (const rx of [-a + 3, a - 4]) put(Math.round(cx + rx), y0 + 4, 0.8, M_UMBER);
  }
  for (let k = 0; k < 9; k++) { const x = Math.round(cx - 18 + k * 4.4), h = 1 + Math.round(3 * hash(k, 5, 611)); for (let j = 0; j < h; j++) rect(x, Y - j, 2, 1, 0, S); }
  { const a = 0.5 + 0.5 * Math.sin(t * 2.3); for (let j = 0; j < 40; j++) if ((j * 7) % 5 < 3) put(Math.round(cx + Math.sin(j * 0.6) * 0.8), Y - 58 + j, 0.55 + 0.45 * a, M_DANGER, 1); }   // the seam down his front, lit from inside
  // the shoulders and the arms
  for (const dir of [1, -1]) { const P0 = [[cx + dir * 5, Y - 69], [cx + dir * 15, Y - 67], [cx + dir * 18, Y - 58], [cx + dir * 9, Y - 57]]; rimPoly(P0, 1); plate(P0, 0.08, dir < 0 ? 0.5 : 0.36, S, { edge: false }); line(P0[0][0], P0[0][1], P0[1][0], P0[1][1], 0.85, S); }
  const rest = [cx - 17, Y - 40], up = [cx - 8, Y - 96], dn = [cx - 26, Y - 34], hand = s > 0 ? [lerp(up[0], dn[0], s), lerp(up[1], dn[1], s)] : [lerp(rest[0], up[0], w), lerp(rest[1], up[1], w)];
  limb(cx - 14, Y - 61, (cx - 14 + hand[0]) / 2 - 4, (Y - 61 + hand[1]) / 2 + 2, 5, 4, 0.08, 0.44, S); limb((cx - 14 + hand[0]) / 2 - 4, (Y - 61 + hand[1]) / 2 + 2, hand[0], hand[1], 4, 4, 0.08, 0.5, S);
  limb(cx + 14, Y - 61, cx + 17, Y - 48, 5, 4, 0.06, 0.32, S); limb(cx + 17, Y - 48, cx + 12, Y - 38, 4, 3.5, 0.06, 0.34, S);
  // the head: a narrow iron mask, no mouth
  const HD = [[hx - 5, hy], [hx + 5, hy], [hx + 6, hy + 9], [hx + 2, hy + 16], [hx - 2, hy + 16], [hx - 6, hy + 9]];
  rimPoly(HD, 1); plate(HD, 0.08, 0.44, S, { edge: false }); line(hx, hy + 1, hx, hy + 14, 0.7, S); rect(hx - 5, hy + 6, 11, 2, 0, S);
  const ey = 0.75 + 0.25 * Math.sin(t * 5); rect(hx - 4, hy + 6, 3, 2, ey, M_DANGER, 1); rect(hx + 2, hy + 6, 3, 2, ey, M_DANGER, 1);
  // the eclipse for a halo, over the brow: void in a white ring, the corona breathing, brighter as he winds up
  const R = 10, cor = 8 + 5 * w, k0 = 0.95 + 0.5 * w + 0.1 * Math.sin(t * 2);
  for (let y = -R - 14; y <= R + 14; y++) for (let x = -R - 14; x <= R + 14; x++) {
    const d = Math.hypot(x + 0.5, y + 0.5), X = Math.round(hx) + x, Yy = Math.round(haloY) + y;
    if (d <= R - 0.4) { if (Yy < hy + 1) put(X, Yy, 0, M_ASC, 2); continue; }
    if (Yy >= hy + 1 && Math.abs(x) < 7) continue;   // the mask stands before it
    if (d <= R + 1) { put(X, Yy, 1, M_ASC, 2); continue; }
    const q = (d - R) / cor; if (q < 1 && k0 * (1 - q) ** 1.1 * (0.8 + 0.25 * Math.sin(Math.atan2(y, x) * 6 + t * 0.5)) > BAYER8[((Yy & 7) << 3) | (X & 7)]) put(X, Yy, q < 0.18 ? 1 : 0.82, M_ASC, 2);
  }
  // the blade: as long as he is, its point on the stone; hauled over the halo, then down on the party
  const ang = s > 0 ? lerp(-2.1, -3.45, s) : lerp(1.44, -2.1, w), L1 = 58, tip = [hand[0] + Math.cos(ang) * (s > 0 || w > 0.02 ? L1 : 44), hand[1] + Math.sin(ang) * (s > 0 || w > 0.02 ? L1 : 44)], butt = [hand[0] - Math.cos(ang) * 14, hand[1] - Math.sin(ang) * 14];
  limb(butt[0], butt[1], hand[0], hand[1], 2.4, 2.4, 0.2, 0.6, M_UMBER);
  { const nx = -Math.sin(ang), ny = Math.cos(ang), g0 = [hand[0] + Math.cos(ang) * 4, hand[1] + Math.sin(ang) * 4], B = [[g0[0] + nx * 2.6, g0[1] + ny * 2.6], [g0[0] - nx * 2.6, g0[1] - ny * 2.6], tip]; rimPoly(B, 0.8); plate(B, 0.4, 0.8, S, { edge: false }); line(g0[0] - nx * 2, g0[1] - ny * 2, tip[0], tip[1], 1, M_ASC, 2);
    line(g0[0] + nx * 6, g0[1] + ny * 6, g0[0] - nx * 6, g0[1] - ny * 6, 0.7, M_UMBER); }
  rect(hand[0] - 2, hand[1] - 2, 5, 5, 0.5, S); rect(hand[0] - 2, hand[1] - 2, 4, 1, 0.8, S);
  lights.push({ x: hx, y: haloY, r: 120, i: 0.75 + 0.5 * w, c: ICE_L });
}

// his HP over him, 62 px wide (a champion's), in the enemies' crimson; the lost chunk pale, then draining, as every bar
function eclHp(cx, y, f, drain) {
  const w = 62, x = Math.round(cx - w / 2); shadowU(x, y, w, 4, { k: 0.5, r: 2, dx: 1, dy: 1 }); groove(x, y, w, 4, f, M_DANGER, [1, 0.78]); statusKeep(x, y - 10, w, 15);
  if (drain != null && drain > f) for (let i = Math.round((w - 2) * clamp(f)); i < Math.round((w - 2) * clamp(drain)); i++) for (let j = y + 1; j < y + 3; j++) putI(x + 1 + i, j, P.pale);
}
// THE RELIQUARY OPENS (E3, #536): the window over the town and over the morning, 312 x 182: four columns, the hovered one framed gold with
// its Take it. (x, y): its corner. RELIC_HITS: the columns, the close box, and the window itself (so nothing under it answers).
let RELIC_HITS = [];
function reliquaryWindow(x, y, v, t) {
  const w = 312, h = 186, cw = 75;
  RELIC_HITS = [];
  shadowU(x, y, w, h, { k: 0.8, r: 6, dx: 2, dy: 4 });
  ascPlate(x, y, w, h);
  text(v.title, x + w / 2, y + 7, 'headL', P.ascW, { align: 'c' });
  text(v.sub, x + w / 2, y + 26, 'tiny', P.ascI, { align: 'c' });
  v.cols.forEach((c, k) => {
    const cx = x + 6 + k * cw, mid = cx + cw / 2, cy = y + 37;
    if (c.hot) { rectI(cx, cy, cw - 1, 143, P.void); frameI(cx, cy, cw - 1, 143, P.gold); frameI(cx + 1, cy + 1, cw - 3, 141, P.copper); }
    const px = Math.round(mid - 11), py = cy + 5;
    rectI(px, py, 22, 24, P.void); sprite(px + 2, py + 2, PORTRAIT[c.cls === 'priest' ? 'priest' : c.cls]); frameI(px, py, 22, 24, P[CLASS_COL[c.cls]]);
    text(c.who, mid, cy + 32, 'tiny', P[CLASS_COL[c.cls]], { align: 'c' });
    itemCell(Math.round(mid - 11), cy + 42, { icon: c.icon, r: 'ascendant', pow: c.pow }, {});
    text(c.name, mid, cy + 67, 'tiny', P.ascW, { align: 'c' });
    let yy = cy + 77; for (const ln of wrapTiny(c.rule, cw - 6)) { text(ln, mid, yy, 'tiny', P.moon, { align: 'c' }); yy += 7; }
    yy += 2; for (const ln of wrapTiny(c.ult, cw - 6)) { text(ln, mid, yy, 'tiny', P.u6, { align: 'c' }); yy += 7; }
    if (c.hot) { flatButton(cx + 8, cy + 125, cw - 17, v.take, true); }
    RELIC_HITS.push([cx, cy, cw - 1, 143, 'relicPick', c.id, '']);
  });
  if (v.close) { closeX(x + w - 13, y + 5); RELIC_HITS.push([x + w - 15, y + 3, 13, 13, 'relicClose', '', 'Close (Esc)\nIt waits for you.']); }
  RELIC_HITS.unshift([0, 0, W, H, '', 'relic', '']);
}
/** The same window over the morning (640 x 360, its own dark), hits in frame px. */
let RELIC_CANVAS = null;
function drawReliquary(v, t) {
  if (!RELIC_CANVAS) { RELIC_CANVAS = document.createElement('canvas'); RELIC_CANVAS.width = 640; RELIC_CANVAS.height = 360; }
  setRes(640, 360); CLIP = null; CELL_T = t;
  const F = buf('relic', 640, 360); clearFrame(F); bind(F); MAT = M_STONE; EMI = 0; TAG = 0;
  for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) if (((x * 3 + y * 5) % 11) === 0 && ((x + y * 2) % 7) === 0) putI(x, y, P.d2); else putI(x, y, P.void);
  eclDisc(320, 42, 17, 1, { cor: 13, k: 0.9, bead: -0.8, t });
  reliquaryWindow(164, 82, v, t);
  composeInto(RELIC_CANVAS.getContext('2d'), F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
  return { canvas: RELIC_CANVAS, hits: RELIC_HITS.filter((q) => q[4]).map(([x, y, w, h, act, arg]) => ({ x, y, w, h, act, arg })) };
}
// ---------------------------------------------------------------- the drop beat, "Baby, wait." (E4, #537)
// A ring that fills clockwise from the top: a void track 5 px wide, the fill 3 px inside it with a lit inner edge. put1(x, y, idx).
function beatRing(cx, cy, r, k, col, lit, dim, ink) {
  for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) {
    const d = Math.hypot(x, y); if (d < r - 2.5 || d > r + 2.5) continue;
    let c = ink;
    if (d >= r - 1.5 && d <= r + 1.5) { const a = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1; c = a < k || k >= 1 ? (d < r - 0.5 ? lit : col) : dim; }
    putI(cx + x, cy + y, c);
  }
}
// the claim's ring round the Reliquary, in ice; under it how to fill it (gold: what you can do now). v { hold 0..1, held, ask }
function relicRing(x, y, v, t) {
  const cy = y - 13, r = 15; beatRing(x, cy, r, v.hold, P.ascI, P.ascW, P.u3, P.void);
  if (v.held && v.hold < 1) { const a = v.hold * 2 * Math.PI, px = Math.round(x + Math.sin(a) * r), py = Math.round(cy - Math.cos(a) * r); rectI(px - 1, py - 1, 3, 3, P.ascW); }   // the fill's bright end while it runs
  if (!v.ask) return;
  const lab = 'Hold', kw = measure('Space', 'tiny') + 8, w = measure(lab, 'tiny') + 4 + kw, lx = Math.round(x - w / 2), ly = cy - r - 17, on = Math.floor(t * 2.5) % 2 === 0 || v.held;
  text(lab, lx, ly + 3, 'tiny', P.gold, { outline: P.void });
  const kx = lx + w - kw; rectI(kx - 1, ly - 1, kw + 2, 13, P.void); rectI(kx, ly, kw, 11, on ? P.gold : P.copper); rectI(kx + 1, ly + 1, kw - 2, v.held ? 9 : 8, P.u1); text('Space', kx + 4, ly + 3, 'tiny', on ? P.gold : P.copper);
}
// The beat over the whole frame (640 x 360, clear but for what it draws): the pink ring round the pointer, his thought, the Sweet star's
// slip over her panel, or the event picture with her line. v { ring: { x, y, k } | null, slip: 0..1 | null, cg: { img, line, n, done, t } | null }
let BEAT_CANVAS = null;
function drawBeat(v, t) {
  if (!BEAT_CANVAS) { BEAT_CANVAS = document.createElement('canvas'); BEAT_CANVAS.width = 640; BEAT_CANVAS.height = 360; }
  const ctx = BEAT_CANVAS.getContext('2d'); ctx.clearRect(0, 0, 640, 360);
  setRes(640, 360); CLIP = null;
  const F = buf('beat', 640, 360), flush = () => {   // her PC-98 16 over what is there
    const img = ctx.getImageData(0, 0, 640, 360), D = img.data;
    for (let i = 0; i < 640 * 360; i++) { const c = F.I[i]; if (c < 0) continue; const q = PC98_RGB[c], p = i * 4; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  };
  if (v.cg) {
    if (v.cg.img) { ctx.imageSmoothingEnabled = false; ctx.drawImage(v.cg.img, 0, 0); }
    else {   // without his picture: the eclipse itself, whole
      clearFrame(F); bind(F); MAT = M_STONE; EMI = 0; TAG = 0;
      for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) putI(x, y, ((x * 7 + y * 13) % 97) === 0 && ((x * 3 + y) % 11) < 2 ? P.u4 : P.void);
      eclDisc(320, 128, 52, 1, { cor: 60, k: 1, bead: -0.8, prom: true, t });
      composeInto(ctx, F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
    }
    F.I.fill(-1); bind(F);
    const R = SF_DLG; sfFrame(R.x, R.y, R.w, R.h, C9.beige);   // her dialogue window, as every scene's
    text(v.cg.line.slice(0, v.cg.n), R.x + 18, R.y + 17, 'head', C9.plum);
    for (let i = 0; i < 2; i++) rule9(R.x + 12, R.y + 34 + i * 21, R.w - 24, C9.tan, C9.beige);
    rectI(30, 258, 92, 18, C9.rose); frameI(30, 258, 92, 18, C9.void); rectI(31, 259, 90, 1, C9.skin);
    sfHeart(36, 264, C9.void, null); text('Jessie', 48, 262, 'head', C9.plum);
    if (v.cg.done && (Math.floor(v.cg.t * 2) & 1) === 0) spr(R.x + R.w - 28, R.y + R.h - 22, SF_PLAY, { x: C9.rose });
    flush(); return { canvas: BEAT_CANVAS };
  }
  F.I.fill(-1); bind(F);
  if (v.slip != null) {   // a paper slip slides in over the webcam, under her; the stamp lands on it
    const w = 122, h = 40, y = 206, x = Math.round(-w - 3 + (w + 16) * Math.min(1, v.slip.in)); rectI(x + 2, y + 2, w, h, C9.void); rectI(x, y, w, h, C9.beige); frameI(x, y, w, h, C9.void);
    text('TONIGHT', x + 8, y + 7, 'tiny', C9.brown); rule9(x + 6, y + 16, w - 12, C9.tan, C9.beige);
    text('keep her happy', x + 8, y + 22, 'silkb', C9.plum);
    if (v.slip.stamp) { const sx = x + w - 21, sy = y + 4; frameI(sx, sy, 17, 17, C9.rose); frameI(sx + 1, sy + 1, 15, 15, C9.rose);
      ['..........xx', '.........xxx', '........xxx.', 'xx.....xxx..', 'xxx...xxx...', '.xxx.xxx....', '..xxxxx.....', '...xxx......', '....x.......'].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') putI(sx + 3 + i, sy + 4 + j, C9.rose); })); }
    const bw = measure('locked in', 'tiny'); if (v.slip.stamp) text('locked in', x + w - bw - 8, y + 31, 'tiny', C9.rose);
  }
  if (v.ring) beatRing(Math.round(v.ring.x), Math.round(v.ring.y), 13, v.ring.k, C9.pink, C9.skin, C9.plum, C9.void);
  flush();
  return { canvas: BEAT_CANVAS };
}
