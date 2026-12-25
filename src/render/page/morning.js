// ===========================================================================
// The morning (redesign of the build's morning screen, src/ui/panels.ts and docs/design/night.md, plus the handoff's
// step 3: one reward per star, and "Q4" on the morning). The night's end as a PC-98 dating-sim CG of her asleep, by how
// the night ended (green: asleep in your shirt hugging your pillow; yellow: fell asleep waiting, her phone lit; red: asleep on the
// couch, the TV on; unplugged: an empty bed and a note), in her 16 colours; the summary in her panel's beige paper
// window on the right, the caption in the caught window's night plum at the bottom. Drawn flat in 2D with her likeness
// (#208): tools/morning2d/scenes.py --bake -> morning_img.js.
// ===========================================================================
const MORNING_IDX = {};
const MORNING_READY = typeof MORNING_SRC === 'undefined' ? Promise.resolve() : Promise.all(Object.entries(MORNING_SRC).map(([k, src]) => new Promise((res) => {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 640, 360).data, a = new Uint8Array(640 * 360), key = new Map(PC98_BAKED_RGB.map((q, i) => [(q[0] << 16) | (q[1] << 8) | q[2], i]));
    for (let i = 0; i < a.length; i++) a[i] = key.get((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) ?? 0;
    MORNING_IDX[k] = a; res();
  };
  im.onerror = () => res(); im.src = src;
})));
const MORNING_CAPTION = {
  green: 'She fell asleep in your shirt again, hugging your pillow.',
  yellow: 'She fell asleep waiting. Her phone is still lit.',
  red: 'She fell asleep on the couch. The TV is still on.',
  unplugged: 'An empty bed. A note on your pillow: "Hope the loot was worth it."',
};
// a sample morning for the page; the game fills these from the night's results
const MORNING_DEMO = {
  sold: 0, paid: 0, cash: 80, gold: 100, debt: 0, best: 2, q4: 35, night: 'Monday',
  stars: [{ name: 'Deep', got: true, reward: 'a chest: 1 item, floor 4' }, { name: 'Unseen', got: false, reward: 'Trust: Goodwill +20' }, { name: 'Sweet', got: true, reward: 'Breakfast: sleep debt -1' }],
  polas: [{ star: 'sweet', l: 'Breakfast', r: 'Sleep debt -1' }],
};
function zl9(str, x, y, font, col, o = {}) {   // text with every "N zl" written as dollars, "+$N" (#105; it drew zł)
  return text(str.replace(/([+~-]?)(\d[\d.,]*) ?zl\b/g, '$1$$$2'), x, y, font, col, o);
}
// Breakfast: her at the stove in your shirt, from behind, the morning light through the window; a code stand-in in her
// sixteen colours until Paweł draws it (the art list's Breakfast still). Framed as a photo, "Breakfast" under it.
function breakfast9(F, x, y, l, r) {   // the code-drawn Breakfast photo, the Sweet star's stand-in when its picture is missing
  const W = 100, H = 66, C = C9;
  const bg = (i, j) => {
    if (j < 40 && i > 62 && i < 96 && j > 4) return i === 63 || i === 95 || j === 5 || j === 39 || i === 79 ? C.tan : (i + j) % 7 === 0 ? C.beige : C.moon;   // the window, the light
    if (j >= 44) return j === 44 ? C.beige : j < 50 ? C.tan : (i % 24 === 0 || j === 58) ? C.brown : C.tan;   // the counter, the cupboards
    return (i + j) % 2 && i > 58 ? C.moon : C.beige;   // the wall, the light on it
  };
  const skin = { fill: C.skin, shade: C.beige, line: C.brown, cut: 0.35 }, hair = { fill: C.plum, shade: C.void, hi: C.purple, hiCut: -0.55, line: C.void };
  const shirt = { fill: C.denim, shade: C.purple, hi: C.lilac, hiCut: -0.8, line: C.plum };
  const I = PHONEOS.vPaint(W, H, bg, [
    { ell: [74, 43, 13, 3.5], fill: C.void, shade: C.plum, line: C.void },                 // the pan
    { cap: [87, 43, 97, 41, 1.2, 1], fill: C.void, line: C.void },                            // its handle
    { ell: [70, 42, 4, 1.6], fill: C.moon, line: C.tan }, { ell: [78, 42.5, 4, 1.6], fill: C.moon, line: C.tan },   // two eggs
    // an adult woman's proportions (#208): her head about a fifth of her height to mid-thigh, shoulders wider than it,
    // a waist under the loose shirt, long legs
    { cap: [37.5, 50, 37, 66, 3, 2.6], ...skin }, { cap: [45, 50, 45.5, 66, 3, 2.6], ...skin },  // her legs, bare
    { poly: [[30, 16], [52, 16], [53, 26], [51, 34], [54, 52], [28, 52], [31, 34], [29, 26]], ...shirt },   // your shirt, to mid-thigh
    { cap: [58, 28, 66, 37.5, 2.2, 1.8], ...skin }, { ell: [67, 39, 2.2, 1.8], ...skin },      // her forearm and hand to the pan
    { cap: [50, 19, 58, 28, 3.4, 3], ...shirt },                                               // its sleeve
    { poly: [[33, 5], [49, 5], [51, 13], [50, 33], [41, 36], [32, 33], [31, 13]], ...hair },   // her hair down her back
    { ell: [41, 8.5, 6.5, 7], ...hair },                                                       // the back of her head
  ]);
  for (const [a, b] of [[0, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]]) I[(6 + b) * W + 46 + a] = C.pink;   // the pink clip
  I[6 * W + 46] = C.gold;
  for (let k = 0; k < 7; k++) { const sx2 = 70 + Math.round(Math.sin(k * 1.7) * 3), sy2 = 36 - k * 4; if (sy2 > 0) I[sy2 * W + sx2] = C.moon; }   // steam
  polaroidFrame9(F, x, y, l, r, (i, j) => I[j * W + i]);
}
// The photo: a moon border, a shadow, the picture, a caption strip (left: what, right: what it did). `px(i, j)` is the picture's
// palette index; a null picture is drawn by the compose (MORNING_OV) in its own colours, 1:1.
function polaroidFrame9(F, x, y, l, r, px, pic) {
  const W = 100, H = 66, C = C9;
  for (let j = 0; j < H + 18; j++) for (let i = 0; i < W + 12; i++) { const X = x + i + 2, Y = y + j + 2; if (X < 640 && Y < 360) F.I[Y * 640 + X] = C.void; }
  for (let j = 0; j < H + 18; j++) for (let i = 0; i < W + 12; i++) F.I[(y + j) * 640 + x + i] = C.moon;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) F.I[(y + 6 + j) * 640 + x + 6 + i] = pic ? C.void : px(i, j);
  if (pic) MORNING_OV.push({ x: x + 6, y: y + 6, pic });
  text(l, x + 6, y + H + 8, 'tiny', C.plum);
  text(r, x + W + 6, y + H + 8, 'tiny', C.brown, { align: 'r' });
}
const STAR_POLA = { w: 100, h: 66 };   // the star pictures' size: a picture of another size is not drawn (the code-drawn one, or none)
let MORNING_OV = [];
const MORNING_HER = { x: 8, y: 280, w: 192, h: 36 };   // x 8 to 200: clear of the red morning's first photo (x 205)   // her morning line's window (J6)   // the star pictures of this frame: where each goes, drawn in its own colours over the index frame
let MORNING_CANVAS = null, MORNING_BTN = null;   // the next-night button's rectangle, for the page's pointer
function drawMorning(scene, T, data = MORNING_DEMO, o = {}) {
  if (!MORNING_CANVAS) { MORNING_CANVAS = document.createElement('canvas'); MORNING_CANVAS.width = 640; MORNING_CANVAS.height = 360; }
  setRes(640, 360); CLIP = null;
  const F = buf('morning', 640, 360); F.I.fill(-1); bind(F);
  // a picture from the game (0.207.0: an own/ file, or the playtests' AI placeholder) is drawn as it is, 1:1 in its own colours
  // (sentinel 100, replaced at the compose); without one, the code-drawn CG (tools/morning2d)
  const pic = scene === 'chest' ? bedPlate(o.pic.img) : o.pic && sfRGB(o.pic.img), left = !!pic && o.pic.side === 'left';
  const src = MORNING_IDX[scene] || MORNING_IDX.green;
  if (pic) F.I.fill(100); else if (src) F.I.set(src);
  // the caption: narration in the caught window's night plum
  const cx = 8, cy = 322, cw = 424, ch = 30;
  if (scene !== 'chest') { win9(cx, cy, cw, ch, { fill: C9.plum, hi: C9.purple, lo: C9.void, edge: C9.lilac }); heart9(cx + 7, cy + 12, true); }   // on his chest (#626): the picture and her words say it
  wrap9(MORNING_CAPTION[scene] || '', cw - 30).slice(0, 2).forEach((l, k, a) => text(l, cx + 19, cy + (a.length > 1 ? 8 : 12) + k * 9, 'tiny', C9.beige));
  if (data.say) fmBubble(data.say.line, TZ_ART.x + data.say.at[0], TZ_ART.y + data.say.at[1], 210, false);
  // her morning line (J6, 0.236.0; evenings.md §6): her beige paper with her name on the pink tab, over the caption's left end
  // (free in every scene: the summary and the photos keep to the right or above), her words in the dialogue face, typed in
  // (data.her.n characters). No lined rules: at this pitch they would cross the descenders
  if (data.her && data.her.line) {
    const hx = MORNING_HER.x, hy = MORNING_HER.y, hw = MORNING_HER.w, hh = MORNING_HER.h, lines = sfWrap(data.her.line, hw - 20).slice(0, 2);
    win9(hx, hy, hw, hh);
    tab9(hx + 8, hy - 9, 'Jessie');
    let left = data.her.n ?? 1e9;
    lines.forEach((l, k) => {
      const t = left >= l.length + 1 ? l : l.slice(0, Math.max(0, left)); left -= l.length + 1;
      if (t) text(t, hx + 10, hy + 7 + k * 13, 'head', C9.plum);
    });
  }
  // the summary (#205): her beige paper window, the morning half of the night's end pair (nightend.js): the pink tab
  // with the day, the head line, last night's stars as medallions with what each paid, the morning's numbers as status
  // rows, the note, her pink button
  const sx = left ? 8 : 440, sw = 192, pad = 8, iw = sw - pad * 2;   // the summary's side is the picture's (its entry's `side`; the red morning's is left: her face is on the right)
  const NOTE = data.note || (data.replay ? `Tonight is ${data.night} again. Party, gear, gold, Souls and city carry over.` : (data.debt > 0 ? `Sleep debt ${data.debt}: tonight starts at Tiredness ${10 + data.debt * 3}.` : 'No sleep debt: tonight starts fresh.') + ' Party, gear, gold and city carry over.');
  const noteL = wrap9(NOTE, iw), repL = data.replay ? wrap9("She'd had enough. The plug came out. No stars, and the cheaper half of your bag is gone.", iw) : [];
  const starL = data.stars.map((s) => (s.got ? wrap9(s.reward, iw - 18).slice(0, 2) : ['missed']));
  const rows = [['Wallet', '$' + data.cash, C9.moss], ['Gold', String(data.gold), C9.brown], ['Sold overnight', data.sold ? `${data.sold} item${data.sold > 1 ? 's' : ''}, +$${data.paid}` : 'nothing', data.sold ? C9.moss : C9.tan]];
  if (data.q4) rows.push(['Excel pay', '+$' + data.q4, C9.moss]);
  rows.push(['Sleep debt', String(data.debt), data.debt ? C9.crimson : C9.plum], ['Best stars', data.best + ' / 3', C9.plum]);
  const sh = 8 + 18 + 6 + (repL.length ? 11 + repL.length * 9 + 4 : 0) + 11 + starL.reduce((a, l) => a + 8 + l.length * 8 + 4, 0) + 3 + 11 + rows.length * 11 + 4 + noteL.length * 9 + 6 + 18 + 8;
  const sy = 22;
  win9(sx, sy, sw, sh);
  tab9(sx + 8, sy - 9, data.replay ? data.night + ', again' : data.night + ' morning');
  let y = sy + 8;
  text(data.replay ? 'Unplugged' : ({ chest: 'Good morning', green: 'Good morning', yellow: 'Morning', red: 'Rough morning' }[scene] || 'Morning'), sx + pad, y, 'head', data.replay ? C9.crimson : C9.plum);   // the head line follows how the night ended
  text((data.when || 'Tue 07:40').replace(/^\w+ /, ''), sx + sw - pad, y + 3, 'tiny', C9.brown, { align: 'r' });
  y += 18; rule9(sx + 6, y, sw - 12); y += 6;
  if (repL.length) { sect9(sx + pad, y, 'SHE PULLED THE PLUG', C9.crimson); y += 11; repL.forEach((l) => { text(l, sx + pad, y, 'tiny', C9.plum); y += 9; }); y += 4; }
  // last night's stars, each with what it paid this morning (the handoff's step 3)
  sect9(sx + pad, y, 'LAST NIGHT'); y += 11;
  data.stars.forEach((s, k) => {
    medal9(sx + pad + 6, y + 6, 6, s.got);
    text(s.name, sx + pad + 16, y, 'tiny', s.got ? C9.plum : C9.tan);
    starL[k].forEach((l, j) => text(l, sx + pad + 16, y + 8 + j * 8, 'tiny', s.got ? C9.brown : C9.tan));
    y += 8 + starL[k].length * 8 + 4;
  });
  y += 3;
  sect9(sx + pad, y, 'THIS MORNING'); y += 11;
  rows.forEach(([l, v, c]) => { row9(sx + pad, y, iw, l, v, { value: c }); y += 11; });
  y += 4; rule9(sx + 6, y - 3, sw - 12);
  noteL.forEach((l) => { text(l, sx + pad, y + 2, 'tiny', C9.brown); y += 9; });
  // the next night: her pink button
  const by = y + 6, hov = !!o.hover;
  MORNING_BTN = btn9(sx + pad, by, iw, data.next || (data.replay ? data.night + ', again' : 'Start ' + data.night + ' night'), hov);
  // the star polaroids (0.224.0; the Sweet star's Breakfast was fan-service 9, #94): one photo per earned star, drawn Sweet, Unseen,
  // Deep outward from the summary. With the summary on the right, the first sits under it (where the Breakfast has always been) and
  // the others beside it toward the picture, above the caption strip. With the summary on the left (the red morning, where Sweet
  // never pays) the caption strip runs under it, so all of them sit in a row beside it, above the strip.
  MORNING_OV = [];
  if (!data.replay && (left || by + 24 + 86 <= 358)) {
    const shots = (data.polas || []).map((p) => {
      const pic = o.polas && o.polas[p.star] && sfRGB(o.polas[p.star]), ok = !!pic && pic.w === STAR_POLA.w && pic.h === STAR_POLA.h;
      return ok ? { p, pic } : p.star === 'sweet' ? { p, pic: null } : null;
    }).filter(Boolean), row = Math.min(by + 24, 322 - 88);
    shots.forEach(({ p, pic }, k) => {
      const X = left ? sx + sw + 4 + k * 116 : k === 0 ? sx + sw / 2 - 56 : sx - 4 - 112 - (k - 1) * 116, Y = left || k > 0 ? row : by + 24;
      if (pic) polaroidFrame9(F, X, Y, p.l, p.r, null, pic); else breakfast9(F, X, Y, p.l, p.r);
    });
  }
  const ctx = MORNING_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data;
  for (let i = 0; i < 640 * 360; i++) {
    const c = F.I[i], p = i * 4;
    if (c === 100 && pic) { const s = ((i / 640 | 0) * pic.w + (i % 640)) * 4; D[p] = pic.D[s]; D[p + 1] = pic.D[s + 1]; D[p + 2] = pic.D[s + 2]; D[p + 3] = 255; continue; }
    const q = PC98_RGB[c < 0 || c >= PC98_RGB.length ? 0 : c]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255;
  }
  for (const { x, y, pic } of MORNING_OV) for (let j = 0; j < STAR_POLA.h; j++) for (let i = 0; i < STAR_POLA.w; i++) { const s = (j * pic.w + i) * 4, p = ((y + j) * 640 + x + i) * 4; D[p] = pic.D[s]; D[p + 1] = pic.D[s + 1]; D[p + 2] = pic.D[s + 2]; D[p + 3] = 255; }   // the star pictures: their own colours, 1:1
  ctx.putImageData(img, 0, 0);
  return MORNING_CANVAS;
}

// ---------------------------------------------------------------- live (V10, #75): the game's morning
// data as MORNING_DEMO, from the game (render/morningView.ts), plus note, when and next (its own lines). Drawn only when
// something changes (the button's hover): the picture is still.
let MORNING_KEY = '';
function drawMorningLive(scene, data, hover, pic, polas) {
  const key = scene + '|' + JSON.stringify(data) + '|' + (hover ? 1 : 0) + '|' + (pic ? pic.side + (pic.img.src || '').length : '') + '|' + Object.keys(polas || {}).filter((k) => polas[k]).join();   // a star picture that loads later redraws it
  if (key !== MORNING_KEY || !MORNING_CANVAS) { MORNING_KEY = key; drawMorning(scene, 0, data, { hover, pic, polas }); }
  const [x, y, w, h] = MORNING_BTN;
  return { canvas: MORNING_CANVAS, hits: [{ x, y, w, h, act: 'startNight', arg: '', tip: '' }] };
}
