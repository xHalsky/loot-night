// Goblin Fuel, the energy break (#61, #62; the look: V5, #70, grid doc 7c). Five steps in the desk's glass window over
// the right screen, drawn by the renderer (render/page/ebreak.js, through PK.ebreak):
// 1 Drawer: grab the handle and pull the drawer out.
// 2 Grab: drag a can out of the drawer to its spot on the desk, right of the mouse mat.
// 3 Open: the whole can on the desk; pull the tab up until the seal pops.
// 4 Drink: close on him, side-on. One click picks the can up and it follows the mouse; hold Space to tilt it, let go
//   to tilt back. 85% down for the full boost.
// 5 Toss: the room behind him; one throw. A miss stays on the floor for good (S.g.floorCans).
// This file keeps each step's input and moment-to-moment state, runs the physics (systems/fuelPhysics.ts) and hands the
// renderer a view of it. Pointers are scene px (392 x 258, the renderer's cameras); PK.ebMap turns them into the
// physics' px and back. The rules are systems/monster.ts (code names say "monster").
import { PK } from 'virtual:pagekit';
import { T } from '../config/tuning';
import { S, type MonsterGame } from '../core/state';
import { monsterDrawerOpen, monsterPlaced, monsterOpenCan, monsterCough, monsterDrank, monsterClank, monsterTossed, trickTier } from '../systems/monster';
import { type Trick, newTrick, trickCatch, trickTick, trickBail, trickLand, trickLine, CALLOUTS, HEIGHT_WORDS } from '../systems/trick';
import {
  type V, type Pour, type Toss, newPour, stepPour, share, inCan, inAir, holeAt, flowK, pourSpeed, MOUTH, DRINK_OFF, drinkPose, drinkGeom,
  newToss, launch, stepToss, tossStyle, tossPoses, inBinAt, HAND, CAB, CR, GRAV, BIN,
} from '../systems/fuelPhysics';
import { sfx, fuelFizz, fuelMusicSting, audioTime } from './audio';
import { fuelMusicResult } from './fuelMusic';
import { verdictWrap } from '../render/verdict';
import { type CallStream, newCallStream, callPush, callTick, callView } from '../render/trickCalls';
import { planMiss, rollAt, nextPileId, trimPile, planeFrame, type Roll, type CanFrame, type PileCan } from '../systems/pile';

/** The scene inside the window, in right-screen grid px (the renderer's EB_SC and its size). */
export const EB_SCENE = { x: 50, y: 68, w: 392, h: 258 };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (x: number) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

let lastGame: MonsterGame | null = null, lastStage = '', lastT = 0, tilting = false;
let ptr = { x: 0, y: 0 };                                   // the pointer, scene px
const G = () => { const g = S.g.night?.game; return g && g.kind === 'monster' ? g : null; };
const cansInDrawer = () => clamp(S.g.monsters, 1, 3);
/** Space held / let go (main.ts): tilts the can while drinking. */
export function monsterTilt(on: boolean) { tilting = on; }

// 1 the drawer, in cm pulled out (the renderer's camera knows where its handle is)
const DR_OPEN = 22;
let drawer = 0, drawerHold: { dy: number } | null = null, drawerTo = -1, slideCd = 0;
// 2 the can, along its way from the drawer to its spot (0 in the drawer, 1 on the spot)
let carry = false, grabK = 0, placedT = -1;
// 3 the tab (1: the seal gives)
let tab = 0, tabHold: { y0: number; l0: number } | null = null, popT = -1, creakCd = 0;
// 4 the drink
let pour: Pour = newPour(), doneT = -1, splashCd = 0, lastA = 0, slosh = 0.4, outRate = 0, lastLeft = 0;
let coughN = 0;   // #428 the coughs this drink (for the tests: one cough sound each)
let catches: [number, number, number][] = [], poolK = 0, poolOver: number | null = null;   // #413 the stills can set the level shown (view only)   // #408 where and when drops went into his mouth (scene px, pour time): the slide to the throat (view only)   // #404 the drops coming out a second (smoothed): the fizz
// #399 the Trick pour: its score; #410 its callouts as particles (render/trickCalls.ts), each notch's line in turn
// #400 the title's try-out (ui/fuelTry.ts): the same break, but its tier bonuses are only named (there is no night to apply them to).
// Each step's real seconds and the throw's result are kept for its playtest log line.
let tryout = false, stageT: Record<string, number> = {}, tossRes: { inBin: boolean; style: string } | null = null;
export function setTryout(on: boolean) { tryout = on; }
export const breakReport = () => ({ steps: { ...stageT }, toss: tossRes ? { ...tossRes } : null, trick: { score: trick.score, tier: trick.tier, line: trickLine(trick) }, drunk: share(pour) });
let trick: Trick = newTrick(), calls: CallStream = newCallStream();
// 5 the throw
let toss: Toss = newToss([]), aim: V | null = null, aimFrom: V = [0, 0], tossDone = -1, verdict = '', clankCd = 0, binCans = 0, tossIn = false, tossSty: 'swish' | 'bank' | 'rim' = 'swish';
// #401: a miss leaves the slice as it lands and rolls in 3D to its rest (systems/pile.ts); its rattle ticks as it goes
let pileRef: PileCan[] | null = null, visitPile: PileCan[] = [];
let roll: Roll | null = null, rollT = 0, rattleAt = 0, lastRoll: CanFrame | null = null;

function reset(g: MonsterGame) {
  lastGame = g; stageT = {}; tossRes = null; lastStage = ''; tilting = false;
  drawer = 0; drawerHold = null; drawerTo = -1; carry = false; grabK = 0; placedT = -1;
  tab = 0; tabHold = null; popT = -1;
}
function enterStage(stage: string) {
  pace('enter:' + stage);
  if (stage === 'drink') { pour = newPour(); doneT = -1; coughN = 0; lastA = 0; slosh = 0.4; outRate = 0; lastLeft = 0; catches = []; poolK = 0; trick = newTrick(); calls = newCallStream(); }
  if (stage === 'toss') {
    const bin = S.g.night?.bin ?? []; binCans = bin.length;
    // #401: only the bin's cans are bodies; the floor's misses are dressing, drawn by the renderer from the pile
    toss = newToss(bin); aim = null; tossDone = -1; verdict = ''; roll = null; rollT = 0; lastRoll = null;
    visitPile = trimPile(S.g.floorCans, T.MONSTER_FLOOR_CANS_MAX - 1);   // room for this one: the oldest goes now, so the picture and the plan agree
    PK.ebPile(visitPile); pileRef = S.g.floorCans;
  }
}

// ---------- the physics' px and the scene's ----------
/** The drink: the physics' px are the scene's plus DRINK_OFF (#398: one model of him for both; the can is drawn 1:1). */
const drinkOff = (): V => [DRINK_OFF[0], DRINK_OFF[1]];
const tossScene = (x: number, y: number) => PK.ebMap.tossToScene(x, y);
const tossPhys = (x: number, y: number): V => { const p = PK.ebMap.sceneToToss(x, y); return [p[0], p[1]]; };
const PULL = () => T.MONSTER_TOSS_PULL, LAUNCH = () => T.MONSTER_TOSS_LAUNCH;

// ---------- input (main.ts hands over the scene px) ----------
export function monsterDown(x: number, y: number) {
  const g = G(); if (!g || S.g.paused) return false;
  ptr = { x, y };
  // #396: every zone is the whole object plus a wide margin, and a drag only has to go the right way, never to a spot
  if (g.stage === 'drawer') {   // anywhere below the desk's front edge
    if (y > PK.ebMap.deskEdge() && drawerTo < 0) { drawerHold = { dy: y - PK.ebMap.drawerHandle(drawer)[1] }; }
    return true;
  }
  if (g.stage === 'grab' && !carry && placedT < 0) {   // anywhere in the open drawer: the front can
    const [x0, y0, x1, y1] = PK.ebMap.drawerBox();
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) { carry = true; }
    return true;
  }
  if (g.stage === 'open' && popT < 0) {   // the can's top third, or up to MONSTER_TAB_ZONE_PX above it
    const [cx, cy, cw, ch] = PK.ebMap.openCan();
    if (x >= cx && x <= cx + cw && y >= cy - T.MONSTER_TAB_ZONE_PX && y <= cy + ch / 3) tabHold = { y0: y, l0: tab };
    return true;
  }
  if (g.stage === 'drink' && doneT < 0) { if (!pour.held) { pour.held = true; } return true; }   // one click picks the can up; it follows the mouse (#429: no UI tick anywhere in the break)
  if (g.stage === 'toss' && !toss.thrown && tossDone < 0) { aimFrom = tossPhys(x, y); aim = [0, 0]; }   // anywhere in the room: the pull is from where you pressed
  return true;
}
export function monsterMove(x: number, y: number) { ptr = { x, y }; }
export function monsterUp() {
  const g = G(); if (!g) return;
  if (drawerHold) { drawerHold = null; drawerTo = drawer > DR_OPEN * T.MONSTER_DRAWER_LETGO ? DR_OPEN : 0; }   // past a quarter: it slides open by itself
  if (carry && g.stage === 'grab') { carry = false; if (grabK > 0.6 || ptr.y < PK.ebMap.deskEdge()) { placedT = 0; sfx.canOnDesk(); pace('placed'); } }   // let go anywhere over the desk top: it snaps to its spot
  tabHold = null;
  if (aim) throwCan();
}
/** Grabbing (for the cursor): the fist while something is held. */
export function monsterGrabbing() { return !!(drawerHold || carry || tabHold || aim || (G()?.stage === 'drink' && pour.held)); }
function throwCan() {
  if (!aim) return;
  const [px, py] = aim;
  aim = null;
  if (Math.hypot(px, py) < 10) return;                     // barely pulled: nothing happens
  launch(toss, px, py); sfx.flip();
}

// ---------- each frame: the steps' motion, then what the renderer draws ----------
function stepDrawer(g: MonsterGame, dt: number) {
  if (drawerHold) {
    // the drawer follows the hand: the pull that puts the handle under the pointer (it sticks a little at first)
    const want = ptr.y - drawerHold.dy;
    let best = drawer, bd = 1e9;
    for (let o = 0; o <= DR_OPEN; o += 0.25) { const d = Math.abs(PK.ebMap.drawerHandle(o)[1] - want); if (d < bd) { bd = d; best = o; } }
    if (drawer === 0 && best < 1.2) best = 0;
    const dv = best - drawer; drawer = best;
    slideCd -= dt;
    if (Math.abs(dv) > 0.4 && slideCd <= 0) { sfx.drawerSlide(clamp(Math.abs(dv) / 3, 0, 1)); slideCd = 0.07; }
    if (drawer >= DR_OPEN - 0.3 && g.stage === 'drawer') { drawerHold = null; drawerTo = DR_OPEN; }
  } else if (drawerTo >= 0) {
    const before = drawer;
    drawer += (drawerTo - drawer) * Math.min(1, dt * 12);
    slideCd -= dt; if (Math.abs(drawer - before) > 0.3 && slideCd <= 0) { sfx.drawerSlide(0.5); slideCd = 0.08; }
    if (Math.abs(drawer - drawerTo) < 0.15) {
      drawer = drawerTo; drawerTo = -1; sfx.drawerThunk(); if (drawer >= DR_OPEN) pace('thunk');
      if (drawer >= DR_OPEN && g.stage === 'drawer') monsterDrawerOpen();
    }
  }
  return { o: drawer, hint: !drawerHold && drawerTo < 0 };
}
function stepGrab(g: MonsterGame, dt: number) {
  if (carry) {   // the can follows the pointer along its way up out of the drawer and onto its spot
    const a = PK.ebMap.grabAt(0), b = PK.ebMap.grabAt(1), dx = b[0] - a[0], dy = b[1] - a[1];
    const k = clamp(((ptr.x - a[0]) * dx + (ptr.y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
    grabK += (k - grabK) * Math.min(1, dt * 14);
  } else if (placedT >= 0) {
    placedT += dt; grabK += (1 - grabK) * Math.min(1, dt * 14);
    if (placedT > T.FUEL_HOLD_GRAB_SEC && g.stage === 'grab') monsterPlaced();   // #417: cut as its settle bounce ends
  } else grabK += (0 - grabK) * Math.min(1, dt * 10);           // let go short of the spot: it drops back
  const settle = placedT < 0 ? 0 : placedT < 0.35 ? 2 * (1 - ease(placedT / 0.35)) : 0;
  return { k: grabK, carrying: carry, placed: placedT >= 0, settle };
}
function stepOpen(g: MonsterGame, dt: number) {
  if (tabHold && popT < 0) {
    const want = clamp(tabHold.l0 + (tabHold.y0 - ptr.y) / T.MONSTER_TAB_PULL_PX, 0, 1);
    creakCd -= dt;
    if (want > tab + 0.05 && creakCd <= 0) { sfx.tabCreak(); creakCd = 0.05; }
    tab = want;
    if (tab >= 1) { popT = 0; tabHold = null; sfx.canOpen(); pace('pop'); }   // the seal gives: POP (#428: one recording, the pop and the hiss)
  } else if (popT < 0) tab = Math.max(0, tab - dt * 3);
  if (popT >= 0) { popT += dt; if (popT > T.FUEL_HOLD_OPEN_SEC && g.stage === 'open') monsterOpenCan(); }   // #417
  return { lift: tab, pop: popT, holding: !!tabHold };
}
function stepDrink(g: MonsterGame, dt: number, t: number) {
  const [ox, oy] = drinkOff();
  stepPour(pour, dt, { held: pour.held, tx: Math.max(ptr.x - ox, MOUTH.x - 230), ty: ptr.y - oy, tilt: tilting }, {
    gulp: k => sfx.gulp(k),
    glug: left => sfx.glug(left),
    splash: () => { if (splashCd <= 0) { sfx.splash(); splashCd = 0.12; } },
    cough: () => { const lost = trick.live > 0; monsterCough(); trickBail(trick); sfx.cough(); coughN++; if (lost) callPush(calls, 'CHOKED! COMBO LOST', 'choke'); },   // #399: a cough bails the combo; #411 out loud
    caught: d => { trickCatch(trick, d.y - (d.ly ?? d.y), pour.t); catches.push([d.x + ox, d.y + oy, pour.t]); if (catches.length > T.MONSTER_CATCH_VIEW_CAP) catches.shift(); },
  });
  splashCd -= dt;
  // #404 the fizz follows the drops coming out: the preview's level at FUEL_FIZZ_RATE a second, its square root above and below
  if (dt > 0) { outRate += ((pour.left - lastLeft) / dt - outRate) * Math.min(1, dt / T.FUEL_FIZZ_SMOOTH); lastLeft = pour.left; }
  fuelFizz(pour.held && !pour.done ? T.FUEL_FIZZ_FULL * Math.sqrt(Math.max(0, outRate) / T.FUEL_FIZZ_RATE) : 0);
  trickTick(trick, pour.t, pour.held, inCan(pour) === 0);
  if (pour.done && doneT < 0) {
    doneT = 0; trickLand(trick); pace('empty');
    // #428 his satisfied ahh: the can's done is the frame his jaw starts closing (the physics lets go of it then; it never lets go before,
    // so it is also always before the step's cut). Only for a drink of HALF or more; once a drink.
    if (share(pour) >= T.MONSTER_DRINK_HALF) { sfx.ahh(); pace('ahh'); }
  }
  // the notches passed and tiers reached: each tier's bonus at once (the rules), each notch's callout into the stream (#410: they
  // pile up and fall away; the gold bonus lines under them are gone, the end verdict names the bonuses)
  if (trick.tiers.length) { let top = -1; while (trick.tiers.length) { const k = trick.tiers.shift()!; if (!tryout) trickTier(k); top = Math.max(top, k); } fuelMusicSting(top); }   // #409 its stinger (two at once: the higher)
  while (trick.calls.length) callPush(calls, CALLOUTS[trick.calls.shift()!]);
  callTick(calls, dt);   // #429: the callouts pop silently (the music's tier stingers carry the tiers)
  if (doneT >= 0) { doneT += dt; if (doneT > T.FUEL_HOLD_DRINK_SEC && g.stage === 'drink') monsterDrank(share(pour), { score: trick.score, tier: trick.tier, line: trickLine(trick) }); }
  slosh += (Math.min(2.6, 0.4 + (Math.abs(pour.a - lastA) / Math.max(dt, 1e-3)) * 0.9) - slosh) * Math.min(1, dt * 6); lastA = pour.a;
  const a = pour.a, top: V = [pour.x + 41 * Math.sin(a) + ox, pour.y - 41 * Math.cos(a) + oy];   // the lid's centre (the physics' hole is on its lower edge)
  // #398: the drops in the air with their number (the order they left) and how long they've flown: the renderer draws the jet through them
  const air: number[][] = [], spill: [number, number, number][] = [];
  let lastOut = -1;
  for (const d of pour.drops) {
    if (d.s === 1 && !d.over) air.push([d.x + ox, d.y + oy, d.k ?? 0, pour.t - (d.lt ?? pour.t), d.vx, d.vy]);   // #403: with its speed (the rope's direction there)
    else if (d.s === 1) spill.push([d.x + ox, d.y + oy, 1]);   // what ran over his chin or he coughed up: drops, not the rope
    else if (d.s === 3 && d.t < 1.6) spill.push([d.x + ox, d.y + oy, 1 - d.t / 1.6]);
    if (d.lt != null) lastOut = Math.max(lastOut, d.lt);
  }
  const pct = Math.round((pour.done ? share(pour) : pour.shown / pour.drops.length) * 100), live = doneT < 0 && inCan(pour) > 0;
  const full = pour.mouth / T.MONSTER_MOUTH_CAP;
  poolK += (Math.min(1, full) - poolK) * Math.min(1, dt / T.MONSTER_POOL_EASE_SEC);   // #413 the level in his mouth, eased
  const lips: V = [MOUTH.x + ox, MOUTH.y + oy];
  let ring: number[] | null = null, hint: (string | number)[] | null = null;
  if (live && !pour.held) { ring = [pour.x + ox, pour.y + oy, 30]; hint = ['click to pick up the can', pour.x + ox - 40, pour.y + oy - 58]; }
  else if (live && full > 0.8) hint = ['mmf!', lips[0] - 30, lips[1] - 30, 'warn'];
  else if (live && a < 0.3 && !tilting && pour.drunk === 0) { ring = [lips[0], lips[1], 14];   // #414: only before the first sip (a pause is now part of the pour)
    hint = ['hold Space to tilt', Math.round(lips[0] - 28), Math.round(lips[1] + 41)]; }   // #411: by his mouth (was a fixed spot)   // gold ring = the target: his open mouth
  else if (live && pour.drunk === 0) ring = [lips[0], lips[1], 14];
  // #411 the height lines while the can is held: at his mouth's height minus TRICK_HEIGHTS; those the hole is above are lit
  let lines: { x0: number; x1: number; ys: number[]; lit: number } | null = null;
  if (pour.held && doneT < 0) {
    const hy = holeAt(pour.x, pour.y, pour.a)[1] + oy;
    const ys = T.TRICK_HEIGHTS.map(h => Math.round(lips[1] - h));
    lines = { x0: Math.round(lips[0] - T.TRICK_LINE_PX[0]), x1: Math.round(lips[0] - T.TRICK_LINE_PX[1]), ys, lit: ys.filter(y => hy <= y).length };
  }
  // #411 the Trick pour as a rank: a pip a tier, 2 banked, 1 the live combo would reach it, 0 not yet
  const reach = trick.score + trick.live, pips = T.TRICK_TIERS.map((v, k) => (trick.tier > k ? 2 : trick.live > 0 && reach >= v ? 1 : 0));
  void t;
  return {
    th: T.MONSTER_HEAD_TILT, pose: { ...drinkPose(pour.open), gulp: pour.gulp, openK: pour.open, tongueMin: T.MONSTER_TONGUE_OPEN }, open: pour.open > 0.4, top, phi: a, fill: inCan(pour) / pour.drops.length, slosh, air, spill, ring, hint, space: tilting,
    catches: catches.filter(c => pour.t - c[2] < T.MONSTER_INFLOW_SEC).map(c => [c[0], c[1], pour.t - c[2]]),
    mouthK: { inflow: T.MONSTER_INFLOW_SEC, film: T.MONSTER_FILM_PX },
    pool: { k: poolOver ?? poolK, drain: pour.mouth > 0.05 },   // #413 the mouth as a cup: its level (eased) and whether it drains
    pouring: lastOut >= 0 && pour.t - lastOut < 0.25, splash: pour.caughtAt.length, flow: flowK(pour.a) * (pour.surge > 0 ? 1.4 : 1), pourV: pourSpeed(pour), surge: pour.surge > 0,
    pct, half: Math.round(T.MONSTER_DRINK_HALF * 100), full: Math.round(T.MONSTER_DRINK_FULL * 100),
    verdict: doneT >= 0 ? drinkVerdict() : null,
    lines, trick: { pips, score: trick.score, live: trick.live, mult: trick.mult, height: trick.live ? (HEIGHT_WORDS[trick.height - 1] ? `${HEIGHT_WORDS[trick.height - 1]} x${trick.height}` : '') : '', tier: trick.tier, notch: trick.notch,
      calls: callView(calls) },
  };
}
function stepThrow(g: MonsterGame, dt: number) {
  if (aim) { const [px, py] = tossPhys(ptr.x, ptr.y); let dx = Math.min(0, px - aimFrom[0]), dy = py - aimFrom[1]; const d = Math.hypot(dx, dy), M = PULL(); if (d > M) { dx *= M / d; dy *= M / d; } aim = [dx, dy]; }   // only back: forward the can would start in the cabinet
  clankCd -= dt;
  stepToss(toss, dt, {
    clank: p => { if (clankCd <= 0) { sfx.clank(p); monsterClank(p); clankCd = 0.07; } },
    binDrop: () => sfx.binDrop(),
  });
  // #417 the throw ends on contact: the frame the outcome is decided (the can drops in below the bin's rim, or first lands outside
  // it; a rim bounce plays on until one of those). Its verdict, the jingle at once; the rules FUEL_TOSS_CLOSE_SEC later.
  if (tossDone < 0 && (toss.entered || toss.landing)) {
    tossDone = 0; tossIn = !toss.landing; tossSty = tossStyle(toss);   // the style as it dropped in (a touch of the inner wall below the rim after that is not a rim)
    verdict = tossIn ? ({ swish: 'SWISH!', bank: 'BANK SHOT!', rim: 'IN OFF THE RIM' } as const)[tossSty] : 'MISS. IT STAYS THERE.';
    pace('contact'); fuelMusicResult();   // #409 the jingle (#417: on contact)
  }
  if (toss.landing && !roll) { roll = planMiss(visitPile, toss.landing, nextPileId(S.g.floorCans)); rollT = 0; rattleAt = 0.12; }
  if (roll) {
    rollT += dt; lastRoll = rollAt(roll, rollT);
    // the rattle: a tick a turn of the can, softer and sparser as it slows, none once it rests
    const left = roll.T - rollT;
    if (left > 0 && rollT >= rattleAt) { const k = Math.min(1, left / roll.T + 0.15); sfx.rattle(k); rattleAt = rollT + 0.06 + 0.16 * (1 - k); }
  }
  if (tossDone >= 0) {
    tossDone += dt;
    if (tossDone > T.FUEL_TOSS_CLOSE_SEC && g.stage === 'toss') {
      settleUnseen();   // a miss's roll is planned already (its rest is what is kept); the bin's cans settle unseen
      tossRes = { inBin: tossIn, style: tossSty };
      pace('close');
      monsterTossed(tossPoses(toss).bin, roll ? [...visitPile, roll.rest] : S.g.floorCans, tossIn, tossSty);
    }
  }
  const quarter = (a: number) => (((Math.round((a + Math.PI / 2) / (Math.PI / 2))) % 4) + 4) % 4;
  const cans: number[][] = [];
  toss.bodies.forEach((b, i) => {
    if (b === toss.thrown) return;
    const j = i - binCans, p = tossScene(b.x, b.y);   // #397: every can where the physics has it, on the one floor line (no made-up depths)
    cans.push([p[0], p[1], quarter(b.a), j < 0 ? 0.4 : 0.5, p[2], inBinAt(b.x, b.y) ? 1 : 0]);   // #395: one in the bin is drawn behind its front
  });
  const hand = tossScene(HAND[0], HAND[1]);
  let held: number[] | null = null, dots: number[][] = [], ring = 0;
  if (aim) {
    held = tossScene(HAND[0] + aim[0], HAND[1] + aim[1]);
    ring = Math.abs(tossScene(HAND[0] + PULL(), HAND[1])[0] - hand[0]);
    if (Math.hypot(aim[0], aim[1]) > 10) {
      let x = HAND[0] + aim[0], y = HAND[1] + aim[1], vx = -aim[0] * LAUNCH(), vy = -aim[1] * LAUNCH();
      for (let i = 0; i < 10; i++) { const st = 1 / 40; vy += GRAV * st; x += vx * st; y += vy * st; dots.push(tossScene(x, y)); }
    }
  }
  const th = toss.thrown && !toss.landing ? tossScene(toss.thrown.x, toss.thrown.y) : null;   // #401: once it lands it is the 3D can
  // #401: the can in your hand and in flight is the pile's own 3D can on the throw's plane (in the bin it is the sprite behind the mesh)
  const live: CanFrame[] = [];
  const thIn = !!toss.thrown && toss.thrown.y > BIN.top + 2 && inBinAt(toss.thrown.x, toss.thrown.y);
  if (lastRoll) live.push(lastRoll);
  else if (toss.thrown && !thIn) live.push(planeFrame(toss.thrown.x, toss.thrown.y, toss.thrown.a));
  else if (!toss.thrown && tossDone < 0) live.push(aim ? planeFrame(HAND[0] + aim[0], HAND[1] + aim[1], -Math.PI / 2) : planeFrame(HAND[0], HAND[1] + Math.sin(performance.now() / 1000 * 2.4) * 3, -Math.PI / 2));
  const floor = (roll ? visitPile.length + 1 : S.g.floorCans.length);
  return {
    cans, hand, held, dots, ring, ready: !toss.thrown && !aim && tossDone < 0,
    thrown: th ? [th[0], th[1], quarter(toss.thrown!.a), th[2], toss.thrown!.y > BIN.top + 2 && inBinAt(toss.thrown!.x, toss.thrown!.y) ? 1 : 0] : null,
    verdict: tossDone >= 0 ? [verdict, tossIn] : null, floor, live,
    drinkVerdict: tossDone < 0 && (stageT.toss ?? 0) < T.FUEL_DRINK_VERDICT_SEC ? drinkVerdict() : null,   // #417 the drink's result, read on the way in
  };
}

/** The drink's verdict: its share and boost, then the Trick line wrapped inside the scene (#412). #417: shown as the can empties and,
 *  the drink's hold now short, at the top of the throw step for its first FUEL_DRINK_VERDICT_SEC (the pour and the Trick pour stay
 *  as they ended until the next drink). */
function drinkVerdict() {
  const r = share(pour), pct = Math.round(r * 100), fu = r >= T.MONSTER_DRINK_FULL, hf = r >= T.MONSTER_DRINK_HALF;
  return [`${pct}%: ${fu ? 'FULL BOOST' : hf ? 'HALF A BOOST' : 'NO BOOST'}`, fu ? 'full' : hf ? 'half' : 'none', ...verdictWrap(trickLine(trick))];
}
// #417 the pace's log for the tests: each step's last action and each step's start, on the page's clock and the audio's
let paceLog: [string, number, number][] = [];
function pace(ev: string) { paceLog.push([ev, performance.now() / 1000, audioTime()]); if (paceLog.length > 200) paceLog.shift(); }
/** #417 the rest of the throw where nobody sees it: the window has closed (or the try-out's card is up) 0.5 s after the contact, so
 *  the bin's cans settle at once, at the physics' own step, before the rules keep their poses. */
function settleUnseen() {
  for (let i = 0; i < 60 * 8 && (!toss.settled || toss.bodies.some(b => !b.asleep)); i++) stepToss(toss, 1 / 60);
}

const STEP_NO: Record<MonsterGame['stage'], number> = { drawer: 1, grab: 2, open: 3, drink: 4, toss: 5 };
const SAY: Record<MonsterGame['stage'], string> = {
  drawer: 'Pull the drawer open.', grab: 'Drag a can to its spot on the desk.', open: 'Pull the tab up.',
  drink: 'Tilt in bursts. Let him swallow, or he chokes.', toss: 'One throw. A miss stays on the floor.',
};
/** One frame of the break: its motion, and the renderer's view of it (null when there is no break). */
export function monsterView() {
  const g = G();
  if (!g) { lastGame = null; return null; }
  if (lastGame !== g) { reset(g); (document.activeElement as HTMLElement | null)?.blur?.(); }   // a focused button would eat Space
  if (lastStage !== g.stage) { lastStage = g.stage; enterStage(g.stage); }
  if (pileRef !== S.g.floorCans) { pileRef = S.g.floorCans; PK.ebPile(trimPile(pileRef, T.MONSTER_FLOOR_CANS_MAX - 1)); }   // #401: the toss's bake is made for this pile (room for one more)
  const now = performance.now() / 1000, dt = Math.min(1 / 30, lastT ? now - lastT : 1 / 60); lastT = now;
  if (S.g.paused) return null;
  stageT[g.stage] = (stageT[g.stage] ?? 0) + dt;
  const stage = g.stage;   // a step may end this frame (the rules move the stage on): this frame still shows it
  const scene = stage === 'drawer' ? stepDrawer(g, dt) : stage === 'grab' ? stepGrab(g, dt) : stage === 'open' ? stepOpen(g, dt) : stage === 'drink' ? stepDrink(g, dt, now) : stepThrow(g, dt);
  return { step: STEP_NO[stage], say: SAY[stage], note: g.feedback || '', n: cansInDrawer(), scene };
}

// Test hooks (playtest scripts): the physics, and where a physics or scene point is on the page's right screen.
const W = window as unknown as Record<string, unknown>;
W.__lnThrow = (vx: number, vy: number) => { if (toss.thrown || tossDone >= 0) return false; aim = [-vx / LAUNCH(), -vy / LAUNCH()]; throwCan(); return true; };
W.__lnTrick = () => ({ ...trick, calls: [...trick.calls], call: calls.live.length ? calls.live[calls.live.length - 1].text : '', stream: callView(calls), queued: calls.q.length });
W.__lnTrickTiers = (t: [number, number, number, number]) => { T.TRICK_TIERS.splice(0, 4, ...t); return [...T.TRICK_TIERS]; };   // the stills and tests (the dev panel's sliders do this by hand)
W.__lnPool = (k: number | null) => { poolOver = k; return k; };   // #413 the stills: the level drawn in his mouth (view only; null: the real one)
W.__lnGulp = (v: number) => { pour.gulp = v; return v; };   // #404 the stills of his throat mid-gulp (the rules set it on each gulp and it falls back over a third of a second)
W.__lnFluid = () => ({ coughs: coughN, air: inAir(pour), cap: T.MONSTER_MOUTH_CAP, trick: trick.score, left: pour.left, glugs: pour.glugs, gulps: pour.gulps, shown: pour.shown, gulpNow: pour.gulp, caughtNow: pour.caughtAt.length, pouringNow: pour.t - pour.lastOut < 0.1, t: pour.t, mouthFill: pour.mouth, mouth: drinkGeom(1).mouth, head: [...drinkGeom(1).face, ...drinkGeom(1).jaw], pose: drinkPose(1), off: DRINK_OFF, drunk: pour.drunk, inCan: inCan(pour), held: pour.held, a: pour.a, x: pour.x, y: pour.y, mx: MOUTH.x, my: MOUTH.y });
W.__lnRoll = () => (roll ? { T: roll.T, t: rollT, rest: roll.rest, landing: toss.landing, frame: lastRoll } : null);
W.__lnPace = () => paceLog.map(e => [...e]);
W.__lnToss = () => ({ bodies: toss.bodies.length, thrown: toss.thrown ? { x: toss.thrown.x, y: toss.thrown.y, asleep: toss.thrown.asleep } : null, done: tossDone, verdict });
W.__lnEb = () => ({ drawer, drawerTo, grabK, tab, popT, deskEdge: PK.ebMap.deskEdge(), drawerBox: PK.ebMap.drawerBox(), openCan: PK.ebMap.openCan(), handle: PK.ebMap.drawerHandle(drawer), cans: PK.ebMap.drawerCans(cansInDrawer()), spot: PK.ebMap.grabAt(1), tabAt: PK.ebMap.openTab(tab), drinkOff: drinkOff(), hand: tossScene(HAND[0], HAND[1]) });
