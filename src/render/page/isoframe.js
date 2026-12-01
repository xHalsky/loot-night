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

// a few of today's walkers (town.js's folk) until the crowd: up and down each row's lane, round the square; sorted by
// i + j, hidden where the depth map says a building stands nearer
const ISO_WALK = Array.from({ length: 12 }, (_, k) => ({ k, kind: ['folkA', 'knight', 'folkB', 'mage', 'folkC', 'rogue', 'cleric', 'folkA', 'guard', 'folkB', 'archer', 'folkC'][k], off: hash(k, 1, 230), sp: 0.008 + hash(k, 2, 230) * 0.008 }));
function isoWalkPos(w, t) {
  const q = ((w.off + t * w.sp) % 1 + 1) % 1, u = q < 0.5 ? q * 2 : 2 - q * 2;
  if (w.k < 6) { const along = 32 + u * 72, lane = 35 + (w.k % 3) * 1.6; return [w.k % 2 ? [lane, along] : [along, lane], (w.k % 2 ? 1 : -1) * (q < 0.5 ? 1 : -1), 1]; }
  const a = q * 6.283 + w.k, r = 12 + (w.k % 4) * 5; return [[69 + Math.cos(a) * r, 69 + Math.sin(a * 0.9) * r * 0.9], Math.cos(a) > 0 ? -1 : 1, 1];
}
const ISO_IDLE = [[33, 26, 'guard'], [26, 33, 'guard'], [62, 30, 'smith'], [64, 76, 'bard'], [62, 74, 'folkA'], [31, 61, 'folkC']];
function isoPeople(F, t, lights, L) {
  const people = [];
  for (const w of ISO_WALK) { const [[i, j], f] = isoWalkPos(w, t); people.push({ i, j, f, walk: 1 + w.k * 0.3, kind: w.kind }); }
  for (const [i, j, kind] of ISO_IDLE) people.push({ i, j, f: i > j ? -1 : 1, walk: 0, kind });
  people.sort((a, b) => a.i + a.j - (b.i + b.j));
  for (const pe of people) {
    const [x0, y0] = isoP(pe.i, pe.j, 0), x = Math.round(x0), y = Math.round(y0), d = pe.i + pe.j;
    if (x < 2 || y < 10 || x >= W - 4 || y >= H) continue;
    const save = []; for (let yy = y - 12; yy <= y + 1; yy++) for (let xx = x - 3; xx <= x + 4; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const k = yy * W + xx; save.push([k, F.V[k], F.M[k], F.E[k], F.T[k], F.G[k]]); }
    mulEllipse(x + 0.5, y + 0.6, 2.5, 1, 0.55);
    TAG = 40; folk(x, y, pe.kind, t, pe.walk, pe.f, { lights }); TAG = 0;
    for (const [k, v, m, e, tg, g] of save) if (L.DEP[k] > d + 2) { F.V[k] = v; F.M[k] = m; F.E[k] = e; F.T[k] = tg; F.G[k] = g; }
  }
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
  if (!o.noLife) {
    rainFx(F, t, 140, (x, y) => { const [i, j] = isoInv(x, y); return cZone(i, j) >= 1 && cZone(i, j) <= 3; });
    isoPeople(F, t, lights, L);
  }
  outline(F);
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
