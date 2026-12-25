// ===========================================================================
// The bed ladder (claude/loot-night-bed-ladder.md, #625), in the zip's frame, 1:1 on the grid: her on the pillow, the lock of hair that swings back, the duvet she won't let go of, the morning. The cloth is bent per pixel: every grid pixel
// looks up where its cloth came from and takes the nearest of the picture's own colours, so nothing is ever between two pixels or a new colour. Shapes and timing are the approved page's. Three sets of 48 colours: the lamp, the moon,
// the morning (tools/art/bed_ladder_pass.py).
//   v = { b (systems/bedLadder.ts), art: (key) => image, at: BED_AT, gold: the label's words or '', lamp: blink, typed, fade 0..1, tug: BED_TUG_PX, ring }
// ===========================================================================
const BD_LIFT = { x: 109, y: 55, w: 160, h: 134, n: 15 }, BD_SET = (k) => fmSet(k === 'chest' ? 'night:day' : k === 'hair' || k === 'awake' || k === 'lift' ? 'night:lamp' : 'night:moon');
let BD_CV = null, BD_ID = null, BD_U = null, BD_FRAME = null, BD_16 = null, BD_PIC = null, BD_KEY = '';
const bdS = (a, b, v) => fmEase(fmC((v - a) / (b - a)));
/** A region of the picture that follows the pull, each pixel by how much (0..1); the page's own shapes, given in its pixels (twice the grid's). */
function bdCloth(x0, y0, w, h, f) { const m = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = f((x0 + i + 0.5) * 2, (y0 + j + 0.5) * 2); return { x0, y0, w, h, m }; }
let BD_Q1 = null, BD_Q2 = null;
const bdQ1 = () => (BD_Q1 ||= bdCloth(150, 215, 280, 115, (x, y) => { const q = Math.exp(-(((x - 540) / 150) ** 2 + ((y - 560) / 105) ** 2)), v = 0.22 * Math.exp(-(((x - 700) / 260) ** 2 + ((y - 470) / 170) ** 2)), s = bdS(596, 666, x); return Math.max(q, v) * (fmC((y - 498) / 66) * (1 - s) + s) * bdS(860, 770, x) * bdS(430, 470, y) * bdS(300, 350, x); }));   // the corner in front of him; her arm and her leg stay still
const bdQ2 = () => (BD_Q2 ||= bdCloth(60, 75, 480, 255, (x, y) => Math.exp(-(((x - 600) / 235) ** 2)) * bdS(170, 430, y) * bdS(120, 240, x) * bdS(1080, 940, x)));   // the fight: her fists, her shoulders and the cloth between them move together
/** Picture `k` into BD_PIC with its cloth pushed by (ox, oy): the push is worked out on a 4 pixel grid and read between the points. */
function bdWarp(k, q, ox, oy) {
  const set = BD_SET(k), P = fmIx(BD_ART(k), set).ix, G = 4, { x0, y0, w, h, m } = q, gw = (w >> 2) + 2, gh = (h >> 2) + 2, K = (q.K ||= new Float32Array(gw * gh)), pal = set.pal, p32 = set.p32;
  for (let i = 0; i < FM_N; i++) BD_PIC[i] = p32[P[i]];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const X = i * G, Y = j * G; let e = m[Math.min(h - 1, Y) * w + Math.min(w - 1, X)]; for (let n = 0; n < 5 && e > 0.002; n++) { const a = fmC(X - ox * e, 0, w - 1) | 0, b = fmC(Y - oy * e, 0, h - 1) | 0; e = (e + m[b * w + a]) / 2; } K[j * gw + i] = e; }
  for (let gj = 0; gj * G < h; gj++) for (let gi = 0; gi * G < w; gi++) {
    const c = gj * gw + gi, k0 = K[c], k1 = K[c + 1], k2 = K[c + gw], k3 = K[c + gw + 1]; if (k0 < 0.004 && k1 < 0.004 && k2 < 0.004 && k3 < 0.004) continue;
    for (let j = gj * G; j < Math.min(h, gj * G + G); j++) { const f = (j - gj * G) / G, ka = k0 + (k2 - k0) * f, ks = (k1 + (k3 - k1) * f - ka) / G;
      for (let i = gi * G, n = 0; i < Math.min(w, gi * G + G); i++, n++) {
        const e = ka + ks * n, x = fmC(i + x0 - ox * e, 0, FM_W - 1.01), y = fmC(j + y0 - oy * e, 0, FM_H - 1.01), a = x | 0, b = y | 0, fx = x - a, fy = y - b, s = b * FM_W + a, p0 = pal[P[s]], p1 = pal[P[s + 1]], p2 = pal[P[s + FM_W]], p3 = pal[P[s + FM_W + 1]], w3 = fx * fy, w1 = fx - w3, w2 = fy - w3, w0 = 1 - fx - w2;
        BD_PIC[(j + y0) * FM_W + i + x0] = p0 === p1 && p0 === p2 && p0 === p3 ? p32[P[s]] : p32[fmNear(set, p0[0] * w0 + p1[0] * w1 + p2[0] * w2 + p3[0] * w3, p0[1] * w0 + p1[1] * w1 + p2[1] * w2 + p3[1] * w3, p0[2] * w0 + p1[2] * w1 + p2[2] * w2 + p3[2] * w3)];
      } }
  }
}
let BD_ART = () => null;
function bdPut(k) { const set = BD_SET(k), P = fmIx(BD_ART(k), set).ix, p = set.p32; for (let i = 0; i < FM_N; i++) BD_PIC[i] = p[P[i]]; }
/** Her lock at `p`, over night_awake. */
function bdLift(p) { const L = BD_LIFT, set = BD_SET('lift'), A = fmIx(BD_ART('lift'), set), f = Math.min(L.n - 1, Math.round(p * (L.n - 1))) * L.w; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) BD_PIC[(y + L.y) * FM_W + x + L.x] = set.p32[A.ix[y * A.w + f + x]]; }
/** The moonlit pillow, nearer (z over 1): each grid pixel the mean of what it covers in the picture baked twice as big. */
function bdNear(z, cx, cy) {
  if (z <= 1.002) { bdPut('dark'); return; } const set = BD_SET('dark'), A = fmIx(BD_ART('dark_2x'), set), pal = set.pal, st = 2 / z, ox = (z - 1) * FM_W * cx / z * 2, oy = (z - 1) * FM_H * cy / z * 2;
  for (let y = 0, i = 0; y < FM_H; y++) { const b0 = Math.min(659, oy + (y + 0.25) * st | 0) * 1212, b1 = Math.min(659, oy + (y + 0.75) * st | 0) * 1212; for (let x = 0; x < FM_W; x++, i++) { const a0 = Math.min(1211, ox + (x + 0.25) * st | 0), a1 = Math.min(1211, ox + (x + 0.75) * st | 0), p = pal[A.ix[b0 + a0]], q = pal[A.ix[b0 + a1]], r = pal[A.ix[b1 + a0]], s = pal[A.ix[b1 + a1]]; BD_PIC[i] = set.p32[p === q && p === r && p === s ? A.ix[b0 + a0] : fmNear(set, (p[0] + q[0] + r[0] + s[0]) / 4, (p[1] + q[1] + r[1] + s[1]) / 4, (p[2] + q[2] + r[2] + s[2]) / 4)]; } }
}
function bdInit() {
  if (BD_CV) return; BD_CV = document.createElement('canvas'); BD_CV.width = 640; BD_CV.height = 360; setRes(640, 360); CLIP = null; const F = buf('bed', 640, 360); F.I.fill(0); bind(F); sfBackdrop(); sfFrame(TZ_WIN.x, TZ_WIN.y, TZ_WIN.w, TZ_WIN.h, C9.plum); sfCrest(TZ_WIN);
  BD_16 = new Uint32Array(PC98_RGB.map(fm32)); BD_FRAME = Uint32Array.from(F.I, (c) => BD_16[c < 0 ? 0 : c]); BD_ID = BD_CV.getContext('2d').createImageData(640, 360); BD_U = new Uint32Array(BD_ID.data.buffer); BD_PIC = new Uint32Array(FM_N);
}
/** One of its pictures in its frame, 640 x 360: 'chest' for the morning (morning.js), 'asleep' for the night's end (nightend.js, #643); once each. */
const BD_PLATE = {};
function bedPlate(img, k = 'chest') {
  if (BD_PLATE[k]) return BD_PLATE[k]; if (!img) return null; bdInit(); const set = BD_SET(k), P = fmIx(img, set).ix, D = new Uint8ClampedArray(640 * 360 * 4), U = new Uint32Array(D.buffer); U.set(BD_FRAME);
  for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) U[(y + TZ_ART.y) * 640 + x + TZ_ART.x] = set.p32[P[i]]; return (BD_PLATE[k] = { w: 640, h: 360, D });
}
function drawBed(v) {
  bdInit(); BD_ART = v.art; const b = v.b, m = b.mode, t = b.t, W = TZ_ART.x, H = TZ_ART.y; let dark = v.fade || 0, jx = 0, key = '';
  if (m === 'hair') { const f = Math.round(b.p * (BD_LIFT.n - 1)); key = b.p <= 0 ? 'hair' : 'l' + f; if (key !== BD_KEY) { if (b.p <= 0) bdPut('hair'); else { bdPut('awake'); bdLift(b.p); } } dark = Math.max(dark, 1 - t / 0.6); }
  else if (m === 'hi') { key = 'awake'; if (key !== BD_KEY) bdPut('awake'); }
  else if (m === 'kiss') { const z = 1 + 0.32 * fmEase(fmC((t - 0.45) / 1.2)); key = 'k' + Math.round(z * 200); if (key !== BD_KEY) bdNear(z, 0.3, 0.5); dark = Math.max(dark, fmEase(fmC((t - 1.05) / 0.5))); }
  else if (m === 'won') { const z = 1 + 0.22 * (1 - fmEase(fmC(t / 0.9))); key = 'w' + Math.round(z * 200); if (key !== BD_KEY) bdNear(z, 0.3, 0.6); dark = Math.max(dark, 1 - t / 0.45); }
  else if (m === 'duvet') { const p = Math.round(b.pull * 4) / 4; key = 'd' + p; if (key !== BD_KEY) { if (Math.abs(p) > 0.2) bdWarp('duvet', bdQ1(), -0.55 * p, 0.62 * p); else bdPut('duvet'); } dark = Math.max(dark, 1 - t / 0.6); }
  else if (m === 'mine') { const p = Math.round(b.pull * 4) / 4, k = p / v.tug; key = 'm' + p; if (key !== BD_KEY) { if (Math.abs(p) > 0.2) bdWarp('mine', bdQ2(), -0.1 * p, 0.36 * p); else bdPut('mine'); } if (b.grab) jx = Math.round(Math.sin(b.T * 47) * 1.1 * k); }
  else if (m === 'sleep') { key = 'asleep'; if (key !== BD_KEY) bdPut('asleep'); dark = Math.max(dark, 1 - t / 1.1, b.dev ? (t - 3.2) / 0.9 : 0); }   // for real it stays up: the night's end comes in beside her (#643)
  else if (m === 'sleepIn') { key = 'asleep'; if (key !== BD_KEY) bdPut('asleep'); dark = Math.max(dark, 1 - t / 1.2); }
  else { key = 'chest'; if (key !== BD_KEY) bdPut('chest'); dark = Math.max(dark, 1 - t / 1.3); }
  BD_KEY = key; BD_U.set(BD_FRAME);
  if (!jx) for (let y = 0; y < FM_H; y++) BD_U.set(BD_PIC.subarray(y * FM_W, y * FM_W + FM_W), (y + H) * 640 + W);
  else for (let y = 0; y < FM_H; y++) { const o = (y + H) * 640 + W, s = y * FM_W; for (let x = 0; x < FM_W; x++) BD_U[o + x] = BD_PIC[s + fmC(x - jx, 0, FM_W - 1)]; }
  const f = fmC(dark) * 64; if (f > 0) for (let y = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++) if (fmBay(x, y) < f) BD_U[(y + H) * 640 + x + W] = BD_16[C9.void];
  setRes(640, 360); CLIP = null; const F = buf('bedui', 640, 360); F.I.fill(-1); bind(F);
  if (b.lt > 0 && b.line && !v.fade) { const s = m === 'duvet' ? v.at.say.duvet : m === 'mine' ? v.at.say.mine : m === 'morning' ? v.at.say.morning : v.at.say.pillow, sh = m === 'mine' && b.ls < 0.4 ? Math.round(Math.sin(b.T * 60) * 1.5) : 0; fmBubble(b.line, W + s[0] + sh, H + s[1] - (b.ls < 0.06 ? 2 : 0), 210, false, v.typed ?? 999); }
  const lit = Math.sin(b.T * 5) >= -0.2; if (v.lamp && lit) { fmRing(W + v.at.lamp.x, H + v.at.lamp.y, v.at.lamp.ring, 5, C9.void); fmRing(W + v.at.lamp.x, H + v.at.lamp.y, v.at.lamp.ring, 3, C9.gold); }
  if (v.gold) { if (m === 'duvet' && lit) { fmRing(W + v.at.corner.x, H + v.at.corner.y, 17, 5, C9.void); fmRing(W + v.at.corner.x, H + v.at.corner.y, 17, 3, C9.gold); } fmGold(v.gold, W + (m === 'hair' ? 303 : 450), H + 295); }
  if (!v.fade && (m === 'hair' || m === 'duvet' || m === 'mine')) { const on = b.grab && m === 'duvet', x = Math.round(on ? v.at.corner.x - 0.55 * b.pull : b.x), y = Math.round(on ? v.at.corner.y + 0.62 * b.pull : b.y), R = v.ring - (b.down ? 1.5 : 0); fmRing(W + x, H + y, R, 4, C9.void); fmRing(W + x, H + y, R, 2, C9.moon); }
  for (let i = 0; i < 640 * 360; i++) if (F.I[i] >= 0) BD_U[i] = BD_16[F.I[i]];
  BD_CV.getContext('2d').putImageData(BD_ID, 0, 0); return BD_CV;
}
