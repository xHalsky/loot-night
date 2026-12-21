// ---------------------------------------------------------------- Flee (#454; claude/loot-night-floor-rooms.md §3, mocks m1 and m4)
// The FLEE plate under the corner overlay (a u2 face, a u4 top line, a void rim, the silkb label in u6; dimmed by the void checker
// when it can't be pressed), and its window: the RPG holds under it. "Flee to town?", what this floor's finds are (bag cells with
// their crimson ring, up to 8 a row, 3 rows, then "+N"; "and N g"), what comes home, STAY (focused) and FLEE (wine); with a Halo
// Shard a third button. A click outside is STAY. Nothing answers in its first FLEE_GUARD_SEC (the game's side).
// K4 (#531, knight-cliff §R4): when a normal fight turns (the first Hanging on or fall) the face goes gold (what you can tap now), as the
// PICK plate: a pale top line, the label in void. One blink as it lights (gold, back to stone, gold), then steady till the fight ends.
function fleePlate(p, y) {
  if (!p) return;
  const x = 4, w = 34, h = 12;
  const lit = p.lit != null && !p.off && !(p.lit >= p.blink[0] && p.lit < p.blink[1]);
  statusKeep(x, y, w + 2, h + 2);   // the status row never goes under it
  rectI(x, y, w, h, P.void); rectI(x + 1, y + 1, w - 2, h - 2, lit ? P.gold : P.u2); for (let i = x + 1; i < x + w - 1; i++) putI(i, y + 1, lit ? P.pale : P.u4);
  if (lit) text('FLEE', x + w / 2, y + 3, 'silkb', P.void, { align: 'c' });
  else text('FLEE', x + w / 2, y + 3, 'silkb', P.u6, { align: 'c', shadow: P.void });
  if (p.off) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ((i + j) & 1) putI(i, j, P.void);
  liveHit(x, y, w, h, p.off ? '' : 'fleeOpen', '', p.tip);
}
function fleeButton(x, y, w, label, face, focus, act, sub) {
  const h = 16;
  rectI(x, y, w, h, P.void); rectI(x + 1, y + 1, w - 2, h - 2, face); for (let i = x + 1; i < x + w - 1; i++) putI(i, y + 1, P.u4);
  if (focus) frameI(x - 1, y - 1, w + 2, h + 2, P.gold);
  text(label, x + w / 2, y + 5, 'silkb', P.moon, { align: 'c', shadow: P.void });
  if (sub) text(sub, x + w / 2, y + h + 3, 'tiny', P.u5, { align: 'c', shadow: P.void });
  liveHit(x, y, w, h, act, '', '');
}
function fleeWindow(f, t) {
  if (!f) return;
  LIVE_HITS = [];
  liveHit(0, 0, W, H, 'fleeStay', '', '');   // a click outside: STAY (the buttons, drawn after, are found first)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if ((i + j) & 1) putI(i, j, P.void);
  const cells = f.cells || [], rows = Math.min(3, Math.ceil(cells.length / 8)), more = Math.max(0, cells.length - 24);
  const w = 216, h = 78 + rows * 23 + (f.shards ? 10 : 0) + (f.grace ? 0 : 10), x = Math.round((W - w) / 2), y = Math.max(4, Math.round((H - 30 - h) / 2));
  shadowU(x, y, w, h, { k: 0.7, r: 4, dx: 2, dy: 3 });
  rectI(x, y, w, h, P.void); rectI(x + 1, y + 1, w - 2, h - 2, P.s1); frameI(x + 2, y + 2, w - 4, h - 4, P.u3);
  text('Flee to town?', x + w / 2, y + 7, 'silkb', P.u6, { align: 'c', shadow: P.void });
  text('The party runs for the stairs and home.', x + w / 2, y + 21, 'tiny', P.u5, { align: 'c' });
  let yy = y + 32;
  if (f.grace) { text('Nothing is lost yet: you are still learning.', x + w / 2, yy, 'tiny', P.g5, { align: 'c' }); yy += 12; }
  else {
    text('Found on this floor, left behind:', x + 8, yy, 'tiny', P.crimson); yy += 9;
    if (!cells.length) { text(f.gold ? 'no items' : 'nothing', x + 8, yy + 2, 'tiny', P.u4); yy += 12; }
    cells.slice(0, 24).forEach((c, k) => liveCell(x + 8 + (k % 8) * 25, yy + Math.floor(k / 8) * 23, c));
    if (cells.length) yy += rows * 23;
    const tail = [more ? `+${more}` : '', f.gold ? `and ${f.gold} g` : ''].filter(Boolean).join(', ');
    if (tail) { text(tail, x + 8, yy, 'tiny', P.crimson); yy += 10; }
  }
  text(f.earlier, x + w / 2, yy + 1, 'tiny', P.u6, { align: 'c' });
  const by = y + h - (f.shards ? 34 : 24);
  if (f.shards) {
    fleeButton(x + 8, by, 48, 'STAY', P.u2, true, 'fleeStay');
    fleeButton(x + 60, by, 48, 'FLEE', P.wine, false, 'fleeGo');
    fleeButton(x + 112, by, 96, `HALO SHARD x${f.shards}`, P.s3, false, 'fleeShard', 'Crush it: nothing is left behind.');
  } else {
    fleeButton(x + w / 2 - 64, by, 58, 'STAY', P.u2, true, 'fleeStay');
    fleeButton(x + w / 2 + 6, by, 58, 'FLEE', P.wine, false, 'fleeGo');
  }
}
// the run-off (#454): the battle area dithers to dark on the 8 x 8 Bayer threshold
function fleeDither(k) {
  if (!(k > 0)) return;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (k * 1.02 > BAYER8[((j & 7) << 3) | (i & 7)]) putI(i, j, P.void);
}
