// Run picks (docs/design/run-picks.md): the run bar over the skill bar and the three cards. The game's view is rpgView's runBar
// and cards (systems/picks.ts). Colours: moss (this run), gold (tap it now), crimson (loud), the class colours, pale (loot),
// the iron greys (a relic). No new colours. Text from the atlas.
const RB_Y = 197, RB_H = 7;
const RB_COL = { knight: 's5', rogue: 'copper', mage: 'arcane', healer: 'gold', loot: 'pale', loud: 'crimson' };
let RB_WAIT0 = -1, RB_WAITN = 0;   // when the PICK plate came up (it rises)
function runBar(rb, t) {
  if (!rb) { RB_WAIT0 = -1; RB_WAITN = 0; return; }
  // the level plate, a dashed moss frame (dashed = this run)
  const lv = 'RUN ' + rb.level, pw = measure(lv, 'tiny') + 6, px = 2, py = RB_Y - 1;
  rectI(px, py, pw, 9, P.void);
  for (let i = 0; i < pw; i++) for (const yy of [py, py + 8]) if (((i >> 1) & 1) === 0) putI(px + i, yy, P.g4);
  for (let j = 0; j < 9; j++) for (const xx of [px, px + pw - 1]) if (((j >> 1) & 1) === 0) putI(xx, py + j, P.g4);
  text(lv, px + 3, py + 1, 'tiny', P.g5);
  // a 5 x 5 mark per card taken, in its hero's class colour (loot pale, loud crimson)
  let x = px + pw + 2;
  for (const m of rb.marks) { rectI(x, RB_Y + 1, 5, 5, P.void); rectI(x + 1, RB_Y + 2, 3, 3, P[RB_COL[m]] ?? P.pale); x += 6; }
  // the PICK plate (gold, rising) when picks wait
  const label = rb.waiting > 1 ? 'PICK x' + rb.waiting : 'PICK', lw = rb.waiting > 0 ? measure(label, 'tiny') + 8 : 0;
  if (rb.waiting > 0 && RB_WAIT0 < 0) RB_WAIT0 = t;
  if (rb.waiting <= 0) RB_WAIT0 = -1;
  const x1 = W - 3 - (lw ? lw + 2 : 0);
  // the groove and its fill: flat moss, a moon top row, ticks every tenth; full, gold and breathing
  const gx = x + 1, gw = Math.max(8, x1 - gx);
  rectI(gx, RB_Y, gw, RB_H, P.void); rectI(gx + 1, RB_Y + 1, gw - 2, RB_H - 2, P.s1);
  const full = rb.fill >= 1, fw = Math.round((gw - 2) * Math.max(0, Math.min(1, rb.fill)));
  const breathe = Math.sin(t * 4) > 0;
  rectI(gx + 1, RB_Y + 1, fw, RB_H - 2, full ? P.gold : P.g3);
  rectI(gx + 1, RB_Y + 1, fw, 1, full ? (breathe ? P.pale : P.gold) : P.moon);
  for (let k = 1; k < 10; k++) { const tx = gx + 1 + Math.round((gw - 2) * k / 10); putI(tx, RB_Y + RB_H - 2, full ? P.copper : P.g1); }
  liveHit(px, RB_Y - 2, gx + gw - px, RB_H + 3, '', '', rb.tip.join('\n'));
  if (lw) {
    const rise = Math.min(1, (t - RB_WAIT0) / 0.25), ly = RB_Y - 3 + Math.round((1 - rise) * 6), lx = W - 3 - lw;
    rectI(lx, ly, lw, 11, P.void); rectI(lx + 1, ly + 1, lw - 2, 9, breathe ? P.gold : P.copper); rectI(lx + 1, ly + 1, lw - 2, 1, P.pale);
    text(label, lx + 4, ly + 2, 'tiny', P.void);
    liveHit(lx, ly, lw, 11, 'rpOpen', '', 'Pick a card\nA pick waits. Press R or click: three cards, take one. It lasts until this run ends.');
  }
}
/** The skills a card twists this run: a moss dot in the slot's top-left corner (the autocast loop sits top right). */
function runTwistDots(bar) {
  for (const key of bar.twist || []) {
    const [hi, sl] = key.split(',').map(Number), n = bar.heroIdx.indexOf(hi); if (n < 0) continue;
    const sx = [6, 88, 170, 252][n] + 28 + (sl - 1) * 16, sy = BAR_Y + 6;
    rectI(sx + 1, sy + 1, 3, 3, P.void); rectI(sx + 2, sy + 2, 1, 1, P.g5); putI(sx + 3, sy + 2, P.g4); putI(sx + 2, sy + 3, P.g4);
  }
}
/** The three cards over the held RPG (a 50% void checker): take one, Skip, Reroll, the close box. */
function runCards(c, t) {
  if (!c) return;
  LIVE_HITS = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if ((i + j) & 1) putI(i, j, P.void);
  const title = c.relic ? c.relic.title : 'PICK ONE', sub = c.relic ? c.relic.sub : 'It lasts until this run ends.';
  text(title, W / 2, 26, 'silkb', P.gold, { align: 'c', outline: P.void });
  text(sub, W / 2, 38, 'tiny', P.u6, { align: 'c', outline: P.void });
  if (c.waiting > 1 && !c.relic) text('x' + c.waiting, W - 24, 26, 'silkb', P.gold, { align: 'r', outline: P.void });
  const cw = 100, ch = 122, gap = 8, n = c.cards.length, x0 = Math.round((W - n * cw - (n - 1) * gap) / 2), y0 = 50;
  c.cards.forEach((cd, k) => {
    const x = x0 + k * (cw + gap), y = y0, hov = c.hov === k;
    const frame = cd.relic ? P.s4 : cd.kind === 'loud' ? P.crimson : cd.kind === 'loot' ? P.pale : P[RB_COL[cd.hero]] ?? P.u6;
    rectI(x, y, cw, ch, P.void); rectI(x + 1, y + 1, cw - 2, ch - 2, cd.relic ? P.s2 : P.s1);
    frameI(x + 1, y + 1, cw - 2, ch - 2, frame); if (cd.relic) frameI(x + 2, y + 2, cw - 4, ch - 4, P.s3);   // an iron frame: the boss's relic
    if (hov) frameI(x, y, cw, ch, P.gold);
    const who = cd.relic ? 'RELIC' : cd.kind === 'loud' ? 'LOUD' : cd.kind === 'loot' ? 'LOOT' : (cd.who || '').toUpperCase();
    text(who, x + 6, y + 6, 'tiny', frame);
    let yy = y + 16;
    for (const ln of rpWrap(cd.name, cw - 12, 'silkb')) { text(ln, x + 6, yy, 'silkb', P.pale); yy += 11; }
    yy += 3;
    for (const ln of rpWrap(cd.text, cw - 12, 'tiny')) { text(ln, x + 6, yy, 'tiny', P.u6); yy += 8; }
    if (cd.kind === 'loud') {   // the crimson strip at the foot
      rectI(x + 2, y + ch - 22, cw - 4, 20, P.crimson); rectI(x + 2, y + ch - 22, cw - 4, 1, P.pale);
      text('SHE HEARD', x + cw / 2, y + ch - 19, 'tiny', P.void, { align: 'c' });
      text(cd.cost || 'She comes to check.', x + cw / 2, y + ch - 11, 'tiny', P.void, { align: 'c' });
    }
    liveHit(x, y, cw, ch, c.relic ? 'rpRelic' : 'rpTake', k, '');
  });
  // Skip and Reroll under the cards (not for a relic: one must be taken)
  const by = y0 + ch + 8;
  if (!c.relic) {
    const btn = (label, bx, act, on) => { const w = measure(label, 'tiny') + 12; rectI(bx, by, w, 13, P.void); rectI(bx + 1, by + 1, w - 2, 11, on ? P.s3 : P.s1); frameI(bx + 1, by + 1, w - 2, 11, on ? P.u5 : P.s2); text(label, bx + 6, by + 3, 'tiny', on ? P.pale : P.s4); if (on) liveHit(bx, by, w, 13, act, '', ''); return w; };
    const s1 = 'Skip', s2 = c.rerolls > 0 ? 'Reroll (' + c.rerolls + ')' : 'Reroll (0)';
    const w1 = measure(s1, 'tiny') + 12, w2 = measure(s2, 'tiny') + 12, bx = Math.round(W / 2 - (w1 + 8 + w2) / 2);
    btn(s1, bx, 'rpSkip', true); btn(s2, bx + w1 + 8, 'rpReroll', c.rerolls > 0);
  }
  // the close box: the pick still waits
  const cx = W - 16, cy = 18;
  for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
    const d = Math.hypot(i + 0.5 - 6, j + 0.5 - 6); if (d > 6) continue;
    putI(cx + i, cy + j, d > 5 ? P.void : d > 4.1 ? P.moon : j < 5 ? (c.hovClose ? P.moon : P.s5) : (c.hovClose ? P.s5 : P.s4));
  }
  for (let k = 0; k < 5; k++) for (const o of [0, 1]) { putI(cx + 3 + k + o, cy + 3 + k, P.crimson); putI(cx + 8 - k - o, cy + 3 + k, P.crimson); }
  liveHit(cx - 2, cy - 2, 16, 16, 'rpClose', '', '');
}
/** Words into lines no wider than w in a face. */
function rpWrap(s, w, f) {
  const out = []; let cur = '';
  for (const wd of s.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (cur && measure(t, f) > w) { out.push(cur); cur = wd; } else cur = t; }
  if (cur) out.push(cur); return out;
}
