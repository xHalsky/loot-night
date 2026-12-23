// ===========================================================================
// Her panel, 148x360, left of the right screen: what the webcam on his monitor sees, and her UI under it.
// Two palettes meet at the door:
//  - his room and him: the desk's palette (Graphite), through the usual light, ramp and dither pipeline, lit by the
//    monitor and by whatever light comes through the door;
//  - her world: the hallway and rooms beyond the door, her, the daydream and the panel UI: a 16-colour PC-98 set,
//    drawn palette-exact with 2x2 ordered dither, the way a PC-98 dating sim was painted.
// ===========================================================================
const HP_W = 148, HP_H = 360;
// PC-98 (0.201.0: the palette follows the art). Her 16: thirteen are the opener pictures' colours exactly (void #09080b, plum
// #2f131e, purple #4d2f59, lilac #a280c2, denim #466e9e, pink #d89b92, skin #ffd7c6, beige #edd7b5, tan #b68d6e, brown #6f3b2e,
// moon #f1ecd8, crimson #d5354f, cyan #6dbac0), so the frame's cards and the picture are one set of colours. The other three keep
// the core's own: her rose #ee6688 (hearts, rails, her name), gold and moss (the mood's amber and green, the Noise bar, the stars).
// The pictures' two greys (#8f7ea0, #53495f) have no slot: they exist only inside the art, which is drawn raw (sceneframe.js).
const PC98 = ['#09080b', '#2f131e', '#4d2f59', '#a280c2', '#466e9e', '#ee6688', '#d89b92', '#ffd7c6', '#edd7b5', '#b68d6e', '#6f3b2e', CORE8.gold, '#f1ecd8', '#d5354f', '#6dbac0', CORE8.g5];
// What the baked pictures were painted in (the morning CGs, the caught stills): they are matched by colour once, to indices, and
// shown through PC98 above, so they changed colour with the palette and not one pixel moved.
const PC98_BAKED = [CORE8.void, '#331122', '#553366', '#aa88cc', '#5577aa', '#ee6688', CORE8.d6, '#ffddcc', '#eeddbb', '#bb9977', '#774433', CORE8.gold, CORE8.moon, CORE8.crimson, CORE8.s6, CORE8.g5];
const C9 = { void: 0, plum: 1, purple: 2, lilac: 3, denim: 4, rose: 5, pink: 6, skin: 7, beige: 8, tan: 9, brown: 10, gold: 11, moon: 12, crimson: 13, cyan: 14, moss: 15 };
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const PC98_RGB = PC98.map(hexRGB), PC98_BAKED_RGB = PC98_BAKED.map(hexRGB);
const chk = (x, y) => (x + y) & 1;
// a tone ramp (dark to light) and a light level 0..1 -> a palette index, 2x2-dithered between neighbouring tones
// flat tones with a 50% checker between them (what PC-98 painters mostly used), not a full ordered ramp
const tone = (ramp, L, x, y) => { const t = clamp(L) * (ramp.length - 1), b = Math.floor(t), f = t - b; return ramp[Math.min(ramp.length - 1, b + (f > 0.68 ? 1 : f > 0.36 ? chk(x, y) : 0))]; };
// ---------------------------------------------------------------- the webcam view: the prototype's, dithered
// Baked by bake_her.py from the prototype's own screenshots (296 x 720 CSS px = exactly 2x the grid): down 2x in
// linear light, then ordered-dithered to the curated palettes (his room: the desk's Graphite; what shows through the
// door and the daydream: the PC-98 set plus the desk's darks, so the prototype's colours stay close). One per state.
const VIEW_H = 266;   // the webcam view ends here; her UI starts
let HER_PIX = null;   // the decoded views: state -> RGBA, 148 x 266
const HER_READY = (async () => {
  if (typeof HER_IMG_SRC === 'undefined') return; const P0 = {};
  for (const [k, src] of Object.entries(HER_IMG_SRC)) { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = HP_W; c.height = VIEW_H; const g = c.getContext('2d'); g.drawImage(im, 0, 0); P0[k] = g.getImageData(0, 0, HP_W, VIEW_H).data; }
  HER_PIX = P0;
})();

// ---------------------------------------------------------------- PC-98 drawing helpers (into her layer's I channel)
const glyph9 = {
  heart: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  note: ['..xxx', '..x.x', '..x.x', 'xxx.x', 'xx.xx', '...xx'],
  hs: ['.xxxxx.', 'x.....x', 'x.....x', 'xx...xx', 'xx...xx', 'xx...xx'],
};
const g9 = (g, x, y, idx) => glyph9[g].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') putI(x + i, y + j, idx); }));
function heart9(x, y, full, kind) {
  const H = glyph9.heart;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) if (H[j][i] === 'x') {
    const edge = j === 0 || i === 0 || i === 6 || H[j][i - 1] !== 'x' || H[j][i + 1] !== 'x' || (j < 5 && H[j + 1][i] !== 'x') || j === 5;
    putI(x + i, y + j, full ? (edge ? C9.plum : kind === 'caught' ? C9.crimson : C9.rose) : edge ? C9.purple : C9.plum);
  }
  if (full) { putI(x + 1, y + 1, C9.moon); putI(x + 2, y + 1, kind === 'caught' ? C9.rose : C9.skin); }
}
// an eye for the Caught blips: lit (white, crimson iris) once spent, dim (plum) while it's still free
const EYE9 = ['.ooooo.', 'owwcwwo', 'owcvcwo', 'owwcwwo', '.ooooo.'];
function eye9(x, y, full) {
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
    const c = EYE9[j][i]; if (c === '.') continue;
    putI(x + i, y + j, full ? (c === 'o' ? C9.plum : c === 'w' ? C9.moon : c === 'c' ? C9.crimson : C9.void) : (c === 'o' ? C9.purple : C9.plum));
  }
}
// The ear on the Noise row (#452, noise.md §3b): how well she hears you right now, 0 to 3 waves; 0 is the ear alone with one lilac line
// across it. The ear in its own colour (the stats' plum would hide a plum one: HS.earCol), the waves lilac, crimson at 3. Her 16 only.
const EAR9 = ['..xxx.', '.x...x', 'x..x.x', 'x.x..x', 'x..x.x', '.x..x.', '..xx..', '..xx..'];
function ear9(x, y, level, col) {
  const ink = C9N(col, C9.beige);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) if (EAR9[j][i] === 'x') putI(x + i, y + j, ink);
  if (level === 0) { for (let k = 0; k < 7; k++) putI(x + 6 - k, y + k, C9.lilac); return; }   // the strike: she can't hear a thing
  const wc = level >= 3 ? C9.crimson : C9.lilac;
  for (let k = 0; k < level; k++) {   // a ")" a wave, each one a little taller than the last
    const wx = x + 7 + k * 2, h = 2 + k * 2, y0 = y + 4 - h / 2;
    for (let r = 0; r < h; r++) putI(wx + (r === 0 || r === h - 1 ? 0 : 1), y0 + r, wc);
  }
}
// text runs: [[str, idx], ...]; '·' draws as a centred dot
function runs9(parts, x, y) {
  for (const [s, idx] of parts) {
    for (const seg of s.split(/(·)/)) { if (!seg) continue; if (seg === '·') { putI(x + 1, y + 2, idx); x += 4; continue; } x += text(seg, x, y, 'tiny', idx) + 1; }
  }
  return x;
}
function wrap9(str, maxW, face = 'tiny') {
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (measure(n, face) > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
// a PC-98 window: plum outline, a lilac/purple bevel, beige paper with a moon top lip, rounded corners, a plum shadow
function win9(x, y, w, h, o = {}) {
  const fill = o.fill ?? C9.beige, hi = o.hi ?? C9.moon, lo = o.lo ?? C9.tan;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const cr = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (cr) continue;
    let c;
    if (i === 0 || j === 0 || i === w - 1 || j === h - 1) c = o.edge ?? C9.plum;
    else if (j === 1 || i === 1) c = (i === 1 && j === 1) ? o.edge ?? C9.plum : hi;
    else if (j === h - 2 || i === w - 2) c = lo;
    else c = fill;
    putI(x + i, y + j, c);
  }
  if (o.shadow !== false) { for (let i = 2; i <= w; i++) putI(x + i, y + h, C9.void); for (let j = 2; j < h; j++) putI(x + w, y + j, C9.void); }
}
function bar9(x, y, w, v, idx, marks = [], h = 5) {   // h: the bar's height (B4, #354: her card's Goodwill bar is thicker); the default is every other caller's
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const edge = j === 0 || j === h - 1 || i === 0 || i === w - 1; if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
    putI(x + i, y + j, edge ? C9.purple : i - 1 < Math.round((w - 2) * v) ? (j === 1 ? C9.moon : idx) : chk(x + i, y + j) ? C9.plum : C9.void);
  }
  for (const m of marks) { const mx = x + 1 + Math.round((w - 2) * m); putI(mx, y - 1, C9.beige); putI(mx, y + h, C9.beige); }
}

// ---------------------------------------------------------------- the panel UI (PC-98): header over the room, then
// the last-heard line, her note (grows for a chat), the two buttons, the stats
const MOOD9 = { flustered: [C9.rose, 'flustered'], happy: [C9.moss, 'happy'], annoyed: [C9.gold, 'a bit grumpy'], furious: [C9.crimson, 'really upset'], asleep: [C9.lilac, 'asleep'], sleepy: [C9.lilac, 'sleepy'] };

// ---------------------------------------------------------------- frame
let HER_CANVAS = null;
const GPAL = (name) => { const h = deskSet(DESK_VARIANT).PAL[P[name]]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
// ---------------------------------------------------------------- his chair: a gaming chair (Paweł's reference, no logos)
// One shape for both views, in chair units (1 unit = 1 webcam px): a tall back with a pillow headrest, shoulder wings,
// a lumbar, bolsters with grey-green piping, a quilted centre panel; the seat and the armrests at the bottom. The
// webcam sees its front behind him (lit by the monitor); away, it is empty. The desk sees its back (small.js).
const CHAIR = { cx: 74, top: 188, back: 74, seat: 64, arm: 50, armX: [32, 40] };   // top: just under the light under the door
// the shape of the reference: one tall back (no separate headrest) with a broad arched top and rounded corners, sides
// that run down almost straight and draw in a little, bolsters whose inner edge runs from near the top corners down
// and in, a smooth upper panel, a quilted lumbar panel under a curved seam; the seat in front; armrests at the sides
const chairSide = (r) => 28 - 3 * (r / CHAIR.back);   // the back's half width at r units under its top (the desk sees it so)
// the webcam sees it from the front and close: the back reclines, so its lower part is nearer and wider in the picture;
// it runs down past the frame's bottom (the seat and the armrests are below it, out of the picture)
const chairSideCam = (r) => 23 + 21 * Math.pow(Math.max(0, r) / 78, 2.2);
function chairTop(dx, w = 28) {   // where the top edge is at dx: an arch, its corners rounded
  const a = Math.abs(dx), arch = 3 * (a / w) ** 2, R = 6, c = a > w - R ? R - Math.sqrt(Math.max(0, R * R - (a - (w - R)) ** 2)) : 0;
  return arch + c;
}
function chairRegion(dx, r, cam = false) {   // 0 nothing, 1 the back, 2 the seat, 3 an armrest's pad, 4 its side
  const a = Math.abs(dx);
  if (cam) return r >= chairTop(dx, 23) && a <= chairSideCam(r) ? 1 : 0;
  if (r >= CHAIR.arm && a >= CHAIR.armX[0] && a <= CHAIR.armX[1]) return r < CHAIR.arm + 3 ? 3 : 4;
  if (r >= CHAIR.seat && a <= 34 - Math.max(0, 2 - (r - CHAIR.seat))) return 2;
  return r >= chairTop(dx) && r <= CHAIR.back && a <= chairSide(r) ? 1 : 0;
}

// ---------------------------------------------------------------- the whole game frame, 640x360: her panel + the right screen

// ---------------------------------------------------------------- the lap sit (fan-service 10, Saturday)
// She sits on your lap facing the monitor: from your eyes, the back of her head and her right shoulder cover the left
// third of the battle area and run off the frame's bottom; you play around her. Backlit by the screen, so a dark shape
// in her colours with the screen's light round its edge: long straight black hair falling past her shoulders, the pink
// flower clip on her right, her cream tee's shoulder in shadow. A code stand-in for Paweł's art. o.say: her line by her
// head ("ooh, shiny" on a drop); o.mouse: she has your mouse.
function lapOver(ctx, t, o = {}) {
  if (o.img) {   // the picture (0.253.0, #357): the whole frame, drawn 1:1 in its own colours; her line by her head on top, as before
    ctx.drawImage(o.img, 0, 0);
    if (o.say) ctx.drawImage(smLayer(640, 360, () => lapSay(o.say), PC98_RGB), 0, 0);
    return;
  }
  const sway = Math.round(Math.sin(t * 1.3) * 1);
  const head = (x, y) => ((x - 212 - sway) / 45) ** 2 + ((y - 152) / 58) ** 2 <= 1;
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const fall = [[170 + sway, 150], [254 + sway, 150], [266, 250], [270, 360], [158, 360], [160, 250]];
  const tee = [[246, 238], [282, 248], [304, 282], [314, 360], [248, 360]];
  const teeL = [[166, 244], [150, 262], [148, 360], [168, 360]];
  const at = (x, y) => (head(x + 0.5, y + 0.5) || inPoly(x + 0.5, y + 0.5, fall) ? 1 : inPoly(x + 0.5, y + 0.5, tee) || inPoly(x + 0.5, y + 0.5, teeL) ? 2 : 0);
  const L = smLayer(640, 360, () => {
    for (let y = 88; y < 360; y++) for (let x = 148; x < 330; x++) {
      const m = at(x, y); if (!m) continue;
      const e1 = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1), e2 = !at(x - 2, y) || !at(x + 2, y) || !at(x, y - 2);
      let c;
      if (m === 1) {   // her hair: strands from the crown, then straight down; the screen's light round its edge
        const dx = x - 212 - sway, dy = y - 96, a = Math.atan2(dy, dx);
        const col = x + Math.round(3 * Math.sin(y / 23 + x * 0.7)), strand = y < 150 ? Math.abs(Math.sin(a * 14 + Math.sin(a * 37) * 0.6)) < 0.16 : (col % 5 === 0 && (col * 7) % 3 !== 0) || col % 11 === 0;
        c = e1 ? (y > 300 ? C9.purple : C9.lilac) : e2 ? C9.purple : strand ? C9.plum : C9.void;
        if (!e1 && !e2 && y < 150 && Math.abs(dx) > 30 && (x + y) % 2 === 0) c = C9.plum;
      } else {         // her tee's shoulder, in its own shadow, lit at its edge
        c = e1 ? C9.beige : e2 ? C9.tan : (x + y) % 2 ? C9.brown : C9.plum;
      }
      putI(x, y, c);
    }
    // the clip: a small pink flower on her right, by her temple
    const fx = 250 + sway, fy = 128;
    for (const [a, b] of [[0, -3], [3, -1], [2, 3], [-2, 3], [-3, -1]]) { rectI(fx + a - 1, fy + b - 1, 3, 3, C9.pink); putI(fx + a, fy + b, C9.rose); }
    rectI(fx - 1, fy - 1, 3, 3, C9.gold); putI(fx, fy, C9.crimson);
    if (o.say) lapSay(o.say);
  }, PC98_RGB);
  ctx.drawImage(L, 0, 0);
}

// her line by her head in the lap sit ("ooh, shiny"), in her window
function lapSay(say) {
  const w = measure(say, 'tiny') + 10, x = 268, y = 92;
  win9(x, y, w, 14); text(say, x + 5, y + 4, 'tiny', C9.plum);
  putI(x + 4, y + 14, C9.plum); putI(x + 3, y + 15, C9.plum);
}
// ---------------------------------------------------------------- the live panel (the game, V4 #69; grid doc 7b)
// The game draws the webcam view as it always has (src/ui/door.ts: 296 x 532 CSS px, exactly 2x the grid). Here it
// comes down 2x in linear light and is ordered-dithered the way bake_her.py baked the stills: his room to the desk's
// Graphite with a light dither, her side (what shows through the door, the daydream bubble, the strip under the door)
// to the PC-98 set plus the desk's darks with a stronger one; the light under the door a gold bar with a pale top
// row. The nearest colour is memoised on a 6-bit RGB grid, so a frame is a table lookup per pixel.
const HL = {};
function herOk(r, g, b) {   // sRGB 0..255 -> Oklab, L weighted 1.3 (as the bakes)
  const l0 = HL.lin[r], m0 = HL.lin[g], s0 = HL.lin[b];
  const l = Math.cbrt(0.4122214708 * l0 + 0.5363325363 * m0 + 0.0514459929 * s0), m = Math.cbrt(0.2119034982 * l0 + 0.6806995451 * m0 + 0.1073969566 * s0), s = Math.cbrt(0.0883024619 * l0 + 0.2817188376 * m0 + 0.6299787005 * s0);
  return [1.3 * (0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s), 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function herLuts() {
  if (HL.lin) return;
  HL.lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const a = i / 255; HL.lin[i] = a <= 0.04045 ? a / 12.92 : ((a + 0.055) / 1.055) ** 2.4; }
  HL.lin12 = new Uint16Array(256); for (let i = 0; i < 256; i++) HL.lin12[i] = Math.round(HL.lin[i] * 4095);   // four of them sum to 0..16380: >> 2 is the mean
  HL.dRoom = new Int16Array(64); HL.dSide = new Int16Array(64); for (let k = 0; k < 64; k++) { HL.dRoom[k] = Math.round((BAYER8[k] - 0.5) * 0.035 * 255); HL.dSide[k] = Math.round((BAYER8[k] - 0.5) * 0.09 * 255); }
  HL.srgb = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const a = i / 4095; HL.srgb[i] = Math.round(255 * (a <= 0.0031308 ? a * 12.92 : 1.055 * a ** (1 / 2.4) - 0.055)); }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const room = deskSet(DESK_VARIANT).PAL.slice(0, 33).map(hex);   // the desk's Graphite (and the knight's steel)
  const side = PC98.map(hex).concat(room);                        // her world: PC-98 plus the desk's darks and greiges
  HL.room = { rgb: room, ok: room.map((c) => herOk(...c)), lut: new Int16Array(1 << 18).fill(-1) };
  HL.side = { rgb: side, ok: side.map((c) => herOk(...c)), lut: new Int16Array(1 << 18).fill(-1) };
  HL.gold = hex(CORE8.gold); HL.pale = hex(deskSet(DESK_VARIANT).PAL[P.pale] || '#eee5c6');
}
function herNear(P0, r, g, b) {
  const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2); let v = P0.lut[k];
  if (v >= 0) return v;
  const o = herOk((r & ~3) + 2, (g & ~3) + 2, (b & ~3) + 2); let best = 1e9;
  for (let i = 0; i < P0.ok.length; i++) { const q = P0.ok[i], d = (q[0] - o[0]) ** 2 + (q[1] - o[1]) ** 2 + (q[2] - o[2]) ** 2; if (d < best) { best = d; v = i; } }
  P0.lut[k] = v; return v;
}
// side: her side of the picture in the source's px: door [x0, x1, y0, y1] (the open doorway or the crack), strip
// [x0, x1, y0, y1] (under the door), bubbles [[cx, cy, r], ...] (the daydream)
function herWebcam(D, src, side) {
  herLuts();
  const SW = src.width, S = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, SW, VIEW_H * 2).data;
  const L = HL.lin12, sr = HL.srgb, st = side.strip, bb = side.bubbles || [], row = SW * 4;
  const dr = side.door || [0, 0, 0, 0], sx0 = st ? st[0] : 0, sx1 = st ? st[1] : 0, sy0 = st ? st[2] : 0, sy1 = st ? st[3] : 0;
  const ROOM = HL.room, SIDE = HL.side, gold = HL.gold, pale = HL.pale;
  for (let y = 0; y < VIEW_H; y++) {
    const cy = y * 2 + 1, yb = (y & 7) << 3, inDoorY = cy >= dr[2] && cy < dr[3], inStripY = cy >= sy0 && cy < sy1;
    let p = y * 2 * row, q = y * HP_W * 4;
    for (let x = 0; x < HP_W; x++, p += 8, q += 4) {
      const p2 = p + row;
      const r = sr[(L[S[p]] + L[S[p + 4]] + L[S[p2]] + L[S[p2 + 4]]) >> 2], g = sr[(L[S[p + 1]] + L[S[p + 5]] + L[S[p2 + 1]] + L[S[p2 + 5]]) >> 2], b = sr[(L[S[p + 2]] + L[S[p + 6]] + L[S[p2 + 2]] + L[S[p2 + 6]]) >> 2];
      const cx = x * 2 + 1, inStrip = inStripY && cx >= sx0 && cx < sx1;
      if (inStrip && r > 200 && b < 170) {   // the light under the door: a gold bar with a pale top row
        const c = cy < sy0 + 2 ? pale : gold; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; continue;
      }
      let her = inStrip || (inDoorY && cx >= dr[0] && cx < dr[1]);
      if (!her) for (let i = 0; i < bb.length; i++) { const B0 = bb[i], dx = cx - B0[0], dy = cy - B0[1]; if (dx * dx + dy * dy <= B0[2] * B0[2]) { her = true; break; } }
      const P0 = her ? SIDE : ROOM, o = (her ? HL.dSide : HL.dRoom)[yb | (x & 7)];
      let r1 = r + o, g1 = g + o, b1 = b + o;
      r1 = r1 < 0 ? 0 : r1 > 255 ? 255 : r1; g1 = g1 < 0 ? 0 : g1 > 255 ? 255 : g1; b1 = b1 < 0 ? 0 : b1 > 255 ? 255 : b1;
      const key = ((r1 >> 2) << 12) | ((g1 >> 2) << 6) | (b1 >> 2), k0 = P0.lut[key], c = P0.rgb[k0 >= 0 ? k0 : herNear(P0, r1, g1, b1)];
      D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2];
    }
  }
}

// the UI from the game's view (render/herView.ts), with hit regions for the game ({x, y, w, h, act, arg, tip}, grid px)
let HER_HITS = null;
const hhit = (x, y, w, h, act = '', arg = '', tip = '') => { if (HER_HITS) HER_HITS.push({ x, y, w, h, act, arg: String(arg), tip }); };
const C9N = (n, d) => (n != null && C9[n] != null ? C9[n] : d);
function pill9(x, y, w, h, top, bot, o = {}) {   // her pink answer: a name and what it costs (or why not) under it
  const off = o.off, hov = o.hover && !off;
  win9(x, y, w, h, off ? { fill: C9.purple, hi: C9.lilac, lo: C9.plum, edge: C9.plum } : { fill: hov ? C9.rose : C9.pink, hi: C9.skin, lo: C9.rose, edge: C9.plum, shadow: true });
  text(top, x + 4, y + 3, 'tiny', off ? C9.lilac : C9.plum);
  if (bot) text(bot, x + 4, y + 10, 'tiny', off ? C9.pink : o.botCol ?? C9.purple);
}
// What she says (#139): a speech bubble on her panel. In sight (the doorway, or the hallway through the crack) its tail points
// at her head, wherever the pose has it: the head is measured in the picture itself (herHead), so a redrawn or a new pose needs no
// number. Out of sight (the door shut) the same tail goes down toward where she stands and fades into the wood, dithered out from its middle
// (Paweł, 2026-12-23: B; the inward notch was A). A wavy outline for her ordinary lines, a spiky burst when she shouts (a '!'). White, ink
// outline, her words in plum; drawn over the webcam, under nothing.
const SAY_BEHIND = [76, 35];  // her head in the doorway when no picture says: behind the shut door, or the code-drawn her (door.ts)
const SAY_TAIL = 8;           // how far the tail reaches out of the bubble 
const SAY_FADE = 28;         // out of sight: the tail's whole length under the bubble, fading into the door
const SAY_BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));
const HER_HEADS = new Map();  // img -> her head in it: [centre column, the hair's top row]
/** Her head in a picture of her: her hair's first rows (dark, at least 8 px across, so raised hands and their outlines don't count). */
function herHead(img) {
  let hd = HER_HEADS.get(img); if (hd) return hd;
  const { w, h, px } = herSpritePix(img), dark = (i, j) => { const p = (j * w + i) * 4; return px[p + 3] >= 128 && px[p] + px[p + 1] + px[p + 2] < 200; };
  let top = -1;
  for (let j = 0; j < h && top < 0; j++) { let n = 0; for (let i = 0; i < w; i++) { n = dark(i, j) ? n + 1 : 0; if (n >= 8) { top = j; break; } } }
  const xs = []; for (let j = Math.max(0, top); j < Math.min(h, top + 14); j++) for (let i = 0; i < w; i++) if (dark(i, j)) xs.push(i);
  xs.sort((a, b) => a - b); hd = xs.length ? [xs[xs.length >> 1], top] : [w >> 1, 0];
  HER_HEADS.set(img, hd); return hd;
}
/** Where her head is on her panel, or null when she is out of sight. */
function herHeadAt(sp, open) {
  if (sp && sp.pose !== 'lap') { const [hx, hy] = herHead(sp.img), x = sp.x + hx, y = sp.y + hy; if (x >= sp.clip[0] && x < sp.clip[1]) return [x, y]; }
  return open ? SAY_BEHIND : null;
}
let SAY_BOX = null;   // the line's box: it stays put while she moves or changes pose, only the tail follows her head (unless it would cover her face)
function sayBubble(str, open = false, typed = str.length, sp = null) {   // typed: how many letters are in so far (0.264.0: her bubble types in; its size is the whole line's, so it never resizes)
  const head = herHeadAt(sp, open), at = head ?? SAY_BEHIND;
  const cut = [90, 106, 118].map((m) => wrap9(str, m)), lines = (cut.find((l) => l.length <= 2) ?? cut[2]).slice(0, 4);   // two rows if they fit the panel: a tall bubble would sit on her head
  const tw = Math.max(...lines.map((l) => measure(l, 'tiny'))), shout = /!/.test(str);
  const w = Math.min(HP_W - 6, tw + (shout ? 38 : 18)), h = lines.length * 8 + (shout ? 22 : 12) + (lines.length > 2 ? 5 : 0);   // three rows: room for the first one's corners
  // above her head; through the crack, under the red bar, or left of her when there is no room above; the door shut: over its upper half
  const lift = head && open && Math.abs(at[1] - SAY_BEHIND[1]) <= 10 ? Math.min(at[1], SAY_BEHIND[1]) : at[1], room = lift - 3 - SAY_TAIL - h, min = open ? 1 : 14;
  let x = Math.round(Math.max(3, Math.min(HP_W - 3 - w, at[0] - w / 2))), y = head ? Math.max(min, room) : 18;
  if (head && !open && y + h > at[1] - 3) { x = Math.round(Math.max(3, at[0] - 14 - w)); y = 18; }
  const covers = (B) => head && B.x < at[0] + 12 && B.x + w > at[0] - 12 && B.y + h > at[1] + 2 && B.y < at[1] + 24;
  if (SAY_BOX && SAY_BOX.str === str && (y + h > at[1] + 2 ? SAY_BOX.y <= y : !covers(SAY_BOX))) ({ x, y } = SAY_BOX); else SAY_BOX = { str, x, y };
  const cx = x + w / 2, cy = y + h / 2, a = w / 2, b = h / 2, amp = shout ? 0.3 : 0.05, freq = shout ? 9 : 13;
  const inB = (px, py) => {
    const u = (px + 0.5 - cx) / a, v = (py + 0.5 - cy) / b, r = Math.pow(Math.abs(u) ** 3 + Math.abs(v) ** 3, 1 / 3);
    const th = Math.atan2(v * b, u * a), wv = shout ? Math.abs(((th * freq / Math.PI) % 2 + 2) % 2 - 1) : 0.5 + 0.5 * Math.cos(th * freq);
    return r <= 1 - amp * wv;
  };
  const tri = (p, q, r) => {
    const sd = (m, n, o) => (n[0] - m[0]) * (o[1] - m[1]) - (n[1] - m[1]) * (o[0] - m[0]);
    return (px, py) => { const P = [px + 0.5, py + 0.5], d1 = sd(p, q, P), d2 = sd(q, r, P), d3 = sd(r, p, P); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  };
  const m = Math.min(14, w / 3), bx = Math.max(x + m, Math.min(x + w - m, at[0]));   // where the tail leaves the bubble: over her head if it can
  let tail, T = [bx, y + h];
  if (!head) {   // out of sight: straight down, to where she stands behind the door
    T = [bx - 3, y + h + SAY_FADE]; tail = tri([bx - 9, y + h * 0.7], [bx + 7, y + h * 0.7], T);
  } else {
    const below = at[1] >= y + h - 6, B0 = below ? [bx, y + h * 0.7] : [x + w * 0.8, cy + 1], rim = below ? h * 0.3 : w * 0.2;
    const aim = below ? [at[0], Math.max(at[1] - 2, Math.min(at[1] + 9, y + h + 4))] : [at[0] - 12, at[1] + 10];   // just over her hair, or her face's side; under a tall bubble on into her fringe, never to her eyes
    const dx = aim[0] - B0[0], dy = aim[1] - B0[1], d = Math.hypot(dx, dy) || 1, L = Math.min(d, rim + SAY_TAIL * 2), ux = dx / d, uy = dy / d;
    T = [B0[0] + ux * L, B0[1] + uy * L]; tail = tri([B0[0] - uy * 5, B0[1] + ux * 5], [B0[0] + uy * 5, B0[1] - ux * 5], T);
  }
  const x0 = Math.floor(Math.min(x, T[0])) - 2, x1 = Math.ceil(Math.max(x + w, T[0])) + 2, y0 = Math.floor(y) - 2, y1 = Math.ceil(Math.max(y + h, T[1])) + 2, M = new Map();
  const inside = (px, py) => { const k = px + ',' + py; if (!M.has(k)) M.set(k, inB(px, py) || tail(px, py)); return M.get(k); };
  for (let py = y0; py <= y1; py++) for (let px = x0; px < x1; px++) {
    if (!inside(px, py)) continue;
    if (!head && py > y + h && (py - y - h) / SAY_FADE > 0.12 + 0.8 * SAY_BAYER[py & 3][px & 3]) continue;   // into the wood
    putI(px, py, !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1) ? C9.void : C9.moon);
  }
  let used = 0;
  lines.forEach((l, k) => {
    const take = Math.max(0, Math.min(l.length, typed - used)); used += l.length + 1;
    if (take > 0) text(l.slice(0, take), Math.round(Math.round(cx) - measure(l, 'tiny') / 2), Math.round(cy - lines.length * 4) + 1 + k * 8, 'tiny', C9.plum);
  });
  SAY_LAST = { x, y, w, h, lines: lines.length, head, tip: T.map(Math.round) };
}
let SAY_LAST = null;   // the last bubble drawn, for test/saybubble.py
function herUILive(st, t) {
  // P4 (#283): the whole band is drawn from the first frame, the first Monday's allowance and turn included (the old
  // `bare` panel skipped it, and the reused ImageData kept the last window's pixels there: a frozen question)
  {   // header over the dark wall: a rose heart and her name; her mood in a pill
    heart9(4, 4, true);
    text('Jessie', 14, 2, 'head', C9.pink, { shadow: C9.void });
    const [mc, mw] = MOOD9[st.mood] || MOOD9.happy, pw = measure(mw, 'tiny') + 8;
    win9(HP_W - 4 - pw, 3, pw, 10, { fill: C9.plum, hi: C9.purple, lo: C9.plum, edge: C9.purple });
    text(mw, HP_W - 4 - pw + 4, 5, 'tiny', mc);
    hhit(HP_W - 4 - pw, 3, pw, 10, '', '', 'mood');
  }
  // the UI band
  {
    rectI(0, 266, HP_W, HP_H - 266, C9.plum);
    for (let x = 0; x < HP_W; x++) { putI(x, 266, C9.purple); putI(x, 267, chk(x, 267) ? C9.purple : C9.plum); }
  }
  const hk = st.hover || '', cardTop = st.stats.cardTop;   // her stats card's top tonight (herView's herCardTop)
  if (st.heard && !st.chat) {   // ♫ KETTLE · kitchen · now; ? Nothing yet. Listen.; the headset: you hear nothing
    const H0 = st.heard;
    if (H0.glyph === '?') text('?', 5, 270, 'tiny', C9.lilac); else g9(H0.glyph === 'hs' ? 'hs' : 'note', 4, 270, C9N(H0.glyphCol, C9.lilac));
    runs9(H0.parts.map(([s, c]) => [s, C9N(c, C9.lilac)]), 13, 270);
    hhit(0, 268, HP_W, 10, '', '', 'heard');
  }
  if (st.chat) {   // her question: the window grows from 270; her answers as pills
    const c = st.chat, y = 270, lines = wrap9(c.q, 128).slice(0, 2);
    let ax = 7, ay = y + 14 + lines.length * 8, rows = 1;
    c.a.forEach((a) => { const w = measure(a.text, 'tiny') + 9; if (ax + w > 140) { ax = 7; rows++; } ax += w + 3; });
    const h = 13 + lines.length * 8 + rows * 13 + 2;
    win9(3, y, 141, h);
    text(c.label, 8, y + 4, 'tiny', C9.rose); if (c.right) text(c.right, 137, y + 4, 'tiny', C9.purple, { align: 'r' });
    lines.forEach((l, k) => text(l, 8, y + 13 + k * 8, 'tiny', C9.plum));
    ax = 7;
    c.a.forEach((a) => {
      const w = measure(a.text, 'tiny') + 9; if (ax + w > 140) { ax = 7; ay += 13; }
      const hov = hk === a.act + ':' + a.arg;
      win9(ax, ay, w, 11, { fill: hov ? C9.pink : C9.moon, hi: hov ? C9.skin : C9.moon, lo: hov ? C9.rose : C9.beige, edge: hov ? C9.plum : C9.purple, shadow: hov });
      text(a.text, ax + 4, ay + 3, 'tiny', C9.plum);
      hhit(ax, ay, w, 11, a.act, a.arg, a.tip || ''); ax += w + 3;
    });
  } else if (st.win) {   // a window of hers: a label, the seconds at the right, her line, a bar, her answers as pills
    const A = st.win, lines = A.line ? wrap9(A.line, 128).slice(0, 2) : [], bh = A.bar != null ? 9 + (A.barLabels ? 7 : 0) : 0;
    const pw = (A.pills || []).map((q) => A.stack ? 133 : Math.max(measure(q.name, 'tiny'), measure(q.cost || '', 'tiny')) + 9), stack = A.stack || pw.reduce((a, b) => a + b + 4, 3) > 141;   // two pills that don't fit side by side stack (#272); her answers always stack, full width (0.228.0)
    const pitch = A.slim ? 13 : 19, ph = A.pills && A.pills.length ? (stack ? A.pills.length * pitch + 2 : A.slim ? 14 : 21) : 0;   // slim (P4, #283): the turn's question, name-only pills, so the window ends above the stats
    const hh = A.hint ? 8 : 0, h = 13 + lines.length * 8 + bh + hh + ph + 2, y = A.top ?? (A.bottom != null ? A.bottom - h : 279);   // bottom (0.228.0): her answers' window grows up from above the stats
    win9(3, y, 141, h, { ...(A.warm ? { fill: C9.beige, edge: C9.brown } : {}), ...(A.blink ? { edge: C9.gold } : {}) });   // A2 (0.248.0): a window that waits on you blinks its frame gold twice; the pills keep their pink
    if (A.line2 === 'alarm') { const on = Math.floor(t * 4) & 1; for (let i = 5; i < 142; i++) putI(i, y + 2, (chk(i, 0) ^ on) ? C9.crimson : C9.moon); }
    else if (A.pink) { const on = Math.floor(t * (A.fast ? 8 : 3)) & 1; for (let i = 5; i < 142; i++) putI(i, y + 2, (chk(i, 0) ^ on) ? C9.rose : C9.moon); }   // her tease (#85): pink where footsteps have amber
    else if (A.warm) for (let i = 5; i < 142; i++) putI(i, y + 2, chk(i, 0) ? C9.gold : C9.moon);
    text(A.label, 8, y + 5, 'tiny', C9N(A.labelCol, C9.rose));
    if (A.look != null) { for (let k = 0; k < 3; k++) heart9(118 + k * 8, y + 4, k < A.look); }   // the 3 s of looking she wants
    else if (A.right) text(A.right, 137, y + 5, 'tiny', C9.purple, { align: 'r' });
    lines.forEach((l, k) => text(l, 8, y + 13 + k * 8, 'tiny', C9.plum));
    let yy = y + 14 + lines.length * 8;
    if (A.bar != null) {
      bar9(8, yy, 130, A.bar, C9N(A.barCol, C9.rose), A.marks || []);
      if (A.barLabels) A.barLabels.forEach(([m, s]) => text(s, 9 + Math.round(128 * m), yy + 6, 'tiny', C9.brown, { align: m >= 1 ? 'r' : 'c' }));
      if (A.barTip) hhit(8, yy - 1, 130, A.barLabels ? 14 : 7, '', '', A.barTip);
      yy += bh;
    }
    if (A.hint) { text(A.hint, 8, yy, 'tiny', C9.lilac); yy += hh; }   // "Headset on. (H)" (0.228.0)
    if (A.pills) {
      let px = 7;
      A.pills.forEach((q, k) => {
        const w = pw[k];
        const ph1 = A.slim ? 12 : 18;
        pill9(px, yy, w, ph1, q.name, q.cost, { hover: hk === q.act + ':' + q.arg });
        hhit(px, yy, w, ph1, q.act, q.arg, q.tip || ''); if (stack) yy += pitch; else px += w + 4;
      });
    }
  } else if (st.note) {   // her note: what she is up to as far as you can tell; lined paper down to her stats card (stage layouts §3)
    const N0 = st.note, y = 279, h = Math.max(29, cardTop - 3 - y), warn = N0.tone === 'warn', alarm = N0.tone === 'alarm';
    win9(3, y, 141, h, warn || alarm ? { fill: C9.beige, edge: C9.brown } : {});
    if (warn) for (let i = 5; i < 142; i++) putI(i, y + 2, chk(i, 0) ? C9.gold : C9.moon);
    if (alarm) { const on = Math.floor(t * 4) & 1; for (let i = 5; i < 142; i++) putI(i, y + 2, (chk(i, 0) ^ on) ? C9.crimson : C9.moon); }
    for (let ry = y + 20; ry <= y + h - 4; ry += 8) for (let i = 6; i < 141; i += 2) putI(i, ry, C9.tan);   // the rules: dotted tan every 8 px, under her lines and on down
    text(N0.label, 8, y + 5, 'tiny', alarm ? C9.crimson : warn ? C9.brown : C9.rose);
    wrap9(N0.body, 128).slice(0, Math.max(2, Math.floor((h - 15) / 8))).forEach((l, k) => text(l, 8, y + 13 + k * 8, 'tiny', C9.plum));
  }
  if (st.say) sayBubble(st.say.text, st.say.open, st.say.typed, st.sprite);   // what she says, from behind the door (#139)
  // her stats (stage layouts §3): a sunken card anchored 3 px above the panel's bottom, one row per meter that is on tonight, 10 px apart.
  // A row that goes within a night is replaced in its place (asleep, the Noise row becomes Waking): nothing moves within a night.
  const HS = st.stats;
  card9(3, cardTop, 141, HP_H - 3 - cardTop);
  HS.rows.forEach((row, i) => {
    const y = cardTop + 4 + i * 10;
    if (row === 'mood') {   // her Mood as hearts: they drain as she gets upset (#223; was Patience)
      text('Mood', 8, y, 'tiny', C9.beige); for (let k = 0; k < 5; k++) heart9(48 + k * 8, y - 1, k < HS.patience);
      hhit(3, y - 2, 141, 10, '', '', 'patience');
    } else if (row === 'caught') {
      text('Caught', 8, y, 'tiny', C9.beige); for (let k = 0; k < 3; k++) eye9(48 + k * 8, y, k < HS.caught);
      hhit(3, y - 2, 141, 10, '', '', 'caught');
    } else if (row === 'goodwill') {
      text('Goodwill', 8, y, 'tiny', C9.beige); bar9(48, y, 76, HS.goodwill / 100, C9.rose, HS.gwMarks || []); text(String(HS.goodwill), 139, y, 'tiny', C9.beige, { align: 'r' });
      if (st.gwTag) { const w = measure(st.gwTag, 'tiny') + 4, x = Math.min(124 - w, 48 + Math.round(76 * HS.goodwill / 100) + 2); rectI(x, y - 1, w, 7, C9.plum); text(st.gwTag, x + 2, y, 'tiny', C9.pink); }
      hhit(3, y - 2, 141, 10, '', '', 'goodwill');
    } else if (row === 'noise') {   // N2 (#446): gold under the mark, crimson past it; the ear (#452) its own tooltip (the last hit wins)
      text('Noise', 8, y, 'tiny', C9.beige); bar9(48, y, 76, HS.noise / 100, C9[HS.noiseCol || 'gold'], HS.noiseMarks || []); text(String(HS.noise), 139, y, 'tiny', C9.beige, { align: 'r' });
      hhit(3, y - 2, 141, 10, '', '', 'noise');
      if (HS.ear >= 0) { ear9(30, y - 1, HS.ear, HS.earCol); hhit(29, y - 2, 15, 10, '', '', 'ear'); }
    } else if (row === 'wake') {    // asleep: the Noise row's place, her waking bar ("texts you" at the mark)
      text('Waking', 8, y, 'tiny', C9.beige); bar9(48, y, 76, Math.min(1, HS.wake / 100), C9.lilac, HS.wakeMarks || []); text(String(HS.wake), 139, y, 'tiny', C9.beige, { align: 'r' });
      hhit(3, y - 2, 141, 10, '', '', 'wake');
    }
  });
}
// her stats card: a sunken window in her 16 (plum inside, a purple edge, void along its top and left, purple along its bottom and right)
function card9(x, y, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
    const edge = i === 0 || j === 0 || i === w - 1 || j === h - 1;
    putI(x + i, y + j, edge ? C9.purple : (i === 1 || j === 1) ? C9.void : (i === w - 2 || j === h - 2) ? C9.purple : C9.plum);
  }
}
// Her sprite in the doorway (0.238.0, #338): drawn RAW in its own 24 colours (docs/design/her-sprites.md), after the webcam's dither and
// under the UI, the way the scene frame draws its pictures; clipped to the doorway.
const HER_SPRITE_PIX = new Map();   // img -> its RGBA, decoded once
function herSpritePix(img) {
  let d = HER_SPRITE_PIX.get(img);
  if (!d) { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.drawImage(img, 0, 0); d = { w: c.width, h: c.height, px: g.getImageData(0, 0, c.width, c.height).data }; HER_SPRITE_PIX.set(img, d); }
  return d;
}
function herSprite(D, sp) {
  const { w, h, px } = herSpritePix(sp.img), [cx0, cx1, cy0, cy1] = sp.clip;
  for (let j = 0; j < h; j++) {
    const y = sp.y + j; if (y < cy0 || y >= cy1 || y >= VIEW_H) continue;
    for (let i = 0; i < w; i++) {
      const x = sp.x + i, p = (j * w + i) * 4; if (x < cx0 || x >= cx1 || px[p + 3] < 128) continue;
      const q = (y * HP_W + x) * 4; D[q] = px[p]; D[q + 1] = px[p + 1]; D[q + 2] = px[p + 2];
    }
  }
}
// The shower daydream (0.243.0, #344): its picture in its own 24 colours inside the bubble's circle, raw, then the cabin's fog over it
// with the renderer's 8 x 8 Bayer in the picture's own lightest colour (so nothing leaves its 24)
function herDaydream(D, dd) {
  const { w, h, px } = herSpritePix(dd.img), x0 = dd.cx - (w >> 1), y0 = dd.cy - (h >> 1), r2 = dd.r * dd.r;
  if (!dd.img._fog) { let best = -1, bi = 0; for (let p = 0; p < px.length; p += 4) { const l = px[p] + px[p + 1] + px[p + 2]; if (l > best) { best = l; bi = p; } } dd.img._fog = [px[bi], px[bi + 1], px[bi + 2]]; }
  const fg = dd.img._fog;
  for (let j = 0; j < h; j++) { const y = y0 + j; if (y < 0 || y >= VIEW_H) continue;
    for (let i = 0; i < w; i++) { const x = x0 + i; if (x < 0 || x >= HP_W) continue;
      const dx = x + 0.5 - dd.cx, dy = y + 0.5 - dd.cy; if (dx * dx + dy * dy > r2) continue;
      const p = (j * w + i) * 4, q = (y * HP_W + x) * 4, fogged = BAYER8[(y & 7) * 8 + (x & 7)] < dd.fog;
      D[q] = fogged ? fg[0] : px[p]; D[q + 1] = fogged ? fg[1] : px[p + 1]; D[q + 2] = fogged ? fg[2] : px[p + 2];
    } }
}
let HER_IMG = null, HER_UI = null;   // HER_UI: the last UI layer (palette indexes, -1 clear), its hits and its key
function drawHerLive(src, st, t) {
  if (!HER_CANVAS) { HER_CANVAS = document.createElement('canvas'); HER_CANVAS.width = HP_W; HER_CANVAS.height = HP_H; }
  // the UI is drawn again only when what it shows changes (its blinking lines tick at 4 Hz)
  const blink = st.note?.tone === 'alarm' || st.win?.line2 === 'alarm' ? Math.floor(t * 4) & 1 : 0;
  const key = JSON.stringify([st.mood, st.heard, st.note, st.win, st.chat, st.stats, st.hover, st.gwTag, st.say, st.say && herHeadAt(st.sprite, st.say.open), blink, st.win && (st.win.pink || st.win.line2) ? Math.floor(t * 8) : 0]);   // a blinking top line redraws
  if (!HER_UI || HER_UI.key !== key) {
    setRes(HP_W, HP_H); CLIP = null;
    const G = buf('herPC', HP_W, HP_H); G.I.fill(-1); bind(G);
    HER_HITS = []; herUILive(st, t);
    HER_UI = { key, I: Int8Array.from(G.I), hits: HER_HITS }; HER_HITS = null;
  }
  const ctx = HER_CANVAS.getContext('2d'), img = HER_IMG || (HER_IMG = ctx.createImageData(HP_W, HP_H)), D = img.data, UI = HER_UI.I;
  herWebcam(D, src, st.side || {});
  if (st.sprite) herSprite(D, st.sprite);
  if (st.daydream) herDaydream(D, st.daydream);
  for (let i = 0, p = 0; i < HP_W * HP_H; i++, p += 4) { D[p + 3] = 255; const c = UI[i]; if (c < 0) continue; const q = PC98_RGB[c]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; }
  ctx.putImageData(img, 0, 0);
  return { canvas: HER_CANVAS, hits: HER_UI.hits };
}
