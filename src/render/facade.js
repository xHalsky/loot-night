// ---------------------------------------------------------------------------------------------------------------
// The facade (appended to the page modules by the pagekit Vite plugin, so it shares their one module scope).
// The game talks to the redesign's renderer only through PK. Everything above this line is the mockup page's code
// (design-archive-0.158:design/redesign/page), kept as close to it as possible; game state goes in through PK's arguments.
// ---------------------------------------------------------------------------------------------------------------
let PK_READY = null;
/** The logos' faces (logos.js, fallen.js), loaded with the rest; they are drawn at their art's sizes, not on the text grid. */
const LOGO_FONTS = ['900 60px czd', '900 16px cz', '700 30px sync', '40px rock', '16px gren'];
function pkInit() {
  if (PK_READY) return PK_READY;
  PK_READY = (async () => {
    // every face, at the weight it is registered with (#237), before the first frame that draws text: the text
    // engine's canvas (TX) exists only after this, so no glyph can be cached from a fallback font
    const faces = [...new Set([...Object.values(FONTS).map(fontOf), ...LOGO_FONTS])];
    await Promise.all([...faces.map((f) => document.fonts.load(f)), TITLE_READY, HER_READY, CAUGHT_READY, MORNING_READY]);
    for (const f of faces) if (!document.fonts.check(f)) console.error(`[font] ${f} did not load`);
    TC = document.createElement('canvas'); TC.width = 600; TC.height = 64; TX = TC.getContext('2d', { willReadFrequently: true });
    setRes(334, 232); buildDungeon(); cryptTells();   // the crypt's tells (#129): the ribs, the iron angel, the halo banner
  })();
  return PK_READY;
}
let LIVE_CANVAS = null;
/** The battle area from the game's view model (V2): a 334 x 232 canvas and the hit regions (grid px). */
let BENCH_VM = null;
function pkBattleArea(vm, t) {
  BENCH_VM = vm;
  if (!LIVE_CANVAS) { LIVE_CANVAS = document.createElement('canvas'); LIVE_CANVAS.width = BA_W; LIVE_CANVAS.height = GS_H; }
  if (vm.curio && vm.curio.card) for (const c of vm.curio.card.choices) { c.label = c.label.map(([s, k]) => [s, P[k]]); c.cost = c.cost.map(([s, k]) => [s, P[k]]); }
  const c2 = LIVE_CANVAS.getContext('2d'), fl = vm.fallen;   // the party has fallen (#234): the hold, the death screen, the town fading in
  if (fl && fallenCovers(fl)) return { canvas: LIVE_CANVAS, hits: screenFallen(c2, fl, t) };
  let hits = vm.town ? liveTown(c2, vm.town, t) : vm.tree ? liveTree(c2, vm.tree, t) : vm.paths ? livePaths(c2, vm.paths, t) : liveBattleArea(c2, vm, t);
  if (fl && fl.town) fallenTownVeil(c2, fl);
  if (fl && !fl.town) hits = [];   // the hold: nothing on the fight answers
  return { canvas: LIVE_CANVAS, hits };
}
let PANEL_CANVAS = null;
/** The side panel from the game's view model (V2, #53): a 140 x 232 canvas and its hit regions (panel px). */
function pkPanel(vm, t) {
  if (!PANEL_CANVAS) { PANEL_CANVAS = document.createElement('canvas'); PANEL_CANVAS.width = SP_W; PANEL_CANVAS.height = GS_H; }
  const hits = livePanelAll(PANEL_CANVAS.getContext('2d'), vm, t);
  return { canvas: PANEL_CANVAS, hits };
}
/** The party's names and classes from the game (data/heroes.ts, the one table; cast of 2026-11-27), keyed by the page's
 *  ids (knight, rogue, mage, priest): the page's own tables (HEROES, HNAME, the feed's hero tags) take them. */
function pkHeroNames(t) {
  const TAG = { mage: 'arcane', priest: 'g5' };   // the colours the mage's and the priest's chat tags already had
  for (const h of HEROES) {
    const n = t[h.id]; if (!n) continue;
    if (TAG[h.id]) { delete FEED_TAG[h.name.toUpperCase()]; FEED_TAG[n.name.toUpperCase()] = TAG[h.id]; }
    h.name = n.name; h.short = n.name; h.cls = n.cls; HNAME[h.id] = n.name;
  }
}
/** The launch on the first Monday (#127): the game screen at launch second T, 474 x 232 (null once it is the game). */
function pkLaunch(T) { const c = launchScreen(T); if (c) setRes(BA_W, GS_H); return c; }
export const PK = {
  /** The launch (#127, aoj.js): the game screen at its second T (474 x 232: the battle area, then the side panel), or null
   *  from LAUNCH_END on; ditherBlack(canvas, a) is its palette-exact fade to black (the town fading in); its cue sheet. */
  launch: pkLaunch,
  ditherBlack: (c, a) => ditherBlack(c, a),
  /** Age of Judgment's desktop icon, the broken halo, 18 x 18 (the monitor's own desktop, ui/monitor.ts). */
  aojIcon: () => { const c = aojIconCanvas(); setRes(BA_W, GS_H); return c; },
  /** The alt-tab's Windows (#237, aoj.js), 474 x 232: the desktop, and the monitor's mode box for the screen it goes to. */
  switchDesk: () => { const c = switchDesk(); setRes(BA_W, GS_H); return c; },
  switchOsd: (to) => { const c = switchOsd(to); setRes(BA_W, GS_H); return c; },
  launchSheet: () => ({ sound: LAUNCH_SOUND, loops: LAUNCH_LOOPS, music: LAUNCH_MUSIC, end: LAUNCH_END }),
  ready: () => !!PK_READY && TC !== null,
  /** Dev (#237): warn in the console when a text draw asks for a face, weight or slant that isn't loaded. */
  fontCheck: (on) => { FONT_CHECK = !!on; FONT_SEEN.clear(); },
  /** For the tests (#237): each text style's font, whether that face is loaded as asked, and the share of its inked
   *  pixels that come out partial (0 at the face's own size: every font pixel lands on a grid pixel), and the share
   *  near half cover (fragile: where the engine's alpha > 127 cut is a guess at the glyph's shape). */
  fontAudit: () => {
    const c = document.createElement('canvas'); c.width = 1100; c.height = 60; const g = c.getContext('2d', { willReadFrequently: true });
    const SAMPLE = 'The quick brown fox jumps over 13 lazy dogs: AGE OF JUDGMENT. Hide the game before she sees it.';
    const one = (key, font, F = null, exempt = false) => {
      const m = /^(?:(\d{3}) )?[\d.]+px "?([^"]+)"?$/.exec(font);
      g.clearRect(0, 0, 1100, 60);
      if (F) rasterText(g, SAMPLE, F); else { g.font = font; g.letterSpacing = '0px'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(SAMPLE, 4, 40); }   // a style as the engine sets it
      const d = g.getImageData(0, 0, 1100, 60).data; let ink = 0, part = 0, frag = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i]) { ink++; if (d[i] > 24 && d[i] < 232) part++; if (d[i] > 63 && d[i] < 192) frag++; }
      return { key, font, loaded: fontLoaded(m[2], m[1] ? +m[1] : 400), partial: ink ? part / ink : 1, fragile: ink ? frag / ink : 1, exempt };
    };
    return [...Object.entries(FONTS).map(([k, F]) => one(k, fontOf(F), F)), ...LOGO_FONTS.map((f) => one('logo', f, null, true))];
  },
  /** The party's names and classes (see pkHeroNames), once at start. */
  heroNames: pkHeroNames,
  /** A class's colour on the RPG's palette (knight steel, rogue ember, mage violet, priest gold), as #rrggbb, for the DOM. */
  classHex: (cls) => PAL_BASE.PAL[P[CLASS_COL[cls]]],
  battleArea: pkBattleArea,
  panel: pkPanel,
  /** The phone in your hand (V8, #73): a 126 x 252 canvas and its hit regions (its pixels). */
  phone: (vm, t) => livePhone(vm, t),
  /** Her panel (V4, #69; grid doc 7b): the game's webcam canvas (296 x 532) dithered onto the grid, her PC-98 UI under it;
   *  148 x 360 and the UI's hit regions. */
  her: (src, st, t) => drawHerLive(src, st, t),
  /** The energy break (V5, #70; grid doc 7c) over the right screen, 492 x 360: bg (the right screen, when it should be
   *  dimmed anew) or null, the game's view of the step; and its hit regions. ebWarm bakes ahead (ms), ebMap says where
   *  things are on screen, ebCursor gives the CSS cursor. */
  ebreak: (bg, st, t) => drawEbLive(bg, st, t),
  ebWarm: (n, ms) => ebWarm(n, ms),
  ebMap: EB_MAP,
  ebCursor: (kind) => ebCursorURL(kind),
  /** The dog's NO SIGNAL (V6, #71): the monitor's message box drifting on black, 474 x 232. */
  noSignal: (t) => drawNoSignal(t),
  /** She turned the monitor off (#207): the monitor's own message box, the seconds left. */
  monitorOff: (t, secs) => drawNoSignal(t, DESK_VARIANT, 1, ['MONITOR OFF', `She turned it off: ${secs} s`, 'The party fights on.']),
  /** The cuddle break (V9, #74; grid doc 7g) over the right screen, 492 x 360: bg (the right screen, four times a second,
   *  or null), st { p, warmth, jerk, near, mx, my (window px, null off it), secs }, and the close box's hit. */
  cuddle: (bg, st, t) => drawCuddleLive(bg, st, t),
  /** The plan (V9, #74; grid doc 7g) over the whole frame, 640 x 360: frame (what is behind, or null to keep it), the
   *  game's layout (ui/plan.ts); hits: the close box, then the sheet. */
  plan: (frame, layout, t) => drawPlanLive(frame, layout, t),
  /** The morning (V10, #75; grid doc 7h): her CG by how the night ended, the summary, the caption; 640 x 360 and the
   *  pink button's hit. scene: green, yellow, red or unplugged. */
  morning: (scene, data, hover) => drawMorningLive(scene, data, hover),
  /** The night's results (#205), her plum window over a night sky; t: seconds since it came up (the medallions land). */
  results: (data, t, hover) => drawResultsLive(data, t, hover),
  /** Her questions when she leans in (#207): her PC-98 window over the frame, see-through elsewhere. */
  herAsk: (v, t) => drawHerAsk(v, t),
  /** The small pieces (V11, #76; grid doc 7k). Full frame, 640 x 360: pause; How to hide over the frame dimmed
   *  (frame or null to keep; black when paused); the microsleep's lids (lid 0..1) over the frame. Right screen,
   *  492 x 360: away from the PC (st { what, left, total } or { ask, yes, no }); the Goblin Fuel inspect window. */
  pause: (t) => drawPauseLive(t),
  howto: (frame, o, t, black) => drawHowtoLive(frame, o, t, black),
  micro: (frame, lid, t) => drawMicroLive(frame, lid, t),
  away: (bg, st, t) => drawAwayLive(bg, st, t),
  /** The lap sit (fan-service 10, #86; grid doc 7m): the back of her head and her shoulder over the battle's left third,
   *  transparent, 640 x 360. o { say: her line by her head ('ooh, shiny'), mouse }. */
  /** Her photo opened beside the phone (fan-service 5, #92): 640 x 360, transparent; hits: the close box, the window
   *  (nothing), then the rest of the frame (closes it). o { first (the Goodwill chip), time }. */
  /** The phone's close box (#104): the grey disc with the red cross (the old .mg-close), at the grid's own pixel,
   *  12 x 12, a dark rim so it reads on anything; hot = pointed at. */
  closeBox: (hot) => {
    const c = document.createElement('canvas'); c.width = 12; c.height = 12;
    c.getContext('2d').drawImage(smLayer(12, 12, () => {
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
        const d = Math.hypot(i + 0.5 - 6, j + 0.5 - 6); if (d > 6) continue;
        putI(i, j, d > 5 ? P.void : d > 4.1 ? P.moon : j < 5 ? (hot ? P.moon : P.s5) : (hot ? P.s5 : P.s4));
      }
      for (let k = 0; k < 5; k++) for (const o of [0, 1]) { putI(3 + k + o, 3 + k, P.crimson); putI(8 - k - o, 3 + k, P.crimson); }
    }), 0, 0);
    return c;
  },
  photo: (key, t, o) => {
    const c = smCanvas('photo', 640, 360), g = c.getContext('2d'); g.clearRect(0, 0, 640, 360);
    PHONEOS.photoWindow(g, key, t, o || {});
    const w = PHONEOS.SELFIE_W + 12, h = PHONEOS.SELFIE_H + 22, x = 356, y = 50;
    return { canvas: c, hits: [{ x: x + w - 15, y, w: 14, h: 14, act: 'photoClose', arg: '' }, { x, y, w, h, act: 'photoNoop', arg: '' }, { x: 0, y: 0, w: 640, h: 360, act: 'photoClose', arg: '' }] };
  },
  /** Lean in (V12, #77; grid doc 7l): his view through the crack, 492 x 360 over the right screen. o { act, stage, u,
   *  slit, focus, mirror: 'off' | 'clear' | 'fog', look: 'busy' | 'tell' | 'sees', bar, t }. */
  lean: (o) => drawLean(o),
  lap: (t, o) => { const c = smCanvas('lap', 640, 360), g = c.getContext('2d'); g.clearRect(0, 0, 640, 360); lapOver(g, t, o || {}); return c; },
  inspect: (bg, o, t) => drawInspectLive(bg, o, t),
  /** A coach mark over the whole frame, transparent (V11): id, { title, text }; hits: the close box, then the callout. */
  /** Q4, the Excel clicker (#182; design-archive-0.158:design/q4): the game screen, 474 x 232, from the game's view (render/q4View.ts). */
  q4: (st, t) => drawQ4Live(st, t),
  /** What a click at (x, y) on Excel means (q4rHit): { a, c, id, tip }. */
  q4Hit: (x, y, st) => q4Hit(x, y, st),
  /** Excel's pointers as CSS cursors: 'arrow', 'cell', 'fill'. */
  q4Cursor: (kind) => q4Cursor(kind),
  /** The title screen (#198): one frame, 640 x 360 ({ t, twist, fade, prompt, next, ver }), or null until its picture
   *  has loaded. */
  title: (o) => drawTitleLive(o),
  /** When the title's intro (#201) has all landed, seconds from its opening. */
  titleIntroEnd: () => titleIntroEnd(),
  /** The title's Fullscreen button (#229) as last drawn, grid px, or null. */
  titleFs: () => titleFsBox(),
  /** The town (#230): a point on a building's own pixels, grid px (for the tests). */
  townPoint: (id) => isoTownPoint(id),
  /** The crowd (#231): the walkable ground (px), how many walk and stand, who is speaking (for the tests). */
  /** The town's frame cost: n frames of the live town on its last view model (ms each; tests, #231). */
  crowdShow: (v) => { CROWD_SHOW = v || null; },
  /** The walkable ground's share in each quarter (split at i, j = split), for the crowd test's spread (#236). */
  crowdQuarters: (split) => { const q = [0, 0, 0, 0]; for (let i = 0; i < 108; i += 0.5) for (let j = 0; j < 108; j += 0.5) if (isoWalkable(i, j) && !isoOnSteps(i, j)) q[(i >= split ? 1 : 0) + (j >= split ? 2 : 0)]++; const T = q.reduce((a, b) => a + b); return q.map((v) => v / T); },
  benchTown: (n) => { if (!BENCH_VM || !BENCH_VM.town) return null; const c = LIVE_CANVAS.getContext('2d'), t0 = performance.now(); for (let k = 0; k < n; k++) liveTown(c, BENCH_VM.town, 100 + k / 60); return (performance.now() - t0) / n; },
  /** The town's tag and depth maps over a rectangle (tests). */
  townMaps: (x0, y0, w, h) => { const L = ISO_LAYER, bt = [], dep = []; if (L) for (let y = y0; y < y0 + h; y++) { const a = [], b = []; for (let x = x0; x < x0 + w; x++) { a.push(L.BT[y * BA_W + x]); b.push(Math.round(L.DEP[y * BA_W + x])); } bt.push(a); dep.push(b); } return { bt, dep }; },
  crowdInfo: () => ({ area: crowdArea(), people: CROWD_LIVE ? CROWD_LIVE.agents.length : 0, players: PLAYERS.length + 1, chat: CHAT.cur ? { p: CHAT.cur.p.name, line: CHAT.cur.line, s: CHAT.cur.s, e: CHAT.cur.e, cut: !!CHAT.cur.cut } : null, log: CHAT.log.map((c) => ({ p: c.p.name, line: c.line, s: c.s, e: c.e, cut: !!c.cut })), lines: MMO_LINES.length }),
  /** A fresh crowd run for secs (1/30 s steps), sampled every `every` s: where everyone is and what they're doing. */
  crowdRun: (seed, secs, every, levels) => {
    const S = crowdSim(seed, levels), L = ISO_LAYER, out = [], dt = 1 / 30; let next = 0;
    for (let k = 0; k * dt <= secs; k++) {
      if (k) crowdStep(S, dt);
      if (S.now + 1e-9 < next) continue;
      next += every;
      out.push({ t: S.now, inside: S.agents.filter((a) => a.inside).length, acts: S.agents.map((a) => a.act), people: crowdPeople(S).map((pe) => { const [x, y] = isoP(pe.i, pe.j, pe.z).map(Math.round), k2 = y * BA_W + x; return { n: pe.player ? pe.player.name : pe.post || 'folk', post: pe.post, i: pe.i, j: pe.j, x, y, act: pe.act, walk: isoWalkable(pe.i, pe.j), onSteps: isoOnSteps(pe.i, pe.j), door: !!pe.door, steps: !!pe.steps, fade: pe.fade, bt: L ? L.BT[k2] : -1, bt2: L ? L.BT[k2 + 2 * BA_W] : -1, dep: L ? L.DEP[k2] : -1 }; }) });
    }
    return out;
  },
  coach: (id, o, t) => drawCoachLive(id, o, t),
  /** The tutorial's callout (#194), over the whole frame: { form, title, lines, rect, side, first, noClose, foot }. */
  tut: (o, t) => drawTutLive(o, t),
  /** The frame rectangle a built coach mark pointed at (lean in's door, slit and eye: they move with the lean). */
  coachRect: (id) => coachTarget(id),
  /** The pause record, How to play (#194): { groups, tab, tiles, tonight, off }; hits: tabs, Back, reset, on / off. */
  record: (o, t) => drawRecordLive(o, t),
  /** A tooltip over the whole frame, transparent (V11): { style: desk | pc | her, title, key, lines, note } at the pointer. */
  tip: (tip, x, y) => drawTipLive(tip, x, y),
  /** Caught (V7, #72; grid doc 7e): the full-frame scare, 640 x 360. rung 1 to 3, T seconds since the catch, cost the line. */
  caught: (rung, T, cost) => drawCaughtLive(rung, T, cost),
  /** The cable fix (V6): start it on the game's deal and rule; the pointer in scene px; draw it over the right screen. */
  cableStart: (deal, plug, elapsed) => { cableGame(deal, plug, elapsed); },
  cableDown: (x, y) => !!(CABLE.live && CABLE.live.down(x, y)),
  cableMove: (x, y) => !!(CABLE.live && CABLE.live.move(x, y)),
  cableUp: () => { if (CABLE.live) CABLE.live.up(); },
  cableWarm: (ms) => ebBakeStep(cableJob(), ms),
  /** Where each lying plug's face and each socket are (scene px), for the tests. */
  cablePoints: () => { const d = CABLE.deal; return { plugs: [0, 1, 2, 3].map((p) => camP(CABLE_CAM, CB.rest[p][0], (PORTS[d.kinds[p]].hh * PS) / 2, CB.rest[p][1] + (PORTS[d.kinds[p]].L * PS) / 2)), slots: CB.slots.map((x) => camP(CABLE_CAM, x, CB.y, CB.back + 4.6)) }; },
  cableDragging: () => !!(CABLE.live && CABLE.live.drag),
  cables: (bg, t) => drawCablesLive(bg, t),
  /** The right screen around the game screen (V3, #68): desk, bezel, taskbar, keyboard, phone, cards; 492 x 360.
   *  phase 1 builds the frame and returns null, phase 2 lights it and returns it (two frames' work); 0 does both. */
  desk: (src, st, t, phase = 0) => drawDeskLive(src, st, t, phase),
  /** The game chat (#138), its own layer over the desk: rows (oldest first), whether the YOU card is above it, how far
   *  back it is scrolled (px) and whether a drag is on (#140). Its canvas, rect (right-screen px), and max, stops,
   *  total, chip for the scroller. */
  feed: (rows, youOn, off, drag) => drawFeedLive(rows, youOn, off, drag),
  init: pkInit,
  /** The whole 640 x 360 frame as the mockup draws it (V1's check against still 00-default). */
  drawFrame: (scene, tScreen, t, moment, her, o) => drawFrame(scene, tScreen, t, moment, her, o || {}),
  drawScreen: (scene, t, o) => drawScreen(scene, t, o || {}),
  palettes: () => ({ moonwell: PAL_BASE.PAL, pc98: PC98, desk: deskSet(DESK_VARIANT).PAL }),
};
