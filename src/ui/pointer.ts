// The in-game pointer (P1; claude/loot-night-pointer-handoff.md). The OS cursor goes inside the frame: the game draws its own.
// One pointer for real life (an arrowhead without a stem, with an open hand and a fist for drags and two badges, "not now"
// and "wait"); inside the monitor's picture the PC decides: Age of Judgment's gilded sword (a gauntlet fist while dragging
// there), or Windows 98's own pointers, which stay the CSS cursors built for Excel (as do the webcam's eye, the lean and the
// cuddle's hand). main.ts says what is under the hotspot (ptrInit's zone); this file turns that into a state, picks the
// sprite and puts it on the screen.
//
// How it gets on screen (my call, for Paweł's review): one DOM sprite, a canvas moved on pointermove at input rate, with
// cursor: none on the frame. Not a CSS cursor: Chromium shows the system arrow in place of a custom cursor image over 32 x 32
// CSS px wherever it would cross the window's edge, and ours is over 32 from x3 (the arrow 36 x 48, the sword 54 x 54), so the
// game's pointer would turn into the OS one along the frame's edges in a full window. A CSS cursor's hotspot can also only be a
// whole CSS px, which at devicePixelRatio 1.25 or 1.5 is not a whole grid pixel.
import { PK } from 'virtual:pagekit';
import { pointerPref } from './prefs';

// ---------------------------------------------------------------- the sprites (the handoff's final pixels; '.' is clear)
type Spr = { rows: string[]; hot: [number, number] };
const SPR: Record<string, Spr> = {
  arrow: { hot: [1, 1], rows: [
    'OOO.........', 'OLOO........', 'OLFOO.......', 'OLFFOO......', 'OLFFFOO.....', 'OLFFFFOO....', 'OLFFFFFOO...', 'OLFFFFFFOO..',
    'OLFFFFFFFOO.', 'OLFFFFFSSSO.', 'OLFFFSSOOOO.', 'OLFFSOOO....', 'OLFSOO......', 'OLSOO.......', 'OSOO........', 'OOO.........'] },
  hand: { hot: [6, 6], rows: [
    '....OOOOOOO....', '....OLOLOLOOO..', '..OOOLOLOLOLO..', '..OLOLOLOLOLO..', '..OLOLOLOLOLO..', '..OLOLOLOLOLO..', 'OOOLFFFFFFFFO..',
    'OLOLFFFFFFFFO..', 'OSFFFFFFFFFFO..', 'OOSFFFFFFFFFO..', '.OOSFFFFFFFSO..', '..OOLFFFFFFOO..', '...OSSSSSSSO...', '...OOOOOOOOO...'] },
  fist: { hot: [6, 7], rows: [
    '...............', '...............', '...............', '..OOOOOOOOOO...', '..OLLOLLOLLOO..', '..OLFOLFOLFFO..', '.OOLFFFFFFFFO..',
    'OOLFFFFFFFFFO..', 'OSFFFFFFFFFFO..', 'OOSFFFFFFFFFO..', '.OOSFFFFFFFSO..', '..OOLFFFFFFOO..', '...OSSSSSSSO...', '...OOOOOOOOO...'] },
  sword: { hot: [1, 1], rows: [
    '0000..............', '013000............', '0413500...........', '00413500..........', '.00413500.........', '..00413500........',
    '...00413500.......', '....00413500......', '.....00413500000..', '......0041300670..', '.......004106700..', '........0006700...',
    '........00879a00..', '........087009a00.', '........0000008800', '.............08bc0', '.............00770', '..............0000'] },
  gauntlet: { hot: [9, 6], rows: [
    '.........000......', '......000010000...', '.....00101880100..', '....0018a18a18800.', '....0aaaaa8a18a100', '...001188aaa18a110',
    '...018666a1aaaa180', '...00aaaa18688aa00', '....0118866661680.', '....00aaaaaaaaa00.', '...00333333333300.', '...05ddddbbdddde0.',
    '...05ddddccdddde0.', '...005eeeeeeeee00.', '....000000000000..'] },
  // the open gauntlet (Paweł, 0.205.0): Age of Judgment's "can grab", in the gauntlet fist's own colours (key below)
  gauntletOpen: { hot: [9, 11], rows: ['......0000........', '......0160000.....', '...0000860160.....', '...0160aa0860000..', '...0860860aa0160..', '...0aa0860860860..', '...0860aa0860aa0..', '0000860860aa0860..', '0160aa0860860860..', '0860860aa0860aa0..', '0860111888886660..', '0860888888886660..', '0860888888886660..', '0000777777777770..', '...0333333333330..', '...05dddbbdddde0..', '...05dddccdddde0..', '...0000000000000..'] },
  // Windows 98's own pointers (0.205.0, Paweł: the old ones looked like the system's): stylised, as big as the game's, the
  // Win98 button grey body with a moon bevel and a darker grey edge, a void outline and a hard drop shadow (0.205.1: not blue, Paweł) (key WIN_KEY)
  w_arrow: { hot: [0, 0], rows: ['O...........', 'OO..........', 'OLO.........', 'OLFO........', 'OLFFO.......', 'OLFFFO......', 'OLFFFFO.....', 'OLFFFFFO....', 'OLFFFFFFO...', 'OLFFFFFFSO..', 'OLFFFSOOOOO.', 'OLSOLSODDDDD', 'OSODOLSO....', 'OODDOLSOD...', 'ODD..OLSO...', '.D...OLSOD..', '......OODD..', '.......DD...'] },
  w_cell: { hot: [5, 5], rows: ['....OOOO.....', '....OLSOD....', '....OLSOD....', '....OLSOD....', 'OOOOFFFFOOOO.', 'OLLLFFFFLLSOD', 'OLSSFFFFSSSOD', 'OOOOFFFFOOOOD', '.DDDOLSODDDDD', '....OLSOD....', '....OLSOD....', '....OOOOD....', '.....DDDD....'] },
  w_fill: { hot: [5, 5], rows: ['....LOL....', '....LOL....', '....LOL....', '....LOL....', 'LLLLLOLLLLL', 'OOOOOOOOOOO', 'LLLLLOLLLLL', '....LOL....', '....LOL....', '....LOL....', '....LOL....'] },
  hourglass: { hot: [0, 0], rows: ['OOOOOOO', 'OMMMMMO', 'OOMGMOO', '.OOGOO.', 'OOMOMOO', 'OMGGGMO', 'OOOOOOO'] },
  noentry: { hot: [0, 0], rows: ['..OOOOO..', '.OOCCCOO.', 'OOCCOOCOO', 'OCOCCOOCO', 'OCOOCCOCO', 'OCOOOCCCO', 'OOCOOOCOO', '.OOCCCOO.', '..OOOOO..'] },
};
/** Where a badge sits (its top left, in the pointer's pixels). */
const BADGE_AT: Record<string, Record<string, [number, number]>> = { arrow: { hourglass: [7, 10], noentry: [6, 9] }, sword: { hourglass: [11, 11], noentry: [9, 9] }, w_arrow: { hourglass: [7, 11] } };

// ---------------------------------------------------------------- the colours: palette slots, never new hexes
// The game's pointer: void and moon (the shared core) and the shade, Graphite's neutral grey nearest the handoff's stand-in
// #9b9b9b. The sword and the gauntlet: Moonwell 32. The badges: void, moon, gold, crimson. Every hex is checked against its
// palette when the sprites are first baked; one that isn't there is listed in ptrInfo().offPalette (and drawn anyway, so it shows).
const GAME_KEY = { O: '#0a0814', L: '#f2efdc', F: '#f2efdc', S: '' };   // S: filled from the Graphite palette
const AOJ_KEY: Record<string, string> = { 0: '#0a0814', 1: '#f2efdc', 4: '#81c1c8', 3: '#5398b5', 5: '#39719d', 8: '#c7b18c', 6: '#aa8667', 7: '#8a614d', 9: '#6a4240', a: '#452c3d', b: '#d23c5a', c: '#852e30', d: '#263160', e: '#1e1a3e' };
const WIN_KEY: Record<string, string> = { O: '#0a0814', L: '#f2efdc', F: '#c9c3b8', S: '#8d8479', D: '#2b2723' };   // void, moon bevel, Graphite u6 body (Win98's button grey), u5 shade, u2 drop shadow
const WIN_FILL_KEY: Record<string, string> = { O: '#0a0814', L: '#f2efdc' };
const BADGE_KEY: Record<string, string> = { O: '#0a0814', M: '#f2efdc', G: '#f1a934', C: '#d23c5a' };
const PALE_GOLD = '#fae299', GOLD = '#f1a934', COPPER = '#c16229', PALE_STEEL = '#81c1c8';
let shade = '', offPalette: string[] = [], checked = false;
const hexRGB = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function checkPalettes() {
  if (checked || !PK.ready()) return; checked = true;
  const pal = PK.palettes(), moon = pal.moonwell.map(h => h.toLowerCase()), desk = pal.desk.map(h => h.toLowerCase());
  // the shade: the Graphite palette's neutral greys (channels within 12 of each other), the nearest to #9b9b9b
  const want = hexRGB('#9b9b9b');
  shade = desk.filter(h => { const c = hexRGB(h); return Math.max(...c) - Math.min(...c) <= 12; })
    .sort((a, b) => dist(hexRGB(a), want) - dist(hexRGB(b), want))[0] ?? '#8e858d';
  GAME_KEY.S = shade;
  const need: [string, string[]][] = [
    ...[GAME_KEY.O, GAME_KEY.L, ...Object.values(WIN_KEY)].map(h => [h, desk] as [string, string[]]),
    [PALE_GOLD, [...desk, ...moon]],   // the game's pointer's "can click": Moonwell's pale gold (Graphite has no gold of its own past the core's; flagged in the notes)
    ...[...Object.values(AOJ_KEY), PALE_GOLD, GOLD, COPPER, PALE_STEEL, ...Object.values(BADGE_KEY)].map(h => [h, moon] as [string, string[]]),
  ];
  offPalette = [...new Set(need.filter(([h, p]) => !p.includes(h.toLowerCase())).map(([h]) => h))];
  if (offPalette.length) console.warn('[pointer] colours not in their palette:', offPalette);
}
const dist = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

// ---------------------------------------------------------------- states
export type PtrWorld = 'game' | 'aoj' | 'win' | 'native' | 'hide';
export type PtrWin = 'arrow' | 'cell' | 'fill';
export type PtrBase = 'point' | 'click' | 'grab' | 'hold' | 'nope';
/** What main.ts says is under the hotspot. native: a CSS cursor to show as it was built (Windows 98's, the webcam's eye). */
export type PtrZone = { world: PtrWorld; base: PtrBase; native?: string; wait?: boolean; win?: PtrWin };
export type PtrState = 'point' | 'click' | 'pressed' | 'grab' | 'hold' | 'nope' | 'wait';

/** Which sprite, colours and badge a world and a state draw. */
function look(world: 'game' | 'aoj' | 'win', st: PtrState, win: PtrWin = 'arrow'): { spr: string; vari: string; badge: string } {
  if (world === 'win') return st === 'wait' ? { spr: 'w_arrow', vari: '', badge: 'hourglass' } : { spr: 'w_' + win, vari: '', badge: '' };   // Windows keeps its own behaviour: no hand, no no-entry
  if (world === 'aoj') {
    if (st === 'hold') return { spr: 'gauntlet', vari: '', badge: '' };
    if (st === 'wait') return { spr: 'sword', vari: '', badge: 'hourglass' };
    if (st === 'nope') return { spr: 'sword', vari: '', badge: 'noentry' };
    if (st === 'pressed') return { spr: 'sword', vari: 'pressed', badge: '' };
    if (st === 'grab') return { spr: 'gauntletOpen', vari: '', badge: '' };   // an open gauntlet (Paweł, 0.205.0: the sword's "can click" didn't read as grab)
    if (st === 'click') return { spr: 'sword', vari: 'click', badge: '' };
    return { spr: 'sword', vari: '', badge: '' };
  }
  if (st === 'hold') return { spr: 'fist', vari: '', badge: '' };
  if (st === 'grab') return { spr: 'hand', vari: '', badge: '' };
  if (st === 'wait') return { spr: 'arrow', vari: '', badge: 'hourglass' };
  if (st === 'nope') return { spr: 'arrow', vari: '', badge: 'noentry' };
  if (st === 'pressed') return { spr: 'arrow', vari: 'pressed', badge: '' };
  if (st === 'click') return { spr: 'arrow', vari: 'click', badge: '' };
  return { spr: 'arrow', vari: '', badge: '' };
}
function keyFor(spr: string, vari: string): Record<string, string> {
  if (spr === 'w_fill') return WIN_FILL_KEY;
  if (spr.startsWith('w_')) return WIN_KEY;
  if (spr === 'sword' || spr === 'gauntlet' || spr === 'gauntletOpen') {
    const k = { ...AOJ_KEY };
    if (vari === 'click') { k[1] = PALE_GOLD; k.b = GOLD; k.c = COPPER; }
    if (vari === 'pressed') k[1] = PALE_STEEL;
    return k;
  }
  const k: Record<string, string> = { ...GAME_KEY };
  if (vari === 'click') k.L = PALE_GOLD;
  if (vari === 'pressed') { k.L = GAME_KEY.S; k.F = GAME_KEY.S; }
  return k;
}

// ---------------------------------------------------------------- baking: a canvas per sprite, variant, badge and k
const baked = new Map<string, { c: HTMLCanvasElement; hot: [number, number] }>();
function bake(spr: string, vari: string, badge: string, k: number) {
  const id = `${spr}|${vari}|${badge}|${k}`;
  let b = baked.get(id); if (b) return b;
  const S0 = SPR[spr], key = keyFor(spr, vari), at = badge ? BADGE_AT[spr]?.[badge] ?? [0, 0] : null, B = badge ? SPR[badge] : null;
  const w = Math.max(S0.rows[0].length, at && B ? at[0] + B.rows[0].length : 0), h = Math.max(S0.rows.length, at && B ? at[1] + B.rows.length : 0);
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
  const g = c.getContext('2d')!;
  const paint = (rows: string[], km: Record<string, string>, ox: number, oy: number) => rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const col = km[ch]; if (ch === '.' || !col) return; g.fillStyle = col; g.fillRect((ox + x) * k, (oy + y) * k, k, k);
  }));
  paint(S0.rows, key, 0, 0);
  if (at && B) paint(B.rows, BADGE_KEY, at[0], at[1]);
  b = { c, hot: S0.hot }; baked.set(id, b); return b;
}
/** For the contact sheet (test/scripts/pointer_sheet.py): every sprite and state at this k. */
export function ptrSheet(k: number) {
  checkPalettes();
  const out: { name: string; c: HTMLCanvasElement; hot: [number, number] }[] = [];
  for (const world of ['game', 'aoj'] as const) for (const st of ['point', 'click', 'pressed', 'grab', 'hold', 'nope', 'wait'] as PtrState[]) {
    const L = look(world, st), b = bake(L.spr, L.vari, L.badge, k); out.push({ name: `${world}:${st}`, c: b.c, hot: b.hot });
  }
  for (const [name, w, st] of [['win:arrow', 'arrow', 'point'], ['win:cell', 'cell', 'point'], ['win:fill', 'fill', 'point'], ['win:wait', 'arrow', 'wait']] as [string, PtrWin, PtrState][]) {
    const L = look('win', st, w), b = bake(L.spr, L.vari, L.badge, k); out.push({ name, c: b.c, hot: b.hot });
  }
  return out;
}

// ---------------------------------------------------------------- on screen
let cv: HTMLCanvasElement | null = null, zoneOf: ((e: Element | null, cx: number, cy: number) => PtrZone) | null = null;
let globalWait: () => boolean = () => false, scaleOf: () => { k: number; dpr: number } = () => ({ k: 2, dpr: 1 });
let last: { x: number; y: number; buttons: number } | null = null, inside = false;
let holding: { world: 'game' | 'aoj' | 'win' } | null = null, downAt = -1e9, refusedUntil = 0;
let now = { world: 'hide' as PtrWorld, state: 'point' as PtrState, spr: '', native: '' };
let nativeSet = '', modeSet = '';

/** Set up: the zone resolver (main.ts), what makes every input wait (the alt-tab's blackout, the fast boot), and the frame's k. */
export function ptrInit(o: { zone: (e: Element | null, cx: number, cy: number) => PtrZone; wait: () => boolean; scale: () => { k: number; dpr: number } }) {
  zoneOf = o.zone; globalWait = o.wait; scaleOf = o.scale;
  cv = document.createElement('canvas'); cv.id = 'ptrSprite';
  Object.assign(cv.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', zIndex: '2147483647', imageRendering: 'pixelated', display: 'none' });
  document.body.appendChild(cv);
  const move = (ev: PointerEvent) => {
    if (ev.pointerType === 'touch' || !ev.isTrusted) return;
    last = { x: ev.clientX, y: ev.clientY, buttons: ev.buttons }; inside = true;
    if (holding && !(ev.buttons & 1)) holding = null;   // a release we never heard (outside the window, a lost capture)
    update();
  };
  window.addEventListener('pointermove', move, { capture: true, passive: true });
  window.addEventListener('pointerdown', ev => {
    if (ev.pointerType === 'touch' || !ev.isTrusted) return;   // the tests' and the game's own synthetic presses are not the mouse
    last = { x: ev.clientX, y: ev.clientY, buttons: ev.buttons }; inside = true; downAt = performance.now();
    update();
    if (ev.button === 0 && lastBase === 'grab' && (now.world === 'game' || now.world === 'aoj')) holding = { world: now.world };
    update();
  }, { capture: true, passive: true });
  const up = (ev: PointerEvent) => { if (!ev.isTrusted) return; holding = null; if (last) last.buttons = ev.buttons; update(); };
  window.addEventListener('pointerup', up, { capture: true, passive: true }); window.addEventListener('pointercancel', up, { capture: true, passive: true });
  window.addEventListener('blur', () => { holding = null; });
  document.addEventListener('mouseleave', () => { inside = false; update(); });
  document.documentElement.addEventListener('mouseout', ev => { if (!ev.relatedTarget) { inside = false; update(); } });
  applyMode();
}
/** A click the game refused with its soft "nope" (or the realm's refuse): the pointer says "not now" for 0.6 s. Only when the
 *  refusal came from a pointer press (a key that refuses shows nothing). */
export function ptrRefused() { const t = performance.now(); if (t - downAt < 250) { refusedUntil = t + 600; update(); } }
/** Every frame: what is under a pointer that hasn't moved can change (a window opens, the night holds). */
export function ptrTick() { if (last) update(); else applyMode(); }
/** The setting changed (pause, the dev panel). */
export function ptrModeChanged() { applyMode(); update(); }

let lastBase: PtrBase = 'point';
function applyMode() {
  const m = pointerPref();
  if (m !== modeSet) { modeSet = m; document.documentElement.classList.toggle('ptr-game', m === 'game'); }
  if (m === 'system' && cv) cv.style.display = 'none';
}
function setNative(v: string) {
  if (v === nativeSet) return; nativeSet = v;
  document.documentElement.style.setProperty('--ptr-native', v || 'none');
}
function update() {
  applyMode();
  if (!cv || !zoneOf || modeSet !== 'game') { now = { world: 'hide', state: 'point', spr: '', native: '' }; return; }
  checkPalettes();
  if (!last || !inside) { cv.style.display = 'none'; now = { world: 'hide', state: 'point', spr: '', native: '' }; return; }
  const e = document.elementFromPoint(last.x, last.y);
  const vp = document.getElementById('viewport')!.getBoundingClientRect();
  const inFrame = (last.x >= vp.left && last.x < vp.right && last.y >= vp.top && last.y < vp.bottom) || !!e?.closest('#debug');
  if (!inFrame) { cv.style.display = 'none'; setNative(''); now = { world: 'hide', state: 'point', spr: '', native: '' }; return; }   // the letterbox: the OS's own
  const z = zoneOf(e, last.x, last.y); lastBase = z.base;
  if (z.world === 'hide') { cv.style.display = 'none'; setNative('none'); now = { world: 'hide', state: 'point', spr: '', native: '' }; return; }
  if (z.world === 'native') { cv.style.display = 'none'; setNative(z.native || 'none'); now = { world: 'native', state: 'point', spr: '', native: z.native || '' }; return; }
  setNative('');
  // the state, in the handoff's priority: Holding > Wait > Not now > Pressed > Can grab > Can click > Point
  const t = performance.now();
  let st: PtrState;
  if (holding || z.base === 'hold') st = 'hold';
  else if (z.wait || globalWait()) st = 'wait';
  else if (z.base === 'nope' || t < refusedUntil) st = 'nope';
  else if ((last.buttons & 1) && z.base === 'click') st = 'pressed';
  else st = z.base === 'grab' ? 'grab' : z.base === 'click' ? 'click' : 'point';
  const world = st === 'hold' && holding ? holding.world : z.world;
  const L = look(world as 'game' | 'aoj' | 'win', st, z.win), { k, dpr } = scaleOf(), b = bake(L.spr, L.vari, L.badge, k);
  if (cv.width !== b.c.width || cv.height !== b.c.height) { cv.width = b.c.width; cv.height = b.c.height; }
  const sid = `${L.spr}|${L.vari}|${L.badge}|${k}`;
  if (sid !== now.spr) { const g = cv.getContext('2d')!; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(b.c, 0, 0); }
  // the hotspot on the pointer's own device pixel: the sprite's pixels are k device px each, placed on whole device px
  const dx = Math.round(last.x * dpr) - b.hot[0] * k, dy = Math.round(last.y * dpr) - b.hot[1] * k;
  cv.style.width = `${cv.width / dpr}px`; cv.style.height = `${cv.height / dpr}px`;
  cv.style.transform = `translate(${dx / dpr}px, ${dy / dpr}px)`;
  cv.style.display = 'block';
  now = { world, state: st, spr: sid, native: '' };
}

/** For the dev panel and the tests: the setting, what is up and where its colours came from. */
export function ptrInfo() {
  return { mode: pointerPref(), world: now.world, state: now.state, sprite: now.spr.split('|').slice(0, 3).filter(Boolean).join(' '), native: now.native, shade, offPalette: [...offPalette], shown: cv?.style.display === 'block', box: cv ? cv.getBoundingClientRect().toJSON() : null };
}
