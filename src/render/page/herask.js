// ===========================================================================
// Her questions when she leans in (#207; her.md, #65): her PC-98 window (grid doc 7m, the chat's window) in place of the
// old DOM bubble and white pills. A plum text window with her name on a pink tab, what is going on in rose (SHE LEANS
// IN 2/3) and her line in beige, her time in a pink bar while she waits, and her three answers as pink pills (rose
// under the pointer). Her own picture stays the prototype's (her art is Paweł's). Full frame, see-through elsewhere.
// ===========================================================================
let ASK_CANVAS = null, ASK_HITS = [], ASK_BLOCK = [];
// Placement (dialogue.md 2b, 0.266.0): bottom center, centred on x 320, its bottom one pixel above the frame's bottom edge (its drop shadow is the last row), growing upward.
// Covering the keyboard, the taskbar and the lap sit's art is intended. The window and its tab swallow clicks (ASK_BLOCK).
function askPlace(ww, wh) { const wx = (640 - ww) >> 1, wy = 360 - wh - 1; ASK_BLOCK = [{ x: wx, y: wy, w: ww, h: wh + 1 }, { x: wx + 10, y: wy - 9, w: measure('Jessie', 'tiny') + 24, h: 9 }]; return { wx, wy }; }
// v: { stage: 'arrive' | 'ask' | 'react' | 'leave', n: 1..3, of: 3, line, answers: [text], timer: 0..1, hover: -1..2 }
function drawHerAsk(v, t) {
  if (!ASK_CANVAS) { ASK_CANVAS = document.createElement('canvas'); ASK_CANVAS.width = 640; ASK_CANVAS.height = 360; }
  setRes(640, 360); CLIP = null;
  const F = buf('herask', 640, 360); F.I.fill(-1); bind(F);
  ASK_HITS = []; ASK_BLOCK = [];
  if (v.win) { askWin(v.win); return askOut(F); }
  const ask = v.stage === 'ask', ww = 236, lines = wrap9(v.line || '', ww - 24).slice(0, 3);
  const wh = 10 + 10 + lines.length * 9 + (ask ? 9 + v.answers.length * 21 : 0) + 8, { wx, wy } = askPlace(ww, wh);   // bottom fixed: it grows upward
  win9(wx, wy, ww, wh, { fill: C9.plum, hi: C9.purple, lo: C9.void, edge: C9.lilac });
  tab9(wx + 10, wy - 9, 'Jessie');
  let y = wy + 9;
  text(v.stage === 'leave' ? 'SHE LEAVES' : `SHE LEANS IN ${Math.min(v.of, Math.max(1, v.n))}/${v.of}`, wx + 12, y, 'tiny', C9.rose);
  if (ask) text(Math.ceil(v.secs) + ' s', wx + ww - 12, y, 'tiny', C9.lilac, { align: 'r' });
  y += 11;
  lines.forEach((l) => { text(l, wx + 12, y, 'tiny', C9.beige); y += 9; });
  if (ask) {
    bar9(wx + 12, y + 1, ww - 24, Math.max(0, Math.min(1, v.timer)), C9.pink);
    y += 9;
    v.answers.forEach((a, k) => {
      const hov = v.hover === k;
      win9(wx + 10, y, ww - 20, 18, { fill: hov ? C9.rose : C9.pink, hi: C9.skin, lo: C9.rose, edge: C9.plum, shadow: false });
      text(a, wx + 18, y + 6, 'tiny', C9.plum);
      ASK_HITS.push({ x: wx + 10, y, w: ww - 20, h: 18, act: 'lapAns', arg: String(k), tip: '' });
      y += 21;
    });
  }
  return askOut(F);
}
function askOut(F) {
  const ctx = ASK_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data;
  for (let i = 0; i < 640 * 360; i++) { const c = F.I[i], p = i * 4; if (c < 0) { D[p + 3] = 0; continue; } const q = PC98_RGB[c]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return { canvas: ASK_CANVAS, hits: ASK_HITS, block: ASK_BLOCK };
}

// The dialogue window (claude/loot-night-dialogue.md §2, 0.266.0): every moment where she waits for an answer, in the lean-in's window.
// w: { label, labelCol?, right?, look? (hearts 0..3, in place of the seconds), line, bar? 0..1, hint?, pills?: [{ name, cost?, act, arg, tip }],
// blink?, hover? 'act:arg' }. The label carries no count; the window grows upward from the frame's bottom to fit.
function askWin(w) {
  const ww = 236, lines = wrap9(w.line || '', ww - 24).slice(0, 3), P = w.pills || [];
  const wh = 10 + 10 + lines.length * 9 + (w.bar != null ? 9 : 0) + (w.hint ? 9 : 0) + P.length * 21 + 8, { wx, wy } = askPlace(ww, wh);
  win9(wx, wy, ww, wh, { fill: C9.plum, hi: C9.purple, lo: C9.void, edge: w.blink ? C9.gold : C9.lilac });
  tab9(wx + 10, wy - 9, 'Jessie');
  let y = wy + 9;
  text(w.label || '', wx + 12, y, 'tiny', C9N(w.labelCol, C9.rose));
  if (w.look != null) { for (let k = 0; k < 3; k++) heart9(wx + ww - 12 - 24 + k * 8, y - 1, k < w.look); }
  else if (w.right) text(w.right, wx + ww - 12, y, 'tiny', C9.lilac, { align: 'r' });
  y += 11;
  lines.forEach((l) => { text(l, wx + 12, y, 'tiny', C9.beige); y += 9; });
  if (w.bar != null) { bar9(wx + 12, y + 1, ww - 24, Math.max(0, Math.min(1, w.bar)), C9.pink); y += 9; }
  if (w.hint) { text(w.hint, wx + 12, y, 'tiny', C9.lilac); y += 9; }
  P.forEach((q) => {
    pill9(wx + 10, y, ww - 20, 18, q.name, q.cost, { hover: w.hover === q.act + ':' + q.arg });
    ASK_HITS.push({ x: wx + 10, y, w: ww - 20, h: 18, act: q.act, arg: q.arg, tip: q.tip || '' });
    y += 21;
  });
}
