// ---- the party has fallen (#234; docs/design/dungeon.md, "The death screen"; the lore: the Sextons and the Spark,
// claude/loot-night-aoj-world.md). The game's systems/fallen.ts runs the clock; this draws it: the hold over the fight
// (fallenHold: the light dimming, the HUD out, a dithered vignette closing in, then black), the bag's unbanked items
// crumbling (crumbleCell), the death screen (screenFallen: the cathedral's great doors at the top of its wet steps, two
// Sextons casting the party down them toward the iron saint, the title and the run's numbers), and the veils between.
// The beats come from the game (f.B: T.FALLEN). Moonwell 32 only; the figures are actors (outline pass).

// a palette index to its grey in the stone ramp (the HUD going out, an item crumbling)
let FL_GREY = null;
function flGrey(idx) {
  if (idx < 0) return idx;
  if (!FL_GREY) {
    const ramp = [P.void, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.moon], lum = (c) => 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2], rl = ramp.map((r) => lum(PAL_RGB[r]));
    FL_GREY = PAL_RGB.map((c) => { const l = lum(c) * 0.8; let b = 0; for (let j = 1; j < ramp.length; j++) if (Math.abs(rl[j] - l) < Math.abs(rl[b] - l)) b = j; return ramp[b]; });
  }
  return FL_GREY[idx] ?? idx;
}
// a bag cell before its item is drawn: the empty square under it, for the crumbling to show through
function cellSnap(x, y) {
  itemCell(x, y, null, {});
  const out = new Int16Array(21 * 21);
  for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) { const xx = x + i, yy = y + j; out[j * 21 + i] = xx >= 0 && yy >= 0 && xx < W && yy < H ? B.I[yy * W + xx] : -1; }
  return out;
}
// the item greys and dithers away into the empty square (k 0 to 1)
function crumbleCell(x, y, k, under) {
  for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) {
    const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
    const q = yy * W + xx, gone = k * 1.15 - 0.1 > BAYER8[((yy & 7) << 3) | (xx & 7)];
    B.I[q] = gone && under ? under[j * 21 + i] : flGrey(B.I[q]);
  }
}

// ---- the hold (over the fight's own frame, before it is composed)
const FALLEN_BODY_LIGHT = 1.2;   // its strength at the hold's end (a look, not a rule)
function fallenHold(F, r, f) {
  const B0 = f.B, k = clamp(f.t / B0.hold), dk = 1 - B0.dim * k;
  r.ambient = r.ambient.map((v) => v * dk);
  for (const l of r.lights) l.i *= dk;
  // the HUD goes out: the skill bar in its greys (its own "can't use" look is the game's: every slot off)
  // a dithered vignette closes in from the edges; after the hold, all of it to black
  // D1: centred on the party, so the bodies (head to the slots' far ends) stay in the light while the rest goes dark
  const black = clamp((f.t - B0.hold) / (B0.black - B0.hold)), reach = 0.15 + 0.6 * k;
  const xs = PARTY.map((m) => m.x), cx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : W / 2, cy = xs.length ? CHAR_Y - 6 : H * 0.55;
  const rx = xs.length ? (Math.max(...xs) - Math.min(...xs) + 56) / 0.6 : W / 2 / Math.sqrt(0.7), ry = xs.length ? 26 / 0.3 : H / 2 / Math.sqrt(0.8);
  if (xs.length) r.lights.push({ x: cx, y: cy - 4, r: 110, i: FALLEN_BODY_LIGHT * k * (1 - black), c: [0.78, 0.84, 1.2], sy: 1.8 });   // a cold light comes up on the bodies as the rest goes dark
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.sqrt(nx * nx + ny * ny);
    const v = clamp((d - (1.05 - reach)) * 2.2) * 0.9 + black * 1.1;
    if (v > BAYER8[((y & 7) << 3) | (x & 7)]) F.I[i] = P.void;
  }
}
// black over a composed canvas, ordered-dithered (k 0 to 1): the veils between the fight, the death screen and the town
function fallenVeil(ctx, k) {
  if (k <= 0) return;
  const w = ctx.canvas.width, h = ctx.canvas.height, img = ctx.getImageData(0, 0, w, h), D = img.data, c = PAL_RGB[P.void];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (k * 1.02 > BAYER8[((y & 7) << 3) | (x & 7)]) { const o = (y * w + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; }
  ctx.putImageData(img, 0, 0);
}

// ---- the heroes, from their own drawings: each drawn once standing (into a buffer of its own) and kept as a sprite
// that can be folded over a shoulder, turned for the tumble, or laid down in the heap
const FL_HERO = {};
const FL_DRAW = { knight: (...a) => knight(...a), rogue: (...a) => rogue(...a), mage: (...a) => mage(...a), priest: (...a) => priest(...a) };
function flHero(id) {
  if (FL_HERO[id]) return FL_HERO[id];
  const L = mkBuf(W, H), keep = B, cx = Math.round(W / 2), fy = H - 20, eyes = FX.eyes;
  bind(L); MAT = M_STONE; TAG = 1; FL_DRAW[id](cx, fy, 0, 0, 0.4, true, null, null); TAG = 0; bind(keep); FX.eyes = eyes;
  const px = []; let top = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (L.T[i]) { px.push([x - cx, y - fy, L.V[i], L.M[i], L.E[i]]); top = Math.min(top, y - fy); } }
  return (FL_HERO[id] = { px, top, waist: Math.round(top * 0.48) });
}
// one hero: rot 0 standing (feet at x, y), 1/2/3 turned 90/180/270 degrees about his middle (x, y: that middle),
// fold: limp over a shoulder at (x, y) (his waist), the legs down the front (dir: the way the carrier faces), the
// torso down the back upside down; v: his value (asleep, a little dark); fade: dithered in (0 to 1)
function flBlit(id, x, y, o = {}) {
  const S0 = flHero(id), rot = o.rot || 0, mid = Math.round(S0.top / 2), dir = o.dir || 1, vk = o.v ?? 0.82, k = o.fade ?? 1;
  TAG = o.tag || 30;
  for (const [dx, dy, v, m, e] of S0.px) {
    let X, Y;
    if (o.drape) {   // limp across the shoulders, head down his back, legs down his front, the ends hanging
      const ry = dy - mid, u = ry / -mid; X = x + dir * ry; Y = y + dx * 0.6 + (o.sag || 9) * u * u;
    } else if (rot === 0) { X = x + dx; Y = y + dy; }
    else { const ry = dy - mid; X = rot === 1 ? x - ry : rot === 2 ? x - dx : x + ry; Y = rot === 1 ? y + dx : rot === 2 ? y - ry : y - dx; }
    X = Math.round(X); Y = Math.round(Y);
    if (k < 1 && BAYER8[((Y & 7) << 3) | (X & 7)] >= k) continue;
    put(X, Y, e ? v : v * vk, m, e);
  }
  TAG = 0;
}

// ---- the Sextons: the Church's blind angel-iron constructs (1.5 heroes tall, hunched, arms to the knees), a black
// hood and a tattered habit over riveted iron, a smooth eyeless mask with the broken halo engraved round it, a chest
// grille with a low ember, an iron bell at the hip, heavy iron feet. Facing dir (1 right). o: walk (a step's phase
// 0..1 or null standing), heave (0..1: arms forward and up, the body leaning in), carry ([near hero, far hero]: who is
// over the shoulders), lights. Drawn back to front: the far arm and the far hero, the body, the near hero, the near arm.
function flSexton(cx, fy, o = {}) {
  const dir = o.dir || 1, X = (dx) => Math.round(cx + dir * dx), ph = o.walk == null ? null : o.walk, step = ph == null ? 0 : Math.sin(ph * Math.PI * 2);
  const y0 = fy + (ph == null ? 0 : -Math.round(Math.abs(step))), hv = o.heave || 0, lean = hv < 0.35 ? -hv / 0.35 * 2 : (hv - 0.35) / 0.65 * 5 - 2;   // the heave: back, then forward into the throw
  const tag = o.tag || 31, carry = o.carry || [], Y = (dy) => Math.round(y0 + dy);
  const iron = (v, x, y) => v + (hash(x, y, 7) < 0.12 ? -0.07 : 0) + (hash(x >> 1, y >> 1, 8) < 0.06 ? 0.08 : 0);
  // the arm: shoulder, elbow, the big iron hand; hanging to the knee, up on the body he carries, or forward in the throw
  const arm = (far) => {
    const sx = 3 + lean + (far ? -3 : 0), sy = -50, up = carry.length > 0;
    const ex = up ? sx + 9 : sx + 5 + hv * 6, ey = up ? -44 : -36 - hv * 8, hx = up ? sx + 5 : sx + 9 + hv * 12, hy = up ? -58 : -22 - hv * 30;
    const lo = far ? 0.14 : 0.26, hi = far ? 0.34 : 0.58;
    limb(X(sx), Y(sy), X(ex), Y(ey), 4, 3.6, lo, hi); limb(X(ex), Y(ey), X(hx), Y(hy), 3.6, 3.2, lo, hi);
    ellipse(X(hx), Y(hy), 2.6, 2.4, (x, y) => iron(far ? 0.28 : 0.5, x, y), M_STONE);
    put(X(ex), Y(ey), far ? 0.18 : 0.36, M_UMBER);   // rust at the elbow
  };
  TAG = tag;
  // the far side: arm, then the hero over the far shoulder, behind
  arm(true);
  TAG = 0; if (carry[1]) flBlit(carry[1], X(-6 + lean), Y(-70), { drape: true, dir, tag: tag + 1, v: 0.6, sag: 10 }); TAG = tag;
  // iron legs under the habit's hem, heavy feet, toes forward
  for (const [lx, d] of [[-4, -1], [4, 1]]) {
    const fx = lx + d * step * 3, far = lx < 0;
    limb(X(lx), Y(-22), X(fx), Y(-4), 3.4, 3, far ? 0.16 : 0.26, far ? 0.34 : 0.52);
    rect(Math.min(X(fx - 3), X(fx + 6)), Y(-4), 10, 4, (x, y) => iron(far ? 0.26 : 0.42, x, y) + (y === Y(-4) ? 0.12 : 0), M_STONE);
  }
  // the habit: tattered black cloth over the hunched back, to a ragged hem at the knees
  const hem = []; for (let k = 0; k <= 9; k++) hem.push([12 - k * 3, -20 - ((k * 5 + 2) % 3) - (k % 4 === 1 ? 2 : 0)]);
  const habit = [[-2 + lean, -68], [-8 + lean, -67], [-13 + lean, -63], [-16 + lean * 0.7, -56], [-17 + lean * 0.4, -47], [-15, -38], [-13, -30], [-14, -21], ...hem, [11, -25], [12 + lean * 0.4, -34], [12 + lean * 0.7, -44], [10 + lean, -52], [6 + lean, -60], [2 + lean, -65]];   // the hump high at the back, the head low in front
  poly(habit.map(([x, y]) => [X(x), Y(y)]), (x, y) => 0.11 + 0.07 * clamp((y - Y(-67)) / 46) + ((((x * dir) + y * 3) & 7) === 0 ? 0.05 : 0) + 0.04 * (hash(x >> 1, y >> 2, 3) - 0.5) + (dir * (x - X(-12)) < 0 ? 0.05 : 0), M_DUSK);
  // the iron chest, open at the habit's front: plates, rivets, the grille and its low ember
  const cxp = 8 + lean;
  poly([[X(cxp - 4), Y(-48)], [X(cxp + 4), Y(-47)], [X(cxp + 5), Y(-31)], [X(cxp - 3), Y(-30)]], (x, y) => iron(0.36 + 0.1 * clamp(1 - Math.abs(x - X(cxp)) / 5), x, y) - (((y - y0) & 3) === 0 ? 0.05 : 0), M_STONE);
  for (let k = 0; k < 3; k++) { const gx = X(cxp - 2 + k * 2); for (let y = Y(-44); y < Y(-36); y++) put(gx, y, 0.1, M_STONE); }
  for (let k = 0; k < 2; k++) for (let y = Y(-43); y < Y(-37); y++) put(X(cxp - 1 + k * 2), y, 0.55 + 0.15 * Math.sin((o.t || 0) * 2 + k), M_DANGER, 1);
  if (o.lights) o.lights.push({ x: X(cxp), y: Y(-40), r: 12, i: 0.4, c: [1.6, 0.4, 0.4] });
  for (const [rx, ry] of [[cxp - 3, -46], [cxp + 3, -45], [cxp - 2, -32], [cxp + 4, -32]]) put(X(rx), Y(ry), 0.66, M_STONE);
  // the hip bell on its chain, swinging with the walk
  const bx = -11 + Math.round(step * 2), by = -22;
  line(X(-10), Y(-30), X(bx), Y(by - 3), 0.36, M_STONE);
  poly([[X(bx - 2), Y(by + 2)], [X(bx), Y(by - 3)], [X(bx + 2), Y(by + 2)]], 0.46, M_STONE); put(X(bx), Y(by + 3), 0.62, M_STONE);
  TAG = 0;
  // the near side: the hero over the near shoulder, then the arm holding him
  if (carry[0]) flBlit(carry[0], X(-2 + lean), Y(-66), { drape: true, dir, tag: tag + 2, v: 0.92, sag: 10 });
  TAG = tag; arm(false);
  // the hood and the mask, low and forward under the hump (in front of the one he carries): blind, smooth, the broken
  // halo engraved round the face, its gap at the upper front
  const hx = 12 + lean, hy = -52;
  ellipse(X(hx - 1), Y(hy), 6.5, 6.5, (x, y) => 0.08 + 0.06 * clamp((y - Y(hy - 6)) / 12) + (dir * (x - X(hx - 1)) < -3 ? 0.05 : 0), M_DUSK);
  ellipse(X(hx + 2), Y(hy + 1), 3.6, 4.6, (x, y) => iron(0.32 + 0.14 * clamp(1 - Math.hypot(x - X(hx + 2.5), y - Y(hy)) / 4.5), x, y), M_STONE);
  for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; if (Math.abs(an - Math.PI * 1.75) < 0.45) continue; put(Math.round(X(hx + 2) + Math.cos(an) * 4.4 * dir), Math.round(Y(hy + 1) + Math.sin(an) * 5.4), 0.74, M_UMBER); }
  put(X(hx + 5), Y(hy - 3), 0.95, M_UMBER);
  TAG = 0;
}

// ---- the set: the cathedral's front and its great doors (left), the wet steps down to the right, the plaza and its
// puddles, the iron saint far off (right), the warrens and one of the angel's ribs behind; rain over everything
const FL = { sill: 140, dx: 61, dw: 28, apex: 36, spring: 72, stepX: 126, stepW: 16, stepH: 9, foot: 196, saint: [290, 166], heap: [[218, 199], [262, 196], [244, 191], [286, 199]] };
function flSet(F, t, f, lights) {
  const ts = f.t, B0 = f.B;
  // the sky: the rain-dark night; the rib arching down behind the town
  for (let y = 0; y < 152; y++) for (let x = 0; x < W; x++) put(x, y, 0.12 + 0.2 * (y / 152) ** 1.6 + 0.05 * (fbm(x * 0.02, y * 0.04 + t * 0.05, 71) - 0.5), M_DUSK);   // the sky, paler toward the town's glow
  for (let k = 0; k <= 160; k++) {
    const q = k / 160, x = 334 - 18 + Math.cos(q * 1.5) * -96 + 96, y = -20 + Math.sin(q * 1.6) * 150;
    for (let s = -5; s <= 5; s++) put(Math.round(x + s), Math.round(y + s * 0.3), (s < -2 ? 0.28 : 0.16) + 0.03 * hash(k, s, 5), M_STONE);
  }
  // the warrens: stacked rooms against the sky, a few lit windows
  for (let k = 0; k < 16; k++) {
    const x0 = 110 + k * 15 + Math.round(hash(k, 1, 77) * 6), w = 13 + Math.round(hash(k, 2, 77) * 9), hgt = 26 + Math.round(hash(k, 3, 77) * 44), y1 = 152, y0 = y1 - hgt;
    rect(x0, y0, w, hgt, (x, y) => 0.05 + 0.04 * hash(x >> 2, y >> 2, k) + (((y - y0) % 9) === 0 ? -0.02 : 0) + (x === x0 ? 0.05 : 0), k % 3 ? M_STONE : M_UMBER);
    if (k % 2) poly([[x0 - 1, y0], [x0 + w / 2, y0 - 6 - (k % 3) * 2], [x0 + w + 1, y0]], 0.05, M_STONE);
    for (let j = 0; j < 3; j++) if (hash(k, j, 91) < 0.35) { const wx = x0 + 3 + Math.round(hash(k, j, 92) * (w - 6)), wy = y0 + 6 + j * 12; if (wy < y1 - 6) { rect(wx, wy, 2, 3, 0.85, M_LOOT, 1); lights.push({ x: wx + 1, y: wy + 1, r: 9, i: 0.22, c: WARM }); } }
  }
  // the plaza: wet flagstones going off to the warrens, darker joints, sheen
  for (let y = 152; y < H; y++) {
    const d = (y - 150) / (H - 150), row = Math.floor(Math.sqrt(d) * 14), rh = Math.floor(Math.pow((row + 1) / 14, 2) * (H - 150)) + 150;
    for (let x = 0; x < W; x++) {
      const col = Math.floor((x + row * 7) / (10 + row * 3)), joint = y === rh - 1 || ((x + row * 7) % (10 + row * 3)) === 0;
      put(x, y, joint ? 0.1 : 0.2 + 0.06 * hash(col, row, 13) + 0.05 * d + (fbm(x * 0.05, y * 0.12, 15) > 0.62 ? 0.06 : 0), M_STONE);
    }
  }
  // puddles: dark mirrors with a pale far rim; the heap's own at the steps' foot
  for (const [px, py, rx, ry] of [[232, 197, 36, 6], [150, 214, 24, 4], [300, 205, 22, 4], [70, 224, 30, 5], [196, 178, 14, 2.5]]) {
    ellipse(px, py, rx, ry, (x, y) => (y < py - ry * 0.45 ? 0.46 : 0.07 + 0.04 * hash(x >> 1, y, 21)) + (Math.abs(y - py) < 1 && hash(x, 3, 22) < 0.2 ? 0.25 : 0), M_STONE);
  }
  // the iron saint far off on her plinth: wings raised, head bowed, the gilded broken halo with its spark; candles
  const [sx, sy] = FL.saint;
  for (const [w, h, v] of [[24, 3, 0.3], [18, 3, 0.26], [12, 9, 0.22]]) { const yb = sy - (w === 24 ? 0 : w === 18 ? 3 : 6); rect(sx - w / 2, yb - h, w, h, (x) => v + 0.1 * clamp((sx - x) / w + 0.5), M_STONE); }
  const by = sy - 15;
  poly([[sx - 3, by], [sx + 3, by], [sx + 4, by - 20], [sx - 4, by - 20]], (x) => 0.3 + 0.12 * clamp((sx - x) / 4), M_STONE);   // her robe
  ellipse(sx + 1, by - 23, 2.4, 2.6, 0.36, M_STONE);   // her head, bowed
  for (const d of [-1, 1]) poly([[sx + d * 2, by - 18], [sx + d * 14, by - 38], [sx + d * 8, by - 16]], (x, y) => (d < 0 ? 0.42 : 0.26) - ((y & 1) ? 0.04 : 0), M_STONE);   // wings raised
  const flare = clamp(1 - Math.abs(ts - B0.spark - 0.15) / 0.3);
  brokenHalo(sx + 1, by - 27, 4, 0.75 + 0.2 * flare, M_UMBER, t, { emi: 1, bigSpark: flare > 0.3 });
  lights.push({ x: sx + 4, y: by - 30, r: 10 + 30 * flare, i: 0.25 + 1.2 * flare, c: [1.7, 0.35, 0.4] });
  for (let k = 0; k < 4; k++) { flame(sx - 9 + k * 6, sy - 1, t, k + 40, M_LOOT, 2); lights.push({ x: sx - 9 + k * 6, y: sy - 2, r: 8, i: 0.3, c: WARM }); }
  // the cathedral's front: ashlar, a buttress, the crimson glass above the door
  rect(0, 0, FL.stepX, FL.sill, (x, y) => 0.24 + 0.08 * hash(Math.floor((x + (Math.floor(y / 6) % 2) * 5) / 10), Math.floor(y / 6), 31) + ((y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0) ? -0.08 : 0) - 0.08 * clamp(x / FL.stepX), M_STONE);
  rect(FL.stepX - 8, 0, 8, FL.sill, (x) => 0.36 - (x - FL.stepX + 8) * 0.035, M_STONE);
  for (const gx of [40, 70]) { rect(gx, 6, 12, 22, 0.08, M_STONE); for (let y = 8; y < 26; y++) for (let x = gx + 1; x < gx + 11; x++) if (((x + y) % 5) && (y % 6)) put(x, y, 0.4 + 0.3 * hash(x, y, 33), M_DANGER, 1); poly([[gx, 6], [gx + 6, 0], [gx + 12, 6]], 0.08, M_STONE); }
  lights.push({ x: 61, y: 16, r: 36, i: 0.35, c: [1.6, 0.35, 0.4] });
  // the great doors: archivolts round a pointed arch, the broken halo gilt on the keystone; open, the leaves swing in
  // narrowing toward their jambs onto the dark, a crimson glow deep inside
  const open = ts < B0.doors ? 0 : ts < B0.shut - 0.4 ? clamp((ts - B0.doors) / B0.doorsSec) : clamp((B0.shut - ts) / 0.4) ** 1.5;
  const inArch = (x, y, hw) => { if (y >= FL.spring) return Math.abs(x + 0.5 - FL.dx) <= hw; const r0 = hw * 1.33, ox = x + 0.5 < FL.dx ? FL.dx + hw - r0 : FL.dx - hw + r0; return Math.abs(x + 0.5 - FL.dx) <= hw && Math.hypot(x + 0.5 - ox, y + 0.5 - FL.spring) <= r0; };   // a pointed arch: two arcs meeting at the apex
  for (let ring = 3; ring >= 0; ring--) {
    const hw = FL.dw + ring * 3;
    for (let y = FL.spring - Math.ceil(hw * 1.32); y < FL.sill; y++) for (let x = FL.dx - hw; x <= FL.dx + hw; x++) {
      if (!inArch(x, y, hw)) continue;
      put(x, y, ring === 0 ? 0.03 : 0.2 + ring * 0.08 + (x < FL.dx ? 0.06 : -0.04) + ((y & 3) === 0 ? -0.04 : 0), ring === 0 ? M_DUSK : M_STONE);
    }
  }
  if (open > 0) { ellipse(FL.dx, FL.sill - 22, 14 * open + 2, 18, (x, y) => 0.1 + 0.4 * clamp(1 - Math.hypot((x - FL.dx) / 14, (y - FL.sill + 22) / 18)), M_DANGER, 1); lights.push({ x: FL.dx, y: FL.sill - 24, r: 40, i: 0.6 * open, c: [1.6, 0.35, 0.4] }); }
  for (const side of [-1, 1]) {   // the leaves: iron-bound oak, narrowing toward the jamb as they swing in
    const jamb = FL.dx + side * FL.dw, w = Math.max(2, Math.round(FL.dw * (1 - open * 0.85)));
    for (let y = FL.spring - Math.ceil(FL.dw * 1.32); y < FL.sill; y++) for (let i = 0; i < w; i++) {
      const x = jamb - side * i - (side > 0 ? 0 : 0), u = i / FL.dw;
      if (!inArch(x, y, FL.dw)) continue;
      const band = (y - FL.apex) % 22 < 3, rivet = band && (i % 6 === 3);
      put(x, y, rivet ? 0.7 : band ? 0.42 - open * 0.1 : (side < 0 ? 0.34 : 0.26) - open * 0.12 + ((i % 5) === 0 ? -0.06 : 0), band ? M_STONE : M_UMBER);
    }
  }
  brokenHalo(FL.dx, FL.spring - Math.ceil((FL.dw + 9) * 1.32) - 5, 4, 0.92, M_UMBER, t, { emi: 1 });   // on the keystone
  // the lantern by the doors, its light running down the wet steps
  const lx = 104, ly = 76;
  line(lx - 6, ly - 8, lx, ly - 8, 0.3, M_STONE); line(lx, ly - 8, lx, ly - 5, 0.3, M_STONE);
  rect(lx - 3, ly - 5, 7, 9, 0.2, M_STONE); rect(lx - 2, ly - 4, 5, 6, (x, y) => 0.8 + 0.15 * hash(x, Math.floor(t * 9), 61), M_LOOT, 1);
  lights.push({ x: lx, y: ly - 1, r: 64, i: 0.85 + 0.08 * Math.sin(t * 9), c: WARM });
  // the landing and the steps: the zigzag top, the wet treads, the stone face down to the plaza
  const top = (x) => (x < FL.stepX ? FL.sill : FL.sill + FL.stepH * Math.min(5, Math.floor((x - FL.stepX) / FL.stepW) + 1));
  for (let x = 0; x < W; x++) {
    const y0 = top(x); if (x >= FL.stepX + FL.stepW * 5) break;
    for (let y = y0; y < FL.foot; y++) {
      const tread = y - y0 < 3, wet = tread && Math.abs(x - lx) < 7 + (y0 - FL.sill) * 0.6 && hash(x, y, 63) < 0.45;
      put(x, y, wet ? 0.9 : tread ? 0.42 - (y - y0) * 0.08 + 0.06 * hash(x, 1, 62) : 0.15 + 0.06 * hash(Math.floor(x / 9), Math.floor((y - y0) / 5), 64) + ((y - y0) % 5 === 3 ? -0.05 : 0), wet ? M_LOOT : M_STONE, wet ? 1 : 0);
    }
  }
  for (let k = 1; k <= 5; k++) { const x = FL.stepX + FL.stepW * (k - 1); for (let y = FL.sill + FL.stepH * (k - 1); y < FL.sill + FL.stepH * k; y++) put(x, y, 0.46, M_STONE); }   // the risers' lit edges
}

// where each hero is in the death screen (the carried, the tumbling, the heap): x, y and how to draw him
const FL_WHO = ['knight', 'rogue', 'mage', 'priest'];
function flSextonsAt(ts, B0) {   // the two Sextons: where they stand, their walk, their heave, their way back in
  const out = B0.out, step = 0.9, back = B0.back;
  const pos = (from, to) => (ts < out ? from : ts < out + step ? lerp(from, to, (ts - out) / step) : ts < back + 0.2 ? to : lerp(to, from, clamp((ts - back - 0.2) / 0.6)));
  const walk = (ts >= out && ts < out + step) || (ts >= back + 0.2 && ts < back + 0.8) ? ((ts - out) * 1.3) % 1 : null;
  const fade = ts < out - 0.2 ? 0 : ts < out + 0.25 ? clamp((ts - out + 0.2) / 0.45) : ts > back + 0.6 ? clamp(1 - (ts - back - 0.6) / 0.35) : 1;
  const dir = ts >= back ? -1 : 1, heave = ts >= B0.heave && ts < B0.heave + 0.6 ? clamp((ts - B0.heave) / 0.6) : 0;
  return [{ x: pos(54, 36), fy: Math.round(pos(FL.sill - 1, FL.sill + 2)), walk, fade, dir, heave: heave ? Math.min(1, heave * 1.4) : 0 },
    { x: pos(68, 100), fy: Math.round(pos(FL.sill - 1, FL.sill + 3)), walk: walk == null ? null : (walk + 0.5) % 1, fade, dir, heave: heave ? clamp(heave * 1.4 - 0.15) : 0 }];
}
function flRelease(B0, k) { return B0.heave + 0.18 + k * B0.bodyGap; }
let FL_SX = null;
function flScene(F, f, t, lights) {
  const ts = f.t, B0 = f.B;
  flSet(F, t, f, lights);
  // the Sextons and who they carry (A: Dutch near, Hixx far; B: Hudzor near, Arkbishop far), out of the dark doorway
  const SX = flSextonsAt(ts, B0);
  if (ts >= B0.out - 0.25 && SX[0].fade > 0) {
    const keepB = B, L = (FL_SX = FL_SX && FL_SX.w === W ? FL_SX : mkBuf(W, H, true));   // drawn on their own so they can fade out of the doors' dark
    clearFrame(L); bind(L);
    SX.forEach((s, j) => {
      const carry = [0, 1].map((n) => { const k = j * 2 + n; return ts < flRelease(B0, k) ? FL_WHO[k] : null; });
      flSexton(s.x, s.fy, { dir: s.dir, walk: s.walk, heave: s.heave, carry, t, tag: 31 + j * 4, lights: s.fade > 0.5 ? lights : null });
    });
    bind(keepB);
    for (let i = 0; i < W * H; i++) { if (!L.A[i]) continue; const x = i % W, y = (i / W) | 0; if (SX[0].fade < 1 && BAYER8[((y & 7) << 3) | (x & 7)] >= SX[0].fade) continue; F.V[i] = L.V[i]; F.M[i] = L.M[i]; F.E[i] = L.E[i]; F.T[i] = L.T[i]; F.A[i] = 1; }
  }
  // the four bodies: thrown off the shoulders, tumbling down the steps, landing in a heap in the puddle
  for (const k of [0, 1, 2, 3].sort((p, q) => FL.heap[p][1] - FL.heap[q][1] || (ts >= flRelease(B0, p) + B0.flySec ? -1 : 1))) {   // the heap back to front, the ones still in the air over it
    const r = flRelease(B0, k), land = r + B0.flySec, [hx, hy] = FL.heap[k];
    if (ts < r) continue;
    if (ts < land) {
      const q = (ts - r) / B0.flySec, s = SX[k >> 1], x0 = s.x + 10, y0 = s.fy - 58;
      const x = lerp(x0, hx, q), y = lerp(y0, hy - 10, q) - Math.sin(q * Math.PI) * 26 + q * q * 8;
      flBlit(FL_WHO[k], Math.round(x), Math.round(y), { rot: 1 + Math.min(2, Math.floor(q * 3)), tag: 40 + k, v: 0.78 });
    } else {
      flBlit(FL_WHO[k], hx, hy - 6, { rot: k === 2 ? 3 : 1, tag: 40 + k, v: 0.86 });
      const sq = (ts - land) / 0.3;
      if (sq < 1) for (let d = 0; d < 9; d++) { const an = Math.PI * (0.1 + 0.8 * d / 8), rr = 4 + sq * 14; put(Math.round(hx + Math.cos(an) * rr * 1.4), Math.round(hy - Math.sin(an) * rr * (1 - sq) - 2), 0.8 * (1 - sq), M_STONE, 1); }   // the splash
    }
  }
  // the spark: a crimson glint runs from the saint across the puddles to the heap; Dutch's gauntlet closes
  if (ts >= B0.spark) {
    const q = clamp((ts - B0.spark) / 0.45), [sx, sy] = FL.saint, [hx, hy] = FL.heap[0];
    for (let k = 0; k < 7; k++) { const qq = q - k * 0.03; if (qq <= 0 || qq >= 1) continue; const x = Math.round(lerp(sx, hx + 8, qq)), y = Math.round(lerp(sy + 2, hy + 1, qq) + Math.sin(qq * 9) * 1.2); put(x, y, 1 - k * 0.12, M_DANGER, 1); }
    if (q < 1) lights.push({ x: lerp(sx, hx + 8, q), y: lerp(sy, hy, q), r: 14, i: 0.9, c: [1.7, 0.35, 0.4] });
    const fist = ts >= B0.spark + 0.45, gx = hx + 20, gy = hy - 5;   // his gauntlet, open on the stone, then closed
    TAG = 40;
    if (fist) { rect(gx, gy, 3, 3, 0.62, M_STONE); put(gx + 1, gy - 1, 0.75, M_STONE); }
    else { rect(gx, gy + 1, 3, 2, 0.55, M_STONE); for (let i = 0; i < 3; i++) put(gx + 3 + (i % 2), gy - 1 + i, 0.6, M_STONE); }
    TAG = 0;
    if (q >= 1 && ts < B0.spark + 0.9) lights.push({ x: gx + 1, y: gy, r: 10, i: 0.6 * (1 - (ts - B0.spark - 0.45) / 0.45), c: [1.7, 0.35, 0.4] });
  }
}
// the title: carved capitals (Cinzel Black, crisp at its size), bone white shaded down the stone ramp, a void outline
// and a drop shadow; k: dithered in (0 to 1)
function flTitle(str, cx, y, k) {
  const M = typeMask(str, '17px cz', { ls: 1 }), x0 = Math.round(cx - M.w / 2), ramp = [P.s4, P.s5, P.s6, P.moon, P.pale];
  const top = M.pad, bot = M.h - M.pad;
  for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
    const q = j * M.w + i, X = x0 + i, Y = y + j;
    if (k < 1 && BAYER8[((Y & 7) << 3) | (X & 7)] >= k) continue;
    if (M.m[q]) putI(X, Y, rampI(ramp, 1 - (j - top) / Math.max(1, bot - top) * 0.85 + (M.din[q] < 1.5 && (i + j) % 2 ? 0.1 : 0), X, Y));
    else if (M.dout[q] <= 1.5) putI(X, Y, P.void);
    else if (j > 1 && i > 1 && M.m[(j - 2) * M.w + i - 1]) putI(X, Y, P.s1);   // the drop shadow
  }
}
/** The death screen, filling the battle area: returns its hits (a click skips, when it may). */
function screenFallen(ctx, f, t0) {
  const t = f.t + 3;   // its rain and flames run on the sequence's own clock (Esc holds them; a review video steps it)
  setRes(BA_W, GS_H); CX = 167;
  const F = buf('fallen', BA_W, GS_H); clearFrame(F); bind(F); MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0; CLIP = null;
  const lights = [], ts = f.t, B0 = f.B;
  flScene(F, f, t, lights);
  rainFx(F, t, 110);
  outline(F, 0.3);
  // the words (UI, over the rain): the title from B.title, the run's numbers from B.lines
  if (ts >= B0.title) flTitle('THE PARTY HAS FALLEN', W / 2, 20, clamp((ts - B0.title) / B0.titleSec));
  if (ts >= B0.lines) {
    const k = clamp((ts - B0.lines) / 0.4), lines = [`Fell on floor ${f.floor}`, `Unbanked lost: ${f.items} items · ${f.gold} g`, `Souls kept: ${f.souls}`];
    lines.forEach((s, n) => {
      const kk = clamp(k * 3 - n), y = 52 + n * 10, w = measure(s, 'tiny') + (n === 2 ? 9 : 0), x = Math.round(W / 2 - w / 2);
      if (kk <= 0) return;
      text(s, x, y, 'tiny', P.moon, { outline: P.void });
      if (n === 2) soulWisp(x + w - 6, y - 1);
      if (kk < 1) for (let j = y - 2; j < y + 9; j++) for (let i = x - 2; i < x + w + 2; i++) if (i >= 0 && i < W && j >= 0 && j < H && BAYER8[((j & 7) << 3) | (i & 7)] >= kk) F.I[j * W + i] = -1;
    });
  }
  // in from black (from B.black to B.screen) and out to it (from B.dark to B.town); a skip fades to black in half its time
  let veil = ts < B0.screen ? 1 - clamp((ts - B0.black) / (B0.screen - B0.black)) : ts > B0.dark ? clamp((ts - B0.dark) / (B0.town - B0.dark)) : 0;
  if (f.skip != null) veil = Math.max(veil, clamp((ts - f.skip) / (B0.skipSec / 2)));
  if (veil > 0) for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; if (veil * 1.02 > BAYER8[((y & 7) << 3) | (x & 7)]) F.I[i] = P.void; }
  const vs = VIEW.strength; VIEW.strength = 0.08;   // a calm dither, as the town's
  composeInto(ctx, F, { lights, ambient: [0.8, 0.84, 1.08], tint: 0.3, vig: 1 }, 0);
  VIEW.strength = vs;
  return f.first || ts < B0.skipAt || f.skip != null ? [] : [{ x: 0, y: 0, w: W, h: H, act: 'fallenSkip', arg: '', tip: '' }];
}
// a Soul's wisp (the side panel's) after the Souls line, small
function soulWisp(x, y) { spr(x, y, ['.mm.', 'mpm.', '.mmm', '..m.'], { m: P.arcane, p: P.moon }); }
/** Over the town as it fades in after the death screen, or after a skip: black dithering away. */
function fallenTownVeil(ctx, f) {
  const B0 = f.B, ts = f.t;
  const k = f.skip != null ? 1 - clamp((ts - f.skip - B0.skipSec / 2) / (B0.skipSec / 2)) : 1 - clamp((ts - B0.town) / (B0.end - B0.town));
  fallenVeil(ctx, k);
}
/** The death screen covers the battle area now (else the town shows, fading in). */
const fallenCovers = (f) => f.town && (f.skip != null ? f.t < f.skip + f.B.skipSec / 2 : f.t < f.B.town);
