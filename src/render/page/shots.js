// ===========================================================================
// THE BOYS' SCREENSHOTS (E6, #547; docs/design/eclipse.md): what they send of Sunday's update, 312 x 186, each drawn once from the game's own
// pieces (the cells, the tooltips, the town, the Reliquary's window), so a redraw of those redraws these. Drawn before the phone, never
// inside its frame (they change the renderer's size and buffer).
// ===========================================================================
let SHOT_DATA = null, SHOT_LIST = {};
const SHOT = {}, SHOT_W = 312, SHOT_H = 186;
const boysShot = (key) => SHOT[key] || null;
function shotWarm(key) {
  if (SHOT[key] || !SHOT_LIST[key] || !SHOT_DATA) return SHOT[key] || null;
  const c = document.createElement('canvas'); c.width = SHOT_W; c.height = SHOT_H;
  const g = c.getContext('2d', { willReadFrequently: true });
  SHOT_DRAW[key](g, SHOT_DATA());
  OX = 0; OY = 0; CLIP = null; setRes(BA_W, GS_H);
  return (SHOT[key] = { canvas: c, img: g.getImageData(0, 0, SHOT_W, SHOT_H), w: SHOT_W, h: SHOT_H, crop: SHOT_LIST[key].crop });
}
function shotFrame() { setRes(SHOT_W, SHOT_H); CELL_T = 1.2; const F = buf('shot', SHOT_W, SHOT_H); clearFrame(F); bind(F); CLIP = null; OX = 0; OY = 0; MAT = M_STONE; EMI = 0; TAG = 0; return F; }
const shotOut = (g, F) => composeInto(g, F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
const SHOT_BAG = { 0: ['sword', 'rare', 64], 1: ['helm', 'uncommon', 41], 2: ['armor', 'rare', 58], 6: ['helm', 'epic', 77] };   // what else lies in the bag
function shotBag(x, y, cols, rows, at, pow) {
  leatherU(0, 0, SHOT_W, SHOT_H, { v: 0.13, vig: 0.35 }); headerBar(x, y, cols * 22 - 1, 'BAG', '');
  for (let k = 0; k < cols * rows; k++) { const q = SHOT_BAG[k]; if (k !== at) itemCell(x + (k % cols) * 22, y + 13 + Math.floor(k / cols) * 22, q && { icon: q[0], r: q[1], pow: q[2] }, {}); }
  const cx = x + (at % cols) * 22, cy = y + 13 + Math.floor(at / cols) * 22; itemCell(cx, cy, { icon: 'asc_sword', r: 'ascendant', pow }, {});
  return [cx, cy];
}
const SHOT_DRAW = {
  // Tuesday, the leak: a bag with one cell burning white, nothing on it but ???, the test server's name across the picture
  shot_leak(g) {
    const F = shotFrame(), [cx, cy] = shotBag(35, 20, 11, 6, 27, null), mx = cx + 10.5, my = cy + 10.5;
    for (let y = -48; y <= 48; y++) for (let x = -70; x <= 70; x++) {   // the light off it, through the ordered dither
      const X = Math.round(mx + x), Y = Math.round(my + y), d = Math.hypot(x, y), a = Math.atan2(y, x); if (X < 0 || Y < 0 || X >= W || Y >= H || (Math.abs(x) < 11 && Math.abs(y) < 11)) continue;
      const v = (1 - d / (48 + 7 * Math.sin(a * 8 + 0.4))) * 0.95; if (v > BAYER8[((Y & 7) << 3) | (X & 7)]) putI(X, Y, v > 0.6 ? P.ascW : P.ascI);
    }
    for (const [x0, y0] of [[14, 40], [-120, 84], [96, 128], [150, -14]]) {   // stepped down the picture, half its pixels: what is under it still reads
      let x = x0; [...'TEST SERVER'].forEach((ch, k) => { const Q = glyphs(ch, 'headL', 0), y = y0 + k * 4; for (let q = 0; q < Q.pts.length; q += 2) { const X = x + Q.pts[q], Y = y + Q.pts[q + 1]; if (X >= 0 && Y >= 0 && X < W && Y < H) putI(X, Y, ((X + Y) & 1) ? P.s5 : P.s2); } x += Q.w + 4; });
    }
    rectI(cx - 1, cy - 1, 23, 23, P.s1); rectI(cx, cy, 21, 21, P.ascW); frameI(cx, cy, 21, 21, P.ascI);   // over the watermark: the cell's outline of a blade, no more than that
    ITEM.asc_sword.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') putI(cx + 5 + i, cy + 5 + j, P.s2); }));
    const w = measure('???', 'headL') + 20, px = Math.round(mx - w / 2), py = cy + 27; ascPlate(px, py, w, 25); text('???', px + 10, py + 5, 'headL', P.ascW);
    shotOut(g, F);
  },
  // Wednesday, the teaser: Sunday's loading art, its name and its day
  shot_teaser(g) {
    const c = screenBoot(33, { vis: 0.42, plaque: false, bar: false, halo: false, ui: (F, t) => {
      const cx = Math.round(W / 2); eclDisc(cx, 64, 32, 1, { cor: 52, k: 1.15, bead: -0.8, prom: true, t }); smokeU(cx, 146, 150, 24, 0.7);
      text('THE ECLIPSE · SUNDAY', cx, 138, 'headL', P.ascW, { align: 'c', outline: P.void });
    } });
    g.drawImage(c, -Math.round((c.width - SHOT_W) / 2), 0);
  },
  // Thursday: Halo-Breaker's own tooltip beside its cell
  shot_sword(g, d) {
    const F = shotFrame(), [cx, cy] = shotBag(8, 14, 5, 6, 9, d.pow), w = 172;
    let h = 8; for (const [k, s] of d.sword) h += tipLineH(k, s, w);
    tipCard(SHOT_W - w - 10, Math.max(4, Math.round((SHOT_H - h) / 2)), w, d.sword.map(([k, s]) => [k, s, null]), {});
    frameI(cx - 1, cy - 1, 23, 23, P.gold);
    shotOut(g, F);
  },
  // Friday: the square half dressed. The town's own build with half of Sunday's layer; the live town's layer is put back after it
  shot_town(g, d) {
    const keep = [ISO_LAYER, ISO_KEY, ISO_ECL, ISO_MOON, TLIGHTS.slice(), CHIMS.slice(), C_SPARK.slice(), ECL_LAMPS.slice(), C_SPOTS.map((s) => [s.lv, s.top])], signs = ISO_SIGNS.slice();
    const c = document.createElement('canvas'); c.width = BA_W; c.height = GS_H;
    screenTown(c.getContext('2d'), 2, { half: true, noLife: true, noUI: true, live: { moon: d.moon, levels: { training: 1, inn: 1, library: 1, treasury: 0 } } });
    g.drawImage(c, -11, -14);
    [ISO_LAYER, ISO_KEY, ISO_ECL, ISO_MOON] = keep; [[TLIGHTS, 4], [CHIMS, 5], [C_SPARK, 6], [ECL_LAMPS, 7]].forEach(([a, k]) => { a.length = 0; a.push(...keep[k]); });
    C_SPOTS.forEach((s, k) => { [s.lv, s.top] = keep[8][k]; }); ISO_SIGNS.length = 0; ISO_SIGNS.push(...signs);
  },
  // Saturday: the Reliquary's four, nothing pointed at
  shot_four(g, d) {
    const F = shotFrame(), hits = RELIC_HITS; reliquaryWindow(0, 0, d.four, 1.2); RELIC_HITS = hits; shotOut(g, F);
  },
};
