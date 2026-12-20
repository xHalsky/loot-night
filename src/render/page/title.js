// ===========================================================================
// The title screen (#198, #199; design-archive-0.158:design/title, claude/loot-night-title-handoff.md §2). It replaces the title's stand-in
// (#195). The baked picture (title_img.js: the room, her, him, the lockup, the badge, 640 x 360, palette-exact), what
// moves drawn over it each frame (makeTitleAnim: the reference's runtime/title_overlay.js, ported as it is: the same
// numbers, timings and dithering into the 16), then the text (DotGothic16 at 16 px for the prompt and HALSKY LABS,
// Tiny5 at 8 px for the small lines, palette-exact with a 1 px void outline). Full frame, outside the fiction.
// ===========================================================================
function makeTitleAnim(META) {
  var W = 640, H = 360;
  var HX = function (s) { return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; };
  var C = {}; ['#0a0814','#1e1a3e','#263160','#2d4e80','#39719d','#5398b5','#81c1c8','#f2efdc','#241c2e','#452c3d','#6a4240','#8a614d','#aa8667','#c7b18c','#fae299',
    '#241939','#452750','#6b3b62','#925673','#b87a83','#d9a69c','#852e30','#c16229','#f1a934','#d23c5a','#8b5ad6','#749970','#aebb89','#135a54','#3f7960'].forEach(function (h) { C[h] = HX(h); });
  var BM = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
  var bay = function (x, y) { return (BM[y & 7][x & 7] + 0.5) / 64; };
  var hash = function (a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  var ramp = function (r, v, x, y) { v = v < 0 ? 0 : v > 1 ? 1 : v; var f = v * (r.length - 1), k = Math.floor(f); if (f - k > bay(x, y)) k++; return r[Math.min(r.length - 1, k)]; };
  var hom = function (h, x, y) { var d = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / d, (h[3] * x + h[4] * y + h[5]) / d]; };
  var runs = function (m, fn) { for (var k = 0; k < m.length; k += 3) for (var x = m[k + 1]; x <= m[k + 2]; x++) fn(x, m[k]); };

  // ---- the game on his monitor: Age of Judgment, a fight in the Shadow Crypt (96 x 60) ----
  var GW = 96, GH = 60, G = new Array(GW * GH);
  var gset = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < GW && y < GH) G[y * GW + x] = c; };
  var grect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) gset(x + i, y + j, c); };
  var STONE = ['#1e1a3e', '#263160', '#2d4e80', '#39719d', '#5398b5', '#81c1c8'];
  function drawGame(t) {
    for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) {
      var c; if (y < 40) { var ar = Math.abs(((x + 8) % 32) - 16) < 9 && y > 10 + Math.abs(((x + 8) % 32) - 16) * 0.6; c = ramp(STONE, ar ? 0.1 + y * 0.004 : 0.34 + y * 0.009, x, y); }
      else c = ((y - 40) % 4 === 0 || (x + ((y - 40) >> 2) * 5) % 10 === 0) ? '#1e1a3e' : ramp(STONE, 0.62 - (y - 40) * 0.025 + 0.35 * Math.max(0, 1 - Math.abs(x - 52) / 14), x, y);
      G[y * GW + x] = c;
    }
    // the iron angel in the back, one ember eye
    grect(44, 8, 9, 24, '#263160'); grect(45, 8, 1, 24, '#39719d'); grect(46, 4, 5, 5, '#2d4e80'); gset(47, 6, '#d23c5a'); grect(40, 10, 4, 14, '#263160'); grect(53, 10, 4, 14, '#263160');
    for (var a = 0; a < 7; a++) gset(48.5 + Math.cos(a * 0.8 - 2.6) * 5, 6 + Math.sin(a * 0.8 - 2.6) * 5, '#aa8667');
    // a legendary drop and its beam
    var bp = 0.6 + 0.4 * Math.sin(t * 3.2);
    for (y = 6; y < 44; y++) for (x = 49; x < 56; x++) { var dx = Math.abs(x - 52), av = bp * (1 - dx / 4) * Math.min(1, (y - 6) / 26); if (av > bay(x, y) * 0.9) gset(x, y, dx === 0 ? '#fae299' : av > 0.5 ? '#f1a934' : '#c16229'); }
    grect(50, 43, 5, 2, '#c16229'); gset(51, 43, '#fae299');
    // the party, marching order 1 to 4 from the right
    var hero = [['#5398b5', 34], ['#c16229', 26], ['#8b5ad6', 18], ['#f1a934', 10]];
    hero.forEach(function (h, k) { var x0 = h[1], y0 = 31 + (Math.sin(t * 5 + k) > 0.6 ? -1 : 0);
      grect(x0, y0 + 3, 4, 7, h[0]); grect(x0 + 1, y0, 3, 3, '#aa8667'); gset(x0 + 1, y0 + 1, '#0a0814'); grect(x0, y0 + 10, 1, 2, '#0a0814'); grect(x0 + 3, y0 + 10, 1, 2, '#0a0814');
      if (k === 0) { grect(x0 + 4, y0 + 3, 2, 6, '#39719d'); } if (k === 2) gset(x0 + 5, y0 + 2 + (t * 6 % 2 | 0), '#8b5ad6'); });
    // Hollows: iron frames with crimson eyes, one flinching from a hit
    var hit = (t * 1.3) % 1 < 0.12;
    [[64, 30], [74, 32], [83, 29]].forEach(function (e, k) { var x0 = e[0] + (hit && k === 0 ? 1 : 0), y0 = e[1];
      grect(x0, y0 + 3, 5, 9, hit && k === 0 ? '#f2efdc' : '#263160'); grect(x0 + 1, y0, 3, 4, '#1e1a3e'); gset(x0 + 1, y0 + 1, '#d23c5a'); grect(x0 - 2, y0 + 4, 2, 5, '#2d4e80');
      grect(x0 - 1, y0 - 3, 7, 1, '#0a0814'); grect(x0 - 1, y0 - 3, Math.round(7 * (k === 0 ? 0.35 : 0.8)), 1, '#d23c5a'); });
    if (hit) { gset(66, 25, '#f1a934'); gset(67, 25, '#f1a934'); gset(68, 24, '#f1a934'); }
    var ft = (t * 1.3) % 1; if (ft < 0.6) { gset(62, 26 - ft * 8, '#fae299'); gset(63, 26 - ft * 8, '#fae299'); }
    // the HUD: the skill bar in class colours, the ultimate gilded; the gold count
    grect(0, 51, GW, 9, '#0a0814'); grect(0, 51, GW, 1, '#452c3d');
    ['#5398b5', '#c16229', '#8b5ad6', '#f1a934'].forEach(function (c, k) { var x0 = 4 + k * 23;
      grect(x0, 53, 5, 5, '#263160'); gset(x0 + 2, 55, c); grect(x0 + 6, 53, 5, 5, '#263160'); gset(x0 + 8, 55, c);
      grect(x0 + 12, 53, 5, 5, (t * 2 + k) % 3 < 1.6 ? '#c16229' : '#852e30'); gset(x0 + 14, 55, '#fae299'); grect(x0, 59, 17, 1, '#749970'); });
    grect(2, 2, 3, 3, '#f1a934'); grect(6, 3, 10, 1, '#c7b18c');
  }

  // ---- the night outside his window: blocks of flats, lit windows, a TV mast, rain ----
  // (the city is 130 x 71 units behind the glass: where the glass is, the mast's column and the sky's colours come with the picture, #253)
  var SKY = META.sky ? META.sky.ramp : null, SK0 = META.sky ? META.sky.k0 : 0, SK1 = META.sky ? META.sky.k1 : 0, MAST = META.mast;
  var bld = META.city || [];
  function windowPx(u, v, x, y, t) {
    var gu = u * 130, gv = v * 100;
    if (Math.abs(gu - MAST) < 0.9 && gv < 66 && gv > 30) return '#39719d';
    if (Math.abs(gu - MAST) < 1 && Math.abs(gv - 66) < 1) return (t % 1.6 < 0.8) ? '#d23c5a' : '#452c3d';
    for (var k = 0; k < bld.length; k++) { var B = bld[k]; if (gu >= B[0] && gu < B[1] && gv < B[2]) {
      var wx = Math.floor((gu - B[0]) / 2.6), wy = Math.floor(gv / 3.4), inW = ((gu - B[0]) % 2.6) < 1.3 && (gv % 3.4) < 1.6 && gu - B[0] > 1 && B[1] - gu > 1 && gv < B[2] - 2;
      if (inW) { var hh = hash(wx * 31 + k, wy); if (hh < 0.24) { var tw = hash(wx + k * 7, wy + Math.floor(t / 4)) < 0.05; return tw ? '#2d4e80' : hh < 0.07 ? '#81c1c8' : hh < 0.16 ? '#c7b18c' : '#aa8667'; } }
      return B[3] < 0.5 ? '#0a0814' : '#1e1a3e'; } }
    return ramp(SKY, SK0 + SK1 * (1 - gv / 70), x, y);
  }
  var drops = []; for (var d = 0; d < 26; d++) drops.push([hash(d, 11), hash(d, 12), 0.03 + hash(d, 13) * 0.05]);

  // ---- light in the air: dust in the hallway's light and the monitor's ----
  // (the zones come with the picture: the warm ones where the hall door's light falls, the cool ones above the monitor; no dust where she stands)
  var DU = META.dust, motes = [];
  ['warm', 'cool'].forEach(function (kind) { DU[kind].forEach(function (z) { for (var q = 0; q < z.n; q++) { var m = motes.length; motes.push([hash(m, 21), hash(m, 22), hash(m, 23), kind === 'cool' ? 1 : 0, z.r]); } }); });
  var FB = META.faceBox, sparks = [[0.02, 0.04, 0], [0.99, 0.3, 1.7], [0.46, 0.27, 3.1], [0.8, 0.98, 4.4], [0.2, 0.99, 2.2], [0.64, 0.25, 5.2]].map(function (s) { return [FB[0] + s[0] * (FB[2] - FB[0]), FB[1] + s[1] * (FB[3] - FB[1]), s[2]]; });

  var HEXOF = {}; META.p16.forEach(function (h) { var c = HX(h); HEXOF[(c[0] << 16) | (c[1] << 8) | c[2]] = h; });
  var hexAt = function (D, x, y) { var i = (y * W + x) * 4; return HEXOF[(D[i] << 16) | (D[i + 1] << 8) | D[i + 2]] || '#0a0814'; };
  // the hall door's light breathes (a slow swell, now and then a dip as if the bulb caught): a share of its pixels one step lighter or darker
  // each colour's one step lighter (warmer) and darker among the picture's own: the nearest colour to it brightened or dimmed
  var UP = {}, DN = {}, lumOf = function (c) { return c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; };
  META.p16.forEach(function (h) { var c = HX(h), l = lumOf(c), bu = null, bd = null, du = 1e9, dd = 1e9, tu = [c[0] * 1.22 + 16, c[1] * 1.18 + 8, c[2] * 1.05], td = [c[0] * 0.8, c[1] * 0.78, c[2] * 0.82];
    META.p16.forEach(function (g) { if (g === h) return; var q = HX(g), lq = lumOf(q);
      var a = Math.hypot(q[0] - tu[0], q[1] - tu[1], q[2] - tu[2]); if (lq > l + 4 && a < du) { du = a; bu = g; }
      var b = Math.hypot(q[0] - td[0], q[1] - td[1], q[2] - td[2]); if (lq < l - 4 && b < dd) { dd = b; bd = g; } });
    if (bu && du < 70) UP[h] = bu; if (bd && dd < 70) DN[h] = bd; });
  var HL = META.hall, N2 = {}, P16 = META.p16.map(HX);
  var near2 = function (h) { if (N2[h]) return N2[h]; var c = C[h] || HX(h), ds = P16.map(function (p, k) { return [Math.hypot((p[0] - c[0]) * 0.9, (p[1] - c[1]) * 1.2, (p[2] - c[2]) * 0.8), k]; }).sort(function (a, b) { return a[0] - b[0]; });
    var f = ds[0][0] < 6 ? 0 : ds[0][0] / (ds[0][0] + ds[1][0]); return (N2[h] = [P16[ds[0][1]], P16[ds[1][1]], f]); };
  return {
    // o.phase (#201, the intro): 'under' draws only what lies under the logo (the monitor, the window), 'over' only what
    // lies over it (the glint and sparkles while o.gold, the dust, her blink, the twist), '' or absent all of it in the
    // reference's order. o.glintT: the glint's own clock (default t). o.air 0..1: the dust and her eyes dissolve in
    // with the background (1: all of them).
    frame: function (D, t, o) {   // D: the frame's RGBA, the picture already in it (the reference drew into a cleared layer)
      var under = o.phase !== 'over', over = o.phase !== 'under', air = o.air == null ? 1 : o.air, gT = o.glintT == null ? t : o.glintT;
      var putA = function (x, y, c) { if (air >= 1 || bay(x, y) < air) put(x, y, c); };
      var put = function (x, y, c) { if (x < 0 || y < 0 || x >= W || y >= H) return; var i = (y * W + x) * 4, n = near2(c), k = n[2] > 0 && bay(x * 5 + 3, y * 3 + 1) < n[2] * 0.95 ? n[1] : n[0]; D[i] = k[0]; D[i + 1] = k[1]; D[i + 2] = k[2]; D[i + 3] = 255; };
      if (under) {
      drawGame(t);
      var flick = (t * 7.3) % 11 < 0.25;
      runs(META.mScreen, function (x, y) { var uv = hom(META.hScreen, x, y), gx = Math.min(GW - 1, Math.max(0, Math.floor(uv[0] * GW))), gy = Math.min(GH - 1, Math.max(0, Math.floor((1 - uv[1]) * GH)));
        var c = G[gy * GW + gx]; if (flick && bay(x, y) < 0.4) c = '#2d4e80'; var band = ((y - t * 22) % 90 + 90) % 90; if (band < 3 && bay(x, y) < 0.3) c = '#263160'; if (gy % 2 === 0 && bay(x, y * 3) < 0.08) c = '#263160'; put(x, y, c); });
      runs(META.mWindow, function (x, y) { var uv = hom(META.hWindow, x, y), u = uv[0], v = uv[1], c = META.painted ? hexAt(D, x, y) : windowPx(u, v, x, y, t);
        var rs = (((x * 3 + y - Math.floor(t * 42)) % 23) + 23) % 23, col = hash(x >> 1, 7); if (rs < 1 && col < 0.35) c = c === '#0a0814' || c === '#1e1a3e' || c === '#263160' ? '#2d4e80' : '#5398b5';
        for (var k = 0; k < drops.length; k++) { var dr = drops[k], dv = (dr[1] - (t * dr[2]) % 1 + 1) % 1; if (Math.abs(u - dr[0]) < 0.006 && Math.abs(v - dv) < 0.012) c = v - dv > 0 ? '#81c1c8' : '#39719d'; }
        put(x, y, c); });
      }
      if (under && META.mHall) {
        var sw = Math.sin(t * 2 * Math.PI / 5.3) * 0.16 + Math.sin(t * 2 * Math.PI / 2.1) * 0.05, dip = (t % 9.4) > 9.22 ? -0.45 : 0, amt = sw + dip;
        runs(META.mHall, function (x, y) { var w = 1 - Math.hypot(x - HL[0], (y - HL[1]) * 1.4) / HL[2]; if (w <= 0) return; var a = Math.abs(amt) * w;
          if (bay(x * 3 + 1, y * 5 + 2) >= a) return; var c = hexAt(D, x, y), n = amt > 0 ? UP[c] : DN[c]; if (n) put(x, y, n); });
      }
      if (!over) return;
      // a glint sweeps across the gold every 6 s
      var gp = ((gT % 6) / 1.3) * 420 - 60, L = META.logo;
      if (o.gold !== false && gp < 380) runs(META.mFace, function (x, y) { var q = (x - L[0]) - (y - L[1]) * 0.7 - gp; if (q > -3 && q < 3) put(x, y, Math.abs(q) < 1.2 ? '#f2efdc' : '#fae299'); });
      if (o.gold !== false) sparks.forEach(function (s) { var a = Math.sin(t * 2.1 + s[2]); if (a < 0.35) return; var r = a > 0.9 ? 3 : a > 0.7 ? 2 : 1, x = Math.round(s[0]), y = Math.round(s[1]);
        for (var k = -r; k <= r; k++) { put(x + k, y, Math.abs(k) === r ? '#f1a934' : '#fae299'); put(x, y + k, Math.abs(k) === r ? '#f1a934' : '#fae299'); } put(x, y, '#f2efdc'); });
      motes.forEach(function (mo, k) { var r = mo[4], zw = r[2] - r[0], zh = r[3] - r[1], x, y;
        if (mo[3] === 0) { x = r[0] + mo[0] * zw + Math.sin(t * 0.4 + k) * 6; y = r[1] + (((mo[1] * zh + t * (3 + mo[2] * 5)) % zh) + zh) % zh; }
        else { x = r[0] + mo[0] * zw + Math.sin(t * 0.3 + k) * 8; y = r[1] + (((mo[1] * zh - t * (2 + mo[2] * 3)) % zh) + zh) % zh; }
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        for (var q = 0; q < DU.skip.length; q++) { var sk = DU.skip[q]; if (x >= sk[0] && y >= sk[1] && x <= sk[2] && y <= sk[3]) return; }
        // a speck shows against what is behind it: dark on the lit wall, light in the dark
        var i = (y * W + x) * 4, lit = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15;
        if (mo[3] === 0) putA(x, y, lit > 110 ? (mo[2] < 0.4 ? '#8a614d' : '#925673') : (mo[2] < 0.4 ? '#aa8667' : '#c7b18c'));
        else putA(x, y, lit > 90 ? '#263160' : (mo[2] < 0.5 ? '#2d4e80' : '#39719d')); });
      // she blinks (her eyes' whites painted with skin); and in the framed mirror (the painting's poster, #254) her reflection looks back at you: its eyes go crimson for 0.22 s every 17 s
      var bl = t % 4.7; if (bl > 4.52) META.blink.forEach(function (p) { putA(p[0], p[1], p[2]); });
      if (o.twist && t % 17 > 16.78) META.twist.forEach(function (p) { putA(p[0], p[1], '#d23c5a'); });
      if (o.fade > 0) for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) if (bay(x2, y2) < o.fade) { var i2 = (y2 * W + x2) * 4; D[i2] = 10; D[i2 + 1] = 8; D[i2 + 2] = 20; D[i2 + 3] = 255; }
    }
  };
}


const TITLE = { ready: false, base: null, bg: null, parts: null, anim: null, canvas: null, ctx: null, img: null };
const titleRGBA = (src) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); res({ w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }); }; im.onerror = () => res(null); im.src = src; });
const TITLE_READY = Promise.all([titleRGBA(TITLE_BASE_SRC), titleRGBA(TITLE_BG_SRC), titleRGBA(TITLE_PARTS_SRC)]).then(([base, bg, atlas]) => {
  if (!base || !bg || !atlas) return;
  TITLE.base = base.d; TITLE.bg = bg.d;
  // each part of the logo and the badge (#201): its pixels at its own place, and its box as an image (for scaling)
  TITLE.parts = {};
  for (const name of TITLE_PARTS.order) {
    const [x0, y0, w, h, ay] = TITLE_PARTS.boxes[name], xs = [], ys = [], cs = [], box = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((ay + y) * atlas.w + x) * 4; if (!atlas.d[i + 3]) continue;
      xs.push(x0 + x); ys.push(y0 + y); cs.push(atlas.d[i], atlas.d[i + 1], atlas.d[i + 2]); box.set([atlas.d[i], atlas.d[i + 1], atlas.d[i + 2], 255], (y * w + x) * 4); }
    TITLE.parts[name] = { x0, y0, w, h, xs: Int16Array.from(xs), ys: Int16Array.from(ys), cs: Uint8Array.from(cs), box };
  }
  TITLE.anim = makeTitleAnim(TITLE_META);
  TITLE.canvas = document.createElement('canvas'); TITLE.canvas.width = 640; TITLE.canvas.height = 360;
  TITLE.ctx = TITLE.canvas.getContext('2d'); TITLE.img = TITLE.ctx.createImageData(640, 360);
  TITLE.ready = true;
});

// ---------------------------------------------------------------- the intro (#201)
// The title opens on void and builds itself in the order the lockup is made: the room dissolves in (a Bayer fade from
// void), "Baby, wait" is painted on with the brush left to right, its three hearts pop in one after another, the cloth
// banner unfurls from its left tail like a flag, rippling until it settles, LOOT's carved letters drop in one by one and
// land with a thud that shakes the screen, the glow of loot blooms behind them, the heap of treasure rises at their foot,
// the coins drop onto the stack and the loose ones are tossed up out of the heap, the sponsor badge slides in from the
// right, and last the words. Then the glint sweeps the gold. Times in seconds from the title's opening.
const TI = {
  bg: [0, 1.0],                     // the room: dissolves in from void
  brush: [0.8, 0.7],                // Baby, wait: painted left to right
  hearts: [1.45, 0.15, 0.24],       // the three hearts: the first, between them, each pop
  banner: [1.7, 0.85, 2.3, 0.8],    // the banner: unfurls from, over; ripples until it settles from, over
  wave: [1.4, 0.035, 4.5, 1.5],     // its cloth, gently (#202): the swell (px), its length (rad/px), its speed (rad/s), the front's lift (px)
  letters: [2.3, 0.15, 0.3, 0.14],  // L, O, O, T: the first drops at, between them, the fall, the bounce
  shake: [0.18, 3, 2],              // a landing's shake: how long, L's, the others' (px)
  glow: [2.85, 0.5],                // the glow of loot blooms behind the word
  heap: [2.85, 0.32],               // the heap rises at its foot
  bed: [3.05, 0.12],                // the stack's bed (its outline and shadow line)
  coins: [3.1, 0.09, 0.17],         // the coins drop onto the stack (the loose one first, the stood one last): from, between, the fall
  fly: [3.2, 0.08, 0.5],            // the tossed coins: from, between, the flight
  badge: [3.65, 0.35],              // the sponsor badge slides in from the right
  text: [3.9, 0.3],                 // the words dissolve in
  end: 4.25,                        // the buttons show (#426); the glint begins its first sweep
};
const tiK = (t, [a, d]) => Math.max(0, Math.min(1, (t - a) / d));
const tiOut = (u) => 1 - (1 - u) * (1 - u);
const tiBack = (u) => { const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const tiBay = (x, y) => (TITLE_BAYER[y & 7][x & 7] + 0.5) / 64;
const tiHash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** A part's pixels into the frame, each through map(x, y) -> [X, Y] (its place this frame) or null (not yet). */
function tiLayer(D, name, map) {
  const P = TITLE.parts[name]; if (!P) return;
  for (let k = 0; k < P.xs.length; k++) { const q = map(P.xs[k], P.ys[k]); if (!q) continue; const X = q[0], Y = q[1];
    if (X < 0 || Y < 0 || X >= 640 || Y >= 360) continue; const i = (Y * 640 + X) * 4; D[i] = P.cs[k * 3]; D[i + 1] = P.cs[k * 3 + 1]; D[i + 2] = P.cs[k * 3 + 2]; D[i + 3] = 255; }
}
/** A part scaled about its own centre (the hearts' pop): sampled back from the frame, so it grows without holes. */
function tiScaled(D, name, sc, dx = 0, dy = 0) {
  const P = TITLE.parts[name]; if (!P || sc <= 0) return;
  const cx = P.x0 + P.w / 2, cy = P.y0 + P.h / 2, rx = Math.ceil(P.w / 2 * sc) + 1, ry = Math.ceil(P.h / 2 * sc) + 1;
  for (let Y = Math.floor(cy - ry); Y <= cy + ry; Y++) for (let X = Math.floor(cx - rx); X <= cx + rx; X++) {
    const sx = Math.floor(cx + (X + 0.5 - cx) / sc), sy = Math.floor(cy + (Y + 0.5 - cy) / sc), bx = sx - P.x0, by = sy - P.y0;
    if (bx < 0 || by < 0 || bx >= P.w || by >= P.h || !P.box[(by * P.w + bx) * 4 + 3]) continue;
    const XX = X + dx, YY = Y + dy; if (XX < 0 || YY < 0 || XX >= 640 || YY >= 360) continue;
    const j = (by * P.w + bx) * 4, i = (YY * 640 + XX) * 4; D[i] = P.box[j]; D[i + 1] = P.box[j + 1]; D[i + 2] = P.box[j + 2]; D[i + 3] = 255; }
}
/** How each part stands at intro time t: a map for tiLayer (null: none of it yet; 'all': at rest), or a scale. */
function tiParts(t) {
  const out = {};
  const B = TITLE.parts.brush, k = tiK(t, TI.brush);
  out.brush = k >= 1 ? 'all' : k <= 0 ? null : ((front) => (x, y) => (x + tiHash(y, 3) * 8 - (y - B.y0) * 0.18 < front ? [x, y] : null))(B.x0 - 12 + k * (B.w + 30));
  const hs = ['heart0', 'heart1', 'heart2'].filter((n) => TITLE.parts[n]).sort((a, b) => TITLE.parts[a].x0 - TITLE.parts[b].x0);
  hs.forEach((n, i) => { const u = tiK(t, [TI.hearts[0] + i * TI.hearts[1], TI.hearts[2]]); out[n] = u >= 1 ? 'all' : u <= 0 ? null : { scale: u < 0.6 ? 1.35 * u / 0.6 : 1.35 - 0.35 * (u - 0.6) / 0.4 }; });
  { // the banner: unrolls from its left tail, the cloth rippling; the front lifts as it comes; then it settles
    const N = TITLE.parts.banner, u = tiOut(tiK(t, [TI.banner[0], TI.banner[1]])), calm = tiK(t, [TI.banner[2], TI.banner[3]]);
    if (u <= 0) out.banner = null; else if (calm >= 1) out.banner = 'all';
    else { const front = N.x0 - 2 + u * (N.w + 4), [A0, k, w, L] = TI.wave, A = A0 * (1 - calm) * (1 - calm), om = t * w;
      out.banner = (x, y) => { if (x > front) return null; const lift = u < 1 ? -L * Math.exp(-(front - x) / 14) : 0;
        return [x, y + Math.round(A * Math.sin((x - N.x0) * k - om) * Math.min(1, (x - N.x0 + 8) / 40) + lift)]; }; } }
  // LOOT: each letter drops in and lands with a small bounce
  ['L', 'O1', 'O2', 'T'].forEach((n, i) => { const a = TI.letters[0] + i * TI.letters[1], u = (t - a) / TI.letters[2], v = (t - a - TI.letters[2]) / TI.letters[3];
    out[n] = u <= 0 ? null : u < 1 ? ((dy) => (x, y) => [x, y + dy])(-Math.round((1 - u) * (1 - u) * 240)) : v < 1 ? ((dy) => (x, y) => [x, y + dy])(-Math.round(3 * Math.sin(Math.PI * v))) : 'all'; });
  { const G = TITLE.parts.glow, u = tiOut(tiK(t, TI.glow)), cx = G.x0 + G.w / 2, cy = G.y0 + G.h / 2 + 6;
    out.glow = u <= 0 ? null : u >= 1 ? 'all' : (x, y) => (Math.hypot((x - cx) / (G.w / 2), (y - cy) / (G.h / 2)) < u * 1.08 - tiBay(x, y) * 0.12 ? [x, y] : null); }
  { const Hp = TITLE.parts.heap, u = tiOut(tiK(t, TI.heap)), bot = Hp.y0 + Hp.h - 1, dy = Math.round((1 - u) * 26);
    out.heap = u <= 0 ? null : u >= 1 ? 'all' : (x, y) => (y + dy <= bot ? [x, y + dy] : null); }
  { const u = tiK(t, TI.bed); out.coinbed = u <= 0 ? null : u >= 1 ? 'all' : (x, y) => (tiBay(x, y) < u ? [x, y] : null); }
  ['loose', 'stack0', 'stack1', 'stack2', 'stack3', 'stand'].forEach((n, i) => { const u = tiK(t, [TI.coins[0] + i * TI.coins[1], TI.coins[2]]);
    out[n] = u <= 0 ? null : u >= 1 ? 'all' : ((dy, k) => (x, y) => (tiBay(x, y) < k ? [x, y + dy] : null))(-Math.round((1 - u) * (1 - u) * 34), Math.min(1, u * 3)); });
  { const Hp = TITLE.parts.heap;
    ['fly0', 'fly1', 'fly2', 'fly3'].forEach((n, i) => { const F = TITLE.parts[n], u = tiK(t, [TI.fly[0] + i * TI.fly[1], TI.fly[2]]);
      if (u <= 0) { out[n] = null; return; } if (u >= 1) { out[n] = 'all'; return; }
      const ex = F.x0 + F.w / 2, ey = F.y0 + F.h / 2, sx = Math.max(Hp.x0 + 10, Math.min(Hp.x0 + Hp.w - 10, ex)), sy = Hp.y0 + 4, e = tiOut(u);
      const cx = sx + (ex - sx) * e, cy = sy + (ey - sy) * e - 34 * 4 * e * (1 - e), dx = Math.round(cx - ex), dy = Math.round(cy - ey), k = Math.min(1, u * 4);
      out[n] = (x, y) => (tiBay(x, y) < k ? [x + dx, y + dy] : null); }); }
  { const u = tiK(t, TI.badge), dx = Math.round((1 - tiBack(u)) * 190); out.badge = u <= 0 ? null : u >= 1 ? 'all' : (x, y) => [x + dx, y]; }
  return out;
}
/** The intro's shake this frame: LOOT's letters landing. */
function tiShake(t) {
  let a = 0; ['L', 'O1', 'O2', 'T'].forEach((n, i) => { const land = TI.letters[0] + i * TI.letters[1] + TI.letters[2], e = t - land;
    if (e >= 0 && e < TI.shake[0]) a = Math.max(a, (i === 0 ? TI.shake[1] : TI.shake[2]) * (1 - e / TI.shake[0])); });
  return a ? [Math.round(Math.sin(t * 97) * a), Math.round(Math.cos(t * 71) * a * 0.6)] : [0, 0];
}
/** The frame during the intro: the background (dissolving in), what lies under the logo, every shadow, the parts in
 *  their order, then what lies over the logo. Once it has all landed it is the picture again, pixel for pixel. */
function tiCompose(D, t, o) {
  const bgK = tiK(t, TI.bg), st = tiParts(t), names = TITLE_PARTS.order;
  D.set(TITLE.bg);
  const draw = (n, map, sh) => { if (map === null || map === undefined) return; if (map === 'all') tiLayer(D, n, (x, y) => [x, y]);
    else if (typeof map === 'function') tiLayer(D, n, sh ? (x, y) => map(x - 3, y - 4) && ((q) => [q[0] + 3, q[1] + 4])(map(x - 3, y - 4)) : map);
    else if (map.scale != null) tiScaled(D, n, map.scale); };
  for (const n of names) if (n.endsWith('~')) { const m = st[n.slice(0, -1)]; if (m && m.scale != null) tiScaled(D, n, m.scale); else draw(n, m, true); }
  // the monitor and the window run over the logo's shadows, as in the picture (the room's lights through the blinds)
  TITLE.anim.frame(D, o.t, { phase: 'under', twist: false, fade: 0 });
  if (bgK < 1) for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) if (tiBay(x, y) >= bgK) { const i = (y * 640 + x) * 4; D[i] = 10; D[i + 1] = 8; D[i + 2] = 20; D[i + 3] = 255; }
  for (const n of names) if (!n.endsWith('~')) draw(n, st[n], false);
  TITLE.anim.frame(D, o.t, { phase: 'over', twist: o.twist !== false && bgK >= 1, gold: false, air: bgK, fade: 0 });
}
const TITLE_HEX = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const TITLE_N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
/** A line of text into the frame's RGBA: palette-exact, a 1 px void outline (8 neighbours) on the grid. top: its box's
 *  top as the spec gives it (the reference laid the text out in CSS, where the ink starts 1 px under the box's top: the
 *  stills' places); align 'l' | 'c' | 'r'; ls letter spacing (px). Returns its width. */
function titleText(D, str, x, top, f, hex, o = {}) {
  const g = glyphs(str, f, o.ls || 0), p = g.pts;
  if (!p.length) return g.w;
  let minY = 1e9; for (let k = 1; k < p.length; k += 2) minY = Math.min(minY, p[k]);
  const x0 = Math.round(o.align === 'c' ? x - g.w / 2 : o.align === 'r' ? x - g.w : x), dy = top + 1 - minY;
  const k = o.k == null ? 1 : o.k;   // dissolving in (#201): a Bayer threshold
  const put = (px, py, c) => { if (px < 0 || py < 0 || px >= 640 || py >= 360 || (k < 1 && tiBay(px, py) >= k)) return; const i = (py * 640 + px) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  const ink = TITLE_HEX(hex), edge = TITLE_HEX('#0a0814');
  if (o.edge !== false) for (let k = 0; k < p.length; k += 2) for (const [ex, ey] of TITLE_N8) put(p[k] + x0 + ex, p[k + 1] + dy + ey, edge);
  for (let k = 0; k < p.length; k += 2) put(p[k] + x0, p[k + 1] + dy, ink);
  return g.w;
}
/** The title, one frame (640 x 360), or null until its picture has loaded. o: { t (s since it opened), intro (s into
 *  the intro; absent: over), glintT (the glint's clock), twist, next (the caption above the buttons: '' or the night that
 *  comes next, or "Week two is coming."), menu (#426: { plates: [{ x, y, w, h, label, kind, focus, down }], box }), ver, fs
 *  (the Fullscreen button: { label, hot }, or null where the page can't go fullscreen) }. */
function drawTitleLive(o) {
  if (!TITLE.ready) return null;
  const D = TITLE.img.data, it = o.intro == null ? 99 : o.intro;
  if (it < TI.end) tiCompose(D, it, o);   // the intro (#201): it builds itself
  else { D.set(TITLE.base); TITLE.anim.frame(D, o.t, { twist: o.twist !== false, fade: 0, glintT: o.glintT, gold: o.gold }); }   // the picture, and what moves over it
  // the text (§2): the caption over the buttons, the bottom row
  const tk = it < TI.end ? tiK(it, TI.text) : 1;   // the words dissolve in last
  if (tk > 0) {
    // the night line is the menu window's title now (0.366.0, PC-98 style): drawn with the window, below
    { const Hp = TITLE.parts.heap; titleText(D, 'PRE-ALPHA PLAYTEST', 320, Hp.y0 + Hp.h + 4, 'tiny', '#c7b18c', { align: 'c', ls: 2, k: tk }); }   // the build's stage, under the logo (Paweł, 12-11)
    titleText(D, 'BUILD v' + o.ver, 12, 344, 'tiny', '#39719d', { k: tk });
    titleText(D, 'Play with sound: her footsteps are your warning.', 320, 344, 'tiny', '#81c1c8', { align: 'c', k: tk });
  }
  if (tk > 0) titleCard(D, tk);   // the Halsky Labs card, top left (0.367.0): it dissolves in with the words, as the old badge did
  TITLE_FS = null;
  if (o.fs && tk > 0) titleFs(D, o.fs, tk);
  if (o.menu && it >= TI.end) titleMenu(D, o.menu, o.next || '');   // the menu window once the intro has landed (#426; PC-98, 0.366.0)
  const [sx, sy] = it < TI.end ? tiShake(it) : [0, 0];   // LOOT's letters landing shake the screen
  if (sx || sy) { TITLE.ctx.fillStyle = '#0a0814'; TITLE.ctx.fillRect(0, 0, 640, 360); }
  TITLE.ctx.putImageData(TITLE.img, sx, sy);
  return TITLE.canvas;
}
// ---- the title's menu (#426; its look PC-98 since 0.366.0, claude/loot-night-title-pc98-menu.md): one command window, an
// inverse bar on the focused row with a wedge cursor, the night line set into the window's top border. Unscii-16 (u16) for the
// labels and the box's lines, Unscii-8 (u8) for the window's title. Moonwell 32, palette-exact, no dither.
function tiFill(D, x, y, w, h, hex) {
  const c = TITLE_HEX(hex);
  for (let yy = Math.max(0, y); yy < Math.min(360, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(640, x + w); xx++) { const i = (yy * 640 + xx) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; }
}
/** A string in a pixel face with its capitals' top at y (the atlas's own y), its pen at x ('c': centred on x), whole pixels;
 *  shadow: a 1 px void copy down-right first. Returns its width. */
function tiCapText(D, str, x, capTop, f, hex, o = {}) {
  const g = glyphs(str, f), p = g.pts, x0 = Math.round(o.align === 'c' ? x - g.w / 2 : x);
  if (o.shadow) for (let k = 0; k < p.length; k += 2) tiFill(D, p[k] + x0 + 1, p[k + 1] + capTop + 1, 1, 1, '#0a0814');
  for (let k = 0; k < p.length; k += 2) tiFill(D, p[k] + x0, p[k + 1] + capTop, 1, 1, hex);
  return g.w;
}
const U16_TOP = 2, U8_TOP = 0;   // where the capitals start in the 8 x 16 and 8 x 8 cells (spec section 2): a glyph origin is the cell's top
/** The window: a 2 px void shadow right and below (offset 2), then 1 px moon, 1 px void, 1 px steel, the navy fill. title: set
 *  into the top border in Unscii-8, centred, the three border rows cut for its width plus 5 px a side, its top 2 px above. */
function tiWindow(D, x, y, w, h, title, titleHex) {
  tiFill(D, x + 2, y + 2, w, h, '#0a0814');
  tiFill(D, x, y, w, h, '#f2efdc'); tiFill(D, x + 1, y + 1, w - 2, h - 2, '#0a0814'); tiFill(D, x + 2, y + 2, w - 4, h - 4, '#5398b5');
  tiFill(D, x + 3, y + 3, w - 6, h - 6, '#1e1a3e');
  if (!title) return;
  const tw = glyphs(title, 'u8').w, tx = Math.round(x + w / 2 - tw / 2);
  tiFill(D, tx - 5, y, tw + 10, 3, '#1e1a3e');
  tiCapText(D, title, tx, y - 2 + U8_TOP, 'u8', titleHex, { shadow: true });
}
/** The wedge cursor: 5 x 9, its rows 1, 2, 3, 4, 5, 4, 3, 2, 1 wide, pointing right. */
function tiWedge(D, x, y, hex) { for (let r = 0; r < 9; r++) tiFill(D, x, y + r, Math.min(r, 8 - r) + 1, 1, hex); }
/** One row of the window: the focused row an inverse bar (gold; YES crimson; pressed pale gold, a pressed YES dark crimson) with the
 *  wedge at its x + 4, y + 4 and the label in void (moon on crimson); an unfocused row no bar, its label moon with a void shadow.
 *  The label's glyph origin 1 px below the bar's top, its x the bar's x + 16; in the box (centred: true) the wedge, a 7 px gap
 *  and the label are centred on the bar as a group. */
function tiRow(D, p, centred) {
  const tw = glyphs(p.label, 'u16').w, lx = centred ? Math.round(p.x + p.w / 2 - (5 + 7 + tw) / 2) + 12 : p.x + 16, wx = lx - 12;
  const capTop = p.y + 1 + U16_TOP;
  if (!p.focus) { tiCapText(D, p.label, lx, capTop, 'u16', '#f2efdc', { shadow: true }); return; }
  const crim = p.kind === 'crimson', bar = p.down ? (crim ? '#852e30' : '#fae299') : (crim ? '#d23c5a' : '#f1a934'), ink = crim ? '#f2efdc' : '#0a0814';
  tiFill(D, p.x, p.y, p.w, p.h, bar);
  tiWedge(D, centred ? wx : p.x + 4, p.y + 4, ink);
  tiCapText(D, p.label, lx, capTop, 'u16', ink);
}
/** The menu window with its rows, and over them (the title dimmed under a 50% void checker) the confirm box: the same window, its
 *  question in the top border, two lines, YES and NO as bars. caption: the night line (the window's title), or ''. */
function titleMenu(D, m, caption) {
  const rows = m.box ? [] : m.plates;
  if (rows.length) tiWindow(D, 240, 262, 160, rows.length > 1 ? 57 : 37, caption, '#d9a69c');
  for (const p of rows) tiRow(D, p, false);
  if (!m.box) return;
  for (let y = 0; y < 360; y++) for (let x = (y & 1); x < 640; x += 2) { const i = (y * 640 + x) * 4; D[i] = 10; D[i + 1] = 8; D[i + 2] = 20; D[i + 3] = 255; }
  tiWindow(D, 180, 135, 280, 90, 'START A NEW GAME?', '#f1a934');
  tiCapText(D, 'Your saved game will be erased.', 320, 156 + U16_TOP, 'u16', '#f2efdc', { align: 'c' });
  tiCapText(D, 'This cannot be undone.', 320, 174 + U16_TOP, 'u16', '#d23c5a', { align: 'c' });
  for (const p of m.plates) tiRow(D, p, true);
}
/** The Halsky Labs card (0.367.0, claude/loot-night-halsky-mark.md): HALSKY_CARD (logos.js) at 1 x with its top-left pixel at
 *  (5, 5), palette-exact, never scaled; k below 1 thins it by the Bayer (the intro's dissolve). The old badge was in the picture
 *  (bottom right) and is gone from it. */
const TITLE_CARD_AT = [5, 5], TITLE_CARD_RGB = {};
for (const [ch, hex] of [['V', '#0a0814'], ['M', '#f2efdc'], ['B', '#c7b18c'], ['N', '#263160'], ['T', '#39719d']]) TITLE_CARD_RGB[ch] = TITLE_HEX(hex);
function titleCard(D, k) {
  const [X, Y] = TITLE_CARD_AT;
  for (let y = 0; y < HALSKY_CARD.length; y++) { const r = HALSKY_CARD[y];
    for (let x = 0; x < r.length; x++) { if (k < 1 && tiBay(X + x, Y + y) >= k) continue; const c = TITLE_CARD_RGB[r[x]], i = ((Y + y) * 640 + X + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; } }
}
/** The Fullscreen button (#229), top right, in the bottom row's parchment (gold when pointed at, the next action's
 *  colour): four corner marks, then the word and its key. Its box (grid px) is kept for the pointer. */
let TITLE_FS = null;
function titleFs(D, fs, k) {
  const hex = fs.hot ? '#f1a934' : '#c7b18c', top = 8, right = 628;
  const w = titleText(D, fs.label, right, top, 'tiny', hex, { align: 'r', k });
  const ix = right - w - 13, iy = top + 1, ink = TITLE_HEX(hex), edge = TITLE_HEX('#0a0814');
  const pts = []; for (const [cx, cy, dx, dy] of [[0, 0, 1, 1], [8, 0, -1, 1], [0, 6, 1, -1], [8, 6, -1, -1]]) {   // a 9 x 7 frame's corners
    pts.push([cx, cy], [cx + dx, cy], [cx + 2 * dx, cy], [cx, cy + dy], [cx, cy + 2 * dy]);
  }
  const put = (px, py, c) => { if (px < 0 || py < 0 || px >= 640 || py >= 360 || (k < 1 && tiBay(px, py) >= k)) return; const i = (py * 640 + px) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  for (const [x, y] of pts) for (const [ex, ey] of TITLE_N8) put(ix + x + ex, iy + y + ey, edge);
  for (const [x, y] of pts) put(ix + x, iy + y, ink);
  TITLE_FS = { x: ix - 3, y: top - 3, w: right - ix + 6, h: 15 };
}
const titleFsBox = () => TITLE_FS;
/** When the intro has all landed (s from the title's opening): the buttons show from here. */
const titleIntroEnd = () => TI.end;
const TITLE_BAYER = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
