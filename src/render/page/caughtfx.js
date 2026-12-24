// ===========================================================================
// After her caught picture (2026-12-24, claude/loot-night-caught-visits.md): the eye that says what a visit cost, and the dark
// when the monitor goes off (her 3rd catch) or the PC does (she pulls the plug). Placeholders in her 16 and the desk's Graphite; Paweł redraws them.
// ===========================================================================
let EYE_CV = null, DARK_CV = null;
const cfCanvas = () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; return c; };
// an eye of any size, drawn at the grid's own pixels (never scaled): w wide, open 0 (shut) to 1. lid: the lashes and the shut line's colour
function cfEye(cx, cy, w, open, o = {}) {
  const hw = w / 2, hh = w * 0.29 * open, r = w * 0.17, lx = Math.round(cx), ly = Math.round(cy), look = o.look || 0;
  const lid = o.lid ?? C9.void, edge = Math.max(1, Math.round(w / 34));
  const top = (x) => hh * (1 - (x / hw) ** 2) ** 0.8, bot = (x) => hh * 0.82 * (1 - (x / hw) ** 2) ** 0.9;
  if (hh < 1.2) {   // shut: a curved line, smiling lashes under it
    for (let x = -Math.floor(hw); x <= hw; x++) { const y = Math.round(w * 0.1 * (1 - (x / hw) ** 2)); for (let e = 0; e < edge + 1; e++) putI(lx + x, ly + y + e, lid); }
    for (const k of [-0.7, -0.38, 0, 0.38, 0.7]) { const x0 = k * hw, y0 = w * 0.1 * (1 - k * k); for (let s = 0; s < w * 0.09; s++) for (let e = 0; e < edge; e++) putI(Math.round(lx + x0 + k * s * 0.8) + e, Math.round(ly + y0 + s) + edge, lid); }
    return;
  }
  for (let x = -Math.floor(hw); x <= hw; x++) {
    const t = Math.round(top(x)), b = Math.round(bot(x));
    for (let y = -t - edge; y <= b + edge; y++) {
      let c;
      if (y < -t || y > b) c = lid;
      else {
        const d = Math.hypot(x - look * w * 0.12, y);
        c = d < r * 0.45 ? C9.void : d < r ? (d > r - Math.max(1, w / 60) ? C9.plum : o.iris ?? C9.crimson) : y < -t + w * 0.05 ? C9.lilac : C9.moon;
        if (w > 30 && Math.hypot(x - look * w * 0.12 + r * 0.42, y + r * 0.42) < r * 0.22) c = C9.moon;
      }
      putI(lx + x, ly + y, c);
    }
  }
  if (w > 24) for (const k of [-0.72, -0.4, -0.05, 0.3, 0.64]) {   // the lashes
    const x0 = k * hw, y0 = -top(x0) - edge; for (let s = 0; s < w * 0.1; s++) for (let e = 0; e < edge + (s < w * 0.05 ? 1 : 0); e++) putI(Math.round(lx + x0 + k * s) + e, Math.round(ly + y0 - s), lid);
  }
}
const cfEase = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// v: { kind: caught | letoff | safe, t, note, n, to: its slot on her panel, k: tuning's EYE } -> a transparent 640 x 360
function drawEye(v) {
  EYE_CV ??= cfCanvas(); setRes(640, 360); CLIP = null;
  const F = buf('caughteye', 640, 360); F.I.fill(-1); bind(F);
  const { t, k } = v, cx = 388, cy = 128;
  const band = (y, h, edge) => { for (let j = 0; j < h; j++) for (let x = 148; x < 640; x++) putI(x, y + j, j === 0 || j === h - 1 ? edge : C9.void); };
  if (v.kind === 'caught') {
    const o = t < k.open ? Math.min(1.15, (t / k.open) * 1.15) : t < k.open + 0.1 ? 1.15 - (t - k.open) * 1.5 : 1, f = cfEase((t - k.fly) / (k.land - k.fly));
    const sh = t < 0.4 ? Math.round(Math.sin(t * 90) * 5 * (1 - t / 0.4)) : 0;
    if (t < k.fly) {
      band(cy - 58, 140, C9.crimson); band(cy - 55, 134, C9.plum);
      cfEye(cx + sh, cy - 6, 132, o, { look: t > 0.55 && t < 0.8 ? -1 : 0, lid: C9.crimson });
      if (t > 0.12) text('CAUGHT', cx + sh, cy + 46, 'headL', C9.crimson, { align: 'c', ls: 3, shadow: C9.plum });
      if (t > 0.3) text(v.n > 3 ? `${v.n} times tonight` : `${v.n} of 3 tonight`, cx, cy + 68, 'tiny', C9.lilac, { align: 'c' });
    } else if (t < k.land) {
      const [tx, ty] = v.to, x = cx + (tx - cx) * f, y = cy + (ty - cy) * f - Math.sin(f * Math.PI) * 36, w = 132 * (1 - f) ** 1.4 + 9;
      for (let s = 1; s < 6; s++) { const g = Math.max(0, f - s * 0.05), px = cx + (tx - cx) * g, py = cy + (ty - cy) * g - Math.sin(g * Math.PI) * 36; for (let q = 0; q < 5; q++) putI(Math.round(px + Math.sin(q * 9 + s) * 5), Math.round(py + Math.cos(q * 7 + s) * 5), s < 3 ? C9.crimson : C9.rose); }
      cfEye(x, y, w, 1, { lid: C9.crimson });
    } else {   // landed: a ring off the slot
      const q = (t - k.land) / (k.end - k.land), r = 4 + q * 22, [tx, ty] = v.to;
      for (let a = 0; a < 40; a++) { const an = (a / 40) * Math.PI * 2; if (q < 0.5 || a % 2) putI(Math.round(tx + Math.cos(an) * r * 1.3), Math.round(ty + Math.sin(an) * r * 0.7), q < 0.35 ? C9.moon : q < 0.7 ? C9.crimson : C9.rose); }
      if (Math.floor(t * 12) & 1) for (let x = 3; x < 144; x++) { putI(x, ty - 5, C9.crimson); putI(x, ty + 4, C9.crimson); }
    }
  } else if (v.kind === 'letoff') {   // she saw it, and let it go: the eye opens, thinks, and shuts with a smile
    const o = t < 0.16 ? t / 0.16 * 0.7 : t < 0.55 ? 0.7 : Math.max(0, 0.7 - (t - 0.55) * 4.5);
    band(cy - 46, 112, C9.pink); band(cy - 43, 106, C9.plum);
    cfEye(cx, cy - 6, 96, o, { iris: C9.brown, lid: C9.pink });
    if (t > 0.6) { text('LET OFF', cx, cy + 30, 'headL', C9.pink, { align: 'c', ls: 2, shadow: C9.plum }); if (v.note) text(v.note, cx, cy + 51, 'tiny', C9.beige, { align: 'c' }); }
  } else {   // she believed him: a small one on her Caught row, shutting
    const y = v.to[1], w = 49, o = t < 0.35 ? 0.9 : Math.max(0, 0.9 - (t - 0.35) * 5);
    rectI(143 - w, y - 7, w, 13, C9.void); for (let i = 0; i < w; i++) { putI(143 - w + i, y - 7, C9.moss); putI(143 - w + i, y + 5, C9.moss); }
    cfEye(143 - w + 12, y - 1, 17, o, { iris: C9.brown, lid: C9.moss }); text('SAFE', 143 - 5, y - 3, 'tiny', C9.moss, { align: 'r' });
  }
  const g = EYE_CV.getContext('2d'), im = g.createImageData(640, 360), D = im.data;
  for (let i = 0; i < 640 * 360; i++) { const c = F.I[i]; if (c < 0) continue; const q = PC98_RGB[c], p = i * 4; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
  g.putImageData(im, 0, 0);
  return EYE_CV;
}

// ---------------------------------------------------------------- the dark
const CF_DARK = { void: [10, 8, 20], s1: [23, 25, 30], s2: [36, 39, 46], s3: [54, 59, 68], s4: [90, 98, 110], s5: [138, 146, 158], moon: [242, 236, 220], sweat: [168, 220, 255] };
const CF_SOUL = ['....ooooo....', '..oowwwwwoo..', '.owwwwwwwwwo.', '.owwwwwwwwwo.', 'owxxxwwwxxxwo', 'oxwwwxxxwwwxo', 'oxwwwxwxwwwxo', 'owxxxwwwxxxwo', 'owwwwwwwwwwwo', 'owwwwoooowwwo', '.owwwwwwwwwo.', '.owwwwwwwwo..', '..owwwwwwo...', '...owwwwo....', '....owwo.....', '....owo......', '...owo.......', '...oo........'];
const cfLum = (S0, p) => S0[p] * 0.3 + S0[p + 1] * 0.55 + S0[p + 2] * 0.15;
// v: { kind: off | plug, t, left, boxAt, cardTop }; her: her panel (148 x 360); rs: the right screen (492 x 360), both as drawn this frame
function drawDark(v, her, rs) {
  DARK_CV ??= cfCanvas();
  const g = DARK_CV.getContext('2d', { willReadFrequently: true }), plug = v.kind === 'plug';
  g.drawImage(her, 0, 0); g.drawImage(rs, 148, 0);
  if (plug && v.t < 0.1) {   // the picture tears for two frames, then nothing
    const src = document.createElement('canvas'); src.width = 640; src.height = 360; src.getContext('2d').drawImage(DARK_CV, 0, 0);
    for (let y = 0; y < 360; y += 7) g.drawImage(src, 148, y, 492, 7, 148 + (((y * 37) % 41) - 20), y, 492, 7);
    g.fillStyle = '#f2ecdc'; g.fillRect(157, 124 + (v.t < 0.05 ? 0 : 6), 474, v.t < 0.05 ? 14 : 2); return DARK_CV;
  }
  const im = g.getImageData(0, 0, 640, 360), D = im.data, set = (x, y, c) => { if (x < 0 || y < 0 || x > 639 || y > 359) return; const p = (y * 640 + x) * 4, q = CF_DARK[c]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; };
  for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
    const p = (y * 640 + x) * 4;
    if (x < 148) {
      if (plug && y < 14) set(x, y, 'void');
      else if (y < 266) { const l = cfLum(D, p), k = plug && x > 4 && x < 143 ? cfLum(D, p + 4) - l : 0, e = Math.abs(k) > 7 || (plug && Math.abs(cfLum(D, p + 2560) - l) > 7);   // his room: only edges
        set(x, y, plug ? (e && l < 150 ? 's1' : l > 150 ? 's2' : 'void') : l > 150 ? 's2' : l > 52 ? 's1' : l > 34 && ((x + y) & 1) ? 's1' : 'void'); }
      else if (plug) set(x, y, 'void');                                                                     // her window ran on the PC too
      else if (y < v.cardTop) set(x, y, cfLum(D, p) > 120 ? 's1' : 'void');
      continue;
    }
    if (x >= 156 && x < 632 && y >= 7 && y < 258) { set(x, y, 'void'); continue; }                          // the monitor: glass, its taskbar with it
    if (plug && x >= 484 && y >= 262) { set(x, y, 'void'); continue; }                                      // the game chat and his card are gone
    const l = cfLum(D, p); set(x, y, plug ? (l > 130 && ((x + y) & 1) ? 's1' : 'void') : l > 135 ? 's2' : l > 62 ? 's1' : 'void');
  }
  // his face: the glasses go dead; in the dark there are only his eyes
  const T = v.t, ex = 74, ey = 219;
  for (const s of [-1, 1]) for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) set(ex + s * 7 + i, ey + j, Math.abs(j) === 4 || Math.abs(i) === 6 ? 's1' : 'void');
  const pop = plug ? 0.7 : 0.55;
  if (T > pop) {
    const blink = plug ? T < pop + 0.75 && T > pop + 0.55 : (T > 1.15 && T < 1.25) || (T > 1.4 && T < 1.5) || (T % 2.9 > 2.75), look = plug ? 0 : T > 1.8 && T < 2.5 ? -1 : T > 2.7 && T < 3.4 ? 1 : 0, hollow = plug && T > 1.45;
    const R = T < pop + 0.08 ? 3 : T < pop + 0.16 ? 7 : 6;
    for (const s of [-1, 1]) {
      const cx = ex + s * 7;
      if (blink) { for (let i = -5; i <= 5; i++) set(cx + i, ey, 'moon'); continue; }
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R + 1) set(cx + i, ey + j, hollow && i * i + j * j < (R - 1) * (R - 1) ? 's2' : 'moon');
      if (!hollow) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(cx + i + look * 3, ey + j, 'void');
    }
    if (!plug && T > 2) { const y = ey - 9 + Math.min(26, Math.floor((T - 2) * 9) % 40); for (const [i, j] of [[0, -3], [0, -2], [-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) set(ex + 20 + i, y + j, 'sweat'); }   // one drop
    if (plug) {
      const my = ey + 17; for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) if (i * i * 1.6 + j * j <= 17) set(ex + i, my + j, i * i * 1.6 + j * j > 8 ? 'moon' : 'void');   // his mouth falls open
      if (T > 1.5) {   // ...and his soul leaves by it, glasses and all
        const q = T - 1.5, sy = Math.round(my - 16 - q * 34), sx = Math.round(ex - 6 + Math.sin(q * 4.2) * 5 + 4);
        for (let k = 0; k < Math.max(0, my - sy - 18); k += 2) set(Math.round(ex + Math.sin((k + T * 20) / 6) * 2 + ((sx + 4 - ex) * k) / Math.max(1, my - sy - 18)), my - 4 - k, k % 4 ? 's4' : 's5');
        CF_SOUL.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(sx + i, sy + j, c === 'o' ? 's5' : c === 'x' ? 'void' : 'moon'); }));
      }
    }
  }
  if (!plug && T > v.boxAt && v.left > 0.3) {   // the monitor's own box: the input she left it on, nothing on it
    const w = 158, h = 46, px = ((T - v.boxAt) * 7) % (2 * 90), dx = px < 90 ? px : 180 - px, x = Math.round(394 - w / 2 - 45 + dx), y = 104;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue; set(x + i, y + j, i === 0 || j === 0 || i === w - 1 || j === h - 1 ? 's4' : j < 13 ? 's3' : 's2'); }
    const put = (s, X, Y, f, c, al) => { const q = glyphs(s, f, 0), X0 = Math.round(al === 'c' ? X - q.w / 2 : X); for (let k = 0; k < q.pts.length; k += 2) set(q.pts[k] + X0, q.pts[k + 1] + Y, c); };
    put('HDMI 2', x + 7, y + 4, 'tiny', 's5'); put('No signal', x + w / 2, y + 17, 'head', 'moon', 'c');
    put(`Entering power saving in ${Math.ceil(v.left)} s`, x + w / 2, y + 35, 'tiny', 's5', 'c');
  }
  g.putImageData(im, 0, 0);
  return DARK_CV;
}
