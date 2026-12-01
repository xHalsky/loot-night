// ===========================================================================
// Ravenhold as an isometric diorama (#230; docs/design/town-iso.md): the frame. The static diorama (isotown.js,
// isobuild.js) is built once and cached, rebuilt only when a plot's level changes; every frame goes on top: smoke,
// sparks, rain, a few of today's walkers (the crowd is its own task), the hover halo round the building's own pixels,
// the trade signs, the name on hover, the cathedral's plaque always, "Ravenhold", the tooltip docked in the bottom
// corner on the hovered building's side, the cathedral's doors opening (#210) and the run end card (#225).
// ===========================================================================
let ISO_LAYER = null, ISO_KEY = '';
/** The static layer for these plot levels ({ training, inn, library, treasury }); null: the mockup's own. */
function isoLayer(levels) {
  const key = levels ? JSON.stringify(levels) : '-';
  if (ISO_LAYER && ISO_KEY === key) return ISO_LAYER;
  if (levels) for (const sp of C_SPOTS) if (sp.kind === 'plot') sp.lv = levels[sp.id] | 0;
  setRes(BA_W, GS_H);
  TLIGHTS.length = 0; CHIMS.length = 0;
  const L = mkBuf(BA_W, GS_H, true); clearFrame(L); bind(L); CLIP = null; MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0; OX = 0; OY = 0;
  L.BT = new Uint8Array(BA_W * GS_H);
  L.spots = buildC(L) || [];
  DXV = 0;
  bakeLM(L);
  // a building's tag stays on its own lot (with its pavement and its height): a stray pixel the layer tagged far from
  // it would make the building answer there
  for (const sp of C_SPOTS) {
    if (!sp.lot) continue;
    const k = isoTag(sp.id), [i0, j0] = sp.lot, left = i0 === 8, di = left ? 27 : 19, dj = left ? 19 : 27;
    const cs = [isoP(i0, j0), isoP(i0 + di, j0), isoP(i0, j0 + dj), isoP(i0 + di, j0 + dj)];
    const x0 = Math.min(...cs.map((c) => c[0])) - 4, x1 = Math.max(...cs.map((c) => c[0])) + 4, y0 = Math.min(...cs.map((c) => c[1])) - 90, y1 = Math.max(...cs.map((c) => c[1])) + 4;
    for (let y = 0; y < GS_H; y++) for (let x = 0; x < BA_W; x++) { const i = y * BA_W + x; if (L.BT[i] === k && (x < x0 || x > x1 || y < y0 || y > y1)) L.BT[i] = 0; }
  }
  // each building's box round its own pixels (its tag), for the hit regions: the click and the hover test the tag
  L.box = {};
  for (let y = 0; y < GS_H; y++) for (let x = 0; x < BA_W; x++) {
    const k = L.BT[y * BA_W + x]; if (!k) continue;
    const b = L.box[k] || (L.box[k] = [x, y, x, y]); if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
  }
  ISO_LAYER = L; ISO_KEY = key;
  return L;
}
/** The spot's tag in the layer: the order of C_SPOTS from 1 (the cathedral is 9, its whole mass). */
const isoTag = (id) => C_SPOTS.findIndex((s) => s.id === id) + 1;

// ---- the crowd (#231; docs/design/town-crowd.md, direction B), placed from the town's own data (isotown.js:
// isoWalkable, ISO_STREETS, ISO_PLACES): townsfolk by density on the walkable ground, walking the streets or standing
// at the doors and the square; players running the streets (3x the pace, a hop now and then), waiting at the gate,
// dancing in the square, one walking up into the great door every 7 s. People are drawn after the rain, sorted by
// i + j, hidden where the depth map says something nearer stands, then the actor pass; then the UI.
const CROWD_PX = 120;   // walkable ground (px) a townsperson (the spec's start)
// a route along a polyline of the street graph: [i, j] at fraction q (an open one goes out and back)
function isoRoute(pts) {
  const closed = pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1], seg = [];
  let L = 0; for (let k = 0; k < pts.length - 1; k++) { const d = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); seg.push(d); L += d; }
  return { pts, seg, L, closed };
}
function routeAt(R, q) {
  q = ((q % 1) + 1) % 1; let u = q, back = false;
  if (!R.closed) { back = q >= 0.5; u = back ? 2 - q * 2 : q * 2; }
  let d = u * R.L;
  for (let k = 0; k < R.seg.length; k++) {
    if (d <= R.seg[k] || k === R.seg.length - 1) { const f = Math.min(1, d / R.seg[k]), a = R.pts[k], b = R.pts[k + 1], i = a[0] + (b[0] - a[0]) * f, j = a[1] + (b[1] - a[1]) * f, dx = (b[0] - a[0]) - (b[1] - a[1]); return [i, j, (back ? -1 : 1) * (dx >= 0 ? 1 : -1)]; }
    d -= R.seg[k];
  }
  return [R.pts[0][0], R.pts[0][1], 1];
}
let CROWD_CAST = null;
/** The crowd's cast, from the town's data: how many townsfolk the walkable ground holds, who walks which street. */
function crowdCast() {
  if (CROWD_CAST) return CROWD_CAST;
  let area = 0;
  for (let y = 0; y < GS_H; y++) for (let x = 0; x < BA_W; x++) { const [i, j] = isoInv(x + 0.5, y + 0.5); if (isoWalkable(i, j)) area++; }
  const routes = ISO_STREETS.map(isoRoute), PXU = 1.79;   // px along a street per world unit
  const idle = [...ISO_PLACES.guards.map(([i, j]) => [i, j, 'guard']), [...ISO_PLACES.doors.forge, 'smith'], [...ISO_PLACES.square[0], 'bard'],
    ...Object.entries(ISO_PLACES.doors).filter(([id]) => id !== 'forge').map(([, [i, j]], k) => [i + (k % 2 ? 0.5 : -0.5), j + (k % 2 ? -1.5 : 1.5), ['folkB', 'folkC', 'folkA', 'folkD', 'priest', 'folkA', 'folkB'][k]]),
    ...ISO_PLACES.square.slice(1).map(([i, j], k) => [i + 2, j - 2, ['folkA', 'kid', 'folkC', 'folkD'][k]])].filter(([i, j]) => isoWalkable(i, j));
  const n = Math.max(0, Math.round(area / CROWD_PX) - idle.length), kinds = ['folkA', 'folkB', 'folkC', 'folkD', 'folkA', 'folkB', 'priest', 'folkC', 'kid', 'folkD'];
  const walkers = Array.from({ length: n }, (_, k) => {
    const r = k % routes.length, R = routes[r], lane = (Math.floor(k / routes.length) % 3 - 1) * 1.4;   // side by side on a street
    return { k, kind: kinds[k % kinds.length], R, lane, off: hash(k, 1, 231), sp: (2 + 1.5 * hash(k, 2, 231)) / (R.L * PXU * (R.closed ? 1 : 2)), lantern: k % 6 === 2, crate: k % 9 === 4 };
  });
  const RUN = [0, 1, 5, 4, 6, 9, 11];   // the players run the lanes, round the square's edge and the saint, across it
  const runners = PLAYERS.filter((p) => p.gate == null && !p.dance).map((p, k) => { const R = routes[RUN[k % RUN.length]]; return { p, R, off: hash(k, 3, 231), sp: (6.5 + 2 * hash(k, 4, 231)) / (R.L * PXU * (R.closed ? 1 : 2)), k }; });
  CROWD_CAST = { area, walkers, idle, runners };
  return CROWD_CAST;
}
// the chat (§2): one bubble at most, a random player (never the same twice in a row), a random line (none again until
// the list is used up), 2.2 s + 0.08 s a character (2.6 to 4.4), then 1.2 to 3.4 s of nothing; on real time
const CHAT = { cur: null, next: 1.5, last: null, used: new Set(), log: [] };   // log: the last lines said (the tests read it)
function chatPick(t, heads, taken) {
  if (CHAT.cur && t >= CHAT.cur.e) { CHAT.cur = null; CHAT.next = t + 1.2 + Math.random() * 2.2; }
  if (CHAT.cur || t < CHAT.next) return;
  if (CHAT.used.size >= MMO_LINES.length) CHAT.used.clear();
  const free = MMO_LINES.filter((l) => !CHAT.used.has(l)), line = free[Math.floor(Math.random() * free.length)];
  const dur = Math.max(2.6, Math.min(4.4, 2.2 + 0.08 * line.length));
  // who can say it: a player on screen, his body showing, not on the portal steps, not the last to speak, with room
  // for the bubble clear of the signs, the plaque, the hovered building and the tooltip
  const can = heads.filter((h) => h.vis && !h.steps && h.until >= dur && h.p !== CHAT.last && !taken.some((q) => overlap(bubbleRect(h.x, h.y - 6, line, h.p), q)));
  if (!can.length) return;   // nobody can now: try again next frame
  const h = can[Math.floor(Math.random() * can.length)];
  CHAT.used.add(line);
  CHAT.cur = { p: h.p, line, s: t, e: t + dur }; CHAT.last = h.p;
  CHAT.log.push(CHAT.cur); if (CHAT.log.length > 200) CHAT.log.shift();
}
const overlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
/** Everyone on the map at time t, sorted by i + j (nearest last): townsfolk walking and standing, the players. */
function crowdPeople(t) {
  const C = crowdCast(), people = [];
  for (const w of C.walkers) {
    let [i, j, f] = routeAt(w.R, w.off + t * w.sp);
    const a = w.R.pts[0], b = w.R.pts[1], di = a[0] === b[0] ? w.lane : 0, dj = a[1] === b[1] ? w.lane : 0;   // side by side on a straight street
    if (isoWalkable(i + di, j + dj)) { i += di; j += dj; }
    people.push({ i, j, f, walk: 1 + w.k * 0.3, K: NPC[w.kind], o: { lantern: w.lantern, crate: w.crate } });
  }
  for (const [i, j, kind] of C.idle) people.push({ i, j, f: i > j ? -1 : 1, walk: 0, K: NPC[kind], o: {} });
  for (const r of C.runners) {
    const [i, j, f] = routeAt(r.R, r.off + t * r.sp), hq = (t * 0.27 + r.k * 0.37) % 1;
    people.push({ i, j, f, walk: 1 + r.k, dy: hq < 0.07 ? -Math.round(Math.sin(hq / 0.07 * Math.PI) * 4) : 0, player: r.p });
  }
  for (const p of PLAYERS) {
    if (p.gate != null) { const [i, j] = ISO_PLACES.gate[p.gate]; let dy = 0; if (p.hop) { const hq = (t * p.hop + p.gate * 0.13) % 1; if (hq < 0.16) dy = -Math.round(Math.sin(hq / 0.16 * Math.PI) * 3); } people.push({ i, j, f: i > j ? -1 : 1, walk: 0, dy, player: p }); }
    if (p.dance) { const [i, j] = ISO_PLACES.square[0]; people.push({ i: i + 1.5, j: j - 1.5, f: Math.floor(t * 2.5) % 2 ? 1 : -1, walk: 0, dy: Math.floor(t * 5) % 2 ? -1 : 0, player: p }); }
  }
  // the portal runner, every 7 s: up the forecourt (0 to 0.6), up the steps (to 0.8), gone into the door (to 0.92)
  { const q = (t % 7) / 7, [A, B, D] = ISO_PLACES.run;
    if (q < 0.92) {
      const up = q >= 0.6, u = up ? Math.min(1, (q - 0.6) / 0.2) : q / 0.6, P0 = up ? B : A, P1 = up ? D : B;
      people.push({ i: P0[0] + (P1[0] - P0[0]) * u, j: P0[1] + (P1[1] - P0[1]) * u, f: P1[0] - P0[0] - (P1[1] - P0[1]) >= 0 ? 1 : -1, walk: q < 0.8 ? 1 : 0, player: PORTAL_RUNNER, z: up ? u * ISO_PLACES.stepsZ : 0, steps: up, fade: q < 0.8 ? 1 : 1 - (q - 0.8) / 0.12, until: Math.max(0, 0.6 * 7 - (t % 7)) });   // until: how long before he is on the steps (he may not start a line he cannot finish)
    } }
  return people.sort((a, b) => a.i + a.j - (b.i + b.j));
}
/** The people, after the rain and before the actor pass: returns the players' heads for the names and the bubble. */
function townCrowd(F, t, lights, L) {
  const heads = [];
  for (const pe of crowdPeople(t)) {
    const [x0, y0] = isoP(pe.i, pe.j, pe.z || 0), x = Math.round(x0), y = Math.round(y0), d = pe.i + pe.j;
    if (x < 2 || y < 14 || x >= W - 4 || y >= H) continue;
    const vis = !(L.DEP[(y - 6) * W + x] > d + 2);   // the body's middle shows (a lantern hidden behind a house lights nothing)
    PUT_DEP = L.DEP; PUT_D = d + 2; PUT_FADE = pe.fade ?? 1;   // hidden where something nearer stands; the runner dissolving into the door
    if (!pe.steps) mulEllipse(x + 0.5, y + 0.8, pe.player ? 4 : 3, 1.3, pe.player ? 0.7 : 0.55);
    TAG = pe.player ? 50 : 40;
    if (pe.player) playerFig(x, y + (pe.dy || 0), pe.player, t, pe.walk, pe.f, 'big'); else npcB(x, y, pe.K, t, pe.walk, pe.f, vis ? { ...pe.o, lights } : pe.o);
    TAG = 0; PUT_DEP = null; PUT_FADE = 1;
    if (pe.player && (pe.fade ?? 1) > 0.5) {
      heads.push({ p: pe.player, x: x + 1, y: y - 11 + (pe.dy || 0), foot: y, vis, steps: !!pe.steps, until: pe.until ?? 1e9 });
      if (vis) lights.push(playerLight(x, y, pe.player, true, 0.5));
    }
  }
  return heads;
}
/** The names (nearest the viewer first; one that would overlap a name, a sign, the hovered building or the tooltip
 *  waits) and the bubble (never over a sign or the tooltip). */
function crowdUI(t, heads0, taken, ui) {
  const under = (h) => ui.some((q) => h.x >= q[0] && h.x < q[0] + q[2] && h.y + 6 >= q[1] && h.y + 6 < q[1] + q[3]);   // a body under a sign, the plaque or the tooltip
  const heads = heads0.map((h) => (h.vis && under(h) ? { ...h, vis: false } : h));
  chatPick(t, heads, taken);
  // the bubble stays with its speaker while he is on screen (over a house he walks behind, as in the game it mocks);
  // it only hides while it would cover a sign, the plaque, the hovered building or the tooltip
  const c = CHAT.cur, spk = c ? heads.find((h) => h.p === c.p) : null;
  if (c && !spk) { c.e = Math.min(c.e, t); c.cut = true; }   // he left the screen (the portal runner, into the door)
  let bub = null;
  if (spk) { const r = bubbleRect(spk.x, spk.y - 6, c.line, spk.p); if (!taken.some((q) => overlap(r, q))) bub = r; }
  const used = taken.slice(); if (bub) used.push(bub);
  // the names: nearest the viewer first; one that would overlap a name, a sign, the hovered building, the tooltip or
  // the bubble waits; none for a hidden body or for the one speaking
  heads.filter((h) => h.vis && !(spk && h === spk)).sort((a, b) => b.foot - a.foot).forEach((h) => {
    const w = (h.p.tagW ??= measure(h.p.name, 'tiny') + 2), r = [h.x - w / 2, h.y - 7, w, 8];
    if (used.some((q) => overlap(r, q))) return;
    used.push(r); nameTag(h.x, h.y, h.p);
  });
  if (bub) chatBubble(spk.x, spk.y - 6, c.line, 'B', spk.p, t - c.s);
}

// the tooltip's lines: the game's own words (#222), as the 0.150 town gave them (town.js SPOTS and BUILD)
function isoTipLines(id, st) {
  const sp = SPOTS.find((s) => s.id === id); if (!sp) return [];
  const lines = [];
  if (sp.kind === 'plot') {
    const b = BUILD[id], lv = st.levels?.[id] | 0, says = st.build?.[id]?.says, fx = (l) => (says ? says[l] : b.fx(l));
    lines.push([lv ? `Level ${lv}: ${fx(lv)}.` : 'Empty plot. Build here for good.', P.u5]);
    if (lv < 3) { const [g, sc] = b.cost[lv]; lines.push([`${lv ? 'Upgrade' : 'Build'}: ${fx(lv + 1)}.`, P.u6]); lines.push([`${g} gold and ${sc} Souls, ${st.mins?.build ?? 15} min of tonight`, g <= (st.gold ?? 0) && sc <= (st.souls ?? 0) ? P.gold : P.d6]); }
    lines.push(['Click: its row in the panel on the right.', P.u4]);
  } else for (const l of sp.lines || [sp.line]) lines.push([l.replace('{travel}', String(st.mins?.travel ?? 15)), P.u6]);
  return lines;
}

// the cathedral's great door opening (#210): the two leaves swing in on crimson dark, the gap's glow growing
function isoDoors(open, t, lights) {
  const D = C_DOOR; if (!D) return;
  const { cx, yb, dw, spring } = D, r = dw * 1.7;
  const inArch = (x, y) => { if (Math.abs(x + 0.5 - cx) > dw - 1) return false; if (y >= spring) return true; const ox = x + 0.5 < cx ? cx + dw - r : cx - dw + r; return Math.hypot(x + 0.5 - ox, y + 0.5 - spring) <= r - 1; };
  for (let y = spring - 9; y < yb; y++) for (let x = Math.floor(cx - dw); x <= Math.ceil(cx + dw); x++) {
    if (!inArch(x, y)) continue;
    const d = Math.abs(x + 0.5 - cx) / dw, lw = 1 - open * 0.82;   // each leaf turned in: narrower from its jamb
    if (d > 1 - lw * 0.9) put(x, y, (0.3 - 0.18 * open) + (y % 7 === 0 ? 0.1 : 0), M_UMBER, 0);   // the leaf, darker as it turns
    else put(x, y, 0.1 + 0.6 * open * (1 - 0.6 * d) * (0.85 + 0.15 * Math.sin(t * 9 + y)), M_DANGER, 1);   // the crimson dark inside
  }
  lights.push({ x: cx, y: yb - 8, r: 40 + 40 * open, i: 0.6 + 1.6 * open, c: CRIMSONC });
}

// the frame over the cached diorama
function isoFrame(F, t, lights, L, o) {
  for (let k = 0; k < CHIMS.length; k++) if (k % 2 === 0 || C_SPARK.some((c) => c[0] === CHIMS[k][0])) smoke(CHIMS[k][0], CHIMS[k][1], t, k, 12);
  for (const [sx, sy] of C_SPARK) for (let k = 0; k < 7; k++) { const q = (t * 0.7 + k / 7) % 1, x = sx + Math.round(Math.sin(k * 3 + t * 4) * 2 + q * 4), y = sy - Math.round(q * 20); put(x, y, 1 - q * 0.4, M_LOOT, 1); }
  const gate = o.live?.gate;
  if (gate != null) isoDoors(Math.min(1, gate / 0.95) ** 0.8, t, lights);
  let heads = [];
  if (!o.noLife) {
    rainFx(F, t, 140, (x, y) => { const [i, j] = isoInv(x, y); return cZone(i, j) >= 1 && cZone(i, j) <= 3; });
    heads = townCrowd(F, t, lights, L);   // the people after the rain (#231)
  }
  outline(F);   // the actor pass: the people's outline, rim and lift
  if (o.noUI) return;
  // the hovered building: its halo, its name over its sign; every building's sign; the cathedral's plaque
  const hot = o.hover ?? null, hk = hot ? isoTag(hot) : 0;
  if (hk) halo(L, hk, t, hot === 'portal' ? M_DANGER : M_LOOT);
  if (hot === 'portal') lights.push({ x: 167, y: 40, r: 60, i: 0.3 + 0.12 * Math.sin(t * 2.6), c: CRIMSONC });
  ISO_SIGNS.length = 0;
  for (const sp of C_SPOTS) {
    if (sp.kind === 'gate') { const p = isoP(32, 32, 0), [px, pw] = plaque(sp.name, p[0], p[1] + 3, { hot: hot === 'portal', red: true }); ISO_SIGNS.push(['portal', px, p[1] + 3, pw, 8]); continue; }
    if (!sp.top) continue;
    const plot = sp.kind === 'plot', plan = plot && !sp.lv, [tx, ty] = sp.top, x = Math.round(tx - 5), y = Math.round(ty - 12), on = sp.id === hot;
    shadowU(x, y, 11, 11, { k: 0.5, r: 2, dx: 1, dy: 2 });
    rectI(x, y, 11, 11, P.void); rectI(x + 1, y + 1, 9, 9, on ? P.u4 : plan ? P.u5 : P.u2); rectI(x + 1, y + 1, 9, 1, on ? P.u6 : P.u3);
    sprite(x + 2, y + 2, MARK[sp.mark], plan ? { O: 'u2', Y: 'u3', X: 'u3', M: 'u2', u: 'u3' } : { O: on ? 'moon' : 'u6', Y: 'gold', X: 'arcane', M: 'moon', u: 'u4' });
    putI(x + 5, y + 11, P.void); putI(x + 5, y + 12, P.void);
    if (plot) for (let k = 0; k < 3; k++) { putI(x + 1 + k * 3, y + 13, P.void); putI(x + 2 + k * 3, y + 13, k < sp.lv ? P.gold : P.u2); putI(x + 3 + k * 3, y + 13, P.void); }
    ISO_SIGNS.push([sp.id, x - 1, y - 1, 13, 16]);
    if (on) plaque(sp.name, tx, y - 10, { hot: true, pips: plot ? sp.lv : null });
  }
  text('Ravenhold', 4, 3, 'tiny', P.u6, { shadow: P.void });
  const hs = C_SPOTS[hk - 1];
  let tip = null;
  if (hs && !o.noTip) {
    const st0 = o.live || {}, ln = isoTipLines(hs.id, st0), tw0 = Math.max(measure(hs.name.toUpperCase(), 'silkb', 1), ...ln.map(([l]) => measure(l, 'tiny'))) + 14, th0 = 16 + ln.length * 7;
    tip = [!!hs.lot && hs.lot[0] !== 8 ? W - tw0 - 4 : 4, H - th0 - 4, tw0, th0];
  }
  // the crowd's names and its one bubble: never over a sign, the cathedral's plaque, the hovered building or the tooltip
  if (!o.noLife) { const ui = [...ISO_SIGNS.map((q) => q.slice(1)), ...(tip ? [tip] : [])]; crowdUI(t, heads, [...ui, ...(hk && L.box[hk] ? [[L.box[hk][0], L.box[hk][1], L.box[hk][2] - L.box[hk][0] + 1, L.box[hk][3] - L.box[hk][1] + 1]] : [])], ui); }
  if (hs && !o.noTip) {
    // docked in the bottom corner on its side (the left row and the cathedral left, the right row right): never by
    // the building or the pointer, over the night outside the town (Paweł, 2026-12-01)
    const st = o.live || {}, lines = isoTipLines(hs.id, st);
    const tw = Math.max(measure(hs.name.toUpperCase(), 'silkb', 1), ...lines.map(([l]) => measure(l, 'tiny'))) + 14, th = 16 + lines.length * 7;
    const right = !!hs.lot && hs.lot[0] !== 8;
    tipBox(right ? W - tw - 4 : 4, H - th - 4, hs.name, lines, { mat: hs.id === 'portal' ? M_DANGER : M_UMBER });
  }
}
/** The trade signs and the cathedral's plaque as last drawn: [id, x, y, w, h] (grid px), clickable as their building. */
const ISO_SIGNS = [];

/** The town in the battle area (V2, #53; grid doc §6; #230): the cached diorama, its frame, the run end card. */
function screenTown(ctx, t, o = {}) {
  setRes(BA_W, GS_H); CX = 167;
  const L = isoLayer(o.live?.levels ? { library: o.live.levels.library | 0, treasury: o.live.levels.treasury | 0, training: o.live.levels.training | 0, inn: o.live.levels.inn | 0 } : null);
  setRes(BA_W, GS_H);
  const F = buf('ba', BA_W, GS_H); bind(F); CLIP = null; OX = 0; OY = 0;
  F.V.set(L.V); F.M.set(L.M); F.E.set(L.E); F.A.set(L.A); F.T.fill(0); F.DX.fill(0); F.I.set(L.I); F.G.fill(1); F.X.fill(0); F.LM = L.LM;
  MAT = M_STONE; EMI = 0; TAG = 0;
  const lights = [];
  isoFrame(F, t, lights, L, o);
  RUN_CARD_AT = null;
  if (o.runCard) {   // the run end card (#206): what the run banked or lost, over the city until its button is clicked (#225)
    const w = 150; let h = 8 + 20; for (const [k, s] of o.runCard.lines) h += tipLineH(k, s, w);
    const x = Math.round(BA_W / 2 - w / 2), y = Math.round(GS_H / 2 - h / 2) - 8;
    tipCard(x, y, w, o.runCard.lines.map(([k, s]) => [k, s, null]), { mat: o.runCard.banked ? M_MOSS : M_DANGER, padB: 20 });
    flatButton(x + 30, y + h - 22, w - 60, 'OK', true);
    RUN_CARD_AT = [x, y, w, h];
  }
  const ds = VIEW.strength; VIEW.strength = 0.03;
  composeInto(ctx, F, { lights, ambient: L.amb || [0.76, 0.78, 0.98], tint: 0.26, vig: 0 }, 0);
  VIEW.strength = ds;
  return L;
}

/** For the tests: a point on a building's own pixels (its tag), the one nearest its box's middle, grid px. */
function isoTownPoint(id) {
  const L = ISO_LAYER, k = isoTag(id), b = L && L.box[k]; if (!b) return null;
  const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2; let best = null, bd = 1e9;
  for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) if (L.BT[y * BA_W + x] === k) { const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = [x + 0.5, y + 0.5]; } }
  return best;
}
