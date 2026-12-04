// ===========================================================================
// A WIPED PARTY LIES DOWN (D1; claude/loot-night-down-pose.md, docs/design/dungeon.md "Downed and wipe"). A hero down
// while the party lives only kneels, dark (he can be revived; dungeon.js draws that with the standing figure); when the
// last one dies, every body goes over and lies here through the wipe's hold. Art only: nothing here is read by a rule.
//
// Not a standing frame turned over: each body is its own drawing, from a spine that goes over (k 0 to 1: 0 kneeling,
// 1 lying), the shapes laid out in the spine's own frame (u up the spine from the hip, v toward his front) and
// rasterised on the grid every frame, so every pixel is a palette pixel and nothing is scaled or rotated as a bitmap.
// At his slot on the lane's ground line (fy), about 40 px wide and 16 tall (the slots are 31 to 39 px apart).
//   Dutch (knight)     forward onto his shield, head right toward the enemy (Paweł), the helm on its cheek, the sword
//                      arm flung out ahead, the sword beside him, the cape over his back
//   Hixx (rogue)       back, curled, the hood over his face, the cloak spread under and behind him, one dagger still in
//                      his hand, the other skidded off
//   Hudzor (mage)      face down, head left, one arm out, the mantle and the robe spread, his grimoire (the standing
//                      figure has no staff) open on the ground ahead of him on its slack chain
//   Arkbishop (healer) on his back, head left, the mitre askew, the robe in a fan, the icon pole along him, the censer
//                      rolled off
// The pose's own light is the living tones; the dead tone is the caller's (live.js darkens his pixels over the fall).
// Draw order inside each body: far limbs first, worn and held things after what they sit on (the 2026-11-19 rule),
// checked in every frame of the fall.
// ===========================================================================
const DP_E = (q) => q * q * (3 - 2 * q);

// the spine's frame: hip (hx, hy), the spine leaning back by a (0 upright, PI/2 lying head left, -PI/2 head right); flip
// -1 turns his front the other way
function dpFrame(hx, hy, a, flip = 1) {
  const ux = -Math.sin(a), uy = -Math.cos(a), vx = Math.cos(a) * flip, vy = -Math.sin(a) * flip;
  return { to: (u, v) => [hx + ux * u + vx * v, hy + uy * u + vy * v], un: (x, y) => [(x - hx) * ux + (y - hy) * uy, (x - hx) * vx + (y - hy) * vy] };
}
// a polygon given in a frame's own (u, v); its value may be a function of them
function dpPoly(F, pts, v, mat, emi) {
  poly(pts.map(([u, w]) => F.to(u, w)), typeof v === 'function' ? (x, y) => { const [u, w] = F.un(x + 0.5, y + 0.5); return v(u, w); } : v, mat, emi);
}
function dpLine(F, a, b, v, mat, emi) { const A = F.to(a[0], a[1]), B = F.to(b[0], b[1]); line(A[0], A[1], B[0], B[1], v, mat, emi); }
function dpLimb(A, B, w0, w1, lo, hi, mat) { limb(A[0], A[1], B[0], B[1], w0, w1, lo, hi, mat); }
const dpMix = (A, B, e) => A.map((v, i) => lerp(v, B[i], e));
// gear: in his hand while he falls, then it clatters to where it lies (a hop and a slide)
function dpGear(P, held, rest) {
  if (P.k < 1) return held(P.k);
  const q = clamp(P.since / P.clatter), h = held(1), hop = -3 * Math.sin(Math.PI * q), e = DP_E(q);
  return h.map((v, i) => lerp(v, rest[i], e) + (i % 2 ? hop : 0));
}
// a straight weapon or pole from (x0, y0) to (x1, y1)
function dpSword(g, big = true) {
  const [x0, y0, x1, y1] = g, L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, gl = big ? 7 : 4;
  for (let k = 0; k < gl; k++) put(x0 + ux * k, y0 + uy * k, k % 2 ? 0.34 : 0.2, M_UMBER);
  const gx = x0 + ux * gl, gy = y0 + uy * gl, w = big ? 3 : 2;
  line(gx - nx * w, gy - ny * w, gx + nx * w, gy + ny * w, 0.7, M_UMBER);
  limb(gx + ux, gy + uy, x1, y1, big ? 2.6 : 2, 0.8, 0.5, 0.98, M_STONE);
  if (big) line(gx + ux * 2, gy + uy * 2, x0 + ux * (L - 4), y0 + uy * (L - 4), 0.26, M_STONE);
  put(x0 - ux, y0 - uy, 0.8, M_UMBER);
}
// the dust of the landing: a few grey puffs round the hip, rising and thinning (not tagged: the dead tone leaves it)
function dpDust(P, cx, fy) {
  if (P.mode !== 'lie' && P.mode !== 'fall') return;
  const q = P.since / P.dustSec; if (q < 0 || q >= 1) return;
  for (let n = 0; n < 9; n++) {
    const h1 = hash(n, 3, 11), h2 = hash(n, 5, 13), x = cx - 14 + n * 3.4 + (h1 - 0.5) * 3 + (n < 4 ? -q * 3 : q * 3), y = fy - 1 - q * (2 + 3 * h2), r = 1 + q * 1.4;
    if (BAYER8[((Math.round(y) & 7) << 3) | (Math.round(x) & 7)] > (1 - q) * 1.2) continue;
    ellipse(x, y, r, r * 0.7, 0.6 - 0.3 * q, M_STONE, 1);
  }
}
// ------------------------------------------------------------------ Dutch
// Forward onto his shield (Paweł: the front man falls toward the enemy): from his knees he pitches forward, the shield
// arm going down under him, and lies face down on the kite shield, head right, its rim showing under his chest; the helm
// tipped on its cheek, the sword arm flung out ahead, the sword fallen beside him; the cape over his back.
function dpKnight(cx, fy, P) {
  const k = P.k, e = DP_E(k), a = -e * 1.5708, H = [lerp(cx + 1, cx - 6, e), lerp(fy - 16, fy - 9, e)], F = dpFrame(H[0], H[1], a), fl = 1 - e;
  const nK = [lerp(cx + 7, cx - 12, e), lerp(fy - 13, fy - 4, e)], nA = [lerp(cx + 8, cx - 19, e), lerp(fy - 3, fy - 3, e)];
  const fK = [lerp(cx - 5, cx - 11, e), lerp(fy - 13, fy - 7, e)], fA = [lerp(cx - 8, cx - 20, e), lerp(fy - 3, fy - 6, e)];
  const leg = (K, A, d, hxo) => {
    limb(H[0] + hxo, H[1], K[0], K[1], 6, 4.6, 0.22 * d, 0.62 * d); limb(K[0], K[1], A[0], A[1], 5.2, 4, 0.24 * d, 0.72 * d);
    ellipse(K[0] + 0.3, K[1] + 0.5, 2.8, 2.1, (x, y) => (0.35 + 0.6 * clamp(1 - Math.hypot(x - K[0] - 1, y - K[1]) / 2.5)) * d, M_STONE);
    // the sabaton: toes forward while he kneels, toes down (sole up, heel to the sky) once he lies
    const tx = lerp(6, -1, e), ty = lerp(0, 2, e);
    poly([[A[0] - 2, A[1] - 1], [A[0] + 2, A[1] - 1], [A[0] + 1 + tx, A[1] + 2 + ty], [A[0] - 3 + tx * 0.3, A[1] + 3 + ty]], (x) => (0.28 + 0.36 * clamp((x - A[0] + 2) / 9)) * d, M_STONE);
  };
  // the kite shield: on the forearm while he is up, going down under him, lying flat with its rim showing under his chest
  const sc = [lerp(cx + 17, cx + 7, e), lerp(fy - 17, fy - 1, e)], sw = lerp(24, 26, e), sh = lerp(32, 5, e);
  const shield = () => {
    const x0 = sc[0] - sw / 2, x1 = sc[0] + sw / 2, y0 = sc[1] - sh / 2, tip = sc[1] + sh / 2, y1 = sc[1] + sh * 0.18, mid = sc[0];
    const heater = (o) => [[x0 + o, y0 + 2 * sh / 32 + o * 0.5], [mid, y0 + o * 0.5], [x1 - o, y0 + 2 * sh / 32 + o * 0.5], [x1 - o, y1], [mid + 0.5, tip - o * 0.8], [x0 + o, y1]];
    poly(heater(0), (x) => 0.5 + 0.45 * clamp((x - x0) / (x1 - x0)), M_UMBER);
    if (sh > 7) poly(heater(1.5 * fl + 1), (x, y) => 0.18 + 0.32 * Math.sin(clamp((x - x0) / (x1 - x0)) * Math.PI * 0.85 + 0.2) - (hash(x, y, 9) > 0.93 ? 0.08 : 0), M_DUSK);
    else line(x0 + 1, sc[1], x1 - 1, sc[1], 0.28, M_DUSK);
  };
  shield();   // under him from the moment it leaves the front: he falls onto it
  leg(fK, fA, 0.8, -1);
  // the torso, front toward the ground: breastplate (its lit side now his back), tassets, the belt
  dpPoly(F, [[-1, -3], [-1, 5], [4, 5], [8, 7], [14, 7], [17, 5], [17, -2], [11, -3.5], [4, -3]], (u, v) => (0.3 + 0.6 * clamp((3 - v) / 10)) * (1 - 0.2 * clamp(u / 17)), M_STONE);
  dpPoly(F, [[-3, -0.5], [-3, 5.5], [3.5, 6], [3.5, -0.5]], (u, v) => 0.3 + 0.4 * clamp((5 - v) / 6), M_STONE);
  dpPoly(F, [[3.5, -3], [3.5, 5.5], [5, 5.5], [5, -3]], 0.26, M_UMBER); dpLine(F, [4, -3], [4, 0], 0.88, M_UMBER);
  dpLine(F, [9, -3], [9, 6.5], 0.1, M_STONE);
  dpPoly(F, [[16, -2], [16, 4.5], [19, 4], [19, -1.5]], (u, v) => 0.22 + 0.3 * clamp((4 - v) / 6), M_STONE);   // the gorget
  leg(nK, nA, 1, 1);
  // the cape: over his back, slid down his side to the ground behind him
  dpPoly(F, [[2, -3], [16, -3.5], [18, -5], [12, -6.5], [6, -5.5], [1, -6], [-4, lerp(-4, 2, e)], [-6, lerp(-2, 6, e)]], (u, v) => 0.1 + 0.14 * clamp((u + 6) / 22) - (((u + v) | 0) % 4 === 0 ? 0.03 : 0), M_DUSK);
  // the helm: on its cheek on the ground ahead, tipped, the plume flopped back over his shoulders
  const Hc = F.to(22, lerp(1, 3, e)), hf = dpFrame(Hc[0], Hc[1], a - 0.35 * e);
  dpPoly(hf, [[-5, -4], [-7, -7], [-2, -10], [4, -9], [6, -6]], (u, v) => 0.16 + 0.3 * clamp((u + 6) / 12), M_DUSK);
  dpPoly(hf, [[-5, -4], [-5, 4], [0, 5.5], [5, 5], [7, 3], [7, -3], [3, -4.5]], (u, v) => (0.3 + 0.6 * clamp((4 - v) / 9)) * (1 - 0.3 * clamp((5 - u) / 10)), M_STONE);
  dpLine(hf, [2, 0], [2, 5.5], 0.02, M_STONE); dpLine(hf, [6, -2], [6, 1], 0.92, M_UMBER);
  // the sword arm, flung out ahead along the ground; the pauldron on top
  const S = F.to(15, -1), El = F.to(lerp(14, 20, e), lerp(-9, 4, e)), W = F.to(lerp(10, 26, e), lerp(-14, 6.5, e));
  dpLimb(S, El, 4.2, 3.6, 0.26, 0.68, M_STONE); dpLimb(El, W, 3.6, 3.2, 0.3, 0.74, M_STONE);
  ellipse(W[0] + 0.5, W[1] + 0.5, 2.1, 2.1, (x) => 0.42 + 0.3 * clamp((x - W[0] + 2) / 4), M_STONE);
  const pa = F.to(15.5, -2); ellipse(pa[0], pa[1], 4.2, 3.4, (x, y) => 0.55 + 0.4 * clamp((pa[1] + 3 - y) / 6) - (((x + y) & 3) === 0 ? 0.08 : 0), M_STONE); put(pa[0] - 1, pa[1] - 2, 0.98, M_STONE);
  // the sword: out of his hand as it hits the ground, lying beside him
  const held = (kk) => { const e2 = DP_E(kk), f2 = dpFrame(lerp(cx + 1, cx - 6, e2), lerp(fy - 16, fy - 9, e2), -e2 * 1.5708), g = f2.to(lerp(10, 26, e2), lerp(-14, 6.5, e2)); return [g[0], g[1], g[0] + lerp(6, 22, e2), g[1] + lerp(-20, -1, e2)]; };
  dpSword(dpGear(P, held, [cx - 6, fy + 2, cx + 18, fy + 1]));
  FX.sun = null;
}

// ------------------------------------------------------------------ Hixx
function dpRogue(cx, fy, P) {
  const k = P.k, e = DP_E(k), a = e * 1.5708, H = [cx + 3 + 2 * e, fy - 24 + 19 * e], F = dpFrame(H[0], H[1], a), fl = 1 - e;
  const M = F.to(8.5, 0), F2 = dpFrame(M[0], M[1], a + 0.45 * e);   // a curled spine: the upper half tips toward his knees
  const CL = M_DUSK, LE = M_UMBER;
  // the cloak: under and behind him, spread on the ground
  dpPoly(F, [[-4, -3], [14, -3], [19, -9], [13, -11], [9, -8], [5, -13], [0, -9], [-5, -12]], (u, v) => 0.05 + 0.19 * clamp((u + 5) / 22) - (((u + v) | 0) % 3 === 0 ? 0.03 : 0), CL);
  // legs, drawn up: thigh toward the chest, shin back to a boot on the ground
  const nK = [lerp(cx + 6, cx + 2, e), lerp(fy - 15, fy - 13, e)], nA = [lerp(cx + 8, cx + 8, e), lerp(fy - 3, fy - 2, e)];
  const fK = [lerp(cx - 4, cx + 5, e), lerp(fy - 15, fy - 9, e)], fA = [lerp(cx - 6, cx + 11, e), lerp(fy - 3, fy - 1, e)];
  const leg = (K, A, d) => {
    limb(H[0], H[1], K[0], K[1], 6, 4.6, 0.1 * d, 0.3 * d, LE); limb(K[0], K[1] + 1, A[0], A[1] - 1, 4.6, 3.6, 0.12 * d, 0.34 * d, LE);
    poly([[A[0] - 2, A[1] - 2], [A[0] + 2, A[1] - 2], [A[0] + 5, fy - 1], [A[0] + 5, fy], [A[0] - 2, fy]], (x) => (0.14 + 0.2 * clamp((x - A[0] + 2) / 7)) * d, LE);
    put(K[0], K[1], 0.5 * d, M_STONE);
  };
  leg(fK, fA, 0.8);
  // the torso: black leathers and straps, the tabard's gold hem, the wine scarf
  dpPoly(F, [[-2, -4], [-2, 4.5], [9, 5], [9, -4]], (u, v) => 0.1 + 0.2 * clamp((v + 4) / 9), CL);
  dpPoly(F2, [[0, -4.5], [0, 4.5], [8, 4], [9, -3]], (u, v) => 0.1 + 0.2 * clamp((v + 4) / 9), CL);
  dpLine(F, [1, -3], [7, 4], 0.34, LE); dpLine(F, [7, -3], [1, 4], 0.34, LE);
  dpLine(F, [-2, 4.6], [3, 5], 0.62, M_LOOT);
  leg(nK, nA, 1);
  dpPoly(F2, [[7, -4], [7, 4], [9.5, 3.5], [9.5, -3]], 0.26, M_DANGER);
  // the far dagger: in his far hand while he falls, then skidded off a few px
  const heldB = (kk) => { const e2 = DP_E(kk), f2 = dpFrame(cx + 3 + 2 * e2, fy - 24 + 19 * e2, e2 * 1.5708), g = f2.to(12, -5 - 6 * (1 - e2)), u = f2.to(0, 0), w = f2.to(-0.9, -0.4); return [g[0], g[1], g[0] + (w[0] - u[0]) * 13, g[1] + (w[1] - u[1]) * 13]; };
  const gb = dpGear(P, heldB, [cx + 14, fy + 2, cx + 25, fy + 1]);
  dpSword(gb, false);
  // the hood, over his face: a deep hollow, no eyes
  const Hc = F2.to(12.5, 1), hf = dpFrame(Hc[0], Hc[1], a + 0.45 * e);
  dpPoly(hf, [[-5, -4.5], [-5, 4.5], [0, 5.5], [4, 4.5], [6, 0], [4, -5], [-1, -6]], (u, v) => 0.12 + 0.3 * clamp((v + 5) / 10) - (u < -2 ? 0.05 : 0), CL);
  dpPoly(hf, [[-1, -1], [-1, 5], [3, 4.5], [4, 1], [2, -1]], 0.0, CL);
  dpLine(hf, [-4, -4], [4, -5], 0.46, CL);
  // the near arm, folded to his chest with the dagger still in the fist
  const Sh = F2.to(6, 4), El = F2.to(1, 7.5 + 5 * fl), Fi = F2.to(6, 6.5 + 6 * fl);
  dpLimb(Sh, El, 3.6, 3, 0.14, 0.4, LE); dpLimb(El, Fi, 3, 2.6, 0.16, 0.44, LE);
  ellipse(Fi[0] + 0.5, Fi[1] + 0.5, 1.7, 1.7, 0.42, LE);
  const tp = F2.to(-9, 7 + 6 * fl);
  dpSword([Fi[0], Fi[1], tp[0], tp[1]], false);
  FX.eyes = null;
}

// ------------------------------------------------------------------ Hudzor
function dpMage(cx, fy, P) {
  const k = P.k, e = DP_E(k), a = e * 1.5708, H = [cx + 2 + 2 * e, fy - 16 + 11 * e], flip = k >= 0.65 ? -1 : 1, F = dpFrame(H[0], H[1], a, flip), fl = 1 - e;
  const front = flip > 0;
  const K6 = [[cx - 5, fy - 16], [cx - 1, fy - 17], [cx + 4, fy - 16], [cx + 9, fy - 1], [cx - 2, fy + 1], [cx - 12, fy - 1]];
  const L6 = [[cx + 3, fy - 9], [cx + 9, fy - 11], [cx + 14, fy - 9], [cx + 22, fy - 1], [cx + 13, fy + 1], [cx + 3, fy - 1]];
  const R = K6.map((p, i) => dpMix(p, L6[i], e));
  // the robe, long, spread over his legs; its hem trimmed
  poly(R, (x, y) => 0.4 + 0.3 * Math.sin(clamp((x - R[0][0]) / (R[3][0] - R[0][0] || 1)) * Math.PI) - (((x + 40) % 4 === 0) ? 0.07 : 0), M_DUSK);
  line(R[2][0], R[2][1], R[4][0], R[4][1], 0.58, M_UMBER); line(R[4][0], R[4][1], R[5][0], R[5][1], 0.62, M_UMBER);
  line(R[1][0] + 2, R[1][1] + 2, R[4][0] - 3, R[4][1] - 1, 0.5, M_DUSK);
  // the mantle and the body: trim at the edge, the belt
  dpPoly(F, [[-1, -5], [-1, 5], [4, 5.5], [14, 5.5], [16, 3], [16, -4], [8, -5.5]], (u, v) => (front ? 0.34 + 0.26 * clamp((v + 5) / 10) : 0.3 + 0.24 * clamp((-v + 5) / 10)) , M_DUSK);
  dpLine(F, [14, front ? 5.5 : -5.5], [3, front ? 5.5 : -5.5], 0.66, M_UMBER);
  dpPoly(F, [[2, -4], [2, 4], [4, 4], [4, -4]], 0.32, M_UMBER);
  dpLine(F, [3, -4], [3, 4], 0.62, M_UMBER);
  if (!front) { dpLine(F, [15, -4], [15, 4], 0.7, M_UMBER); dpLine(F, [10, -4.5], [6, 4.5], 0.08, M_DUSK); }
  // the collar and the deep pointed hood, in shadow
  const Hc = F.to(21, front ? 1 : 0.5), hf = dpFrame(Hc[0], Hc[1], a + (front ? 0.2 : -0.1) * e, flip);
  dpPoly(hf, [[-5, -4.5], [-5, 4.5], [-1, 5.5], [4, 5], [6, 3], [6, -3], [2, -5]], (u, v) => 0.36 + 0.26 * clamp((u + 5) / 11), M_DUSK);
  dpPoly(hf, [[-6, -2], [-6, 3], [-12, 1.5]], 0.4, M_DUSK);   // the hood's point, dragging back
  if (front) { dpPoly(hf, [[0, 0], [0, 5], [5, 4.5], [5, 0.5]], 0.36, M_UMBER); put(...hf.to(2, 4).map(Math.round), 1, M_MAGIC, 1); }
  else dpLine(hf, [4, -4], [-4, -4], 0.5, M_UMBER);
  // the arm: out ahead of his head, the hand open on the ground
  const Sh = F.to(14.5, front ? 5 : -5), El = F.to(19, front ? 8 + 5 * fl : -6.5), Wr = F.to(25, front ? 8 + 6 * fl : -7.5);
  dpLimb(Sh, El, 4, 3.4, 0.22, 0.5, M_DUSK); dpLimb(El, Wr, 3.4, 2.8, 0.34, 0.74, M_UMBER);
  put(Wr[0] - 2, Wr[1], 0.7, M_UMBER); put(Wr[0] - 2, Wr[1] + 1, 0.6, M_UMBER); put(Wr[0] - 1, Wr[1] - 1, 0.74, M_UMBER);
  // the grimoire: open at his belt on its chain while he falls, then on the ground ahead of his hand
  const heldBk = (kk) => { const e2 = DP_E(kk), g = [cx + 6 + 3 * e2, lerp(fy - 17, fy - 4, e2)]; return [g[0], g[1], g[0] + 12, g[1] - 1]; };
  const bk = dpGear(P, heldBk, [cx - 22, fy, cx - 10, fy - 1]);
  const bx = bk[0], by = bk[1];
  for (let kk = 0; kk <= 7; kk++) { const q = kk / 7, x = lerp(H[0], bx + 6, q), y = lerp(H[1] - 1, by + 1, q) + Math.sin(q * Math.PI) * 3 * e; put(x, y, kk % 2 ? 0.8 : 0.45, M_STONE); }
  poly([[bx, by + 2], [bx + 12, by], [bx + 12, by + 3], [bx, by + 5]], 0.28, M_UMBER);
  poly([[bx + 1, by + 1], [bx + 6, by - 2], [bx + 6, by + 2], [bx + 1, by + 4]], 0.95, M_UMBER, 1);
  poly([[bx + 6, by - 2], [bx + 11, by - 3], [bx + 11, by + 1], [bx + 6, by + 2]], 0.86, M_UMBER, 1);
  for (let kk = 0; kk < 2; kk++) { line(bx + 2, by + 1 + kk * 2, bx + 5, by - 1 + kk * 2, 0.5, M_UMBER, 1); line(bx + 7, by - 1 + kk * 2, bx + 10, by - 2 + kk * 2, 0.5, M_UMBER, 1); }
  FX.book = null;
}

// ------------------------------------------------------------------ Arkbishop
function dpPriest(cx, fy, P) {
  const k = P.k, e = DP_E(k), a = e * 1.5708, H = [cx + 2 + 2 * e, fy - 15 + 10 * e], F = dpFrame(H[0], H[1], a), fl = 1 - e;
  const K6 = [[cx - 8, fy - 15], [cx - 1, fy - 15], [cx + 6, fy - 15], [cx + 9, fy - 1], [cx - 1, fy + 1], [cx - 10, fy - 1]];
  const L6 = [[cx + 3, fy - 9], [cx + 9, fy - 11], [cx + 14, fy - 9], [cx + 22, fy - 1], [cx + 12, fy + 2], [cx + 3, fy - 1]];
  const R = K6.map((p, i) => dpMix(p, L6[i], e));
  // the alb in a fan, lace along the hem
  poly(R, (x) => 0.58 + 0.24 * clamp((x - R[0][0]) / ((R[3][0] - R[0][0]) || 1)) - (((x + 40) % 4 === 0) ? 0.08 : 0), M_UMBER);
  for (let i = 0; i < 12; i++) { const q = i / 11, x = lerp(R[3][0], R[5][0], q) + 0.0, y = lerp(R[3][1], R[5][1], q) + Math.sin(q * Math.PI) * 2; if (i % 2 === 0) put(x, y, 0.98, M_UMBER); }
  // the chasuble: moss with the ivory Y, over the body
  dpPoly(F, [[-1, -5], [-1, 6], [4, 7], [12, 7], [15, 5], [15, -4], [8, -5.5]], (u, v) => (0.2 + 0.32 * Math.sin(clamp((v + 5) / 12) * Math.PI)), M_MOSS);
  dpLine(F, [-1, 0.5], [13, 0.5], 0.88, M_UMBER); dpLine(F, [-1, 1.5], [13, 1.5], 0.72, M_UMBER);
  dpLine(F, [13, 0.5], [15, 5], 0.82, M_UMBER); dpLine(F, [13, 1.5], [15, -3], 0.82, M_UMBER);
  const cc = F.to(6, 1.5); ellipse(cc[0], cc[1], 1.6, 1.6, 0.95, M_UMBER);
  // the arm over the chest, the hand on the pole
  const Sh = F.to(13, 6), El = F.to(7, 8.5 + 5 * fl), Hd = F.to(11, 8 + 6 * fl);
  dpLimb(Sh, El, 4, 3.4, 0.26, 0.5, M_MOSS); dpLimb(El, Hd, 3.4, 2.8, 0.4, 0.7, M_MOSS);
  rect(Hd[0] - 1.5, Hd[1] - 1.5, 3, 3, 0.68, M_UMBER);
  // the icon pole, along him: in the hand while he falls, then lying across him with the sun at its far end
  const heldP = (kk) => { const e2 = DP_E(kk), f2 = dpFrame(cx + 2 + 2 * e2, fy - 15 + 10 * e2, e2 * 1.5708), g = f2.to(11, 8 + 6 * (1 - e2)), u = f2.to(0, 0), w = f2.to(1, 0.2 + 0.0); return [g[0] + (u[0] - w[0]) * 14, g[1] + (u[1] - w[1]) * 14, g[0] + (w[0] - u[0]) * 24, g[1] + (w[1] - u[1]) * 24 - 2 * e2]; };
  const pg = dpGear(P, heldP, [cx - 8, fy - 12, cx + 24, fy - 2]);
  // the amice, the aged face, the mitre askew
  const Hc = F.to(19.5, 1.5), hf = dpFrame(Hc[0], Hc[1], a + 0.3 * e);
  dpPoly(hf, [[-5, -4.5], [-5, 4.5], [-2, 4.5], [-2, -4.5]], 0.8, M_UMBER);
  dpPoly(hf, [[-2, -3], [-2, 3.5], [4, 3.5], [4, -3]], (u, v) => 0.5 + 0.22 * clamp((v + 3) / 6.5), M_UMBER);
  put(...hf.to(1, 3.5).map(Math.round), 0.08, M_UMBER); put(...hf.to(3, 3).map(Math.round), 0.62, M_UMBER);
  dpLine(hf, [-2, -3], [-7, -5], 0.42, M_MOSS); dpLine(hf, [-2, -2], [-7, -3], 0.3, M_MOSS);   // the lappets
  const mf = dpFrame(Hc[0], Hc[1], a + 0.3 * e + 0.55 * e);   // askew: slid sideways off the head
  dpPoly(mf, [[3.5, -3], [3.5, 4], [9, 3], [12, 0.5], [9, -2.5]], (u, v) => 0.66 + 0.24 * clamp((v + 3) / 7), M_UMBER);
  dpLine(mf, [4, 0.5], [11, 0.5], 0.42, M_MOSS); dpLine(mf, [3.5, -2], [3.5, 3], 0.45, M_MOSS);
  // the pole, drawn over him
  const [px0, py0, px1, py1] = pg, pl = Math.hypot(px1 - px0, py1 - py0) || 1;
  limb(px0, py0, px1, py1, 2.2, 2, 0.35, 0.6, M_UMBER);
  const ix = px1, iy = py1;
  for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6, L = i % 2 ? 3.8 : 5.4; line(ix + Math.cos(an) * 2.4, iy + Math.sin(an) * 2.4, ix + Math.cos(an) * L, iy + Math.sin(an) * L, i % 2 ? 0.72 : 0.9, M_UMBER); }
  ellipse(ix + 0.5, iy + 0.5, 2.6, 2.6, 0.98, M_UMBER); put(ix, iy, 0.7, M_UMBER);
  // the censer: swung from his hand on its chain while he falls, then rolled off with the chain slack
  const hand = [Hd[0], Hd[1]], cen = dpGear(P, (kk) => { const e2 = DP_E(kk); return [cx - 14 - 6 * (1 - e2), lerp(fy - 17, fy - 6, e2) + 0 * kk, 0, 0]; }, [cx - 3, fy + 3, 0, 0]);
  const ex = cen[0], ey = cen[1];
  for (let i = 1; i < 9; i++) { const q = i / 9; put(lerp(hand[0], ex, q), lerp(hand[1], ey, q) + Math.sin(q * Math.PI) * 2.5 * e, i % 2 ? 0.75 : 0.45, M_STONE); }
  ellipse(ex, ey + 1, 3, 2.6, (x) => 0.12 + 0.22 * clamp((ex + 3 - x) / 6), M_STONE); rect(ex - 1, ey - 1.5, 2, 2, 0.5, M_STONE); rect(ex - 2, ey + 1, 4, 1, 0.04, M_STONE);
  FX.censer = null; FX.sun = null;
}

const PRONE_DRAW = { knight: dpKnight, rogue: dpRogue, mage: dpMage, priest: dpPriest };
// one downed hero: P is the view's pose (systems/downpose.ts); cx his slot, fy the lane's ground line
function proneHero(id, cx, fy, P, t) {
  mulEllipse(cx - 1, fy, 21, 3, 0.3);
  PRONE_DRAW[id](cx, fy, P);
  const g = TAG; TAG = 0; dpDust(P, cx, fy); TAG = g;
}
