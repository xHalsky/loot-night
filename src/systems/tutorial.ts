import { T } from '../config/tuning';
import { stillOn } from './stills';
import { proOn, proKind } from './prologue';
import { turnWindowUp, excelLocked } from './turn';
import { isAway } from './autopilot';
import { S, N } from '../core/state';
import { TUT, type TutDef, type TutSlot } from '../data/tutorial';
import { tutBank, tutKeep } from '../ui/prefs';
import { launchHolds } from './launch';
import { fmtClock } from '../core/fx';

// The step engine (the onboarding route O2, #458; claude/loot-night-onboarding-route.md §2, §3, §9). A **step** is the only way
// the game teaches, and every step looks and behaves the same (PK.step):
//  - **do:** ends only when the player does the thing (its done test, or the system's tutDid). No close: an off-target click or
//    a wrong key nudges the keycap and reaches nothing (main.ts); Esc opens the pause menu over it.
//  - **see:** a meter or a word; ends on a click, Space or Enter after THOUGHT_GUARD_SEC.
//  - **story:** his thought, page by page (the night's 20:00 thought, `lie`...).
// **A do step is only up while its action works** (#651): systems/stepacts.ts holds every one's check, the action's own refusal
// test. Not possible yet: the game runs on and the step stays due. Stops being possible: it closes unbanked and is due again.
// The game pauses under a step (do: the time scale is 0; see and story hold the night). Exceptions: `steps` runs the game at
// STEP_SLOW, so pressing Tab while she walks is still the lesson; `dog`, `tease` and `lap` keep running (doing them takes time).
// Nothing closes itself and nothing waits in a queue: a moment that can't open its step yet (Excel in front, its target not
// drawn, another step up) is held STEP_DUE_SEC of clear screen, then let go unbanked; its next moment brings it back. Banked in
// the player's settings when it ends (once per player: a new game, a reload, a replay never bring it back; pause > How to play
// has Show tutorials again and on / off). **Bots and sims run with tutorials off** (they never set it live): no rule here
// touches a seeded run. Gone (§9): the queue and its spacing, Pointers, passing thoughts, the crawl, hint first and the ghost
// hand, two showings, the give-up timers, click-to-close, the book mark, and the callouts listed in REMOVED.

let live = false;
/** main.ts turns it on in the browser game (not under automation: the bots in the Playwright tests play without). */
export const setTutLive = (on: boolean) => { live = on; };
/** The tutorials (and the opener, #271) are live: the browser game, not the bots in the Playwright tests. */
export const tutLive = () => live;

export type StepKind = 'do' | 'see' | 'story';
/** §9: these callouts went with the old system (reference now: a tooltip, the gold dot, the record). */
export const REMOVED = new Set(['peek', 'status', 'bagfull', 'skulls', 'mood', 'rpLoud', 'grace', 'late', 'quip', 'raid', 'ring', 'buzz', 'battery', 'call', 'bank', 'town', 'souls']);
const SEE = new Set(['listen', 'tired', 'sleep', 'witching', 'asleep', 'flow', 'goodwill', 'heard']);
const DO_TOO = new Set(['zone', 'shop', 'text', 'comebed']);   // were Pointers: a step you do now (O2, my call)
/** What kind of step a registry entry is, or null (gone, or a passing thought). */
export function stepKind(id: string): StepKind | null {
  const d = TUT[id];
  if (!d || REMOVED.has(id)) return null;
  if (SEE.has(id)) return 'see';
  if (d.form === 'lesson' || DO_TOO.has(id)) return 'do';
  if (d.form === 'thought') return d.weight === 'stop' ? 'story' : null;
  return 'see';
}
/** Steps whose doing takes game time: the game runs under them. */
const RUNS = new Set(['dog', 'tease', 'lap', 'lean2', 'lean3', 'comebed']);   // the lean moves and lets go in game time (its first tell never spots him)
/** The night each step is taught on (the record, by night; §3). Anything else: Any night. */
export const NIGHTS: [string, string, string[]][] = [
  ['mon', 'Monday', ['tonight', 'portal', 'skills', 'loot', 'gear', 'path', 'home', 'merchant', 'lie', 'cover', 'back', 'steps', 'clear', 'listen', 'lean1', 'lean2', 'lean3', 'bed', 'phone', 'selfie']],
  ['tue', 'Tuesday', ['new_tue', 'target_tue', 'keys', 'fuel', 'heard', 'tired', 'sleep', 'forge', 'tree', 'appraiser']],
  ['wed', 'Wednesday', ['new_wed', 'chatTab', 'chat', 'snack', 'cans', 'goodwill', 'shop', 'text', 'zone', 'auction']],
  ['thu', 'Thursday', ['new_thu', 'target_thu', 'headset', 'flow', 'dog', 'picks', 'chatHs']],
  ['fri', 'Friday', ['new_fri', 'asleep', 'witching', 'comebed']],
  ['sat', 'Saturday', ['new_sat', 'tease', 'towel', 'cuddle', 'lap']],
  ['sun', 'Sunday', ['target_sun']],
];
/** The old system's ids that became new ones (O2): banked under their new name, so testers with old prefs don't see them again. */
const RENAMED: Record<string, string> = { bank: 'home', souls: 'tree', peek: 'lean1' };

const bank = () => {
  const b = tutBank(S.g?.tipsSeen ?? []) as ReturnType<typeof tutBank> & { v2?: boolean };
  if (!b.v2) {   // once per bank: the old ids, and a Monday already played means every Monday step is done
    for (const [o, nw] of Object.entries(RENAMED)) if (b.seen[o]) b.seen[nw] = Math.max(b.seen[nw] ?? 0, TUT[nw]?.rev ?? 1);
    if (b.seen.night1) for (const id of NIGHTS[0][2]) b.seen[id] = Math.max(b.seen[id] ?? 0, TUT[id]?.rev ?? 1);
    b.v2 = true; tutKeep();
  }
  return b;
};
/** Tutorials are on: live and not switched off in the pause record. */
export const tutOn = () => live && !bank().off;
export const banked = (id: string) => (bank().seen[id] ?? 0) >= (TUT[id]?.rev ?? 1);
/** Not banked yet and tutorials on: the systems keep its first chance safe. */
export const tutPending = (id: string) => tutOn() && !banked(id) && stepKind(id) !== null;
/** A route set-up (O6, §7: the first drop, a scripted line-breaker, a scripted visit) is due for this step: the browser game (never the bots
 *  and sims, which don't set `live`), its step not banked. Tutorials off do not stop it (§3): the set-up happens, with no box. */
export const tutSetup = (id: string) => live && !banked(id);
export const isStop = (d: TutDef) => d.form === 'thought' && d.weight === 'stop';
export const isPass = (d: TutDef) => d.form === 'thought' && d.weight === 'pass';

interface Cur { page?: number; pt?: number; id: string; t: number; arg: string; mark: number; town: boolean; clock: number; first: boolean; t0?: number; title?: string; body?: string; thought?: string; variant?: number; slots?: Record<string, string>; drawn?: boolean; seen?: boolean; from?: number; wait?: string }

// ---- the moment's words (T5, #270; `claude/loot-night-tutorial-moment.md` section 2): picked when it shows
type Resolve = { when: (name: string, id: string, arg: string) => boolean; slot: (slot: TutSlot, id: string, arg: string) => string };
let resolve: Resolve = { when: () => false, slot: () => '' };
/** systems/tutwatch.ts: the variants' tests and the slots' values, from the live state. */
export const setTutResolve = (r: Resolve) => { resolve = r; };
const SLOT_RE = /\{(hero|room|condition|item|cause|zone)\}/g;
/** A callout's words now: the first variant whose test holds and whose slots all have values, else its plain body. */
export function tutWords(id: string, arg = ''): { title: string; body: string; thought: string; variant: number; slots: Record<string, string> } {
  const d = TUT[id], vs = d.variants ?? [];
  for (let i = 0; i < vs.length; i++) {
    const v = vs[i];
    if (v.when && !resolve.when(v.when, id, arg)) continue;
    const slots: Record<string, string> = {};
    let ok = true;
    for (const m of ((v.title ?? '') + ' ' + v.body).matchAll(SLOT_RE)) { const val = resolve.slot(m[1] as TutSlot, id, arg); if (!val) { ok = false; break; } slots[m[1]] = val; }
    if (!ok) continue;
    const fill = (x: string) => x.replace(SLOT_RE, (_, k: string) => slots[k]);
    return { title: fill(v.title ?? d.title), body: fill(v.body), thought: fill(v.thought ?? d.thought ?? ''), variant: i, slots };
  }
  return { title: d.title, body: d.body, thought: d.thought ?? '', variant: -1, slots: {} };
}
let cur: Cur | null = null;
/** The moments come due and not opened yet (each held STEP_DUE_SEC of clear screen, then let go). Not a queue: what can open, opens. */
export const queue: { id: string; at: number; arg: string; age: number }[] = [];
let rt = 0, clearT = 0, sceneNow: string | null = null;
let block: (id: string, d: TutDef) => boolean = () => false;
let pageScene: () => string | null = () => null;
/** main.ts: a scene only the page knows (the inspect window, the plan on the wall). */
export const setTutScene = (f: () => string | null) => { pageScene = f; };
let targetOn: (id: string, arg: string) => boolean = () => true;
/** main.ts: whether a step's target is drawn right now. */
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
  if (n.beat && n.beat.s !== 'done') return 'the drop beat';   // E4 (#537)
  if (n.deskTease) return 'her at the desk';   // #602
  if (n.rub || n.towel || n.hand) return 'he is with her';   // #621
  if (n.visit.bed && n.visit.pic != null && !n.visit.picOff && n.visit.stage === 'in') return 'come to bed';   // #603
  if (stillOn()) return 'a still';   // the Gaoler's, the Judgment, the bosses': a read panel (its card waits for a click)
  if (n.fallen) return n.fallen.kind === 'thrown' ? 'thrown out' : 'the respawn';   // thrown out's card is a read panel too
  if (n.phase === 'fallen') return 'the wipe';
  if (n.tp) return 'the town portal';
  if (n.runCard && n.location === 'town') return 'the run card';   // O6 (§7): the run's summary stays over the town until its OK; a town step would ring a building it covers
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
/** The scene that last held the steps, and how long the screen has been clear since (the dev panel, the tests). */
export const tutClear = () => ({ scene: sceneNow, clear: clearT });
/** main.ts: what only the page knows blocks a step (the inspect window, the plan on the wall, the phone in hand). */
export const setTutBlock = (f: (id: string, d: TutDef) => boolean) => { block = f; };

let arrowNow = '';
/** main.ts, each time it draws the step up: whether its target was found on screen. */
export const tutTargetSeen = (on: boolean) => { if (cur) { cur.drawn = true; cur.seen = !!cur.seen || on; } };
export const setTutArrow = (s: string) => { arrowNow = s; };
export const tutArrow = () => arrowNow;
/** The overlay's log (dev panel): each step, its kind, the clock when it opened, seconds up, how it ended. */
export const tutLog: { id: string; form: string; clock: string; secs: number; how: string; at?: number; end?: number; town?: boolean; arrow?: string; variant?: number; slots?: Record<string, string>; dead?: string[]; seen?: boolean; from?: number; wait?: string }[] = [];   // P1 (#525): from = the moment the step waited from (the drop landing, the pickup), wait = what it waited for

/** Wrong inputs (an off-target click, a key it doesn't want): the keycap's nudge. */
let wrongAt: number[] = [], nudgeT = -1, helpOn = false;
let kcCheck: { id: string; at: number } | null = null;
let ghost: { c: Cur; t: number } | null = null;   // the keycap's flash as the action lands
let dead: string[] = [];
export const tutDeadLog = () => dead;
/** An input that reached nothing while a step was up (the dead-input log). */
export function tutDead(what: string) { if (cur) { dead.push(what); if (dead.length > 12) dead.shift(); } }
/** A wrong input on a do step: the keycap nudges (at most once a TUT_NUDGE_MIN_GAP_SEC); three in TUT_NUDGE_HELP_SEC swap line two. */
export function tutWrong(what: string) {
  if (!cur || stepKind(cur.id) !== 'do') return;
  tutDead(what);
  wrongAt = wrongAt.filter(t => rt - t < T.TUT_NUDGE_HELP_SEC); wrongAt.push(rt);
  if (wrongAt.length >= T.TUT_NUDGE_HELP_N) helpOn = true;
  if (nudgeT < 0 || rt - nudgeT >= T.TUT_NUDGE_MIN_GAP_SEC) { nudgeT = rt; tutNudged?.(); }
}
let tutNudged: (() => void) | null = null;
/** The nudge's tick (ui/tutsound.ts), set by main.ts. */
export const setTutNudgeSound = (f: () => void) => { tutNudged = f; };
/** The keycap's nudge: px down now (2 px over TUT_NUDGE_SEC, then back). */
export function tutNudgeY(): number {
  if (nudgeT < 0) return 0;
  const k = (rt - nudgeT) / T.TUT_NUDGE_SEC;
  return k >= 0 && k < 1 ? (k < 0.5 ? 2 : 1) : 0;
}
export const tutHelp = () => helpOn;
/** The keycap was clicked: its action must land (else the dead-input log says so). */
export function tutKeycapPressed() { if (cur) kcCheck = { id: cur.id, at: rt }; }

/** A step's moment: it opens now if it can, else it is due for STEP_DUE_SEC. */
/** P1 (#525): the engine's clock, and what a step waited from and for (the overlay log: pickup time, open time, what it waited for). */
export const tutNow = () => rt;
const notes: Record<string, { from: number; wait: Set<string> }> = {};
export function tutNote(id: string, from: number, why?: string, reset = false) { const q = (!reset && notes[id]) || (notes[id] = { from, wait: new Set() }); if (why) q.wait.add(why); }
let lastEnd = -1e9;   // when the last step ended (STEP_GAP_SEC)
/** main.ts: an item is in his hand (a bag drag in progress): `gear` does not open over it. */
let hand: () => boolean = () => false;
export const setTutHand = (f: () => boolean) => { hand = f; };
/** P1 (#525): the `gear` step's clock starts when an item lands in the bag. GEAR_STEP_DELAY_SEC of game time later it opens at the first
 *  calm moment; equipped, or gone from the bag by any other way, before it opens: banked silently, never shown. */
let gearWait: { id: string; t: number; at: number; fightAt?: number } | null = null;
export function tutGearPick(id: string) { if (!gearWait && !banked('gear') && tutOn()) { gearWait = { id, t: 0, at: rt }; tutNote('gear', rt); } }
function gearTick(dt: number) {
  const w = gearWait;
  if (!w) return;
  if (banked('gear') || cur?.id === 'gear') { gearWait = null; return; }   // done, or it is open now: the wait is over
  if (!S.g.bag.some(e => e.id === w.id)) { gearWait = null; delete notes.gear; tutDid('gear'); return; }   // worn, dropped, sold, trashed: it is known now
  w.t += dt;
  if (w.t < T.GEAR_STEP_DELAY_SEC || cur || queue.some(q => q.id === 'gear')) return;
  const n = N();
  let why = n.phase === 'battle' || n.enemies.some(e => e.hp > 0) ? 'fight' : sceneNow ? 'scene' : hand() ? 'hand' : rt - lastEnd < T.STEP_GAP_SEC ? 'gap' : '';
  if (why === 'fight') w.fightAt = rt;
  else if (!why && w.fightAt != null && rt - w.fightAt < T.STEP_GAP_SEC) why = 'gap';   // a fight was on: it waits for the fight to end, then the gap
  if (why) { tutNote('gear', w.at, why); return; }
  tut('gear', w.id);
}
export function tut(id: string, arg: string | number = '') {
  if (!TUT[id] || stepKind(id) === null) return;
  if (!tutOn() || banked(id) || !S.g.night) return;
  if (cur?.id === id) return;
  const q = queue.find(x => x.id === id);
  if (q) { q.arg = String(arg); return; }
  queue.push({ id, at: rt, arg: String(arg), age: 0 });
}
/** The player did the thing: its step is done; one not open yet is banked silently. */
export function tutDid(id: string) {
  if (!live || !TUT[id] || banked(id)) return;
  if (cur?.id === id) { end('done'); return; }
  const i = queue.findIndex(x => x.id === id); if (i >= 0) queue.splice(i, 1);
  put(id);
}
function put(id: string) {
  const b = bank(), d = TUT[id];
  if (!d || d.noBank) return;
  b.seen[id] = d.rev; delete b.shows[id];
  (b as { order?: string[] }).order = [...((b as { order?: string[] }).order ?? []).filter(x => x !== id), id];
  tutKeep();
}

/** A flag kept with the bank (not a step): 'night1', the first night played to its end (#195). */
export function tutFlag(key: string) { if (!live) return; const b = bank(); if (b.seen[key]) return; b.seen[key] = 1; tutKeep(); }
export const tutFlagged = (key: string) => !!bank().seen[key];
/** No step is up and none came due (the turn's question waits for a quiet moment, #272). Tutorials off: always. */
export const tutQuiet = (_sec: number) => !cur && !queue.length;
export function tutCur() { return cur ? { id: cur.id, def: TUT[cur.id], kind: stepKind(cur.id)!, arg: cur.arg, t: cur.t, first: cur.first, title: cur.title ?? TUT[cur.id].title, body: cur.body ?? TUT[cur.id].body, thought: cur.thought ?? TUT[cur.id].thought ?? '', variant: cur.variant ?? -1, slots: cur.slots ?? {} } : null; }
/** The step that has just been done, for the keycap's TUT_FLASH_SEC flash. */
export function tutGhost() { return ghost ? { id: ghost.c.id, def: TUT[ghost.c.id], kind: stepKind(ghost.c.id)!, arg: ghost.c.arg, t: ghost.c.t, first: false, title: ghost.c.title ?? TUT[ghost.c.id].title, body: ghost.c.body ?? TUT[ghost.c.id].body } : null; }
const up = () => !!cur && !sceneNow;
/** The game under a do step: paused (0); her first footsteps at STEP_SLOW; dog, tease and lap at full speed. Never while the screen
 *  switches (#363): the switch runs in game time and takes every key and click, so a step pausing it froze the night for good. */
export const tutScale = () => (!up() || S.g.night?.switching || stepKind(cur!.id) !== 'do' || RUNS.has(cur!.id) ? 1 : cur!.id === 'steps' ? T.STEP_SLOW : 0);
/** A see step or a story page holds the night (the game waits; a click, Space or Enter goes on). */
export const tutHolds = () => up() && stepKind(cur!.id) !== 'do';
/** No close any more (§2): kept for the callers; a do step ignores it, a see or story step ends as its last click would. */
export const tutClose = () => { if (cur && stepKind(cur.id) !== 'do') end('got'); };
/** A click on the box: a see step ends (after the guard); a do step answers with the nudge. True when it ended. */
export function tutBody(): boolean {
  if (!cur) return false;
  if (stepKind(cur.id) === 'do') { tutWrong('box'); return false; }
  if (cur.t < T.THOUGHT_GUARD_SEC) { tutDead('body: too soon'); return false; }
  tutGot(); return !cur;
}
/** A see step or a story page: a click, Enter or Space types the page out, then the next page, then ends it. Nothing within
 *  THOUGHT_GUARD_SEC of it opening counts. Esc (`all`) ends a story at once. */
export const tutGot = (all = false) => {
  if (!cur || stepKind(cur.id) === 'do') return;
  if (cur.t < T.THOUGHT_GUARD_SEC) return;
  if (all) { end('got'); return; }
  const pages = thoughtPages(cur), p = cur.page ?? 0, typed = Math.floor((cur.pt ?? 0) * T.THOUGHT_CPS);
  if (typed < pages[p].length) { cur.pt = pages[p].length / T.THOUGHT_CPS; return; }
  if (p + 1 < pages.length) { cur.page = p + 1; cur.pt = 0; return; }
  end('got');
};
const thoughtPages = (c: Cur) => (c.body ?? TUT[c.id].body).split(' / ');
/** The page up now and how much of it has typed (main.ts draws it, and plays his blip as it types). A do step's thought shows whole. */
export function tutPage(): { page: number; pages: number; typed: number } | null {
  if (!cur) return null;
  const pages = thoughtPages(cur), p = cur.page ?? 0;
  return { page: p, pages: pages.length, typed: stepKind(cur.id) === 'do' ? 1e9 : Math.floor((cur.pt ?? 0) * T.THOUGHT_CPS) };
}
/** Kept for main.ts: hovering a target no longer ends anything. */
export const tutTargetHovered = () => {};
/** Hint first and the ghost hand went (§9): kept for the callers. */
export const tutHint = (): { id: string; arg: string; t: number; on: boolean; shown: boolean; ghost: number | null } | null => null;
export const tutHintId = (): string | null => null;
export const tutFirstDropWaits = () => false;
export function tutGhostStop() {}

// ---- each callout's tests: done (the player did it), valid (its moment is still on), mark (taken when it shows)
type Test = { done?: (c: Cur) => boolean; valid?: (c: Cur) => boolean; mark?: () => number };
const gearCount = () => S.g.heroes.reduce((a, h) => a + Object.keys(h.gear).length, 0);
/** #651 (claude/loot-night-step-traps.md): what a do step asks for would work right now. `can`: the action's own refusal test; `pick`: what
 *  the step is about, chosen as it opens; `lasts`: its moment outlives STEP_DUE_SEC, so its due clock waits while the action can't be done. */
export interface StepAct { can: (arg: string) => boolean; pick?: () => string; lasts?: boolean }
const ACTS: Record<string, StepAct> = {};
/** systems/stepacts.ts registers every do step's check here. */
export function setStepActs(more: Record<string, StepAct>) { Object.assign(ACTS, more); }
export const stepActOf = (id: string): StepAct | undefined => ACTS[id];
const argNow = (id: string, arg: string) => ACTS[id]?.pick?.() ?? arg;
const works = (id: string, arg: string) => stepKind(id) !== 'do' || !ACTS[id] || ACTS[id].can(arg);
const TESTS: Record<string, Test> = {
  steps: { done: () => { const n = N(); return n.monitor === 'excel' || n.switching?.to === 'excel'; }, valid: () => ['far', 'hall', 'handle'].includes(N().visit.stage) },
  ring: { done: () => N().game?.kind === 'phone', valid: () => N().interrupts.length > 0 },
  gear: { mark: gearCount, done: c => gearCount() > c.mark || S.g.heroes.some(h => Object.values(h.gear).some(it => it?.id === c.arg)), valid: c => S.g.bag.some(e => e.id === c.arg) },   // #651: put on over a worn piece counts too
  headset: { done: () => N().headset, valid: () => N().visit.stage === 'idle' },
  lean1: { done: () => !!N().lean || N().peeking, valid: () => ['yoga', 'tv'].includes(N().apt.activity) && N().visit.stage === 'idle' },
  lean2: { done: () => { const l = N().lean; return !l || (l.moved > 0.02 && l.seen); } },   // he scrolled and found her
  lean3: { done: () => !N().lean },
};
/** A step's tests (test/tutorial.ts: every do step can end). */
export const tutTestsOf = (id: string) => TESTS[id];
/** More tests from the systems that wire their steps. */
export function tutTests(more: Record<string, Test>) { Object.assign(TESTS, more); }

function blocked(id: string, d: TutDef): boolean {
  if (sceneNow) return true;
  const g = S.g, n = g.night;
  if (!n || g.screen !== 'night' || g.paused || g.howto || g.voice || launchHolds() || n.scare > 0) return true;
  const visit = !['idle', 'passing'].includes(n.visit.stage) || !!n.lap;
  if (visit && !d.visit && !d.urgent) return true;
  if (n.game && !d.game) return true;
  if ((n.monitor === 'excel' || n.switching) && !d.excel) return true;
  if (stepKind(id) !== 'do' && n.switching) return true;   // a held night would never end a switch
  if (n.lean && id !== 'lean2' && id !== 'lean3') return true;
  return block(id, d);
}
const inTown = () => N().location === 'town';

function show(q: { id: string; arg: string }) {
  const n = N(), w = tutWords(q.id, q.arg);
  const nt = notes[q.id]; delete notes[q.id];
  cur = { id: q.id, t: 0, arg: q.arg, mark: TESTS[q.id]?.mark?.() ?? 0, town: inTown(), clock: n.clock, first: false, t0: rt, ...w, ...(nt ? { from: nt.from, wait: [...nt.wait].join(', ') } : {}) };
  wrongAt = []; nudgeT = -1; helpOn = false;
  ran.add(q.id);
  chime?.();
}
let chime: (() => void) | null = null;
const ran = new Set<string>();
/** It has opened at least once since the page opened. */
export const tutRan = (id: string) => ran.has(id);
let watch: ((dt: number) => void) | null = null;
/** The moments (systems/tutwatch.ts) register here: they run each frame before a step opens. */
export const setTutWatch = (f: (dt: number) => void) => { watch = f; };
/** The one chime (ui/tutsound.ts), set by main.ts so the systems stay free of audio. */
export const setTutChime = (f: () => void) => { chime = f; };

function end(how: string) {
  if (!cur) return;
  const c = cur, d = TUT[c.id];
  cur = null; kcCheck = null; lastEnd = rt;
  if (how === 'done' && d.key && !pinned) ghost = { c, t: T.TUT_FLASH_SEC };   // the keycap flashes once before the step goes
  const deadNow = dead; dead = []; wrongAt = []; nudgeT = -1; helpOn = false;
  if (how === 'done' || how === 'got') put(c.id);   // 'passed': its moment went before it was done: not banked, it comes back
  tutLog.push({ id: c.id, form: stepKind(c.id) ?? d.form, clock: fmtClock(c.clock), secs: Math.round(c.t * 10) / 10, how, at: Math.round((c.t0 ?? rt) * 10) / 10, end: Math.round(rt * 10) / 10, town: c.town, arrow: arrowNow || undefined, variant: c.variant, slots: c.slots, dead: deadNow.length ? deadNow : undefined, seen: c.drawn ? !!c.seen : undefined, from: c.from != null ? Math.round(c.from * 10) / 10 : undefined, wait: c.wait });
  arrowNow = '';
  if (tutLog.length > 60) tutLog.shift();
}

/** Tests and the stills: put a step up now and keep it up, past every rule, until unpinned. */
let pinned = false;
export function tutPin(id: string | null, arg = '') {
  if (!id) { pinned = false; cur = null; return; }
  if (!arg) arg = argNow(id, arg);
  pinned = true; cur = { id, t: 0, arg, mark: 0, town: false, clock: N().clock, first: false, t0: rt, ...tutWords(id, arg) };
}
/** The frame loop (real seconds): the step up, or the next to open. */
export function updateTutorial(dt: number) {
  const g = S.g;
  if (!live || !g.night || g.screen !== 'night') { if (cur) end('passed'); queue.length = 0; ghost = null; return; }
  sceneNow = tutorialBlocked();
  if (sceneNow) clearT = 0;
  if (g.paused) return;
  if (pinned) { if (cur) cur.t += dt; return; }
  rt += dt;
  if (!sceneNow) clearT += dt;
  if (bank().off) { if (cur) end('passed'); queue.length = 0; return; }
  watch?.(dt);
  gearTick(dt);
  if (ghost) { ghost.t -= dt; if (ghost.t <= 0) ghost = null; return; }
  if (cur && stepKind(cur.id) === 'do' && TESTS[cur.id]?.done?.(cur)) { end('done'); return; }   // done as a scene starts (the cathedral's doors): done
  if (sceneNow) return;   // a scene owns the screen: the step up waits under it (not drawn), the due ones' clocks stop
  if (cur) {
    const te = TESTS[cur.id];
    cur.t += dt; cur.pt = (cur.pt ?? 0) + dt;
    if (stepKind(cur.id) !== 'do') return;   // only its click ends it
    if (kcCheck && kcCheck.id === cur.id && rt - kcCheck.at > 0.6) { tutDead('keycap: nothing happened'); kcCheck = null; }
    if (te?.done?.(cur)) { end('done'); return; }
    if (te?.valid && !te.valid(cur)) { end('passed'); return; }   // its moment is gone (the drop picked up by the party, she left): not banked
    if (!works(cur.id, cur.arg)) { const { id, arg } = cur; end('stopped'); queue.push({ id, at: rt, arg, age: 0 }); }   // #651: what it asks for can't be done any more: the game runs on, and it opens again if it can while its moment lasts
    return;
  }
  // the due ones: banked or gone go; the rest age; the first that can open, opens (urgent first, then oldest)
  for (let i = queue.length - 1; i >= 0; i--) {
    const q = queue[i], te = TESTS[q.id];
    if (clearT >= T.TUT_AFTER_SCENE_SEC && !(ACTS[q.id]?.lasts && !works(q.id, argNow(q.id, q.arg)))) q.age += dt;
    const gone = te?.valid && !te.valid({ id: q.id, t: 0, arg: q.arg, mark: 0, town: false, clock: 0, first: false });
    if (banked(q.id) || gone || q.age > T.STEP_DUE_SEC) {
      queue.splice(i, 1);
      if (!banked(q.id)) tutLog.push({ id: q.id, form: stepKind(q.id) ?? '', clock: fmtClock(N().clock), secs: 0, how: gone ? 'passed by' : 'let go' });
    }
  }
  if (rt - lastEnd < T.STEP_GAP_SEC) { for (const q of queue) tutNote(q.id, q.at, 'gap'); return; }   // P1 (#525): the gap after the last step, every route step, urgent ones too
  const settling = clearT < T.TUT_AFTER_SCENE_SEC;
  if (settling && !queue.some(q => TUT[q.id].urgent || TUT[q.id].onOpen)) return;   // the screen has only just come back
  const order = [...queue].sort((a, b) => (TUT[a.id].urgent ? 0 : 1) - (TUT[b.id].urgent ? 0 : 1) || a.at - b.at);
  for (const q of order) {
    const d = TUT[q.id];
    if (settling && !d.urgent && !d.onOpen) continue;   // #476: only the map's own steps open with the map
    if (blocked(q.id, d)) continue;
    const arg = argNow(q.id, q.arg);
    if (!works(q.id, arg)) { tutNote(q.id, q.at, 'refused'); continue; }   // #651: its action would be refused now: the game runs on, it stays due
    if (d.target && !targetOn(q.id, arg)) continue;   // what it names isn't drawn yet: it stays due
    queue.splice(queue.indexOf(q), 1);
    show({ id: q.id, arg });
    return;
  }
}

/** The pause record (How to play), by night (§3): every banked step, its title and its line, Monday to Sunday, then Any night. */
export function tutRecord(): { group: string; name: string; items: { id: string; title: string; line: string }[] }[] {
  const b = bank() as { order?: string[] }, order = b.order ?? Object.keys(bank().seen);
  const item = (id: string) => { const d = TUT[id]; return { id, title: d.title, line: d.record && excelLocked() ? d.record.replace(' and in Excel', '') : d.record ?? d.body.replace(/\{[a-z]+\}/g, '').split(' / ').join(' ') }; };
  const known = new Set(NIGHTS.flatMap(([, , ids]) => ids));
  const shown = (id: string) => !!TUT[id] && banked(id) && stepKind(id) !== null && !TUT[id].noBank;
  return [
    ...NIGHTS.map(([group, name, ids]) => ({ group, name, items: ids.filter(shown).map(item) })),
    { group: 'any', name: 'Any night', items: order.filter(id => shown(id) && !known.has(id)).map(item) },
  ];
}
/** Show tutorials again: the bank cleared (they come back at their next moments, the opener too); on / off kept. */
export function tutReset() { gearWait = null; lastEnd = -1e9; const b = bank(); b.seen = {}; b.shows = {}; (b as { order?: string[] }).order = []; tutKeep(); queue.length = 0; cur = null; }
export function tutToggle() { const b = bank(); b.off = !b.off; tutKeep(); if (b.off && cur) end('passed'); }
export const tutIsOff = () => bank().off;
