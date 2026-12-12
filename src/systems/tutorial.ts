import { T } from '../config/tuning';
import { stillOn } from './stills';
import { proOn, proKind } from './prologue';
import { turnWindowUp } from './turn';
import { isAway } from './autopilot';
import { S, N } from '../core/state';
import { TUT, TUT_GROUPS, type TutDef, type TutGroup, type TutSlot } from '../data/tutorial';
import { tutBank, tutKeep } from '../ui/prefs';
import { clockRate } from './meters';
import { launchHolds } from './launch';
import { fmtClock } from '../core/fx';

// The tutorial system (#194; spec `claude/loot-night-tutorial-handoff.md`). It replaces the coach marks (#42) and the
// How-to cards (#124): every teaching moment is a callout from the registry (data/tutorial.ts), in one of three forms,
// shown by the rules below and banked in the player's settings (`lootnight.prefs`), so nothing repeats after a reload,
// a replay or a new game. The game calls tut(id) at a callout's trigger and tutDid(id) when the player does the thing
// (before its callout came, that banks it silently). Real time: the scheduler runs from the frame loop, not the step,
// so it is not slowed by its own crawl. **Bots and sims run with tutorials off** (they never set it live), so no rule
// here touches a seeded run.
//
// The rules (spec section 2):
//  1. One at a time; the rest queue by priority: urgent, then Lessons (and stopping thoughts), then Pointers (and passing thoughts).
//  0. One gate (A1, 0.247.0): nothing shows while a scene owns the screen (tutorialBlocked()); what comes due then waits in
//     the queue (never dropped, its clocks stopped), and once the scene is gone the screen must be clear for
//     TUT_AFTER_SCENE_SEC before anything shows. TUT_GAP_SEC (2 s) from one callout closing, a Lesson done or a hint done
//     to the next opening, every form and the chains too. An urgent one (danger now) skips both, never the scene itself. A queued callout whose target is not on screen when
//     its turn comes is skipped, not banked: it comes back at its next trigger.
//  2. TUT_SPACING_SEC between two that aren't urgent; Pointers at most one a TUT_POINTER_GAP_SEC while the night's clock
//     runs. Callouts in town don't count (the clock is stopped there, nothing presses).
//  3. A Pointer that can't show within TUT_POINTER_WAIT_SEC of its trigger is dropped and waits for the next trigger.
//  4. Never over a visit (except that visit's own Lesson), a minigame, the launch, the morning, Excel in front (unless
//     it's about Excel); nor over pause, a caught scare, the cards before the night.
//  5. Done before its trigger: banked silently (tutDid).
//  6. The first chance is safe while its Lesson isn't banked (the systems ask tutPending()).
//  7. Stopping thoughts (T7, were the Heads-ups): at most one at 20:00 and one more during a night.
//  8. Triggered by first use: the systems call tut(id) when it happens to this player.

let live = false;
/** main.ts turns it on in the browser game (not under automation: the bots in the Playwright tests play without). */
export const setTutLive = (on: boolean) => { live = on; };
/** The tutorials (and the opener, #271) are live: the browser game, not the bots in the Playwright tests. */
export const tutLive = () => live;
const bank = () => tutBank(S.g?.tipsSeen ?? []);
/** Tutorials are on: live and not switched off in the pause record. */
export const tutOn = () => live && !bank().off;
export const banked = (id: string) => (bank().seen[id] ?? 0) >= (TUT[id]?.rev ?? 1);
/** Not banked yet and tutorials on: the systems keep its first chance safe (rule 6). */
export const tutPending = (id: string) => tutOn() && !banked(id);
/** How long a Pointer stays up (#197): long enough to read its words, a base plus a little per character. */
/** T7: a stopping thought holds the night (the old Heads-up's rules); a passing thought takes every Pointer path (it goes by). */
export const isStop = (d: TutDef) => d.form === 'thought' && d.weight === 'stop';
export const isPass = (d: TutDef) => d.form === 'thought' && d.weight === 'pass';
const ptrLike = (d: TutDef) => d.form === 'pointer' || isPass(d);
export const ptrSec = (id: string) => { const d = TUT[id]; return T.TUT_POINTER_BASE_SEC + T.TUT_POINTER_PER_CHAR * (d.title.length + d.body.replace(/\{\w+\}/g, 'x'.repeat(T.TUT_POINTER_FILL_CHARS)).length); };

interface Cur { page?: number; pt?: number; id: string; t: number; arg: string; mark: number; town: boolean; clock: number; first: boolean; t0?: number; title?: string; body?: string; variant?: number; slots?: Record<string, string>; seen?: boolean; drawn?: boolean }

// ---- the moment's words (T5, #270; `claude/loot-night-tutorial-moment.md` section 2): picked when it shows
type Resolve = { when: (name: string, id: string, arg: string) => boolean; slot: (slot: TutSlot, id: string, arg: string) => string };
let resolve: Resolve = { when: () => false, slot: () => '' };
/** systems/tutwatch.ts: the variants' tests and the slots' values, from the live state. */
export const setTutResolve = (r: Resolve) => { resolve = r; };
const SLOT_RE = /\{(hero|room|condition|item|cause|zone)\}/g;
/** A callout's words now: the first variant whose test holds and whose slots all have values, else its plain body. */
export function tutWords(id: string, arg = ''): { title: string; body: string; variant: number; slots: Record<string, string> } {
  const d = TUT[id], vs = d.variants ?? [];
  for (let i = 0; i < vs.length; i++) {
    const v = vs[i];
    if (v.when && !resolve.when(v.when, id, arg)) continue;
    const slots: Record<string, string> = {};
    let ok = true;
    for (const m of ((v.title ?? '') + ' ' + v.body).matchAll(SLOT_RE)) { const val = resolve.slot(m[1] as TutSlot, id, arg); if (!val) { ok = false; break; } slots[m[1]] = val; }
    if (!ok) continue;
    const fill = (x: string) => x.replace(SLOT_RE, (_, k: string) => slots[k]);
    return { title: fill(v.title ?? d.title), body: fill(v.body), variant: i, slots };
  }
  return { title: d.title, body: d.body, variant: -1, slots: {} };
}
let cur: Cur | null = null;
export const queue: { id: string; at: number; arg: string; hinted?: boolean; noTarget?: number }[] = [];   // hinted: its hint has run (#302), the text comes now
let rt = 0, ct = 0, lastEnd = -1e9, lastPtr = -1e9, lastClose = -1e9, clearT = 0, sceneNow: string | null = null;
const GUIDED = ['steps', 'clear'];   // the first visit, back to back (no spacing inside)
let guided = false;
/** A chain: the next one comes right after the one before it (the first visit; lean in's three), no spacing inside. */
const PREV: Record<string, string> = { cover: 'lie', back: 'cover', clear: 'steps', lean2: 'lean1', lean3: 'lean2', loot: 'skills' };   // loot: the first drop comes right after the first fight's skills
const CHAIN_SEC: Record<string, number> = { loot: 90 };
const endedAt: Record<string, number> = {};
const skipLogAt: Record<string, number> = {};
let block: (id: string, d: TutDef) => boolean = () => false;
let pageScene: () => string | null = () => null;
/** main.ts: what only the page knows owns the screen (her caught picture, the cuddle's outro). */
export const setTutScene = (f: () => string | null) => { pageScene = f; };
let targetOn: (id: string, arg: string) => boolean = () => true;
/** main.ts: is this callout's target on screen right now (the arrow would find it)? */
export const setTutTargetOn = (f: (id: string, arg: string) => boolean) => { targetOn = f; };

/** One gate for every callout (A1, 0.247.0; `claude/loot-night-ui-fixes-1210.md`): what owns the screen right now, or null.
 *  A scene is never interrupted: no callout, Pointer, thought or hint shows while this is set. Fades count as the scene. */
export function tutorialBlocked(): string | null {
  const g = S.g, n = g.night;
  if (proOn()) return proKind() === 'evening' ? 'her evening' : 'the opener';   // her scene frame
  if (g.screen !== 'night') return g.screen;   // the title, the morning, the results, the cliffhanger
  if (!n) return 'loading';
  if (g.paused) return 'pause';
  if (g.howto || g.voice) return 'the cards before the night';
  if (launchHolds()) return 'the launch';
  if (n.scare > 0) return 'caught';
  if (stillOn()) return 'a still';   // the Gaoler's, the Judgment, the bosses': a read panel (its card waits for a click)
  if (n.fallen) return n.fallen.kind === 'thrown' ? 'thrown out' : 'the respawn';   // thrown out's card is a read panel too
  if (n.phase === 'fallen') return 'the wipe';
  if (n.tp) return 'the town portal';
  if (n.gate != null) return "the cathedral's doors";
  if (n.location === 'dungeon' && n.phase === 'exit') return 'the route map opening';   // the floor's door: the party marches out, then the map
  if (n.location === 'dungeon' && n.phase === 'descend') return 'down the stair';
  if ((n.fadeIn ?? 0) > 0) return 'the floor fading in';
  if (n.bossWait && isAway()) return "a boss door's wait";
  if (n.blink && n.blink.state !== 'open') return 'a microsleep';
  if (turnWindowUp()) return 'her question';
  if (n.note?.state === 'open') return 'her note';
  return pageScene();
}
/** The scene that last held the callouts, and how long the screen has been clear since (the dev panel, the tests). */
export const tutClear = () => ({ scene: sceneNow, clear: clearT });
/** main.ts: what only the page knows blocks a callout (the inspect window, the plan on the wall, the phone in hand). */
export const setTutBlock = (f: (id: string, d: TutDef) => boolean) => { block = f; };

/** Where the arrow went for the callout up now (T4, #268), for the dev panel: its side, and whether it flipped off the one asked for. */
let arrowNow = '';
/** main.ts, each time it draws the callout up: whether its target was found on screen (T5's check: what it names is there). */
export const tutTargetSeen = (on: boolean) => { if (cur) { cur.drawn = true; cur.seen = !!cur.seen || on; } };
export const setTutArrow = (s: string) => { arrowNow = s; };
export const tutArrow = () => arrowNow;
/** The overlay's log (dev panel): each callout, its form, the clock when it showed, seconds on screen, how it ended. */
export const tutLog: { id: string; form: string; clock: string; secs: number; how: string; at?: number; end?: number; town?: boolean; ptrClock?: boolean; arrow?: string; variant?: number; slots?: Record<string, string>; body?: string; seen?: boolean | null; dead?: string[] }[] = [];

// ---- T5 (#284, `claude/loot-night-tutorial-dead-buttons.md`): the X closes for good, wrong inputs get an answer
/** Closed with the X: not shown again until its trigger has not been asserted for a whole frame (a Lesson whose trigger
 *  is a state, like `back` in Excel, called tut() every frame, and the instant re-show made the X look dead). */
const suppressed = new Set<string>();
const calls = new Set<string>();
/** Wrong inputs (a click on the body, a key it doesn't want): the nudge, and the swap of line two after three in 10 s. */
let wrongAt: number[] = [], nudgeT = -1, helpOn = false;
/** The keycap's action, and what it must have done: logged as dead if the callout is still up after this long. */
let kcCheck: { id: string; at: number } | null = null;
// ---- Hint first, text second (#302, `claude/loot-night-hint-first.md` §1). Before these four first-run Lessons show
// their text, the thing itself blinks gold (main.ts draws it on the target the Lesson's arrow would find). Done during the
// blink, the Lesson is banked silently (rule 5) and its text never shows; else, after HINT_SEC, the Lesson comes in as
// built (arrow, words, crawl). No crawl, chime, mark or arrow during a hint. One at a time, in the queue's place: while a
// hint runs nothing but an urgent callout shows, and an urgent one pauses it. Its clock stops while it is blocked (rule 4,
// a still), and for skills outside a fight or off screen: skills' hint carries into the next fight. A hint starts, and its
// text then comes, without the spacing (it is silent: it never counts toward it). The overlay logs how each ended: at hint,
// at ghost (gear's demonstration had played) or at text: the playtest's number, how many found it alone.
const HINTED = new Set(['skills', 'loot', 'gear', 'path', 'picks']);   // picks: run picks' first PICK plate (Tuesday)
type Hint = { id: string; arg: string; t: number; at: number; mark: number; shown: boolean; ghostAt: number | null; ghostStop: boolean; clock: number };
let hint: Hint | null = null;
/** A hint set aside with its time kept (#302): skills' hint when its fight ends before its time and another hint waits (the
 *  first drop holds the party for `loot`, so the next fight only comes once that is done); it picks up at the next fight. */
const parked: Record<string, number> = {};
const hintCur = (h: Hint): Cur => ({ id: h.id, t: h.t, arg: h.arg, mark: h.mark, town: false, clock: 0, first: false });
function hintCounts(h: Hint): boolean {
  if (blocked(h.id, TUT[h.id])) return false;
  const n = N();
  if (h.id === 'skills') return n.phase === 'battle' && n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0;   // battle time only, on screen
  return true;
}
function endHint(how: 'at hint' | 'at ghost' | 'at text' | 'passed by') {
  if (!hint) return;
  const h = hint; hint = null;
  if (how === 'at hint' || how === 'at ghost') lastClose = rt;   // done during its hint: the player's action (A1's gap)
  tutLog.push({ id: h.id, form: 'hint', clock: fmtClock(h.clock), secs: Math.round(h.t * 10) / 10, how, at: Math.round(h.at * 10) / 10, end: Math.round(rt * 10) / 10 });
  if (tutLog.length > 60) tutLog.shift();
  if (how === 'at text') queue.unshift({ id: h.id, at: rt, arg: h.arg, hinted: true });
}
/** The hint up now (#302), for main.ts to draw: its id, what it rings, the blink (on), how far, and gear's ghost hand (#304:
 *  k from 0, its start, through the drag, the hold and the fade; null when it isn't playing). shown: not blocked right now. */
export function tutHint(): { id: string; arg: string; t: number; on: boolean; shown: boolean; ghost: number | null } | null {
  if (!hint) return null;
  const h = hint, g = h.ghostAt != null && !h.ghostStop ? rt - h.ghostAt : null, gl = T.GHOST_DRAG_SEC + T.GHOST_HOLD_SEC + T.GHOST_FADE_SEC;
  return { id: h.id, arg: h.arg, t: h.t, on: Math.floor((rt - h.at) / T.HINT_BLINK_SEC) % 2 === 0, shown: h.shown, ghost: g != null && g < gl ? g : null };
}
/** The hint running now, by id (the map waits under `path`'s, #302). */
export const tutHintId = () => (live ? hint?.id ?? null : null);
/** The save's first drop waits (#302, §1): while `loot` isn't banked and its Lesson hasn't been closed or timed out, an item
 *  on the floor keeps the party standing after a fight (the first chance is safe, rule 6). Tutorials only. */
export function tutFirstDropWaits(): boolean {
  if (!tutPending('loot') || (bank().shows.loot ?? 0) > 0) return false;
  return N().floorLoot.some(l => l.entry.kind === 'item');
}
/** The player touched the panel while the ghost hand plays (#304): it stops (the pointer is his). */
export function tutGhostStop() { if (hint?.ghostAt != null) hint.ghostStop = true; }
/** The keycap flash (0.15 s) between the action landing and the callout going: it is drawn from here, nothing new shows. */
let ghost: { c: Cur; t: number } | null = null;
/** Dead inputs of the callout up now (T5 4.4), copied to its log line when it ends. */
let dead: string[] = [];
export const tutDeadLog = () => dead;
/** A click or key on a callout that did nothing: noted for the overlay. */
export function tutDead(what: string) { if (cur) { dead.push(what); if (dead.length > 12) dead.shift(); } }
/** A wrong input (T5 section 2): the keycap moves 2 px down and back over TUT_NUDGE_SEC, at most once a second; three in
 *  TUT_NUDGE_HELP_SEC swap line two to "Or click the key above." until this Lesson ends. */
export function tutWrong(what: string) {
  if (!cur) return;
  tutDead(what);
  const now = rt;
  if (nudgeT < 0 || now - nudgeT >= T.TUT_NUDGE_MIN_GAP_SEC) { nudgeT = now; tutNudged?.(); }
  wrongAt = [...wrongAt.filter(t => now - t <= T.TUT_NUDGE_HELP_SEC), now];
  if (wrongAt.length >= T.TUT_NUDGE_HELP_N && TUT[cur.id].key) helpOn = true;
}
let tutNudged: (() => void) | null = null;
/** main.ts: the soft tick for a nudge. */
export const setTutNudgeSound = (f: () => void) => { tutNudged = f; };
/** How far the keycap sits down now: 0, 1 or 2 px (down and back over TUT_NUDGE_SEC). */
export function tutNudgeY(): number {
  if (nudgeT < 0) return 0;
  const k = (rt - nudgeT) / T.TUT_NUDGE_SEC;
  return k < 0 || k >= 1 ? 0 : k < 0.5 ? 2 : 1;
}
/** Line two reads "Or click the key above." (three wrong inputs inside TUT_NUDGE_HELP_SEC). */
export const tutHelp = () => helpOn;
/** The keycap was clicked: the callout up must end on its own (the action did it); else the click was dead. */
export function tutKeycapPressed() { if (cur) kcCheck = { id: cur.id, at: rt }; }

/** A callout's trigger came (rule 8). arg: what it rings when that's a thing (a drop's id, a hero's index). */
export function tut(id: string, arg: string | number = '') {
  const d = TUT[id];
  if (!d) return;
  calls.add(id);   // T5 (#284): the trigger is asserted this frame (a per-frame trigger like `back` calls every frame)
  if (!tutOn() || banked(id) || !S.g.night) return;
  if (cur?.id === id || hint?.id === id || suppressed.has(id)) return;   // its hint is running (#302); closed with the X: it stays closed until its trigger lets go (else `back` came straight back and the X looked dead)
  const q = queue.find(x => x.id === id);
  if (q) { if (ptrLike(d)) q.at = rt; q.arg = String(arg); return; }   // a Pointer's new trigger: its 10 s start again
  queue.push({ id, at: rt, arg: String(arg) });
}
/** The player did the thing: its Lesson is done; one not shown yet is banked silently (rule 5). */
export function tutDid(id: string) {
  if (!live || !TUT[id] || banked(id)) return;
  if (cur?.id === id) { end('done'); return; }
  if (hint?.id === id) endHint(hint.ghostAt != null ? 'at ghost' : 'at hint');   // done during its hint (#302): its text never shows
  const i = queue.findIndex(x => x.id === id); if (i >= 0) queue.splice(i, 1);
  endedAt[id] = rt; lastClose = rt; put(id);   // a Lesson done: the next callout waits TUT_GAP_SEC (A1)
}
function put(id: string) {
  const b = bank(), d = TUT[id];
  if (d.noBank) return;
  b.seen[id] = d.rev; delete b.shows[id];
  (b as { order?: string[] }).order = [...((b as { order?: string[] }).order ?? []).filter(x => x !== id), id];
  tutKeep();
}

/** A flag kept with the bank (not a callout): 'night1', the first night played to its end (#195). */
export function tutFlag(key: string) { if (!live) return; const b = bank(); if (b.seen[key]) return; b.seen[key] = 1; tutKeep(); }
export const tutFlagged = (key: string) => !!bank().seen[key];
/** The callout up now, for main.ts to draw: its id, form, arg, seconds up, and whether to write out the crawl line. */
/** No callout is up and none ended within `sec` (the turn's question waits for a quiet moment, #272). Tutorials off: always. */
export const tutQuiet = (sec: number) => !cur && rt - lastEnd >= sec;
export function tutCur() { return cur ? { id: cur.id, def: TUT[cur.id], arg: cur.arg, t: cur.t, first: cur.first, title: cur.title ?? TUT[cur.id].title, body: cur.body ?? TUT[cur.id].body, variant: cur.variant ?? -1, slots: cur.slots ?? {} } : null; }
/** The callout that has just done its job, for the 0.15 s keycap flash (T5 5.3): what tutCur() would have given. */
export function tutGhost() { return ghost ? { id: ghost.c.id, def: TUT[ghost.c.id], arg: ghost.c.arg, t: ghost.c.t, first: false, title: ghost.c.title ?? TUT[ghost.c.id].title, body: ghost.c.body ?? TUT[ghost.c.id].body } : null; }
/** The game crawls under a Lesson. */
export const tutScale = () => (cur && TUT[cur.id].form === 'lesson' ? T.COACH_SLOW : 1);
/** A stopping thought holds the night (the game waits, page by page). */
export const tutHolds = () => !!cur && isStop(TUT[cur.id]);
/** The close box (a Lesson closed without doing it: counted; a Pointer: shown). */
export const tutClose = () => { if (cur) end(ptrLike(TUT[cur.id]) ? 'shown' : 'closed'); };
/** A click on a callout's body (#387): what its X does, shown for a Lesson (counted) or a Pointer or a passing thought (shown); a click
 *  within TUT_CLICK_GUARD_SEC of it opening does nothing (and says so to the dead-input log). True when it closed. */
export function tutBody(): boolean {
  if (!cur) return false;
  if (cur.t < T.TUT_CLICK_GUARD_SEC) { tutDead('body: too soon'); return false; }
  tutClose(); return true;
}
/** A stopping thought's pages (T7): a click, Enter or Space types the page out if it is still typing, else the next page, else
 *  closes it. Nothing within the input guard of it opening counts (every window's 0.35 s). Esc (`all`) closes it at once. */
export const tutGot = (all = false) => {
  if (!cur || !isStop(TUT[cur.id])) return;
  if (cur.t < T.THOUGHT_GUARD_SEC) return;
  if (all) { end('got'); return; }
  const pages = thoughtPages(cur), p = cur.page ?? 0, typed = Math.floor((cur.pt ?? 0) * T.THOUGHT_CPS);
  if (typed < pages[p].length) { cur.pt = pages[p].length / T.THOUGHT_CPS; return; }   // types it out
  if (p + 1 < pages.length) { cur.page = p + 1; cur.pt = 0; return; }
  end('got');
};
/** A thought's pages: its words split at ' / ' (the slots are filled by the page: main.ts tutLines). */
const thoughtPages = (c: Cur) => (c.body ?? TUT[c.id].body).split(' / ');
/** The page up now and how much of it has typed (main.ts draws it, and plays his blip as it types). */
export function tutPage(): { page: number; pages: number; typed: number } | null {
  if (!cur || TUT[cur.id].form !== 'thought') return null;
  const pages = thoughtPages(cur), p = isStop(TUT[cur.id]) ? (cur.page ?? 0) : 0;
  return { page: p, pages: pages.length, typed: Math.floor((cur.pt ?? 0) * T.THOUGHT_CPS) };
}
/** The pointer is on a Pointer's target: it has done its job. */
export const tutTargetHovered = () => { if (cur && TUT[cur.id].form === 'pointer' && cur.t > 0.5) end('shown'); };   // a passing thought has no target

// ---- each callout's tests: done (the player did it), valid (its moment is still on), mark (taken when it shows)
type Test = { done?: (c: Cur) => boolean; valid?: (c: Cur) => boolean; mark?: () => number };
const gearCount = () => S.g.heroes.reduce((a, h) => a + Object.keys(h.gear).length, 0);
const TESTS: Record<string, Test> = {
  steps: { done: () => { const n = N(); return n.monitor === 'excel' || n.switching?.to === 'excel'; }, valid: () => ['far', 'hall', 'handle'].includes(N().visit.stage) },
  ring: { done: () => N().game?.kind === 'phone', valid: () => N().interrupts.length > 0 },
  gear: { mark: gearCount, done: c => gearCount() > c.mark, valid: c => S.g.bag.some(e => e.id === c.arg) },
  windup: { done: () => S.g.heroes.some(h => h.queued !== null), valid: () => N().enemies.some(e => (e.wind ?? 0) > 0) },
  headset: { done: () => N().headset, valid: () => N().visit.stage === 'idle' },
  lean1: { done: () => !!N().lean || N().peeking, valid: () => N().apt.activity === 'yoga' && N().visit.stage === 'idle' },
  lean2: { done: () => { const l = N().lean; return !l || l.moved > 0.2; } },   // the player's own moves (#381), never the drift
  lean3: { done: () => !N().lean },
};
/** More tests from the Issues that wire their callouts (T2, T3). */
export function tutTests(more: Record<string, Test>) { Object.assign(TESTS, more); }

/** Rule 4: what it may not show over right now. */
function blocked(id: string, d: TutDef): boolean {
  if (sceneNow) return true;   // A1: a scene owns the screen (the clear window after it holds only what opens: updateTutorial)
  const g = S.g, n = g.night;
  if (!n || g.screen !== 'night' || g.paused || g.howto || g.voice || launchHolds() || n.scare > 0) return true;
  const visit = !['idle', 'passing'].includes(n.visit.stage) || !!n.lap;
  if (visit && !d.visit && !d.urgent) return true;
  if (n.game && !d.game) return true;
  if ((n.monitor === 'excel' || n.switching) && !d.excel) return true;
  if (isStop(d) && n.switching) return true;   // P4 (#283): a stopping thought holds the night, so a switch under it never ends (and the blackout takes the click)
  if (n.lean && id !== 'lean2' && id !== 'lean3') return true;
  return block(id, d);
}
const inTown = () => N().location === 'town';
const clockRuns = () => clockRate() > 0;
/** Stopping thoughts (rule 7): the night's at 20:00, and one more during it. */
const HU_AT20 = new Set(['tonight', 'new_tue', 'new_wed', 'new_thu', 'new_fri', 'new_sat', 'target_sun']);
/** T7: Tuesday's goal is the rest of its 20:00 thought, told after it (four pages would be too many): it doesn't count again. */
const HU_FREE = new Set(['target_tue', 'target_thu']);
function spacingOk(id: string, d: TutDef): boolean {
  if (isStop(d)) { if (HU_FREE.has(id)) return true; const h = (N().tutHu ??= { at20: 0, during: 0 }); return HU_AT20.has(id) ? h.at20 < 1 : h.during < 1; }
  if (d.urgent || d.now || inTown() || (guided && GUIDED.includes(id)) || (PREV[id] && rt - (endedAt[PREV[id]] ?? -1e9) < (CHAIN_SEC[id] ?? 30))) return true;
  if (rt - lastEnd < T.TUT_SPACING_SEC) return false;
  if (ptrLike(d) && clockRuns() && ct - lastPtr < T.TUT_POINTER_GAP_SEC) return false;   // a passing thought counts as a Pointer (T7)
  return true;
}
const rank = (d: TutDef) => (d.urgent ? 0 : d.now ? 0.5 : ptrLike(d) ? 2 : 1);

function show(q: { id: string; arg: string }) {
  const d = TUT[q.id], b = bank() as { crawlSaid?: boolean }, n = N();
  const first = d.form === 'lesson' && !b.crawlSaid;
  if (first) { b.crawlSaid = true; tutKeep(); }
  const w = tutWords(q.id, q.arg);
  cur = { id: q.id, t: 0, arg: q.arg, mark: TESTS[q.id]?.mark?.() ?? 0, town: inTown(), clock: n.clock, first, t0: rt, ...w };
  for (const id of (w.variant >= 0 ? d.variants![w.variant].banks : undefined) ?? []) if (!banked(id)) { const i = queue.findIndex(x => x.id === id); if (i >= 0) queue.splice(i, 1); put(id); }
  if (ptrLike(d) && clockRuns()) lastPtr = ct;
  if (isStop(d) && !HU_FREE.has(q.id)) { const h = (n.tutHu ??= { at20: 0, during: 0 }); if (HU_AT20.has(q.id)) h.at20++; else h.during++; }
  if (GUIDED.includes(q.id)) guided = true;
  ran.add(q.id);
  chime?.();
}
let chime: (() => void) | null = null;
const ran = new Set<string>();
/** It has shown at least once since the page opened (the guided visit's clear follows a cover that showed). */
export const tutRan = (id: string) => ran.has(id);
let watch: ((dt: number) => void) | null = null;
/** The triggers (systems/tutwatch.ts) register here: they run each frame before the next callout is picked. */
export const setTutWatch = (f: (dt: number) => void) => { watch = f; };
/** The one chime (ui/tutsound.ts), set by main.ts so the systems stay free of audio. */
export const setTutChime = (f: () => void) => { chime = f; };

function end(how: string) {
  if (!cur) return;
  const c = cur, d = TUT[c.id], b = bank();
  cur = null; endedAt[c.id] = rt; kcCheck = null; lastClose = rt;   // A1: TUT_GAP_SEC from here to the next one, whatever it is
  if (how === 'closed') suppressed.add(c.id);
  if (how === 'done' && d.form === 'lesson' && d.key && !pinned) ghost = { c, t: T.TUT_FLASH_SEC };   // the keycap flashes once before the callout goes
  const deadNow = dead; dead = []; wrongAt = []; nudgeT = -1; helpOn = false;
  if (how === 'done' || how === 'shown' || how === 'got') put(c.id);
  else if (how === 'closed' || how === 'passed') { b.shows[c.id] = (b.shows[c.id] ?? 0) + 1; if (b.shows[c.id] >= T.TUT_SHOWS_MAX) put(c.id); else tutKeep(); }
  if (!c.town && !d.urgent) lastEnd = rt;   // the chains skip the spacing in spacingOk; the last of one starts it again
  if (c.id === 'clear' || !GUIDED.includes(c.id)) guided = false;
  tutLog.push({ id: c.id, form: d.form, clock: fmtClock(c.clock), secs: Math.round(c.t * 10) / 10, how, at: Math.round((c.t0 ?? rt) * 10) / 10, end: Math.round(rt * 10) / 10, town: c.town, arrow: arrowNow || undefined, variant: c.variant, slots: c.slots, body: c.body, seen: d.target && c.drawn ? !!c.seen : null, dead: deadNow.length ? deadNow : undefined });
  arrowNow = '';
  if (tutLog.length > 60) tutLog.shift();
}

/** Tests and the stills (T4, #268): put a callout up now and keep it up, past every rule, until unpinned. */
let pinned = false;
export function tutPin(id: string | null, arg = '') {
  if (!id) { pinned = false; cur = null; return; }
  pinned = true; cur = { id, t: 0, arg, mark: 0, town: false, clock: N().clock, first: false, t0: rt, ...tutWords(id, arg) };
}
/** The frame loop (real seconds): runs the one up, or picks the next. */
export function updateTutorial(dt: number) {
  const g = S.g;
  if (!live || !g.night || g.screen !== 'night') { if (cur) end('passed'); queue.length = 0; suppressed.clear(); calls.clear(); ghost = null; hint = null; return; }
  sceneNow = tutorialBlocked();   // A1: the gate, every frame (a pause counts: the screen isn't the player's)
  if (sceneNow) clearT = 0;
  if (g.paused) return;
  if (pinned) { if (cur) cur.t += dt; return; }
  rt += dt; if (!g.howto && !g.voice && clockRuns()) ct += dt;
  if (!sceneNow) clearT += dt;
  if (bank().off) { if (cur) end('passed'); queue.length = 0; hint = null; return; }
  calls.clear();
  watch?.(dt);
  for (const id of suppressed) if (!calls.has(id)) suppressed.delete(id);   // its trigger let go: it may come again at the next one
  if (ghost) { ghost.t -= dt; if (ghost.t <= 0) ghost = null; return; }   // the keycap's flash: nothing else shows over it
  if (hint) {   // the hint (#302): done, gone, or on its clock; at its end the text comes
    const h = hint, te = TESTS[h.id], c = hintCur(h);
    if (banked(h.id)) endHint(h.ghostAt != null ? 'at ghost' : 'at hint');
    else if (te?.done?.(c)) { endHint(h.ghostAt != null ? 'at ghost' : 'at hint'); endedAt[h.id] = rt; put(h.id); }
    else if (h.id !== 'skills' && te?.valid && !te.valid(c)) endHint('passed by');   // its moment passed (skills' carries into the next fight)
    else if (h.id === 'skills' && N().phase !== 'battle' && queue.some(q => HINTED.has(q.id) && !q.hinted && q.id !== 'skills')) { parked.skills = h.t; hint = null; }   // out of the fight with `loot` waiting: aside, its time kept
    else {
      h.shown = !sceneNow && clearT >= T.TUT_AFTER_SCENE_SEC && !cur && hintCounts(h);
      if (h.shown) {
        h.t += dt;
        if (h.id === 'gear' && h.ghostAt == null && h.t >= T.GHOST_AT_SEC) h.ghostAt = rt;   // the ghost hand (#304), once per showing
        if (h.t >= (T.HINT_SEC[h.id] ?? 0)) endHint('at text');
      }
    }
  }
  const settling = !cur && clearT < T.TUT_AFTER_SCENE_SEC;   // A1: the screen has only just come back: only an urgent callout (danger now) may open
  if (sceneNow || (settling && !queue.some(q => TUT[q.id].urgent))) {   // A1: a scene owns the screen (a still, thrown out, her scene frame...), or it has only just gone: nothing overlaps it; what was up waits
    for (const q of queue) q.at += dt;   // queued, never dropped: a Pointer's wait (rule 3) doesn't run under a scene or in the clear window after
    if (cur && sceneNow) {
      const c = cur, d = TUT[c.id];
      if (ptrLike(d) && c.t >= ptrSec(c.id) / 2) end('shown');   // read enough: banked
      else { cur = null; queue.unshift({ id: c.id, at: rt, arg: c.arg }); tutLog.push({ id: c.id, form: d.form, clock: fmtClock(c.clock), secs: Math.round(c.t * 10) / 10, how: 'waits' }); }
    }
    return;
  }
  if (cur) {
    const d = TUT[cur.id], te = TESTS[cur.id];
    cur.t += dt; cur.pt = (cur.pt ?? 0) + dt;   // a thought's page types on real time
    if (isStop(d)) return;   // only its last page's click ends it
    if (kcCheck && kcCheck.id === cur.id && rt - kcCheck.at > 0.6) { tutDead('keycap: nothing happened'); kcCheck = null; }
    if (te?.done?.(cur)) { end('done'); return; }
    if (te?.valid && !te.valid(cur)) { end(ptrLike(d) ? 'shown' : 'passed'); return; }
    if (ptrLike(d) && cur.t >= ptrSec(cur.id)) { end('shown'); return; }
    const cap = cur.id === 'steps' ? Math.min(T.COACH_MAX_SEC, T.TUT_STEPS_WAIT_SEC) : T.COACH_MAX_SEC;   // T5 5.1: the guided visit never waits forever: she arrives after 12 s whether or not he pressed Tab
    if (d.form === 'lesson' && cur.t >= cap && !d.urgent && cur.id !== 'cover') { end('passed'); return; }
    if (d.form === 'lesson' && d.urgent && cur.t >= cap) { end('passed'); return; }
    if (blocked(cur.id, d) && !(d.form === 'lesson' && (d.visit || d.urgent))) {   // something it may not show over came up
      if (ptrLike(d)) end(cur.t >= ptrSec(cur.id) / 2 ? 'shown' : 'dropped');
      else { const c = cur; cur = null; queue.unshift({ id: c.id, at: rt, arg: c.arg }); tutLog.push({ id: c.id, form: d.form, clock: fmtClock(c.clock), secs: Math.round(c.t * 10) / 10, how: 'waits' }); }
    }
    return;
  }
  // drop what can no longer show: a Pointer too long after its trigger (rule 3), a Lesson whose moment passed
  for (let i = queue.length - 1; i >= 0; i--) {
    const q = queue[i], d = TUT[q.id], te = TESTS[q.id];
    const stale = ptrLike(d) && rt - q.at > T.TUT_POINTER_WAIT_SEC;
    const gone = !isStop(d) && te?.valid && !te.valid({ id: q.id, t: 0, arg: q.arg, mark: 0, town: false, clock: 0, first: false });
    if (stale || gone || banked(q.id)) { queue.splice(i, 1); if (stale || gone) tutLog.push({ id: q.id, form: d.form, clock: fmtClock(N().clock), secs: 0, how: stale ? 'dropped' : 'passed by' }); }
  }
  const order = [...queue].sort((a, b) => rank(TUT[a.id]) - rank(TUT[b.id]) || a.at - b.at);
  for (const q of order) {
    const d = TUT[q.id];
    if (hint && !d.urgent) continue;   // a hint holds the queue's place: only an urgent callout comes over it (#302)
    if (settling && !d.urgent) continue;   // A1: the clear window after a scene holds all but an urgent one
    if (!q.hinted && !d.urgent && rt - lastClose < T.TUT_GAP_SEC) continue;   // A1: TUT_GAP_SEC after the last one closed (a hint's text follows its hint at once); an urgent one (footsteps, her at the door, a wind-up, a hold, the phone) is about danger now: it would miss its moment
    if (HINTED.has(q.id) && !q.hinted) {   // its hint first: silent, so no spacing; one at a time
      if (blocked(q.id, d)) continue;
      queue.splice(queue.indexOf(q), 1);
      hint = { id: q.id, arg: q.arg, t: parked[q.id] ?? 0, at: rt, mark: TESTS[q.id]?.mark?.() ?? 0, shown: false, ghostAt: null, ghostStop: false, clock: N().clock };
      delete parked[q.id];
      return;
    }
    if (blocked(q.id, d) || (!q.hinted && !spacingOk(q.id, d))) continue;
    if (d.target && !targetOn(q.id, q.arg)) {   // A1: its turn came and what it names isn't on screen: skipped, not banked; its next trigger brings it back
      q.noTarget ??= rt;
      if (rt - q.noTarget < T.TUT_TARGET_GRACE_SEC) continue;   // a target missing for a frame or two (the phone going down after a call) isn't gone
      queue.splice(queue.indexOf(q), 1);
      if (rt - (skipLogAt[q.id] ?? -1e9) > 5) { skipLogAt[q.id] = rt; tutLog.push({ id: q.id, form: d.form, clock: fmtClock(N().clock), secs: 0, how: 'skipped: no target', at: Math.round(rt * 10) / 10, end: Math.round(rt * 10) / 10 }); if (tutLog.length > 60) tutLog.shift(); }
      continue;
    }
    delete q.noTarget;
    queue.splice(queue.indexOf(q), 1);
    if (isStop(d) && !spacingOk(q.id, d)) continue;
    show(q);
    return;
  }
}

/** The pause record (How to play): every callout banked so far, by group, newest first inside a group. */
export function tutRecord(): { group: TutGroup; name: string; items: { id: string; title: string; line: string }[] }[] {
  const b = bank() as { order?: string[] }, order = b.order ?? Object.keys(bank().seen);
  return TUT_GROUPS.map(([group, name]) => ({
    group, name,
    items: order.filter(id => banked(id) && TUT[id]?.group === group).reverse().map(id => {
      const d = TUT[id];
      return { id, title: d.title, line: d.record ?? d.body.replace(/\{[a-z]+\}/g, '').split(' / ').join(' ') };
    }),
  }));
}
/** Show tutorials again: the bank cleared (they come back at their next triggers); on / off kept. */
export function tutReset() { const b = bank(); b.seen = {}; b.shows = {}; (b as { order?: string[]; crawlSaid?: boolean }).order = []; (b as { crawlSaid?: boolean }).crawlSaid = false; tutKeep(); queue.length = 0; if (cur) cur = null; suppressed.clear(); ghost = null; hint = null; for (const k of Object.keys(parked)) delete parked[k]; dead = []; wrongAt = []; nudgeT = -1; helpOn = false; kcCheck = null; }
export function tutToggle() { const b = bank(); b.off = !b.off; tutKeep(); if (b.off && cur) end('passed'); }
export const tutIsOff = () => bank().off;
