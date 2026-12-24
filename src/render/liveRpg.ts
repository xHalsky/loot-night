// The battle area drawn by the redesign's renderer (V2, #67): a 334 x 232 canvas over the old one, shown at the
// stage's scale, redrawn at 30 fps. Clicks and hovers come back through the renderer's hit regions (grid px).
import { rpgFrozen } from './waitCue';
import { PK } from 'virtual:pagekit';
import { S } from '../core/state';
import { buildBattleView, liveActive, panelActive, panelView, type PartyPointer } from './rpgView';
import { launchT, launchFrom, launchSinceJump, launchDesk } from '../systems/launch';
import { launchEvent } from './eclipseView';
import { T } from '../config/tuning';
import { sfx } from '../ui/audio';

/** The launch (#127): its frame (474 x 232) while it runs, drawn once per frame for both canvases; then the town fades in. */
const launchOn = () => { const lt = launchT(); return lt >= 0 && lt < T.LAUNCH_SEC; };
/** 0..1 of black over the town as it fades in after the launch. */
const launchFadeK = () => { const lt = launchT(); return lt >= T.LAUNCH_SEC && lt < T.LAUNCH_SEC + T.LAUNCH_FADE_SEC ? 1 - (lt - T.LAUNCH_SEC) / T.LAUNCH_FADE_SEC : 0; };

type Hit = { x: number; y: number; w: number; h: number; act: string; arg: string; tip: string; mask?: (x: number, y: number) => boolean };   // mask: its own pixels only (the town's buildings, #230)
let started = false, ready = false, lastDraw = 0, shown = false;
let launchSnap: HTMLCanvasElement | null = null;   // the launch's last frame before a skip (0.220.0)
let hits: Hit[] = [];
let msAvg = 0;
/** The RPG's tooltip card (V11): main.ts sets it from the hover each frame; the battle area or the panel draws it. */
export type RpgTip = { area: 'ba' | 'sp'; x: number; y: number; w?: number; dock?: 'band'; lines: [string, string][]; avoid?: [number, number, number, number][] };   // avoid (#475): the step's box and arrow in this area's px: the card steps round them   // dock 'band': a skill's tip, docked at the top of the battle area (#259)
let rpgTip: RpgTip | null = null, rpgTipDrawn = false;
export function setRpgTip(t: RpgTip | null) { rpgTip = t; }
/** Whether the last frames drew the card (else the DOM tooltip shows it: the town, the tree and the path cards). */
export const rpgTipShown = () => rpgTipDrawn;
let ptr: [number, number] | null = null, hovPath = -1, hovT = 0, hovChoice = "";
let animT = 0, animLast = 0;   // the battle area's own clock (#192: it stops for the hit-stop)
/** The pointer over the battle area (grid px), for hovers the renderer draws (the floor map's paths, a hero's card). */
/** Where the pointer is over the battle area, for the tests (#475): null when it is off it. */
export const livePointerAt = () => ptr;
export function livePointer(p: [number, number] | null) { ptr = p; if (drag && p) { drag.x = p[0]; drag.y = p[1]; if (Math.hypot(p[0] - drag.x0, p[1] - drag.y0) > 4) drag.moved = true; } }
// Swap by drag (marching order, #52 1.6): press on a portrait or a hero, drag onto another, let go.
let drag: { from: number; x0: number; y0: number; x: number; y: number; moved: boolean } | null = null;
const heroAt = (x: number, y: number) => { const h = liveHitAt(x, y); return h && (h.act === 'heroTab' || h.act === 'hero') ? Number(h.arg) : -1; };
export function liveDragStart(x: number, y: number): boolean {
  const i = heroAt(x, y);
  if (i < 0) return false;
  drag = { from: i, x0: x, y0: y, x, y, moved: false };
  return true;
}
/** The drag ends: a swap when it was dropped on another hero, else the press was a click (select the hero). */
export function liveDragEnd(): { from: number; to: number; moved: boolean } | null {
  if (!drag) return null;
  const d = drag; drag = null;
  return { from: d.from, to: d.moved ? heroAt(d.x, d.y) : -1, moved: d.moved };
}
export const liveDragging = () => !!drag?.moved;
/** The renderer's cost per drawn frame (ms, smoothed), for the dev panel. */
export function liveMs(): number { return shown ? msAvg : 0; }
const FRAME_MS = 1000 / 30;

/** True while the live battle area is on screen (the old canvas and its DOM overlays stand down). */
export function liveShown(): boolean { return shown; }
/** When the battle area or the panel last drew: the desk (V3) draws on the frames in between. */
export const liveDrewAt = () => Math.max(lastDraw, lastPanel);

export function drawLiveRpg(cv: HTMLCanvasElement) {
  if (!started) { started = true; PK.init().then(() => { ready = true; }); }
  const n = S.g.night;
  const on = ready && liveActive() && !!n && n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0;
  if (on !== shown) { shown = on; cv.style.display = on ? 'block' : 'none'; if (!on) hits = []; }
  if (!on) return;
  const now = performance.now();
  if (now - lastDraw < FRAME_MS - 1) return;
  lastDraw = now;
  if (launchOn()) {   // the launch (#127): the monitor runs it instead, the battle area and the panel from one frame
    { const v = launchEvent(); PK.launchEvent(v && { ...v, leftSide: launchFrom() === 0 }); }   // the Eclipse's news on the login (E5, #538)
    const dk = launchDesk(); PK.setDesk(dk);   // the desktop he clicks (#619)
    const lt = launchT(), lf = PK.launch(lt) as HTMLCanvasElement | null;
    if (lf) {
      const f0 = launchFrom(); if (f0 > 0 && lt < f0 + T.LAUNCH_LOGIN_FADE_SEC) PK.ditherBlack(lf, 1 - (lt - f0) / T.LAUNCH_LOGIN_FADE_SEC);   // from the login: a dithered fade in from black (#127)
      const sj = launchSinceJump();   // a skip (0.220.0): the frame before it dissolves into the new stage over LAUNCH_SKIP_DISSOLVE_SEC (8 x 8 Bayer)
      if (sj < T.LAUNCH_SKIP_DISSOLVE_SEC && launchSnap) PK.ditherFrom(lf, launchSnap, sj / T.LAUNCH_SKIP_DISSOLVE_SEC);
      else { if (!launchSnap || launchSnap.width !== lf.width || launchSnap.height !== lf.height) { launchSnap = document.createElement('canvas'); launchSnap.width = lf.width; launchSnap.height = lf.height; } const sg = launchSnap.getContext('2d')!; sg.clearRect(0, 0, lf.width, lf.height); sg.drawImage(lf, 0, 0); }
      cv.getContext('2d')!.drawImage(lf, 0, 0, 334, 232, 0, 0, 334, 232); hits = dk ? PK.deskHits(dk.open) as typeof hits : [];
      const sp = document.getElementById('spArea') as HTMLCanvasElement | null;
      if (sp && panelShown) { sp.getContext('2d')!.drawImage(lf, 334, 0, 140, 232, 0, 0, 140, 232); panelHits = []; }
      const ms = performance.now() - now; msAvg = msAvg ? msAvg * 0.9 + ms * 0.1 : ms; return;
    }
  }
  const h = ptr ? liveHitAt(ptr[0], ptr[1]) : null, hp = h?.act === 'path' ? Number(h.arg) : -1;
  if (hp !== hovPath) { if (hp >= 0) sfx.uiHover(); hovPath = hp; hovT = animT; }   // #192: a card under the pointer (the battle area runs on its own clock)
  const hc = h && (h.act === 'curio' || h.act === 'curioLeave') ? h.act + h.arg : '';
  if (hc !== hovChoice) { if (hc) sfx.uiHover(); hovChoice = hc; }
  const pp: PartyPointer = { drag: drag?.moved ? { from: drag.from, x: drag.x, y: drag.y, over: heroAt(drag.x, drag.y) } : null, hover: h?.act === 'hero' ? Number(h.arg) : -1 };
  treeHov = h?.act === 'treeNode' ? h.arg : null;
  const townHov = h?.act === 'townSpot' ? h.arg : null;
  const vm = buildBattleView(now, hovPath, hovT, pp, treeHov, townHov) as Record<string, unknown>;
  vm.lootHov = h?.act === 'lootTake' ? h.arg : null;   // #189: the hovered drop's name over its pillar
  vm.goldHov = h?.act === 'goldTake' ? Number(h.arg) : null;   // #219: a pile's amount over it
  const pc = (vm.paths as Record<string, unknown> | undefined)?.relic; if (pc) { const c = pc as Record<string, unknown>; c.hov = h?.act === 'rpRelic' ? Number(h.arg) : -1; c.hovClose = h?.act === 'rpClose'; }
  if (vm.cards) { const c = vm.cards as Record<string, unknown>; c.hov = h && (h.act === 'rpTake' || h.act === 'rpRelic') ? Number(h.arg) : -1; c.hovClose = h?.act === 'rpClose'; }   // run picks: the card under the pointer
  const tipHere = rpgTip?.area === 'ba' && !vm.town && !vm.tree && !vm.paths;
  if (tipHere) vm.tip = rpgTip;
  if (rpgTip?.area === 'ba' || !rpgTip) rpgTipDrawn = tipHere;
  // #192: the hit-stop holds the picture still for an instant (its clock stops), the shake moves it
  const dtA = animLast ? Math.min(0.1, (now - animLast) / 1000) : 0; animLast = now;
  const jv = vm.juice as { shake: number; stop: number } | undefined;
  if (!(jv && jv.stop > 0)) animT += dtA;
  const r = PK.battleArea(vm, animT);
  const c2 = cv.getContext('2d')!, sh = jv?.shake ?? 0;
  if (sh > 0.2) {
    const dx = Math.round(Math.sin(now * 0.091) * sh), dy = Math.round(Math.cos(now * 0.077) * sh * 0.7);
    c2.fillStyle = '#0a0814'; c2.fillRect(0, 0, cv.width, cv.height); c2.drawImage(r.canvas, dx, dy);   // the edge a shake uncovers: Moonwell's void, not #000 (#495)
  } else c2.drawImage(r.canvas, 0, 0);
  const fk = launchFadeK(); if (fk > 0) { PK.ditherBlack(cv, fk); hits = []; }   // after the launch the town fades in from black (#127)
  const ms = performance.now() - now; msAvg = msAvg ? msAvg * 0.9 + ms * 0.1 : ms;
  hits = r.hits;
  const ff = vm.still ? 0 : Number(vm.fade) || 0;   // a path taken: the map fades to black, the next floor fades in from it (#181); a still draws its own blacks (#256)
  if (ff > 0) { PK.ditherBlack(cv, ff); if (ff >= 0.5) hits = []; }
  else if (rpgFrozen()) PK.ditherBlack(cv, 0.5);   // A2 (0.248.0): the game waits on her question: the RPG reads as paused (a 50% void checker), lifted when you answer
}

// ---- the side panel in the renderer (V2, #53): for now the Skill Tree tab, over the DOM panel
let treeHov: string | null = null, panelShown = false, panelHits: Hit[] = [], lastPanel = 0;
export const livePanelShown = () => panelShown;
export function drawLivePanel(cv: HTMLCanvasElement) {
  const on = ready && panelActive() && !S.g.night!.switching && S.g.night!.monitor === 'rpg' && S.g.night!.monitorOff <= 0;
  if (on !== panelShown) { panelShown = on; cv.style.display = on ? 'block' : 'none'; if (!on) { panelHits = []; panelNope = []; } }
  if (!on) return;
  const now = performance.now();
  if (now - lastPanel < FRAME_MS - 1) return;
  lastPanel = now;
  if (launchOn()) { panelHits = []; return; }   // the launch (#127): drawLiveRpg draws its right part here
  const pv = panelView(treeHov) as Record<string, unknown>;
  if (rpgTip?.area === 'sp') { pv.tip = rpgTip; rpgTipDrawn = true; }
  const r = PK.panel(pv, now / 1000);
  cv.getContext('2d')!.drawImage(r.canvas, 0, 0);
  panelHits = r.hits; panelNope = r.nope ?? [];
  const fk = launchFadeK(); if (fk > 0) { PK.ditherBlack(cv, fk); panelHits = []; }
}
/** P1: the panel's dim buttons that refuse a click now (the tree's Buy you can't afford, Locked): for the pointer's "not now". */
let panelNope: { x: number; y: number; w: number; h: number }[] = [];
export const panelNopeAt = (x: number, y: number) => panelNope.some(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
export function panelHitAt(x: number, y: number): Hit | null {
  for (let i = panelHits.length - 1; i >= 0; i--) { const h = panelHits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h; }
  return null;
}

/** The battle area's and the panel's hit regions now (grid px), for what the tutorial rings (#194). */
export const liveHitsNow = () => hits;
export const panelHitsNow = () => panelHits;
/** The topmost hit region under a point in grid px (later regions are drawn over earlier ones). */
export function liveHitAt(x: number, y: number): Hit | null {
  for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h && (!h.mask || h.mask(x, y))) return h; }
  return null;
}
