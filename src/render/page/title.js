// ===========================================================================
// The title screen (#198, #199; design/title, claude/loot-night-title-handoff.md §2). It replaces the title's stand-in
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
  var SKY = ['#0a0814', '#1e1a3e', '#263160', '#2d4e80'];
  var bld = []; for (var b = 0, xx = -4; xx < 134; b++) { var w = 9 + hash(b, 1) * 16; bld.push([xx, xx + w, 18 + hash(b, 2) * 26 + (hash(b, 4) < 0.2 ? 14 : 0), hash(b, 3)]); xx += w + 1 + hash(b, 5) * 3; }
  function windowPx(u, v, x, y, t) {
    var gu = u * 130, gv = v * 100;
    if (Math.abs(gu - 104) < 0.6 && gv < 72 && gv > 30) return '#1e1a3e';
    if (Math.abs(gu - 104) < 1 && Math.abs(gv - 72) < 1) return (t % 1.6 < 0.8) ? '#d23c5a' : '#452c3d';
    for (var k = 0; k < bld.length; k++) { var B = bld[k]; if (gu >= B[0] && gu < B[1] && gv < B[2]) {
      var wx = Math.floor((gu - B[0]) / 2.6), wy = Math.floor(gv / 3.4), inW = ((gu - B[0]) % 2.6) < 1.3 && (gv % 3.4) < 1.6 && gu - B[0] > 1 && B[1] - gu > 1 && gv < B[2] - 2;
      if (inW) { var hh = hash(wx * 31 + k, wy); if (hh < 0.24) { var tw = hash(wx + k * 7, wy + Math.floor(t / 4)) < 0.05; return tw ? '#2d4e80' : hh < 0.07 ? '#81c1c8' : hh < 0.16 ? '#c7b18c' : '#aa8667'; } }
      return B[3] < 0.5 ? '#0a0814' : '#1e1a3e'; } }
    return ramp(SKY, 0.62 - gv * 0.006 + (gv < 22 ? 0.15 : 0), x, y);
  }
  var drops = []; for (var d = 0; d < 26; d++) drops.push([hash(d, 11), hash(d, 12), 0.03 + hash(d, 13) * 0.05]);

  // ---- light in the air: dust in the hallway's light and the monitor's ----
  var motes = []; for (var m = 0; m < 34; m++) motes.push([hash(m, 21), hash(m, 22), hash(m, 23), m < 20 ? 0 : 1]);
  var FB = META.faceBox, sparks = [[0.02, 0.04, 0], [0.99, 0.3, 1.7], [0.46, 0.27, 3.1], [0.8, 0.98, 4.4], [0.2, 0.99, 2.2], [0.64, 0.25, 5.2]].map(function (s) { return [FB[0] + s[0] * (FB[2] - FB[0]), FB[1] + s[1] * (FB[3] - FB[1]), s[2]]; });

  var P16 = META.p16.map(HX), N2 = {};
  var near2 = function (h) { if (N2[h]) return N2[h]; var c = C[h] || HX(h), ds = P16.map(function (p, k) { return [Math.hypot((p[0] - c[0]) * 0.9, (p[1] - c[1]) * 1.2, (p[2] - c[2]) * 0.8), k]; }).sort(function (a, b) { return a[0] - b[0]; });
    var f = ds[0][0] < 6 ? 0 : ds[0][0] / (ds[0][0] + ds[1][0]); return (N2[h] = [P16[ds[0][1]], P16[ds[1][1]], f]); };
  return {
    frame: function (D, t, o) {   // D: the frame's RGBA, the picture already in it (the reference drew into a cleared layer)
      var put = function (x, y, c) { if (x < 0 || y < 0 || x >= W || y >= H) return; var i = (y * W + x) * 4, n = near2(c), k = n[2] > 0 && bay(x * 5 + 3, y * 3 + 1) < n[2] * 0.95 ? n[1] : n[0]; D[i] = k[0]; D[i + 1] = k[1]; D[i + 2] = k[2]; D[i + 3] = 255; };
      drawGame(t);
      var flick = (t * 7.3) % 11 < 0.25;
      runs(META.mScreen, function (x, y) { var uv = hom(META.hScreen, x, y), gx = Math.min(GW - 1, Math.max(0, Math.floor(uv[0] * GW))), gy = Math.min(GH - 1, Math.max(0, Math.floor((1 - uv[1]) * GH)));
        var c = G[gy * GW + gx]; if (flick && bay(x, y) < 0.4) c = '#2d4e80'; if (gy % 2 === 0 && bay(x, y * 3) < 0.08) c = '#263160'; put(x, y, c); });
      runs(META.mWindow, function (x, y) { var uv = hom(META.hWindow, x, y), u = uv[0], v = uv[1], c = windowPx(u, v, x, y, t);
        var rs = (((x * 3 + y - Math.floor(t * 42)) % 23) + 23) % 23, col = hash(x >> 1, 7); if (rs < 1 && col < 0.35) c = c === '#0a0814' || c === '#1e1a3e' ? '#2d4e80' : '#5398b5';
        for (var k = 0; k < drops.length; k++) { var dr = drops[k], dv = (dr[1] - (t * dr[2]) % 1 + 1) % 1; if (Math.abs(u - dr[0]) < 0.006 && Math.abs(v - dv) < 0.012) c = v - dv > 0 ? '#81c1c8' : '#39719d'; }
        put(x, y, c); });
      // a glint sweeps across the gold every 6 s
      var gp = ((t % 6) / 1.3) * 420 - 60, L = META.logo;
      if (gp < 380) runs(META.mFace, function (x, y) { var q = (x - L[0]) - (y - L[1]) * 0.7 - gp; if (q > -3 && q < 3) put(x, y, Math.abs(q) < 1.2 ? '#f2efdc' : '#fae299'); });
      sparks.forEach(function (s) { var a = Math.sin(t * 2.1 + s[2]); if (a < 0.35) return; var r = a > 0.9 ? 3 : a > 0.7 ? 2 : 1, x = Math.round(s[0]), y = Math.round(s[1]);
        for (var k = -r; k <= r; k++) { put(x + k, y, Math.abs(k) === r ? '#f1a934' : '#fae299'); put(x, y + k, Math.abs(k) === r ? '#f1a934' : '#fae299'); } put(x, y, '#f2efdc'); });
      motes.forEach(function (mo, k) { var x, y;
        if (mo[3] === 0) { x = 70 + mo[0] * 190 + Math.sin(t * 0.4 + k) * 6; y = 150 + ((mo[1] * 200 + t * (3 + mo[2] * 5)) % 190); if (y > 330 - (x - 70) * 0.2) return; put(Math.round(x), Math.round(y), mo[2] < 0.4 ? '#aa8667' : '#8a614d'); }
        else { x = 300 + mo[0] * 170 + Math.sin(t * 0.3 + k) * 8; y = 150 + ((mo[1] * 110 - t * (2 + mo[2] * 3) + 1100) % 110); put(Math.round(x), Math.round(y), mo[2] < 0.5 ? '#2d4e80' : '#39719d'); } });
      // she blinks; now and then her reflection looks back at you
      var bl = t % 4.7; if (bl > 4.52) { put(META.herEye[0], META.herEye[1] - 1, META.lid); put(META.herEye[0] - 1, META.herEye[1] - 1, META.lid); put(META.herEye[0] + 1, META.herEye[1] - 1, META.lid); put(META.herEye[0], META.herEye[1], META.lid); put(META.herEye[0] - 1, META.herEye[1], META.lid); }
      if (o.twist && t % 17 > 16.78) META.mirrorEyes.forEach(function (p) { put(p[0], p[1], '#d23c5a'); });
      if (o.fade > 0) for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) if (bay(x2, y2) < o.fade) { var i2 = (y2 * W + x2) * 4; D[i2] = 10; D[i2 + 1] = 8; D[i2 + 2] = 20; D[i2 + 3] = 255; }
    }
  };
}


const TITLE = { ready: false, base: null, anim: null, canvas: null, ctx: null, img: null };
const TITLE_READY = new Promise((res) => {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0); TITLE.base = g.getImageData(0, 0, 640, 360).data;
    TITLE.anim = makeTitleAnim(TITLE_META);
    TITLE.canvas = document.createElement('canvas'); TITLE.canvas.width = 640; TITLE.canvas.height = 360;
    TITLE.ctx = TITLE.canvas.getContext('2d'); TITLE.img = TITLE.ctx.createImageData(640, 360);
    TITLE.ready = true; res();
  };
  im.onerror = () => res(); im.src = TITLE_BASE_SRC;
});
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
  const put = (px, py, c) => { if (px < 0 || py < 0 || px >= 640 || py >= 360) return; const i = (py * 640 + px) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  const ink = TITLE_HEX(hex), edge = TITLE_HEX('#0a0814');
  for (let k = 0; k < p.length; k += 2) for (const [ex, ey] of TITLE_N8) put(p[k] + x0 + ex, p[k + 1] + dy + ey, edge);
  for (let k = 0; k < p.length; k += 2) put(p[k] + x0, p[k + 1] + dy, ink);
  return g.w;
}
/** The title, one frame (640 x 360), or null until its picture has loaded. o: { t (s since it opened), twist,
 *  fade 0..1 (the press's Bayer fade), prompt (show PRESS ANY BUTTON this frame), next ('' or the night that comes
 *  next), ver }. */
function drawTitleLive(o) {
  if (!TITLE.ready) return null;
  const D = TITLE.img.data; D.set(TITLE.base);
  TITLE.anim.frame(D, o.t, { twist: o.twist !== false, fade: 0 });
  // the text (§2): the prompt in gold (the next action), the next night, the bottom row
  if (o.prompt) titleText(D, 'PRESS ANY BUTTON', 320, 309, 'dot16', '#f1a934', { align: 'c' });
  if (o.next) titleText(D, o.next, 320, 332, 'tiny', '#c7b18c', { align: 'c' });
  titleText(D, 'PLAYTEST BUILD v' + o.ver, 12, 344, 'tiny', '#39719d');
  titleText(D, 'Play with sound: her footsteps are your warning.', 320, 344, 'tiny', '#81c1c8', { align: 'c' });
  titleText(D, 'HALSKY LABS', 628 - 2, 336, 'dot16', '#c7b18c', { align: 'r', ls: 2 });   // its box's right edge at 628 holds the last letter's 2 px spacing (as the reference's CSS)
  // the press: an 8 x 8 Bayer fade to void over everything, text included (the reference's own, from its overlay)
  if (o.fade > 0) for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) if ((TITLE_BAYER[y & 7][x & 7] + 0.5) / 64 < o.fade) { const i = (y * 640 + x) * 4; D[i] = 10; D[i + 1] = 8; D[i + 2] = 20; D[i + 3] = 255; }
  TITLE.ctx.putImageData(TITLE.img, 0, 0);
  return TITLE.canvas;
}
const TITLE_BAYER = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
