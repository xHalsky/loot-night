// ---------------------------------------------------------------- lean in (fan-service steps 7 and 12, grid doc 7l)
// Hold the door open past LEAN_DELAY and the right screen becomes his view through the crack: a slit of her flat. The flat is four rooms side
// by side, each seen straight from the front, at one fixed close zoom (claude/loot-night-lean-rooms.md, 2026-12-23; data/leanFlat.ts has where
// everything is). It scrolls; it is not the real view from his door, so nothing here is a camera. One grid px of a room is one px on screen.
// The rooms: Paweł's pictures in their own 48 colours; without them (a release) LEAN_CODE's flat blocks. Her: her sprites in her 24, or the rig.
// The door's leaf and frame: the desk's Graphite.
const LEAN_LAST = { xl: 200, xr: 296, seen: 0, her: null, hint: null, hand: null };   // the last frame drawn, for the tests and the coach marks
const LEAN = { cx: 246, W: 492, H: 360, her: 379 };   // the slit's middle; her standing height
const LEAN_PAL = [...PC98, '#17191e', '#24272e', '#363b44', '#2b2723', '#433d37', '#625a51', '#8d8479', '#c9c3b8'];
const LEAN_INT = LEAN_PAL.map((h) => parseInt(h.slice(1), 16));
const LC = { ...C9, s1: 16, s2: 17, s3: 18, u2: 19, u3: 20, u4: 21, u5: 22, u6: 23 };
const LEAN_K = 12.6;   // px a plan unit (5.5 cm) at this zoom: the small props' size
const LEAN_TV = [175, 70, 251, 121];   // the painted TV's screen in the living room
const LEAN_COUCH_Y = 276, LEAN_RIM_Y = 304;   // the couch back's top edge, the tub's rim: she is behind them
// the rooms without pictures: [x0, y0, x1, y1, colour] blocks, back to front, where the paintings have their furniture
const LEAN_CODE = {
  living: [LC.brown, LC.plum, [[165, 60, 435, 200, LC.s1], [175, 70, 425, 190, LC.s2], [95, 274, 480, 455, LC.denim], [80, 330, 125, 458, LC.s2], [475, 330, 520, 458, LC.s2], [638, 218, 644, 405, LC.tan], [612, 170, 672, 218, LC.beige], [690, 70, 962, 300, LC.u6], [612, 429, 1050, 448, LC.rose]]],
  kitchen: [LC.tan, LC.brown, [[75, 30, 285, 212, LC.u6], [95, 52, 262, 196, LC.denim], [322, 72, 610, 84, LC.brown], [45, 242, 675, 258, LC.brown], [52, 258, 670, 420, LC.u4], [568, 200, 606, 242, LC.u5], [680, 72, 815, 424, LC.beige], [680, 190, 815, 193, LC.u4]]],
  bedroom: [LC.tan, LC.brown, [[302, 40, 552, 172, LC.u6], [222, 188, 636, 330, LC.brown], [268, 252, 418, 316, LC.moon], [438, 252, 590, 316, LC.moon], [215, 308, 640, 440, LC.lilac], [98, 320, 206, 426, LC.brown], [118, 210, 182, 265, LC.beige], [680, 60, 814, 428, LC.u4]]],
  bathroom: [LC.lilac, LC.purple, [[87, 292, 244, 432, LC.u4], [292, 304, 570, 318, LC.moon], [304, 318, 558, 420, LC.beige], [584, 150, 626, 300, LC.pink], [718, 246, 822, 262, LC.moon], [724, 262, 820, 440, LC.u4], [794, 76, 820, 204, LC.cyan]]],
  shut: [LC.tan, LC.brown, [[296, 0, 556, 424, LC.u6], [316, 0, 536, 422, LC.u5], [338, 22, 418, 188, LC.u6], [434, 22, 514, 188, LC.u6], [338, 232, 418, 396, LC.u6], [434, 232, 514, 396, LC.u6], [486, 206, 522, 214, LC.gold]]],
};
const LEAN_CODE_PX = {};
function leanRoomCode(id, w, h) {
  if (LEAN_CODE_PX[id]) return LEAN_CODE_PX[id];
  const [wall, floor, blocks] = LEAN_CODE[id], px = new Int32Array(w * h), fill = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) px[y * w + x] = LEAN_INT[c]; };
  fill(0, 0, w, h, wall); fill(0, 405, w, h, floor); fill(0, 392, w, 405, LC.u6);
  for (const b of blocks) { fill(b[0], b[1], b[2], b[3], LC.void); fill(b[0] + 1, b[1] + 1, b[2] - 1, b[3] - 1, b[4]); }
  fill(0, 0, 24, h, LC.s1); fill(w - 24, 0, w, h, LC.s1);
  return (LEAN_CODE_PX[id] = { w, px });
}

// what the activity changes in the rooms: the TV, the snack bowl, the bath's candles and wine
function leanScene(act, stage, o = {}) {
  const S = { act, stage, tv: null, bowl: null, candles: null, wine: null }, k = [0.12, 0.5, 0.9][stage];
  if (act === 'yoga' || act === 'couch') {
    // the TV by her show's stage (watching her H3): the intro's title colours flashing, the episode's slow cuts, the climax's fast
    // cuts, the credits dark with white lines; the yoga video's instructor in her pose. o.tvStage
    // comes from her timer (systems/lean.ts); without them, the three pictures' old split.
    const ts = o.tvStage ?? (stage === 2 ? 3 : stage), t = o.t ?? 0;
    const cut = ts === 1 ? Math.floor(t / 2.6) : ts === 2 ? Math.floor(t / 0.8) : ts === 0 ? Math.floor(t / 0.45) : 0;
    S.tv = act === 'yoga' ? { kind: 'yoga', k } : { kind: ['intro', 'film', 'climax', 'credits'][ts], k, cut };
  }
  if (act === 'couch') S.bowl = [1, 0.5, 0][stage];
  if (act === 'bath') { S.candles = [2.6, 1.5, 0.5][stage]; S.wine = [0.85, 0.45, 0.06][stage]; }
  return S;
}

// the TV's screen, LEAN_TV's px (x, y from its corner), flat tones and a checker: the yoga video (the instructor is her pose's own outline), her
// show's intro, its scenes in wide-screen bars (each cut another scene; the climax in warm tones, faster), the credits rolling. A thin line
// along the bottom says how far along it is.
const TV_COOL = [LC.void, LC.plum, LC.purple, LC.denim, LC.lilac, LC.beige], TV_WARM = [LC.void, LC.plum, LC.crimson, LC.rose, LC.pink, LC.beige];
const tvHead = (x, y, cx, cy, r) => ((x - cx) / r) ** 2 + ((y - cy) / (r * 1.25)) ** 2 < 1 || (y > cy + r * 0.9 && Math.abs(x - cx) < r * (0.5 + Math.min(1.3, (y - cy - r * 0.9) / r * 1.6)));
function tvPixel(S, x, y, t, pic) {
  const W = LEAN_TV[2], H = LEAN_TV[3], tv = S.tv;
  if (y >= H - 5) return y < H - 4 || tv.kind === 'credits' ? LC.void : x < tv.k * W ? LC.moon : LC.s3;
  if (tv.kind === 'yoga') {   // a bright studio, a mat, the instructor
    if (pic) { const k = Math.min(84 / pic.h, 180 / pic.w), ix = Math.floor((x - W / 2) / k + pic.w / 2), iy = Math.floor((y - 104) / k + pic.h); if (ix >= 0 && ix < pic.w && iy >= 0 && iy < pic.h && pic.px[(iy * pic.w + ix) * 4 + 3] >= 128) return LC.plum; }
    if (y > 101 && y < 107 && Math.abs(x - W / 2) < 98) return LC.rose;
    return y > 92 ? LC.tan : toneB([LC.pink, LC.beige, LC.moon], 1 - Math.hypot(x - W * 0.3, y - 20) / 260, x, y);
  }
  if (tv.kind === 'credits') { const v = y + t * 9, row = Math.floor(v / 11), half = 14 + ((row * 7) % 5) * 7; return row % 5 && v % 11 < 4 && Math.abs(x - W / 2) < half && (x * 5 + row * 3) % 9 > 1 ? LC.moon : LC.void; }
  if (tv.kind === 'intro') {   // the title card: rays turning behind a dark plate with a heart
    const a = Math.atan2(y - H / 2, x - W / 2), hx = Math.abs(x - W / 2) / 15, hy = (H / 2 - 1 - y) / 15;
    if ((hx * hx + hy * hy - 1) ** 3 - hx * hx * hy * hy * hy < 0) return tv.cut % 2 ? LC.moon : LC.rose;
    if (Math.abs(x - W / 2) < 62 && Math.abs(y - H / 2) < 25) return LC.plum;
    return Math.floor((a / Math.PI + 1) * 8 + tv.cut * 0.5) % 2 ? LC.rose : LC.pink;
  }
  if (y < 11 || y > H - 16) return LC.void;
  const R = tv.kind === 'climax' ? TV_WARM : TV_COOL, pan = Math.sin(t * 0.5) * 4, c = tv.cut % 3;
  if (c === 0) {   // two people, face to face, a window's light between them
    if (tvHead(x, y, W * 0.28 + pan, 58, 20) || tvHead(x, y, W * 0.72 - pan, 52, 21)) return R[1];
    return toneB(R.slice(2), 1 - Math.hypot(x - W / 2, y - 50) / 120, x, y);
  }
  if (c === 1) {   // one face near, the room dark behind
    if (tvHead(x, y, W * 0.42 + pan, 56, 34)) return x > W * 0.42 + pan + 12 ? R[2] : R[1];
    return x > W * 0.68 && x < W * 0.86 && y > 24 && y < 76 && Math.abs(x - W * 0.77) > 1 && Math.abs(y - 48) > 1 ? R[5] : toneB([R[1], R[2], R[3]], x / W * 0.8, x, y);
  }
  // outside: a big moon, hills, a house with one lit window
  if (y > 78 + 9 * Math.sin(x / 34) || (Math.abs(x - 70 - pan) < 17 && y > 62) || (y > 48 && Math.abs(x - 70 - pan) < (y - 48) * 1.5 && y < 63)) return Math.abs(x - 70 - pan) < 4 && y > 68 && y < 76 ? LC.gold : R[1];
  return Math.hypot(x - W * 0.72, y - 38) < 16 ? R[5] : toneB([R[2], R[3], R[4]], y / 95, x, y);
}
const toneB = (ramp, L, x, y) => { const t = clamp(L) * (ramp.length - 1), b = Math.floor(t); return ramp[Math.min(ramp.length - 1, b + (t - b > (BAYER8[((y & 7) << 3) | (x & 7)] + 0.5) / 64 ? 1 : 0))]; };

// ---------------------------------------------------------------- her stand-in: a small rig, drawn at the camera's size
// Her prototype look (long straight black hair, blunt bangs, the pink clip, green eyes, no glasses), as capsules and
// ellipses through the phone's vector painter: lit from the upper left, a checker between two tones, a 1 px line. Poses
// are joints in her height (H = 1, y up from what she stands or sits on, x across the picture). A placeholder until
// Paweł draws her (the art list: one per activity and stage).
const HC = C9;
const KIT = {
  skin: { fill: HC.skin, shade: HC.tan, line: HC.brown, cut: 0.38 }, skinF: { fill: HC.beige, shade: HC.tan, line: HC.brown, cut: 0.1 },
  hair: { fill: HC.plum, shade: HC.void, hi: HC.purple, hiCut: -0.5, line: HC.void, tex: (x, y, c) => (c !== HC.void && ((x * 5 + Math.floor(y / 9) * 3) % 13 === 0) ? (c === HC.purple ? HC.plum : HC.void) : c) },
  tee: { fill: HC.beige, shade: HC.tan, hi: HC.moon, hiCut: -0.45, line: HC.brown }, shorts: { fill: HC.denim, shade: HC.purple, line: HC.plum },
  top: { fill: HC.pink, shade: HC.rose, line: HC.plum }, legs: { fill: HC.purple, shade: HC.plum, hi: HC.lilac, hiCut: -0.6, line: HC.void },
  pj: { fill: HC.lilac, shade: HC.purple, hi: HC.moon, hiCut: -0.8, line: HC.plum }, towel: { fill: HC.moon, shade: HC.beige, line: HC.tan },
};
// outfits: what covers which part
const OUTFIT = {
  yoga: { chest: 'top', mid: 'skin', pelvis: 'legs', thigh: 'legs', shin: 'legs', upper: 'skin', fore: 'skin' },
  home: { chest: 'tee', mid: 'tee', pelvis: 'shorts', thigh: 'skin', shin: 'skin', upper: 'tee', fore: 'skin', shorts: 'shorts' },
  reach: { chest: 'tee', mid: 'skin', pelvis: 'shorts', thigh: 'skin', shin: 'skin', upper: 'tee', fore: 'skin', shorts: 'shorts' },   // the tee rides up
  pj: { chest: 'pj', mid: 'pj', pelvis: 'pj', thigh: 'skin', shin: 'skin', upper: 'skin', fore: 'skin', shorts: 'pj' },
  bath: { chest: 'skin', mid: 'skin', pelvis: 'skin', thigh: 'skin', shin: 'skin', upper: 'skin', fore: 'skin' },
};
// poses: joints [x, y] in H. side views face left (x < 0 is in front of her). Torso radii [chest, waist, hip].
const POSES = {
  yogaStand: { view: 'side', head: 'side', tr: [0.062, 0.047, 0.07], fit: 'yoga',
    j: { toe: [-0.085, 0.004], an: [0, 0.03], kn: [-0.006, 0.27], hip: [0, 0.5], toeF: [-0.07, 0.004], anF: [0.016, 0.03], knF: [0.012, 0.27], hipF: [0.014, 0.5],
      waist: [0.004, 0.61], neck: [0.0, 0.83], head: [-0.012, 0.925], sh: [0.004, 0.8], el: [-0.012, 0.965], wr: [-0.02, 1.12], shF: [0.02, 0.8], elF: [0.01, 0.965], wrF: [-0.004, 1.12] } },
  yogaFloor: { view: 'side', head: 'side', tr: [0.062, 0.047, 0.072], fit: 'yoga',
    j: { hip: [0.02, 0.075], hipF: [0.035, 0.075], kn: [-0.22, 0.075], knF: [-0.2, 0.08], an: [-0.44, 0.04], anF: [-0.42, 0.045], toe: [-0.47, 0.11], toeF: [-0.45, 0.115],
      waist: [0.0, 0.2], neck: [-0.11, 0.37], head: [-0.17, 0.43], sh: [-0.1, 0.35], el: [-0.22, 0.26], wr: [-0.35, 0.18], shF: [-0.08, 0.36], elF: [-0.2, 0.28], wrF: [-0.33, 0.2] } },
  yogaLie: { view: 'side', head: 'up', tr: [0.06, 0.046, 0.068], fit: 'yoga', lying: true,
    j: { head: [0.43, 0.065], neck: [0.345, 0.055], sh: [0.31, 0.055], waist: [0.12, 0.055], hip: [0.03, 0.06], kn: [-0.22, 0.055], an: [-0.46, 0.04], toe: [-0.5, 0.1],
      hipF: [0.03, 0.06], knF: [-0.22, 0.06], anF: [-0.46, 0.045], toeF: [-0.495, 0.105], el: [0.17, 0.035], wr: [0.02, 0.03], shF: [0.31, 0.06], elF: [0.17, 0.08], wrF: [0.03, 0.085] } },
  couch: { view: 'back', head: 'back', tr: [0.08, 0.06, 0.085], fit: 'home',
    j: { hip: [0.04, 0.0], hipF: [-0.04, 0.0], waist: [0, 0.12], neck: [0, 0.34], head: [0.004, 0.43], sh: [0.075, 0.31], el: [0.15, 0.2], wr: [0.21, 0.16], shF: [-0.075, 0.31], elF: [-0.12, 0.19], wrF: [-0.1, 0.12] } },
  kitLean: { view: 'back', head: 'back3q', tr: [0.078, 0.058, 0.085], fit: 'home',
    j: { toe: [0.05, 0.0], an: [0.045, 0.03], kn: [0.05, 0.27], hip: [0.045, 0.5], toeF: [-0.05, 0.0], anF: [-0.045, 0.03], knF: [-0.045, 0.27], hipF: [-0.045, 0.5],
      waist: [0, 0.6], neck: [-0.01, 0.815], head: [-0.02, 0.91], sh: [0.08, 0.79], el: [0.11, 0.66], wr: [0.06, 0.58], shF: [-0.085, 0.79], elF: [-0.12, 0.67], wrF: [-0.07, 0.59] } },
  kitReach: { view: 'back', head: 'back3q', tr: [0.076, 0.056, 0.085], fit: 'reach', tiptoe: true,
    j: { toe: [0.05, 0.0], an: [0.045, 0.06], kn: [0.05, 0.3], hip: [0.045, 0.53], toeF: [-0.05, 0.0], anF: [-0.045, 0.06], knF: [-0.045, 0.3], hipF: [-0.045, 0.53],
      waist: [0, 0.64], neck: [0.005, 0.85], head: [0.0, 0.945], sh: [0.08, 0.83], el: [0.11, 1.0], wr: [0.12, 1.15], shF: [-0.085, 0.82], elF: [-0.13, 0.7], wrF: [-0.09, 0.6] } },
  kitMug: { view: 'back', head: 'back3q', tr: [0.078, 0.058, 0.085], fit: 'home',
    j: { toe: [0.05, 0.0], an: [0.045, 0.03], kn: [0.05, 0.27], hip: [0.045, 0.5], toeF: [-0.05, 0.0], anF: [-0.045, 0.03], knF: [-0.045, 0.27], hipF: [-0.045, 0.5],
      waist: [0, 0.6], neck: [-0.01, 0.815], head: [-0.015, 0.91], sh: [0.08, 0.79], el: [0.12, 0.65], wr: [0.05, 0.72], shF: [-0.085, 0.79], elF: [-0.11, 0.66], wrF: [-0.03, 0.72] }, mug: true },
  maskSit: { view: 'front', head: 'front', tr: [0.078, 0.056, 0.09], fit: 'pj', sit: true, phone: true,
    j: { hip: [0.05, 0.33], hipF: [-0.05, 0.33], kn: [0.06, 0.25], knF: [-0.06, 0.25], an: [0.055, 0.03], anF: [-0.055, 0.03], toe: [0.06, 0.0], toeF: [-0.06, 0.0],
      waist: [0, 0.44], neck: [0, 0.65], head: [0, 0.745], sh: [0.085, 0.62], el: [0.11, 0.5], wr: [0.05, 0.47], shF: [-0.085, 0.62], elF: [-0.11, 0.5], wrF: [-0.05, 0.47] } },
  maskSmooth: { view: 'front', head: 'front', tr: [0.078, 0.056, 0.09], fit: 'pj', sit: true,
    j: { hip: [0.05, 0.33], hipF: [-0.05, 0.33], kn: [0.06, 0.25], knF: [-0.06, 0.25], an: [0.055, 0.03], anF: [-0.055, 0.03], toe: [0.06, 0.0], toeF: [-0.06, 0.0],
      waist: [0, 0.44], neck: [0, 0.65], head: [0, 0.745], sh: [0.085, 0.62], el: [0.12, 0.62], wr: [0.045, 0.73], shF: [-0.085, 0.62], elF: [-0.12, 0.62], wrF: [-0.045, 0.73] } },
  maskPeel: { view: 'front', head: 'front', tr: [0.078, 0.056, 0.09], fit: 'pj', sit: true,
    j: { hip: [0.05, 0.33], hipF: [-0.05, 0.33], kn: [0.06, 0.25], knF: [-0.06, 0.25], an: [0.055, 0.03], anF: [-0.055, 0.03], toe: [0.06, 0.0], toeF: [-0.06, 0.0],
      waist: [0, 0.44], neck: [0, 0.65], head: [0, 0.745], sh: [0.085, 0.62], el: [0.12, 0.6], wr: [0.03, 0.69], shF: [-0.085, 0.62], elF: [-0.11, 0.5], wrF: [-0.05, 0.47] } },
  bathHead: { view: 'front', head: 'front', tr: [0.08, 0.056, 0.09], fit: 'bath', bun: true,
    j: { waist: [0, 0.1], neck: [0, 0.25], head: [0, 0.345], sh: [0.09, 0.22], el: [0.17, 0.14], wr: [0.2, 0.08], shF: [-0.09, 0.22], elF: [-0.17, 0.14], wrF: [-0.2, 0.08], hip: [0.04, 0], hipF: [-0.04, 0] } },
  mirrorMask: { view: 'side', head: 'side', tr: [0.062, 0.047, 0.07], fit: 'pj', mask: true,
    j: { toe: [-0.08, 0.004], an: [0, 0.03], kn: [-0.01, 0.27], hip: [0, 0.5], toeF: [-0.065, 0.004], anF: [0.016, 0.03], knF: [0.008, 0.27], hipF: [0.014, 0.5],
      waist: [0.004, 0.61], neck: [-0.004, 0.83], head: [-0.016, 0.925], sh: [0.004, 0.8], el: [-0.03, 0.7], wr: [-0.07, 0.88], shF: [0.02, 0.8], elF: [0.03, 0.68], wrF: [0.01, 0.6] } },
};
const FIG_CACHE = new Map();
// her figure at Hpx tall. look: 'busy' | 'tell' (she pauses, her head turns toward the door) | 'sees' (looking at you)
function herFigure(name, Hpx, look = 'busy', o = {}) {
  const key = name + '|' + Math.round(Hpx) + '|' + look + '|' + (o.mask || '') + '|' + (o.flip ? 1 : 0);
  if (FIG_CACHE.has(key)) return FIG_CACHE.get(key);
  const P0 = POSES[name], J = P0.j, fit = OUTFIT[P0.fit], H = Hpx;
  const xs = Object.values(J).map((p) => p[0]), ys = Object.values(J).map((p) => p[1]);
  const pad = 0.12 * H, x0 = Math.min(...xs) * H - pad, x1 = Math.max(...xs) * H + pad, y1 = Math.max(...ys) * H + pad + 0.08 * H, y0 = Math.min(...ys) * H - pad * 0.5;
  const W = Math.ceil(x1 - x0), HH = Math.ceil(y1 - y0), ax = -x0, ay = y1;   // anchor: x 0, y 0 of the pose
  const X = (p) => ax + p[0] * H, Y = (p) => ay - p[1] * H, pt = (p) => [X(p), Y(p)];
  const S = [], cap = (a, b, r0, r1, kit) => { if (J[a] && J[b]) S.push({ cap: [X(J[a]), Y(J[a]), X(J[b]), Y(J[b]), r0 * H, r1 * H], ...KIT[kit] }); };
  const ell = (p, rx, ry, kit, extra = {}) => S.push({ ell: [X(p), Y(p), rx * H, ry * H], ...KIT[kit], ...extra });
  const near = (k) => KIT[k] && k === 'skin' ? 'skin' : k, far = (k) => (k === 'skin' ? 'skinF' : k);
  const turned = look === 'busy' ? P0.head : P0.view === 'back' ? 'over' : P0.view === 'side' ? (look === 'tell' ? '3q' : 'front3q') : P0.head;
  const [rc, rw, rh] = P0.tr.map((v) => v * 1.18);
  // her hair hangs behind her body when she faces you; over her back when she doesn't
  const hairLen = P0.bun ? 0 : P0.lying ? 0.0 : 0.36;
  const hairBack = () => {
    if (!hairLen || !J.head) return;
    const hd = J.head, nk = J.neck, wa = J.waist || nk, ux = wa[0] - nk[0], uy = wa[1] - nk[1], ul = Math.hypot(ux, uy) || 1;
    const tip = [nk[0] + ux / ul * hairLen, nk[1] + uy / ul * hairLen], back = P0.view === 'side' ? 0.035 : 0;
    S.push({ cap: [X([hd[0] + back, hd[1]]), Y(hd), X([tip[0] + back * 1.6, tip[1]]), Y(tip), (P0.view === 'side' ? 0.068 : 0.095) * H, (P0.view === 'side' ? 0.05 : 0.082) * H], ...KIT.hair });
  };
  if (P0.view === 'front') hairBack();
  // far limbs
  cap('hipF', 'knF', 0.06, 0.038, far(fit.thigh)); if (fit.shorts && J.hipF && J.knF) { const a = J.hipF, k = J.knF, m = [a[0] + (k[0] - a[0]) * 0.4, a[1] + (k[1] - a[1]) * 0.4]; S.push({ cap: [X(a), Y(a), X(m), Y(m), 0.066 * H, 0.056 * H], ...KIT[fit.shorts] }); } cap('knF', 'anF', 0.037, 0.022, far(fit.shin)); cap('anF', 'toeF', 0.02, 0.015, 'skinF');
  cap('shF', 'elF', 0.029, 0.024, far(fit.upper)); cap('elF', 'wrF', 0.023, 0.017, far(fit.fore)); if (J.wrF) ell(J.wrF, 0.022, 0.025, 'skinF');
  // the torso: chest (the top), midriff, pelvis
  if (J.neck && J.waist) {
    const nk = J.neck, wa = J.waist, mid = [nk[0] + (wa[0] - nk[0]) * 0.72, nk[1] + (wa[1] - nk[1]) * 0.72];
    S.push({ cap: [X(nk), Y(nk), X(mid), Y(mid), rc * H, (rc + rw) / 2 * H], ...KIT[fit.chest] });
    S.push({ cap: [X(mid), Y(mid), X(wa), Y(wa), (rc + rw) / 2 * H * 0.96, rw * H], ...KIT[fit.mid] });
    if (J.hip) { const hp = [(J.hip[0] + (J.hipF || J.hip)[0]) / 2, (J.hip[1] + (J.hipF || J.hip)[1]) / 2]; S.push({ cap: [X(wa), Y(wa), X(hp), Y(hp), rw * H, rh * H], ...KIT[fit.pelvis] }); }
  }
  if (P0.view !== 'front') hairBack();
  // near limbs
  cap('hip', 'kn', 0.062, 0.04, near(fit.thigh)); if (fit.shorts && J.hip && J.kn) { const a = J.hip, k = J.kn, m = [a[0] + (k[0] - a[0]) * 0.4, a[1] + (k[1] - a[1]) * 0.4]; S.push({ cap: [X(a), Y(a), X(m), Y(m), 0.068 * H, 0.058 * H], ...KIT[fit.shorts] }); } cap('kn', 'an', 0.039, 0.023, near(fit.shin)); cap('an', 'toe', 0.021, 0.016, 'skin');
  // the head
  const hd = J.head, hr = [0.066, 0.076];
  if (hd) {
    cap('neck', 'head', 0.025, 0.025, 'skin');
    headShapes(S, X(hd), Y(hd), hr[0] * H, hr[1] * H, turned, P0, look);
  }
  cap('sh', 'el', 0.03, 0.025, fit.upper); cap('el', 'wr', 0.024, 0.018, fit.fore); if (J.wr) ell(J.wr, 0.023, 0.026, 'skin');
  if (P0.phone && J.wr) S.push({ poly: [[X(J.wr) - 0.045 * H, Y(J.wr) - 0.035 * H], [X(J.wr) + 0.045 * H, Y(J.wr) - 0.035 * H], [X(J.wr) + 0.04 * H, Y(J.wr) + 0.01 * H], [X(J.wr) - 0.04 * H, Y(J.wr) + 0.01 * H]], fill: HC.void, hi: HC.denim, hiCut: -0.4, line: HC.void });
  if (P0.mug && J.wr) S.push({ ell: [X(J.wr) - 0.02 * H, Y(J.wr) - 0.03 * H, 0.022 * H, 0.03 * H], fill: HC.rose, shade: HC.crimson, line: HC.plum });
  let I = PHONEOS.vPaint(W, HH, () => -1, S);
  if (hd) faceMarks(I, W, HH, X(hd), Y(hd), hr[0] * H, hr[1] * H, turned, P0, look, o, name);
  if (o.flip) { const F = new Int16Array(I.length); for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) F[y * W + x] = I[y * W + (W - 1 - x)]; I = F; }
  const R = { I, w: W, h: HH, ax: o.flip ? W - ax : ax, ay };
  FIG_CACHE.set(key, R); if (FIG_CACHE.size > 120) FIG_CACHE.delete(FIG_CACHE.keys().next().value);
  return R;
}
// the head: skin, the hair cap and bangs, long locks; turned: 'side' (profile, facing left), 'up' (lying, face up),
// 'front', 'back', 'back3q' (from behind, a cheek showing), 'over' (looking back over her shoulder), '3q', 'front3q'
function headShapes(S, cx, cy, rx, ry, turned, P0, look) {
  const hair = KIT.hair, skin = KIT.skin;
  if (turned === 'back' || turned === 'back3q') {
    if (turned === 'back3q') S.push({ ell: [cx - rx * 0.55, cy + ry * 0.12, rx * 0.5, ry * 0.62], ...skin });
    S.push({ ell: [cx, cy, rx * 1.06, ry * 1.04], ...hair });
    S.push({ ell: [cx + rx * 0.62, cy - ry * 0.45, rx * 0.18, ry * 0.18], fill: HC.pink, shade: HC.rose, line: HC.plum });   // the clip
    return;
  }
  if (turned === 'up') {   // lying on her back: the face turned up, hair spread under her head
    S.push({ ell: [cx + rx * 0.5, cy + ry * 0.2, rx * 1.2, ry * 0.7], ...hair });
    S.push({ ell: [cx, cy, rx * 1.0, ry * 0.85], ...skin });
    S.push({ poly: [[cx - rx * 0.2, cy - ry * 0.95], [cx + rx * 1.1, cy - ry * 0.7], [cx + rx * 1.15, cy + ry * 0.5], [cx + rx * 0.35, cy + ry * 0.4]], ...hair });
    return;
  }
  const front = turned === 'front' || turned === 'front3q' || turned === '3q' || turned === 'over';
  if (P0.bun) S.push({ ell: [cx, cy - ry * 1.05, rx * 0.62, ry * 0.45], ...hair });
  S.push({ ell: [cx, cy, rx, ry], ...skin, light: [0.6, 0.4] });
  if (!front) {   // profile, facing left: hair over the back of the head and down, the bangs to the brow, an ear
    S.push({ poly: [[cx - rx * 0.95, cy - ry * 0.55], [cx - rx * 0.4, cy - ry * 1.08], [cx + rx * 0.7, cy - ry * 1.02], [cx + rx * 1.12, cy - ry * 0.3], [cx + rx * 1.15, cy + ry * 0.9], [cx + rx * 0.35, cy + ry * 0.95], [cx + rx * 0.3, cy - ry * 0.05], [cx - rx * 0.62, cy - ry * 0.18], [cx - rx * 1.0, cy - ry * 0.2]], ...hair });
    S.push({ ell: [cx + rx * 0.62, cy - ry * 0.62, rx * 0.2, ry * 0.18], fill: HC.pink, shade: HC.rose, line: HC.plum });
    return;
  }
  const sh = turned === '3q' || turned === 'over' ? -0.28 : turned === 'front3q' ? -0.15 : 0;   // turned toward the door (left)
  if (!P0.bun) {
    S.push({ poly: [[cx - rx * 1.1, cy - ry * 0.2], [cx - rx * 1.2, cy + ry * 1.7], [cx - rx * 0.7, cy + ry * 1.75], [cx - rx * 0.78, cy + ry * 0.1]], ...hair });
    S.push({ poly: [[cx + rx * 1.1, cy - ry * 0.2], [cx + rx * 1.2, cy + ry * 1.7], [cx + rx * 0.7, cy + ry * 1.75], [cx + rx * 0.78, cy + ry * 0.1]], ...hair });
  }
  const bangs = PHONEOS.arcCut(cx + sh * rx * 0.4, cy + ry * 0.05, rx * 1.1, ry * 1.12, cy - ry * 0.18);
  S.push({ poly: bangs, ...hair, tex: (x, y, c) => (Math.round(y) === Math.round(cy - ry * 0.2) && Math.round(x) % 4 === 0 ? HC.skin : c) });
  S.push({ ell: [cx + rx * 0.72 + sh * rx * 0.4, cy - ry * 0.62, rx * 0.2, ry * 0.18], fill: HC.pink, shade: HC.rose, line: HC.plum });
}
// eyes, mouth, blush, the sheet mask: placed pixels at this size
function faceMarks(I, W, H, cx, cy, rx, ry, turned, P0, look, o, name) {
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H && I[y * W + x] >= 0) I[y * W + x] = c; };
  const eyeH = Math.max(1, Math.round(ry * 0.22)), eyeW = Math.max(1, Math.round(rx * 0.32));
  const eye = (ex, ey, open = 1) => { for (let i = -1; i <= eyeW; i++) put(ex + i, ey - 1, HC.void); if (open > 0.3) for (let j = 0; j < eyeH; j++) for (let i = 0; i < eyeW; i++) put(ex + i, ey + j, i === 0 && j === 0 ? HC.moon : j >= eyeH - 1 ? HC.void : HC.moss); };
  const mask = P0.mask || name.startsWith('mask'), peel = name === 'maskPeel';
  if (turned === 'side') {
    put(cx - rx * 0.98, cy + ry * 0.12, HC.skin); put(cx - rx * 1.06, cy + ry * 0.18, HC.brown);   // the nose
    if (mask) for (let y = Math.round(cy - ry * 0.15); y < cy + ry * 0.85; y++) for (let x = Math.round(cx - rx * 1.0); x < cx + rx * 0.2; x++) if (I[y * W + x] === HC.skin || I[y * W + x] === HC.tan) put(x, y, (x + y) % 5 === 0 ? HC.beige : HC.moon);
    eye(cx - rx * 0.62, cy + ry * 0.05); put(cx - rx * 0.8, cy + ry * 0.55, HC.rose);
    return;
  }
  if (turned === 'up' || turned === 'back' || turned === 'back3q') return;
  const sh = turned === '3q' || turned === 'over' ? -0.28 : turned === 'front3q' ? -0.15 : 0, ox = cx + sh * rx;
  const ey = cy + ry * 0.12, gap = rx * 0.38, closed = name === 'bathHead' && look === 'busy';
  if (mask) {   // the sheet mask: white over the face, holes for the eyes and the mouth; peeled from the chin at the end
    const top = cy - ry * 0.2, bot = peel ? cy + ry * 0.35 : cy + ry * 0.92;
    for (let y = Math.round(top); y <= bot; y++) for (let x = Math.round(cx - rx); x <= cx + rx; x++) { const k = I[y * W + x]; if (k === HC.skin || k === HC.tan) put(x, y, (x * 3 + y) % 7 === 0 ? HC.beige : HC.moon); }
    if (peel) for (let i = 0; i < rx * 1.6; i++) { put(cx - rx * 0.8 + i, bot + 1 + Math.sin(i / rx * 3) * 1.2, HC.beige); put(cx - rx * 0.8 + i, bot + 2, HC.moon); }
  }
  if (closed) { for (const s of [-1, 1]) for (let i = 0; i < eyeW + 1; i++) put(ox + s * gap - eyeW / 2 + i, ey + 1 + (i === 0 || i === eyeW ? -1 : 0), HC.void); }
  else { eye(ox - gap - eyeW / 2, ey); eye(ox + gap - eyeW / 2, ey); }
  if (look === 'sees') { put(ox - gap * 1.4, ey + ry * 0.35, HC.rose); put(ox + gap * 1.4, ey + ry * 0.35, HC.rose); put(ox - gap * 1.2, ey + ry * 0.38, HC.rose); put(ox + gap * 1.2, ey + ry * 0.38, HC.rose); }
  const my = cy + ry * 0.58;
  if (!mask || peel || look === 'sees') { if (look === 'sees') { put(ox - 1, my, HC.rose); put(ox, my + 1, HC.rose); put(ox + 1, my + 1, HC.rose); put(ox + 2, my, HC.rose); } else put(ox, my, HC.rose); }
}

// ---------------------------------------------------------------- the view
// the rig's pose per activity and stage, [name, how far under her spot it stands or sits]
const LEAN_RIG = { yoga: ['yogaStand', 'yogaFloor', 'yogaLie'], couch: ['couch', 'couch', 'couch'], kitchen: ['kitLean', 'kitReach', 'kitMug'], mask: ['maskSmooth', 'maskSit', 'maskPeel'], bath: ['bathHead', 'bathHead', 'bathHead'] };
const LEAN_RIG_DY = { couch: 70, bath: 75 };
const LEANBUF = { raw: null, her: null };
/** One of her pixels, or of a prop (her false: it hides her). */
function leanPut(x, y, c, xl, xr, her) { if (x < xl || x >= xr || y < 0 || y >= LEAN.H) return; const q = y * LEAN.W + x; LEANBUF.raw[q] = c; LEANBUF.her[q] = her ? 1 : 0; }
// Her sprites (0.239.0, #339; docs/design/her-sprites.md), 1:1 in her shared 24 colours: o.art's frame -> {img, ax, ay, mode}, its anchor on her spot
function leanSprite(a, x, y, xl, xr) {
  const { w, h, px } = herSpritePix(a.img), x0 = x - a.ax, y0 = y - a.ay, cut = a.mode === 'floor' ? 1e9 : y;   // on the couch and in the bath: nothing under the edge she is behind
  LEAN_LAST.her = { src: a.img.src, x: x0, y: y0, w, h };
  for (let j = 0; j < h && y0 + j <= cut; j++) for (let i = Math.max(0, xl - x0); i < w && x0 + i < xr; i++) { const p = (j * w + i) * 4; if (px[p + 3] >= 128) leanPut(x0 + i, y0 + j, (px[p] << 16) | (px[p + 1] << 8) | px[p + 2], xl, xr, true); }
}
let LEAN_CANVAS = null;
// o: systems/lean.ts leanView() (x: where in the flat the slit's middle is, top: the rooms' row at the view's top, her: her spot, rooms, flat,
// shut: a room behind its shut door, act, stage, look, slit, push, t), and art, roomPix, hand, hint, seePx from main.ts
function drawLean(o) {
  const W = LEAN.W, H = LEAN.H;
  if (!LEAN_CANVAS) { LEAN_CANVAS = document.createElement('canvas'); LEAN_CANVAS.width = W; LEAN_CANVAS.height = H; LEANBUF.raw = new Int32Array(W * H); LEANBUF.her = new Uint8Array(W * H); }
  // the slit as the door opens it (#381): from shut (the turn's door) to its full width over LEAN_OPEN_SEC, an even number of px so it opens round its middle
  const ws = Math.max(24, Math.min(160, Math.round(o.slit || 160))), w = o.open == null ? ws : 2 * Math.round(ws * Math.max(0, Math.min(1, o.open)) / 2), xl = Math.round(LEAN.cx - w / 2), xr = xl + w;
  LEAN_LAST.her = null; LEAN_LAST.hint = null;
  const { raw, her } = LEANBUF; her.fill(0);
  if (w && o.rooms) {
    const tvA = o.act === 'yoga' && o.art && (o.art[o.poseKey] || o.art[String(o.stage + 1)]), tvPic = tvA && herSpritePix(tvA.img);   // the instructor: her pose's outline
    const S = leanScene(o.act, o.stage, o), top = o.top, off = Math.round(o.x) - LEAN.cx;   // the flat's x at the canvas's x 0
    if (o.art && o.art[1] && o.art[1].bowl) S.bowl = null;   // the couch fakeout: the bowl is in her picture
    for (let x = xl; x < xr; x++) {
      const fx = x + off, R = o.rooms.find((r) => fx >= r.x && fx < r.x + r.w);
      if (!R) { for (let y = 0; y < H; y++) raw[y * W + x] = LEAN_INT[LC.s1]; continue; }
      const id = o.shut === R.id ? 'shut' : o.act === 'asleep' && R.id === 'bedroom' && o.roomPix ? 'asleep' : R.id, P = o.roomPix ? o.roomPix[id] : leanRoomCode(id, R.w, o.flat.h), rx = fx - R.x;
      for (let y = 0; y < H; y++) raw[y * W + x] = P.px[(y + top) * P.w + rx];
      if (R.id === 'living' && S.tv && rx >= LEAN_TV[0] && rx < LEAN_TV[0] + LEAN_TV[2]) for (let j = 0; j < LEAN_TV[3]; j++) { const y = LEAN_TV[1] + j - top; if (y >= 0 && y < H) raw[y * W + x] = LEAN_INT[tvPixel(S, rx - LEAN_TV[0], j, o.t || 0, tvPic)]; }
    }
    if (o.her) {
      const R = o.rooms.find((r) => o.her.x >= r.x && o.her.x < r.x + r.w), rx0 = R.x - off, hx = Math.round(o.her.x) - off, hy = o.her.y - top;
      if (o.act === 'asleep') {   // she is in the room's picture: what of her box shows counts as seeing her
        const [x0, y0, x1, y1] = o.bed.asleep;
        for (let y = Math.max(0, y0 - top); y < Math.min(H, y1 - top); y++) for (let x = Math.max(xl, rx0 + x0); x < Math.min(xr, rx0 + x1); x++) her[y * W + x] = 1;
      } else if (o.act === 'read' && o.bedShadow) {   // her shadow on the duvet, under her
        const { w: sw, h: sh, px } = herSpritePix(o.bedShadow), sx = rx0 + o.bed.shadow[0], sy = o.bed.shadow[1] - top;
        for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) { const p = (j * sw + i) * 4; if (px[p + 3] >= 128) leanPut(sx + i, sy + j, (px[p] << 16) | (px[p + 1] << 8) | px[p + 2], xl, xr, false); }
      }
      if (o.act === 'asleep') { /* drawn already */ }
      else if (o.art) {   // her tell its own picture (0.240.0); yoga's six poses, each with its own tell (watching her H3), when the set has them
        const art = o.art, k = o.look === 'sees' ? (o.poseSpot && art[o.poseSpot] ? o.poseSpot : 'spotted') : o.look === 'tell' ? (o.poseTell && art[o.poseTell] ? o.poseTell : 'tell') : (o.poseKey && art[o.poseKey] ? o.poseKey : String(o.stage + 1));
        leanSprite(art[k], hx, hy, xl, xr);
      } else leanRig(o, hx, hy, xl, xr);
      leanProps(S, rx0, top, xl, xr, o.t || 0, o.bathProps, o.bowl);
    }
  }
  // how many pixels of her this frame really shows: the red bar's rule reads it (systems/lean.ts)
  let seen = 0; for (let y = 0; y < H; y++) for (let x = xl; x < xr; x++) seen += her[y * W + x];
  LEAN_LAST.seen = seen;
  // to pixels: the slit; the door and its frame in the desk's Graphite
  const ctx = LEAN_CANVAS.getContext('2d'), img = ctx.createImageData(W, H), D = img.data;
  const G = (n) => GPAL(n);
  const gp = { s1: G('s1'), s2: G('s2'), s3: G('s3'), s4: G('s4'), u2: G('u2'), u3: G('u3'), u4: G('u4'), u5: G('u5'), u6: G('u6'), void: G('void'), d2: G('d2') };
  const edgeL = Math.round(3 + 3 * (o.u ?? 0.5)), jamb = 12;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4; let c;
    if (x >= xl && x < xr) { const r = raw[y * W + x]; D[p] = r >> 16; D[p + 1] = (r >> 8) & 255; D[p + 2] = r & 255; D[p + 3] = 255; continue; }
    if (x < xl) {   // the leaf: its edge lit by the hallway, its face dark, a little of the gap's light on it
      const dx = xl - x;
      if (dx <= edgeL) c = dx === edgeL ? gp.s1 : (y + x) & 1 && dx > edgeL - 2 ? gp.u4 : gp.u5;
      else { const g = Math.max(0, 1 - (dx - edgeL) / 60) * 0.5 + (y > 300 ? 0.08 : 0), b = BAYER8[((y & 7) << 3) | (x & 7)] / 64; c = g > b + 0.3 ? gp.u2 : g > b * 0.6 + 0.08 ? gp.s2 : gp.s1;
        if (Math.abs(x - (xl - edgeL - 70)) < 1 || Math.abs(y - 60) < 1 && x < xl - edgeL - 70) c = gp.s3; }
    } else {   // the frame: the jamb's inner face lit warm, the stop, the casing, your room's wall in the dark
      const dx = x - xr;
      if (dx < jamb) c = dx < 2 ? gp.u6 : (dx + y) & 1 && dx > jamb - 4 ? gp.u4 : gp.u5;
      else if (dx < jamb + 3) c = gp.s3; else if (dx < jamb + 22) c = dx === jamb + 21 ? gp.s1 : (BAYER8[((y & 7) << 3) | (x & 7)] / 64 < 0.25 - dx * 0.004 ? gp.s3 : gp.s2);
      else c = BAYER8[((y & 7) << 3) | (x & 7)] / 64 < 0.12 ? gp.s2 : gp.s1;
    }
    D[p] = c[0]; D[p + 1] = c[1]; D[p + 2] = c[2]; D[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  LEAN_LAST.xl = xl; LEAN_LAST.xr = xr;
  leanHand(ctx, o.hand, xl, gp);   // D (#382): his hand on the leaf's edge, the nearest layer; only the UI over it
  if (o.ui !== false) leanUI(ctx, o.seePx && seen < o.seePx ? { ...o, look: 'busy' } : o, w, xl);   // she isn't in the slit: the eye is shut
  if (o.hint && o.ui !== false) leanHint(ctx, xl, xr);
  return LEAN_CANVAS;
}
// the rig (a release, or a set not loaded): her stand-in at the same size and place, cut at the couch's back and the tub's rim
function leanRig(o, hx, hy, xl, xr) {
  const n = LEAN_RIG[o.act]; if (!n) return;
  const F = herFigure(n[o.stage], LEAN.her, o.look, { flip: false }), dy = LEAN_RIG_DY[o.act] || 0, x0 = Math.round(hx - F.ax), y0 = Math.round(hy + dy - F.ay);
  for (let j = 0; j < F.h; j++) { if (dy && y0 + j > hy) break; for (let i = 0; i < F.w; i++) { const c = F.I[j * F.w + i]; if (c >= 0) leanPut(x0 + i, y0 + j, LEAN_INT[c], xl, xr, true); } }
}
// small things over the rooms: the snack bowl on the couch's back (without its picture: code-drawn, on the right arm), the wine and the candles on the tub's rim
function leanProps(S, rx0, top, xl, xr, t, props, bowl) {
  const k = LEAN_K, put = (x, y, c) => leanPut(Math.round(x), Math.round(y), LEAN_INT[c], xl, xr, false);
  if (S.bowl != null && bowl && bowl.img) {   // Paweł's bowl on the couch's back (#589), in front of her
    const { w, h, px } = herSpritePix(bowl.img);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (px[p + 3] >= 128) leanPut(rx0 + bowl.at.x + i, bowl.at.y + j - top, (px[p] << 16) | (px[p + 1] << 8) | px[p + 2], xl, xr, false); }
  } else if (S.bowl != null) {
    const sx = rx0 + 498, base = 332 - top, rw = 1.9 * k, rh = 1.5 * k, y0 = base - rh;
    for (let j = 0; j <= rh; j++) { const hw = rw * Math.sqrt(Math.max(0, 1 - (j / rh) ** 2)) * (1 - j / rh * 0.25); for (let i = -hw; i <= hw; i++) put(sx + i, y0 + j, Math.abs(Math.abs(i) - hw) < 1 || j >= rh - 0.6 ? HC.plum : (i < -hw * 0.3 ? HC.pink : HC.rose)); }
    const fill = S.bowl, mh = fill * 1.3 * k;   // the chips: a mound over the rim, then level, then crumbs
    for (let j = -mh; j <= 0.5; j++) { const hw = rw * 0.9 * (fill > 0.6 ? Math.sqrt(Math.max(0, 1 + j / Math.max(1, mh))) : 1); for (let i = -hw; i <= hw; i++) { const x = Math.round(sx + i), y = Math.round(y0 + j); if (fill <= 0.05) { if (((x * 7 + y * 3) % 11) === 0 && j > -0.5) put(x, y + 1, HC.tan); continue; } if (j > 0 && fill < 0.6 && Math.abs(i) > hw * 0.75) continue; put(x, y, (x + y) & 1 ? HC.gold : HC.tan); } }
    if (fill <= 0.05) for (let i = -rw * 0.85; i <= rw * 0.85; i++) put(sx + i, y0, HC.plum);
  }
  if (S.wine != null && props && props.img) {   // Paweł's glass and candles (#578), a row of cells a stage
    const { w: pw, px } = herSpritePix(props.img), B = props.at, y0 = B.y - B.cellH - top;
    for (const c of [B.glass, ...B.candles]) for (let j = 0; j < B.cellH; j++) { const fl = c.wax && j < c.wax[S.stage] - 2 && Math.sin(t * 13 + c.x) > 0.3 ? 1 : 0;
      for (let i = 0; i < c.w; i++) { const p = ((S.stage * B.cellH + j) * pw + c.cx + i) * 4; if (px[p + 3] >= 128) leanPut(rx0 + c.x + i + fl, y0 + j, (px[p] << 16) | (px[p + 1] << 8) | px[p + 2], xl, xr, false); } }
    return;
  }
  if (S.wine != null) {   // the wine glass, the wine going down
    const sx = rx0 + 553, base = LEAN_RIM_Y - top, bw = 1.15 * k, bh = 2.4 * k, sh = 1.7 * k;
    for (let j = 0; j < sh; j++) put(sx, base - j, HC.lilac); for (let i = -bw * 0.6; i <= bw * 0.6; i++) put(sx + i, base, HC.lilac);
    for (let j = 0; j <= bh; j++) { const f = j / bh, hw = bw * (f < 0.7 ? 0.7 + f * 0.43 : 1 - (f - 0.7) * 0.9), wine = j <= bh * S.wine;
      for (let i = -hw; i <= hw; i++) { const edge = Math.abs(Math.abs(i) - hw) < 1; if (edge || wine || (Math.round(i) + j) % 3 === 0) put(sx + i, base - sh - j, edge ? HC.lilac : wine ? (i < 0 ? HC.crimson : HC.plum) : HC.lilac); } }
    if (S.wine > 0.08) for (let i = -bw * 0.9; i <= bw * 0.9; i++) put(sx + i, base - sh - bh * S.wine, HC.rose);
  }
  if (S.candles) for (const [cx, h] of [[298, 1], [310, 0.8]]) {   // burning down, their flames flicker
    const sx = rx0 + cx, y0 = LEAN_RIM_Y - top, hh = Math.max(4, S.candles * h * k), fl = Math.sin(t * 13 + cx) > 0.3 ? 1 : 0, fh = 14, fw = 3.4;
    for (let j = 0; j < hh; j++) for (let i = -4; i <= 4; i++) put(sx + i, y0 - j, Math.abs(i) === 4 ? HC.tan : i > 1 ? HC.beige : HC.moon);
    for (let j = 0; j < fh; j++) { const hw = fw * Math.sin(Math.PI * (j + 1) / (fh + 1)); for (let i = -hw; i <= hw; i++) put(sx + i + (j > fh * 0.6 ? fl : 0), y0 - hh - 1 - j, j < fh * 0.35 ? HC.moon : HC.gold); }
  }
}
// the UI over the lean: the red bar (she can see you) at the top, over the slit, where the eyes are; the flat's four
// rooms at the bottom.
function leanUI(ctx, o, w, xl) {
  const crim = '#d23c5a', t = o.t || 0, look = o.look || 'busy';
  const fill = o.bar != null ? o.bar : look === 'sees' ? Math.min(1, (t % 3.2) * 0.7) : 0;   // the game passes its bar
  const bw = 72, bx = Math.round(LEAN.cx - bw / 2 + 7), by = 9;
  // the eye: shut while she's busy, half open at her tell, open and red when she sees you
  const ex = bx - 14, ey = by + 2;
  ctx.fillStyle = '#0a0814'; ctx.fillRect(ex - 2, by - 3, bw + 18, 10);
  ctx.fillStyle = look === 'busy' ? '#525a65' : crim;
  if (look === 'busy') ctx.fillRect(ex, ey, 9, 1);
  else { const open = look === 'tell' ? (Math.sin(t * 9) > 0 ? 1 : 2) : 2; ctx.fillRect(ex + 2, ey - open, 5, 1); ctx.fillRect(ex, ey, 9, 1); ctx.fillRect(ex + 2, ey + open, 5, 1); ctx.fillRect(ex + 1, ey - 1, 1, 1); ctx.fillRect(ex + 7, ey - 1, 1, 1); ctx.fillRect(ex + 1, ey + 1, 1, 1); ctx.fillRect(ex + 7, ey + 1, 1, 1); if (open > 1) ctx.fillRect(ex + 4, ey - 1, 2, 3); }
  ctx.fillStyle = '#363b44'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6); ctx.fillStyle = '#0a0814'; ctx.fillRect(bx, by, bw, 4);
  if (fill > 0) { ctx.fillStyle = crim; ctx.fillRect(bx, by, Math.round(bw * fill), 4); ctx.fillStyle = '#e88a9c'; ctx.fillRect(bx, by, Math.round(bw * fill), 1); }
  if (look === 'tell') { ctx.fillStyle = crim; for (let x = 0; x < bw; x += 4) if (Math.sin(t * 9) > 0) ctx.fillRect(bx + x, by + 1, 2, 2); }
  // the flat: its four rooms as cells, a gold tick where he looks, an arrow the way he pushes
  if (!o.rooms) return;
  const mw = 92, sy = LEAN.H - 14, sx = Math.max(14, xl - 120), at = (x) => sx + Math.round(x / o.flat.w * mw);
  ctx.fillStyle = '#0a0814'; ctx.fillRect(sx - 11, sy - 3, mw + 22, 12);
  for (const r of o.rooms) { ctx.fillStyle = '#d9a69c'; ctx.fillRect(at(r.x), sy - 1, at(r.x + r.w) - at(r.x) - 1, 5); ctx.fillStyle = '#0a0814'; ctx.fillRect(at(r.x) + 1, sy, at(r.x + r.w) - at(r.x) - 3, 3); }
  ctx.fillStyle = '#f1a934'; ctx.fillRect(at(o.x) - 1, sy - 1, 3, 7);
  const ps = o.push || 0; for (const d of [-1, 1]) { ctx.fillStyle = d * ps > 0.13 ? '#f1a934' : '#525a65'; for (let i = 0; i < 3; i++) ctx.fillRect(d < 0 ? sx - 8 + i : sx + mw + 6 - i, sy + 1 - i, 1, 1 + 2 * i); }
}
// D (#382; docs/design/lean-control.md): his left hand round the door's edge, lower left of the slit, its fingertips LEAN_HAND.tip px past
// the leaf's edge (into the gap, nothing more), its bottom off the frame; it moves with the edge as the door opens. Paweł's placeholder picture
// (lean_hand, already in the desk's Graphite) is drawn raw 1:1; without it (a release) the code-drawn hand, in the same Graphite.
const LEAN_HAND = { tip: 4, bottom: 6 };   // px past the leaf's edge; px under the frame's bottom
const HAND_PX = new WeakMap();
function leanHand(ctx, img, xl, gp) {
  if (img && img.naturalWidth >= 64 && img.naturalHeight >= 64) {   // a stand-in pixel (the release test's) is not a hand
    let px = HAND_PX.get(img);
    if (!px) { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.drawImage(img, 0, 0); px = g.getImageData(0, 0, c.width, c.height); HAND_PX.set(img, px); }
    const x0 = xl + LEAN_HAND.tip - px.width, y0 = LEAN.H + LEAN_HAND.bottom - px.height, out = ctx.getImageData(0, 0, LEAN.W, LEAN.H), D = out.data, S = px.data;
    for (let y = 0; y < px.height; y++) { const Y = y0 + y; if (Y < 0 || Y >= LEAN.H) continue;
      for (let x = 0; x < px.width; x++) { const X = x0 + x, q = (y * px.width + x) * 4; if (X < 0 || X >= LEAN.W || S[q + 3] < 128) continue; const p = (Y * LEAN.W + X) * 4; D[p] = S[q]; D[p + 1] = S[q + 1]; D[p + 2] = S[q + 2]; D[p + 3] = 255; } }
    ctx.putImageData(out, 0, 0); LEAN_LAST.hand = [x0, y0, px.width, px.height, 'picture']; return;
  }
  leanHandCode(ctx, xl, gp);
}
// the code-drawn hand (the release's): four fingers round the edge and the thumb under them, the back of the hand and the cuff, flat
// Graphite with an s1 line; only the fingertips at the gap catch the hallway's light (u6). The placeholder picture's size and place.
function leanHandCode(ctx, xl, gp) {
  const W = LEAN.W, H = LEAN.H, tx = xl + LEAN_HAND.tip, img = ctx.getImageData(0, 0, W, H), D = img.data;
  // capsules [x0, y0, r0, x1, y1, r1] from the tip line (tx) and the frame's top: four fingers from their knuckles to the tips at the gap,
  // the thumb under them, the back of the hand; the cuff a quad off the frame's corner. Each part its own number, so the lines between
  // the fingers show.
  const caps = [[-64, 228, 7, -2, 204, 5], [-60, 240, 7.5, 0, 218, 5.5], [-60, 253, 7.5, 0, 233, 5.5], [-64, 266, 7, -4, 249, 5],
    [-96, 296, 9, -10, 286, 5.5], [-140, 290, 34, -70, 250, 30]];
  const cap = (x, y, [x0, y0, r0, x1, y1, r1]) => { const ax = tx + x0, vx = x1 - x0, vy = y1 - y0, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - y0) * vy) / (vx * vx + vy * vy))), dx = x - ax - vx * t, dy = y - y0 - vy * t, r = r0 + (r1 - r0) * t; return dx * dx + dy * dy <= r * r ? t : -1; };
  const inCuff = (x, y) => { const u = x - (tx - 240), v = y - 262; return u >= 0 && v >= -u * 0.3 && u <= 112 - Math.max(0, v) * 0.2 && y < H; };
  const part = (x, y) => {   // 1..5 a finger or the thumb, 6 the back of the hand, 7 the cuff, 0 none; and the tip
    if (inCuff(x, y)) return [7, 0];
    for (let k = 0; k < 5; k++) { const t = cap(x, y, caps[k]); if (t >= 0) return [k + 1, t]; }
    return cap(x, y, caps[5]) >= 0 ? [6, 0] : [0, 0];
  };
  for (let y = 170; y < H; y++) for (let x = Math.max(0, tx - 240); x <= Math.min(W - 1, tx + 3); x++) {
    const [k, t] = part(x, y); if (!k) continue;
    const nb = [part(x - 1, y)[0], part(x + 1, y)[0], part(x, y - 1)[0], part(x, y + 1)[0]];
    const out = nb.some((q) => q === 0), line = nb.some((q) => q !== k && q !== 0 && !(k === 6 || q === 6));   // the fingers' own lines (not into the back of the hand)
    let c = gp.s2;
    if (k === 7) c = out ? gp.void : gp.s1;
    else if (out && t > 0.8 && nb[1] === 0) c = gp.u6;   // the fingertips at the gap catch the hallway's light
    else if (out || line) c = gp.s1;
    const p = (y * W + x) * 4; D[p] = c[0]; D[p + 1] = c[1]; D[p + 2] = c[2]; D[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); LEAN_LAST.hand = [tx - 240, 170, 243, H - 170, 'code'];
}
// E (#381): a gold "move" with a left and a right arrow under the slit, until the player has moved his head once. Atlas text, the
// arrows drawn as pixels (the atlas has no arrow glyphs); gold on the lean's dark plate, no new colours.
function leanHint(ctx, xl, xr) {
  const g = glyphs('move', 'tiny'), cx = Math.round((xl + xr) / 2), y = LEAN.H - 40, gw = g.w, w = gw + 30, x0 = cx - (w >> 1);
  ctx.fillStyle = '#0a0814'; ctx.fillRect(x0, y - 3, w, 13);
  ctx.fillStyle = '#f1a934';
  for (let k = 0; k < g.pts.length; k += 2) ctx.fillRect(x0 + 15 + g.pts[k], y + g.pts[k + 1], 1, 1);
  for (let i = 0; i < 4; i++) { ctx.fillRect(x0 + 4 + i, y + 3 - i, 1, 1 + 2 * i); ctx.fillRect(x0 + w - 5 - i, y + 3 - i, 1, 1 + 2 * i); }   // the arrows: 4 px triangles
  LEAN_LAST.hint = [x0, y - 3, w, 13];
}
