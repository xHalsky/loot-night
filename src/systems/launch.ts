// The launch on the first Monday (#127, the v2 redesign; docs/design/aoj-world.md §7): before the first night the PC
// launches Age of Judgment on the monitor for 40 s while the boys' first chat comes in on the phone in your hand. Every
// night after it starts at the login (T 25). One clock for the monitor, the chat and the sound: T starts when the chat
// comes up, stops while paused and runs at a rate per stage (0.220.0, claude/loot-night-launch-skip.md: about 28 s on the
// first boot, the load 2 s every night). A click or Space skips the logo and the title (a player who has seen the launch:
// everything before the login); nothing starts the night before it ends. The render side is render/page/aoj.js (launchScreen), the
// sound ui/launchSound.ts.
import type { BoysLine } from '../data/voice';
import { S } from '../core/state';
import { T as TU } from '../config/tuning';
import { toast } from '../core/fx';
import { launchSeenPref, setLaunchSeen } from '../ui/prefs';

// the realm's own welcome, in its own voice: the MMO knows nothing of her or of the room it runs in (#145)
export const WELCOME = 'Welcome to Age of Judgment. The sky has judged. Ravenhold endures.';

let T = 0, running = false, of: unknown = null, skipped = false, frozen = false, from = 0;
let stageReal = 0, stageAt = -1, jumps = 0, sinceJump = 1e9, steps = 0;
const dropped = new Set<number>();
const ST = () => TU.LAUNCH_STAGES;
const LOGIN = () => ST().findIndex(s => s[0] === 'login');
/** Which stage T is in (an index of LAUNCH_STAGES), or -1 once the town is in. */
export function launchStage(t = T): number { return ST().findIndex(([, a, b]) => t >= a && t < b); }
/** Where tonight's launch started: 0 (the whole launch, the first Monday) or the login's T (every night after). */
export const launchFrom = () => from;
/** The launch's seconds, or -1 when no launch is running tonight. */
export const launchT = () => (running ? T : -1);
/** True while the launch still holds the night (no Let's go yet; Esc, Enter, the home bar and the close box do
 *  nothing). At its end the gold Let's go comes up and the player starts the night (#142: not by itself, Paweł). */
export const launchHolds = () => running && T < TU.LAUNCH_SEC;
/** Whether the last jump of T was the whole skip (dev panel, tests: the sound stops and fires nothing it jumped over). */
export const launchSkipped = () => skipped;
/** How many times a click or Space has skipped a stage this launch, and the real seconds since the last (the sound
 *  restarts the music faded in, the monitor dissolves over it). */
export const launchJumps = () => jumps;
export const launchSinceJump = () => sinceJump;
/** How many times the clock has stepped by itself over what is no longer there (#618: the desktop to Procrastination Studios): the theme picks up at the new T, faded in. */
export const launchSteps = () => steps;

/** How fast the launch's clock runs at t (0.220.0): a rate per stage (LAUNCH_RATE), the load (the Log in press to the
 *  town) in LAUNCH_FAST_SEC on every night, 1 before and after. */
export function launchRate(t = T): number {
  const i = launchStage(t); if (i < 0) return 1;
  const [k, a, b] = ST()[i];
  return k === 'load' ? (b - a) / TU.LAUNCH_FAST_SEC : TU.LAUNCH_RATE[k] ?? 1;
}
/** T after `real` real seconds from t with no skip, stage by stage at each one's rate. */
export function launchAdvance(t: number, real: number): number {
  for (let guard = 0; guard < 20 && real > 0; guard++) {
    const i = launchStage(t); if (i < 0) return t + real;
    const r = launchRate(t), end = ST()[i][2], need = (end - t) / r;
    if (real <= need) return t + real * r;
    real -= need; t = ST()[i + 1]?.[1] ?? end;   // the next stage: it may start later than this one ends (#618)
  }
  return t;
}
/** Real seconds, every frame. The clock runs while the chat is up (it stops while paused) and keeps running past the
 *  end until the town has faded in and the music's last chord is out. */
export function updateLaunch(real: number) {
  const g = S.g, v = g.voice;
  if (v?.launch && v !== of) { of = v; from = v.launch === 'login' ? TU.LAUNCH_LOGIN_AT : 0; T = from; running = true; skipped = false; stageReal = 0; stageAt = launchStage(T); jumps = 0; steps = 0; sinceJump = 1e9; dropped.clear(); }   // a new night's launch: from the start, or from the login
  if (!running) return;
  if (!v && T < TU.LAUNCH_SEC) { running = false; return; }   // the chat closed before it loaded (the tests' and the dev panel's shortcuts): no launch tonight
  if (g.paused || g.screen !== 'night') return;
  if (v?.launch && !(g.howto)) return;   // up but not shown (debug)
  const was = T;
  if (!frozen) T = launchAdvance(T, real);
  sinceJump += real;
  const st = launchStage(T); if (st !== stageAt) { if (stageAt >= 0 && st > 0 && ST()[st][1] > ST()[stageAt][2] + 1e-9) steps++; stageAt = st; stageReal = 0; } else stageReal += real;
  if (was < TU.LAUNCH_LOGIN_AT + 1e-9 && T >= TU.LAUNCH_LOGIN_AT && !launchSeenPref()) setLaunchSeen();   // seen once the login is reached (kept in the settings)
  if (was < TU.LAUNCH_SEC && T >= TU.LAUNCH_SEC && !skipped) toast(WELCOME, '#f2e9d8', 'GAME');   // the town is in: its welcome
  if (T >= TU.LAUNCH_SOUND_END && !v?.launch) running = false;   // done: the town is in, the chord rang out
}
/** A click anywhere on the screen or Space during the launch (0.220.0). A new player skips the logo and the title to
 *  the next stage; a player who has seen the launch skips anything before the login to it. Nothing in a stage's first
 *  LAUNCH_SKIP_GUARD_SEC; the desktop, the login and the load never. True if it skipped. */
export function launchPress(): boolean {
  if (!running || frozen || T >= TU.LAUNCH_SEC || S.g.paused || S.g.screen !== 'night') return false;
  const i = launchStage(T); if (i < 0 || stageReal < TU.LAUNCH_SKIP_GUARD_SEC) return false;
  const li = LOGIN();
  const to = launchSeenPref() && i < li ? li : TU.LAUNCH_SKIPPABLE.includes(ST()[i][0]) ? i + 1 : -1;
  if (to < 0) return false;
  if (from === 0) TU.CHAT_LAUNCH_STAGE.forEach(([sk], k) => { const si = ST().findIndex(s => s[0] === sk); if (si < to && firstChatAt(k)[1] > T) dropped.add(k); });   // the stages it jumps over: their bubbles not in yet go, half-typed ones too
  T = ST()[to][1]; stageAt = to; stageReal = 0; jumps++; sinceJump = 0;
  if (T >= TU.LAUNCH_LOGIN_AT && !launchSeenPref()) setLaunchSeen();
  return true;
}
/** For the tests and the stills: put the clock at t (a jump: the sound fires nothing it passes). */
export function launchSeek(t: number, freeze = false) { if (running) { T = t; frozen = freeze; stageAt = launchStage(t); stageReal = 0; } }
/** For the tests: time spent in the stage so far (real s). */
export const launchStageReal = () => stageReal;
/** The dev panel's "Skip the launch" (and the tests): straight to the end; the sound stops and fires nothing it jumped over. */
export function skipLaunch() { if (!running) return; if (T < TU.LAUNCH_SEC) toast(WELCOME, '#f2e9d8', 'GAME'); T = Math.max(T, TU.LAUNCH_SEC); skipped = true; }
/** The first Monday's k-th bubble: [its dots start, it lands], in launch seconds (CHAT_LAUNCH_STAGE). One in the load lands with the town. */
export function firstChatAt(k: number): [number, number] {
  const rows = TU.CHAT_LAUNCH_STAGE, [sk, dots] = rows[Math.min(k, rows.length - 1)];
  const si = ST().findIndex(s => s[0] === sk), start = launchAdvance(ST()[si][1], dots);
  return [start, sk === 'load' ? TU.LAUNCH_SEC : launchAdvance(start, TU.CHAT_LAUNCH_TYPING)];
}
/** From the login (every night after the first Monday): the k-th bubble's dots start as the one before lands (the first
 *  as the login fades in) and it lands CHAT_LOGIN_LAND[k] real s in (more than three: CHAT_LOGIN_GAP apart). */
export function loginChatAt(k: number): [number, number] {
  const L = TU.CHAT_LOGIN_LAND, land = (j: number) => (j < L.length ? L[j] : L[L.length - 1] + (j - L.length + 1) * TU.CHAT_LOGIN_GAP);
  const a = TU.LAUNCH_LOGIN_AT;
  return [k === 0 ? a : launchAdvance(a, land(k - 1)), launchAdvance(a, land(k))];
}
/** The chat's bubbles paced to the launch: the ones in (a skipped stage's never come), and who is typing the next one. */
export function launchChatAt(chat: BoysLine[], t: number, start = from): { lines: BoysLine[]; typing: string | null } {
  const lines: BoysLine[] = [];
  for (let k = 0; k < chat.length; k++) {
    if (start === 0 && dropped.has(k)) continue;
    const [d, at] = start > 0 ? loginChatAt(k) : firstChatAt(k);
    if (t >= at) { lines.push(chat[k]); continue; }
    return { lines, typing: t >= d ? chat[k][0] : null };
  }
  return { lines, typing: null };
}
