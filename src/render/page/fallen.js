// ---- a wipe (#234, #256; docs/design/dungeon.md "Wipes"). The game's systems/fallen.ts runs the clock; this draws it.
// Both kinds open on the hold over the fight (fallenHold: the light dimming, the HUD out, a dithered vignette closing in on the
// party, the bag's run items crumbling: crumbleCell). Then:
//   plain  : black, the respawn (respawnScreen: Age of Judgment's loading screen, short), the town fading in
//   thrown : the Gaoler's scene in game (thrownBubble, thrownTurnkeys: his voice, the turnkeys walking in, grabbing the
//            fallen by the ankles, the drag starting), black, the still (stills.js) with the Thrown out card, the town
// The beats come from the game (f.B: T.FALLEN or T.THROWN). Moonwell 32 only.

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
  // a dithered vignette closes in from the edges, centred on the party so the bodies stay in the light (D1); then all of it to
  // black (from blackFrom to black). The Gaoler's scene holds it back (its vig is small): his turnkeys come in from the edge.
  const black = clamp((f.t - B0.blackFrom) / (B0.black - B0.blackFrom)), reach = B0.vig * (0.2 + 0.8 * k);
  const xs = PARTY.map((m) => m.x), cx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : W / 2, cy = xs.length ? CHAR_Y - 6 : H * 0.55;
  const rx = xs.length ? (Math.max(...xs) - Math.min(...xs) + 56) / 0.6 : W / 2 / Math.sqrt(0.7), ry = xs.length ? 26 / 0.3 : H / 2 / Math.sqrt(0.8);
  if (xs.length) r.lights.push({ x: cx, y: cy - 4, r: 110, i: FALLEN_BODY_LIGHT * k * (1 - black), c: [0.78, 0.84, 1.2], sy: 1.8 });   // a cold light comes up on the bodies as the rest goes dark
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.sqrt(nx * nx + ny * ny);
    const v = clamp((d - (1.05 - reach)) * 2.2) * 0.9 + black * 1.1;
    if (v > BAYER8[((y & 7) << 3) | (x & 7)]) F.I[i] = P.void;
  }
}
// black over a composed canvas, ordered-dithered (k 0 to 1): the veils between the fight, the screens and the town
function fallenVeil(ctx, k) {
  if (k <= 0) return;
  const w = ctx.canvas.width, h = ctx.canvas.height, img = ctx.getImageData(0, 0, w, h), D = img.data, c = PAL_RGB[P.void];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (k * 1.02 > BAYER8[((y & 7) << 3) | (x & 7)]) { const o = (y * w + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; }
  ctx.putImageData(img, 0, 0);
}
// void over the bound frame, ordered-dithered (k 0 to 1)
function veilI(k) { if (k <= 0) return; for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; if (k * 1.02 > BAYER8[((y & 7) << 3) | (x & 7)]) F_BOUND().I[i] = P.void; } }
const F_BOUND = () => B;

// ---- plain: the respawn, the way an MMO sends you back to town (#256, 5): Age of Judgment's loading screen, short
function respawnScreen(ctx, f) {
  const B0 = f.B, ts = f.t;
  setRes(BA_W, GS_H); CX = 167;
  const F = buf('fallen', BA_W, GS_H); clearFrame(F); bind(F); MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0; CLIP = null;
  for (let i = 0; i < W * H; i++) F.I[i] = P.void;
  const prog = clamp((ts - B0.load) / B0.loadSec);
  smokeU(W / 2, 84, 120, 30, 0.6);
  text('Ravenhold', W / 2, 70, 'black', P.moon, { align: 'c', outline: P.void });
  text('Returning to town', W / 2, 90, 'tiny', P.s5, { align: 'c', shadow: P.void });
  const BW2 = 180, BX = Math.round((W - BW2) / 2), BY = 176;
  groove(BX, BY, BW2, 6, prog, M_STONE, [0.78, 0.55]);
  text(Math.round(prog * 100) + '%', BX + BW2, BY + 9, 'tiny', P.s4, { align: 'r', shadow: P.void });
  // in from black over its first 0.2 s, out to black over its last; a skip goes to black at once
  let veil = 1 - clamp((ts - B0.load) / 0.2) + clamp((ts - (B0.town - 0.2)) / 0.2);
  if (f.skip != null) veil = Math.max(veil, clamp((ts - f.skip) / (B0.skipSec / 2)));
  veilI(veil);
  composeInto(ctx, F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
  return fallenSkippableHit(f);
}
// a click skips, when the game says it may (f.canSkip)
function fallenSkippableHit(f) { return f.canSkip ? [{ x: 0, y: 0, w: BA_W, h: GS_H, act: 'fallenSkip', arg: '', tip: '' }] : []; }   // #301: the battle area's size, not W and H (set by whichever frame drew last)

// ---- thrown, in game (#256, 6.2): the Gaoler's voice, his turnkeys
// his bubble: over him on floor 5, else hung at the battle area's right edge with his name (he isn't there; his voice is far off)
function thrownBubble(f) {
  if (!f.say) return;
  const x = f.boss != null ? f.boss : BA_W - 30;
  partyBubble({ x, name: 'The Gaoler', idx: 'crimson', lines: wrapWords(f.say.text, 112), age: f.say.age });
}
function wrapWords(s, w) {
  const out = []; let line = '';
  for (const word of s.split(' ')) { const next = line ? line + ' ' + word : word; if (line && measure(next, 'tiny') > w) { out.push(line); line = word; } else line = next; }
  if (line) out.push(line);
  return out;
}
// The two turnkeys (Gravediggers, world doc §4; not enemies here: no HP bars), lanterns lit. They walk in from the right edge,
// each stops by two of the fallen, bends and takes them by the ankles; the drag starts, a few px left. Their places come from
// where the bodies lie (PARTY's slots): A between the front two, B between the back two.
function thrownTurnkeys(f, t, lights) {
  const B0 = f.B, ts = f.t; if (ts < B0.walk) return;
  const xs = PARTY.map((m) => m.x); if (xs.length < 2) return;
  const sorted = xs.slice().sort((a, b) => b - a), pairs = [[sorted[0], sorted[1]], [sorted[2] ?? sorted[1], sorted[3] ?? sorted[2] ?? sorted[1]]];
  const drag = ts >= B0.grab ? Math.round(B0.dragPx * clamp((ts - B0.grab) / B0.dragSec)) : 0;
  pairs.forEach(([a, b], j) => {
    const stop = Math.round((a + b) / 2) + 4 - drag, from = BA_W + 30 + j * 26;
    const q = clamp((ts - B0.walk - j * 0.25) / B0.walkSec), x = Math.round(lerp(from, stop, q * q * (3 - 2 * q)));
    const walking = q > 0 && q < 1, fy = CHAR_Y + (walking && Math.floor(ts * 6 + j) % 2 ? -1 : 0);
    const bend = ts >= B0.grab - 0.25 ? clamp((ts - B0.grab + 0.25) / 0.25) : 0;
    TAG = 60 + j;
    // the hands: down to the ankles of the two they drag (the feet ends of the bodies), from the grab on
    const hands = bend > 0 ? [[lerp(x - 6, Math.round(a + 18) - drag, bend), lerp(fy - 40, CHAR_Y - 4, bend)], [lerp(x + 6, Math.round(b + 18) - drag, bend), lerp(fy - 40, CHAR_Y - 5, bend)]] : null;
    gravedigger(x, fy, t + j, { hands, bend });
    TAG = 0;
    lights.push({ x: x + 15, y: fy - 20, r: 60, i: 0.8, c: [1.5, 1.05, 0.55] });   // the lantern at his hip
  });
}

// ---- thrown, the screen after the dark (#256, 6.2 and 6.3): black, the still, its card, the fade
function thrownScreen(ctx, f) {
  const B0 = f.B, ts = f.t;
  const k = clamp((ts - B0.still) / B0.stillIn), card = clamp((ts - B0.card) / B0.cardSec);
  let veil = 1 - k + clamp((ts - B0.out) / B0.outSec);
  if (f.skip != null) veil = Math.max(veil, clamp((ts - f.skip) / (B0.skipSec / 2)));
  return stillScreen(ctx, 'gaoler_thrown_out', f.still, f.card, clamp(veil), card, fallenSkippableHit(f), f.rd);   // his card waits to be read (#300; B0.out: when it was)
}

// the title: carved capitals (Cinzel Black, crisp at its size), bone white shaded down the stone ramp, a void outline
// and a drop shadow; k: dithered in (0 to 1)
function flTitle(str, cx, y, k, px = 17) {
  const M = typeMask(str, `${px}px cz`, { ls: 1 }), x0 = Math.round(cx - M.w / 2), ramp = [P.s4, P.s5, P.s6, P.moon, P.pale];
  const top = M.pad, bot = M.h - M.pad;
  for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
    const q = j * M.w + i, X = x0 + i, Y = y + j;
    if (k < 1 && BAYER8[((Y & 7) << 3) | (X & 7)] >= k) continue;
    if (M.m[q]) putI(X, Y, rampI(ramp, 1 - (j - top) / Math.max(1, bot - top) * 0.85 + (M.din[q] < 1.5 && (i + j) % 2 ? 0.1 : 0), X, Y));
    else if (M.dout[q] <= 1.5) putI(X, Y, P.void);
    else if (j > 1 && i > 1 && M.m[(j - 2) * M.w + i - 1]) putI(X, Y, P.s1);   // the drop shadow
  }
}
/** Over the town as it fades in after the wipe, or after a skip: black dithering away. */
function fallenTownVeil(ctx, f) {
  const B0 = f.B, ts = f.t;
  const k = f.skip != null ? 1 - clamp((ts - f.skip - B0.skipSec / 2) / (B0.skipSec / 2)) : 1 - clamp((ts - B0.town) / (B0.end - B0.town));
  fallenVeil(ctx, k);
}
/** A screen of its own covers the battle area now (else the fight's hold, or the town fading in). */
const fallenCovers = (f) => f.town && (f.skip != null ? f.t < f.skip + f.B.skipSec / 2 : f.t < f.B.town);
/** That screen: the respawn's loading screen, or the Gaoler's still. */
function fallenScreen(ctx, f) { return f.kind === 'thrown' ? thrownScreen(ctx, f) : respawnScreen(ctx, f); }
