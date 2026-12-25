// The desk teases (claude/loot-night-big-teases.md §6e, #602): one a night, Tuesday to Friday. In the middle of a normal fight she is suddenly at his
// desk, over the whole screen, and she asks for his hands. The raid runs on under her; nobody in the flat asks for anything while she is there.
//   Tuesday    she stole his mouse: he pulls it down, towards himself, three times       (nothing for a while: she puts it back)
//   Wednesday  she leans in: he holds the mouse still while she comes closer             (moving it breaks it)
//   Thursday   her legs across his lap: he holds the button on her knee                  (letting go breaks it)
//   Friday     "Unhook me?": two hooks (systems/clasp.ts, #631)                      (left alone she does it herself)
// All the way: her last word and her Mood up. Broken off or left alone: back in the raid at once, nothing lost, never a catch, no Noise.
// Each once a save, spent when it starts. No dice. Rules only: render/deskTeaseView.ts draws it, main.ts gives it the mouse.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { DESK_TEASES, type DeskTease } from '../data/teases';
import { realLifeFree } from './reallife';
import { lootWatching } from './lootcues';
import { lootHolding } from './loot';
import { isBossBattle } from './dungeon';
import { picksHold } from './picks';
import { tutCur } from './tutorial';
import { addMood, moodTxt } from './meters';
import { eclipseNow } from './eclipse';
import { bedShift } from './bedNight';
import { claspNew, claspTick, claspKey, type Clasp } from './clasp';
import { toastAs } from '../core/fx';
import { sfx } from '../ui/audio';
import { plog } from './plog';
const toast = toastAs('HER');

/** `ask`: her first words, his hand does nothing yet; `do`: it counts; `won`: her last word. */
export interface TeaseNow { id: DeskTease; s: 'ask' | 'do' | 'won'; t: number; line: number; lineT: number; step: number; k: number; held: boolean; idle: number; acc: number; up: number; armed: boolean; still: number; off: number; dev?: boolean; clasp?: Clasp }
export const teaseNow = (): TeaseNow | null => S.g.night?.deskTease ?? null;
export const teaseOn = (): boolean => !!teaseNow();

let ready: (id: DeskTease) => boolean = () => true;
/** The browser: its pictures are in the build, teases are live, and nothing of the page's own is over the desk (main.ts). */
export const setTeaseReady = (f: (id: DeskTease) => boolean) => { ready = f; };

const def = (t: TeaseNow) => DESK_TEASES[t.id];
export const teaseText = (t = teaseNow()!): string => (t.s === 'won' ? def(t).won : def(t).ask[t.line]);
export const teaseTyped = (t = teaseNow()!): number => Math.floor(t.lineT * T.PROLOGUE_CPS);
const typed = (t: TeaseNow) => teaseTyped(t) >= teaseText(t).length;
/** Seconds since her line was all there. */
const since = (t: TeaseNow) => t.lineT - teaseText(t).length / T.PROLOGUE_CPS;

/** Tonight's, if it hasn't been spent this save. */
export function teaseTonight(): DeskTease | null {
  const d = (S.g.day ?? 0) % 7, id = (Object.keys(DESK_TEASES) as DeskTease[]).find(k => DESK_TEASES[k].day === d);
  return id && !(S.g.teased ?? []).includes(id) ? id : null;
}
/** The middle of a normal fight with nothing else on: no boss, no wind-up, no rare drop held, no step, window, visit, phone, Excel or Goblin Fuel. */
export function teaseFits(): boolean {
  const n = N(), up = n.enemies.filter(e => e.hp > 0), hp = up.reduce((a, e) => a + e.hp, 0), max = n.enemies.reduce((a, e) => a + e.maxHp, 0);
  return n.location === 'dungeon' && n.phase === 'battle' && !isBossBattle() && !n.curioFight && !n.ecl?.fight && hp < max * 0.97 && hp > max * T.TEASE_DESK_HP
    && realLifeFree() && lootWatching() && !lootHolding() && !n.apt.asleep && !n.unplugged && !n.peeking && !n.tp && !n.still && !n.fallen && !n.lap && !n.flee && !n.photo && !n.dropPopup && !n.discardAsk && !n.preMenu
    && !picksHold() && !tutCur() && !eclipseNow() && n.note?.state !== 'open' && !(n.beat && n.beat.s !== 'done');
}
export function teaseStart(id: DeskTease, dev = false) {
  N().deskTease = { id, s: 'ask', t: 0, line: 0, lineT: 0, step: 0, k: 0, held: false, idle: 0, acc: 0, up: 0, armed: true, still: 9, off: 0, dev, ...(id === 'clasp' ? { clasp: claspNew() } : {}) };
  if (!dev) (S.g.teased ??= []).push(id);
  sfx.teaseIn(); plog('tease', { id, how: 'on' });
}
function go(how: 'won' | 'broken' | 'left' | 'gone') {
  const n = N(), t = n.deskTease!; n.deskTease = null; n.lastDemand = n.threat; n.teaseEnd = n.clock;
  plog('tease', { id: t.id, how, sec: Math.round(t.t * 10) / 10 });
  if (how === 'won') toast(`${def(t).after} ${moodTxt(-T.TEASE_DESK_MOOD)}.`, '#6fcf7f');
  else if (how !== 'gone') toast(`"${def(t).lost}"`, '#ffb07a');
}
/** He breaks it off (Esc, Tab, a moved mouse on Wednesday, a hand off her knee on Thursday): the raid again, at once. */
export function teaseBreak() { const t = teaseNow(); if (t && t.s !== 'won') go('broken'); else if (t) go('won'); }
const closer = (t: TeaseNow, to: number) => { if (to > t.step) { t.step = to; sfx.teaseCloser(); } };
function win(t: TeaseNow) { t.s = 'won'; t.lineT = 0; t.held = false; addMood(-T.TEASE_DESK_MOOD); if (t.id === 'kiss') sfx.kiss(); else sfx.look(2); }

/** The mouse moved (grid px: dx right, dy down). */
export function teaseMouse(dx: number, dy: number) {
  const t = teaseNow(); if (!t || t.s !== 'do') return;
  if (t.id === 'kiss') { t.off += Math.hypot(dx, dy); if (t.off > T.TEASE_STILL_PX) teaseBreak(); return; }
  if (t.id !== 'mouse') return;
  // a pull is one stroke down; the next one counts after the hand went back up or rested a moment
  if (dy < 0) { t.up -= dy; if (t.up >= T.TEASE_PULL_BACK_PX) { t.armed = true; t.acc = 0; } return; }
  if (t.still >= T.TEASE_PULL_REST_SEC) t.armed = true;
  if (dy > 0) { t.still = 0; if (!t.armed) return; t.up = 0; t.acc += dy; if (t.acc >= T.TEASE_PULL_PX) teasePull(); }
}
/** One pull (a click is one too: no pointer, but the button is still under his finger). */
export function teasePull() {
  const t = teaseNow(); if (!t || t.id !== 'mouse' || t.s !== 'do') return;
  t.k++; t.acc = 0; t.up = 0; t.armed = false; t.idle = 0; sfx.teaseTug();
  if (t.k >= T.TEASE_PULLS) win(t); else closer(t, t.k);
}
/** The button on her knee, down or up. */
export function teaseHold(on: boolean) {
  const t = teaseNow(); if (!t || t.id !== 'legs' || t.s !== 'do') return;
  if (on) { if (!t.held) sfx.teaseTouch(); t.held = true; } else if (t.held) { t.held = false; teaseBreak(); }
}
/** A press anywhere: her line whole, and after her last word back to the raid. */
export function teasePress() { const t = teaseNow(); if (!t) return; if (t.clasp) { claspKey(); return; } if (!typed(t)) { if (t.s !== 'do') t.lineT = teaseText(t).length / T.PROLOGUE_CPS; } else if (t.s === 'won' && since(t) > T.PROLOGUE_GUARD_SEC) go('won'); }

/** Every step of the night. */
export function updateDeskTease(dt: number) {
  const n = N(), t = n.deskTease;
  if (!t) { const id = n.clock >= T.TEASE_DESK_FROM + bedShift() && n.clock >= (n.rubEnd ?? -1e9) + T.RUB_AFTER_MOUSE_MIN ? teaseTonight() : null; if (id && ready(id) && teaseFits()) teaseStart(id); return; }
  t.t += dt; t.lineT += dt; t.still += dt;
  if (!t.dev && (n.fallen || n.still || n.location !== 'dungeon' || (n.phase === 'battle' && isBossBattle()))) { go(t.s === 'won' ? 'won' : 'gone'); return; }   // the raid needs him: she lets him go, no word
  if (t.clasp) { const c = t.clasp, end = claspTick(c, dt); t.s = c.paid ? 'won' : c.mode === 'sit' ? 'ask' : 'do'; if (c.paid && !t.k) { t.k = 1; addMood(-T.TEASE_DESK_MOOD); } if (end) go('won'); return; }
  if (t.s === 'won') { if (typed(t) && since(t) >= T.TEASE_WON_SEC) go('won'); return; }
  const last = t.line === def(t).ask.length - 1;
  if (t.s === 'ask') {
    if (!last) { if (since(t) >= T.TEASE_NEXT_LINE_SEC) { t.line++; t.lineT = 0; if (t.line === def(t).ask.length - 1 && t.id === 'mouse') t.s = 'do'; } return; }
    if (since(t) < (t.id === 'kiss' ? T.TEASE_STILL_GRACE_SEC : 0)) return;   // "Hold still.": time to read it and to stop
    t.s = 'do'; t.off = 0; return;
  }
  if (t.id === 'kiss') { t.off = Math.max(0, t.off - T.TEASE_STILL_PX * dt); t.k += dt; closer(t, Math.min(2, Math.floor(t.k / T.TEASE_HOLD_SEC * 3))); if (t.k >= T.TEASE_HOLD_SEC) win(t); return; }
  if (t.held) { t.k += dt; t.idle = 0; if (t.k >= T.TEASE_HOLD_SEC) win(t); return; }
  t.idle += dt; if (t.idle >= T.TEASE_LEAVE_SEC) go('left');
}
