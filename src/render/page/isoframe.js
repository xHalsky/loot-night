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
  const key = (levels ? JSON.stringify(levels) : '-') + (ISO_ECL ? 'ecl' + ISO_ECL : 'm' + (ISO_MOON ?? ''));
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

// ---- the crowd (#231, #233; docs/design/town-crowd.md, direction B), placed from the town's own data (isotown.js:
// isoWalkable, isoOnSteps, ISO_PLACES; the crowd carries no positions). Each person lives through random states (#233,
// Paweł: "not a bunch of bees"): standing about, alone or by others; strolling to a spot anywhere on the walkable ground;
// going into a building (a fade at its door) and coming out of one later. Players also run and hop, and go into the
// cathedral up its steps and come back out of it. Drawn after the rain, sorted by i + j, hidden where the depth map says
// something nearer stands, then the actor pass; then the UI.
const CROWD_FOLK = 18;  // townsfolk (#236, Paweł: background noise, not many; was one per 120 px of ground, 57)
const CROWD_SPD = { folk: [1.1, 1.7], walk: [1.6, 2], run: [3.8, 4.6], door: 0.7, steps: 1 };   // world units a second; door: the fade at a door (s)
function crowdRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let CROWD_AREA = 0;
function crowdArea() {
  if (!CROWD_AREA) for (let y = 0; y < GS_H; y++) for (let x = 0; x < BA_W; x++) { const [i, j] = isoInv(x + 0.5, y + 0.5); if (isoWalkable(i, j)) CROWD_AREA++; }
  return CROWD_AREA;
}
// a way from a to b on the walkable ground: straight, or round the saint's plinth and the top fire bowl by waypoints
const CROWD_WAY = [...Array.from({ length: 8 }, (_, k) => [69 + 13.5 * Math.cos(k * Math.PI / 4), 69 + 13.5 * Math.sin(k * Math.PI / 4)]), [46.5, 39.5], [39.5, 46.5], [47, 47],
  ...ISO_POSTS.filter((p) => p.kind === 'trader').flatMap((p) => [-4.8, 4.8].map((w) => stallW(p, 5.4, w)))];   // round each stall on its square side (#236)
function crowdClear(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 8); for (let k = 1; k < n; k++) { const i = a[0] + (b[0] - a[0]) * k / n, j = a[1] + (b[1] - a[1]) * k / n; if (!isoWalkable(i, j) || isoPostAt(i, j, 0.3)) return false; } return true; }
function crowdPath(a, b) {
  if (crowdClear(a, b)) return [b];
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]); let best = null, bl = 1e9;
  for (const w of CROWD_WAY) if (crowdClear(a, w) && crowdClear(w, b)) { const l = len(a, w) + len(w, b); if (l < bl) { bl = l; best = [w, b]; } }
  if (best) return best;
  for (const w of CROWD_WAY) for (const v of CROWD_WAY) if (w !== v && crowdClear(a, w) && crowdClear(w, v) && crowdClear(v, b)) { const l = len(a, w) + len(w, v) + len(v, b); if (l < bl) { bl = l; best = [w, v, b]; } }
  return best;
}
/** The open doors: the services, the plots that are built (a plan has none), the ones on the walkable ground. */
function crowdDoors(levels) { return C_SPOTS.filter((sp) => sp.lot && (sp.kind !== 'plot' || (levels ? levels[sp.id] | 0 : sp.lv) > 0) && isoWalkable(...ISO_PLACES.doors[sp.id])).map((sp) => sp.id); }
const crowdInside = (id) => { const [i, j] = ISO_PLACES.doors[id]; return C_SPOTS.find((sp) => sp.id === id).lot[0] === 8 ? [i - 1.6, j] : [i, j - 1.6]; };   // a step into the building
const CROWD_KINDS = ['folkA', 'folkB', 'folkC', 'folkD', 'folkA', 'folkB', 'priest', 'folkC', 'kid', 'folkD'];
/** A crowd: the traders and guards at their posts, a few townsfolk, the players; each starts in a random state. */
function crowdSim(seed, levels, members) {
  const R = crowdRng(seed), S = { R, now: 0, agents: [], doors: crowdDoors(levels), speaker: null };
  const sq = ISO_PLACES.square[0];
  for (const post of ISO_POSTS) S.agents.push({ role: 'post', post, K: NPC[post.kind === 'guard' ? 'warden' : 'trader_' + post.ware], home: [post.i, post.j], i: post.i, j: post.j });
  for (let k = 0; k < CROWD_FOLK; k++) S.agents.push({ role: 'folk', K: NPC[CROWD_KINDS[k % CROWD_KINDS.length]], lantern: k % 6 === 2, crate: k % 9 === 4 });
  for (const p of members) S.agents.push(p.gate != null ? { role: 'gate', p, home: ISO_PLACES.gate[p.gate] } : p.dance ? { role: 'dance', p, home: [sq[0] + 1.5, sq[1] - 1.5] } : { role: 'runner', p });
  for (const a of S.agents) {
    Object.assign(a, { z: 0, f: R() < 0.5 ? 1 : -1, a: 1, q: [], act: 'stand', inside: false, steps: false, ph: R() * 7, hopAt: R() * 5, last: '' });
    if (a.post) { a.f = a.post.f ?? (a.post.face === 'i' ? 1 : -1); a.q.push({ stand: R() * 8 }); continue; }   // facing their counter, or out
    if (a.home) { [a.i, a.j] = a.home; a.q.push({ stand: R() * 8 }); continue; }
    const r = R();
    if (r < 0.15 && S.doors.length) { a.inside = true; a.a = 0; a.q.push({ hide: R() * 20 }); crowdOut(S, a); continue; }
    const p = crowdSpot(S, a, true) || ISO_PLACES.square[1]; a.i = p[0]; a.j = p[1];
    if (r < 0.75) a.q.push({ stand: R() * 20 });
  }
  return S;
}
/** A spot to go to: mostly a stroll nearby, else anywhere on the walkable ground, now and then outside a door or round
 *  the saint. (Walking from anywhere to anywhere crowds the middle; standing where they stopped spreads them out.) */
function crowdSpot(S, a, far) {
  const R = S.R;
  if (!far && a.i != null && R() < 0.6) {   // one try: off the ground means stay (retrying would thin out the edges)
    const an = R() * 6.283, rr = 4 + R() * 8, p = [a.i + Math.cos(an) * rr, a.j + Math.sin(an) * rr];
    return isoWalkable(p[0], p[1]) && !isoOnSteps(p[0], p[1]) ? p : null;
  }
  for (let tries = 0; tries < 30; tries++) {
    let p;
    if (ISO_ECL && R() < 0.55) { const an = R() * 6.283, rr = 7.5 + R() * 9; p = [ECL_ALTAR[0] + Math.cos(an) * rr, ECL_ALTAR[1] + Math.sin(an) * rr]; }   // the Eclipse's night: round the altar
    else {
      const r = R();
      if (r < 0.62) { p = [33 + R() * 73, 33 + R() * 73]; if (p[0] < 62 && p[1] < 62 && R() < 0.4) continue; }   // the whole ground, the square's front and the streets' far ends too (#236); the back, where the doors bring them anyway, a little less
      else if (r < 0.8) { const a2 = 34 + R() * 5.5, b2 = 42 + R() * 64; p = R() < 0.5 ? [a2, b2] : [b2, a2]; }   // along a street (#236: they never walked them)
      else if (r < 0.9) { if (!S.doors.length) continue; const d = ISO_PLACES.doors[S.doors[Math.floor(R() * S.doors.length)]], al = (R() - 0.5) * 7, out = 0.5 + R() * 3; p = d[0] === 33 ? [d[0] + out, d[1] + al] : [d[0] + al, d[1] + out]; }
      else { const an = R() * 6.283, rr = 11.5 + R() * 4; p = [69 + Math.cos(an) * rr, 69 + Math.sin(an) * rr]; }
    }
    if (isoWalkable(p[0], p[1]) && !isoOnSteps(p[0], p[1])) return p;
  }
  return null;
}
const crowdRange = (R, [lo, hi]) => lo + R() * (hi - lo);
function crowdWalk(S, a, p, spd, run) { const path = crowdPath([a.i, a.j], p); if (!path) return false; for (const w of path) a.q.push({ go: w, spd, run }); return true; }
function crowdStandFacing(S, a, secs, extra) {   // standing: toward the nearest one standing close by (a group reads as talking), else anywhere
  let best = null, bd = 2.6;
  for (const b of S.agents) if (b !== a && !b.inside && b.act === 'stand') { const d = Math.hypot(b.i - a.i, b.j - a.j); if (d < bd) { bd = d; best = b; } }
  a.q.push({ stand: secs, face: best ? ((best.i - a.i) - (best.j - a.j) >= 0 ? 1 : -1) : (S.R() < 0.5 ? 1 : -1), ...extra });
}
function crowdOut(S, a) {   // out of a door (the same building half the time), fading in
  if (!S.doors.length) { a.q.push({ put: [...ISO_PLACES.square[1], 0], a: 1 }); return; }
  const id = S.doors[Math.floor(S.R() * S.doors.length)], d = ISO_PLACES.doors[id], ins = crowdInside(id);
  a.q.push({ put: [ins[0], ins[1], 0], a: 0 }, { go: d, spd: 1.6 / CROWD_SPD.door, fade: 1 / CROWD_SPD.door, door: true });
}
function crowdIn(S, a, spd, run, secs) {   // walk to a door, go in fading out, stay inside a while, come out of a door
  if (!S.doors.length) return false;
  const wd = S.doors.map((d) => 1 / (Math.hypot(ISO_PLACES.doors[d][0] - a.i, ISO_PLACES.doors[d][1] - a.j) + 6)); let r = S.R() * wd.reduce((x, y) => x + y), k = 0;
  while (k < wd.length - 1 && (r -= wd[k]) >= 0) k++;
  const id = S.doors[k];
  if (!crowdWalk(S, a, ISO_PLACES.doors[id], spd, run)) return false;
  a.q.push({ go: crowdInside(id), spd: 1.6 / CROWD_SPD.door, fade: -1 / CROWD_SPD.door, door: true }, { hide: secs });
  crowdOut(S, a); return true;
}
function crowdCathedral(S, a, spd, run) {   // up the steps into the great door (the dungeon), back out of it a while later
  const { foot, door, z } = ISO_PLACES.steps;
  if (!crowdWalk(S, a, foot, spd, run)) return false;
  a.q.push({ go: door, z, spd: CROWD_SPD.steps, steps: true }, { fade: -1 / CROWD_SPD.door, steps: true }, { hide: crowdRange(S.R, [25, 50]) },
    { put: [door[0], door[1], z], a: 0 }, { fade: 1 / CROWD_SPD.door, steps: true }, { go: foot, z: 0, spd: CROWD_SPD.steps, steps: true });
  if (a.home) crowdWalk(S, a, a.home, CROWD_SPD.walk[0], false);
  return true;
}
function crowdPick(R, w) { let s = 0; for (const k in w) s += w[k]; let r = R() * s; for (const k in w) { r -= w[k]; if (r < 0) return k; } return 'stand'; }
/** What a person does next, by role and by what they just did. */
function crowdDecide(S, a) {
  const R = S.R, last = a.last, talking = a.p && S.speaker === a.p;   // the one speaking doesn't walk off into a door
  if (a.role === 'post') {   // a trader faces his counter, looking aside now and then; a guard faces out, turning slowly from side to side
    const f0 = a.post.f ?? (a.post.face === 'i' ? 1 : -1), away = a.post.kind === 'trader' ? R() < 0.25 : a.last === 'out' ? false : R() < 0.5;
    a.last = away ? 'out' : 'stand';
    return a.q.push({ stand: crowdRange(R, away ? [2, 5] : a.post.kind === 'trader' ? [6, 14] : [8, 20]), face: away ? -f0 : f0 });
  }
  if (a.role === 'dance') { a.last = last === 'dance' ? 'stand' : 'dance'; return a.q.push(a.last === 'dance' ? { stand: crowdRange(R, [15, 30]), dance: true } : { stand: crowdRange(R, [4, 8]) }); }
  if (a.role === 'gate') {
    if (!talking && R() < 0.07 && crowdCathedral(S, a, CROWD_SPD.walk[0], false)) { a.last = 'cath'; return; }
    a.last = 'stand'; return a.q.push({ stand: crowdRange(R, [6, 16]), face: R() < 0.5 ? 1 : -1, hop: a.p.hop });
  }
  const player = a.role === 'runner', moved = last === 'walk' || last === 'run';
  const w = player ? (moved ? { stand: 0.6, run: 0.15, walk: 0.1, door: 0.1, cath: 0.05 } : { run: 0.35, walk: 0.35, door: 0.15, cath: 0.15 })
    : (last === 'out' ? { walk: 0.85, stand: 0.15 } : moved ? { stand: 0.76, walk: 0.19, door: 0.05 } : { walk: 0.89, door: 0.06, stand: 0.05 });
  if (talking) { delete w.door; delete w.cath; }
  for (let tries = 0; tries < 4; tries++) {
    const k = crowdPick(R, w), spd = crowdRange(R, player ? (k === 'run' ? CROWD_SPD.run : CROWD_SPD.walk) : CROWD_SPD.folk);
    if (k === 'stand') { a.last = 'stand'; return crowdStandFacing(S, a, crowdRange(R, player ? [6, 20] : [12, 40])); }
    if (k === 'door' && crowdIn(S, a, spd, false, crowdRange(R, [15, 45]))) { a.last = 'out'; return; }
    if (k === 'cath' && crowdCathedral(S, a, spd, false)) { a.last = 'out'; return; }
    if (k === 'walk' || k === 'run') { const p = crowdSpot(S, a, k === 'run' || last === 'out'); if (p && crowdWalk(S, a, p, spd, k === 'run')) { a.last = k; return; } a.last = 'stand'; return crowdStandFacing(S, a, crowdRange(R, player ? [6, 20] : [12, 40])); }   // nowhere to go from here: stay as long as any stand (shorter stands would thin out the edges)
  }
  a.last = 'stand'; crowdStandFacing(S, a, 4);
}
/** One person through dt seconds of their queue of things to do. */
function crowdTick(S, a, dt) {
  let left = dt;
  for (let n = 0; n < 8 && left > 1e-9; n++) {
    if (!a.q.length) crowdDecide(S, a);
    const c = a.q[0];
    if (c.go) {
      a.act = c.run ? 'run' : 'walk'; a.inside = false; a.steps = !!c.steps; a.door = !!c.door;
      const di = c.go[0] - a.i, dj = c.go[1] - a.j, d = Math.hypot(di, dj), len = c.spd * left;
      if (d > 1e-6) a.f = di - dj >= 0 ? 1 : -1;
      if (len >= d) { a.i = c.go[0]; a.j = c.go[1]; if (c.z != null) a.z = c.z; if (c.fade) a.a = clamp(a.a + c.fade * d / c.spd); left -= d / c.spd; a.q.shift(); }
      else { a.i += di / d * len; a.j += dj / d * len; if (c.z != null) a.z += (c.z - a.z) * len / d; if (c.fade) a.a = clamp(a.a + c.fade * left); left = 0; }
    } else if (c.stand != null) {
      a.act = c.dance ? 'dance' : 'stand'; a.steps = false; a.door = false; a.hop = c.hop || 0;
      if (c.end == null) { c.end = S.now + c.stand; if (c.face) a.f = c.face; }
      if (S.now >= c.end) a.q.shift(); else left = 0;
    } else if (c.hide != null) {
      a.inside = true; a.act = 'in';
      if (c.end == null) c.end = S.now + c.hide;
      if (S.now >= c.end) a.q.shift(); else left = 0;
    } else if (c.put) { a.i = c.put[0]; a.j = c.put[1]; a.z = c.put[2] || 0; a.a = c.a ?? a.a; a.inside = false; a.q.shift(); }
    else if (c.fade) { a.act = 'stand'; a.steps = !!c.steps; a.inside = false; a.a = clamp(a.a + c.fade * left); left = 0; if (a.a <= 0 || a.a >= 1) a.q.shift(); }
    else a.q.shift();
  }
  if (a.act === 'run' && S.now > a.hopAt + 0.3) a.hopAt = S.now + 2 + S.R() * 4;   // a bunny-hop now and then
}
function crowdStep(S, dt) { S.now += dt; for (const a of S.agents) crowdTick(S, a, dt); }
/** How long before a person goes out of sight into a door (the chat won't start a line it can't finish). */
function crowdUntil(a) {
  let s = 0, x = a.i, y = a.j;
  for (const c of a.q) {
    if (c.hide != null || (c.fade && c.fade < 0)) return s;
    if (c.go) { s += Math.hypot(c.go[0] - x, c.go[1] - y) / c.spd; [x, y] = c.go; } else if (c.stand != null) s += c.end != null ? 0 : c.stand;
  }
  return 1e9;
}
/** Everyone in sight, sorted by i + j (nearest last). */
function crowdPeople(S) {
  const out = [], now = S.now;
  for (const a of S.agents) {
    if (a.inside || a.a <= 0) continue;
    let dy = 0, f = a.f;
    if (a.act === 'run') { const q = now - a.hopAt; if (q >= 0 && q < 0.3) dy = -Math.round(Math.sin(q / 0.3 * Math.PI) * 4); }
    if (a.act === 'stand' && a.hop) { const q = (now * a.hop + a.ph) % 1; if (q < 0.16) dy = -Math.round(Math.sin(q / 0.16 * Math.PI) * 3); }
    if (a.act === 'dance') { f = Math.floor(now * 2.5) % 2 ? 1 : -1; dy = Math.floor(now * 5) % 2 ? -1 : 0; }
    const call = !!(a.post && a.post.kind === 'trader' && ((now * 0.11 + a.ph) % 1) < 0.07);   // a trader calling his wares now and then
    out.push({ i: a.i, j: a.j, z: a.z, f, dy, walk: a.act === 'walk' || a.act === 'run' ? 1 + a.ph : 0, K: a.K, player: a.p, o: { lantern: a.lantern, crate: a.crate, call }, post: a.post ? a.post.kind : null, fade: a.a, steps: a.steps || a.z > 0, door: a.door, until: a.p ? crowdUntil(a) : 1e9, act: a.act });
  }
  return out.sort((p, q) => p.i + p.j - (q.i + q.j));
}
let CROWD_LIVE = null, CROWD_CAST = null, CROWD_T = null, TRIO_HEADS = [], TRIO_SAY = null;
let CROWD_SHOW = null;   // review stills (#236): 'posts' shows only the traders and guards, no chat
// the chat (§2): one bubble at most, a player (never the same twice in a row), 2.2 s + 0.08 s a character (2.6 to 4.4), then 1.2 to 3.4 s
// of nothing; on real time. Which player, which line and when are src/systems/townchat.ts (#252: personas, decks that are kept across
// visits, threads); this side says who is in sight, where each stands and whether a bubble fits over his head.
let TC = null;   // the chat engine, handed in with the town's view model (liveTown)
/** Where a player stands, for what he may say here: the gate's forecourt, a building's door, the square, else a street. */
function crowdPlace(S, i, j) {
  if (Math.hypot(i - 38, j - 38) <= 8) return 'gate';
  for (const id of S.doors) { const d = ISO_PLACES.doors[id]; if (Math.hypot(d[0] - i, d[1] - j) <= 6.5) return 'door:' + id; }
  return Math.hypot(i - 69, j - 69) <= 20 ? 'square' : 'street';
}
function chatPick(t, heads, taken) {
  const names = {}; for (const id of CROWD_LIVE.doors) names[id] = SPOTS.find((s) => s.id === id).name;   // {building}: the town's own names
  // who can say it: a player on screen, his body showing, not on the portal's steps, with room for the bubble clear of the
  // signs, the plaque, the hovered building and the tooltip; none while one of the party is speaking (#249)
  TC.tick(t, heads, (h, line) => !taken.some((q) => overlap(bubbleRect(h.x, h.y - 6, line, h.p), q)), !!TRIO_SAY, { names });
}
const overlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
// the three on the great door's steps (#249): Hudzor, Hixx and Arkbishop wait for Dutch, outside the crowd's thirty names.
// Their tags are in their class colours; the one speaking has none and says his line in the town's bubble (style B).
const TRIO = [   // tx, ty: where the tag sits against the head (the three tags must not stand on each other)
  { hero: 'mage', p: { name: 'Hudzor', cls: 'mage', rar: 'epic' }, i: 31.0, j: 39.0, z: 0.7, f: 1, hop: 0.9, tx: -4, ty: 0 },
  { hero: 'rogue', p: { name: 'Hixx', cls: 'rogue', rar: 'legendary' }, i: 33.5, j: 33.5, z: 1.4, f: 1, tx: 0, ty: -9 },
  { hero: 'healer', p: { name: 'Arkbishop', cls: 'cleric', rar: 'uncommon' }, i: 39.0, j: 31.0, z: 0.7, f: -1, tx: 4, ty: 0 },
];
// ---- the town portal's teleport home (#309; docs/design/town-portal.md): the portal opens on the square, the party steps
// out of it one by one (rank 1 first), it closes, and after a wait they walk home to the TRIO's spots. All of it is a
// function of the clock (o.live.tp.t, game seconds from the click), so a still at any second is the same picture.
const TP_AT = [87, 81];   // the portal's feet (world i, j): the square's cathedral side of the saint, clear of the plinth (radius 10), the stalls and the walkers
const TP_RX = 7, TP_RY = 12;   // the oval, a hero's height twice over
const tpSlot = (r, n) => { const lat = (r - (n - 1) / 2) * 3.6; return [TP_AT[0] + 3.4 + lat, TP_AT[1] + 3.4 - lat]; };   // in front of it, spread across
const tpPathCache = {};
function tpPath(r, n, m) {   // the walk home: slot, round the saint's plinth and the stalls by the crowd's own routing, the steps' foot, the spot
  const key = r + ':' + n + ':' + m.hero; if (tpPathCache[key]) return tpPathCache[key];
  const a = tpSlot(r, n), foot = ISO_PLACES.steps.foot, pts = [[a[0], a[1], 0]];
  const way = crowdPath(a, foot) || [foot];
  for (const q of way) pts.push([q[0], q[1], 0]);
  pts.push([m.i, m.j, m.z]);
  const seg = []; let len = 0; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); len += d; }
  return (tpPathCache[key] = { pts, seg, len });
}
/** Where a friend is at the clock (r: his rank among the three, n: how many come out): null before he steps out. */
function tpHero(tp, r, n, m) {
  const X = tp.X, N = tp.N, t = tp.t, k = t - (X.out0 + r * N.gap);
  if (k < 0) return null;
  const mouth = [TP_AT[0] + 0.9, TP_AT[1] + 0.9], slot = tpSlot(r, n);
  if (k < N.inDur) return { i: mouth[0], j: mouth[1], z: 0, f: 1, walk: 0, fade: k / N.inDur, step: true };   // dithering in at the mouth, in violet
  const w0 = X.walk0 + r * N.walkGap;
  if (t < w0) {
    const u = clamp((k - N.inDur) / (N.outDur - N.inDur)), e = 1 - (1 - u) * (1 - u);   // stepping forward, then standing
    return { i: lerp(mouth[0], slot[0], e), j: lerp(mouth[1], slot[1], e), z: 0, f: 1, walk: u > 0 && u < 1 ? 1 + r * 0.37 : 0, fade: 1 };
  }
  const P = tpPath(r, n, m), u = clamp((t - w0) / N.walkSec);
  if (u >= 1) return null;   // home: the TRIO's own spot takes over (same place, its own idle)
  let d = u * P.len, q = 1; while (q < P.seg.length && d > P.seg[q - 1]) { d -= P.seg[q - 1]; q++; }
  const a = P.pts[q - 1], b = P.pts[q], v = P.seg[q - 1] ? clamp(d / P.seg[q - 1]) : 1;
  const dx = (b[0] - b[1]) - (a[0] - a[1]);   // the screen's x: i - j
  return { i: lerp(a[0], b[0], v), j: lerp(a[1], b[1], v), z: lerp(a[2], b[2], v), f: Math.abs(dx) < 0.05 ? (m.f || 1) : dx > 0 ? 1 : -1, walk: 1 + r * 0.37, fade: 1 };
}
/** The oval: opens from a slit, swirls (bands by angle and radius), a few motes, a dithered pool; closes to a line, a flash. */
function tpPortal(tp, t, lights, L) {
  const X = tp.X, N = tp.N, tt = tp.t;
  let o = clamp((tt - X.fadeIn0) / N.open); o = 1 - (1 - o) * (1 - o);
  const c = clamp((tt - X.close0) / N.close); if (tt >= X.close0) o *= 1 - c;
  const [bx, by0] = isoP(TP_AT[0], TP_AT[1], 0), by = Math.round(by0), x0 = Math.round(bx), d = TP_AT[0] + TP_AT[1];
  PUT_DEP = L.DEP; PUT_D = d + 40; PUT_FADE = 1;
  if (tt >= X.close1 && tt < X.close1 + 0.07) { for (let y = -TP_RY; y <= TP_RY; y++) put(x0, by - TP_RY + y, 1, M_MAGIC, 1); put(x0 - 1, by - TP_RY, 0.6, M_MAGIC, 1); put(x0 + 1, by - TP_RY, 0.6, M_MAGIC, 1); PUT_DEP = null; lights.push({ x: x0, y: by - TP_RY, r: 34, i: 0.7, c: [0.9, 0.55, 1.6] }); return; }
  if (o <= 0.01) { PUT_DEP = null; return; }
  const w = Math.max(0.5, TP_RX * o), h = 3 + (TP_RY - 3) * o, cy = by - h - 1;
  // the pool on the stones under it
  for (let j = -3; j <= 3; j++) for (let i = -11; i <= 11; i++) { const e = (i * i) / 121 + (j * j) / 9; if (e <= 1 && (1 - e) * o > BAYER8[(((by + j) & 7) << 3) | ((x0 + i) & 7)]) put(x0 + i, by + j, 0.28 + 0.2 * (1 - e), M_MAGIC, 0.6); }
  for (let y = Math.floor(cy - h); y <= Math.ceil(cy + h); y++) for (let x = Math.floor(x0 - w); x <= Math.ceil(x0 + w); x++) {
    const dx = (x + 0.5 - x0) / w, dy = (y + 0.5 - cy) / h, e = dx * dx + dy * dy; if (e > 1) continue;
    if (e > 0.78) { put(x, y, e > 0.92 ? 0.02 : 0.18, M_MAGIC, 0.5); continue; }   // the rim: void, then dusk
    const ang = Math.atan2(dy, dx), r = Math.sqrt(e), band = Math.sin(ang * 3 + r * 7 - t * 3.2) * 0.5 + 0.5, streak = Math.sin(ang * 5 - r * 4 + t * 2.1) * 0.5 + 0.5;
    put(x, y, clamp(0.3 + 0.45 * band + 0.3 * streak * (1 - r * 0.5)), M_MAGIC, 1);
  }
  for (let m = 0; m < 6; m++) { const ph = (t * 0.7 + m * 0.17) % 1; put(Math.round(x0 - w + ((m * 37) % 100) / 100 * w * 2), Math.round(cy + h - ph * h * 2.2), 0.9, M_MAGIC, 1); }
  PUT_DEP = null;
  lights.push({ x: x0, y: cy, r: 42 * o + 6, i: 0.55 * o, c: [0.9, 0.55, 1.6] });
}
function townTrio(F, t, lights, L, tp) {
  const heads = [];
  if (tp) tpPortal(tp, t, lights, L);
  const order = tp ? tp.roster : null;
  for (const m of TRIO) {
    let i = m.i, j = m.j, z = m.z, f = m.f, walk = 0, fade = 1, hop = m.hop, mouth = false;
    if (tp) {
      const r = order.indexOf(m.hero), st = tpHero(tp, r, order.length, m);
      if (tp.t < tp.X.walk0 + r * tp.N.walkGap + tp.N.walkSec) {   // not home yet
        if (!st) { heads.push({ hero: m.hero, p: m.p, x: 0, y: 0, tx: m.tx, ty: m.ty, vis: false }); continue; }
        ({ i, j, z, f, walk, fade } = st); mouth = !!st.step; hop = 0;
      }
    }
    const [x0, y0] = isoP(i, j, z), x = Math.round(x0), y = Math.round(y0), d = i + j;
    let dy = 0; if (hop) { const q = (t * hop) % 1; if (q < 0.16) dy = -Math.round(Math.sin(q / 0.16 * Math.PI) * 3); }
    const vis = !(L.DEP[(y - 6) * W + x] > d + 2);
    PUT_DEP = L.DEP; PUT_D = d + 2; PUT_FADE = fade;
    if (fade > 0.5) mulEllipse(x + 0.5, y + 0.8, 4, 1.3, 0.7);
    TAG = 50; playerFig(x, y + dy, m.p, t, walk, f, 'big'); TAG = 0;
    if (fade < 1) {   // dithering in at the mouth: a violet edge on the ordered threshold, just ahead of the figure
      PUT_FADE = 1;
      for (let yy = -11; yy <= 0; yy++) for (let xx = -3; xx <= 3; xx++) { const b = BAYER8[(((y + yy) & 7) << 3) | ((x + xx) & 7)]; if (b >= fade && b < fade + 0.22 && Math.abs(xx) + (yy + 5.5) * (yy + 5.5) / 14 < 3.6) put(x + xx, y + yy, 0.55 + 0.4 * b, M_MAGIC, 1); }
    }
    PUT_DEP = null; PUT_FADE = 1;
    lights.push(playerLight(x, y, m.p, true, 0.5 * (fade > 0.3 ? 1 : 0.5)));
    heads.push({ hero: m.hero, p: m.p, x: x + 1, y: y - 11 + dy, tx: m.tx, ty: m.ty, vis: vis && fade >= 1 });
  }
  return heads;
}
/** The people, after the rain and before the actor pass: returns the players' heads for the names and the bubble. */
function townCrowd(F, t, lights, L, levels, chat) {
  TC = chat || TC; if (!TC) return [];   // (no chat engine, no people: a still of the town without the game)
  const cast = TC.cast();
  if (!CROWD_LIVE || CROWD_CAST !== cast.id) { CROWD_LIVE = crowdSim((Math.random() * 4294967296) >>> 0, levels, cast.members); CROWD_CAST = cast.id; }   // a new night's cast: a new crowd
  const S = CROWD_LIVE; S.doors = crowdDoors(levels); S.speaker = TC.state.cur ? TC.state.cur.p : null;
  const dt = CROWD_T == null || t < CROWD_T ? 0 : Math.min(0.1, t - CROWD_T); CROWD_T = t;   // its own clock: the town's frames
  crowdStep(S, dt);
  const heads = [];
  for (const pe of crowdPeople(S)) {
    if (CROWD_SHOW === 'posts' && !pe.post) continue;
    const [x0, y0] = isoP(pe.i, pe.j, pe.z || 0), x = Math.round(x0), y = Math.round(y0), d = pe.i + pe.j;
    if (x < 2 || y < 14 || x >= W - 4 || y >= H) continue;
    const vis = !(L.DEP[(y - 6) * W + x] > d + 2);   // the body's middle shows (a lantern hidden behind a house lights nothing)
    PUT_DEP = L.DEP; PUT_D = d + 2; PUT_FADE = pe.fade;   // hidden where something nearer stands; dissolving at a door
    if (!pe.steps && pe.fade > 0.5 && pe.post !== 'trader') mulEllipse(x + 0.5, y + 0.8, pe.player ? 4 : 3, 1.3, pe.player ? 0.7 : 0.55);   // a trader's feet are behind his counter
    TAG = pe.player ? 50 : 40;
    if (pe.player) playerFig(x, y + (pe.dy || 0), pe.player, t, pe.walk, pe.f, 'big'); else npcB(x, y, pe.K, t, pe.walk, pe.f, vis ? { ...pe.o, lights } : pe.o);
    TAG = 0; PUT_DEP = null; PUT_FADE = 1;
    if (pe.player && pe.fade > 0.5) {
      heads.push({ p: pe.player, x: x + 1, y: y - 11 + (pe.dy || 0), foot: y, vis, steps: pe.steps || pe.door, until: pe.until, place: crowdPlace(S, pe.i, pe.j) });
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
  const c = TC.state.cur, spk = c ? heads.find((h) => h.p === c.p) : null;
  if (c && !spk) { c.e = Math.min(c.e, t); c.cut = true; }   // he left the screen (the portal runner, into the door)
  let bub = null;
  if (spk) { const r = bubbleRect(spk.x, spk.y - 6, c.line, spk.p); if (!taken.some((q) => overlap(r, q))) bub = r; }
  const used = taken.slice(); if (bub) used.push(bub);
  // the party on the steps (#249): their tags first, in class colours (none for the one speaking): the crowd's names yield to them
  const ps = TRIO_SAY, sp = ps ? TRIO_HEADS.find((h) => h.hero === ps.hero) : null;
  TRIO_HEADS.forEach((h) => { if (h === sp || !h.vis) return; const w = (h.p.tagW ??= measure(h.p.name, 'tiny') + 2), r = [h.x + h.tx - w / 2, h.y + h.ty - 7, w, 8]; if (!taken.some((q) => overlap(r, q))) { used.push(r); nameTag(h.x + h.tx, h.y + h.ty, h.p); } });
  // the names: nearest the viewer first; one that would overlap a name, a sign, the hovered building, the tooltip or
  // the bubble waits; none for a hidden body or for the one speaking
  heads.filter((h) => h.vis && !(spk && h === spk)).sort((a, b) => b.foot - a.foot).forEach((h) => {
    const w = (h.p.tagW ??= measure(h.p.name, 'tiny') + 2), r = [h.x - w / 2, h.y - 7, w, 8];
    if (used.some((q) => overlap(r, q))) return;
    used.push(r); nameTag(h.x, h.y, h.p);
  });
  if (bub) chatBubble(spk.x, spk.y - 6, c.line, 'B', spk.p, t - c.s);
  if (sp) { const r = bubbleRect(sp.x, sp.y - 6, ps.line, sp.p); if (!taken.some((q) => overlap(r, q)) && !(bub && overlap(r, bub))) chatBubble(sp.x, sp.y - 6, ps.line, 'B', sp.p, ps.age); }
}

// O3 (#459): a building that is not lit yet (its night has not come): dark, no hover, no sign, no click. live.dark: the ids.
const isDark = (live, id) => !!live && (live.locked ? id !== 'portal' : !!(live.dark && live.dark.includes(id)));

// the tooltip's lines: the game's own words (#222), as the 0.150 town gave them (town.js SPOTS and BUILD)
function isoTipLines(id, st) {
  const sp = SPOTS.find((s) => s.id === id); if (!sp) return [];
  const lines = [];
  if (st.locked && id !== 'portal') return [['Later. The boys are waiting.', P.u5]];   // #272
  if (isDark(st, id)) return [];
  if (sp.kind === 'plot') {
    const b = BUILD[id], lv = st.levels?.[id] | 0, says = st.build?.[id]?.says, fx = (l) => (says ? says[l] : b.fx(l));
    lines.push([lv ? `Level ${lv}: ${fx(lv)}.` : 'Empty plot. Build here for good.', P.u5]);
    if (lv < 3) { const [g, sc] = b.cost[lv]; lines.push([`${lv ? 'Upgrade' : 'Build'}: ${fx(lv + 1)}.`, P.u6]); lines.push([`${g} gold and ${sc} Souls, ${st.mins?.build ?? 15} min of tonight`, g <= (st.gold ?? 0) && sc <= (st.souls ?? 0) ? P.gold : P.d6]); }
    lines.push(['Click: its row in the panel on the right.', P.u4]);
  } else for (const l of sp.lines || [sp.line]) lines.push([l.replace('{travel}', String(st.mins?.travel ?? 15)), P.u6]);
  if (id === 'merchant' && st.bagFull) lines.push(['Your bag is full.', P.gold]);   // #477: what the dot says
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
  if (o.live?.locked) {   // the first Monday before the first run (#272): only the cathedral is lit
    const kc = isoTag('portal');
    // the diorama is mostly indexed colour (F.I): a 50% checker of the darkest ink over each other building (and its own ramp pixels dimmed), the rest of the picture as it is
    for (let i = 0; i < L.BT.length; i++) {
      const k = L.BT[i]; if (!k || k === kc) continue;
      F.G[i] *= 0.4; F.V[i] *= 0.85;
      if (F.I[i] >= 0 && (((i % BA_W) & 1) === 0 || (((i / BA_W) | 0) & 1) === 0)) F.I[i] = P.void;   // 3 of 4 pixels
    }
  } else if (o.live?.dark && o.live.dark.length) {   // O3 (#459): the same dark for a building whose night has not come
    const dk = new Set(o.live.dark.map((id) => isoTag(id)));
    for (let i = 0; i < L.BT.length; i++) {
      const k = L.BT[i]; if (!k || !dk.has(k)) continue;
      F.G[i] *= 0.4; F.V[i] *= 0.85;
      if (F.I[i] >= 0 && (((i % BA_W) & 1) === 0 || (((i / BA_W) | 0) & 1) === 0)) F.I[i] = P.void;
    }
  }
  for (let k = 0; k < CHIMS.length; k++) if (k % 2 === 0 || C_SPARK.some((c) => c[0] === CHIMS[k][0])) smoke(CHIMS[k][0], CHIMS[k][1], t, k, 12);
  for (const [sx, sy] of C_SPARK) for (let k = 0; k < 7; k++) { const q = (t * 0.7 + k / 7) % 1, x = sx + Math.round(Math.sin(k * 3 + t * 4) * 2 + q * 4), y = sy - Math.round(q * 20); put(x, y, 1 - q * 0.4, M_LOOT, 1); }
  const gate = o.live?.gate;
  if (gate != null) isoDoors(Math.min(1, gate / o.live.gateOpen) ** 0.8, t, lights);   // gateOpen: T.GATE_OPEN_SEC
  if (ISO_ECL === true) eclTownLive(F, t, lights, o.live.ecl);   // the Eclipse's night (E5, #538)
  let heads = [];
  if (!o.noLife) {
    rainFx(F, t, 140, (x, y) => { const [i, j] = isoInv(x, y); return cZone(i, j) >= 1 && cZone(i, j) <= 3; });
    heads = townCrowd(F, t, lights, L, o.live && o.live.levels, o.live && o.live.chat);   // the people after the rain (#231, #233)
    TRIO_SAY = o.live && o.live.party ? o.live.party.say : null;
    if (o.live && o.live.party) TRIO_HEADS = townTrio(F, t, lights, L, o.live.tp); else TRIO_HEADS = [];   // the party on the steps (#249)
  }
  outline(F);   // the actor pass: the people's outline, rim and lift
  const gl = o.live && o.live.glint;   // the party is back (#234): the saint's spark glints once
  if (gl != null && gl > 0.05 && gl < 0.6) { const q = 1 - Math.abs(gl - 0.3) / 0.25, [sx, sy] = [170, 116], r = Math.round(1 + 3 * clamp(q)); for (let d = -r; d <= r; d++) { put(sx + d, sy, 1 - Math.abs(d) / (r + 1), M_DANGER, 1); put(sx, sy + d, 1 - Math.abs(d) / (r + 1), M_DANGER, 1); } lights.push({ x: sx, y: sy, r: 26, i: 1.4 * clamp(q), c: [1.7, 0.35, 0.4] }); }
  if (o.noUI) return;
  // the hovered building: its halo, its name over its sign; every building's sign; the cathedral's plaque
  const hot = o.hover ?? null, hk = hot ? isoTag(hot) : 0;
  if (hk) halo(L, hk, t, hot === 'portal' ? M_DANGER : M_LOOT);
  else if (o.live?.locked) halo(L, isoTag('portal'), t, M_LOOT);   // the first Monday before the first run (#272): the cathedral breathes gold, the one way on
  if (hot === 'portal') lights.push({ x: 167, y: 40, r: 60, i: 0.3 + 0.12 * Math.sin(t * 2.6), c: CRIMSONC });
  ISO_SIGNS.length = 0;
  for (const sp of C_SPOTS) {
    if (sp.kind === 'gate') { if (hot === 'portal') { const p = isoP(32, 32, 0), [px, pw] = plaque(sp.name, p[0], p[1] + 3, { hot: true, red: true }); ISO_SIGNS.push(['portal', px, p[1] + 3, pw, 8]); } continue; }   // its name only while it's hovered, like the others' (#233)
    if (!sp.top || isDark(o.live, sp.id)) continue;   // locked: no signs (#272); a building before its night too (O3)
    const plot = sp.kind === 'plot', plan = plot && !sp.lv, [tx, ty] = sp.top, x = Math.round(tx - 5), y = Math.round(ty - 12), on = sp.id === hot;
    shadowU(x, y, 11, 11, { k: 0.5, r: 2, dx: 1, dy: 2 });
    rectI(x, y, 11, 11, P.void); rectI(x + 1, y + 1, 9, 9, on ? P.u4 : plan ? P.u5 : P.u2); rectI(x + 1, y + 1, 9, 1, on ? P.u6 : P.u3);
    sprite(x + 2, y + 2, MARK[sp.mark], plan ? { O: 'u2', Y: 'u3', X: 'u3', M: 'u2', u: 'u3' } : { O: on ? 'moon' : 'u6', Y: 'gold', X: 'arcane', M: 'moon', u: 'u4' });
    putI(x + 5, y + 11, P.void); putI(x + 5, y + 12, P.void);
    if (plot) for (let k = 0; k < 3; k++) { putI(x + 1 + k * 3, y + 13, P.void); putI(x + 2 + k * 3, y + 13, k < sp.lv ? P.gold : P.u2); putI(x + 3 + k * 3, y + 13, P.void); }
    if (sp.id === 'merchant' && o.live && o.live.bagFull) { rectI(x + 8, y - 4, 4, 4, P.void); rectI(x + 9, y - 3, 2, 2, P.gold); }   // #477: the gold dot (2 x 2 on a dark ring, top right of the sign): the bag is full, sell
    ISO_SIGNS.push([sp.id, x - 1, y - 1, 13, 16]);
    if (on) plaque(sp.name, tx, y - 10, { hot: true, pips: plot ? sp.lv : null });
  }
  text('Ravenhold', 4, 3, 'tiny', P.u6, { shadow: P.void });
  if (ISO_ECL && o.live.ecl.altar) { const q = isoP(ECL_ALTAR[0], ECL_ALTAR[1], 0); plaque('The Reliquary', q[0], q[1] + 7, { hot: true }); }   // one waits: open it here
  const hs = C_SPOTS[hk - 1];
  let tip = null;
  if (hs && !o.noTip) {
    const st0 = o.live || {}, ln = isoTipLines(hs.id, st0), tw0 = Math.max(measure(hs.name.toUpperCase(), 'silkb', 1), ...ln.map(([l]) => measure(l, 'tiny'))) + 14, th0 = 16 + ln.length * 7;
    tip = [!!hs.lot && hs.lot[0] !== 8 ? W - tw0 - 4 : 4, H - th0 - 4, tw0, th0];
  }
  // the crowd's names and its one bubble: never over a sign, the cathedral's plaque, the hovered building or the tooltip
  if (!o.noLife && TC) { const ui = [...ISO_SIGNS.map((q) => q.slice(1)), ...(tip ? [tip] : [])]; crowdUI(t, heads, [...ui, ...(hk && L.box[hk] ? [[L.box[hk][0], L.box[hk][1], L.box[hk][2] - L.box[hk][0] + 1, L.box[hk][3] - L.box[hk][1] + 1]] : [])], ui); }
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
  setRes(BA_W, GS_H); CX = 167; ISO_ECL = o.half ? 'half' : !!o.live?.ecl; ISO_MOON = o.live?.moon ?? null;
  const L = isoLayer(o.live?.levels ? { library: o.live.levels.library | 0, treasury: o.live.levels.treasury | 0, training: o.live.levels.training | 0, inn: o.live.levels.inn | 0 } : null);
  setRes(BA_W, GS_H);
  const F = buf('ba', BA_W, GS_H); bind(F); CLIP = null; OX = 0; OY = 0;
  F.V.set(L.V); F.M.set(L.M); F.E.set(L.E); F.A.set(L.A); F.T.fill(0); F.DX.fill(0); F.I.set(L.I); F.G.fill(1); F.X.fill(0); F.LM = L.LM;
  MAT = M_STONE; EMI = 0; TAG = 0;
  const lights = [];
  isoFrame(F, t, lights, L, o);
  RUN_CARD_AT = null;
  if (o.relic) { CELL_T = t; reliquaryWindow(11, 20, o.relic, t); }   // the Reliquary's four (E3, #536)
  else if (o.runCard) {   // the run end card (#206): what the run banked or lost, over the city until its button is clicked (#225)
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
