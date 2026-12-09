// ---- the week-one cliffhanger (#312; claude/loot-night-biomes.md 1; systems/cliff.ts): on the morning's full frame, three
// stages. map: the realm's map as a still (stills.js stillPlay: the dither, the picture, its one-line card waiting for a click)
// in a frame, over the results' night sky. chat: the phone in your hand, The Boys' chat, bubbles after their typing dots (the
// phone's own intro screen, no button). end: "End of week one." in the results' plum window and Continue.
// View (render/cliffView.ts): { stage, t, skip, card, img, chat: { shown, typing }, lines: [[who, text]], rd, B (T.STILL), time, date }.
let CLIFF_CANVAS = null, CLIFF_STILL = null;
function drawCliff(v, hover) {
  if (!CLIFF_CANVAS) { CLIFF_CANVAS = document.createElement('canvas'); CLIFF_CANVAS.width = 640; CLIFF_CANVAS.height = 360; }
  let hits = [], over = null, ox = 0, oy = 0;
  // the stage's own picture first (the still and the phone compose into their own canvases, which move the shared buffers)
  const SX = 153, SY = 64;   // the still at 1:1, centred
  if (v.stage === 'map') {
    if (!CLIFF_STILL) { CLIFF_STILL = document.createElement('canvas'); CLIFF_STILL.width = BA_W; CLIFF_STILL.height = GS_H; }
    if (v.cardH) STILL_CARD_H_PAGE = v.cardH;
    const B0 = { ...v.B, out: v.skip == null ? 1e9 : v.skip };
    stillPlay(CLIFF_STILL.getContext('2d'), { id: 'week_one_map', t: v.t, B: B0, img: v.img, card: v.card, canSkip: false, rd: v.rd });
    over = CLIFF_STILL; ox = SX; oy = SY;
    if (v.t >= v.B.skipAt && v.skip == null) hits = [{ x: 0, y: 0, w: 640, h: 360, act: 'cliffPress', arg: '', tip: '' }];
  } else if (v.stage === 'chat') {
    const items = v.lines.slice(0, v.chat.shown).map(([w, s]) => ['l', `${w}: ${s}`]);
    over = PHONEOS.livePhone({ screen: 'intro', time: v.time, date: v.date, items, typing: v.chat.typing, bare: true, loading: null, hint: 0 }, v.t).canvas;
    ox = Math.round((640 - over.width) / 2); oy = 54 + Math.round((1 - clamp(v.t / 0.5)) ** 3 * 320);   // it rises into your hand
    if (v.chat.shown >= v.lines.length) hits = [{ x: 0, y: 0, w: 640, h: 360, act: 'cliffPress', arg: '', tip: '' }];
  }
  setRes(640, 360); CLIP = null;
  const F = buf('cliff', 640, 360); F.I.fill(-1); bind(F);
  nightSky9(F, v.t);
  if (v.stage === 'map') win9(SX - 5, SY - 5, 334 + 10, 232 + 10, { fill: C9.void, hi: C9.purple, lo: C9.void, edge: C9.lilac });   // the monitor's frame
  if (v.stage === 'end') {   // the results' look: her plum window, the tab, the head line, her pink button
    const ww = 224, wh = 92, wx = Math.round((640 - ww) / 2), wy = Math.round((360 - wh) / 2) + 6, pad = 14;
    win9(wx, wy, ww, wh, { fill: C9.plum, hi: C9.purple, lo: C9.void, edge: C9.lilac });
    tab9(wx + 10, wy - 9, 'Sunday');
    text('End of week one.', wx + ww / 2, wy + 22, 'head', C9.beige, { align: 'c', shadow: C9.void });
    rule9(wx + 6, wy + 44, ww - 12, C9.purple, C9.plum);
    const b = btn9(wx + ww - pad - 96, wy + wh - 30, 96, 'Continue', !!hover);
    text('Enter', wx + pad, wy + wh - 24, 'tiny', C9.purple);
    hits = [{ x: b[0], y: b[1], w: b[2], h: b[3], act: 'cliffEnd', arg: '', tip: '' }];
    const k = clamp(v.t / 0.5);   // it dithers in from the void
    if (k < 1) for (let i = 0; i < 640 * 360; i++) if ((1 - k) * 1.02 > BAYER8[(((i / 640 | 0) & 7) << 3) | ((i % 640) & 7)]) F.I[i] = C9.void;
  }
  const ctx = CLIFF_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data;
  for (let i = 0; i < 640 * 360; i++) { const q = PC98_RGB[F.I[i] < 0 ? 0 : F.I[i]], p = i * 4; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  if (over) { ctx.imageSmoothingEnabled = false; ctx.drawImage(over, ox, oy); }
  return { canvas: CLIFF_CANVAS, hits };
}
