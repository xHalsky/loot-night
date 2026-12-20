// ===========================================================================
// LOGOS: the Age of Judgment title logo and the two studio stings (Halsky Labs, Procrastination Studios).
// Halsky Labs' mark is a framed card bitmap (HALSKY_CARD, 0.367.0); everything else is drawn.
// Vector type is rasterised crisp at its native size (threshold, no anti-aliasing), then shaded by hand into the
// palette: a chiselled bevel lit from the upper left, a metal gradient on the face, outlines and a drop shadow.
// Everything here writes palette indices to the UI layer (putI), so it is exact; glows go into the lit scene.
// ===========================================================================
const LGCACHE = new Map();
const eIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const lgBay = (x, y) => BAYER8[((y & 7) << 3) | (x & 7)];
// a value 0..1 to a ramp of palette indices, ordered-dithered between neighbours
function rampI(ramp, v, x, y, k = 1) { const n = ramp.length - 1, p = clamp(v) * n, lo = Math.floor(p); let f = p - lo; if (k !== 1) f = clamp((f - 0.5) * k + 0.5); return ramp[Math.min(n, lo + (f > lgBay(x, y) ? 1 : 0))]; }
let LOGO_TEXT = 'JudGMent';   // Cinzel Decorative: its capitals are the swash forms (G, M), its lower case plain capitals

// inside and outside chamfer distances for a padded mask
function maskDist(M) {
  const { w, h, m } = M, din = new Float32Array(w * h), dout = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { din[i] = m[i] ? 99 : 0; dout[i] = m[i] ? 0 : 99; }
  for (const D of [din, dout]) {
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!D[i]) continue; D[i] = Math.min(D[i], D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + 1.41, D[i - w + 1] + 1.41); }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (!D[i]) continue; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + 1.41, D[i + w - 1] + 1.41); }
  }
  M.din = din; M.dout = dout; return M;
}
// a string as a mask: pen at (0, baseline); arch lifts the middle of the word by `arch` px (an arc warp)
function typeMask(str, font, o = {}) {
  const ls = o.ls || 0, arch = o.arch || 0, sy = o.sy || 1, key = font + '|' + ls + '|' + arch + '|' + sy + '|' + str;
  let M = LGCACHE.get(key); if (M) return M;
  // the string from the baked atlas (#247: the logos' own faces at the sizes their art wants, tools/fonts/bake.py), laid out
  // and measured the way the browser's canvas did: its ink box from the outline (ascent, descent, the pen's left and right)
  const fm = /^([\d.]+)px (\w+)$/.exec(font), I = displayInk(fm[2], +fm[1], str, ls);
  const pad = 6, asc = Math.ceil(I.asc), desc = Math.ceil(I.desc);
  const left = Math.floor(I.left), tw = Math.ceil(I.right) - left;
  const w = tw + pad * 2, h0 = asc + desc + pad * 2, h = h0 + arch, m = new Uint8Array(w * h);
  for (let k = 0; k < I.pts.length; k += 2) {
    const x = I.pts[k] + pad - left, y = I.pts[k + 1] + pad + asc;
    if (x < 0 || x >= w || y < 0 || y >= h0) continue;
    const q = (x - pad) / Math.max(1, tw) * 2 - 1, sh = arch - Math.round(arch * (1 - q * q)); m[(y + sh) * w + x] = 1;
  }
  const cap = Math.ceil(I.capH);
  M = maskDist({ w, h, m, ox: left - pad, oy: -(pad + asc), cap, tw, pad, arch, adv: I.adv });
  LGCACHE.set(key, M); return M;
}
// a mask from a function over a w x h box (cached by key)
function fnMask(key, w, h, fn) { let M = LGCACHE.get(key); if (M) return M; const m = new Uint8Array(w * h); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) m[y * w + x] = fn(x, y) ? 1 : 0; M = maskDist({ w, h, m }); LGCACHE.set(key, M); return M; }

// shade a mask into the UI layer at (x0, y0) = the mask box's top-left
// o: ramp, B (bevel px), face(sx, sy, i) -> 0..1, o1/o2 outline indices, shadow [dx, dy], show(sx, sy) -> false | heat 0..1,
//    gain (multiplies), add(sx, sy) -> extra value (glints), edge(sx, sy, i, M) -> index or null (custom lips)
function shadeMask(M, x0, y0, o) {
  const { w, h, m, din, dout } = M, B = o.B ?? 2, ramp = o.ramp, gain = o.gain ?? 1;
  const ht = (i) => (m[i] ? Math.min(din[i], B + 0.5) : 0);
  if (o.shadow) { const [sdx, sdy] = o.shadow; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (dout[i] > 2.5) continue; const sx = x0 + x + sdx, sy = y0 + y + sdy; if (o.show && o.show(sx - sdx, sy - sdy) === false) continue; if (((sx + sy) & 1) === 0 || o.shadowSolid) putI(sx, sy, P.void); } }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, sx = x0 + x, sy = y0 + y;
    if (!m[i]) { const d = dout[i]; if (d > 2.5 || (d > 1.5 && o.o2 == null) || o.o1 == null) continue; if (o.show && o.show(sx, sy) === false) continue; putI(sx, sy, d <= 1.5 ? o.o1 : o.o2); continue; }
    let heat = 0; if (o.show) { const s = o.show(sx, sy); if (s === false) continue; heat = s || 0; }
    if (o.edge) { const e = o.edge(sx, sy, i, M); if (e != null) { putI(sx, sy, e); continue; } }
    let v = o.face ? o.face(sx, sy, i) : 0.6;
    if (din[i] <= B) { const gx = ht(i + 1) - ht(i - 1), gy = ht(i + w) - ht(i - w), len = Math.hypot(gx, gy); if (len > 0) { const dot = (gx * 0.6 + gy * 0.8) / len; v = lerp(v, 0.5 + 0.52 * dot, o.bevelK ?? 0.78); } }
    else if (o.inline && din[i] > B && din[i] <= B + 1) v *= o.inline;
    v = v * gain + (o.add ? o.add(sx, sy) : 0) + heat;
    putI(sx, sy, rampI(ramp, v, sx, sy));
  }
}

// ---------------------------------------------------------------------------
// AGE OF JUDGMENT: the broken halo (iron, gilt lips, rivets, the crimson spark in its gap) behind "Judgment" in
// carved gilt capitals on a gentle arch, "AGE OF" inside the ring between two gilt rules.
// s = scale (1 = the splash, about 0.5 at the top of the login). o: ring, word, ageOf, sub (0..1 reveals), spark,
// glint (0..1 sweep position or null), flash, heat
// ---------------------------------------------------------------------------
const R_GILT = [P.u1, P.u2, P.u3, P.u4, P.u5, P.u6, P.moon];
const R_IRON = [P.void, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6];
const GAP_AN = -Math.PI / 4, GAP_HW = 0.2;
function aojLogo(cx, cy, s, t, o = {}) {
  const fs = Math.max(18, Math.round(60 * s)), rc = 86 * s, rw = Math.max(4, Math.round(11 * s)), B = s > 0.75 ? 2 : 1;
  const flash = o.flash || 0, ring = o.ring ?? 1, word = o.word ?? 1;
  // ---- the ring
  const RB = Math.ceil(rc + rw / 2 + 4), RS = RB * 2 + 1, rx0 = Math.round(cx) - RB, ry0 = Math.round(cy) - RB;
  const RM = fnMask('ring|' + rc.toFixed(1) + '|' + rw, RS, RS, (x, y) => {
    const dx = x - RB, dy = y - RB, rr = Math.hypot(dx, dy); if (Math.abs(rr - rc) > rw / 2) return false;
    let d = Math.atan2(dy, dx) - GAP_AN; d = Math.atan2(Math.sin(d), Math.cos(d));
    const rag = (hash(Math.round(rr), d > 0 ? 1 : 2, 951) - 0.5) * 0.06;
    return Math.abs(d) > GAP_HW + rag;
  });
  const span = Math.PI * 2 - GAP_HW * 2, ringParam = (sx, sy) => { let a = Math.atan2(sy - cy, sx - cx) - (GAP_AN + GAP_HW); a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); return a / span; };
  if (ring > 0) {
    shadeMask(RM, rx0, ry0, {
      ramp: R_IRON, B: Math.max(1, B), o1: P.void, shadow: [Math.round(2 * s) + 1, Math.round(3 * s) + 1], gain: 1 + flash * 0.5,
      show: ring >= 1 ? null : (sx, sy) => { const p = ringParam(sx, sy); if (p > ring) return false; const behind = ring - p; return behind < 0.05 ? 0.7 : 0.45 * Math.exp(-behind / 0.12); },
      face: (sx, sy) => { const an = Math.atan2(sy - cy, sx - cx), tick = s > 0.75 && Math.abs(((an / (Math.PI / 30)) % 1 + 1) % 1 - 0.5) > 0.42 && Math.abs(Math.hypot(sx - cx, sy - cy) - rc) < rw / 2 - 2.2; return 0.26 + 0.16 * Math.cos(an + 2.36) - (tick ? 0.12 : 0); },
      edge: (sx, sy, i, M) => {
        const rr = Math.hypot(sx - cx, sy - cy), an = Math.atan2(sy - cy, sx - cx), lit = Math.cos(an + 2.36);
        if (M.din[i] <= 1.01) { const outer = rr > rc; return rampI(R_GILT, (outer ? 0.45 : 0.62) + 0.3 * lit + flash * 0.3, sx, sy); }
        // rivets every 24 degrees on the centre line
        const k = Math.round(an / (Math.PI / 7.5)), ra = k * Math.PI / 7.5; let dg = ra - GAP_AN; dg = Math.atan2(Math.sin(dg), Math.cos(dg));
        if (Math.abs(dg) > GAP_HW + 0.12) { const px = cx + Math.cos(ra) * rc, py = cy + Math.sin(ra) * rc, d = Math.hypot(sx - px, sy - py); if (d < Math.max(1, 1.6 * s + 0.4)) return (sx - px) + (sy - py) < 0 ? P.u6 : P.u3; }
        return null;
      },
    });
  }
  // ---- the spark in the gap
  const spx = Math.round(cx + Math.cos(GAP_AN) * rc), spy = Math.round(cy + Math.sin(GAP_AN) * rc);
  AOJ.logoSpark = [spx, spy];
  if (o.spark > 0) {
    const k = o.spark, pulse = 0.5 + 0.5 * Math.sin(t * 3.1), sm = Math.max(0.55, s), burst = o.sparkBurst || 0;
    const L = Math.round((5 + 4 * pulse * k + burst * 16) * sm), G = Math.round((6 + 2 * pulse + burst * 10) * sm);
    for (let j = -G; j <= G; j++) for (let i = -G; i <= G; i++) { const d = Math.hypot(i, j); if (d > 2 && d <= G && lgBay(spx + i, spy + j) < 0.42 * (1 - d / G) * k) putI(spx + i, spy + j, d < G * 0.5 ? P.crimson : P.wine); }
    if (burst > 0) { const R = (1 - burst) * 26 * sm + 4; for (let a2 = 0; a2 < 160; a2++) { const an = a2 / 160 * Math.PI * 2, x = Math.round(spx + Math.cos(an) * R), y = Math.round(spy + Math.sin(an) * R); if (lgBay(x, y) < burst) putI(x, y, burst > 0.5 ? P.d6 : P.crimson); } }
    for (let r2 = -L; r2 <= L; r2++) { const a = Math.abs(r2), idx = a <= 1 ? P.moon : a <= L * 0.4 ? P.d6 : P.crimson; if (a > L * 0.75 && ((a + Math.floor(t * 8)) & 1)) continue; putI(spx + r2, spy, idx); putI(spx, spy + r2, idx); }
    const Ld = Math.round(L * 0.4); for (let r2 = 1; r2 <= Ld; r2++) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) putI(spx + dx * r2, spy + dy * r2, r2 <= 1 ? P.d6 : P.crimson);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) putI(spx + dx, spy + dy, dx || dy ? P.d6 : P.moon);
  }
  // ---- "AGE OF" between two gilt rules, inside the ring's top
  const capW = typeMask(LOGO_TEXT, `${fs}px czd`, { ls: Math.round(fs * 0.03), arch: Math.round(8 * s) });
  const WM = capW, wx0 = Math.round(cx - WM.tw / 2) - WM.pad, by = Math.round(cy + WM.cap / 2), wy0 = by + WM.oy;
  const ayB = Math.round(wy0 + WM.pad - 10 * s - 2);
  if ((o.ageOf ?? 1) > 0) {
    const a = o.ageOf ?? 1, small = fs < 40;
    let aw, mid;
    if (small) { const ti = fadeIdx(a, [P.void, P.u2, P.u4, P.u5, P.u6]); aw = text('AGE OF', cx, ayB - 5, 'tiny', ti, { align: 'c', ls: 2, shadow: P.void }); mid = ayB - 3; }
    else {
      const AM = typeMask('AGE OF', `${Math.round(fs * 0.27)}px cz`, { ls: Math.round(fs * 0.07) }); aw = AM.tw; mid = ayB - Math.round(AM.cap / 2);
      shadeMask(AM, Math.round(cx - AM.tw / 2) - AM.pad, ayB + AM.oy, { ramp: R_GILT, B: 1, o1: P.void, shadow: [1, 1], shadowSolid: true, gain: 0.4 + 0.6 * a, face: (sx, sy) => 0.86 - 0.26 * clamp((sy - (ayB - AM.cap)) / AM.cap) + flash * 0.2, show: a >= 1 ? null : (sx) => (Math.abs(sx - cx) < AM.tw * 0.5 * clamp(a * 1.6) + 2 ? 0 : false) });
    }
    const ruleL = Math.round((small ? 12 : 30 * s) * eIO(clamp((a - 0.25) / 0.75))), gx = Math.round(aw / 2) + (small ? 4 : Math.round(7 * s));
    for (const dir of [-1, 1]) for (let k = 0; k < ruleL; k++) { const x = Math.round(cx) + dir * (gx + k); putI(x, mid, k > ruleL - 4 ? P.u3 : P.u5); putI(x, mid + 1, P.void); if (k === ruleL - 1 && ruleL > 4) { putI(x + dir, mid, P.u6); putI(x, mid - 1, P.u4); putI(x, mid + 1, P.u3); putI(x + dir * 2, mid, P.u3); } }
  }
  // ---- "Judgment": carved gilt capitals on a gentle arch, a fine inline, a dark iron rim and a drop shadow
  if (word > 0) {
    const capTop = by - WM.cap, gl = o.glint;
    const wHalf = WM.tw / 2 * clamp(word * 1.15), heatK = o.heat || 0;
    shadeMask(WM, wx0, wy0, {
      ramp: R_GILT, B, o1: P.void, o2: P.s1, shadow: [Math.round(2 * s) + 1, Math.round(3 * s) + 1], shadowSolid: s < 0.75, inline: 0.78, gain: (0.55 + 0.45 * clamp(word * 1.3 - 0.3)) * (1 + flash * 0.4),
      show: word >= 1 ? null : (sx) => { const dx = Math.abs(sx - cx); if (dx > wHalf) return false; return dx > wHalf - 5 * s ? 0.6 : 0.25 * (1 - word); },
      face: (sx, sy) => {
        const q = (sy - WM.arch * ((sx - cx) / (WM.tw / 2)) ** 2 - capTop) / WM.cap;   // un-arched row position, 0 top .. 1 baseline
        let v = q < 0.46 ? 0.98 - 0.36 * (q / 0.46) : q < 0.53 ? 0.34 : q < 1 ? 0.5 + 0.34 * ((q - 0.53) / 0.47) : 0.62 - 0.4 * (q - 1);
        return v + heatK * 0.3;
      },
      add: gl == null ? null : (sx, sy) => { const g = (sx - cx) / WM.tw + 0.5 + (sy - capTop) / WM.tw * 0.55 - gl * 1.5 + 0.25; return Math.abs(g) < 0.005 ? 0.5 : Math.abs(g) < 0.011 ? 0.22 : 0; },
    });
  }
  return { by, capTop: by - WM.cap, wordW: WM.tw, ringR: rc };
}

// The Halsky Labs mark (0.367.0, Paweł 2026-12-20; claude/loot-night-halsky-mark.md, docs/ref/halsky-labs-mark.txt): one framed card,
// 76 x 111, drawn at 1 x and never scaled. V void, M moon, B bone, N stone-2, T stone (Moonwell 32 only). Placeholder for Paweł's redraw.
const HALSKY_CARD = [
  'NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN',
  'NVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVN',
  'NVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBBVMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVBBBBBBBBMMMMMMMMMVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVBBBBBBBBVMMMMMMMMMVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVBBBBBBBBMMMMMMMMMVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVBBVVVVVVVVVVVVVMMVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVBBVVVVVVVVVVVVVMMVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBBMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMBBMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVMMMMMMMMVVVMVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVMVVVVVVVVVVMMVVVVVVVVMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVMVVVVVVVVVMMVVVMMMVVVVMMVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVMMMMMVVVMMVVMVVMMVVMMMMVVMMVVMMVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVMVVVVVVVVMVVMMVMMMMMMMVVMVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVMVVVVVVVMVVMMVMMMVMMVMMVVMVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVMVVVVMMVMMMMMVMMVMVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVMVVMMVMMMMMMVMMMMVVMVVMMVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVMVVVMMVMMMMMMVMVMMVMVTVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVMMVVMMVMVVMVMVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVMVVVVVVMMVVVVMMMVVVMVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVMVVMMMVMMVVMVVVMMVVVMVVVVMVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVMVVMMMVMMMMMMMMVVMMVVMVVMVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVMVVMMVMMMMMMMMMMMVMMMVMVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVMVVVMMVVMVVMMMMMMMVMMVMVTVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVMVVVMMVVVVMMMMMMVMMMVVMVVTVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVMVVVVMVVVVMMMMMMMVMMVMVVTVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVVMMMMVMVMVVMVTVTVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMVVVMMVMVVVVMVVVTVVVVMVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVMVVVMVVMMMVVMVMVVVMMVVTVVVVVMVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVMVVVVMVVMMMVVVVVVMMVVTVTVVMMMMMVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVMMVVMVVVVMVVMMMVVVVVMVVTVTVVVVVMVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVMVVVVMMMVVVVVVVMVVTVTVVVVVVMVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVVVVMVVTVTVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVVVMVVTVTVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVMMVVMVVVVVVVVMMVVTVTVMMVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVMMMVVVMMMVVTVTVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMMMMMVVVTVTVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVTVTVMVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTBTMTVTVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMTBTMTVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVMMVVVMMVVVVMVVVVMMVVVVVMMMMMVVMMVVMMVMMVVVVMMVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVMMTVVMMVVVMMMVVVMMTVVVMMMMMMMVMMTVMMTMMVVVVMMVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVMMVTVMMTVMMMMMVVMMVTVVMMVTVMMTMMVTMMVMMTVVVMMTVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVMMTVVMMVMMMVMMMVMMTVVVMMTVTVTVMMTMMVTMMVTVVMMVTVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVMMMMMMMTMMVTVMMTMMVTVVMMMMMMVTMMMMVTVMMMVVMMMTVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVMMMMMMMVMMTVTMMVMMTVVVVMMMMMMVMMMMMVTVMMMMMMTVTVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVMMVTVMMTMMMMMMMTMMVTVVVVVTVMMTMMVMMMVVVMMMMTVTVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVMMTVTMMVMMMMMMMVMMTVVVMMVVTMMVMMTVMMTVVVMMTVTVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVMMVTVMMTMMVTVMMTMMMMMVMMMMMMMTMMVTMMVTVVMMVTVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVMMTVVMMVMMTVTMMVMMMMMVVMMMMMTVMMTVMMTVVVMMTVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVTVTVVVTVTVTVVVTVTVTVTVVVTVTVTVTVTVTVTVVVTVTVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVTVVVVVTVTVVVVVTVTVTVTVVVTVTVVVTVVVTVVVVVTVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVMMMMMMVMMMMMMMVVMMMMMVVVMMMMMMVVVMMMMMVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVBBBBBBBBTMMMMMMVMMMMMMVMMVMMMMVMMVMMMMVMMMMMMMMTBBBBBBBBVVVVNVVNVN',
  'NVNVVVVVVVBBBBBBBBTMMMMMMVMMMMMMVVVVMMMMVVVMMMMMMVVMMMMMMTBBBBBBBBVVVVVVVNVN',
  'NVNVVNVVVVVBBBBBBBTMMMMMMVMMMMMMVMMVMMMMVMMVMMMMMMMVMMMMMTBBBBBBBVVVVVNVVNVN',
  'NVNVVVVVVVVVBBBBBBTMMMMMMVVVMMMMVMMVMMMMVVVMMMMMVVVMMMMMMTBBBBBBVVVVVVVVVNVN',
  'NVNVVNVVVVVVVBBBBBTMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMTBBBBBVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVBBBBTMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMTBBBBVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVBBBBBTBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBTBBBBBVVVVVVVNVVNVN',
  'NVNVVVVVVVVVBBBBBBTVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTBBBBBBVVVVVVVVVNVN',
  'NVNVVNVVVVVBBBBBBBTVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTBBBBBBBVVVVVNVVNVN',
  'NVNVVVVVVVBBBBBBBBTVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTBBBBBBBBVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNVNNVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVN',
  'NVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVN',
  'NVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVN',
  'NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN'];

// ---------------------------------------------------------------------------
// THE SCENE'S TOOLS (#133, Paweł 2026-11-27: both studio logos with the flair of the 16-bit cracktro and demo scene's
// logos): a parallax starfield, copper bars, chrome letters with an extrusion, sparkles, a mirror reflection, a sine
// scroller. All palette-exact (putI).
// ---------------------------------------------------------------------------
function sceneStars(t, vis = 1, n = 110, seed = 7) {
  for (let k = 0; k < n; k++) {
    const layer = k % 3, sp = [10, 24, 55][layer], span = W + 40;
    const x = Math.floor((((hash(k, 1, seed) * span - t * sp) % span) + span) % span) - 20, y = Math.floor(hash(k, 2, seed) * H);
    if (x < 0 || x >= W || (vis < 1 && lgBay(x, y) >= vis)) continue;
    putI(x, y, [P.s2, P.s4, P.s6][layer]);
    if (layer === 2) { putI(x + 1, y, P.s3); if (hash(k, 3, seed) > 0.75) putI(x + 2, y, P.s2); }
  }
}
const COPPER_FIRE = [P.wine, P.crimson, P.copper, P.gold, P.pale, P.moon, P.pale, P.gold, P.copper, P.crimson, P.wine];
const COPPER_DUSK = [P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.moon, P.d6, P.d5, P.d4, P.d3, P.d2, P.d1];
const COPPER_SEA = [P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.moon, P.s6, P.s5, P.s4, P.s3, P.s2, P.s1];
function copperBar(cy, ramp, vis = 1, x0 = 0, x1 = W) {
  const y0 = Math.round(cy - ramp.length / 2);
  for (let j = 0; j < ramp.length; j++) for (let x = x0; x < x1; x++) if (vis >= 1 || lgBay(x, y0 + j) < vis) putI(x, y0 + j, ramp[j]);
}
// a four-point sparkle, s 0..1 its size
function sparkle(x, y, s) {
  const L = Math.round(s * 4); if (L <= 0) return;
  putI(x, y, P.moon);
  for (let k = 1; k <= L; k++) { const idx = k === 1 ? P.moon : k === 2 ? P.s6 : P.s4; putI(x + k, y, idx); putI(x - k, y, idx); putI(x, y + k, idx); putI(x, y - k, idx); }
  if (L >= 3) for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) putI(x + dx, y + dy, P.s5);
}
// where a mask's sparkles may sit: pixels on its upper and left edges, spread out (cached)
function sparkSites(M, key) {
  const c = LGCACHE.get('sp|' + key); if (c) return c;
  const { w, h, m } = M, out = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (m[i] && (!m[i - w] || !m[i - 1]) && hash(x, y, 4417) < 0.05) out.push([x, y]); }
  LGCACHE.set('sp|' + key, out); return out;
}
// sparkles twinkling over a mask at (x0, y0) (its box top-left): each site on its own phase, about one in five lit
function sparkles(M, key, x0, y0, t, rate = 1, burst = 0) {
  sparkSites(M, key).forEach(([x, y], k) => {
    const ph = (t * 0.8 * rate + hash(k, 7, 4418)) % 1, on = hash(k, Math.floor(t * 0.8 * rate + hash(k, 7, 4418)), 4419) < 0.22;
    let sz = on ? Math.sin(ph * Math.PI) : 0;
    if (burst > 0 && hash(k, 9, 4420) < 0.45) sz = Math.max(sz, burst * (0.6 + 0.4 * hash(k, 8, 4420)));
    if (sz > 0.15) sparkle(x0 + x, y0 + y, sz);
  });
}
// chrome letters: an extrusion down and right (depth d, the side colours back to front), a void rim, a face in hard
// bands (bands: [[row fraction, index], ...] from the cap's top), lit top and left edges
function chromeMask(M, x0, y0, o) {
  const { w, h, m } = M, D = o.depth ?? 4, side = o.side, capTop = o.capTop, cap = o.cap, xo = o.xoff || (() => 0);
  if (D > 0) for (let d = D + 1; d >= 1; d--) {
    const idx = d === D + 1 ? P.void : side[Math.min(side.length - 1, Math.floor(((d - 1) / Math.max(1, D)) * side.length))];
    for (let y = 0; y < h; y++) { const ox = xo(y0 + y); for (let x = 0; x < w; x++) if (m[y * w + x]) { const X = x0 + x + d + ox, Y = y0 + y + d; if (!o.show || o.show(X, Y) !== false) putI(X, Y, idx); } }
  }
  const band = (sy) => { const r = (sy - capTop) / cap; for (const [lim, idx] of o.bands) if (r < lim) return idx; return o.bands[o.bands.length - 1][1]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, X = x0 + x + xo(y0 + y), Y = y0 + y;
    if (!m[i]) { if (M.dout[i] <= 1.5 && (!o.show || o.show(X, Y) !== false)) putI(X, Y, P.void); continue; }
    if (o.show && o.show(X, Y) === false) continue;
    let idx = o.flash ? P.moon : band(Y);
    if (!o.flash) { const r = (Y - capTop) / cap; if (!m[i - w]) idx = r < 0.5 ? P.moon : o.lipLow ?? P.d6; else if (!m[i - 1]) idx = r < 0.5 ? P.s6 : o.lipLow ?? P.d5; else if (!m[i + w] || !m[i + 1]) idx = o.dark ?? P.s2; }
    if (o.glint) { const g = o.glint(X, Y); if (g) idx = g; }
    putI(X, Y, idx);
  }
}
// a mirror reflection under a mask: squashed to half, darker with depth, rippling, dithered out
function reflectMask(M, x0, yTop, t, ramp, rows, squash = 1.15, from = null) {
  const { w, h, m } = M, o_sq = (r) => Math.round(r * squash), top = from ?? h - 1;   // from: the mask row it mirrors from (the baseline)
  for (let r = 0; r < rows; r++) {
    const sy = top - o_sq(r); if (sy < 0) break;
    const fade = 1 - r / rows, dx = Math.round(Math.sin(r * 0.9 + t * 3) * (r > 2 ? 1 : 0)), Y = yTop + r;
    for (let x = 0; x < w; x++) if (m[sy * w + x]) { const X = x0 + x + dx; if (lgBay(X, Y) < 0.35 + 0.65 * fade) putI(X, Y, ramp[Math.min(ramp.length - 1, Math.floor((r / rows) * ramp.length))]); }
  }
}
// text painted row by row from a ramp (a copper gradient through the letters)
function textRows(str, x, y, f, rowIdx, o = {}) {
  const g = glyphs(str, f, o.ls || 0), p = g.pts, x0 = Math.round(o.align === 'c' ? x - g.w / 2 : x);
  for (let k = 0; k < p.length; k += 2) { const X = p[k] + x0, Y = p[k + 1] + y; if (o.show && o.show(X, Y) === false) continue; if (o.shadow != null) putI(X + 1, Y + 1, o.shadow); }
  for (let k = 0; k < p.length; k += 2) { const X = p[k] + x0, Y = p[k + 1] + y; if (o.show && o.show(X, Y) === false) continue; putI(X, Y, rowIdx(p[k + 1], X)); }
  return g.w;
}
// a sine scroller, the scene's snake (#151, Paweł: the letters move one by one, as the Amiga's did, not as one still
// wave): the text moves left at speed px/s from the right edge through a sine that stays nearly put on the screen
// (it drifts at drift px/s), and every pixel column rides it, so each letter bends and bobs as it passes through and
// the line slithers like a snake. o.k: the wave's number (radians per px), o.amp its height in px.
function sineScroller(str, y, t, o = {}) {
  const f = o.font || 'head', sp = o.speed || 95, amp = o.amp ?? 6, ramp = o.ramp || COPPER_FIRE, k = o.k ?? 0.03, drift = o.drift ?? 18;
  const off = (X) => Math.round(Math.sin((X + t * drift) * k) * amp + Math.sin((X + t * drift * 2.4) * k * 2.3) * amp * 0.25);
  let x = W - t * sp;
  for (let n = 0; n < str.length; n++) {
    const ch = str[n], cw = measure(ch, f) + 1;
    if (x > W) break;
    if (x + cw > 0 && ch !== ' ') {
      const p = glyphs(ch, f, 0).pts, x0 = Math.round(x);
      for (let q = 0; q < p.length; q += 2) { const X = p[q] + x0; putI(X + 1, y + p[q + 1] + off(X + 1) + 1, P.void); }   // its shadow, on the wave too
      for (let q = 0; q < p.length; q += 2) { const X = p[q] + x0, dy = p[q + 1]; putI(X, y + dy + off(X), ramp[Math.min(ramp.length - 1, Math.max(0, dy + (o.rampOff || 0)))]); }
    }
    x += cw;
  }
}

// ---------------------------------------------------------------------------
// HALSKY LABS (#133; the card since 0.367.0, claude/loot-night-halsky-mark.md). The card alone, centred on the screen at 1 x:
// the stars; the card rasters in top to bottom behind a bright scanline (the old mark's beat); on the old lock beat a flash, a
// lens streak across the wordmark and a burst of sparkles on the frame, which then twinkle; PRESENTS opens from the middle
// under it. Then it holds until the next screen fades in over it. The card's own wordmark and banner replace 0.366.0's chrome
// HALSKY and LABS badge (and their beats: the power-on line, the fly-in, the badge's flicker, the glint; build call, flagged).
// ---------------------------------------------------------------------------
const HLC_IDX = { V: P.void, M: P.moon, B: P.u6, N: P.s2, T: P.s4 };   // #0a0814, #f2efdc, #c7b18c, #263160, #39719d
let HLC = null;   // the card as palette indices, once
function halskyCardPx() {
  if (HLC) return HLC;
  const h = HALSKY_CARD.length, w = HALSKY_CARD[0].length, idx = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) idx[y * w + x] = HLC_IDX[HALSKY_CARD[y][x]];
  HLC = { w, h, idx }; return HLC;
}
/** The card at (x0, y0), its pixels exact; rows past `row` not yet (the raster), those just above it lit as the scanline. */
function halskyCard(x0, y0, row = 1e9) {
  const C = halskyCardPx();
  for (let y = 0; y < C.h; y++) { if (y > row) break;
    for (let x = 0; x < C.w; x++) putI(x0 + x, y0 + y, y > row - 1.5 ? P.moon : y > row - 4 && ((x + y) & 1) ? P.s6 : C.idx[y * C.w + x]); }
}
// the card's outer frame as a mask (its sparkles)
function halskyFrameMask() { const C = halskyCardPx(); return fnMask('hlframe', C.w + 2, C.h + 2, (x, y) => x >= 1 && y >= 1 && x <= C.w && y <= C.h && (x === 1 || y === 1 || x === C.w || y === C.h)); }
const HL_T = { scan: 0.45, scanLen: 0.75, lock: 1.42, presents: 2.0 };   // the old beats (the lock was the word's: fly 1.0 + 0.42)
const eOut3 = (k) => 1 - (1 - k) ** 3;
function halskyLabs(u, len, cx, cy) {
  const C = halskyCardPx(), x0 = Math.round(cx - C.w / 2), y0 = Math.floor(cy - C.h / 2), WY = y0 + 78;   // WY: the wordmark's middle row
  sceneStars(u, clamp(u / 0.4));
  const sp = clamp((u - HL_T.scan) / HL_T.scanLen);
  if (sp > 0) halskyCard(x0, y0, sp >= 1 ? 1e9 : sp * (C.h + 2));
  const locked = u >= HL_T.lock, flash = locked && u < HL_T.lock + 0.08, st = locked ? clamp((u - HL_T.lock) / 0.45) : 0;
  if (st > 0 && st < 1) { const half = Math.round(20 + 150 * eOut3(st)); for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const f = 1 - Math.abs(x - cx) / half; if (lgBay(x, WY) < f * (1 - st)) putI(x, WY, f > 0.6 ? P.moon : P.s6); } }
  if (locked) sparkles(halskyFrameMask(), 'halskyFrame', x0 - 1, y0 - 1, u + 0.37, 0.8, st < 1 ? 1 - st : 0);
  const pr = clamp((u - HL_T.presents) / 0.45), py = y0 + C.h + 12;
  if (pr > 0) {
    const pw = measure('PRESENTS', 'tinyL', 3), half = Math.round(100 * eIO(pr)), gapW = pw / 2 + 8;
    for (let x = cx - half; x <= cx + half; x++) { if (Math.abs(x - cx) < gapW) continue; putI(x, py + 4, P.s3); putI(x, py + 5, P.s1); }
    textRows('PRESENTS', cx, py, 'tinyL', (dy) => (pr < 1 && lgBay(cx + dy, py + dy) > pr ? P.s2 : [P.moon, P.moon, P.s6, P.s6, P.s5, P.s5, P.s4, P.s4, P.s3, P.s3][Math.min(9, dy)]), { align: 'c', ls: 3, shadow: P.void });
  }
  return { mx: cx, my: WY, glow: flash ? 1 : st > 0 ? 0.6 * (1 - st) : 0 };
}

// ---------------------------------------------------------------------------
// PROCRASTINATION STUDIOS (#133, Paweł: changed completely, after the old cracktros and demos the pirate scene put
// before the games; the name and its tagline kept). A big chrome PROCRASTINATION in a spiky display face (New
// Rocker) with a deep extrusion, sparkles and a rippling mirror reflection; STUDIOS tagged at its right like an artist's
// signature; "Established: Eventually..." in Grenze Regular at 16 px (#171, #172: readable, single-pixel stems, its spiky
// serifs kin to the logo's; it was "est. eventually" in uncial, then Grenze Bold), a copper gradient through it, in a
// dark band between two rules; a
// sine scroller over two copper bars at the bottom; a parallax starfield. In: it fades in over Halsky Labs with the
// stars; the logo drops in from above and bounces, wobbling, and lands in a burst of sparkles; its reflection; the band
// opens; the copper bars swing in and the scroller starts. Then it holds until the title fades in over it.
// ---------------------------------------------------------------------------
const PS_T = { drop: 0.15, land: 0.55, refl: 0.8, band: 1.0, studios: 1.35, bars: 0.7, scroll: 0.8 };   // the bars and the scroller sooner (#151)
const PS_BANDS = [[0.1, P.moon], [0.24, P.s6], [0.36, P.s5], [0.44, P.d5], [0.52, P.s2], [0.6, P.d3], [0.72, P.d4], [0.86, P.d5], [1.01, P.d6]];
// read whole before the title comes in (#151, #153): under 6 s of scrolling at 110 px/s
const PS_SCROLL = 'YO! THIS INTRO WAS DUE IN MARCH.   GREETZ TO THE WHOLE SCENE.   ';
function procrastinationStudios(u, len, cx, cy) {
  const font = '40px rock', LM = typeMask('PROCRASTINATION', font, { sy: 1.45 }), cap = LM.cap, base = 74;
  const lx = Math.round(cx - LM.tw / 2) - 2;
  sceneStars(u + 4.4, 1, 120, 11);
  // the copper bars swing in at the bottom, the scroller rides over them
  const bv = clamp((u - PS_T.bars) / 0.4);
  if (bv > 0) { copperBar(182 + Math.sin(u * 2.1) * 12, COPPER_SEA, bv); copperBar(206 + Math.sin(u * 2.1 + 2.6) * 10, COPPER_DUSK, bv); }
  if (u > PS_T.scroll) sineScroller(PS_SCROLL, 190, u - PS_T.scroll, { speed: 110, amp: 7, k: 0.03, drift: 18, ramp: COPPER_FIRE.slice(1), rampOff: 0 });
  // the logo drops in from above, bounces twice and lands; it wobbles row by row while it moves
  let dy = 0;
  if (u < PS_T.land) { const k = clamp((u - PS_T.drop) / (PS_T.land - PS_T.drop)); dy = -Math.round((1 - k * k) * 110); }
  else { const q = u - PS_T.land; dy = -Math.round(Math.abs(Math.sin(q * 9)) * 14 * Math.exp(-q * 6)); }
  const moving = u < PS_T.land + 0.55, wob = moving ? 3 * Math.exp(-Math.max(0, u - PS_T.land) * 5) : 0;
  const X0 = lx - LM.pad, Y0 = base + LM.oy + dy;
  if (u > PS_T.drop) {
    chromeMask(LM, X0, Y0, { depth: 5, side: [P.d3, P.d2, P.s1, P.d1], bands: PS_BANDS, capTop: base - cap + dy, cap, lipLow: P.d6, dark: P.d2,
      xoff: wob > 0.2 ? (Y) => Math.round(Math.sin(Y * 0.32 + u * 26) * wob) : null });   // it wobbles row by row while it bounces
    // the reflection under it
    if (u > PS_T.refl) reflectMask(LM, X0 + 2, base + 9, u, [P.d5, P.d5, P.d4, P.d4, P.d3, P.s2], Math.round(20 * clamp((u - PS_T.refl) / 0.4)), 1.5, -LM.oy - 1);
    sparkles(LM, 'procrastination', X0, Y0, u, 1.2, u > PS_T.land && u < PS_T.land + 0.6 ? 1 - (u - PS_T.land) / 0.6 : 0);
  }
  // STUDIOS tagged at its right under the reflection, like the artist's signature on a logo
  const so = clamp((u - PS_T.studios) / 0.3);
  if (so > 0) { const tw = measure('STUDIOS', 'silkb', 3), sy0 = base + 31; textRows('STUDIOS', lx + LM.tw - tw - 2, sy0, 'silkb', (dy2, X) => (lgBay(X, sy0 + dy2) < so ? [P.moon, P.s6, P.s6, P.s5, P.s5, P.s4][Math.min(5, dy2)] : P.void), { ls: 3, shadow: P.void }); }
  // the tagline band: two rules opening from the middle, a dark band, "Established: Eventually..." with a copper gradient
  const ba = eIO(clamp((u - PS_T.band) / 0.45)), bandY = 136, half = Math.round(150 * ba);
  if (half > 0) {
    for (let x = cx - half; x <= cx + half; x++) {
      const e = 1 - Math.abs(x - cx) / 152, bh = Math.round(9 * Math.sqrt(Math.max(0, e)));
      for (let y = bandY - bh; y <= bandY + bh; y++) if (lgBay(x, y) < 0.75) putI(x, y, P.d1);
      putI(x, bandY - 12, (x & 1) ? P.d4 : P.d3); putI(x, bandY + 12, (x & 1) ? P.d4 : P.d3);
    }
    const TM = typeMask('Established: Eventually...', '16px gren'), tx = Math.round(cx - TM.tw / 2) - TM.pad, ty = bandY + 5 + TM.oy;
    const tv = clamp((u - PS_T.band - 0.2) / 0.4);
    shadeMask(TM, tx, ty, { ramp: [P.d4, P.d5, P.d6, P.pale, P.moon], B: 0, o1: P.void, face: (sx, sy) => 1 - clamp((sy - (bandY + 5 - TM.cap)) / TM.cap) * 0.85, show: (sx, sy) => (lgBay(sx, sy) < tv ? 0 : false) });
  }
  return { bx: cx, by: base - cap / 2, glow: u > PS_T.land && u < PS_T.land + 0.3 ? 1 - (u - PS_T.land) / 0.3 : 0 };
}
