import { bedReads } from '../systems/apartment';
import { S } from '../core/state';
import { eyesBusy } from '../systems/eyes';
import { onLap } from '../systems/lapsit';
import { herLook } from '../systems/wardrobe';
import { drawHer, drawShowerPanel, type Face } from './her';
import { leanTurnK } from './leanTurn';
import { drawHim, drawDrips, drawChair, drawChairWrap } from './him';
import { hisLook } from '../systems/him';
import { T } from '../config/tuning';
import { sfx, takeDoorShut } from './audio';
import { on } from '../systems/week';
import { ACT_BY_ID } from '../data/apartment';
import { PLAN_WALLS, PLAN_YOU } from './plan';
import { drawDisplay } from '../text/atlas';
import { DOOR_POSES, DOOR_SPRITE, DOOR_POSE_X, DOOR_POSE_UP, LEAVE_WEAR, doorPose, doorSpriteId, LAP_FACES, lapSpriteId, lapFace, lapLightId, LAP_LIGHT_IDS, FAKE_DOOR, FAKE_LEAVE, BEAT_DOOR, BEAT_POUT, BEAT_LEAVE, inTank, FAKE_PEEK_X, FAKE_JUMP_FEET, type DoorPose } from '../data/herSprites';
import { lapLightLevel, lapLightOff } from '../render/lapLight';
const DOOR_IDS = DOOR_POSES.map(doorSpriteId);
export const CORRIDOR_ART = 'corridor';   // the doorway's painted corridor (0.262.0)
/** Her hallway sprites (0.241.0, #342): far, near, and caught ("What are you doing?!"); near and caught share one canvas and feet line. */
type HallPose = 'hallway_far' | 'hallway_near' | 'hallway_caught';
const HALL_IDS = ['her_hallway_far', 'her_hallway_near', 'her_hallway_caught'];
const LAP_IDS = LAP_FACES.map(lapSpriteId);
/** The browser's reduced-motion setting (the game has none of its own): the lap's light holds still. */
const rmQuery = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null : null;
const reducedMotion = () => !!rmQuery?.matches;
/** Leaving (0.255.0, #359; V2 0.375.0): when a visit ends from the doorway she walks away, looking back over her shoulder, for
 *  HER_LEAVE_POSE_SEC, view only (the rules ended the visit already), and then the door shuts with its sound (asked for by the rules,
 *  played here). Smiling after a pass, a sweet answer at the door or a taken plate; neutral otherwise. Not when she sits on your lap or
 *  goes to a cuddle. Only with her sprite; without it (a release) the door shuts at once, as before. */
let lastStage = 'idle', leaveAt = -1, leaving = false, leaveId = 'her_leaving', shutDue = false, lastAnswer = -1, wasBeat = false, wasFake: 'peek' | 'jump' | undefined, lastPose: DoorPose = 'stand_neutral';   // lastPose: what she wore at the door
const SMILE_RESULTS = ['pass', 'chatGood', 'snackOk'];
/** Her leave beat is on screen (the doorway still open): her bubble keeps its place above her (render/herView.ts). */
export const herLeavingDoor = () => leaving;
function leavingNow(t: number): boolean {
  const n = S.g.night, st = n?.visit.stage ?? 'idle', v = n?.visit, asked = takeDoorShut();
  if (st === 'in' && v) wasBeat = !!v.beat;   // the drop beat (E4): she walks away in that night's clothes (#541); after the event picture she was with him, so the door only shuts
  if (st === 'in' && v) wasFake = v.kind === 'tease' ? v.fakeout : undefined;   // the fakeout D: after the jump she leaves in the tube top; ignored, she only peeked, so the door shuts at once
  if (st === 'in' && v) { const k = v.quip?.react?.k ?? (v.chat?.react ? v.chat.last : undefined); if (k != null) lastAnswer = k; } else if (st !== 'idle') lastAnswer = -1;
  const happy = !!v && (SMILE_RESULTS.includes(v.result) || (v.result === 'quipDone' && lastAnswer === 0));   // 0: a sweet answer (a promise is one)
  // the tube top's walk away smiles (Paweł's picture): after a catch or a sour answer the door shuts at once
  if (lastStage === 'in' && st === 'idle' && n && v && !(wasBeat && n.beat?.out === 'both') && wasFake !== 'peek' && !(lastPose === 'pink_door' && !happy) && !n.lap && !onLap() && n.game?.kind !== 'cuddle' && spriteArt?.ready([wasBeat ? BEAT_LEAVE : wasFake ? FAKE_LEAVE : LEAVE_WEAR[lastPose] ?? 'her_leaving'])) {
    leaveAt = t; shutDue = asked;
    leaveId = wasBeat ? BEAT_LEAVE : wasFake ? FAKE_LEAVE : LEAVE_WEAR[lastPose] ? LEAVE_WEAR[lastPose]! : happy && spriteArt.ready(['her_leaving_smile']) ? 'her_leaving_smile' : 'her_leaving';
  } else if (asked) sfx.doorCloseNow();   // no leave beat: the door shuts at once
  if (shutDue && (st !== 'idle' || !n || t - leaveAt >= T.HER_LEAVE_POSE_SEC)) { sfx.doorCloseNow(); shutDue = false; }   // the door visibly shuts
  if (st !== 'idle' || !n) leaveAt = -1;
  lastStage = st;
  return leaveAt >= 0 && t - leaveAt < T.HER_LEAVE_POSE_SEC;
}
const HALL_FEET = { far: [20, 117], near: [27, 140] };   // the feet's column and row in each canvas (near and caught alike)
// where her feet stand, in the hallway picture's px (#612): walking by on the runner, or at your door
const HALL_X = { far: 132, near: 166 }, HALL_Y = { far: 308, near: 332 };
/** The sprites' pictures (render/stillArt), handed in by main.ts: none under node, so the tests and sims never meet them. */
let spriteArt: { ready: (ids: readonly string[]) => boolean; img: (id: string) => HTMLImageElement | null } | null = null;
export const setDoorSpriteArt = (a: typeof spriteArt) => { spriteArt = a; };
let inSince = -1;   // when she came into the doorway (the panel's clock): the peek pose while she checks (view only)
/** Her sprite in the doorway this frame (0.238.0, #338): which pose, where its canvas sits and what clips it, in her panel's grid px.
 *  The panel draws it raw over its dither (render/page/her.js); null while the code-drawn her shows (no sprites: a release build). */
export interface DoorSprite { id: string; img: HTMLImageElement; pose: DoorPose | HallPose | 'lap' | 'leaving'; x: number; y: number; clip: [number, number, number, number] }
let doorSprite: DoorSprite | null = null;
export const doorSpriteNow = () => doorSprite;
/** The shower daydream's picture this frame (0.243.0, #344): its centre and the bubble's radius in her panel's grid px, and how thick
 *  the fog over it is (0..1); the panel draws it raw, the fog dithered over it. null while the code-drawn cabin shows. */
export interface DaydreamPic { img: HTMLImageElement; cx: number; cy: number; r: number; fog: number }
let daydreamPic: DaydreamPic | null = null;
export const daydreamNow = () => daydreamPic;
let snackIn = -1;   // when her snack run's doorway pose began (the panel's clock): the Thursday glance at the desk   // #247: the panel's little texts are baked bitmaps, not the browser's fonts

// The webcam view (#36, #40): what the camera on top of his monitor sees. A dark grey room; him centred at the
// bottom, a silhouette whose glasses catch the screen; your door behind him; the plan taped on the wall (#35). Hold the door to peek: it opens a crack onto the hallway (drawHallway).
// Never covered by him: the doorway, the crack (right edge), the light gap under the door and her toes.
export const DOOR_W = 296, DOOR_H = 532;
/** The view is laid out for 280 px and centred in the 296 px column (#49); the walls and floor run on to the edges. */
const VW = 280, OFF = (DOOR_W - VW) / 2;
const TOP = 34, BOT = 370, X0 = 48, DW = 184;   // door opening, centred in the frame (#41)
/** The plan on the wall: a sheet mostly out of frame, its corner showing at the left edge (#41). */
export const PLAN_RECT = { x: -30, y: 122, w: 64, h: 74 };
const HIM_X = 140, HIM_Y = 394;   // centred; his hair stays below the light gap under the door (#40)
/** What a click on the webcam view hits. */
/** The door in the webcam view (the camera's px, as doorHit reads them): what the tutorial's peek Lesson rings (#195). */
export const doorRect = (): [number, number, number, number] => [X0 - 6 + OFF, TOP - 6, DW + 12, BOT - TOP + 14];
export function doorHit(x: number, y: number): 'door' | 'plan' | null {
  x -= OFF;
  const P = PLAN_RECT;
  if (x >= 0 && x <= P.x + P.w + 4 && y >= P.y - 6 && y <= P.y + P.h + 6) return 'plan';   // the visible corner
  if (x >= X0 - 6 && x <= X0 + DW + 6 && y >= TOP - 6 && y <= BOT + 8) return 'door';
  return null;
}



export function drawDoor(c: CanvasRenderingContext2D) {
  const n = S.g.night;
  const t = performance.now() / 1000;
  doorSprite = null;
  c.imageSmoothingEnabled = false;
  c.fillStyle = '#0c0c0f'; c.fillRect(0, 0, DOOR_W, DOOR_H);
  const fg0 = c.createLinearGradient(0, BOT + 6, 0, DOOR_H); fg0.addColorStop(0, '#19191e'); fg0.addColorStop(1, '#09090b');
  c.fillStyle = fg0; c.fillRect(0, BOT + 6, DOOR_W, DOOR_H - BOT - 6);   // the floor under the side strips
  c.save(); c.translate(OFF, 0);
  for (let x = -36; x < VW + 36; x += 36) { c.fillStyle = '#121216'; c.fillRect(x, 0, 18, BOT); c.fillStyle = '#0f0f13'; c.fillRect(x + 18, 0, 18, BOT); }
  c.fillStyle = '#1d1d23'; c.fillRect(X0 - 6, TOP - 6, DW + 12, BOT - TOP + 6);       // frame
  const stage = n?.visit.stage ?? 'idle';
  const H = BOT - TOP;
  leaving = leavingNow(t);
  if (stage === 'in' || leaving) {
    // the hallway wall behind her, the same picture the crack shows (#612); her figure is the doorway's own
    drawHallway(c, X0, DW, false);
    c.fillStyle = '#2a2a31'; c.fillRect(X0, TOP, 20, H);
    const v = n!.visit;
    if (leaving) {   // her back and a wave (0.255.0): the doorway canvas, her feet where they stood
      const gx = Math.round((X0 + DW / 2 + 4 + OFF) / 2) - DOOR_SPRITE.feetCol, gy = Math.round((BOT - 6) / 2) - DOOR_SPRITE.feetRow;
      c.save(); c.beginPath(); c.rect(X0, TOP, DW, H); c.clip();
      c.fillStyle = 'rgba(60,30,10,.35)'; c.beginPath(); c.ellipse((gx + DOOR_SPRITE.feetCol) * 2 - OFF, BOT - 6, 30, 6, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      doorSprite = { id: leaveId, img: spriteArt!.img(leaveId)!, pose: 'leaving', x: gx, y: gy, clip: [(X0 + OFF) / 2, (X0 + DW + OFF) / 2, TOP / 2, BOT / 2] };
    } else if (!onLap()) {   // on your lap (#86) she's in the room with you, not in the doorway
    const look = herLook(v.bed ? 'night' : v.from ?? 'tv');   // come to bed: your hoodie (#89); the set and her gifts (#90, #91)
    const face = herFace(v, n!.catches, n!.mood, t);
    const lean = v.result === 'look' || v.kind === 'tease';   // her tease (#85): she leans on the frame (Paweł's poses come later)
    const s = 1.24, feet = BOT - 6;
    const top = feet - 239.5 * s;
    const cx = X0 + DW / 2 + (lean ? -12 : 4);
    if (inSince < 0) inSince = t;
    if (spriteArt?.ready(DOOR_IDS)) {   // her sprite (0.238.0): the canvas's feet where the code-drawn her's are; the panel draws it raw
      const pose = doorPose({ ...v, outfit: look.outfit, pink: n?.fake === 'A' && v.from === 'tv', tank: inTank(v) }, t - inSince, T.HER_PEEK_POSE_SEC);
      lastPose = pose;
      const fk = v.kind === 'tease' && v.fakeout && spriteArt.ready([FAKE_DOOR[v.fakeout]]) ? v.fakeout : null;   // the fakeout D (#527)
      const gx0 = DOOR_POSE_X[pose] ?? Math.round((X0 + DW / 2 + 4 + OFF) / 2) - DOOR_SPRITE.feetCol, gy = Math.round(feet / 2) - DOOR_SPRITE.feetRow - (v.kind === 'tease' && (v.fakeout || v.beat) ? 0 : DOOR_POSE_UP[pose] ?? 0);
      const gxStand = Math.round((X0 + DW / 2 + 4 + OFF) / 2) - DOOR_SPRITE.feetCol;
      const gx = fk === 'peek' ? FAKE_PEEK_X : fk === 'jump' ? Math.round((X0 + DW / 2 + 4 + OFF) / 2) - FAKE_JUMP_FEET : gx0;
      if (pose !== 'peek_around' && fk !== 'peek') {   // her contact shadow (peeking round the frame, her feet are out of sight)
        c.save(); c.beginPath(); c.rect(X0, TOP, DW, H); c.clip();
        c.fillStyle = 'rgba(60,30,10,.35)'; c.beginPath(); c.ellipse((gx + DOOR_SPRITE.feetCol) * 2 - OFF, feet, 30, 6, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      doorSprite = { id: doorSpriteId(pose), img: spriteArt.img(doorSpriteId(pose))!, pose, x: gx, y: gy, clip: [(X0 + OFF) / 2, (X0 + DW + OFF) / 2, TOP / 2, BOT / 2] };
      const bd = v.kind === 'tease' && v.beat && spriteArt.ready(Object.values(BEAT_DOOR)) ? BEAT_DOOR[v.beat] : null;   // the drop beat (E4, #537)
      if (bd) { const id = v.result === 'pout' && spriteArt.ready([BEAT_POUT]) ? BEAT_POUT : bd; doorSprite = { ...doorSprite, id, img: spriteArt.img(id)!, x: gxStand, y: gy }; }
      if (fk) {   // D1's fingers over the frame (the clip 8 px past the doorway), D2's arms past the doorway (her panel's width)
        const id = FAKE_DOOR[fk];
        doorSprite = { id, img: spriteArt.img(id)!, pose, x: gx, y: gy, clip: fk === 'peek' ? [(X0 + OFF) / 2, (X0 + DW + OFF) / 2 + 8, TOP / 2, BOT / 2] : [0, 999, TOP / 2, BOT / 2] };
      }
    } else {
    c.save(); c.beginPath(); c.rect(X0, TOP, DW, H); c.clip();
    c.fillStyle = 'rgba(60,30,10,.35)'; c.beginPath(); c.ellipse(cx, feet, 30, 6, 0, 0, Math.PI * 2); c.fill();     // contact shadow
    // a snack run (T5, 3.1): the plate and her phone, eyes down on it: she isn't looking at your screen. From Thursday
    // (the cans) she looks up at the desk as she comes in, for SNACK_GLANCE_SEC, then back to the phone
    const snack = !lean && v.kind === 'snack' && v.result !== 'snackOk';
    if (snack && snackIn < 0) snackIn = t;
    if (!snack) snackIn = -1;
    const glance = snack && on('fuel') && t - snackIn < T.SNACK_GLANCE_SEC;
    const item = lean ? 'none' : snack ? 'platephone' : look.item;
    drawHer(c, cx, top, s, { outfit: look.outfit, item, face, pose: lean ? 'lean' : 'stand', blink: face !== 'wink' && (t % 3.7) < 0.12, feet: look.feet, gaze: snack && !glance ? 'down' : undefined });
    c.restore();
    }
    }
  } else {
    inSince = -1;
    const p = n?.peek ?? 0;                       // 0 shut .. 1 = PEEK_CRACK_MAX of the door's width
    const ln = n?.lean, gap = ln ? 12 : p * DW * T.PEEK_CRACK_MAX;   // leaning in (#77): a slit as the lean's
    if (gap > 0.5) drawHallway(c, X0 + DW - gap, gap);
    // the door panel swings toward you: narrower and darker as it opens
    const w = DW - gap;
    const g = Math.round(p * 12);   // a dark grey door (the desk's s2, so it dithers flat), darker as it swings toward you
    c.fillStyle = `rgb(${36 - g},${39 - g},${46 - g})`;
    c.beginPath(); c.moveTo(X0, TOP); c.lineTo(X0 + w, TOP - p * 6); c.lineTo(X0 + w, BOT + p * 6); c.lineTo(X0, BOT); c.fill();
    c.strokeStyle = '#202026'; c.lineWidth = 3;
    const k = w / DW;
    c.strokeRect(X0 + 14 * k, TOP + 18, (DW - 28) * k, 130); c.strokeRect(X0 + 14 * k, TOP + 168, (DW - 28) * k, 146);
    c.fillStyle = '#9a9aa6'; c.fillRect(X0 + w - 20 * k, stage === 'handle' ? TOP + 164 : TOP + 156, 14 * k + 2, 7);
  }
  if (n?.seal) {   // the door seal blocks the gap: no light, so no toes and no shadows (docs/design/desk.md, the Home app)
    c.fillStyle = '#7a8aa8'; c.fillRect(X0 - 10, BOT - 2, DW + 20, 9);
    for (let i = 0; i < DW + 20; i += 14) { c.fillStyle = '#5a6a88'; c.fillRect(X0 - 10 + i, BOT - 2, 6, 9); }
    c.fillStyle = '#9aaac8'; c.fillRect(X0 - 10, BOT - 2, DW + 20, 2);
  } else {
    // light gap under the door
    c.fillStyle = '#ffcf7a'; c.fillRect(X0, BOT, DW, 6);
    const rg = c.createRadialGradient(X0 + DW / 2, BOT + 6, 4, X0 + DW / 2, BOT + 6, 110);
    rg.addColorStop(0, 'rgba(255,207,122,0.35)'); rg.addColorStop(1, 'rgba(255,207,122,0)');
    c.fillStyle = rg; c.fillRect(X0 - 40, BOT + 6, DW + 80, 120);
    if (stage === 'hall' || stage === 'handle') {
      // her bare toes in the light gap under the door, or her socks, her slippers (#90)
      const ft = n?.visit.feet ?? 'bare', sockCol: Record<string, [string, string]> = { socks: ['#efeae2', '#cfc6ba'], knee: ['#f4f1ea', '#cfc8bd'], fluffy: ['#f2efdc', '#aa88cc'], slippers: ['#aa88cc', '#553366'] };
      for (const fx of [X0 + 56, X0 + 102]) {
        c.fillStyle = 'rgba(17,13,23,.55)'; c.fillRect(fx - 4, BOT, 34, 6);
        if (ft !== 'bare') { const [b, sh] = sockCol[ft] ?? sockCol.socks, fl = ft === 'fluffy' ? 2 : 0; c.fillStyle = sh; c.fillRect(fx - fl, BOT + 1 - fl, 28 + fl * 2, 5 + fl); c.fillStyle = b; c.fillRect(fx + 1 - fl, BOT + 1 - fl, 25 + fl * 2, 3 + fl); continue; }
        for (let i = 0; i < 5; i++) {
          const tw = i === 0 ? 8 : 6, tx = fx + (fx < X0 + 92 ? 20 - i * 6 - (i ? 2 : 0) : i * 6);
          c.fillStyle = '#e9ad96'; c.fillRect(tx, BOT + 2 - (i === 0 ? 0 : i > 2 ? -1 : 0), tw, 4);
          c.fillStyle = '#f9d8c2'; c.fillRect(tx, BOT + 2, tw - 2, 2);
          c.fillStyle = '#f3a2ab'; c.fillRect(tx + 1, BOT + 4, tw - 4, 2);
        }
      }
    }
    if (stage === 'passing' && n) { const x = X0 + (1 - n.visit.t / 2) * DW; c.fillStyle = '#110d17'; c.fillRect(x - 12, BOT, 16, 6); c.fillRect(x + 8, BOT, 16, 6); }
    if (n && stage === 'idle' && n.apt.moving > 0 && !n.headset) {   // she walks by in the hallway: a shadow crosses the light
      const x = X0 + ((t * 70) % (DW + 40)) - 20; c.fillStyle = 'rgba(17,13,23,.75)'; c.fillRect(x, BOT, 18, 6); c.fillRect(x + 22, BOT, 18, 6);
    }
  }
  room(c, t);
  // suspicion: she is noticing the door
  if (n && n.peekSus > 0.05) {
    c.fillStyle = `rgba(224,82,74,${Math.min(0.9, n.peekSus)})`; c.fillRect(X0, TOP - 14, DW * Math.min(1, n.peekSus), 5);
  }
  drawHeadsetIcon(c);
  c.restore();
}

/** Her side of the webcam picture, in this canvas's px, for the dither (V4): the open doorway or the crack, the strip
 *  under the door, the daydream bubble. Everything else is his room. */
export function webcamSide(): { door: number[] | null; strip: number[]; bubbles: number[][] | null } {
  const n = S.g.night;
  const stage = n?.visit.stage ?? 'idle', gap = (n?.peek ?? 0) * DW * T.PEEK_CRACK_MAX;
  const door = stage === 'in' || leaving ? [OFF + X0, OFF + X0 + DW, TOP, BOT] : gap > 0.5 ? [OFF + X0 + DW - gap, OFF + X0 + DW, TOP, BOT] : null;
  let bubbles: number[][] | null = null;
  if (daydreaming()) { const bob = Math.sin(performance.now() / 1000 * 1.6) * 2; bubbles = [[OFF + 132, 196 + bob, 70], [OFF + 180, 382 + bob, 5], [OFF + 188, 350 + bob, 7], [OFF + 180, 300 + bob, 10]]; }
  return { door, strip: [OFF + X0 - 10, OFF + X0 + DW + 10, BOT, BOT + 7], bubbles };
}

/** A small headset icon beside his head (#49): grey when off, cyan when on. His head is the button (#headHit). */
const HEADSET_ICON = new Path2D('M4 13 V10 C4 5 16 5 16 10 V13 M2.5 11 h4 v6 h-4 z M13.5 11 h4 v6 h-4 z');
function drawHeadsetIcon(c: CanvasRenderingContext2D) {
  const n = S.g.night;
  if (!n || !on('headset')) return;   // Tuesday's (#56): no headset on Monday, so nothing offers it (#103)
  c.save(); c.translate(HIM_X + 60, HIM_Y + 4); c.scale(0.95, 0.95);   // 5 grid px right of where it was: the chair is wider (V4)
  c.strokeStyle = n.headset ? '#4fd1e8' : '#8a8a96'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.lineCap = 'round';
  c.stroke(HEADSET_ICON);
  c.restore();
}

/** His side of the room: the floor, the plan on the wall, him, and his daydream while she showers. */
function room(c: CanvasRenderingContext2D, t: number) {
  const n = S.g.night;
  // the floor between the door and the camera, in the light from under the door
  const fg = c.createLinearGradient(0, BOT + 6, 0, DOOR_H); fg.addColorStop(0, '#19191e'); fg.addColorStop(1, '#09090b');
  c.fillStyle = fg; c.fillRect(-OFF, BOT + 6, DOOR_W, DOOR_H - BOT - 6);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1;
  for (let i = -5; i <= 6; i++) { c.beginPath(); c.moveTo(X0 + DW / 2 + i * 24, BOT + 6); c.lineTo(X0 + DW / 2 + i * 90, DOOR_H); c.stroke(); }
  for (const y of [BOT + 26, BOT + 58, BOT + 104, BOT + 168]) { c.beginPath(); c.moveTo(-OFF, y); c.lineTo(VW + OFF, y); c.stroke(); }
  c.fillStyle = '#18181d'; c.fillRect(-OFF, BOT + 3, X0 - 6 + OFF, 3); c.fillRect(X0 + DW + 6, BOT + 3, DOOR_W, 3);   // skirting
  planSheet(c);
  if (!n) return;
  // him: back of his head while he peeks, his face otherwise (expressions and gear: #37, #38)
  const me = hisLook();
  const bob = Math.sin(t * 1.4) > 0.6 ? 1 : 0;
  // the monitor in front of him: a faint cold light on the floor around him
  const sg = c.createRadialGradient(HIM_X, DOOR_H, 10, HIM_X, DOOR_H, 170); sg.addColorStop(0, 'rgba(170,190,255,.10)'); sg.addColorStop(1, 'rgba(170,190,255,0)');
  c.fillStyle = sg; c.fillRect(-OFF, BOT + 6, DOOR_W, DOOR_H - BOT - 6);
  if (me.glow) {   // full Zone: the purple glow around him
    const zg = c.createRadialGradient(HIM_X, HIM_Y + 70, 20, HIM_X, HIM_Y + 70, 130); zg.addColorStop(0, 'rgba(154,107,255,.42)'); zg.addColorStop(1, 'rgba(154,107,255,0)');
    c.fillStyle = zg; c.fillRect(-OFF, BOT + 6, DOOR_W, DOOR_H - BOT - 6);
  }
  const back = c.createRadialGradient(HIM_X, HIM_Y + 40, 20, HIM_X, HIM_Y + 40, 120);   // backlight: his silhouette against the room
  back.addColorStop(0, 'rgba(120,122,140,.22)'); back.addColorStop(1, 'rgba(120,122,140,0)');
  c.fillStyle = back; c.fillRect(-OFF, BOT + 6, DOOR_W, DOOR_H - BOT - 6);
  const excel = n.monitor === 'excel', glow = excel ? 'rgba(214,255,226,' : 'rgba(222,232,255,';   // the lenses take the screen's colour
  // his gaming chair, and him in it (V4); away from the PC (making her tea) the chair stands empty
  drawChair(c, HIM_X, HIM_Y);
  const away = !!n.pre?.away;
  if (!away) {
    // looking at her during a tease (#85) he turns over his shoulder: his back view, a stand-in for Paweł's emote
    // leaning in (#77): turned round, out of the chair toward the crack
    // the lean's turn (#381): he swivels and leans to the crack in step with the right screen's slide (leanTurnK, view only)
    const tk = leanTurnK(), turn = tk >= 0.75 ? 2 : tk >= 0.35 ? 1 : 0, tdx = 2 * Math.round(8 * tk), tdy = 2 * Math.round(3 * tk);
    drawHim(c, HIM_X + tdx, HIM_Y + bob + me.nod + me.bounce + tdy, { face: me.face, turn, back: tk > 0 ? false : n.peek > 0.05 || n.peeking || eyesBusy(), look: tk > 0 && !turn ? 1 : me.look, headset: n.headset, jitter: me.jitter, glow, lens: excel ? '#b3bdb2' : undefined });   // under Excel his glasses go grey-green
    if ((n.wetTo ?? 0) > n.threat) drawDrips(c, HIM_X + tdx, HIM_Y + bob + me.nod + me.bounce + tdy, t, Math.min(1, (n.wetTo! - n.threat) / 12));   // she pulled him into the bath (#630)
    drawChairWrap(c, HIM_X, HIM_Y);
    if (!onLap()) lapLightOff();
    if (onLap() && spriteArt?.ready(LAP_IDS)) {   // the lap sit's pictures (0.253.0, #357): the view at grid size, her place baked in; the panel draws it raw over him
      const v = n.visit, face = lapFace(!!v.chat?.mouse, v.chat?.last ?? -1);
      // lit by the monitor (0.256.0): one of four baked light levels, flickering low, flashing on the battle's big moments (render/lapLight.ts)
      const id = spriteArt.ready(LAP_LIGHT_IDS) ? lapLightId(face, lapLightLevel(n, t, reducedMotion())) : lapSpriteId(face);
      doorSprite = { id, img: spriteArt.img(id)!, pose: 'lap', x: 0, y: 0, clip: [0, VW / 2 + OFF, 0, DOOR_H / 2] };
    } else if (onLap()) {   // the lap sit (#86): she sits on his lap facing the monitor (and the camera), him behind her; a stand-in for Paweł's art
      const v = n.visit, look = herLook(v.from ?? 'tv'), last = v.chat?.last ?? -1;
      const face: Face = lapFace(!!v.chat?.mouse, last);
      const s = 1.55, lx = HIM_X - 30, top = HIM_Y - 18 + (Math.sin(t * 1.6) > 0.7 ? 1 : 0);
      drawHer(c, lx, top, s, { outfit: look.outfit, item: 'none', face, pose: 'stand', blink: (t % 4.3) < 0.12 });
    }
  }
  if (!away && me.face === 'asleep') { drawDisplay(c, 'ph16', 16, 'z', HIM_X + 38, HIM_Y + 6 - (t * 8 % 12), '#c8cad8'); drawDisplay(c, 'ph16', 16, 'z', HIM_X + 48, HIM_Y - 8 - (t * 8 % 12), '#c8cad8'); }
  // monitor light on his face from the front, a webcam's soft vignette
  const v = c.createRadialGradient(VW / 2, DOOR_H * 0.45, DOOR_H * 0.35, VW / 2, DOOR_H * 0.45, DOOR_H * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)');
  c.fillStyle = v; c.fillRect(-OFF, 0, DOOR_W, DOOR_H);
  daydream(c, t);
}

/** The blueprint, taped to the wall behind him (#35). Click it for the full plan. */
function planSheet(c: CanvasRenderingContext2D) {
  const { x, y, w, h } = PLAN_RECT;
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(0.06); c.translate(-w / 2, -h / 2);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(2, 3, w, h);
  c.fillStyle = '#1d4f91'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 0.5;
  for (let i = 4; i < w; i += 4) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); }
  for (let i = 4; i < h; i += 4) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
  // a tiny version of the plan: outer wall, hallway, rooms
  const k = (w - 8) / 200, ox = 4, oy = 6;
  const L = (pts: number[][]) => { c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(ox + px * k, oy + py * k) : c.moveTo(ox + px * k, oy + py * k))); c.stroke(); };
  c.strokeStyle = '#eaf3ff'; c.lineWidth = 1.2;
  for (const [x1, y1, x2, y2] of PLAN_WALLS) L([[x1, y1], [x2, y2]]);   // the same layout as the big sheet (ui/plan.ts)
  c.fillStyle = '#ffd27a'; c.fillRect(ox + PLAN_YOU[0] * k - 2, oy + PLAN_YOU[1] * k - 2, 4, 4);   // YOU
  drawDisplay(c, 'ph9', 9, 'plan', w - 4, h - 4, '#cfe2ff', { align: 'r' });
  c.fillStyle = 'rgba(240,230,200,.75)'; c.fillRect(w - 12, -3, 14, 6); c.fillRect(w - 12, h - 3, 14, 6);   // tape on the corners you can see
  c.restore();
}

/** While she showers and he can hear it, he daydreams: the frosted glass cabin in a thought bubble (eye-candy.md).
 *  Gone while he peeks, during a visit, and when she moves. Never over the crack (it hides when peeking). */
const bubbleCv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
function daydreaming(): boolean {
  const n = S.g.night;
  if (!n) return false;
  const a = n.apt;
  return a.activity === 'shower' && a.moving <= 0 && !n.headset && n.visit.stage === 'idle' && !leaving && n.peek <= 0 && !n.peeking;   // not while she is still in the doorway, leaving (0.255.0)
}
function daydream(c: CanvasRenderingContext2D, t: number) {
  const n = S.g.night!;
  const a = n.apt;
  daydreamPic = null;
  if (!daydreaming() || !bubbleCv) return;
  bubbleCv.width = 176; bubbleCv.height = 176;
  const fog = Math.max(0, Math.min(1, 1 - a.t / ACT_BY_ID.shower.dur[1]));
  const clear = a.cued ? Math.max(0, Math.min(1, 1 - a.t / T.END_CUE_SEC)) : 0;   // the hair dryer: water off, the glass clears
  drawShowerPanel(bubbleCv.getContext('2d')!, t, fog, clear);
  const cx = 132, cy = 196, r = 64, bob = Math.sin(t * 1.6) * 2;
  c.fillStyle = '#f2f2f6';
  for (const [bx, by, br] of [[180, 382, 4], [188, 350, 6], [180, 300, 9]] as const) { c.beginPath(); c.arc(bx, by + bob, br, 0, Math.PI * 2); c.fill(); }
  c.save(); c.beginPath(); c.arc(cx, cy + bob, r + 5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx, cy + bob, r, 0, Math.PI * 2); c.clip();
  c.drawImage(bubbleCv, cx - r - 8, cy + bob - r - 8, (r + 8) * 2, (r + 8) * 2);
  c.restore();
  // the picture (0.243.0): drawn raw by her panel inside the bubble, the cabin's fog over it: it thickens as her shower runs
  // and clears when the water stops (the same fog and clear as the cabin's)
  if (spriteArt?.ready(['her_daydream_shower']))
    daydreamPic = { img: spriteArt.img('her_daydream_shower')!, cx: Math.round((cx + OFF) / 2), cy: Math.round((cy + bob) / 2), r: r / 2,
      fog: (T.DAYDREAM_FOG[0] + (T.DAYDREAM_FOG[1] - T.DAYDREAM_FOG[0]) * fog) * (1 - clear) };
}

// ---------- The hallway behind your door (docs/design/her.md, Peeking) ----------
// One flat picture for the crack and the open doorway (#612): the wall across from your door, as the plan has it (ui/plan.ts), the kitchen on
// the left, the bedroom on the right. The crack opens from the door's right edge, so the bedroom shows first, then the wall; the kitchen's
// slice only in the open doorway. What she is doing you hear; you see her only when she is out here.
const CORRIDOR = { skirt: 276, kitchen: 29, wall: [40, 146], bedroom: 157, head: 33 };   // in the picture's px (184 x 336), Paweł's layout
/** The same wall in code, for a build without the picture (a release). Placeholder: Paweł redraws the picture, not this. */
function drawHallwayCode(c: CanvasRenderingContext2D) {
  const L = CORRIDOR, [wl, wr] = L.wall, H = BOT - TOP, box = (x: number, y: number, w: number, h: number, s: string) => { c.fillStyle = s; c.fillRect(x, y, w, h); };
  box(0, 0, DW, H, '#e4c48c');                                                                        // cream plaster
  const lamp = c.createRadialGradient(93, 20, 10, 93, 20, 260); lamp.addColorStop(0, 'rgba(255,240,190,.6)'); lamp.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = lamp; c.fillRect(0, 0, DW, L.skirt);
  box(wl, 252, wr - wl, L.skirt - 252, '#e8ddd0'); box(wl, 251, wr - wl, 2, '#a8907c');                 // skirting
  box(0, L.head + 10, L.kitchen, L.skirt - L.head - 10, '#e6dcb8');                                     // the kitchen's slice: tiles, the counter, the fridge
  for (let y = 56; y < 160; y += 14) box(0, y, L.kitchen, 1, '#b8a888');
  box(0, 165, 18, 8, '#a86838'); box(0, 173, 18, 68, '#8a4e2a'); box(18, 70, 11, 190, '#d8d8b8'); box(18, 125, 11, 2, '#5a5a50'); box(16, 98, 2, 20, '#5a5a50'); box(16, 135, 2, 20, '#5a5a50');
  box(L.bedroom, L.head + 10, DW - L.bedroom, L.skirt - L.head - 10, '#2a2030');                        // the bedroom, dark, the bed's foot in it
  box(L.bedroom, 182, DW - L.bedroom, 34, '#4a4258'); box(L.bedroom, 182, DW - L.bedroom, 3, '#5e546c'); box(L.bedroom, 230, DW - L.bedroom, L.skirt - 230, '#3a2420');
  for (const [x, w] of [[L.kitchen, wl - L.kitchen], [wr, L.bedroom - wr]]) { box(x, L.head, w, L.skirt - L.head, '#8a4e2a'); box(x, L.head, 1, L.skirt - L.head, '#4a2618'); box(x + w - 1, L.head, 1, L.skirt - L.head, '#4a2618'); }   // the frames
  box(0, L.head, wl, 10, '#8a4e2a'); box(wr, L.head, DW - wr, 10, '#8a4e2a'); box(0, L.head + 9, L.kitchen, 1, '#4a2618'); box(L.bedroom, L.head + 9, DW - L.bedroom, 1, '#4a2618');
  box(60, 80, 66, 89, '#26262c'); box(64, 84, 58, 81, '#efe6d2'); box(70, 90, 46, 46, '#e07898'); box(70, 136, 46, 23, '#3a7a80');   // a framed print: a sunset over the sea
  c.fillStyle = '#ffc060'; c.beginPath(); c.arc(93, 118, 14, 0, Math.PI * 2); c.fill(); box(70, 136, 46, 23, '#3a7a80'); box(84, 141, 18, 2, '#ffc060'); box(87, 147, 12, 2, '#ffc060');
  box(0, L.skirt, DW, H - L.skirt, '#9a5a30'); box(0, L.skirt, DW, 2, '#5a3018'); box(62, L.skirt, 1, 15, '#6a3a20'); box(116, L.skirt, 1, 15, '#6a3a20'); box(48, 325, 1, 11, '#6a3a20'); box(130, 325, 1, 11, '#6a3a20');
  box(0, 291, DW, 34, '#c05a6a'); box(0, 291, DW, 2, '#d87a86'); box(0, 323, DW, 2, '#7a3040');          // the pink runner
}
/** The hallway from x, w px wide (the crack's gap, or the whole opening). herFigure: she shows when she is out here. */
function drawHallway(c: CanvasRenderingContext2D, x: number, w: number, herFigure = true) {
  const n = S.g.night!, a = n.apt, v = n.visit.stage, H = BOT - TOP;
  const room = v === 'idle' && !n.pre?.withHer ? (a.moving > 0 ? 'hallway' : a.room) : 'hallway';
  c.save(); c.beginPath(); c.rect(x, TOP, w, H); c.clip(); c.translate(X0, TOP);
  const pic = spriteArt?.img(CORRIDOR_ART);
  if (pic && pic.naturalWidth === DW && pic.naturalHeight === H) c.drawImage(pic, 0, 0);   // 1:1, her panel's dither colours it (0.262.0, #370)
  else drawHallwayCode(c);
  if (herFigure && room === 'bedroom' && !a.asleep) {   // she is awake in there: her phone's cold light, or her reading lamp (#581)
    const y = CORRIDOR.head + 10, g = c.createLinearGradient(0, y, 0, CORRIDOR.skirt), k = a.activity === 'phone' && !bedReads() ? '120,160,255' : '255,190,110';
    g.addColorStop(0, `rgba(${k},.5)`); g.addColorStop(1, `rgba(${k},.12)`); c.fillStyle = g; c.fillRect(CORRIDOR.bedroom, y, DW - CORRIDOR.bedroom, CORRIDOR.skirt - y);
  }
  // her, head to toe: on the runner when she walks by, close when she is at your door
  if (herFigure && room === 'hallway' && v !== 'in') {   // not in the doorway: there she is the doorway's own figure (a leaving her has stage idle)
    const near = v === 'hall' || v === 'handle', k = near ? 'near' : 'far', fx = HALL_X[k], feet = HALL_Y[k];
    c.fillStyle = 'rgba(60,30,10,.35)'; c.beginPath(); c.ellipse(fx, feet, near ? 30 : 24, near ? 6 : 5, 0, 0, Math.PI * 2); c.fill();   // contact shadow, as in the doorway
    if (spriteArt?.ready(HALL_IDS)) {   // her sprite (0.241.0), drawn raw by the panel, clipped to the gap
      const pose: HallPose = near ? (n.peekCaught ? 'hallway_caught' : 'hallway_near') : 'hallway_far', [fc, fr] = HALL_FEET[k], id = 'her_' + pose;
      doorSprite = { id, img: spriteArt.img(id)!, pose, x: Math.round((fx + X0 + OFF) / 2) - fc, y: Math.round((feet + TOP) / 2) - fr, clip: [(x + OFF) / 2, (x + w + OFF) / 2, TOP / 2, BOT / 2] };
    } else {
      const look = herLook(v === 'idle' ? a.activity : (n.visit.from ?? 'tv')), s = near ? 1.18 : 0.98;
      drawHer(c, fx, feet - 239.5 * s, s, { outfit: look.outfit, item: look.item, face: near ? 'neutral' : 'smile', pose: 'stand', feet: look.feet });
    }
  }
  c.restore();
}

/** Her face when she comes in, by situation (docs/design/her.md). */
function herFace(v: { checked: boolean; result: string; from?: string; kind?: string; bed?: boolean; esc?: boolean }, catches: number, mood: number, t: number): Face {
  if (v.kind === 'tease') return v.result === 'kissed' ? 'wink' : v.result === 'pout' || v.esc ? 'pout' : v.bed ? 'sleepy' : eyesBusy() ? 'blush' : Math.floor(t / 1.6) % 3 === 2 ? 'wink' : 'smile';   // #85
  if (v.result === 'caught') return catches >= 2 ? 'furious' : 'angry';
  const byResult: Record<string, Face> = { night: 'sleepy', forgiven: 'pout', offer: 'smile', snackOk: 'wink', snackFail: 'angry', chat: 'neutral', chatGood: 'smile', chatBad: 'pout', chatMeh: 'neutral', ask: 'blush', cuddling: 'blush', cuddleGood: 'wink', cuddleMeh: 'pout', refused: 'pout' };
  if (byResult[v.result]) return byResult[v.result];
  if (!v.checked && v.kind === 'cuddle') return 'blush';
  if (!v.checked && v.kind === 'snack') return 'smile';
  if (v.result === 'look') return Math.floor(t / 1.6) % 3 === 2 ? 'wink' : 'blush';
  if (v.result === 'pass') return v.from === 'sleep' ? 'sleepy' : mood > 66 ? 'neutral' : 'smile';
  if (v.from === 'sleep') return 'pout';
  return mood > 66 ? 'angry' : 'suspicious';
}
