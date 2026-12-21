// ===========================================================================
// HUD on the 640x360 grid. Battle area 334x232 (band 64 · picture 142 · bar 26)
// and side panel 140x232. Data in, palette indices out.
// ===========================================================================
const BAND = 64, BAR_Y = 206, BAR_H = 26;
// names and classes: the game's table (data/heroes.ts) overwrites these at start (facade heroNames; cast of 2026-11-27)
const HEROES = [
  { id: 'knight', name: 'Dutch', short: 'Dutch', cls: 'Knight', lv: 5, pow: 44, keys: ['1', '2', '3', '4'], skills: ['cleave', 'taunt', 'shield'] },   // B1 (#492): Bash (the 'cleave' picture) is skill 1
  { id: 'rogue', name: 'Hixx', short: 'Hixx', cls: 'Rogue', lv: 5, pow: 38, keys: ['Q', 'W', 'E', 'R'], skills: ['backstab', 'smoke', 'pickpocket'] },
  { id: 'mage', name: 'Hudzor', short: 'Hudzor', cls: 'Mage', lv: 5, pow: 31, keys: ['A', 'S', 'D', 'F'], skills: ['hellfire', 'frost', 'soul'] },
  { id: 'priest', name: 'Arkbishop', short: 'Arkbishop', cls: 'Priest', lv: 5, pow: 12, keys: ['Z', 'X', 'C', 'V'], skills: ['mend', 'ward', 'judge'] },
];
// three slots per hero: two skills and the ultimate (the third key: 3, E, D, C; a keyboard row per hero down the rows in the starting order, #218). Icons are placeholders (Paweł's art)
const SKILL_NAME = { taunt: 'Taunt', cleave: 'Bash', shield: 'Last Stand', backstab: 'Backstab', smoke: 'Smoke Bomb', pickpocket: 'Heist', hellfire: 'Fire', frost: 'Frost', soul: 'Cataclysm', mend: 'Mend', ward: 'Ward', judge: 'Miracle' };

// ---------------------------------------------------------------- corner overlay + portal + buffs
function cornerOverlay(st, t, hit) {
  const [a, ...rest] = st.where.split(' · ');
  const fc = st.fuelCarry, carryW = fc ? (fc.rush ? 2 + measure('+' + fc.rush, 'tiny') : 0) + (fc.crash ? 2 + measure('+' + fc.crash, 'tiny') : 0) : 0;
  const ow = Math.max(104, 4 + measure(rest.join(' · '), 'tiny') + 4 + (st.rooms ? st.rooms.length * 10 : 0) + carryW + 4);   // #453: as wide as the pips need
  smokeU(0, 0, ow, st.stake ? 44 : 36, 0.66);
  statusKeep(0, 0, ow + 2, st.stake ? 36 : 28);   // its text, pips and Flow bar (the status row never goes under them)
  text(a, 4, 4, 'tiny', P.u6, { shadow: P.void });
  const lw = text(rest.join(' · '), 4, 11, 'tiny', P.u5, { shadow: P.void });
  if (st.rooms && st.rooms.length) { roomPips(4 + lw + 4, 10, st.rooms); if (hit) PIPS_AT = [4 + lw + 2, 6, st.rooms.length * 10 + carryW + 4, 13]; }   // F5: where the pips are, for the Fuel's step (it lights them)
  if (fc && st.rooms) {   // the rush (acid) and the crash (crimson) past the floor's door: "+N", carried to the next floor (fuel rush F1)
    let cx = 4 + lw + 4 + st.rooms.length * 10;
    if (fc.rush) cx += 2 + text('+' + fc.rush, cx, 10, 'tiny', P.acid, { shadow: P.void });
    if (fc.crash) text('+' + fc.crash, cx + 2, 10, 'tiny', P.crimson, { shadow: P.void });
  }
  const glow = st.flowGlow;
  // Flow is yellow (its own UI-only colour, apart from gold and from Zone's cyan); on a step-up it flashes moon white
  if (!st.noFlow) {   // O3 (#459): Flow is Thursday's; before it the corner has no readout
    const w = text('Flow x' + st.flow, 4, 19, glow ? 'silkb' : 'tiny', glow ? P.moon : P.flow, glow ? { outline: P.flow } : { shadow: P.void });
    flowBar(4 + w + 4, 20, 30, 4, st.flowBar, glow);
    if (hit) liveHit(2, 17, w + 40, 9, '', '', st.flowTip || '');   // the live game: Flow's tooltip (#196)
  }
  if (st.stake) {   // what a wipe would lose (#258): the portal is only on the floor map now
    const sw = text(st.stake, 4, 27, 'tiny', P.u5, { shadow: P.void });
    if (hit) liveHit(2, 25, sw + 4, 9, '', '', st.stakeTip || '');
  }
}
// floors of rooms (#453, mock m1): one 7 x 7 pip a room, 10 px apart, then the door; cleared: an s4 dot; here: its icon in moon with a
// 5 px moon tick under it; next: its icon in its own colour; later: a d3 "?" (a boss floor shows its three). A 1 px void outline round each.
const PIP = {
  pack: ['x.....x', '.x...x.', '..x.x..', '...x...', '..x.x..', 'xx...xx', 'x.....x'],       // crossed blades
  elite: ['x.....x', 'x.xxx.x', '.xxxxx.', '.x.x.x.', '.xxxxx.', '..x.x..', '..xxx..'],      // a horned skull
  boss: ['.......', 'x..x..x', 'xx.x.xx', 'xxxxxxx', 'xxxxxxx', '.......', '.......'],       // a crown
  curio: ['...x...', '..x....', '..xx...', '..xx...', '.xxxx..', '..xx...', '.xxxx..'],      // a candle
  chest: ['.......', '.xxxxx.', 'x.....x', 'xxxxxxx', 'x..x..x', 'x.....x', 'xxxxxxx'],      // a chest
  goblin: ['..x.x..', '.xxxxx.', 'xx.x.xx', '.xxxxx.', '..xxx..', '.x...x.', '.......'],     // his head
  '?': ['.xxx...', 'x...x..', '....x..', '...x...', '..x....', '.......', '..x....'],
  door: ['..xxx..', '.x...x.', 'x.....x', 'x.....x', 'x.....x', 'x.....x', 'xxxxxxx'],      // an arch
};
const PIP_COL = { pack: P.u6, elite: P.crimson, boss: P.crimson, curio: P.copper, chest: P.gold, goblin: P.gold, '?': P.d3, door: P.u5 };
let PIPS_AT = null;   // the live corner's pips, in battle-area grid px [x, y, w, h] (F5, #487: the Fuel's step lights them)
function roomPips(x, y, rooms) {
  rooms.forEach((r, k) => {
    const px = x + k * 10;
    if (r.s === 'done') { for (let j = 1; j < 5; j++) for (let i = 1; i < 5; i++) putI(px + 1 + i, y + 1 + j, (i === 1 || i === 4 || j === 1 || j === 4) ? P.void : P.s4); return; }   // a 2 x 2 s4 dot on a void ring
    const rows = PIP[r.t] || PIP['?'], col = r.s === 'here' ? P.moon : r.s === 'next' ? PIP_COL[r.t] ?? P.u6 : r.t === 'door' ? P.u5 : PIP_COL[r.t] === undefined ? P.d3 : (r.t === '?' ? P.d3 : PIP_COL[r.t]);
    const on = (i, j) => rows[j] && rows[j][i] === 'x';
    for (let j = -1; j <= 7; j++) for (let i = -1; i <= 7; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) putI(px + i, y + j, P.void);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (on(i, j)) putI(px + i, y + j, col);
    if (r.s === 'here') for (let i = 1; i < 6; i++) putI(px + i, y + 8, P.moon);   // the tick: clear of the Flow line under it
    if (r.f) {   // Goblin Fuel (fuel rush F1): a 1 px frame round the pip, acid on the rush's rooms, crimson on the crash's; dashed as a
      const c = r.f === 'rush' ? P.acid : P.crimson;   // preview (the Drink button pointed at), solid while it runs
      for (let i = -2; i <= 8; i++) for (const j of [-2, 7]) if (!r.pv || (i + j) % 2 === 0) putI(px + i, y + j, c);   // its rows: over the pip and under it (the tick, y + 8, stays clear)
      for (let j = -2; j <= 7; j++) for (const i of [-2, 8]) if (!r.pv || (i + j) % 2 === 0) putI(px + i, y + j, c);
    }
  });
}
// the Flow bar: an engraved groove filled with flat yellow (palette-exact, no dither), a pale top row
function flowBar(x, y, w, h, f, glow) {
  groove(x, y, w, h, 0, M_STONE, [0.84, 0.66]);
  const n = Math.round((w - 2) * clamp(f));
  rectI(x + 1, y + 1, n, h - 2, glow ? P.moon : P.flow); rectI(x + 1, y + 1, n, 1, glow ? P.moon : P.flowHi);
}
// engraved groove with a liquid fill (bars)
function groove(x, y, w, h, f, mat, vv) {
  const n = Math.round((w - 2) * clamp(f));
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    if (j === y || i === x) { putU(i, j, 0.0, M_DUSK); continue; }
    if (j === y + h - 1 || i === x + w - 1) { putU(i, j, 0.36, M_UMBER); continue; }
    const r = (j - y - 1) / Math.max(1, h - 3);
    if (i - x - 1 < n) putU(i, j, lerp(vv[0], vv[1], r), mat); else putU(i, j, 0.06 + 0.04 * r, M_DUSK);
  }
}
// power: a 5px diamond + number
function power(x, y, v, idx, align) {
  const s = String(v), w = 6 + measure(s, 'tiny'), x0 = align === 'r' ? x - w : x;
  sprite(x0, y, ['..M..', '.MMu.', 'MMuuu', '.uuu.', '..u..'], { u: 'u4', M: idx === P.moon ? 'moon' : 'u6' });
  text(s, x0 + 6, y, 'tiny', idx, { shadow: P.void });
  return w;
}
// The Town portal plate: as wide as what it says ("bank 12 · 1240 g"), two lines with air between them. x is its
// left edge, or its right edge with o.right. Returns [x, w] for the hit region.
const PORTAL_H = 21;
// Palette-exact bands (no dither under the text, grid doc 2): the name on arcane, what it banks on deep dusk.
function portalPlate(x, y, label, on, o = {}) {
  const w = Math.max(56, Math.max(measure('Town portal', 'tiny'), measure(label, 'tiny')) + 14), X = o.right ? x - w : x, cx = X + (w >> 1);
  shadowU(X, y, w, PORTAL_H, { k: 0.55, r: 3, dx: 1, dy: 2 });
  rectI(X, y, w, PORTAL_H, P.void);
  rectI(X + 1, y + 1, w - 2, 10, on ? P.arcane : P.u2); rectI(X + 1, y + 1, w - 2, 1, on ? P.d5 : P.u3);
  rectI(X + 1, y + 11, w - 2, PORTAL_H - 12, on ? P.d2 : P.u1);
  text('Town portal', cx, y + 3, 'tiny', on ? P.moon : P.u4, { align: 'c', shadow: on ? P.void : undefined });
  text(label, cx, y + 13, 'tiny', on ? P.d6 : P.u4, { align: 'c' });
  return [X, w];
}
// ---------------------------------------------------------------- the status row (#430, docs/design/status-row.md)
// Every state that changes the game, a square icon each, from the top right. The layout is one function (statusSlots) the
// drawing and the hover regions share, so a tooltip is always on its icon. KEEP holds what the row must never cover, filled
// as the frame draws: the corner overlay, the curio card and its close box, the party's and the boss's bubbles, an enemy's
// HP bar, tags and cast label. A slot that touches one is skipped. The real-life group starts a row of its own.
// The layout (Step 0): 'A' rows of 3 right of the curio card; 'C' as A, real life top left under the corner overlay;
// 'A2' rows as wide as the screen allows (to the curio card's edge when it is up, to the corner overlay's otherwise).
let STATUS_KEEP = [];
const STATUS_GAP = 16, STATUS_ROW = 21, STATUS_SZ = 13;
function statusKeep(x, y, w, h) { STATUS_KEEP.push([x, y, w, h]); }
function statusLayout() { return (typeof globalThis !== 'undefined' && globalThis.__lnStatusLayout) || 'A2'; }
function statusSlots(list, o = {}) {
  if (globalThis.__lnStatusDebug) globalThis.__lnStatusKeep = STATUS_KEEP.map(r => r.slice());
  const mode = o.mode || statusLayout(), right = W - 4 - STATUS_SZ, maxY = BAND + 60;
  const leftEdge = o.curio ? 84 + 188 + 12 : 108;   // A2: the curio card's shadow, or the corner overlay's text
  const cols = (mode === 'A2') ? Math.max(3, Math.floor((right - leftEdge) / STATUS_GAP) + 1) : 3;
  const hit = (x, y) => STATUS_KEEP.some(([kx, ky, kw, kh]) => x - 1 < kx + kw && x + STATUS_SZ + 1 > kx && y - 1 < ky + kh && y + STATUS_SZ + 8 > ky);
  const out = []; let r = 0, c = 0, lastGroup = list[0] && list[0].group;
  // real life on the left (option C): left-aligned rows of 4 under the corner overlay
  let lr = 0, lc = 0; const ly0 = (o.cornerH || 36) + 3;
  for (const b of list) {
    if (mode === 'C' && b.group === 'rl') {
      for (;;) { const x = 4 + lc * STATUS_GAP, y = ly0 + lr * STATUS_ROW; if (++lc >= 4) { lc = 0; lr++; } if (y > maxY) { out.push(null); break; } if (!hit(x, y)) { out.push({ x, y }); break; } }
      continue;
    }
    if (b.group !== lastGroup) { if (c) { r++; c = 0; } lastGroup = b.group; }
    for (;;) { const x = right - c * STATUS_GAP, y = 3 + r * STATUS_ROW; if (++c >= cols) { c = 0; r++; } if (y > maxY) { out.push(null); break; } if (!hit(x, y)) { out.push({ x, y }); break; } }
  }
  return out;
}
function statusWell(b, x, y, t) {
  shadowU(x, y, 13, 13, { k: 0.5, r: 2, dx: 1, dy: 1 });
  if (b.cond) {   // the floor's condition (#451): an iron plaque round the well, 15 x 15, stone, its 4 corner pixels cut
    for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) {
      const ex = i === 0 || i === 14, ey = j === 0 || j === 14; if ((ex || ey) && !(ex && ey)) putI(x - 1 + i, y - 1 + j, P.s5);
    }
  }
  wellU(x, y, 13, 13, { v: 0.1 });
  if (b.more) { frameI(x, y, 13, 13, P.u4); text(`+${b.more}`, x + 7, y + 4, 'tiny', P.u6, { align: 'c', shadow: P.void }); return; }
  frameI(x, y, 13, 13, b.cond ? P.void : b.bad ? P.crimson : P.g5);
  if (b.picon) sprite(x + 1, y + 1, PICON[b.picon]); else icon(b.icon, x + 1, y + 1, { shadow: false });
  if (b.cond) for (const [dx, dy] of [[0, 0], [12, 0], [0, 12], [12, 12]]) putI(x + dx, y + dy, P.s6);   // a rivet in each corner (my call: the stone's light step)
  // a run blessing: the frame is dashed (lasts until the run ends, like the unbanked mark in the bag)
  if (b.run) for (let k = 0; k < 13; k++) if (k & 1) { putI(x + k, y, P.g1); putI(x + k, y + 12, P.g1); putI(x, y + k, P.g1); putI(x + 12, y + k, P.g1); }
  if (b.flash) frameI(x - 1, y - 1, 15, 15, P.g6);
  if (b.sweep != null) { const n = Math.round(11 * b.sweep); for (let j = 0; j < n; j++) for (let i = 0; i < 11; i++) if ((i + j) & 1) putI(x + 1 + i, y + 1 + j, P.void); }
  if (b.label) text(b.label, x + 7, y + 15, 'tiny', b.bad ? P.crimson : P.u6, { align: 'c', outline: P.void });
}
/** Folds every entry from the k-th on into one "+N" well, whose tooltip names each one and its first line (nothing is
 *  dropped without a sign). The rules' cap of 12 is made the same way (rpgView capStatus); this one runs when the room is short. */
function statusFold(list, k) {
  if (list[0] && list[0].cond) k = Math.max(k, 2);   // the floor's plaque (#451) is pinned: never the one folded
  const shown = list.slice(0, Math.max(0, k - 1)), hid = list.slice(Math.max(0, k - 1)), lines = [];
  for (const e of hid) { const [t, ...ls] = e.tip.split('\n'); if (e.more) lines.push(...ls); else lines.push(ls[0] ? `${t}: ${ls[0]}` : t); }
  const n = hid.reduce((a, e) => a + (e.more || 1), 0);
  return [...shown, { label: '', more: n, group: hid[0].group, tip: [`${n} more`, ...lines].join('\n') }];
}
/** Draws the row; returns where each entry went ({ x, y, tip }), for the hover regions. */
function buffs(list, t, o = {}) {
  let L = list, slots = statusSlots(L, o);
  for (let guard = 0; guard < 16 && L.length > 1; guard++) {
    const k = slots.indexOf(null); if (k < 0) break;
    L = statusFold(L, Math.min(k, L.length - 1)); slots = statusSlots(L, o);
  }
  // the smoke behind each side, as wide and deep as its icons
  let rx0 = W, ry1 = 0, lx1 = 0, ly0 = H, ly1 = 0;
  slots.forEach((s) => { if (!s) return; if (s.x < W / 2) { lx1 = Math.max(lx1, s.x + 16); ly0 = Math.min(ly0, s.y); ly1 = Math.max(ly1, s.y + 22); } else { rx0 = Math.min(rx0, s.x); ry1 = Math.max(ry1, s.y + 22); } });
  if (ry1) smokeU(W, 0, W - rx0 + 18, ry1 + 12, 0.6);
  if (ly1) smokeU(0, (ly0 + ly1) / 2, lx1 + 14, (ly1 - ly0) / 2 + 10, 0.6);
  const placed = [];
  L.forEach((b, k) => { const s = slots[k]; if (!s) return; statusWell(b, s.x, s.y, t); placed.push({ x: s.x, y: s.y, tip: b.tip, more: b.more || 0, group: b.group || 'aoj' }); });
  if (globalThis.__lnStatusDebug) globalThis.__lnStatusPlaced = placed.map((p) => ({ ...p }));
  return placed;
}

// ---------------------------------------------------------------- curio window (parchment card in the band)
// the curio's card. Its description (#125, Paweł: more readable) wraps to two lines instead of being cut at one, in the
// darkest umber ink on a smoothed band of the paper (the parchment's grain dithers between two tones and broke the
// letters). Returns the choices' row y, for the hit regions.
function curioWindow(st, t) {
  const x = 84, y = 4, w = 188, lines = wrapTiny(st.line, w - 12).slice(0, 2), h = 49 + lines.length * 8, by0 = y + 18 + lines.length * 8;
  shadowU(x, y, w, h, { k: 0.72, r: 6, dx: 3, dy: 4 });
  parchU(x, y, w, h, { v: 0.84, burn: 0.34, torn: 1 });
  // curled bottom-right corner
  for (let k = 0; k < 6; k++) for (let j = 0; j <= k; j++) putU(x + w - 6 + k, y + h - 1 - j, k === j ? 0.1 : 0.62 + 0.05 * j, M_UMBER);
  const T = st.title.toUpperCase();   // a long name (The Abbot, asleep on the tithe) drops the letter spacing to clear the close box
  text(T, x + 7, y + 6, 'silkb', P.u1, { ls: measure(T, 'silkb', 1) > w - 30 ? 0 : 1 });
  for (let i = x + 7; i < x + w - 23; i++) putU(i, y + 13, 0.36 + 0.08 * (GR(i, 3) - 0.5), M_UMBER);
  rectI(x + 5, y + 15, w - 10, lines.length * 8 + 1, P.u6);   // the paper's lightest tone, flat (no grain under the letters)
  lines.forEach((l, k) => text(l, x + 7, y + 17 + k * 8, 'tiny', P.u1));
  st.choices.forEach((c, k) => {
    const bx = x + 7 + k * 89, by = by0, bw = 85, bh = 20, focus = c.focus, pressed = c.pressed;
    shadowU(bx, by, bw, bh, { k: 0.45, r: 2, dx: 1, dy: 2 });
    if (pressed) plateU(bx, by, bw, bh, { mat: M_LOOT, top: 0.82, bot: 0.7, hi: 0.98, lo: 0.55 });
    else plateU(bx, by, bw, bh, { top: 0.36, bot: 0.17, hi: focus ? 0.6 : 0.62, lo: 0.08 });
    if (focus) frameI(bx, by, bw, bh, P.gold);
    let lx = bx + 5;
    if (c.icon === 'coin') { spr(lx + 1, by + 5, COIN, { a: P.void, b: P.void, c: P.void }); spr(lx, by + 4, COIN, { a: P.wine, b: P.gold, c: P.pale }); lx += 8; }
    if (c.icon === 'skull') { spr(lx + 1, by + 5, SKULL, { a: P.void }); spr(lx, by + 4, SKULL, { a: P.crimson }); lx += 8; }
    for (const [s, idx] of c.label) lx += text(s, lx, by + 4, 'tiny', pressed ? P.void : idx, pressed ? {} : { shadow: P.void });
    let sx = bx + 5; for (const [s, idx] of c.cost) sx += text(s, sx, by + 12, 'tiny', pressed ? P.u2 : idx, pressed ? {} : { shadow: P.void });
    if (focus && !pressed && Math.floor(t * 3) % 2 === 0) spr(bx - 5, by + 7, ARROW, { a: P.gold });
  });
  groove(x + 7, y + h - 9, w - 14, 5, st.timer, st.timer < 0.3 ? M_DANGER : M_UMBER, st.timer < 0.3 ? [1, 0.8] : [0.62, 0.44]);
  closeX(x + w - 5, y - 4);
  if (st.lit) frameI(x, y, w, h, P.gold);   // A2 (0.248.0): the party waits at it for your pick
  return by0;
}


// The party's bubble (#249; party-voices.md section 3): the town bubble's plate (a dark s1 fill, an s3 edge with cut corners,
// a 1 px tail, a soft drop shadow, popping open from its middle row in 0.1 s), bigger: the speaker's name in his class colour,
// then up to three lines of Tiny5 in moon. Over the speaker's HP bar, inside the battle area; never under the skill bar.
const PB_BOTTOM = 112;
function partyBubble(b) {
  let tw = measure(b.name, 'tiny'); for (const l of b.lines) tw = Math.max(tw, measure(l, 'tiny'));
  const w = tw + 9, h = 18 + 7 * (b.lines.length - 1) + 1;
  let x = Math.round(b.x - w / 2), y = PB_BOTTOM - h;
  x = Math.max(2, Math.min(BA_W - w - 2, x)); y = Math.max(BAND + 2, y);
  statusKeep(x - 1, y - 1, w + 4, h + 5);   // the status row never covers a bubble
  const open = Math.max(0, Math.min(1, b.age / 0.1)), hh = Math.max(3, Math.round(h * open)), y0 = y + Math.round((h - hh) / 2);
  shadowU(x, y0, w, hh, { k: 0.55, r: 2, dx: 1, dy: 2 });
  rectI(x + 1, y0, w - 2, hh, P.s3); rectI(x, y0 + 1, w, hh - 2, P.s3);
  rectI(x + 1, y0 + 1, w - 2, hh - 2, P.s1);
  if (open < 1) return;
  const tx = Math.max(x + 3, Math.min(x + w - 4, Math.round(b.x)));   // the tail points down at the speaker
  rectI(tx - 1, y + h - 1, 3, 1, P.s1); putI(tx - 2, y + h - 1, P.s3); putI(tx + 2, y + h - 1, P.s3);
  putI(tx - 1, y + h, P.s3); putI(tx, y + h, P.s1); putI(tx + 1, y + h, P.s3); putI(tx, y + h + 1, P.s3);
  text(b.name, x + 4, y + 3, 'tiny', P[LIVE_IDX[b.idx] || b.idx] ?? P.moon);
  b.lines.forEach((l, k) => text(l, x + 4, y + 11 + k * 7, 'tiny', P.moon));
}

/** The name over a friend's hero between fights (#249): small, in his class colour, over his HP bar. */
function friendTag(t) { const w = measure(t.name, 'tiny'); text(t.name, Math.round(t.x - w / 2), 111, 'tiny', t.down ? P.s4 : P[LIVE_IDX[t.idx] || t.idx] ?? P.moon, { shadow: P.void }); }

// ---------------------------------------------------------------- unit tags over the battle
function hpBar(cx, y, f, foe, drain) {   // drain (#375): the HP before a heavy hit; the lost chunk stays pale, then drains
  const crit = foe || f < 0.35;
  shadowU(cx - 11, y, 22, 4, { k: 0.5, r: 2, dx: 1, dy: 1 });
  groove(cx - 11, y, 22, 4, f, crit ? M_DANGER : M_MOSS, crit ? [1, 0.78] : [0.86, 0.64]);
  if (drain != null && drain > f) { const n0 = Math.round(20 * clamp(f)), n1 = Math.round(20 * clamp(drain)); for (let i = n0; i < n1; i++) for (let j = y + 1; j < y + 3; j++) putU(cx - 10 + i, j, 0.92, M_STONE); }
}
function markTag(cx, y, label, idx) {
  const w = measure(label, 'tiny') + 6, x = Math.round(cx - w / 2);
  statusKeep(x, y, w + 1, 10);
  shadowU(x, y, w, 9, { k: 0.5, r: 2, dx: 1, dy: 1 });
  plateU(x, y, w, 9, { mat: M_DUSK, top: 0.2, bot: 0.1, hi: 0.36, lo: 0.04, square: true });
  rectI(x, y + 8, w, 1, idx);
  text(label, x + 3, y + 2, 'tiny', idx, { shadow: P.void });
}
// an enemy's cast: just its name (Tiny5, crimson, void outline) and a thin cast bar under it, as wide as the name
function windup(cx, y, label, f, broke) {   // broke (#375, B2 #493): -1 the frozen frame of a Bash's contact (a moon crack at the fill line, the name in moon);
  // 0..1 after it: the bar breaks into 3 px shards that fly and fall keeping their crimson and dark track, the name's letters fall, both fade out through the dither
  const w = Math.max(24, measure(label, 'tiny')), x = Math.round(cx - w / 2), fw = Math.round(w * clamp(f));
  statusKeep(Math.min(x, Math.round(cx - measure(label, 'tiny') / 2)) - 1, y, Math.max(w, measure(label, 'tiny')) + 3, 13);
  if (broke == null || broke < 0) {
    text(label, Math.round(cx), y + 1, 'tiny', broke < 0 ? P.moon : P.crimson, { align: 'c', shadow: P.void });
    rectI(x - 1, y + 8, w + 2, 4, P.void); rectI(x, y + 9, w, 2, P.d1); rectI(x, y + 9, fw, 2, P.crimson);
    if (broke < 0) { const ck = x + fw; [[0, 7], [1, 8], [0, 9], [1, 10], [0, 11], [1, 12]].forEach(([dx, dy]) => putI(ck - 2 + dx, y + dy, P.moon)); putI(ck - 3, y + 8, P.moon); putI(ck, y + 11, P.moon); }
    return;
  }
  const tb = broke * 0.6, g = label.length * 7 + w;   // seconds since the contact; the pieces' own dice (no game RNG)
  const fade = (px, py, k) => BAYER8[((py & 7) << 3) | (px & 7)] < k;
  for (let i = 0; i * 3 < w + 2; i++) {
    const life = 0.55 + hash(i, g, 61) * 0.25; if (tb > life) continue;
    const k = tb / life, x0 = x - 1 + i * 3, vx = (x0 + 1.5 - cx) * 5 + (hash(i, g, 67) - 0.5) * 20, vy = -50 - hash(i, g, 71) * 55;
    const ox = x0 + vx * tb, oy = y + 8 + vy * tb + 160 * tb * tb;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) {
      const px = Math.round(ox + a), py = Math.round(oy + b), gi = x0 + a; if (fade(px, py, k)) continue;
      putI(px, py, b === 0 || b === 3 || gi < x || gi >= x + w ? P.void : gi < x + fw ? P.crimson : P.d1);
    }
  }
  let lx = Math.round(cx - measure(label, 'tiny') / 2);
  for (let i = 0; i < label.length; i++) {
    const ch = label[i], cw = measure(ch, 'tiny') + 1, life = 0.55 + hash(i, g, 73) * 0.2;
    if (ch !== ' ' && tb < life) {
      const k = tb / life, px = Math.round(lx + (hash(i, g, 79) - 0.5) * 36 * tb), py = Math.round(y + 1 + (-26 - hash(i, g, 83) * 24) * tb + 125 * tb * tb);
      if (!(k > 0.7 && BAYER8[((py & 7) << 3) | (px & 7)] < (k - 0.7) * 3)) text(ch, px, py, 'tiny', P.crimson, { shadow: P.void });
    }
    lx += cw;
  }
}
function floater(s, cx, y, idx, big) { text(s, cx, y, big ? 'silkb' : 'tiny', idx, { align: 'c', outline: P.void }); }

// ---------------------------------------------------------------- skill bar
// soft halo on the leather around a slot (answer = crimson, combo = gold)
function haloU(x, y, w, h, mat, a) {
  for (let j = y - 3; j < y + h + 3; j++) for (let i = x - 3; i < x + w + 3; i++) {
    const ex = Math.max(x - i - 0.5, i + 0.5 - (x + w), 0), ey = Math.max(y - j - 0.5, j + 0.5 - (y + h), 0), d = Math.hypot(ex, ey);
    if (d <= 0 || d >= 3) continue; putU(i, j, a * (1 - d / 3), mat);
  }
}
// What a well shows (#123, Paweł: hard to see what can be used): colour only when the skill can go off now. Locked
// (not bought), or between fights a skill that needs an enemy: the picture in the stone ramp (Moonwell's iron greys)
// and dim, the key dark, no frame, no glow. On cooldown or charging: the picture in stone at full value under the
// sweep and its seconds. st.off: { [key]: 'locked' | 'idle' }.
// #126: in true grayscale (the UI-only neutral greys, engine.js), not the stone ramp: stone is night blue, so the
// knight's steel skills looked the same usable or not. The lock sits at the same spot in every slot, the ultimate's too.
const OFF_K = 0.5, CD_K = 0.85, LOCK = ['.555.', '5...5', '44444', '45v54', '44444'], LOCK_INK = { 5: 'ash6', 4: 'ash5' };
const ASH = [P.void, P.ash1, P.ash2, P.ash3, P.ash4, P.ash5, P.ash6];
// the grey for a lightness: the nearest one for the icon's flat colours, ordered-dithered between the two nearest for
// the tile's textured backing (so its grain survives)
function ashAt(L, i, j, dither) {
  let k = 0; while (k < ASH.length - 1 && PAL_LAB[ASH[k + 1]][0] <= L) k++;
  if (k === ASH.length - 1) return ASH[k];
  const a = PAL_LAB[ASH[k]][0], f = (L - a) / (PAL_LAB[ASH[k + 1]][0] - a);
  return ASH[f > (dither ? BAYER8[((j & 7) << 3) | (i & 7)] : 0.5) ? k + 1 : k];
}
function greyU(x, y, w, h, k) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    if (i < 0 || j < 0 || i >= W || j >= H) continue;
    const p = j * W + i, idx = B.I[p];
    if (idx >= 0) putI(i, j, ashAt(PAL_LAB[idx][0] * k, i, j, false));
    else if (B.A[p]) {
      const v = clamp((B.V[p] + (B.X ? B.X[p] : 0)) * (B.G ? B.G[p] : 1)), R = RAMPS[B.M[p]] || RAMPS[0], q = ((v * 255) | 0) * 3;
      putI(i, j, ashAt(oklab(R[q], R[q + 1], R[q + 2])[0] * k, i, j, true));
    }
  }
}
function cdSweep(x, y, cd) {
  const n = Math.round(13 * cd.f);
  for (let j = 0; j < n; j++) for (let i = 0; i < 13; i++) if (((i + j) & 1) || j < n - 6) putI(x + 1 + i, y + 1 + j, P.void);
  if (cd.s !== '') text(String(cd.s), x + 8, y + 5, 'tiny', P.moon, { align: 'c', outline: P.void });
}
function skillSlot(x, y, sk, key, st, t, ult = false) {
  const w = 15, h = 18;
  if (ult) return ultSlot(x, y, sk, key, st, t);
  const off = st.off && st.off[key], cd = !off && st.cooldown && st.cooldown[key];
  const pulse = !off && st.answer === key ? 0.5 + 0.5 * Math.sin(t * 8) : 0, combo = !off && !cd && st.combo && st.combo.key === key;
  if (!off && st.answer === key) haloU(x, y, w, h, M_DANGER, 0.55 + 0.4 * pulse);
  if (combo) haloU(x, y, w, h, M_LOOT, 0.7);
  wellU(x, y, w, h, { v: off ? 0.08 : 0.14 });
  skillTile(x + 1, y + 1, 13, 16, SKILL_CLASS[sk]);
  sprite(x + 1, y + 1, SKILL_ICON[sk]);
  if (off) greyU(x + 1, y + 1, 13, 16, OFF_K);   // not now: grey and dim (#123)
  if (off === 'locked') sprite(x + 5, y + 4, LOCK, LOCK_INK);   // not bought: a lock
  else if (cd) { greyU(x + 1, y + 1, 13, 16, CD_K); cdSweep(x, y, cd); }   // not yet: grey under the sweep
  if (!off && st.answer === key && pulse > 0.5) frameI(x, y, w, h, P.crimson); else if (!off && st.answer === key) frameI(x, y, w, h, P.wine);
  if (combo) frameI(x, y, w, h, P.gold);
  rectI(x + 1, y + 13, 6, 5, P.void); text(key, x + 2, y + 13, 'tiny', off ? P.ash3 : cd ? P.u4 : P.u6);
  // autocast bought (tree.js): a loop mark on a void tab in the other corner; moss when on, dim when switched off (right-click)
  const ac = st.autocast && st.autocast[key];
  if (ac != null) { rectI(x + 7, y + 13, 7, 5, P.void); sprite(x + 8, y + 13, ['.mmm.', 'm...m', 'm..mm', '.mm..'], { m: ac && !off ? 'g6' : 'u3' }); }
  if (st.queued === key) { putI(x + w - 3, y + 1, P.pale); putI(x + w - 2, y + 1, P.pale); putI(x + w - 2, y + 2, P.pale); }
  if (combo) { const s = st.combo.label, cw = measure(s, 'tiny') + 4; shadowU(x + w - cw + 2, y - 5, cw, 8, { k: 0.5, r: 2, dx: 1, dy: 1 }); rectI(x + w - cw + 2, y - 5, cw, 8, P.void); rectI(x + w - cw + 3, y - 4, cw - 2, 6, P.gold); rectI(x + w - cw + 3, y - 4, cw - 2, 1, P.pale); text(s, x + w - cw + 4, y - 4, 'tiny', P.void); }
}
// the ultimate, always the third slot. Ready: gilded (a gold frame with pale corner studs, a gem set into the rail
// above it on a little gold crest, its key on a gold tab) and a warm glow that breathes. Charging: the same in copper,
// the picture grey under the sweep. Locked (needs 6 nodes in the tree) or, between fights, one that needs an enemy:
// the whole slot, crest and tab included, in dim stone with a lock and how many nodes are still missing (#123: it stood
// out at the start, when it can't be used at all)
function ultSlot(x, y, sk, key, st, t) {
  const w = 15, h = 18, u = (st.ult && st.ult[key]) || 'ready', locked = typeof u === 'object' && u.need;
  const off = locked || (st.off && st.off[key]), cd = !off && st.cooldown && st.cooldown[key], ready = !off && !cd && u === 'ready';
  if (ready) haloU(x, y, w, h, M_LOOT, 0.42 + 0.22 * Math.sin(t * 2.6));
  wellU(x, y, w, h, { v: off ? 0.08 : 0.14 });
  skillTile(x + 1, y + 1, 13, 16, SKILL_CLASS[sk]);
  sprite(x + 1, y + 1, SKILL_ICON[sk]);
  if (off) greyU(x + 1, y + 1, 13, 16, OFF_K);
  else if (cd) { greyU(x + 1, y + 1, 13, 16, CD_K); cdSweep(x, y, cd); }
  const fc = off ? P.ash2 : ready ? P.gold : P.copper, sc = off ? P.ash3 : ready ? P.pale : P.gold, tc = off ? P.ash4 : P.void;
  frameI(x - 1, y - 1, w + 2, h + 2, P.void); frameI(x, y, w, h, fc);
  for (const [cx, cy] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) putI(cx, cy, sc);
  // the crest: a peak over the slot's top edge with a gem in it
  const mx = x + (w >> 1);
  rectI(mx - 3, y - 1, 7, 1, fc); rectI(mx - 2, y - 2, 5, 1, fc); rectI(mx - 1, y - 3, 3, 1, fc); putI(mx, y - 4, sc);
  putI(mx, y - 2, off ? P.ash1 : P.crimson); putI(mx - 1, y - 1, P.void); putI(mx + 1, y - 1, P.void); putI(mx, y - 1, off ? P.ash2 : P.moon);
  // its key on a tab
  rectI(x + 1, y + 12, 7, 6, fc); rectI(x + 1, y + 12, 7, 1, sc); text(key, x + 2, y + 13, 'tiny', tc);
  if (locked) { sprite(x + 5, y + 4, LOCK, LOCK_INK); text(String(u.need), x + w - 2, y + 12, 'tiny', P.ash5, { align: 'r', outline: P.void }); }
}
// A slot that comes on a later night (stage layouts §4, Paweł 2026-12-18 19:14): an empty socket in its own place. The slot's well in
// the leather, darker inside, the broken halo (the world's emblem) pressed into it in the leather's own tone with a dark lip under it.
// No key tab, no frame, no hit (live.js draws none): it says something will go here and doesn't draw the eye. A placeholder Paweł redraws.
const SOCKET_HALO = ['..xxxx...', '.x.......', 'x.......x', 'x.......x', 'x.......x', 'x.......x', 'x.......x', '.x.....x.', '..xxxxx..'];   // a ring broken at the upper right (two pixels: at 9 px a wider gap reads as a letter)
function socketSlot(x, y) {
  wellU(x, y, 15, 18, { v: 0.09, mat: M_UMBER });
  const hx = x + 3, hy = y + 4, at = (i, j) => j >= 0 && j < 9 && i >= 0 && i < 9 && SOCKET_HALO[j][i] === 'x';
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
    if (at(i, j)) putU(hx + i, hy + j, 0.4, M_UMBER);
    else if (at(i, j - 1)) putU(hx + i, hy + j, 0.03, M_UMBER);   // the dark lip under the pressed line
  }
}
// carved pilaster between hero groups
function pilasterU(x, y0, y1) {
  for (let j = y0; j <= y1; j++) { putU(x - 1, j, 0.08); putU(x, j, 0.7 + 0.08 * (GR(x, j) - 0.5)); putU(x + 1, j, 0.32); putU(x + 2, j, 0.04); }
  bossU(x - 2, y0 - 2, 5); bossU(x - 2, y1 - 2, 5); bossU(x - 1, ((y0 + y1) >> 1) - 1, 4);
}
let BAR_BLOCK = null;   // the page's override: the whole bar blocked with this label (Hands busy, Eyes busy, She has the mouse)
function skillBar(st, t) {
  if (BAR_BLOCK) st = { ...st, blocked: BAR_BLOCK };
  const y0 = BAR_Y;
  // contact shadow onto the scene, carved rail, tooled leather
  for (let j = Math.max(0, y0 - 6); j < y0; j++) for (let i = 0; i < W; i++) B.G[j * W + i] *= 1 - 0.55 * ((j - y0 + 6) / 6) ** 2;
  leatherU(0, y0 + 4, W, BAR_H - 4, { v: 0.17, vig: 0.35 });
  for (let i = 0; i < W; i++) { const g = 0.06 * (GR(i, y0) - 0.5); putU(i, y0, 0.02); putU(i, y0 + 1, 0.86 + g); putU(i, y0 + 2, 0.52 + g); putU(i, y0 + 3, 0.14); }
  for (const rx of [3, W - 7]) bossU(rx, y0, 4);
  // four heroes, 76 px each (portrait, HP tube, two skills and the gilded ultimate), a carved pilaster between
  const gx = [6, 88, 170, 252];
  // groups follow the marching order (position 1 on the left); keys stay with the hero (positions.js)
  const order = st.order || [0, 1, 2, 3];
  if (st.fx) DOWN_FX_PAGE = st.fx;   // the game's timings (tuning's DOWN_FX)
  const dead = (n) => !!(st.down && st.down[HEROES[order[n]].id]);
  order.forEach((hi, n) => {
    const hero = HEROES[hi], x = gx[n], sel = st.selected === n, hp = st.hp[hi];
    // a hero down (#235): his group dies with him, over every other state (downed.js)
    if (dead(n)) {
      const dn = st.down[hero.id];
      downGroup(n, x, x + downShake(dn.deny), y0, hero, dn, st, t);
      if (n < HEROES.length - 1) pilasterU(x + 79, y0 + 7, y0 + 23);
      if (st.dropOn === n && typeof positionMarks === 'function') positionMarks(x, y0, hero.id, n, { dropOn: n }, t);
      if (typeof zoneMark === 'function') zoneMark(x, y0, hero.id, st);   // grey: no bonus while he is down (#318)
      return;
    }
    portrait(hero.id, x, y0 + 3, { selected: sel, downed: hp <= 0 });
    if (st.hang && st.hang[hero.id]) hangMarks(x, y0 + 3, st.hang[hero.id], t);   // K2 (#377): Hanging on
    // vertical HP tube beside the portrait
    const crit = hp < 0.35, hh = Math.round(21 * clamp(hp));
    for (let j = y0 + 3; j < y0 + 26; j++) for (let i = x + 22; i < x + 26; i++) {
      if (i === x + 22 || j === y0 + 3) { putU(i, j, 0, M_DUSK); continue; }
      if (i === x + 25 || j === y0 + 25) { putU(i, j, 0.36); continue; }
      const filled = j >= y0 + 4 + 21 - hh;
      putU(i, j, filled ? (i === x + 23 ? (crit ? 1 : 0.88) : (crit ? 0.78 : 0.64)) : 0.07, filled ? (crit ? M_DANGER : M_MOSS) : M_DUSK);
    }
    hero.skills.forEach((sk, k) => (st.sockets && st.sockets[hero.id] && st.sockets[hero.id][k] ? socketSlot(x + 28 + k * 16, y0 + 6) : skillSlot(x + 28 + k * 16, y0 + 6, sk, hero.keys[k], st, t, k === 2)));   // a slot not on tonight is an empty socket in its place (stage layouts §4)
    if (n < HEROES.length - 1) pilasterU(x + 79, y0 + 7, y0 + 23);
    if (typeof positionMarks === 'function') positionMarks(x, y0, hero.id, n, st, t);
    if (typeof zoneMark === 'function') zoneMark(x, y0, hero.id, st);   // front or back (#318)
    if (st.rise && st.rise[hero.id] != null) riseOver(n, x, x, y0, hero, st.rise[hero.id], st, t);   // back on his feet (#235)
  });
  if (st.blocked) {
    // the whole bar blocked, but never a dead hero's group (#235): its plate sits over the longest run of the living
    const span = (n) => [gx[n] - 3, gx[n] + 79];
    for (let j = y0 + 4; j < y0 + BAR_H; j++) for (let i = 0; i < W; i++) if ((i + j) & 1 && !order.some((_, n) => dead(n) && i >= span(n)[0] && i < span(n)[1])) putI(i, j, P.void);
    let best = null, run = null;
    for (let n = 0; n <= order.length; n++) {
      if (n < order.length && !dead(n)) run = run ? [run[0], n] : [n, n];
      else if (run) { if (!best || run[1] - run[0] > best[1] - best[0]) best = run; run = null; }
    }
    const cx = best && order.some((_, n) => dead(n)) ? (gx[best[0]] + gx[best[1]] + 76) >> 1 : W >> 1;
    const w = measure(st.blocked, 'silkb', 1) + 12, bx = clamp(cx - (w >> 1), 2, W - w - 2);
    shadowU(bx, y0 + 8, w, 12); plateU(bx, y0 + 8, w, 12, { top: 0.4, bot: 0.22 });
    text(st.blocked, bx + (w >> 1), y0 + 11, 'silkb', P.u6, { align: 'c', ls: 1, shadow: P.void });
    order.forEach((hi, n) => { if (dead(n)) { const dn = st.down[HEROES[hi].id]; CLIP = [gx[n] - 3, y0, gx[n] + 75, y0 + BAR_H]; downGroup(n, gx[n], gx[n] + downShake(dn.deny), y0, HEROES[hi], dn, st, t); CLIP = null; } });   // a plate too wide for the living: the dead stay on top
  }
}

// ---------------------------------------------------------------- Souls (they replace scraps everywhere)
// a soul: a small pale wisp with an arcane rim, 5 x 6; numbers next to it in bone
const SOUL = ['..X..', '.XM..', '.XMX.', 'XMMMX', 'XMMMX', '.XXX.'];
function soulGlyph(x, y, dim) { sprite(x, y, SOUL, dim ? { X: 'u3', M: 'u4' } : null); }
// footer: gold · Souls on the left, the record on the right
// the tooltips of Flow, gold, Souls and the record come from the game (render/tips.ts, #222)
function footerMoney(X0, PW, st, hit) {
  const fh = st.trash ? 13 : 11, ty = H - (st.trash ? 8 : 7);   // the bag panels' footer is 2 px taller: the trash can stands in it (#148)
  for (let j = H - fh; j < H; j++) for (let i = X0; i < X0 + PW; i++) putU(i, j, j === H - fh ? 0.02 : j === H - fh + 1 ? 0.62 : lerp(0.34, 0.18, (j - H + fh - 2) / (fh - 3)) + 0.05 * (GR(i, j) - 0.5));
  // the gold counter (#219): in a run it counts the run's gold too, its part unbanked (dashed under it, as the bag's
  // unbanked items are); a pile landing makes it swell and shine
  const bump = st.goldBump || 0, gx = X0 + 4, gw = measure(st.gold + ' g', 'tiny');
  let fx = gx; fx += text(st.gold + ' g', fx, ty - (bump > 0.5 ? 1 : 0), 'tiny', bump > 0.3 ? P.pale : P.gold, { shadow: P.void });
  if (st.goldRun > 0) for (let i = 0; i < gw - 4; i += 3) { putI(gx + i, ty + 6, P.gold); putI(gx + i + 1, ty + 6, P.gold); }
  if (bump > 0) { const k = 1 - bump, sx = gx + Math.round(gw * k), sy = ty - 2 + Math.round(Math.sin(k * 6) * 1); putI(sx, sy, P.moon); putI(sx - 1, sy + 1, P.pale); putI(sx + 1, sy + 1, P.pale); putI(sx, sy + 2, P.pale); }   // a glint running over it
  if (hit) panelHit(gx - 1, ty - 2, gw + 2, 10, '', '', st.goldTip || '');
  fx += text(' · ', fx, ty, 'tiny', P.u4);
  soulGlyph(fx, ty - 1); const sw = text(String(st.souls ?? st.scraps), fx + 7, ty, 'tiny', P.u6, { shadow: P.void });
  if (hit) panelHit(fx - 1, ty - 2, sw + 10, 9, '', '', st.soulsTip || '');   // the live panel: the Souls counter's tooltip (#196)
  const rw = text('record ' + st.record, X0 + PW - (st.trash ? 19 : 4), ty, 'tiny', P.u5, { align: 'r', shadow: P.void });
  if (hit && st.recordTip) panelHit(X0 + PW - (st.trash ? 19 : 4) - rw - 1, ty - 2, rw + 2, 9, '', '', st.recordTip);
}
// ---------------------------------------------------------------- side panel (140 x 232)
const RAR_MAT = { common: [M_UMBER, 0.22], uncommon: [M_MOSS, 0.3], rare: [M_STONE, 0.32], epic: [M_MAGIC, 0.36], legendary: [M_LOOT, 0.5], ascendant: [M_ASC, 0.72] };
let CELL_T = 0;   // the live screen's clock, for a cell that moves (the Ascendant glint)
// the bag's class dim (#435): pat ('#' = void) tiled from the cell's top left over the inside of the rarity frame; the frame's
// four inner corner pixels are the frame's and stay. Everything after this (the lock, the fresh outline, the ▲, the run's ring,
// the selection, the red ring) draws over it at full strength.
function classDim(x, y, pat) {
  const ph = pat.length;
  for (let j = 1; j < 20; j++) for (let i = 1; i < 20; i++) {
    if ((i === 1 || i === 19) && (j === 1 || j === 19)) continue;
    const row = pat[j % ph];
    if (row[i % row.length] === '#') putI(x + i, y + j, P.void);
  }
}
function itemCell(x, y, it, o = {}) {
  const s = 21;
  wellU(x, y, s, s, { v: 0.12 });
  if (o.locked) { sprite(x + 7, y + 6, ['..333..', '.3...3.', '.3...3.', '2222222', '2333332', '233v332', '2222222']); return; }
  if (!it) { if (o.ghost) sprite(x + 4, y + 4, ITEM[o.ghost].map((r) => r.replace(/[^.]/g, (c) => (c === '.' ? '.' : '2')))); return; }
  // rarity light pooling up from the bottom of the slot
  const [rm, ra] = RAR_MAT[it.r] || RAR_MAT.common;
  for (let j = y + 2; j < y + s - 1; j++) for (let i = x + 2; i < x + s - 1; i++) {
    const q = (j - y) / s, cxd = Math.abs(i + 0.5 - x - s / 2) / (s / 2), g = ra * clamp(q * q * 1.25 - cxd * cxd * 0.35);
    if (g > 0.03) putU(i, j, g, rm);
  }
  const rc = P[RARITY[it.r]];
  frameI(x, y, s, s, rc); putI(x + 1, y + 1, rc); putI(x + s - 2, y + 1, rc); putI(x + 1, y + s - 2, rc); putI(x + s - 2, y + s - 2, rc);
  icon(it.icon, x + 4 + (o.dx || 0), y + 3);   // o.dx: the item shaking in its square (class gear on the wrong hero, #113)
  if (it.pow != null) text(String(it.pow), x + s - 2, y + s - 7, 'tiny', P[RARITY_TEXT[it.r]], { align: 'r', outline: P.void });
  if (it.r === 'ascendant') {   // E1: an ice line inside the white frame; every 2 s a glint crosses the cell, corner to corner
    frameI(x + 1, y + 1, s - 2, s - 2, P.ascI);
    const k = (CELL_T % 2) / 0.45;
    if (k < 1) { const gx = x + 2 + Math.round(k * (s - 5)), gy = y + 2 + Math.round(k * (s - 5)); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) putI(gx + dx, gy + dy, P.ascW); if (k > 0.25 && k < 0.75) for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) putI(gx + dx, gy + dy, P.ascW); }
  }
  if (it.dim) classDim(x, y, it.dim);   // the selected hero can't wear it (#435): the floor, icon and number go under the void
  if (it.lock) sprite(x + 2, y + s - 7, ['.3.', '3.3', '222', '222']);
  if (o.isNew) { frameI(x - 1, y - 1, s + 2, s + 2, P.pale); frameI(x, y, s, s, P.gold); }   // fresh item: the outline only, no NEW label (#116)
}

// K2 (#377), Hanging on, on his portrait (placeholder, Paweł redraws): one crimson pip per hit left along the art's foot, a broken one an
// empty socket (a moon crack across it for 0.3 s after it breaks); the ring pulses crimson, faster with no pips left (the next hit downs him).
function hangMarks(x, y, hg, t) {
  if (typeof liveHit === 'function' && hg.tip) liveHit(x + 1, y + 1, 20, 22, '', '', hg.tip);   // its tooltip
  const fast = hg.pips <= 0, on = Math.floor(t * (fast ? 8 : 3)) & 1;
  if (on) for (let j = y + 1; j < y + 23; j++) for (let i = x + 1; i < x + 21; i++) if (Math.min(i - x - 1, x + 20 - i, j - y - 1, y + 22 - j) === 0) putI(i, j, P.crimson);
  const n = hg.max, w = n * 4 - 1, x0 = x + 2 + Math.floor((18 - w) / 2), py = y + 17;
  for (let k = 0; k < n; k++) {
    const px = x0 + k * 4, full = k < hg.pips;
    for (let j = py - 1; j < py + 4; j++) for (let i = px - 1; i < px + 4; i++) putI(i, j, P.void);
    for (let j = py; j < py + 3; j++) for (let i = px; i < px + 3; i++) putI(i, j, full ? P.crimson : P.s2);
    if (!full && k === hg.pips && hg.broke != null && hg.broke < 0.3) { putI(px, py, P.moon); putI(px + 1, py + 1, P.moon); putI(px + 2, py + 2, P.moon); putI(px + 2, py, P.moon); putI(px, py + 2, P.moon); }
  }
}
