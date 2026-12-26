// The foot massage (claude/loot-night-massage.md, #621): she asks for his hands. A press takes him in; then he holds the button and rubs. Three sore spots, never shown: her face, her toes and her words
// say when he is near, and on one a pink ring fills round his pointer. Pressing without moving hurts, brushing and scrubbing tickle; nothing he does ends it. When the third lets go comes the long
// stretch, once, and then she falls asleep. Ported from the approved prototype, its numbers in T.RUB_*. The raid runs on by itself meanwhile, the flat holds, and nothing is lost by leaving.
// Rules only: render/massageView.ts draws it, main.ts gives it the mouse and plays what it says it did. Its dice are its own.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { RUB, RUB_LINES, RUB_WINE, type RubDef, type RubFace, type RubFeet, type RubScene, type RubSpot } from '../data/massage';
import { plog } from './plog';
import { addGoodwill } from './goodwill';

export type RubMode = 'wine' | 'given' | 'ask' | 'zoom' | 'play' | 'peak' | 'drift' | 'end' | 'let';
export type RubSound = 'mm' | 'gasp' | 'ahh' | 'giggle' | 'ow' | 'peak' | 'sleep' | 'thump' | 'buzz' | 'splash' | 'clink';
export type RubReact = 'tickle' | 'ow' | 'release' | null;
type Spot = RubSpot & { p: number; done: boolean };
/** One massage. Times in seconds, places in the close picture's pixels (`x`, `y`: his pointer). `lt`: her line's time left, `lk` which line it is, `ls` since it came; `hard` 0..1 how deep he digs;
 *  `tick` 0..1 how much it tickles; `ra` 0..1 the ring's progress shows; `cam` 0..1 the pan; `out` seconds into the dark on the way back, -1 before it. */
export interface Rub {
  scene: RubScene; mode: RubMode; t: number; T: number; spots: Spot[]; n: number; x: number; y: number; px: number; py: number; down: boolean; v: number; press: number; hard: number; ax: number; ay: number;
  tick: number; kicks: number; react: RubReact; rt: number; face: RubFace; pf: RubFace; ft: number; feet: RubFeet; pfe: RubFeet; fet: number; cam: number; line: string; lt: number; lk: string; ls: number;
  cold: number; taught: number; glow: number; warm: number; cushIn: number; cush: number; splat: number; wave: number; sole: number; ring: number; ra: number; pop: number; cx: number; cy: number;
  hx: number; hy: number; still: number; went: boolean;   // the anchor (#646): where his pointer last moved on from while he holds, seconds since (-1: not holding), and whether it has moved on at all since the press
  z: boolean; buzz: boolean; rub: number; idle: number; out: number; how: '' | 'won' | 'left' | 'fell' | 'bored'; rng: number; snd: RubSound[]; dev: boolean; from: RubMode;
}
export const rubNow = (): Rub | null => S.g.night?.rub ?? null;
export const rubOn = () => !!rubNow();
export const rubDef = (r: Rub): RubDef => RUB[r.scene]!;
/** What is under his pointer: is it a foot (the browser reads the picture's mask, main.ts). */
let onFoot: (s: RubScene, x: number, y: number) => boolean = () => false;
export const setRubFoot = (f: typeof onFoot) => { onFoot = f; };

let paid: (s: RubScene, how: 'won' | 'left' | 'fell') => void = () => {};
/** What finishing one pays (systems/massageweek.ts). */
export const setRubPaid = (f: typeof paid) => { paid = f; };

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ease = (t: number) => t * t * (3 - 2 * t);
function dice(r: Rub): number { r.rng = (Math.imul(r.rng, 1103515245) + 12345) >>> 0; return (r.rng >>> 8) / 0x1000000; }
const one = <A>(r: Rub, a: readonly A[]): A => a[Math.floor(dice(r) * a.length)];
let plays = 0;

/** Tonight's three: two on the soles, one on a toe, never close together and, with two feet, never all on one. */
function pickSpots(r: Rub): Spot[] {
  const d = rubDef(r);
  for (;;) {
    const a = [...d.spots], i = Math.floor(dice(r) * a.length), p = a.splice(i, 1)[0], q = one(r, a), z = one(r, d.toes), all = [p, q, z];
    if (d.two && new Set(all.map(s => s.f)).size < 2) continue;
    if (all.some((s, k) => all.some((o, j) => k < j && Math.hypot(s.x - o.x, s.y - o.y) < d.gap))) continue;
    return all.map(s => ({ ...s, p: 0, done: false }));
  }
}
export function rubStart(scene: RubScene, dev = false, ask?: string) {
  if (!RUB[scene]) return;
  const r: Rub = { scene, mode: 'ask', t: 0, T: 0, spots: [], n: 0, x: 350, y: 260, px: 350, py: 260, down: false, v: 0, press: 0, hard: 0, ax: 350, ay: 260, tick: 0, kicks: 0, react: null, rt: 0, face: 'watch', pf: 'watch', ft: 9,
    feet: 'base', pfe: 'base', fet: 9, cam: 0, line: '', lt: 0, lk: '', ls: 0, cold: 0, taught: 0, glow: 0, warm: 0, cushIn: 0, cush: -1, splat: -1, wave: 0, sole: 0, ring: 0, ra: 0, pop: 9, cx: 0, cy: 0, z: false, buzz: false,
    hx: 0, hy: 0, still: -1, went: false, rub: 0, idle: 0, out: -1, how: '', rng: (0x51ab37c9 ^ Math.imul(++plays, 0x9e3779b1) ^ Math.imul((S.g.day ?? 0) + 1, 0x85ebca6b)) >>> 0, snd: [], dev, from: 'ask' };
  r.spots = pickSpots(r); N().rub = r; if (rubDef(r).first === 'wine') { r.mode = 'wine'; say(r, ask ?? RUB_WINE.ask, 'ask', 99); } else say(r, ask ?? rubDef(r).ask, 'ask', 99); snd(r, 'mm'); plog('rub', { s: scene, how: 'on' });
}
const snd = (r: Rub, k: RubSound) => { r.snd.push(k); };
/** What it made of sounds since the last look. */
export function rubDid(): RubSound[] { const r = rubNow(); if (!r || !r.snd.length) return []; const d = r.snd; r.snd = []; return d; }
function say(r: Rub, line: string, k: string, sec = 1.9) { if (r.lk === k && r.lt > 0 && k !== 'ask') return; r.line = line; r.lk = k; r.lt = sec; r.ls = 0; }
const face = (r: Rub, f: RubFace) => { if (f !== r.face) { r.pf = r.face; r.face = f; r.ft = 0; } };
const feet = (r: Rub, f: RubFeet) => { if (f !== r.feet) { r.pfe = r.feet; r.feet = f; r.fet = 0; } };
const go = (r: Rub, m: RubMode) => { r.mode = m; r.t = 0; };
/** What is under his pointer at the close picture's x, y. */
export function rubWhere(r: Rub, x: number, y: number): 'sole' | 'toes' | 'calf' | 'knee' | 'bed' {
  const d = rubDef(r); if (x < 0 || y < 0 || x >= 668 || y >= 330) return 'bed';
  return onFoot(r.scene, x, y) ? (d.toesAt(x, y) ? 'toes' : 'sole') : d.leg(x, y);
}
function react(r: Rub, k: 'tickle' | 'ow' | 'release') {
  if (r.react) return; r.react = k; r.rt = 0;
  if (k === 'tickle') { r.kicks++; r.tick = 0; snd(r, 'giggle'); say(r, one(r, RUB_LINES.tickle), 'tickle', 1.4); if (r.kicks >= T.RUB_KICKS) r.cushIn = 0.7; }
  if (k === 'ow') { snd(r, 'ow'); say(r, one(r, RUB_LINES.ow), 'ow', 1.5); r.hard = 0; for (const q of r.spots) if (!q.done) q.p *= 0.5; }
  if (k === 'release') { snd(r, 'ahh'); r.glow = 1; r.n++; if (r.n < 3) say(r, RUB_LINES.done[r.n - 1], 'done', 2.2); }
}

/** His pointer, in the close picture's pixels. */
export function rubMove(x: number, y: number) { const r = rubNow(); if (!r) return; r.x = clamp(x, 0, 605); r.y = clamp(y, 0, 329); }
/** His pointer is on the one answer to the wine. */
export const rubOnOpt = (r = rubNow()) => { const o = RUB_WINE.opt; return !!r && r.mode === 'wine' && r.x > o.x && r.x < o.x + o.w && r.y > o.y && r.y < o.y + o.h; };
function pour(r: Rub) { if (r.t > T.RUB_ASK_GUARD_SEC * 2) { go(r, 'given'); snd(r, 'clink'); if (!r.dev) addGoodwill(T.ASK_GOODWILL, 'her wine'); say(r, RUB_WINE.thanks, 'ty', 1.2); } }
/** The button down: in, or on her skin. */
export function rubDown() {
  const r = rubNow(); if (!r || r.out >= 0) return; r.idle = 0; r.px = r.x; r.py = r.y; r.ax = r.x; r.ay = r.y;
  if (r.mode === 'wine') { if (rubOnOpt(r)) pour(r); } else if (r.mode === 'ask') { if (r.t > T.RUB_ASK_GUARD_SEC) { go(r, 'zoom'); r.lt = 0; } } else if (r.mode === 'play') r.down = true; else if (r.mode === 'end') leave(r, 'won');
}
export function rubUp() { const r = rubNow(); if (r) r.down = false; }
/** Space or Enter: the press that takes him in, or out at the end (the massage itself is his hand's). */
export function rubKey() { const r = rubNow(); if (r?.mode === 'wine' && r.out < 0) pour(r); else if (r && (r.mode === 'ask' || r.mode === 'end')) rubDown(); }
/** Esc: back to the raid, nothing lost. The wine can't be skipped once he stands there: Esc gives it to her too. */
export function rubLeave() { const r = rubNow(); if (!r || r.out >= 0 || r.mode === 'given') return; if (r.mode === 'wine') pour(r); else leave(r, r.mode === 'end' || r.mode === 'drift' ? 'won' : 'left'); }
function leave(r: Rub, how: Rub['how']) { r.how = how; r.out = 0; r.down = false; r.rub = 0; }
/** She lets him go: her word, then the desk. */
function letGo(r: Rub, how: 'fell' | 'bored') { if (r.mode === 'let' || r.out >= 0 || r.mode === 'drift' || r.mode === 'end') return; r.how = how; r.from = r.mode; r.react = null; r.down = false; r.rub = 0; go(r, 'let'); r.lk = ''; say(r, RUB_LINES[how], how, 9); snd(r, 'mm'); }

/** Every step of the night. */
export function updateRub(dt: number) {
  const n = N(), r = n.rub; if (!r) return;
  if (r.out >= 0) { r.out += dt; if (r.out >= T.RUB_OUT_SEC) { n.rub = null; n.lastDemand = n.threat; plog('rub', { s: r.scene, how: r.how, sec: Math.round(r.T), n: r.n }); if (!r.dev) paid(r.scene, r.how === 'won' || r.how === 'fell' ? r.how : 'left'); } return; }
  r.t += dt; r.T += dt; r.ft += dt; r.fet += dt; r.lt -= dt; r.pop += dt; r.ls += dt;
  if (r.react || r.mode !== 'play') r.ra *= Math.exp(-dt * 14);
  r.glow *= Math.exp(-dt * 1.3); r.rub = 0;
  if (n.fallen && !r.dev) letGo(r, 'fell');
  const d = rubDef(r), sp = Math.hypot(r.x - r.px, r.y - r.py) / dt; r.v += (sp - r.v) * Math.min(1, dt * 9); r.px = r.x; r.py = r.y;
  if (r.mode === 'let') { r.press += -r.press * Math.min(1, dt * 10); r.warm *= 0.95; face(r, 'watch'); feet(r, 'base'); if (r.t > T.RUB_LET_SEC) leave(r, r.how); return; }
  if (r.mode === 'ask' || r.mode === 'play' && !r.down && !r.react) { r.idle += dt; if (r.idle > T.RUB_IDLE_SEC) { letGo(r, 'bored'); return; } } else r.idle = 0;
  if (r.mode === 'given') { if (r.t > 1.3 && r.lk !== 'since') say(r, RUB_WINE.since, 'since', 3); if (r.t > 3.1) { go(r, 'ask'); snd(r, 'splash'); say(r, d.ask, 'ask', 99); } }
  if (r.mode === 'zoom' && r.t > T.RUB_IN_SEC) { go(r, 'play'); r.lt = 0; }
  if (r.splat >= 0) { r.splat += dt; if (r.splat > 3.4) r.splat = -1; }
  if (r.mode === 'play') {
    const on = rubWhere(r, r.x, r.y), skin = on === 'sole' || on === 'toes', press = r.down && !r.react;
    r.press += ((press ? 1 : 0) - r.press) * Math.min(1, dt * (press ? 14 : 9));
    if (!press) r.still = -1; else if (r.still < 0 || Math.hypot(r.x - r.hx, r.y - r.hy) > T.RUB_HOLD_PX) { r.went = r.still >= 0; r.hx = r.x; r.hy = r.y; r.still = 0; } else r.still += dt;
    r.sole += ((on === 'sole' ? 1 : 0) - r.sole) * Math.min(1, dt * 14);
    const pull = 1 - 0.84 ** (dt * 60); r.ax += (r.x - r.ax) * pull; r.ay += (r.y - r.ay) * pull;   // the skin follows his thumb a little behind it
    if (r.react) {
      r.rt += dt; const k = r.react;
      if (k === 'tickle') { face(r, 'tickle'); feet(r, 'splay'); if (r.rt > 1.35) r.react = null; }
      if (k === 'ow') { face(r, 'ouch'); feet(r, r.rt < 0.07 ? 'ow2' : r.rt < 0.5 ? 'ow1' : r.rt < 0.62 ? 'ow2' : 'base'); if (r.rt > 1.3) r.react = null; }
      if (k === 'release') { face(r, 'melt'); feet(r, d.curlAll); if (r.rt > 1.5) { r.react = null; if (r.n >= 3) { go(r, 'peak'); snd(r, 'peak'); say(r, RUB_LINES.peak, 'peak', 3); } } }
    } else rubbing(r, dt, on, skin, press);
    if (r.cushIn > 0) { r.cushIn -= dt; if (r.cushIn <= 0) { r.kicks = 0; if (d.two) r.cush = 0; else { r.splat = 0; snd(r, 'splash'); r.react = 'tickle'; r.rt = 0.4; say(r, RUB_LINES.enough, 'cush', 2); } } }
  } else { r.press += -r.press * Math.min(1, dt * 10); r.warm *= 0.95; r.hard = 0; }
  if (r.cush >= 0) { const b = r.cush; r.cush += dt; if (b < 0.28 && r.cush >= 0.28) { snd(r, 'thump'); r.react = 'tickle'; r.rt = 0.6; say(r, RUB_LINES.enough, 'cush', 2); } if (r.cush > 1.5) r.cush = -1; }
  if (r.mode === 'peak') {
    const t = r.t; face(r, t < 2.2 ? 'closed' : 'melt'); feet(r, t < 0.1 ? 'base' : t < 0.27 ? 'half' : t < 2.75 ? 'full' : t < 3.1 ? 'half' : 'base');
    r.cam = t < 0.5 ? ease(clamp(t / 0.45, 0, 1)) : 1 - ease(clamp((t - 2.65) / 0.8, 0, 1));
    if (t < 0.12) r.glow = 1;
    if (t > 4) { go(r, 'drift'); say(r, d.last, 'd', d.two ? 2.4 : 1.5); }
  }
  if (r.mode === 'drift' && !d.two) {   // the bath: she isn't sleepy, she flicks foam in his face
    face(r, r.t < 1.7 ? 'watch' : 'tickle'); if (r.t > 1.7 && !r.z) { r.z = true; r.splat = 0; snd(r, 'splash'); snd(r, 'giggle'); say(r, RUB_WINE.got, 'z', 99); }
    if (r.t > 5.4) go(r, 'end');
  }
  if (r.mode === 'drift' && d.two) {
    face(r, r.t < 0.4 ? 'watch' : r.t < 2.8 ? 'drowsy' : 'asleep');
    if (r.t > 3 && !r.z) { r.z = true; snd(r, 'sleep'); say(r, RUB_LINES.asleep, 'z', 99); }
    if (r.t > 5.2 && !r.buzz) { r.buzz = true; snd(r, 'buzz'); }
    if (r.t > 7.4) go(r, 'end');
  }
  if (r.mode === 'end') { if (d.two && r.t % 4 < dt) snd(r, 'sleep'); if (r.t > T.RUB_END_SEC) leave(r, 'won'); }
}
function rubbing(r: Rub, dt: number, on: string, skin: boolean, press: boolean) {
  const d = rubDef(r); let best: Spot | null = null, bd = 1e9;
  for (const q of r.spots) if (!q.done) { let e = Math.hypot(q.x - r.x, q.y - r.y); if (q.cx != null) e = Math.min(e, Math.hypot(q.cx - r.x, q.cy! - r.y)); if (e < bd) { bd = e; best = q; } }
  const warm = skin ? clamp(1 - (bd - T.RUB_SPOT_PX) / (T.RUB_WARM_PX - T.RUB_SPOT_PX), 0, 1) : 0, held = r.still >= T.RUB_HOLD_SEC, moving = !held && r.v < T.RUB_FAST_PX && (r.went || r.v > T.RUB_STILL_PX);   // rubbing is getting somewhere (#646), not a speed: a wiggle in one place is pressing
  r.warm += ((press ? warm : 0) - r.warm) * Math.min(1, dt * 5);
  const hit = press && skin && bd < T.RUB_SPOT_PX && !!best; if (hit) r.ring = best!.p; r.ra += ((hit ? 1 : 0) - r.ra) * Math.min(1, dt * (hit ? 16 : 7));
  if (press && skin && best) {
    r.taught += moving ? dt : 0; r.rub = moving ? 1 : 0;
    r.hard = moving ? Math.max(0, r.hard - dt * 2.5) : r.hard + (held ? dt / (T.RUB_OW_SEC - T.RUB_HOLD_SEC) : 0);   // pressing in one place digs in
    if (r.hard >= 1) react(r, 'ow');
    r.tick = Math.max(0, r.tick + (r.v > T.RUB_FAST_PX ? dt * 2 : on === 'toes' && moving && warm < 0.15 ? dt * 1.1 : -dt));   // scrubbing far too fast tickles, and so do toes that aren't sore
    if (hit) {
      if (moving) best.p += dt / T.RUB_SEC; r.wave = best.p > 0.15 ? r.wave + dt : 0; r.cold = 0;
      if (best.p > 0.12 && r.lk !== 'hot') { snd(r, 'mm'); say(r, one(r, RUB_LINES.hot), 'hot', 2.2); }
      face(r, best.p > 0.35 ? 'melt' : 'closed'); feet(r, best.p > 0.15 ? d.curl(best, r.wave) : 'base');
      if (best.p >= 1) { best.done = true; r.pop = 0; r.cx = r.x; r.cy = r.y; react(r, 'release'); }
    } else {
      feet(r, 'base'); face(r, warm > 0.35 ? 'closed' : r.n === 2 ? 'melt' : 'watch');
      if (warm > 0.35) { r.cold = Math.max(0, r.cold - dt); if (r.lt <= 0 && r.lk !== 'near') { snd(r, 'gasp'); say(r, one(r, RUB_LINES.near), 'near', 1.6); } }
      else {
        r.cold += dt;
        if (r.cold > T.RUB_HINT_SEC && r.lt <= 0) {
          r.cold = 1.5; const f = d.low(r.x, r.y) ? 1 : 0, dx = best.x - r.x, dy = best.y - r.y; r.lk = '';
          say(r, one(r, RUB_LINES[d.two && f !== best.f ? 'other' : Math.abs(dy) > Math.abs(dx) * 0.8 ? (dy < 0 ? 'up' : 'down') : dx < 0 ? 'left' : 'right']), 'hint', 1.8); snd(r, 'mm');
        }
      }
    }
  } else {
    r.hard = Math.max(0, r.hard - dt * 2); feet(r, 'base'); face(r, r.n === 2 ? 'melt' : 'watch');
    r.tick = Math.max(0, r.tick + (skin && !r.down && r.v > T.RUB_BRUSH_PX && r.n + r.taught > 0 ? dt * 0.85 : -dt * 0.7));   // brushing without pressing is too light: it tickles
    if (press && on === 'calf' && r.lt <= 0 && r.lk !== 'calf') { say(r, one(r, d.calf), 'calf'); snd(r, 'mm'); }
    if (press && on === 'knee' && r.lt <= 0 && r.lk !== 'knee') say(r, d.knee, 'knee');
  }
  if (r.lt < -1.2 && r.lk !== '') r.lk = '';
  if (r.tick >= T.RUB_TICKLE_SEC) react(r, 'tickle');
}
