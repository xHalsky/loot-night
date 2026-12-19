// ===========================================================================
// A HERO DOWN ON THE SKILL BAR (#235; docs/design/dungeon.md, "Downed and wipe"). Paweł's playtests: a downed hero's
// group read as a skill on cooldown or blocked, so he pressed dead Hixx's skills. Now the group dies with him and
// overrides every other state: no icons, void wells, DOWN in crimson across the two skill wells, the ultimate's frame
// gone black copper with its gem out, the HP tube empty with a crimson cap, the rail over it dark; never a cooldown
// sweep, a combo or answer glow, a queued tick, an autocast loop or the blocked plate (it isn't the blocked style
// either: that dithers the bar and writes on a plate). The portrait: Paweł's call (b), behind st.tomb: greyscale in
// the desk's Graphite with a tombstone over its lower right; without it, the old void checker.
//   His death (DOWN_FX.fall, 1.2 s): the portrait flashes crimson, the icons break into 3 px chunks that drop to the
//   wells' floors and heap (the enemies' crumble, corpses.js), then dither out; the tombstone drops in, the frame and
//   the rail go dark, DOWN comes up. A revive sweeps the group alight again from the left (DOWN_FX.rise).
// ===========================================================================
// the tombstone, 7 x 8: a rounded headstone, lit from the upper left, a cross cut into it
const TOMB = ['..vvv..', '.v555v.', 'v55255v', 'v52225v', 'v55254v', 'v55544v', 'v44444v', 'vvvvvvv'];
const TOMB_INK = { v: 'void', 5: 'gr5', 4: 'gr4', 2: 'gr2' };
const GREYS = [P.void, P.gr1, P.gr2, P.gr3, P.gr4, P.gr5, P.gr6];
// a palette index as one of the Graphite greys, by its lightness (a touch darker: he's dead)
function grOf(idx, k = 0.88) {
  const L = PAL_LAB[idx][0] * k;
  let best = GREYS[0], bd = 9;
  for (const g of GREYS) { const d = Math.abs(PAL_LAB[g][0] - L); if (d < bd) { bd = d; best = g; } }
  return best;
}
function flashOf(idx) { const L = PAL_LAB[idx][0]; return L < 0.08 ? P.void : L < 0.36 ? P.wine : L < 0.64 ? P.crimson : P.d6; }

// his portrait, dead. age: seconds into his death (Infinity at rest); tomb: Paweł's call (b)
function portraitDown(kind, x, y, age, tomb) {
  const F = DOWN_FX_PAGE;
  portrait(kind, x, y, { selected: false, noShadow: false });
  const art = (fn) => { for (let j = y + 2; j < y + 22; j++) for (let i = x + 2; i < x + 20; i++) { const p = j * W + i; if (B.I[p] >= 0) putI(i, j, fn(B.I[p])); } };
  if (age < F.flash) { art(flashOf); return; }   // the instant he falls: crimson
  if (!tomb) { for (let j = y + 2; j < y + 22; j++) for (let i = x + 2; i < x + 20; i++) if ((i + j) & 1) putI(i, j, P.void); return; }   // the old look (a void checker)
  art((idx) => grOf(idx));
  // the class colour's outline goes grey with him
  for (let i = x + 2; i < x + 20; i++) { putI(i, y + 1, P.gr3); putI(i, y + 22, P.gr3); }   // B1 (#351): the ring is 1 px, hugging the art
  for (let j = y + 2; j < y + 22; j++) { putI(x + 1, j, P.gr3); putI(x + 20, j, P.gr3); }
  // the tombstone drops onto its lower right
  const q = clamp((age - F.tombIn) / F.tombSec);
  if (q <= 0) return;
  const ty = y + 14 - Math.round(7 * (1 - q * q));
  sprite(x + 14, ty, TOMB, TOMB_INK);
}

// an icon breaking: drawn as it stood, read back, then its 3 px chunks drop to the well's floor and heap (staggered,
// a little apart), and from DOWN_FX.word the heap dithers out (every random is a hash of the well's seed)
function iconCrumble(wx, wy, sk, age, seed) {
  const x0 = wx + 1, y0 = wy + 1, w = 13, h = 16;
  CLIP = [x0, y0, x0 + w, y0 + h];
  skillTile(x0, y0, w, h, SKILL_CLASS[sk]); sprite(x0, y0, SKILL_ICON[sk]);
  const px = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y0 + j) * W + x0 + i;
    px.push(i, j, B.I[p], B.V[p], B.M[p], B.E[p], B.A[p], B.X ? B.X[p] : 0, B.G[p]);
  }
  rectI(x0, y0, w, h, P.void);
  const out = clamp((age - DOWN_FX_PAGE.word) / 0.45);
  for (let q = 0; q < px.length; q += 9) {
    const i = px[q], j = px[q + 1], ci = (i / 3) | 0, cj = (j / 3) | 0;
    const h1 = hash(ci, cj, seed), h2 = hash(ci, cj, seed + 7), h3 = hash(ci, cj, seed + 13);
    if (px[q + 2] === P.void || (px[q + 2] < 0 && !px[q + 6])) continue;
    const start = 0.02 + 0.16 * h1 + 0.05 * (1 - cj / 5), tau = Math.max(0, age - start);   // the high pieces a little first
    const bottom = cj * 3 + 2, land = h - 1 - Math.floor(h2 * 4);
    const drop = Math.min(0.5 * 620 * tau * tau, Math.max(0, land - bottom)), side = (h3 - 0.5) * 3 * Math.min(1, tau / 0.3);
    const X = x0 + i + Math.round(side), Y = y0 + j + Math.round(drop);
    if (out > 0 && BAYER8[((Y & 7) << 3) | (X & 7)] < out) continue;
    if (X < x0 || Y < y0 || X >= x0 + w || Y >= y0 + h) continue;
    const p = Y * W + X;
    B.I[p] = px[q + 2];
    if (px[q + 2] < 0) { B.V[p] = px[q + 3]; B.M[p] = px[q + 4]; B.E[p] = px[q + 5]; B.A[p] = px[q + 6]; if (B.X) B.X[p] = px[q + 7]; B.G[p] = px[q + 8]; B.T[p] = 0; B.DX[p] = 0; }
  }
  CLIP = null;
}

// the whole group, dead. gx0: where it stands (the rail's span); x: where it is drawn (a press shakes it 1 px)
function downGroup(n, gx0, x, y0, hero, dn, st, t) {
  const F = DOWN_FX_PAGE, age = dn.fell == null ? Infinity : dn.fell;
  const dark = clamp((age - F.dark) / 0.2);
  // the rail over him goes dark (and its stud at the bar's end, for the first and the last group)
  if (dark > 0) {
    for (let i = gx0 - 2; i < gx0 + 78; i++) { putU(i, y0 + 1, lerp(0.86, 0.3, dark) + 0.04 * (GR(i, y0) - 0.5)); putU(i, y0 + 2, lerp(0.52, 0.16, dark)); }
    const bx = n === 0 ? 3 : n === 3 ? W - 7 : null;
    if (bx != null) for (let j = y0; j < y0 + 4; j++) for (let i = bx; i < bx + 4; i++) { const d = Math.hypot(i + 0.5 - bx - 2, j + 0.5 - y0 - 2) / 2; if (d <= 1.07) putU(i, j, d > 0.8 ? 0.02 : 0.1 + 0.08 * (1 - d)); }
  }
  portraitDown(hero.id, x, y0 + 3, age, st.tomb);
  // the HP tube: empty, a crimson cap on its floor
  for (let j = y0 + 3; j < y0 + 26; j++) for (let i = x + 22; i < x + 26; i++) {
    if (i === x + 22 || j === y0 + 3) { putU(i, j, 0, M_DUSK); continue; }
    if (i === x + 25 || j === y0 + 25) { putU(i, j, 0.36); continue; }
    putU(i, j, 0.04, M_DUSK);
  }
  putI(x + 23, y0 + 24, P.crimson); putI(x + 24, y0 + 24, P.crimson);
  // the wells: void, the icons gone (crumbling while he dies)
  hero.skills.forEach((sk, k) => {
    const wx = x + 28 + k * 16, wy = y0 + 6, ult = k === 2, key = hero.keys[k];
    if (st && st.sockets && st.sockets[hero.id] && st.sockets[hero.id][k]) { socketSlot(wx, wy); return; }   // a slot not on tonight stays a socket (stage layouts §4)
    wellU(wx, wy, 15, 18, { v: 0.02 });
    rectI(wx + 1, wy + 1, 13, 16, P.void);
    if (age < F.fall) iconCrumble(wx, wy, sk, age, 2351 + k * 31 + n * 7);
    if (ult) {   // its frame black copper, the gem out (copper while it dies)
      const fc = dark >= 1 ? P.u2 : P.copper, sc = dark >= 1 ? P.u3 : P.gold, mx = wx + 7;
      frameI(wx - 1, wy - 1, 17, 20, P.void); frameI(wx, wy, 15, 18, fc);
      for (const [cx, cy] of [[wx, wy], [wx + 14, wy], [wx, wy + 17], [wx + 14, wy + 17]]) putI(cx, cy, sc);
      rectI(mx - 3, wy - 1, 7, 1, fc); rectI(mx - 2, wy - 2, 5, 1, fc); rectI(mx - 1, wy - 3, 3, 1, fc); putI(mx, wy - 4, sc);
      const gem = age < F.dark ? (Math.floor(age * 30) % 3 ? P.crimson : P.wine) : P.void;   // flickering out
      putI(mx, wy - 2, gem); putI(mx - 1, wy - 1, P.void); putI(mx + 1, wy - 1, P.void); putI(mx, wy - 1, P.void);
      rectI(wx + 1, wy + 12, 7, 6, dark >= 1 ? P.u1 : P.u2); rectI(wx + 1, wy + 12, 7, 1, dark >= 1 ? P.u2 : P.u3);
      text(key, wx + 2, wy + 13, 'tiny', P.u4);
    } else { rectI(wx + 1, wy + 13, 6, 5, P.void); text(key, wx + 2, wy + 13, 'tiny', P.u3); }
  });
  // DOWN across the two skill wells: wine as it comes up, then crimson
  if (age >= F.word) text('DOWN', x + 44, y0 + 10, 'tiny', age < F.word + 0.15 ? P.wine : P.crimson, { align: 'c', outline: P.void });
}

// a revive: the live group is drawn; the dead one stays right of a sweep that crosses it, a glint on the sweep
function riseOver(n, gx0, x, y0, hero, rk, st, t) {
  const k = clamp(rk / DOWN_FX_PAGE.rise), sx = gx0 - 1 + Math.round(79 * k * k * (3 - 2 * k));
  CLIP = [sx, y0, gx0 + 78, y0 + 26];
  downGroup(n, gx0, x, y0, hero, { fell: null }, st, t);
  CLIP = null;
  for (let j = y0 + 3; j < y0 + 26; j++) { if ((j + sx) & 1) putI(sx, j, P.pale); putI(sx - 1, j, (j & 1) ? P.moon : P.pale); }
}
// a dead hero's key pressed: his card over his group (by the mouse, the tooltip says the same)
function downCard(n, lines) {
  const w = Math.max(...lines.map(([, s]) => measure(s, 'tiny'))) + 14;
  let h = 8; for (const [k, s] of lines) h += tipLineH(k, s, w);
  const gx = [6, 88, 170, 252][n], x = clamp(Math.round(gx + 38 - w / 2), 2, W - w - 2), y = BAR_Y - h - 3;
  tipCard(x, y, w, lines.map(([k, s]) => [k, s, null]));
}
// the shake: 1 px each way, twice
function downShake(deny) {
  if (deny == null) return 0;
  const s = Math.floor(deny / DOWN_FX_PAGE.shake);
  return s < 4 ? (s & 1 ? -1 : 1) : 0;
}
// the game's DOWN_FX (facade sets it from tuning at start); these are the page's own until then
let DOWN_FX_PAGE = { fall: 1.2, flash: 0.1, tombIn: 0.15, tombSec: 0.2, dark: 0.25, word: 0.6, shake: 0.06, rise: 0.6 };
