// ===========================================================================
// Marching order (handoff 1.6, #52) and run blessings (1.5b): positions, the zone marks (#318), the swap,
// the Hook that breaks the line, and the tooltips. Position 1 is the front (right in the picture,
// left in the skill bar). Keys belong to the hero, not to the position.
// ===========================================================================
const HNAME = { knight: 'Dutch', rogue: 'Hixx', mage: 'Hudzor', priest: 'Arkbishop' };
// front and back (#318; claude/loot-night-formation.md): a zone mark in his portrait's top-left corner, a 7x7 void plate with a 5x5 bone
// chevron pointing right (toward the enemies) at the front, left at the back; grey when he is down, pale for a moment when he
// changed zone. A placeholder look, for Pawel's approval.
const ZONE_CHEV = ['XX...', '.XX..', '..XX.', '.XX..', 'XX...'];
function zoneMark(x, y0, id, st) {
  const z = st.zones && st.zones[id];
  if (!z) return;
  const px = x - 2, py = y0 + 1, down = !!(st.zdown && st.zdown.includes(id)), flash = st.zflash && st.zflash.includes(id);
  rectI(px, py, 7, 7, flash && !down ? P.pale : P.void);   // the flash: the plate goes pale, the chevron dark, for ZONE_FLASH_SEC
  const col = down ? ashAt(PAL_LAB[P.u6][0] * 0.6, 0, 0, false) : flash ? P.void : P.u6;
  const left = z === 'back';
  ZONE_CHEV.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X') putI(px + 1 + (left ? 4 - i : i), py + 1 + j, col); }));
}
// marks on a hero's group: stopped while swapping
function positionMarks(x, y0, id, n, st, t) {
  if (st.stopped && st.stopped.includes(id)) {
    for (let j = y0 + 6; j < y0 + 24; j++) for (let i = x + 28; i < x + 75; i++) if ((i + j) & 1) putI(i, j, P.void);
    const w = measure('swap', 'tiny') + 6, bx = x + 51 - (w >> 1);
    rectI(bx, y0 + 11, w, 8, P.u1); frameI(bx, y0 + 11, w, 8, P.u4); text('swap', bx + 3, y0 + 12, 'tiny', P.u6);
  }
  if (st.dropOn === n) { const on = Math.floor(t * 6) & 1; for (let k = 0; k < 24; k++) if (((k >> 1) + on) & 1) { putI(x - 1 + k, y0 + 2, P.gold); putI(x - 1 + k, y0 + 27, P.gold); } for (let k = 0; k < 26; k++) if (((k >> 1) + on) & 1) { putI(x - 1, y0 + 2 + k, P.gold); putI(x + 22, y0 + 2 + k, P.gold); } }
}
// the RPG's pointer: a bronze gauntlet arrow with a void outline
const CURSOR = ['v.......', 'vv......', 'vuv.....', 'vuuv....', 'vuuuv...', 'vuuuuv..', 'vuuutvv.', 'vutvv...', 'vvv.v...', 'v...vv..', '.....v..'];
function cursorAt(x, y) { sprite(Math.round(x), Math.round(y), CURSOR); }
// a hero's portrait lifted under the cursor while dragging (dithered so the bar shows through)
function ghostPortrait(id, x, y) {
  const L = PORTRAIT_LIT[id] || bakePortrait(id);
  frameI(x, y, 22, 24, P[CLASS_COL[id]]);
  for (let j = 0; j < 20; j++) for (let i = 0; i < 18; i++) if ((i + j) & 1) putI(x + 2 + i, y + 2 + j, L[j * 18 + i]);
}
// a tooltip card: the path cards' bronze and leather; lines [kind, text]: 'h' head, '+' you get, '-' it costs, 'n' note,
// 'b' a plain line, 'c' a hero's class. A colour after a colon (#206): 'h:epic' (a rarity's text colour), 'b:g6',
// 'n:crimson'; 'k:crimson' a kicker in capitals. Heads wrap like the rest.
const tipCol = (k, d) => { const c = k.indexOf(':') > 0 ? k.slice(k.indexOf(':') + 1) : ''; return c ? P[RARITY_TEXT[c] || c] ?? d : d; };
const tipKind = (k) => (k.indexOf(':') > 0 ? k.slice(0, k.indexOf(':')) : k);
function tipLineH(k, s, w) {
  const b = tipKind(k);   // 'p' (#222): a paragraph of a tooltip written in plain words, a 'b' with room after it
  return b === 'h' ? wrapTiny(s, w - 12).length * 7 + 3 : b === 'c' ? 9 : b === 'k' ? 9 : wrapTiny(s, w - (b === 'n' || b === 'b' || b === 'p' ? 12 : 17)).length * 7 + (b === 'p' ? 3 : 1);
}
// the Ascendant tier's and the Eclipse's plate (E1, #534): night blue in a white frame with an ice line inside it, a spark on two corners
function ascPlate(x, y, w, h, o = {}) {
  rectI(x, y, w, h, P.s1);
  frameI(x, y, w, h, P.ascW); frameI(x + 1, y + 1, w - 2, h - 2, P.ascI);
  if (o.sparks !== false) for (const [cx, cy] of [[x, y], [x + w - 1, y + h - 1]]) for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [-1, 0], [-2, 0], [0, 1], [0, 2], [0, -1], [0, -2]]) putI(cx + dx, cy + dy, P.ascW);
}
function tipCard(x, y, w, lines, o = {}) {
  let h = 8 + (o.padB || 0); for (const [k, s] of lines) h += tipLineH(k, s, w);
  shadowU(x, y, w, h, { k: 0.7, r: 4, dx: 2, dy: 3 });
  if (lines[0] && lines[0][0] === 'h:ascendant') ascPlate(x, y, w, h);   // E1: the tier's own card
  else {
    leatherU(x + 3, y + 3, w - 6, h - 6, { v: 0.13, vig: 0.25 });
    mouldU(x, y, w, h, { k: 0.9, bosses: false, mat: o.mat });
  }
  let yy = y + 5;
  for (const [k, s, extra] of lines) {
    const b = tipKind(k);
    if (b === 'h') { wrapTiny(s, w - 12).forEach((ln, i) => { const nw = text(ln, x + 6, yy, 'tiny', tipCol(k, P.moon), { shadow: P.void }); if (extra && i === 0) extra(x + 6 + nw + 4, yy); yy += 7; }); yy += 3; continue; }
    // c: a hero's class under his name, in the class colour (knight steel, rogue ember, mage violet, priest gold)
    if (b === 'c') { text(s, x + 6, yy - 2, 'tiny', P[CLASS_COL[s.toLowerCase()] || 'u6'], { shadow: P.void }); yy += 9; continue; }
    if (b === 'k') { text(s.toUpperCase(), x + 6, yy, 'tiny', tipCol(k, P.u5), { shadow: P.void }); yy += 9; continue; }
    const tx = b === 'n' || b === 'b' || b === 'p' ? x + 6 : x + 11, col = b === '+' ? P.g5 : P.crimson;   // b: a plain line in bone (V11)
    if (b === '+') { putI(x + 7, yy + 1, col); putI(x + 6, yy + 2, col); putI(x + 7, yy + 2, col); putI(x + 8, yy + 2, col); putI(x + 7, yy + 3, col); }
    if (b === '-') { putI(x + 6, yy + 2, col); putI(x + 7, yy + 2, col); putI(x + 8, yy + 2, col); }
    for (const ln of wrapTiny(s, w - (b === 'n' || b === 'b' || b === 'p' ? 12 : 17))) { text(ln, tx, yy, 'tiny', tipCol(k, b === 'n' ? P.u4 : P.u6), { shadow: P.void }); yy += 7; }
    yy += b === 'p' ? 3 : 1;
  }
  return h;
}

// ---------------------------------------------------------------- per-state staging of the battle screen
// a dashed gold ring on the floor under a hero picked for a swap
function floorRing(cx, t) {
  const on = Math.floor(t * 6) & 1;
  for (let k = 0; k < 40; k++) { if (((k >> 1) + on) & 1) continue; const an = k / 40 * 6.283; putI(Math.round(cx + Math.cos(an) * 12), Math.round(CHAR_Y + 1 + Math.sin(an) * 3.2), P.gold); }
}
// the Hook's chain: iron links, a barb at the end
function chain(x0, y0, x1, y1) {
  const n = Math.max(1, Math.round(Math.abs(x1 - x0)));
  for (let k = 0; k <= n; k++) {
    const x = Math.round(lerp(x0, x1, k / n)), y = Math.round(lerp(y0, y1, k / n) + Math.sin(k / n * Math.PI) * 3);
    putI(x, y, (k >> 1) & 1 ? P.s4 : P.s6); putI(x, y + 1, P.void);
  }
  const d = x1 < x0 ? -1 : 1;
  sprite(Math.round(x1) - (d < 0 ? 3 : 0), y1 - 3, d < 0 ? ['.6.', '6..', '6.6', '.66'] : ['.6.', '..6', '6.6', '66.']);
}
