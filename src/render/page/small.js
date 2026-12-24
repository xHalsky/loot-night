// ===========================================================================
// The small pieces: the Goblin Fuel inspect window, How to hide, coach marks, tooltips (desk, Windows 98, hers),
// pause, away from the PC (the empty chair) and the microsleep. Each one draws over the 640 x 360 frame.
// Real life is the desk's glass and Tiny5; the PC is Windows 98; hers are her PC-98 windows; the RPG keeps its own
// tooltip card (section 5c). Everything is palette-exact UI; only the chair and the eyelids are shaded (dithered).
// ===========================================================================
const SM = { buf: null, canvas: null, w: 0, h: 0 };
// draw into a transparent buffer in the desk's palette (EB_PAL: the desk's 34 slots, the acid ramp, the can's print)
function smLayer(w, h, draw, pal = EB_RGB) {
  if (!SM.buf || SM.w !== w || SM.h !== h) { SM.buf = mkBuf(w, h, true); SM.canvas = document.createElement('canvas'); SM.canvas.width = w; SM.canvas.height = h; SM.w = w; SM.h = h; }
  setRes(w, h); CLIP = null; const F = SM.buf; F.I.fill(-1); bind(F);
  draw();
  const ctx = SM.canvas.getContext('2d'), img = ctx.createImageData(w, h), D = img.data;
  for (let k = 0; k < w * h; k++) { const q = F.I[k]; if (q < 0) continue; const c = pal[q]; D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return SM.canvas;
}
// dim a part of the frame to k (the energy break's dim, back into the desk's and her colours), a soft shadow
// round the rectangle that stays lit (sx, sy, sw, sh) if given
function smDim(ctx, area, k0 = 0.42, keep = null) {
  const [ax, ay, aw, ah] = area || [0, 0, 640, 360], img = ctx.getImageData(ax, ay, aw, ah), D = img.data;
  for (let j = 0; j < ah; j++) for (let i = 0; i < aw; i++) {
    const X = ax + i, Y = ay + j; let k = k0;
    if (keep) { const [x, y, w, h] = keep, ex = Math.max(x + 3 - X - 0.5, X + 0.5 - (x + w + 3), 0), ey = Math.max(y + 5 - Y - 0.5, Y + 0.5 - (y + h + 5), 0), d = Math.hypot(ex, ey); k = k0 * (d < 8 ? 0.55 + 0.45 * (d / 8) : 1); }
    const o = (j * aw + i) * 4, th = (BAYER8[((Y & 7) << 3) | (X & 7)] - 0.5) * 16;
    const c = dimNearest(Math.max(0, Math.min(255, Math.round(D[o] * k + th))), Math.max(0, Math.min(255, Math.round(D[o + 1] * k + th))), Math.max(0, Math.min(255, Math.round(D[o + 2] * k + th))));
    D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2];
  }
  ctx.putImageData(img, ax, ay);
}
// the desk's glass window (as the energy break's): s1 fill, a lit top edge, round-ish corners, a close box
function smGlass(x, y, w, h, o = {}) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const cx = i < 2 || i >= w - 2, cy = j < 2 || j >= h - 2;
    if (cx && cy && (i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
    if (cx && cy && (i === 0 || i === w - 1 || j === 0 || j === h - 1)) { putI(x + i, y + j, o.edge ?? P.s2); continue; }
    putI(x + i, y + j, j === 0 ? o.top ?? P.s3 : i === 0 || i === w - 1 || j === h - 1 ? o.edge ?? P.s2 : o.fill ?? P.s1);
  }
}
const smClose = (x, y) => { rectI(x, y, 10, 10, P.s2); frameI(x, y, 10, 10, P.s3); glyph('cross', x + 3, y + 3, P.u5); };
// a gold button (the next action) and a plain one; a key cap after the label when given
function smBtn(x, y, w, label, o = {}) {
  const gold = o.gold, h = 13, face = gold ? (o.hot ? P.pale : P.gold) : P.s2;   // hot (P4): one step lighter under the pointer
  rectI(x + 1, y + 1, w - 2, h, gold ? P.copper : P.void);
  rectI(x + 1, y, w - 2, h, face); rectI(x, y + 1, w, h - 2, face);
  if (!gold) { rectI(x + 1, y, w - 2, 1, P.s3); }
  const cw = o.key ? measure(o.key, 'tiny') + 6 : 0, lw = measure(label, 'tiny'), tx0 = Math.round(x + w / 2 - (lw + (cw ? cw + 4 : 0)) / 2);
  text(label, tx0, y + 4, 'tiny', gold ? P.void : P.moon);
  if (cw) { const kx = tx0 + lw + 4; rectI(kx, y + 2, cw, 9, gold ? P.copper : P.s1); rectI(kx, y + 2, cw, 8, gold ? P.pale : P.s3); text(o.key, kx + cw / 2, y + 3, 'tiny', P.void, { align: 'c' }); }
}
// + and - bullets (moss / crimson), the words in bone; returns the next y
function smBullets(x, y, w, lines) {
  for (const [sign, s, col] of lines) {
    const ws = wrapTiny(s, w - 8);
    if (sign) { const c = sign === '+' ? P.g5 : P.crimson; rectI(x, y + 2, 3, 1, c); if (sign === '+') rectI(x + 1, y + 1, 1, 3, c); }
    ws.forEach((l, k) => text(l, x + 7, y + k * 8, 'tiny', col ?? P.u6));
    y += ws.length * 8 + 2;
  }
  return y;
}
function wrapTiny(s, w) { const out = []; let cur = ''; for (const word of s.split(' ')) { const n = cur ? cur + ' ' + word : word; if (measure(n, 'tiny') > w && cur) { out.push(cur); cur = word; } else cur = n; } if (cur) out.push(cur); return out; }
function smSprite(name, x, y, o = {}) { const S = EB_SPR[name]; for (let j = 0; j < S.h; j++) for (let i = 0; i < S.w; i++) { const k = S.a[j * S.w + i]; if (k === 255) continue; putI(x + i, y + j, o.dim ? (k ? P.s2 : k) : k); } return S; }
const smMarch = (x, y, w, h, t, idx = P.gold) => {   // a marching dashed ring (2 on, 2 off)
  const per = 2 * (w + h), off = Math.floor(t * 8);
  for (let k = 0; k < per; k++) {
    if (((k + off) >> 1) & 1) continue;
    const p = k < w ? [x + k, y] : k < w + h ? [x + w - 1, y + k - w] : k < 2 * w + h ? [x + w - 1 - (k - w - h), y + h - 1] : [x, y + h - 1 - (k - 2 * w - h)];
    putI(p[0], p[1], idx);
  }
};

// ---------------------------------------------------------------- the Goblin Fuel inspect window
// It opens once, the first time you have cans (the night the drink comes in, or your first pack from the Shop):
// the can big, what it does, how many you have. Drink · G starts the energy break; Later (or the close box) shuts it.
// After that the Drink button's tooltip says the same in three lines, and G or Drink goes straight to the break.
const INSPECT = [96, 40, 300, 214];   // right-screen px
const INSPECT_PAGE = { cans: 3, max: 8, bullets: [['+', 'Party 30% faster for 60 s.'], ['+', 'Tiredness -35.'], ['-', 'Then a sugar crash: 15% slower for 20 s, Tiredness +10.']],
  pour: 'Pour it well: 85% down for the full boost, 60% for half.', shop: true };
function inspectWindow(t, o = INSPECT_PAGE) {
  const [, , w, h] = INSPECT;
  return smLayer(w, h, () => {
    smGlass(0, 0, w, h);
    text('In your drawer', 8, 6, 'tiny', P.moon); if (o.tag ?? 'New tonight') text(o.tag ?? 'New tonight', 8 + measure('In your drawer', 'tiny') + 8, 6, 'tiny', P.gold);
    smClose(w - 15, 4);
    // the can on an acid glow, standing on its shadow
    const cx = 52, cy = 116;
    for (let j = -84; j <= 84; j++) for (let i = -46; i <= 46; i++) {
      const d = Math.hypot(i / 46, j / 84); if (d > 1) continue;
      const v = (1 - d) * 0.9 + 0.08 * Math.sin(t * 2), b = BAYER8[(((cy + j) & 7) << 3) | ((cx + i) & 7)];
      if (v > b * 0.9 + 0.5) putI(cx + i, cy + j, EBX.a2); else if (v > b * 0.9 + 0.12) putI(cx + i, cy + j, EBX.a1);
    }
    for (let i = -30; i <= 30; i++) for (let j = -4; j <= 4; j++) if ((i / 30) ** 2 + (j / 4) ** 2 <= 1 && ((i + j) & 1) === 0) putI(cx + i, 196 + j, P.void);
    const bob = Math.round(Math.sin(t * 1.6) * 1);
    smSprite('can76', cx - 36, 22 + bob);
    // the right column
    let x = 104, y = 22;
    text('Goblin Fuel', x, y, 'head', P.moon); y += 15;
    text('100% greed. Tastes like a loot drop.', x, y, 'tiny', P.u5); y += 13;
    y = smBullets(x, y, w - x - 10, o.bullets);
    y += 2;
    for (const l of wrapTiny(o.pour, w - x - 10)) { text(l, x, y, 'tiny', P.s5); y += 8; }
    y += 6;
    // how many: the cans in the drawer, 3 of 8
    for (let k = 0; k < o.max; k++) smSprite('can15', x + k * 18, y, { dim: k >= o.cans });
    y += 40;
    text(o.cans + ' of ' + o.max + ' in the drawer.', x, y, 'tiny', P.u6);
    if (o.shop) {
      const sh = typeof o.shop === 'object' ? o.shop : { price: 29, cans: 'four' };
      text('More in the Shop: $' + sh.price + ' for ' + sh.cans + '.', x, y + 9, 'tiny', P.s5);   // dollars (#105)
    } else if (o.more) text(o.more, x, y + 9, 'tiny', P.s5);
    // what to do
    smBtn(x, h - 22, 104, 'Drink', { gold: true, key: 'G' });
    smBtn(x + 110, h - 22, 70, 'Later');
  });
}

// ---------------------------------------------------------------- How to hide
// The night waits. Only tonight's tiles show (handoff step 5); what came in tonight carries a gold "new tonight".
const HOWTO_TILES = {
  listen: ['Listen', 'Her TV, the kettle, the shower: you hear where she is. The line under your door names the last sound. Footsteps mean she is coming to you.'],
  tab: ['Tab to Excel', 'Footsteps? Press Tab now. Switching takes a second or two, so never wait for the handle. If she sees the game, you are caught.'],
  answer: ['What she wants', 'Quick light steps: she checks your screen, so have Excel up. Plates clinking: a snack; take the plate. Humming: a chat. Excel up, headset off, answer her.'],
  headset: ['Headset (H)', 'Click your head or press H. After 30 s you are in the Zone: faster Flow, more loot. But you cannot hear her coming.'],
  lean: ['Lean in', 'Hold the door open: you lean in and see what she is doing. Move the mouse to look. While you look you cannot play, and she can see you.'],
};
function howtoArt(id, x, y, t, o = {}) {   // 64 x 40 pictures in the desk's colours
  rectI(x, y, 64, 40, P.void);
  if (id === 'deep') {   // tonight's stars (#101): stairs down into the crypt, tonight's floor over the door
    for (let k = 0; k < 4; k++) { const sx = x + 6 + k * 8, sy = y + 14 + k * 6; rectI(sx, sy, 40 - k * 8 + 4, 2, P.s4); rectI(sx, sy + 2, 40 - k * 8 + 4, 4, P.s2); }
    rectI(x + 44, y + 12, 14, 26, P.s1); frameI(x + 43, y + 11, 16, 27, P.s3); rectI(x + 46, y + 30, 10, 8, P.void);
    rectI(x + 45, y + 3, 12, 8, P.copper); rectI(x + 46, y + 4, 10, 6, P.gold); text(String(o.floor ?? 3), x + 51, y + 5, 'tiny', P.void, { align: 'c' });
    const fl = Math.floor(t * 5) % 2; putI(x + 50, y + 26 - fl, P.gold); putI(x + 51, y + 25, P.copper);
  } else if (id === 'unseen') {   // an eye, shut out: you were never seen
    for (let i = -14; i <= 14; i++) { const h = Math.round(7 * Math.sqrt(1 - (i / 15) ** 2)); putI(x + 32 + i, y + 20 - h, P.moon); putI(x + 32 + i, y + 20 + h, P.moon); }
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 16) putI(x + 32 + i, y + 20 + j, i * i + j * j <= 4 ? P.void : P.arcane);
    putI(x + 30, y + 18, P.moon);
    for (let k = 0; k < 28; k++) { putI(x + 18 + k, y + 6 + k, P.crimson); putI(x + 19 + k, y + 6 + k, P.crimson); }
  } else if (id === 'sweet') {   // a heart, beating, drawn at the grid's own pixel (no scaled sprite)
    const R = Math.floor(t * 2.4) % 3 === 0 ? 15 : 14;
    for (let j = -R; j <= R; j++) for (let i = -R - 2; i <= R + 2; i++) {
      const u = i / R * 1.15, v = -(j / R * 1.2 - 0.25), f = (u * u + v * v - 1) ** 3 - u * u * v * v * v;
      if (f > 0) continue;
      const out = (du, dv) => { const U = u + du, V = v + dv; return (U * U + V * V - 1) ** 3 - U * U * V * V * V > 0; };
      const rim = out(0.09, -0.09), lit = out(-0.13, 0.13), shine = (i === -Math.round(R * 0.45) || i === -Math.round(R * 0.45) + 1) && j === -Math.round(R * 0.4) + (i + Math.round(R * 0.45));
      putI(x + 32 + i, y + 21 + j, shine ? P.pale : rim ? P.wine : lit ? P.d6 : P.crimson);
    }
  }
  // the first Monday's other cards (#124): the party's, the job's, and the door's crack on How to hide
  if (id === 'runs') {   // a floor's map (three rooms, you are here) over the party walking right
    const N3 = [[10, 9], [32, 5], [54, 11]];
    for (let k = 0; k < 2; k++) { const [ax, ay] = N3[k], [bx, by] = N3[k + 1]; for (let s = 0; s <= 10; s++) if (s & 1) putI(x + Math.round(ax + (bx - ax) * s / 10), y + Math.round(ay + (by - ay) * s / 10), P.s4); }
    N3.forEach(([nx, ny], k) => { frameI(x + nx - 3, y + ny - 3, 7, 7, k === 0 ? P.gold : P.s4); rectI(x + nx - 2, y + ny - 2, 5, 5, k === 0 ? P.copper : P.s2); });
    rectI(x + 4, y + 35, 56, 1, P.s3);
    const step = Math.floor(t * 4) % 2;
    [[P.s5, 0], [P.copper, 9], [P.arcane, 18], [P.gold, 27]].forEach(([c, dx], k) => { const hx = x + 40 - dx, by = y + 34 - ((step + k) & 1); rectI(hx, by - 7, 3, 3, P.pale); rectI(hx, by - 4, 3, 4, c); putI(hx + 3, by - 4, c); });
    rectI(x + 46, y + 26, 1, 8, P.moon); putI(x + 47, y + 26, P.moon);   // the knight's sword, up front
  } else if (id === 'skills') {   // two wells: one lit with its key, one grey and locked
    const well = (wx, lit, key) => {
      rectI(x + wx - 1, y + 3, 17, 20, P.void); rectI(x + wx, y + 4, 15, 18, lit ? P.s3 : P.s1);
      if (lit) { frameI(x + wx - 1, y + 3, 17, 20, P.gold); for (let k = 0; k < 9; k++) { putI(x + wx + 3 + k, y + 16 - k, P.moon); putI(x + wx + 4 + k, y + 16 - k, P.s5); } rectI(x + wx + 3, y + 14, 5, 1, P.gold); }
      else { rectI(x + wx + 5, y + 10, 5, 6, P.s3); frameI(x + wx + 5, y + 7, 5, 4, P.s3); rectI(x + wx + 7, y + 12, 1, 2, P.void); }
      rectI(x + wx + 3, y + 26, 9, 10, lit ? P.s4 : P.s1); rectI(x + wx + 3, y + 26, 9, 1, lit ? P.s5 : P.s2); text(key, x + wx + 8, y + 28, 'tiny', lit ? P.void : P.s3, { align: 'c' });
    };
    well(12, true, '1'); well(37, false, '2');
    if (Math.floor(t * 2) % 2) { putI(x + 27, y + 2, P.pale); putI(x + 28, y + 3, P.gold); }
  } else if (id === 'loot') {   // a bag square with a sword, its rarity frame and the green upgrade arrow
    rectI(x + 21, y + 9, 23, 23, P.void); frameI(x + 21, y + 9, 23, 23, P.arcane); rectI(x + 22, y + 10, 21, 21, P.s1);
    for (let k = 0; k < 12; k++) { putI(x + 26 + k, y + 27 - k, P.moon); putI(x + 27 + k, y + 27 - k, P.s5); }
    rectI(x + 25, y + 24, 6, 1, P.gold); rectI(x + 26, y + 25, 2, 3, P.copper);
    const b = Math.floor(t * 3) % 2;
    rectI(x + 44, y + 9 - b, 1, 7, P.g5); rectI(x + 45, y + 9 - b, 1, 7, P.g5); for (let k = 1; k <= 3; k++) { rectI(x + 44 - k, y + 9 - b + k, 1, 1, P.g5); rectI(x + 45 + k, y + 9 - b + k, 1, 1, P.g5); }
  } else if (id === 'bank') {   // the town portal swallowing the run's coins
    for (let r = 0; r < 4; r++) for (let a = 0; a < 40; a++) { const an = a / 40 * 6.283 + t * (1 + r * 0.4); putI(x + 42 + Math.round(Math.cos(an) * (13 - r * 3)), y + 20 + Math.round(Math.sin(an) * (16 - r * 3.6)), r & 1 ? P.d4 : P.arcane); }
    rectI(x + 40, y + 16, 4, 8, P.pale);
    const fly = (t * 14) % 22;
    for (let k = 0; k < 3; k++) { const cx = x + 6 + k * 6 + Math.round(k === 2 ? fly : 0); rectI(cx, y + 18 - k * 2, 5, 4, P.gold); rectI(cx, y + 18 - k * 2, 5, 1, P.pale); rectI(cx, y + 21 - k * 2, 5, 1, P.copper); }
  } else if (id === 'peek') {   // your door open a crack: the hallway lit, her small at its far end
    rectI(x + 10, y + 3, 26, 34, P.s2); frameI(x + 10, y + 3, 26, 34, P.s3); rectI(x + 31, y + 19, 2, 3, P.s4);
    rectI(x + 36, y + 3, 4, 34, P.u5); rectI(x + 37, y + 3, 2, 34, P.u6);
    const bob = Math.floor(t * 2) % 2; rectI(x + 37, y + 16 - bob, 2, 2, P.void); rectI(x + 37, y + 18 - bob, 2, 5, P.d6);
    rectI(x + 40, y + 3, 5, 34, P.s3); rectI(x + 45, y + 3, 2, 34, P.s1);
  } else if (id === 'cover') {   // the game behind, Excel over it
    rectI(x + 4, y + 4, 34, 24, P.s1); frameI(x + 4, y + 4, 34, 24, P.s3); rectI(x + 8, y + 18, 3, 6, P.s5); rectI(x + 14, y + 18, 3, 6, P.copper); rectI(x + 28, y + 16, 4, 8, P.crimson);
    rectI(x + 22, y + 12, 38, 26, P.u6); rectI(x + 22, y + 12, 38, 4, P.wnavy); rectI(x + 40, y + 12, 20, 4, P.wsky);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) frameI(x + 23 + i * 6, y + 17 + j * 5, 7, 6, P.u4);
    rectI(x + 24, y + 18, 5, 4, P.g5);
  } else if (id === 'work') {   // the big sum button, and the dollars it pays rising off it
    rectI(x + 8, y + 12, 26, 22, P.u6); rectI(x + 8, y + 12, 26, 1, P.moon); rectI(x + 8, y + 12, 1, 22, P.moon); rectI(x + 8, y + 33, 26, 1, P.u1); rectI(x + 33, y + 12, 1, 22, P.u1);
    rectI(x + 15, y + 16, 12, 2, P.u1); rectI(x + 15, y + 30, 12, 2, P.u1); for (let k = 0; k < 6; k++) { putI(x + 16 + k, y + 18 + k, P.u1); putI(x + 16 + k, y + 29 - k, P.u1); putI(x + 17 + k, y + 18 + k, P.u1); putI(x + 17 + k, y + 29 - k, P.u1); }
    const k = (t * 0.8) % 1, ry = y + 22 - Math.round(k * 16);
    text('+$4', x + 50, ry, 'tiny', P.g5, { align: 'c' });
  } else if (id === 'spend') {   // your phone: the Shop, flowers for her with their price
    rectI(x + 20, y + 1, 24, 38, P.void); rectI(x + 22, y + 3, 20, 34, P.s1); rectI(x + 28, y + 4, 8, 2, P.void);
    rectI(x + 25, y + 21, 1, 7, P.g4); rectI(x + 29, y + 20, 1, 8, P.g4); rectI(x + 33, y + 21, 1, 7, P.g4);
    for (const [fx, fy] of [[25, 18], [29, 16], [33, 18]]) { rectI(x + fx - 1, y + fy, 3, 3, P.d6); putI(x + fx, y + fy + 1, P.gold); }
    rectI(x + 24, y + 30, 16, 6, P.gold); rectI(x + 24, y + 30, 16, 1, P.pale); text('$49', x + 32, y + 30, 'tiny', P.void, { align: 'c' });
  }
  if (id === 'listen') {   // your door, the light under it, her sound coming through
    rectI(x + 14, y + 4, 24, 32, P.s2); frameI(x + 14, y + 4, 24, 32, P.s3); rectI(x + 33, y + 19, 2, 3, P.s4);
    rectI(x + 14, y + 36, 24, 2, P.gold); rectI(x + 14, y + 38, 24, 1, P.copper);
    const ph = Math.floor(t * 3) % 3;
    for (let r = 0; r < 3; r++) for (let a = -5; a <= 5; a++) { const R = 6 + r * 5; putI(x + 42 + Math.round(Math.cos(a / 7) * R), y + 20 + Math.round(Math.sin(a / 7) * R), r === ph ? P.d6 : P.d4); }
  } else if (id === 'tab') {   // the Tab key, then Excel up
    rectI(x + 4, y + 16, 20, 13, P.s1); rectI(x + 4, y + 14, 20, 13, P.s4); rectI(x + 5, y + 14, 18, 1, P.s5); text('Tab', x + 14, y + 18, 'tiny', P.void, { align: 'c' });
    rectI(x + 27, y + 21, 5, 1, P.moon); putI(x + 31, y + 20, P.moon); putI(x + 31, y + 22, P.moon);
    rectI(x + 35, y + 8, 26, 26, P.u6); rectI(x + 35, y + 8, 26, 4, P.wnavy); rectI(x + 48, y + 8, 13, 4, P.wsky);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) frameI(x + 36 + i * 6, y + 13 + j * 4, 7, 5, P.u4);
    rectI(x + 37, y + 14, 5, 3, P.g5);
  } else if (id === 'answer') {   // her note at your door, a question
    rectI(x + 8, y + 6, 48, 26, P.u6); frameI(x + 8, y + 6, 48, 26, P.d3); rectI(x + 9, y + 7, 46, 1, P.moon);
    rectI(x + 16, y + 32, 6, 2, P.u6); putI(x + 16, y + 34, P.u6); putI(x + 15, y + 35, P.u6);
    text('?!', x + 32, y + 17, 'silkb', P.crimson, { align: 'c' });   // 1x (the one-resolution rule), crimson: pink is too faint on the paper at 1x
  } else if (id === 'lean') {   // your door held open: a slit of her flat, lit warm, her small in it; the lean's stops
    rectI(x + 8, y + 3, 24, 34, P.s2); frameI(x + 8, y + 3, 24, 34, P.s3); rectI(x + 27, y + 19, 2, 3, P.s4);
    rectI(x + 32, y + 3, 6, 34, P.u5); rectI(x + 33, y + 3, 4, 34, P.u6); rectI(x + 32, y + 30, 6, 7, P.u4);
    const bob = Math.floor(t * 2) % 2;
    rectI(x + 34, y + 13 - bob, 2, 2, P.void); rectI(x + 34, y + 15 - bob, 2, 1, P.d6); rectI(x + 33, y + 16 - bob, 4, 6, P.d6); rectI(x + 34, y + 22 - bob, 1, 7, P.arcane); rectI(x + 35, y + 22 - bob, 1, 7, P.arcane);
    rectI(x + 38, y + 3, 5, 34, P.s3); rectI(x + 43, y + 3, 2, 34, P.s1);
    text('1', x + 48, y + 6, 'tiny', P.d6); text('2', x + 48, y + 16, 'tiny', P.d6); text('3', x + 48, y + 26, 'tiny', P.d6);
    for (let k = 0; k < 3; k++) { putI(x + 27 - k, y + 39 - 1 + k, P.gold); putI(x + 43 + k, y + 39 - 1 + k, P.gold); }
    rectI(x + 25, y + 39, 21, 1, P.gold);
  } else if (id === 'headset') {   // the headset, its cups lit cyan
    for (let a = 0; a <= 32; a++) { const an = Math.PI + (a / 32) * Math.PI; putI(x + 32 + Math.round(Math.cos(an) * 16), y + 26 + Math.round(Math.sin(an) * 16), P.s4); putI(x + 32 + Math.round(Math.cos(an) * 15), y + 26 + Math.round(Math.sin(an) * 15), P.s3); }
    for (const sx of [12, 44]) { rectI(x + sx, y + 22, 8, 14, P.s3); rectI(x + sx + 1, y + 23, 6, 12, P.s2); rectI(x + (sx < 30 ? sx + 7 : sx - 1), y + 24, 2, 10, P.s6); }
    for (let k = 0; k < 8; k++) putI(x + 18 + k, y + 36 + (k >> 2), P.s4);
  }
}

// ---------------------------------------------------------------- coach marks
// The core loop's first moments (#42), the V11 coach marks: only their target rectangles are still used (coachTarget,
// the tutorial's arrow points at them); their callouts are the tutorial's (drawTut). Was: a marching ring and a callout,
// while the game crawls until you do it. One look everywhere: they are the game talking, not one of its worlds.
const COACHES = {
  steps: { title: 'Footsteps!', text: 'She is coming. Press Tab now: Excel has to be up before she opens the door.', side: 'over' },
  door: { title: 'She is at your door', text: 'What she wants is in her note, under your door. Answer her there.', side: 'right' },
  phone: { title: 'Your phone', text: 'Someone wants you. Click the phone to answer.', side: 'right' },
  loot: { title: 'Loot!', text: 'A green arrow means an upgrade. Right-click it to equip it, or drag it onto a hero.', side: 'left' },
  windup: { title: 'Big attack incoming', text: 'The boss winds up. Hit a skill now: Bash, Ward or Taunt.', side: 'above' },
  headset: { title: 'Your headset', text: 'Click your head (or press H) to put it on. In the Zone you loot more, but you cannot hear her.', side: 'right' },
  lean: { title: 'Lean in', text: 'She is doing yoga. Hold the door open and you lean in to watch. How far along she is tells you how long you have.', side: 'right' },
  leanview: { title: 'You are leaning in', text: 'Push the mouse left or right to look for her. Let go of the door to get back to the game.', side: 'right' },
  tell: { title: 'She is turning', text: 'Her head turns toward your door. Let go now, or she sees you.', side: 'right', x: () => 148 + LEAN_LAST.xr + 10 },
  // Let's go on the phone (#173): the night waits for it; the live call passes where the pill is (rect)
  letsgo: { title: "Let's go", text: 'Press Let\'s go on your phone to start the night.', side: 'right', foot: 'Nothing else answers until you do.', noClose: true },
};
function coachTarget(id) {   // the frame rectangle each one points at
  if (COACHES[id] && COACHES[id].rect) return COACHES[id].rect;   // passed in live (Let's go's pill, #173)
  if (id === 'letsgo') return [20, 200, 96, 14];   // the page: the phone over her panel
  if (id === 'steps') return [157, 8, 474, 232];
  if (id === 'door') return [2, 269, 144, 59];
  if (id === 'headset') return [52, 198, 50, 46];
  if (id === 'loot') return [495, 132, 133, 66];
  if (id === 'windup') return [157, 213, 334, 28];
  if (id === 'lean') return [80, 20, 44, 168];   // the door in the webcam view
  if (id === 'leanview') return [148 + LEAN_LAST.xl - 2, 30, LEAN_LAST.xr - LEAN_LAST.xl + 4, 290];   // the slit
  if (id === 'tell') return [148 + 201, 5, 92, 12];   // the eye and the red bar over the slit
  // the phone on the desk: its corners through the desk's camera
  const c = [phoneLocal(-1, 0), phoneLocal(1, 0), phoneLocal(1, 1), phoneLocal(-1, 1)].map(([x, y]) => [x + 148, y]);
  const x0 = Math.min(...c.map((p) => p[0])), x1 = Math.max(...c.map((p) => p[0])), y0 = Math.min(...c.map((p) => p[1]));
  return [Math.floor(x0) - 2, Math.floor(y0) - 2, Math.ceil(x1 - x0) + 4, 360 - Math.floor(y0) + 2];
}
function smPtr(x, y, ink = P.void, fill = P.moon) { PTR_ARROW.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'v') putI(x + i, y + j, ink); else if (c === 'M') putI(x + i, y + j, fill); })); }
function shadowFlatSm(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ((i + j) & 1) putI(i, j, P.void); }

// ---------------------------------------------------------------- tooltips: 2 to 6 lines next to the pointer

// ---------------------------------------------------------------- pause: blacked out so it can't be used to peek
function drawPause(ctx, t, ptr = 'game') {
  ctx.fillStyle = '#0a0814'; ctx.fillRect(0, 0, 640, 360);
  const w = 232, h = 114;
  const L = smLayer(w, h, () => {
    smGlass(0, 0, w, h);
    text('Paused', 12, 10, 'head', P.moon);
    wrapTiny('The screen is blacked out so pausing can\'t be used to peek.', w - 24).forEach((l, n) => text(l, 12, 28 + n * 8, 'tiny', P.s5));
    smBtn(12, h - 48, 100, 'Resume', { gold: true, key: 'Esc' });
    smBtn(120, h - 48, 100, 'How to play');   // all four cards (#124)
    smBtn(12, h - 26, 100, 'Export log');   // the playtest log, as a file to send back (#275)
    smBtn(120, h - 26, 100, 'Pointer: ' + ptr);   // P1: the game's pointer or the system's (Paweł's test)
  });
  ctx.drawImage(L, 320 - w / 2, 180 - h / 2);
}

// ---------------------------------------------------------------- away from the PC: the empty chair
// Charging the phone (15 s): you're up and gone. The right screen dims (it's what she would see), your chair,
// pushed back and turned a little, stands in front of the desk lit by the monitor, and a small card says why.
function awayChair() {
    // the gaming chair from behind (the same shape as in the webcam, her.js CHAIR): black, its back to you and away
    // from the monitor, so in its own shadow; the screen just catches its edges in grey, the piping inset along them,
    // the armrests' ends beside it.
    const S = 1.8, cx = 236, top = 236, reg = (x, y) => chairRegion((x - cx) / S, (y - top) / S, true);   // the webcam's shape, the same chair
    for (let y = top; y < 360; y++) for (let x = cx - 100; x <= cx + 100; x++) {
      const m = reg(x, y); if (!m || m === 2) continue;                 // the seat is hidden behind its own back
      const up = reg(x, y - 1) !== m, up2 = reg(x, y - 2) !== m, lf = reg(x - 1, y) !== m, rt = reg(x + 1, y) !== m;
      const r = (y - top) / S, b = BAYER8[((y & 7) << 3) | (x & 7)], dx = Math.abs(x - cx) / S;
      let c;
      if (m >= 3) c = up ? P.s3 : lf || rt ? P.s2 : P.void;                                // the armrests' ends
      else if (up) c = P.s3; else if (up2) c = P.s2;                                      // the top edge catches a little of the screen
      else if (lf || rt) c = P.s2;                                                         // the sides, a thin grey rim
      else {
        const hw = chairSideCam(r), t = r - chairTop((x - cx) / S, 23);
        const pip = (Math.abs(dx - (hw - 1.6)) < 0.3 && t > 1.6) || (Math.abs(t - 1.8) < 0.3 && dx < hw - 1.6);
        if (pip) c = P.s1;                                                                 // the piping, inset along the arch and the sides
        else c = (0.06 - 0.04 * dx / hw) > b * 0.4 ? P.s1 : P.void;                        // black, in its own shadow
      }
      putI(x, y, c);
    }
}

// ---------------------------------------------------------------- the microsleep: your eyelids
// From Tired 50: they drift shut over 1.6 s (the build's MICROSLEEP_CLOSE_SEC) from top and bottom, an almond
// closing, warm where the light comes through them; shut, "zzz..." and "click or press any key". Any click or key
// snaps them open. On the page it loops: closing, shut, open.
function drawMicro(ctx, t, hold = null) {
  const T = t % 5, lid = hold ?? (T < 1.6 ? T / 1.6 : T < 4.2 ? 1 : 0);
  if (lid <= 0) return;
  const img = ctx.getImageData(0, 0, 640, 360), D = img.data, H = 200 * (1 - lid) + 0.01;
  for (let j = 0; j < 360; j++) for (let i = 0; i < 640; i++) {
    const u = (i - 320) / 360, a = H * Math.max(0, 1 - u * u) ** 0.8, d = Math.abs(j - 180) - a;   // > 0: under the lid
    const o = (j * 640 + i) * 4, b = BAYER8[((j & 7) << 3) | (i & 7)];
    if (d > 0) {
      // the light through the lids is warm near their edge while they close; shut, it's dark with one faint seam
      const k = Math.min(1, d / (26 * (1 - lid) + 1)) + (b - 0.5) * 0.35, c = lid >= 1 ? (Math.abs(j - 180) < 1 ? EB_RGB[EBX.plumD] : EB_RGB[0]) : k < 0.25 ? EB_RGB[26] : k < 0.55 ? EB_RGB[EBX.plum] : k < 0.8 ? EB_RGB[EBX.plumD] : EB_RGB[0];
      const lash = lid < 1 && (d < 2 || (d < 5 && (i % 6 === 0)));
      const cc = lash ? EB_RGB[0] : c; D[o] = cc[0]; D[o + 1] = cc[1]; D[o + 2] = cc[2];
    } else {   // still open: the view greys and darkens toward the lids
      const k = Math.min(1, -d / 40), f = 0.35 + 0.65 * k * (1 - lid * 0.6);
      if (f < 1) { const cl = (v) => Math.max(0, Math.min(255, Math.round(v * f + (b - 0.5) * 14))), c = dimNearest(cl(D[o]), cl(D[o + 1]), cl(D[o + 2])); D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (lid >= 1) {
    const L = smLayer(640, 360, () => {
      const z = Math.floor(t * 2) % 4;
      text('zzz'.slice(0, Math.max(1, z)) + '...', 320, 166, 'tinyL', P.d6, { align: 'c' });
      text('click or press any key', 320, 184, 'tiny', P.s5, { align: 'c' });
    });
    ctx.drawImage(L, 0, 0);
  }
}

// ---------------------------------------------------------------- one entry for the page

// ---------------------------------------------------------------- live (V11, #76): the game's small pieces
// Full-frame pieces (pause, How to hide, the microsleep) draw over a 640 x 360 picture of the frame the game composes
// (her panel and the right screen); right-screen pieces (away, the inspect window) over a 492 x 360 one. Each returns
// its canvas and the hit regions of its buttons (frame or right-screen px).
const SML = { full: null, rs: null, bg: null, chair: null };
const smCanvas = (k, w, h) => { if (!SML[k]) { SML[k] = document.createElement('canvas'); SML[k].width = w; SML[k].height = h; } return SML[k]; };
// pause: the whole frame black (so it can't be used to peek), the card, Resume (Esc) and How to hide
function drawPauseLive(t, ptr) {
  const c = smCanvas('full', 640, 360), ctx = c.getContext('2d', { willReadFrequently: true });
  drawPause(ctx, t, ptr); usePal(PAL_BASE);
  const w = 232, h = 114, x = 320 - w / 2, y = 180 - h / 2;
  return { canvas: c, hits: [{ x: x + 12, y: y + h - 48, w: 100, h: 14, act: 'resume', arg: '', tip: '' }, { x: x + 120, y: y + h - 48, w: 100, h: 14, act: 'howtoOpen', arg: '', tip: '' }, { x: x + 12, y: y + h - 26, w: 100, h: 14, act: 'exportLog', arg: '', tip: '' }, { x: x + 120, y: y + h - 26, w: 100, h: 14, act: 'ptrToggle', arg: '', tip: '' }] };
}
// the microsleep: lid 0..1 (1 shut) over the frame
// shut, the picture only changes with the zzz (twice a second): it is drawn again only then
let MICRO_KEY = '';
function drawMicroLive(frame, lid, t) {
  const c = smCanvas('micro', 640, 360), ctx = c.getContext('2d', { willReadFrequently: true });
  const key = lid >= 1 ? 'shut' + (Math.floor(t * 2) % 4) : '';
  if (key && key === MICRO_KEY) return { canvas: c, hits: [] };
  MICRO_KEY = key;
  if (frame) ctx.drawImage(frame, 0, 0);
  drawMicro(ctx, t, Math.max(0.001, lid)); usePal(PAL_BASE);
  return { canvas: c, hits: [] };
}
// away from the PC: the right screen dimmed (bg four times a second), the empty chair, the card.
// st: { what, left, total, ask } (ask: her question with Stay and Back to the PC)
const AWAY_CARD = { x: 160, y: 96, w: 176 }, AWAY_CARD_PIC = { x: 8, y: 96, w: 176 };   // 0.221.0: over the towel picture the card sits left, so she is fully visible
function drawAwayLive(bg, st, t) {
  const c = smCanvas('rs', RS_W, RS_H), ctx = c.getContext('2d');
  if (st.pic && st.pic.naturalWidth === RS_W && st.pic.naturalHeight === RS_H) {   // 0.221.0: the towel picture, 1:1 in its own colours, in place of the dimmed screen and the chair (the card stays on top)
    ctx.drawImage(st.pic, 0, 0); return awayCard(ctx, c, st, AWAY_CARD_PIC);
  }
  if (bg) { const b = smCanvas('rsbg', RS_W, RS_H), bx = b.getContext('2d', { willReadFrequently: true }); bx.drawImage(bg, 0, 0); smDim(bx, [0, 0, RS_W, RS_H], 0.42); }
  if (!SML.chair) { const L = smLayer(RS_W, RS_H, () => awayChair()); SML.chair = document.createElement('canvas'); SML.chair.width = RS_W; SML.chair.height = RS_H; SML.chair.getContext('2d').drawImage(L, 0, 0); }
  if (SML.rsbg) ctx.drawImage(SML.rsbg, 0, 0); else { ctx.fillStyle = EB_PAL[P.void]; ctx.fillRect(0, 0, RS_W, RS_H); }
  ctx.drawImage(SML.chair, 0, 0);
  return awayCard(ctx, c, st);
}
function awayCard(ctx, c, st, pos = AWAY_CARD) {
  const { x, y, w } = pos, h = st.ask ? 66 : 62, hits = [{ x: x + w - 14, y: y + 4, w: 10, h: 10, act: 'preCancel', arg: '', tip: '' }];
  const L = smLayer(w, h + 12, () => {
    smGlass(0, 0, w, h);
    text('Away from the PC', 8, 6, 'tiny', P.moon); smClose(w - 14, 4);
    if (st.ask) {
      text(st.ask, 8, 18, 'tiny', P.u6);
      smBtn(8, 32, 74, st.yes, { gold: true }); smBtn(86, 32, w - 94, st.no);
      text('The party is on autopilot.', 8, 52, 'tiny', P.s5);
    } else {
      text(st.what + ' · ' + Math.max(1, Math.ceil(st.left)) + ' s', 8, 17, 'tiny', P.u6);
      text('The party is on autopilot.', 8, 26, 'tiny', P.s5);
      const bw = w - 16, n = Math.round(bw * Math.max(0, Math.min(1, 1 - st.left / st.total)));
      rectI(8, 38, bw, 5, P.void); rectI(9, 39, n, 3, P.g5); rectI(9, 39, n, 1, P.g6);
      rectI(8, 48, bw, 1, P.s2); text('Close box: back early', 8, 52, 'tiny', P.s5);
    }
  });
  ctx.drawImage(L, x, y); usePal(PAL_BASE);
  if (st.ask) hits.push({ x: x + 8, y: y + 32, w: 74, h: 14, act: 'episode', arg: '1', tip: '' }, { x: x + 86, y: y + 32, w: w - 94, h: 14, act: 'episode', arg: '0', tip: '' });
  return { canvas: c, hits };
}
// the Goblin Fuel inspect window over the dimmed right screen (bg four times a second); o: INSPECT_PAGE's shape
function drawInspectLive(bg, o, t) {
  const c = smCanvas('rs', RS_W, RS_H), ctx = c.getContext('2d'), [ix, iy, iw, ih] = INSPECT;
  if (bg) { const b = smCanvas('rsbg', RS_W, RS_H), bx = b.getContext('2d', { willReadFrequently: true }); bx.drawImage(bg, 0, 0); smDim(bx, [0, 0, RS_W, RS_H], 0.42, [ix, iy, iw, ih]); }
  if (SML.rsbg) ctx.drawImage(SML.rsbg, 0, 0); else { ctx.fillStyle = EB_PAL[P.void]; ctx.fillRect(0, 0, RS_W, RS_H); }
  ctx.drawImage(inspectWindow(t, o), ix, iy); usePal(PAL_BASE);
  return { canvas: c, hits: [{ x: ix + iw - 15, y: iy + 4, w: 10, h: 10, act: 'inspectClose', arg: '', tip: 'Later (Esc)' }, { x: ix + 104, y: iy + ih - 22, w: 104, h: 14, act: 'inspectDrink', arg: '', tip: '' }, { x: ix + 214, y: iy + ih - 22, w: 70, h: 14, act: 'inspectClose', arg: '', tip: '' }] };
}

// ---- key chips in words (T5, #284): "Press [Tab] to go back" draws [Tab] as a keycap, one phrasing for every key
const KEYCHIP = /^\[([^\]]+)\](.*)$/;
const keyChipW = (k) => measure(k, 'tiny') + 6;
/** Words wrapped to w px with [Key] chips: lines of tokens { s } (a word) or { key, rest, w } (a chip and what hangs on it, like ':'). */
function wrapMark(s, w) {
  const sp = measure('i i', 'tiny') - measure('ii', 'tiny'), out = []; let cur = [], cw = 0;
  for (const word of s.split(' ')) {
    const m = KEYCHIP.exec(word), t = m ? { key: m[1], rest: m[2], w: keyChipW(m[1]) + (m[2] ? 1 + measure(m[2], 'tiny') : 0) } : { s: word, w: measure(word, 'tiny') };
    const nw = cur.length ? cw + sp + t.w : t.w;
    if (nw > w && cur.length) { out.push(cur); cur = [t]; cw = t.w; } else { cur.push(t); cw = nw; }
  }
  if (cur.length) out.push(cur);
  return out;
}
/** A key chip: a 1 px outline, the key's name inside. gold: the next action (a Lesson's); flash: gold filled (the action landed, 0.15 s); dy: the nudge. */
function keyChip(x, y, k, o = {}) {
  const w = keyChipW(k), dy = o.dy ?? 0, fl = !!o.flash, ink = o.muted ? P.s5 : P.gold;
  rectI(x, y - 2 + dy, w, 9, fl ? P.pale : ink); rectI(x + 1, y - 1 + dy, w - 2, 7, fl ? P.gold : P.s1);
  text(k, x + w / 2, y + dy, 'tiny', fl ? P.void : o.muted ? P.moon : P.gold, { align: 'c' });
  return [x, y - 2 + dy, w, 9];
}
/** One wrapped line of tokens drawn at (x, y); returns the chips' rects as [x, y, w, h, key] (at rest: no nudge). */
function drawMarkLine(toks, x, y, o = {}) {
  const sp = measure('i i', 'tiny') - measure('ii', 'tiny'), chips = []; let cx = x;
  toks.forEach((t, i) => {
    if (i) cx += sp;
    if (t.key !== undefined) {
      const first = o.nudgeOn && !chips.length && o.keyed;
      const r = keyChip(cx, y, t.key, { dy: first ? o.dy : 0, flash: o.flash && o.keyed, muted: o.muted });
      chips.push([cx, y - 2, r[2], 9, t.key]); cx += r[2];
      if (t.rest) { text(t.rest, cx + 1, y, 'tiny', o.gold ? P.gold : P.moon); cx += 1 + measure(t.rest, 'tiny'); }
    } else { text(t.s, cx, y, 'tiny', o.gold ? P.gold : P.moon); cx += t.w; }
  });
  return chips;
}
// ---------------------------------------------------------------- the tutorial (#194)
// One look for every teaching moment: the coach mark's glass callout with the gold top row, the tutorial mark (an open
// book, void on gold) at its left end before the title, and one chime (the game plays it). Three forms:
//  lesson  - a gold arrow bobbing at the target, the callout behind it; the game crawls. The very first one writes it out
//            ("The game crawls until you do it."); after that a 5 x 5 hourglass at the top row's right end says it.
//  pointer - the same arrow and callout, no crawl (goes after 6 s, on a click, or when its target is hovered).
const TUT_BOOK = ['.vv.vv.', 'v..v..v', 'v..v..v', 'v..v..v', 'v..v..v', 'vvvvvvv', '...v...'];
const TUT_GLASS = ['vvvvv', '.vMv.', '..v..', '.vMv.', 'vvvvv'];
function tutMark(x, y) { rectI(x, y, 9, 9, P.gold); TUT_BOOK.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'v') putI(x + 1 + i, y + 1 + j, P.void); })); }
function tutGlass(x, y) { TUT_GLASS.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'v') putI(x + i, y + j, P.s5); else if (c === 'M') putI(x + i, y + j, P.gold); })); }
// The arrow (T4, #268; `claude/loot-night-tutorial-arrow.md`): it replaces the marching ring, the copper ring and the
// callout's wedge. Hand-pixelled 9 x 10 pointing down; up, left and right are the same mask flipped or transposed, never
// rotated or scaled at run time. Shading is from the mask, not the art, so the light stays upper left in every
// direction: a body pixel with its upper or left neighbour outside is pale, else one with its lower or right neighbour
// outside is copper, else gold. A void outline on every empty pixel next to the body (8 neighbours). Only the tutorial
// draws it: gold is the next action.
const TUT_ARROW = ['...###...', '...###...', '...###...', '...###...', '...###...', '#########', '.#######.', '..#####..', '...###...', '....#....'];
const TUT_ARROWS = {};
const TUT_DIR = { right: 'left', left: 'right', above: 'down', below: 'up' };   // the callout's side: the way the arrow points
const TUT_OPP = { right: 'left', left: 'right', above: 'below', below: 'above' };
const TUT_NEXT = { right: ['left', 'below', 'above'], left: ['right', 'below', 'above'], above: ['below', 'right', 'left'], below: ['above', 'right', 'left'] };
function tutArrowSpr(dir) {
  if (TUT_ARROWS[dir]) return TUT_ARROWS[dir];
  const A = TUT_ARROW, n = A.length - 1, at = (r, c) => A[r] !== undefined && A[r][c] === '#';
  const horiz = dir === 'left' || dir === 'right', w = horiz ? 10 : 9, h = horiz ? 9 : 10;
  const m = (i, j) => i >= 0 && j >= 0 && i < w && j < h && (dir === 'down' ? at(j, i) : dir === 'up' ? at(n - j, i) : dir === 'right' ? at(i, j) : at(n - i, j));
  const px = [];   // [x, y, palette index] from the body's origin; the outline at -1 and w / h
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
    if (m(i, j)) px.push([i, j, !m(i, j - 1) || !m(i - 1, j) ? P.pale : !m(i, j + 1) || !m(i + 1, j) ? P.copper : P.gold]);
    else { let near = false; for (let dj = -1; dj <= 1 && !near; dj++) for (let di = -1; di <= 1; di++) if (m(i + di, j + dj)) { near = true; break; } if (near) px.push([i, j, P.void]); }
  }
  const tip = { down: [4, 9], up: [4, 0], right: [9, 4], left: [0, 4] }[dir];
  return (TUT_ARROWS[dir] = { w, h, px, tip });
}
function tutArrow(bx, by, dir) { for (const [i, j, c] of tutArrowSpr(dir).px) putI(bx + i, by + j, c); }
/** Where the arrow's body goes for a target rect r on a side, b px of its bob toward the target (0 = rest, farthest).
 *  The anchor: the target's nearest edge, at its middle or at `anchor`'s cross coordinate (px from the rect's top-left,
 *  negative from the right or bottom), so it stays right when the side flips. */
function tutArrowAt(r, side, b, o) {
  const [tx, ty, tw, th] = r, dir = TUT_DIR[side], S = tutArrowSpr(dir), gap = o.gap ?? 3, amp = o.amp ?? 3, far = gap + amp - b;
  const an = o.anchor || {}, cx = an.x == null ? Math.floor(tw / 2) : an.x < 0 ? tw + an.x : an.x, cy = an.y == null ? Math.floor(th / 2) : an.y < 0 ? th + an.y : an.y;
  const ax = tx + Math.max(0, Math.min(tw - 1, cx)), ay = ty + Math.max(0, Math.min(th - 1, cy));
  if (dir === 'down') return { dir, x: ax - S.tip[0], y: ty - 1 - far - S.tip[1] };
  if (dir === 'up') return { dir, x: ax - S.tip[0], y: ty + th + far };
  if (dir === 'right') return { dir, x: tx - 1 - far - S.tip[0], y: ay - S.tip[1] };
  return { dir, x: tx + tw + far, y: ay - S.tip[1] };
}
const tutOverlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
/** The arrow at rest and the callout behind it on one side: { side, arrow, x, y } if both fit in the frame (and the
 *  callout clears the target), else null. Callout edge = the arrow's tail at rest + 1 (outline) + 3 px; centred on the
 *  arrow's axis, slid along that edge to stay inside. */
function tutPlaceSide(r, side, w, h, o) {
  const A = tutArrowAt(r, side, 0, o), S = tutArrowSpr(A.dir), amp = o.amp ?? 3;
  const box = [A.x - 1, A.y - 1, S.w + 2, S.h + 2];   // with the outline; the bob moves it amp px toward the target
  const sweep = A.dir === 'down' ? [box[0], box[1], box[2], box[3] + amp] : A.dir === 'up' ? [box[0], box[1] - amp, box[2], box[3] + amp] : A.dir === 'right' ? [box[0], box[1], box[2] + amp, box[3]] : [box[0] - amp, box[1], box[2] + amp, box[3]];
  if (sweep[0] < 0 || sweep[1] < 0 || sweep[0] + sweep[2] > 640 || sweep[1] + sweep[3] > 360) return null;
  const midX = A.x + Math.floor(S.w / 2), midY = A.y + Math.floor(S.h / 2), clampX = (v) => Math.max(4, Math.min(636 - w, v)), clampY = (v) => Math.max(4, Math.min(356 - h, v));
  let x, y;
  if (A.dir === 'down') { y = A.y - 1 - 3 - h; x = clampX(midX - Math.floor(w / 2)); }
  else if (A.dir === 'up') { y = A.y + S.h + 1 + 3; x = clampX(midX - Math.floor(w / 2)); }
  else if (A.dir === 'right') { x = A.x - 1 - 3 - w; y = clampY(midY - Math.floor(h / 2)); }
  else { x = A.x + S.w + 1 + 3; y = clampY(midY - Math.floor(h / 2)); }
  if (x < 4 || y < 4 || x + w > 636 || y + h > 356) return null;
  if (tutOverlap([x, y, w, h], r)) return null;
  return { side, arrow: A, x, y };
}
/** The side asked for, then its opposite, then the other two: the first where arrow and callout both fit. None fits:
 *  the side asked for, the callout clamped into the frame (the old behaviour, and the debug log says so). */
function tutPlace(r, want, w, h, o) {
  const side = TUT_DIR[want] ? want : 'below';   // 'over' (the old coach marks' inside placement) reads as below
  for (const s of [side, ...TUT_NEXT[side]]) { const p = tutPlaceSide(r, s, w, h, o); if (p) return { ...p, flipped: s !== side, fits: true }; }
  const A = tutArrowAt(r, side, 0, o);
  return { side, arrow: A, x: Math.max(4, Math.min(636 - w, A.x - w / 2)), y: Math.max(4, Math.min(356 - h, A.y - h - 4)), flipped: false, fits: false };
}
/** The bob: 3 px toward the target and back every 1.2 s, whole pixels; b = 0 is rest (the farthest). */
const tutBob = (t, o) => Math.round((o.amp ?? 3) * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / (o.bobSec ?? 1.2))));
const tutShift = (A, b) => ({ x: A.x + (A.dir === 'right' ? b : A.dir === 'left' ? -b : 0), y: A.y + (A.dir === 'down' ? b : A.dir === 'up' ? -b : 0) });
// o: { form, title, lines: [strings], rect: [x, y, w, h] | null, side, anchor, first, noClose, foot, bt (seconds since
// it showed: the bob's clock), gap, amp, bobSec }; returns the callout's rectangle and where the arrow went
function drawTut(ctx, o, t) {
  const w = 150;
  // a Lesson or Pointer: words with [Key] chips (T5). After three wrong inputs, what follows the chip's line reads "Or click the key above."
  const marked = wrapMark(o.lines.join(' '), w - 16);
  const keyed = o.form === 'lesson' && !!o.keyed;
  const help = keyed && o.help ? (() => { const ci = marked.findIndex((l) => l.some((t) => t.key !== undefined)); return ci < 0 ? marked : [...marked.slice(0, ci + 1), ...wrapMark('Or click the key above.', w - 16)]; })() : marked;
  const nLines = Math.max(marked.length, help.length);
  const foot = o.foot ?? (o.form === 'lesson' && o.first ? 'The game crawls until you do it.' : '');
  const h = 22 + nLines * 8 + (foot ? 14 : 6);
  const r = o.rect, b = tutBob(o.bt ?? t, o);
  let x = 320 - w / 2, y = Math.round(180 - h / 2), place = null;
  if (r) { place = tutPlace(r, o.side || 'right', w, h, o); x = place.x; y = place.y; }
  let chips = [];
  const L = smLayer(640, 360, () => {
    shadowFlatSm(x + 2, y + 3, w, h);
    smGlass(x, y, w, h, { top: P.gold, edge: P.copper });
    tutMark(x + 5, y + 4);
    text(o.title, x + 18, y + 6, 'tiny', P.gold);
    if (o.form === 'lesson' && !o.first && !o.foot) tutGlass(x + w - (o.noClose ? 10 : 22), y + 6);   // the hourglass: the game crawls
    if (o.form === 'lesson' && !o.noClose) smClose(x + w - 14, y + 4);   // T5: a Lesson has its X; a Pointer has no controls
    help.forEach((toks, k) => { const cs = drawMarkLine(toks, x + 8, y + 17 + k * 8, { keyed, flash: o.flash, dy: o.nudge ?? 0, nudgeOn: true, muted: o.form === 'pointer' }); if (k < marked.length) cs.forEach((c) => chips.push(c)); });
    if (foot) text(foot, x + 8, y + h - 11, 'tiny', P.s5);
    if (place) { const at = tutShift(place.arrow, b); tutArrow(at.x, at.y, place.arrow.dir); }   // last: over the callout's shadow
  });
  ctx.drawImage(L, 0, 0);
  return { rect: [x, y, w, h], chips, arrow: place ? { side: place.side, dir: place.arrow.dir, flipped: place.flipped, fits: place.fits, x: place.arrow.x, y: place.arrow.y, b } : null };
}
function drawTutLive(o, t) {
  const c = smCanvas('coach', 640, 360), ctx = c.getContext('2d'); ctx.clearRect(0, 0, 640, 360);
  const d = drawTut(ctx, o, t), [x, y, w, h] = d.rect; usePal(PAL_BASE);
  const out = (hits) => ({ canvas: c, arrow: d.arrow, rect: d.rect, hits });
  // T5 (#284): the controls come from the form, and each one does something. A click on anything else of a callout is a
  // wrong input (it answers with the nudge), never silence.
  if (o.flash) return out([]);   // the keycap's flash: 0.15 s, the click has landed
  if (o.noClose) return out([]);
  if (o.form === 'pointer') return out([{ x, y, w, h, act: 'tutBody', arg: '', tip: '' }]);   // no controls: a click anywhere on it dismisses it (after the guard, #387)
  const hits = [{ x: x + w - 14, y: y + 4, w: 10, h: 10, act: 'tutClose', arg: '', tip: 'Skip this tip (Esc)' }];
  if (o.keyed) for (const [cx, cy, cw, ch, key] of d.chips.slice(0, 1)) hits.push({ x: cx - 1, y: cy - 1, w: cw + 2, h: ch + 2, act: 'tutKey', arg: key, tip: '' });
  hits.push({ x, y, w, h, act: o.keep ? 'tutWrong' : 'tutBody', arg: 'body', tip: '' });   // #387: a click on the body does what the X does (the first drop's Lesson keeps the nudge)
  return out(hits);
}

// ---------------------------------------------------------------- his thoughts (T7; docs/design/thoughts.md)
// What and why is his own thought, as a dating sim tells its hero's mind: the opener's dialogue window (the scene frame's
// construction: an ink outer line, three frame lines, lined paper with dotted rules, the line typed, a blinking ▶ when a page
// is done) across the bottom of the frame, in the desk's Graphite: no pink, no hearts, no studs, no name tab (those are hers).
// Every page sits in parentheses. Two weights: stop (the frame dimmed, the arrow's target cut out, the ▶)
// and pass (one page, no dim, no ▶). The only gold on it is the tutorial's arrow.
// o: { weight: 'stop' | 'pass', page: string (in parentheses), n (characters typed), done, t (seconds, the ▶ blinks),
//      rect: [x, y, w, h] | null (the arrow's target), side, bt (the bob's clock) }
const TH_BOX = { x: 156, y: 270, w: 476, h: 80 };   // the opener's dialogue window's look and height (sceneframe.js SF_DLG), on the desk only: never over her panel (0.261.0, #368)
const TH_PLAY = ['x....', 'xx...', 'xxx..', 'xxxx.', 'xxxxx', 'xxxx.', 'xxx..', 'xx...', 'x....'];
function thWrap(str, maxW) {
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (measure(n, 'head') > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
/** The rows a page takes in the box (the fit check: two at most). */
function thoughtRows(page) { return thWrap(page, TH_BOX.w - 40); }
function drawThought(ctx, o, t) {
  const R = TH_BOX, stop = o.weight === 'stop', r = o.rect, b = tutBob(o.bt ?? t, o);
  let place = null;
  if (r) {   // the arrow floats beside its target, clear of the box
    const want = TUT_DIR[o.side] ? o.side : 'below';
    for (const s of [want, ...TUT_NEXT[want]]) {
      const A = tutArrowAt(r, s, 0, o), S = tutArrowSpr(A.dir), box = [A.x - 1 - 3, A.y - 1 - 3, S.w + 8, S.h + 8];
      if (box[0] >= 0 && box[1] >= 0 && box[0] + box[2] <= 640 && box[1] + box[3] <= 360 && !tutOverlap(box, [R.x, R.y, R.w, R.h])) { place = { side: s, arrow: A, flipped: s !== want }; break; }
    }
  }
  const rows = thWrap(o.page || '', R.w - 40);
  const L = smLayer(640, 360, () => {
    if (stop) {   // the frame dimmed: the game waits; the target (and 1 px round it) left clear
      const c = r ? [r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2] : null;
      for (let j = 0; j < 360; j++) for (let i = (j & 1); i < 640; i += 2) if (!c || i < c[0] || j < c[1] || i >= c[0] + c[2] || j >= c[1] + c[3]) putI(i, j, P.void);
    }
    const LN = [P.void, P.u4, P.u6, P.u3, P.void];   // ink, warm grey, light grey, dark warm grey, ink: the scene frame's five lines in Graphite
    for (let k = 0; k < 5; k++) frameI(R.x + k, R.y + k, R.w - 2 * k, R.h - 2 * k, LN[k]);
    rectI(R.x + 5, R.y + 5, R.w - 10, R.h - 10, P.moon);   // the paper
    for (let i = 0; i < 2; i++) for (let x = R.x + 12; x < R.x + R.w - 12; x += 2) putI(x, R.y + 34 + i * 21, P.u5);   // the lined paper: two dotted rules
    let left = o.n ?? 1e9;
    rows.slice(0, 2).forEach((l, i) => {
      const str = left >= l.length + 1 ? l : l.slice(0, Math.max(0, left)); left -= l.length + 1;
      if (str) text(str, R.x + 18, R.y + 17 + i * 21, 'head', P.s2);
    });
    if (stop && o.done && (Math.floor((o.t ?? 0) * 2) & 1) === 0) TH_PLAY.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'x') putI(R.x + R.w - 28 + i, R.y + R.h - 22 + j, P.s4); }));
    if (place) { const at = tutShift(place.arrow, b); tutArrow(at.x, at.y, place.arrow.dir); }   // last: over the dim
  });
  ctx.drawImage(L, 0, 0);
  return { rect: [R.x, R.y, R.w, R.h], rows: rows.length, arrow: place ? { side: place.side, dir: place.arrow.dir, x: place.arrow.x, y: place.arrow.y } : null };
}
function drawThoughtLive(o, t) {
  const c = smCanvas('coach', 640, 360), ctx = c.getContext('2d'); ctx.clearRect(0, 0, 640, 360);
  const d = drawThought(ctx, o, t); usePal(PAL_BASE);
  return { canvas: c, rect: d.rect, rows: d.rows, arrow: d.arrow };
}

// ---------------------------------------------------------------- the step (the onboarding route O1, #457; the look: #473, claude/loot-night-step-look.md)
// The only way the game teaches. The frame outside the target is shaded down (each pixel to the slot of ITS OWN palette nearest
// to STEP_SHADE of its colour: one map per palette, her PC-98 16, the RPG's Moonwell, the desk's Graphite) and then under the 50%
// checker, both coming in from the target's outline over STEP_RAMP px by the 4 x 4 Bayer threshold on the distance. The target
// stays as the game draws it, a 1 px gold outline STEP_PAD + 1 px off its own shape; the dim is read back from the composed frame
// (o.frame, 640 x 360 RGBA) and painted into the coach canvas, so the live layers show through the lit hole at their own rate.
// The box sits beside its target behind the arrow, in the thought box's look, the gold line in `head` with a 17 px keycap. A story
// page has no gold line; a see step's foot says how to go on.
// o: { kind: 'do' | 'see' | 'story', page?, n?, done?, gold?: ('Press [1] to ...'), rects: R4[] (the targets' shapes' bounds),
//      look: StepLook (render/stepLook.ts), frame: Uint8ClampedArray, ramp, shade, pad, boxW, monitorPal: 'rpg' | 'desk',
//      side?, bt?, flash?, nudge?, keyed?, t?, anchor?, gap?, amp? }
const STEP_BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));
const STEP_HER = [0, 0, 148, 360], STEP_PICTURE = [157, 8, 474, 232];   // her panel; the monitor's picture (the game screen and its side panel)
let STEP_PALS = null, STEP_PALS_K = -1, STEP_IMG = null;
const stepPack = (c) => (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;   // little-endian RGBA in one word (every browser this runs in)
function stepPals(k) {
  if (STEP_PALS && STEP_PALS_K === k) return STEP_PALS;
  // each palette: its slots, the gold and void packed, and a direct-mapped cache (colour -> its shade) in front of the nearest-slot search
  const mk = (rgb, gold) => ({ rgb, gold: stepPack(rgb[gold]), void: stepPack(rgb[0]), ck: new Int32Array(1 << 16).fill(-1), cv: new Uint32Array(1 << 16) });
  STEP_PALS_K = k;
  return (STEP_PALS = { her: mk(PC98_RGB, 11), moon: mk(PAL_BASE.PAL_RGB, P.gold), desk: mk(deskSet(DESK_VARIANT).PAL_RGB, P.gold) });   // the desk's Graphite: its own 37 slots (not the 58 of the can's print)
}
/** The slot of the palette nearest to k times the colour (key = its 24 bits, blue high): the weights are the eye's (the dim's own). Packed. */
function stepShade(pal, key, k) {
  const h = Math.imul(key, 0x9e3779b1) >>> 16;
  if (pal.ck[h] === key) return pal.cv[h];
  const tr = (key & 255) * k, tg = ((key >> 8) & 255) * k, tb = ((key >> 16) & 255) * k; let best = 1e9, q = pal.rgb[0];
  for (const c of pal.rgb) { const d = (c[0] - tr) ** 2 * 0.3 + (c[1] - tg) ** 2 * 0.59 + (c[2] - tb) ** 2 * 0.11; if (d < best) { best = d; q = c; } }
  const v = stepPack(q); pal.ck[h] = key; pal.cv[h] = v; return v;
}
/** For the contact sheet and the tests: every slot of a palette and the slot it shades to. */
function stepShadeMap(name, k) {
  const pal = stepPals(k)[name];
  return pal.rgb.map((c) => { const v = stepShade(pal, (c[2] << 16) | (c[1] << 8) | c[0], k); return [c, [v & 255, (v >> 8) & 255, (v >> 16) & 255]]; });
}
/** The dim and the outline as one transparent 640 x 360 picture. */
function stepDim(ctx, o) {
  const look = o.look, fr = o.frame, W = 640, H = 360, ramp = o.ramp ?? 6, k = o.shade ?? 0.4;
  if (!STEP_IMG) STEP_IMG = ctx.createImageData(W, H);
  const out = new Uint32Array(STEP_IMG.data.buffer); out.fill(0);
  if (look) {
    const pals = stepPals(k), F = fr ? new Uint32Array(fr.buffer, fr.byteOffset, W * H) : null, lit = look.lit, ol = look.outline, dist = look.dist;
    const moon = o.monitorPal !== 'desk', px0 = STEP_PICTURE[0], py0 = STEP_PICTURE[1], py1 = STEP_PICTURE[1] + STEP_PICTURE[3], herW = STEP_HER[2];
    for (let y = 0; y < H; y++) {
      const row = y * W, by = (y & 3) * 4, inPic = moon && y >= py0 && y < py1;
      for (let x = 0; x < W; x++) {
        const i = row + x;
        if (lit[i]) continue;
        const pal = x < herW ? pals.her : inPic && x >= px0 ? pals.moon : pals.desk;
        if (ol[i]) { out[i] = pal.gold; continue; }
        const d = dist[i];
        if (d < ramp && d / ramp <= STEP_BAYER[y & 3][x & 3]) continue;   // not dimmed yet: the game as drawn
        out[i] = ((x + y) & 1) === 0 ? pal.void : F ? stepShade(pal, F[i] & 0xffffff, k) : pal.void;   // the checker: void where x + y is even
      }
    }
  }
  if (o.holes) for (const [hx, hy, hw, hh] of o.holes) for (let y = Math.max(0, hy); y < Math.min(H, hy + hh); y++) for (let x = Math.max(0, hx); x < Math.min(W, hx + hw); x++) out[y * W + x] = 0;   // #475: a tooltip card the renderer drew under the dim stays as drawn
  ctx.putImageData(STEP_IMG, 0, 0);
}

// ---- the gold line in `head` with a keycap 17 px tall (a 1 px gold frame, dark fill, the key in gold)
const headSp = () => measure('i i', 'head') - measure('ii', 'head');
const keyCapW = (k) => measure(k, 'head') + 10;
function wrapMarkHead(s, w) {
  const sp = headSp(), out = []; let cur = [], cw = 0;
  for (const word of s.split(' ')) {
    const m = KEYCHIP.exec(word), t = m ? { key: m[1], rest: m[2], w: keyCapW(m[1]) + (m[2] ? 1 + measure(m[2], 'head') : 0) } : { s: word, w: measure(word, 'head') };
    const nw = cur.length ? cw + sp + t.w : t.w;
    if (nw > w && cur.length) { out.push(cur); cur = [t]; cw = t.w; } else { cur.push(t); cw = nw; }
  }
  if (cur.length) out.push(cur);
  return out;
}
const markHeadW = (toks) => toks.reduce((a, t, i) => a + (i ? headSp() : 0) + t.w, 0);
/** A keycap at (x, ty) where ty is the top of the capitals beside it: 17 px tall, ty - 4 to ty + 12. */
function keyCapHead(x, ty, k, o = {}) {
  const w = keyCapW(k), dy = o.dy ?? 0, fl = !!o.flash;
  rectI(x, ty - 4 + dy, w, 17, fl ? P.pale : P.gold); rectI(x + 1, ty - 3 + dy, w - 2, 15, fl ? P.gold : P.s1);
  text(k, x + Math.floor(w / 2), ty + dy, 'head', fl ? P.void : P.gold, { align: 'c' });
  return [x, ty - 4, w, 17];
}
function drawMarkHead(toks, x, ty, o = {}) {
  const sp = headSp(), chips = []; let cx = x;
  toks.forEach((t, i) => {
    if (i) cx += sp;
    if (t.key !== undefined) {
      const first = o.nudgeOn && !chips.length && o.keyed;
      const r = keyCapHead(cx, ty, t.key, { dy: first ? o.dy : 0, flash: o.flash && o.keyed });
      chips.push([cx, ty - 4, r[2], 17, t.key]); cx += r[2];
      if (t.rest) { text(t.rest, cx + 1, ty, 'head', P.gold); cx += 1 + measure(t.rest, 'head'); }
    } else { text(t.s, cx, ty, 'head', P.gold); cx += t.w; }
  });
  return chips;
}
/** The box's size from its words: the thought's rows and the gold line's, two each at most; the width is the longest line + 28, up to
 *  boxW. Always the whole page's size (not the typed part), so it never grows as it types. */
function stepBoxSize(o) {
  const boxW = o.boxW ?? 300, inner = boxW - 28, allRows = o.page ? thWrap(o.page, inner) : [], goldAll = o.gold ? wrapMarkHead(o.gold, inner) : [];
  const rows = allRows, gold = goldAll;   // never cut: a longer page makes a taller box and says so (overflow), the lint lists it
  let lw = 0; for (const r of rows) lw = Math.max(lw, measure(r, 'head')); for (const g of gold) lw = Math.max(lw, markHeadW(g));
  const more = o.kind !== 'do' && o.page ? 8 : 0;   // a story page or a see step: room under its last rule for the ▶
  const thoughtH = rows.length ? 21 * rows.length + 8 + more : 0, stripH = gold.length ? 20 * gold.length + 3 : 0;
  return { w: Math.min(boxW, Math.max(lw + 28, 120)), h: 10 + thoughtH + stripH, rows, gold, thoughtH, stripH, overflow: allRows.length > 2 || goldAll.length > 2 };
}
/** The target's outline edge facing the arrow at the arrow's column or row (the shape's own, not its bounding box): the first outline
 *  pixel scanning in from the bounds' edge, looking a few columns either way; the bounds' edge if there is none. */
function stepEdge(outline, bb, side, cross) {
  const W = 640, [bx, by, bw, bh] = bb;
  for (let d = 0; d <= 6; d++) for (const c of d ? [cross - d, cross + d] : [cross]) {
    if (side === 'above') { if (c < bx || c >= bx + bw) continue; for (let y = by; y < by + bh; y++) if (outline[y * W + c]) return y; }
    else if (side === 'below') { if (c < bx || c >= bx + bw) continue; for (let y = by + bh - 1; y >= by; y--) if (outline[y * W + c]) return y + 1; }
    else if (side === 'left') { if (c < by || c >= by + bh) continue; for (let x = bx; x < bx + bw; x++) if (outline[c * W + x]) return x; }
    else { if (c < by || c >= by + bh) continue; for (let x = bx + bw - 1; x >= bx; x--) if (outline[c * W + x]) return x + 1; }
  }
  return null;
}
/** The box beside the target, behind the arrow: the side asked for, its opposite, then the other two; the first where the arrow and the
 *  box fit in the frame and the box covers none of the target's lit area and outline, the arrow, or her panel. None fits: the bottom
 *  centre of the desk (fallback: true; the debug overlay lists it). */
function stepPlace(o, B) {
  const r0 = (o.rects || []).filter(Boolean)[0], look = o.look, W = 640, pad1 = (o.pad ?? 2) + 1;
  if (!r0 && o.low) return { box: [156 + Math.floor((476 - B.w) / 2), 354 - B.h], arrow: null, side: null, fallback: false };   // his thought about her open photo (#604): under her, over the photo's foot
  if (!r0) {   // no target (a story page): centred on the monitor's picture
    return { box: [STEP_PICTURE[0] + Math.floor((STEP_PICTURE[2] - B.w) / 2), STEP_PICTURE[1] + Math.floor((STEP_PICTURE[3] - B.h) / 2)], arrow: null, side: null, fallback: false };
  }
  const bb = o.bounds || [r0[0] - pad1, r0[1] - pad1, r0[2] + 2 * pad1, r0[3] + 2 * pad1];   // the first target's outline's bounds (clipped to its layer)
  const want = TUT_DIR[o.side] ? o.side : 'below', amp = o.amp ?? 3, an = o.anchor || {};
  const cxr = an.x == null ? Math.floor(r0[2] / 2) : an.x < 0 ? r0[2] + an.x : an.x, cyr = an.y == null ? Math.floor(r0[3] / 2) : an.y < 0 ? r0[3] + an.y : an.y;
  const ax = r0[0] + Math.max(0, Math.min(r0[2] - 1, cxr)), ay = r0[1] + Math.max(0, Math.min(r0[3] - 1, cyr));
  const covers = (x, y, w, h) => {
    if (!look) return false;
    for (let j = Math.max(0, y); j < Math.min(360, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) if (look.lit[j * W + i] || look.outline[j * W + i]) return true;
    return false;
  };
  for (const s of [want, ...TUT_NEXT[want]]) {
    // the target's outline edge on this side, as a rectangle for the arrow's maths
    let r2 = [bb[0], bb[1], bb[2], bb[3]];
    const e = look ? stepEdge(look.outline, bb, s === 'above' || s === 'below' ? s : s, s === 'above' || s === 'below' ? ax : ay) : null;
    if (e != null) { if (s === 'above') r2 = [bb[0], e, bb[2], bb[1] + bb[3] - e]; else if (s === 'below') r2 = [bb[0], bb[1], bb[2], e - bb[1]]; else if (s === 'left') r2 = [e, bb[1], bb[0] + bb[2] - e, bb[3]]; else r2 = [bb[0], bb[1], e - bb[0], bb[3]]; }
    const an2 = { x: an.x == null ? undefined : an.x < 0 ? an.x : an.x + (r0[0] - r2[0]), y: an.y == null ? undefined : an.y < 0 ? an.y : an.y + (r0[1] - r2[1]) };
    const A = tutArrowAt(r2, s, 0, { ...o, anchor: an2 }), S = tutArrowSpr(A.dir);
    const box = [A.x - 1, A.y - 1, S.w + 2, S.h + 2];
    const sweep = A.dir === 'down' ? [box[0], box[1], box[2], box[3] + amp] : A.dir === 'up' ? [box[0], box[1] - amp, box[2], box[3] + amp] : A.dir === 'right' ? [box[0], box[1], box[2] + amp, box[3]] : [box[0] - amp, box[1], box[2] + amp, box[3]];
    if (sweep[0] < 0 || sweep[1] < 0 || sweep[0] + sweep[2] > 640 || sweep[1] + sweep[3] > 360) continue;
    const midX = A.x + Math.floor(S.w / 2), midY = A.y + Math.floor(S.h / 2), minX = STEP_HER[2] + 2, clampX = (v) => Math.max(minX, Math.min(636 - B.w, v)), clampY = (v) => Math.max(4, Math.min(356 - B.h, v));
    let x, y;
    if (A.dir === 'down') { y = A.y - 1 - 3 - B.h; x = clampX(midX - Math.floor(B.w / 2)); }
    else if (A.dir === 'up') { y = A.y + S.h + 1 + 3; x = clampX(midX - Math.floor(B.w / 2)); }
    else if (A.dir === 'right') { x = A.x - 1 - 3 - B.w; y = clampY(midY - Math.floor(B.h / 2)); }
    else { x = A.x + S.w + 1 + 3; y = clampY(midY - Math.floor(B.h / 2)); if (x < minX && minX - x <= 8) x = minX; }   // a target in her panel: the box starts at her panel's edge, at most 8 px past its arrow
    if (A.dir === 'down' || A.dir === 'up') { if (midX < x + 4 || midX > x + B.w - 5) continue; }   // clamped off her panel, the box must still sit under its arrow
    if (x < minX || y < 4 || x + B.w > 636 || y + B.h > 356) continue;
    if (tutOverlap([x, y, B.w, B.h], STEP_HER) || covers(x, y, B.w, B.h) || tutOverlap([x, y, B.w, B.h], sweep)) continue;
    return { box: [x, y], arrow: A, side: s, flipped: s !== want, fallback: false };
  }
  return { box: [156 + Math.floor((476 - B.w) / 2), 350 - B.h], arrow: null, side: null, fallback: true };
}
function drawStep(ctx, o, t) {
  const B = stepBoxSize(o), b = tutBob(o.bt ?? t, o), P0 = stepPlace(o, B), [bx, by] = P0.box;
  let chips = [];
  stepDim(ctx, o);
  const L = smLayer(640, 360, () => {
    const LN = [P.void, P.u4, P.u6, P.u3, P.void];
    for (let k = 0; k < 5; k++) frameI(bx + k, by + k, B.w - 2 * k, B.h - 2 * k, LN[k]);
    if (B.rows.length) {
      rectI(bx + 5, by + 5, B.w - 10, B.thoughtH, P.moon);   // the paper
      for (let i = 0; i < B.rows.length; i++) for (let x = bx + 12; x < bx + B.w - 12; x += 2) putI(x, by + 5 + 7 + 21 * i + 17, P.u5);   // the lined paper: a dotted rule under each row
      let left = o.n ?? 1e9;
      B.rows.forEach((l, i) => {
        const str = left >= l.length + 1 ? l : l.slice(0, Math.max(0, left)); left -= l.length + 1;
        if (str) text(str, bx + 14, by + 5 + 7 + 21 * i, 'head', P.s2);
      });
    }
    if (B.gold.length) {   // the gold line on a dark strip at the box's foot: the how
      const sy = by + 5 + B.thoughtH;
      rectI(bx + 5, sy, B.w - 10, B.stripH, P.s1);
      B.gold.forEach((g, i) => { const c = drawMarkHead(g, bx + 14, sy + 7 + 20 * i, { keyed: !!o.keyed, flash: o.flash, dy: o.nudge ?? 0, nudgeOn: true }); if (!i) chips = c; });
    }
    if ((o.kind === 'story' || o.kind === 'see') && o.done && (Math.floor((o.t ?? 0) * 2) & 1) === 0)
      TH_PLAY.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'x') putI(bx + B.w - 26 + i, by + 5 + B.thoughtH - 14 + j, P.s4); }));
    if (P0.arrow) { const at = tutShift(P0.arrow, b); tutArrow(at.x, at.y, P0.arrow.dir); }
  });
  ctx.drawImage(L, 0, 0);
  return { rect: [bx, by, B.w, B.h], chips, arrow: P0.arrow ? { side: P0.side, dir: P0.arrow.dir, x: P0.arrow.x, y: P0.arrow.y } : null, rows: B.rows.length, goldRows: B.gold.length, fallback: P0.fallback, overflow: B.overflow };
}
function drawStepLive(o, t) {
  const c = smCanvas('coach', 640, 360), ctx = c.getContext('2d'); ctx.clearRect(0, 0, 640, 360);
  const d = drawStep(ctx, o, t); usePal(PAL_BASE);
  const hits = o.keyed ? d.chips.slice(0, 1).map(([cx, cy, cw, ch, key]) => ({ x: cx - 1, y: cy - 1, w: cw + 2, h: ch + 2, act: 'stepKey', arg: key, tip: '' })) : [];
  return { canvas: c, rect: d.rect, arrow: d.arrow, rows: d.rows, goldRows: d.goldRows, fallback: d.fallback, overflow: d.overflow, hits };
}

// ---------------------------------------------------------------- the record: pause, How to play (#194)
// Every callout banked so far, title and line, grouped; How to hide's picture tiles at the top of Hiding (only those
// met so far). Under it: Show tutorials again, Tutorials on / off. The frame stays black (pause can't be a peek).
// o: { groups: [{ name, items: [{ title, line }] }], tab, tiles: [ids], tonight: string, off: bool }
function drawRecordLive(o, t) {
  const c = smCanvas('full', 640, 360), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#0a0814'; ctx.fillRect(0, 0, 640, 360);
  const w = 452, h = 300, x0 = 94, y0 = 30, hits = [];
  const g = o.groups[o.tab] || { name: '', items: [] };
  const L = smLayer(w, h, () => {
    smGlass(0, 0, w, h);
    tutMark(10, 7); text('How to play', 23, 9, 'tiny', P.gold);
    if (o.tonight) text(o.tonight, w - 12, 9, 'tiny', P.s5, { align: 'r' });
    let tx = 12;
    o.groups.forEach((gr, k) => {
      const lab = gr.name + (gr.items.length ? ' ' + gr.items.length : ''), tw = measure(lab, 'tiny') + 12, on = k === o.tab;
      rectI(tx, 22, tw, 12, on ? P.gold : P.s2); if (!on) rectI(tx, 22, tw, 1, P.s3);
      text(lab, tx + 6, 25, 'tiny', on ? P.void : gr.items.length ? P.moon : P.s4);
      hits.push({ x: x0 + tx, y: y0 + 22, w: tw, h: 12, act: 'recordTab', arg: String(k), tip: '' });
      tx += tw + 3;
    });
    rectI(12, 34, w - 24, 1, P.gold);
    let y = 40;
    if (g.group === 'hiding' && o.tiles.length) {   // How to hide's pictures, the ones met so far
      o.tiles.slice(0, 6).forEach((id, k) => { const tx2 = 12 + k * 70; howtoArt(id, tx2, y, t, {}); text(HOWTO_TILES[id] ? HOWTO_TILES[id][0] : id, tx2, y + 42, 'tiny', P.u6); });
      y += 54;
    }
    if (!g.items.length) wrapTiny('Nothing here yet. It fills in as you meet things.', w - 24).forEach((l) => { text(l, 12, y, 'tiny', P.s4); y += 8; });
    for (const it of g.items) {
      const ls = wrapMark(it.line, w - 24 - 92);   // T5 5.5: each banked Lesson shows its keycap, so a skipped one can be found again
      if (y + ls.length * 8 > h - 44) { text('...', 12, y, 'tiny', P.s4); break; }
      text(it.title, 12, y, 'tiny', P.gold);
      ls.forEach((l, n) => drawMarkLine(l, 104, y + n * 8, {}));
      y += ls.length * 8 + 4;
    }
    text('Esc: close the top window, or pause.', 12, h - 36, 'tiny', P.s5);   // T6 (#285)
    smBtn(12, h - 24, 70, 'Back', { key: 'Esc' });
    smBtn(w - 12 - 120 - 6 - 130, h - 24, 130, 'Show tutorials again');
    smBtn(w - 12 - 120, h - 24, 120, o.off ? 'Tutorials: off' : 'Tutorials: on', { gold: !o.off });
  });
  ctx.drawImage(L, x0, y0); usePal(PAL_BASE);
  hits.push({ x: x0 + 12, y: y0 + h - 24, w: 70, h: 14, act: 'recordClose', arg: '', tip: '' });
  hits.push({ x: x0 + w - 12 - 120 - 6 - 130, y: y0 + h - 24, w: 130, h: 14, act: 'tutReset', arg: '', tip: '' });
  hits.push({ x: x0 + w - 12 - 120, y: y0 + h - 24, w: 120, h: 14, act: 'tutToggle', arg: '', tip: '' });
  return { canvas: c, hits };
}

// tooltips next to the pointer (frame px), in the look of where the pointer is (grid doc 7k): 'desk' the desk's glass
// (a name and its key, + and - lines, a count), 'pc' Windows 98's yellow, 'her' her PC-98 paper. tip: { style, title,
// key, lines: [[sign, text]], note }. Drawn only when it changes.
let TIP_KEY = '', TIP_AVOID = [];
/** #475: the step's box and arrow (frame px): a tooltip is never drawn over them (the first candidate that clears them wins). */
function setTipAvoid(r) { TIP_AVOID = r || []; }
const hitsRect = (x, y, w, h) => TIP_AVOID.some(([ax, ay, aw, ah]) => x < ax + aw + 1 && ax - 1 < x + w && y < ay + ah + 1 && ay - 1 < y + h);
/** The first of these corners that clears the avoided rectangles (the one as built when none does). */
function tipClear(w, h, cands) {
  for (const [x, y] of cands) if (!hitsRect(x, y, w, h)) return [x, y];
  return cands[0];
}
function drawTipLive(tip, px, py) {
  const c = smCanvas('tip', 640, 360), key = JSON.stringify(tip) + '|' + px + ',' + py + '|' + JSON.stringify(TIP_AVOID);
  if (key === TIP_KEY) return c;
  TIP_KEY = key;
  const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 640, 360);
  const lines = tip.lines || [], st = tip.style;
  if (st === 'pc') {   // Windows' own: pale yellow, a black line, black Tiny5; a title (#222) in Silkscreen Bold (#237), underlined, a gap after it
    const paras = lines.map(([, s2]) => wrapTiny(s2, 170)), ws = paras.flat(), tw = tip.title ? measure(tip.title, 'silkb') : 0, th = tip.title ? 10 : 0;
    const w = Math.max(tw, ...ws.map((l) => measure(l, 'tiny'))) + 8, h = th + ws.length * 8 + (paras.length - 1) * 2 + 5;   // 2 px between paragraphs
    const cl = (x, y) => [Math.max(2, Math.min(638 - w, x)), Math.max(2, Math.min(358 - h, y))], [x, y] = tipClear(w, h, [[Math.max(2, Math.min(638 - w, px + 2)), py + 16 + h > 358 ? py - h - 4 : py + 16], cl(px + 2, py - h - 4), cl(px - w - 2, py + 16), cl(px - w - 2, py - h - 4)]);
    const L = smLayer(640, 360, () => {
      rectI(x, y, w, h, P.pale); frameI(x, y, w, h, P.void);
      if (tip.title) { text(tip.title, x + 4, y + 3, 'silkb', P.void); rectI(x + 4, y + 10, tw, 1, P.u4); }   // the face's own bold, drawn once (it was Tiny5 twice, a px apart: the smear)
      let yy = y + 3 + th; for (const para of paras) { for (const l of para) { text(l, x + 4, yy, 'tiny', P.void); yy += 8; } yy += 2; }
    });
    ctx.drawImage(L, 0, 0);
  } else if (st === 'her') {   // her paper: the name in plum, the line in brown
    const w = 132, paras = lines.map(([, s2]) => wrapTiny(s2, w - 12)), body = paras.flat(), h = (tip.title ? 9 : 0) + body.length * 8 + (paras.length - 1) * 2 + 12;
    const cl = (x, y) => [Math.max(2, Math.min(638 - w, x)), Math.max(2, Math.min(356 - h, y))], [x, y] = tipClear(w, h, [cl(px + 10, py + 10), cl(px + 10, py - h - 6), cl(px - w - 10, py + 10), cl(px - w - 10, py - h - 6)]);
    const L = smLayer(640, 360, () => {
      win9(x, y, w, h); let yy = y + 5;
      if (tip.title) { text(tip.title, x + 6, yy, 'tiny', C9.plum); yy += 9; }
      for (const para of paras) { for (const l of para) { text(l, x + 6, yy, 'tiny', C9.brown); yy += 8; } yy += 2; }
    }, PC98_RGB);
    ctx.drawImage(L, 0, 0);
  } else {   // the desk's glass
    const w = 156, mid = [], titleH = tip.title ? 11 : 0;
    let h = 8 + titleH; for (const [sign, s2] of lines) h += wrapTiny(s2, w - (sign ? 18 : 12)).length * 8 + 2;   // 2 px after each paragraph (#222)
    if (tip.note) h += 9;
    const cl = (x, y) => [Math.max(2, Math.min(638 - w, x)), Math.max(2, Math.min(358 - h, y))], [x, y] = tipClear(w, h, [[Math.max(2, Math.min(638 - w, px + 10)), py + 14 + h > 358 ? Math.max(2, py - h - 6) : py + 14], cl(px + 10, py - h - 6), cl(px - w - 10, py + 14), cl(px - w - 10, py - h - 6)]);
    const L = smLayer(640, 360, () => {
      shadowFlatSm(x + 2, y + 3, w, h); smGlass(x, y, w, h);
      let yy = y + 5;
      if (tip.title) { text(tip.title, x + 6, yy, 'tiny', P.moon); if (tip.key) text(tip.key, x + w - 6, yy, 'tiny', P.s5, { align: 'r' }); yy += 11; }
      for (const [sign, s2] of lines) {
        if (sign) yy = smBullets(x + 6, yy, w - 10, [[sign, s2]]);
        else { for (const l of wrapTiny(s2, w - 12)) { text(l, x + 6, yy, 'tiny', P.u6); yy += 8; } yy += 2; }
      }
      if (tip.note) text(tip.note, x + 6, yy + 1, 'tiny', P.s5);
    });
    ctx.drawImage(L, 0, 0);
  }
  usePal(PAL_BASE);
  return c;
}
