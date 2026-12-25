// The dev panel's Real life tab (#543; docs/design/tech.md, Debug overlay): every visit, photo, text and activity of hers on a button, so
// none has to be waited for. A test tool: nothing in the game calls it, it rolls nothing for the rules, and nothing here is spent for the
// save (a photo is not marked sent, a fakeout not used up). Each one is the real moment, started through the game's own functions with its
// chance and its night skipped; a click takes over whatever of hers is on.
import { T } from '../config/tuning';
import { S, N, type ActivityId } from '../core/state';
import { ACT_BY_ID } from '../data/apartment';
import { HER_STAGES } from '../data/herStages';
import { EVE_NOTES, LIFE_TEXTS, WEEKDAY_PHOTOS } from '../data/jessie';
import type { AskCtx } from '../data/content';
import { toastAs } from '../core/fx';
import { sfx } from '../ui/audio';
import { startVisit, endVisit, spottedVisit } from './visits';
import { startQuip } from './asides';
import { startLap } from './lap';
import { askIgnored } from './asks';
import { stopLean } from './lean';
import { startRoutine } from './apartment';
import { sendSelfie, goodnightText } from './selfies';
import { herSay, herRead } from './messages';
import { textIn } from './texts';
import { spawnInterrupt } from './interrupts';
import { eclipsedDown } from './reliquary';
import { beatBusy, beatDue } from './beat';
import { eclipseNow } from './eclipse';
import { endNight } from './night';
const toast = toastAs('HER');

type Btn = [id: string, label: string];
/** Her visits at your door, by what you want to see. */
export const DEV_VISITS: [string, Btn[]][] = [
  ['She checks on you', [['pass', 'You pass'], ['forgiven', 'Let go, once'], ['caught1', 'Caught 1'], ['caught2', 'Caught 2'], ['caught3', 'Caught 3'], ['soon', 'Heard you'], ['full', 'Noise full'],
    ['spotted', 'Saw you peeking'], ['woke', 'You woke her'], ['look', 'Just looks'], ['fake', 'Walks past']]],
  ['Caught, each picture', [['shot:own', 'Let down'], ['shot:chat', 'Came to talk'], ['shot:spotted', 'Spotted'], ['shot:lag', 'Too slow'], ['shot:noise', 'Slipper'], ['shot:yoga', 'After yoga'], ['shot:mask', 'After the mask'], ['shot:woke', 'Woken'],
    ['shot:wet', 'After a shower'], ['shot:asked', 'Towel ignored'], ['shot:second', 'Glare'], ['shot:back', 'You switched back'], ['shot:click', 'Click']]],
  ['She asks something', [['quip:peek', 'Aside'], ['quip:idle', 'You sit idle'], ['quip:seal', 'Sealed door'], ['night', 'Good night'], ['chat', 'Chat'], ['lapsit', 'Lap sit'], ['leanin', 'Lean in']]],
  ['She brings or wants', [['snack', 'Snack'], ['cans', 'Snack, finds cans'], ['tea', 'Tea'], ['cuddle', 'Cuddle'], ['towel', 'Gets her towel'], ['wine', 'Gets her wine']]],
  ['She teases', [['tease', 'Tease'], ['tease2', 'Tease, asks again'], ['fakeD', 'Fakeout: made you look'], ['bed', 'Come to bed'], ['beat', 'Eclipse: Baby, wait.']]],
];
/** What she is doing, stage by stage: hold your door to watch. */
export const DEV_ACTS: { id: string; label: string; act: ActivityId; bed?: 'mask' | 'mirror'; bedroom?: 'call' | 'read'; stages: string[] }[] = [
  { id: 'tv', label: 'TV', act: 'tv', stages: ['intro', 'episode', 'climax', 'credits'] },
  { id: 'fakeA', label: 'TV, fakeout', act: 'tv', stages: ['on'] },
  { id: 'yoga', label: 'Yoga', act: 'yoga', stages: ['arms', 'warrior', 'dog', 'seated', 'bridge', 'flat'] },
  { id: 'tea', label: 'Kitchen', act: 'tea', stages: ['tap', 'base', 'boil 1', 'boil 2', 'boil 3'] },
  { id: 'mask', label: 'Sheet mask', act: 'mask', bed: 'mask', stages: ['packet', 'tap', 'quiet', 'peel'] },
  { id: 'mirror', label: 'Mirror', act: 'mask', bed: 'mirror', stages: ['brush', 'cream', 'bun'] },
  { id: 'bath', label: 'Bath', act: 'bath', stages: ['fills', 'song 1', 'song 2', 'song 3'] },
  { id: 'shower', label: 'Shower (his daydream)', act: 'shower', stages: ['pipes', 'water', 'hums', 'off'] },
  { id: 'phone', label: 'On her phone', act: 'phone', bedroom: 'call', stages: ['rings', 'hey', 'talks', 'laughs'] },
  { id: 'read', label: 'Reading in bed', act: 'phone', bedroom: 'read', stages: ['opens', 'slow', 'quicker', 'quick'] },
  { id: 'toilet', label: 'Bathroom', act: 'toilet', stages: ['lock', 'flush'] },
  { id: 'sleep', label: 'Asleep', act: 'sleep', stages: ['on'] },
];
/** Every photo she can send: the two late-night ones and the weekday ones. */
export const DEV_PHOTOS: Btn[] = [['jersey', 'Your hoodie'], ['duvet', 'Duvet'], ['goodnight', 'Monday: goodnight'], ['pillow', 'Friday on: goodnight'], ...WEEKDAY_PHOTOS.map(p => [p.key, p.fake ? 'Fakeout: saved you a spot' : p.key.replace(/_/g, ' ')] as Btn)];
export const DEV_TEXTS: Btn[] = [['night', 'Night night'], ['nightRed', 'Night (upset)'], ['bedtime', 'Coming to bed?'], ['life', 'Life text, next']];
export const DEV_NOTES: string[] = [...EVE_NOTES.day.filter(Boolean), EVE_NOTES.thursday, EVE_NOTES.eclipseEve, EVE_NOTES.saturdayMia, EVE_NOTES.saturdayFirst, EVE_NOTES.caughtLast, EVE_NOTES.brokePromise];
export const DEV_MORNINGS: Btn[] = [['green', 'Happy'], ['yellow', 'Grumpy'], ['red', 'Upset'], ['unplugged', 'Unplugged'], ['bed1', 'To bed 00:20: with her'], ['bed2', 'To bed 02:00: the duvet'], ['bed3', 'To bed 04:00: very late']];

/** The panel's switches (until a reload). skip: her walk to the door is skipped; arm: what she does in the next lean; held: she stays at this. */
export const devHer: { skip: boolean; arm: '' | 'tell' | 'spot'; held: { id: string; stage: number; t: number } | null; life: number } = { skip: true, arm: '', held: null, life: 0 };

/** Whatever of hers is on goes, at no cost: a visit, a question, a cuddle, a photo, a lean. Her routine runs (Monday's hour is over). */
function clear() {
  const n = N(), v = n.visit;
  S.g.realLifeOff = false;
  if (n.turn && n.turn.stage !== 'done') { n.turn.stage = 'done'; n.turn.excelOn = true; n.turn.ran = true; n.turn.lie = true; startRoutine(); }
  if (n.game?.kind === 'cuddle') { n.game = null; n.action = 'none'; }
  if (beatBusy()) n.beat = undefined;
  n.lap = null; n.herAsk = null; n.herThanks = null; n.photo = null; n.leanSpotted = null; n.say = []; n.scare = 0;
  n.peeking = false; n.peek = 0; n.peekSus = 0; stopLean();
  if (v.stage !== 'idle') { endVisit(); }
  v.beat = undefined; v.fakeout = undefined; v.result = '';
  n.apt.moving = 0;
}
const screen = (to: 'rpg' | 'excel') => { const n = N(); n.monitor = to; n.switching = null; n.monitorOff = 0; };
/** She sets out as this kind; the walk skipped, she is at the door in a moment. */
function come(kind: Parameters<typeof startVisit>[1], o: Partial<ReturnType<typeof N>['visit']> = {}) {
  startVisit(false, kind); toDoor(kind, o);
}
function toDoor(kind: Parameters<typeof startVisit>[1], o: Partial<ReturnType<typeof N>['visit']> = {}) {
  const v = N().visit;
  Object.assign(v, { kind, fake: false, safe: false, lean: false, lapSit: false, quipTried: ['peek', 'idle', 'seal'], ...o });   // an aside only from its own button
  if (!devHer.skip || v.stage === 'idle') return;
  if (kind !== 'tease' && !v.fake) v.stage = 'handle';
  if (v.fake) { v.stage = 'passing'; v.t = 2; } else v.t = 0.05;
}
/** In the doorway already, having believed the screen. */
function inDoor(o: Partial<ReturnType<typeof N>['visit']>) {
  Object.assign(N().visit, { stage: 'in', checked: true, inAge: 0, minStay: 0, heard: '', ...o }); sfx.door();
}

export function devVisit(id: string) {
  const n = N(); if (n.unplugged) return;
  if (id === 'beat' && n.location !== 'dungeon') { toast('Dev: "Baby, wait." needs the dungeon. Go down first.', '#a999bd'); return; }
  if (/^caught|^forgiven|^look$/.test(id) && eclipseNow()) toast('Dev: during the Eclipse she never checks. She only looks.', '#a999bd');
  devHer.held = null; clear(); n.apt.asleep = false; n.apt.wake = 0;
  n.apt.activity = 'tv'; n.apt.room = 'living';   // always from the couch: what she was doing decides what she wears at the door
  const [what, arg] = id.split(':');
  switch (what) {
    case 'pass': screen('excel'); come('peek'); break;
    case 'forgiven': screen('rpg'); come('peek', { safe: true }); break;
    case 'caught1': case 'caught2': case 'caught3': screen('rpg'); n.catches = Number(what.slice(-1)) - 1; n.forgiven = true; n.excused = true; come('peek'); break;
    case 'shot': {   // each caught picture, by its case
      screen('rpg'); n.forgiven = true; n.excused = true; n.catches = arg === 'second' ? 1 : arg === 'click' ? 2 : 0;
      n.apt.activity = arg === 'yoga' || arg === 'mask' ? arg : arg === 'wet' ? 'shower' : 'tv';
      if (arg === 'woke') { startVisit(true); toDoor('peek', { woke: true }); break; }
      come(arg === 'chat' ? 'chat' : 'peek', { cause: arg === 'spotted' ? 'spotted' : arg === 'noise' ? 'full' : 'own', ask: arg === 'asked' ? 'towel' : undefined });
      if (arg === 'lag') n.switching = { to: 'excel', t: 1.4, max: 1.5 };
      if (arg === 'back') { screen('excel'); inDoor({ result: 'pass', t: 3 }); screen('rpg'); }
      break;
    }
    case 'soon': case 'full': screen('excel'); come('peek', { cause: what }); break;
    case 'spotted': screen('excel'); spottedVisit(); toDoor('peek', { cause: 'spotted' }); break;
    case 'woke': screen('excel'); startVisit(true); toDoor('peek', { woke: true }); break;
    case 'look': come('peek', { lean: true }); break;
    case 'fake': come('peek', { fake: true }); break;
    case 'quip': screen('excel'); come('peek'); inDoor({}); startQuip(arg as AskCtx); break;
    case 'night': come('night'); N().visit.from = 'night'; break;
    case 'chat': screen('excel'); come('chat'); break;
    case 'lapsit': screen('rpg'); come('chat', { lapSit: true }); break;
    case 'leanin': startLap(); break;
    case 'snack': n.cansHidden = true; come('snack', { tea: false }); break;
    case 'cans': n.cansHidden = false; S.g.monsters = Math.max(1, S.g.monsters); come('snack', { tea: false }); n.cansHidden = false; break;
    case 'tea': n.cansHidden = true; come('snack', { tea: true }); break;
    case 'cuddle': come('cuddle'); break;
    case 'towel': case 'wine': screen('excel'); askIgnored(what); toDoor('peek', { ask: what }); break;
    case 'tease': screen('rpg'); come('tease'); break;
    case 'tease2': case 'fakeD': screen('rpg'); come('tease'); inDoor({ esc: true, t: T.TEASE_ESCALATE_SEC, fakeout: what === 'fakeD' ? 'peek' : undefined }); sfx.hum(); toast('"Baaabe."', '#ff9ab8'); break;
    case 'bed': screen('rpg'); come('tease'); Object.assign(n.visit, { bed: true, from: 'night' }); break;
    case 'beat':   // the Eclipsed has just fallen here (a Reliquary drops: claimed, it is a real one)
      screen('rpg'); n.enemies = []; n.reserve = []; n.pack = null; n.floorLoot = []; n.linger = 0; n.curio = null; n.phase = 'walk'; n.phaseT = 0; n.sweetLock = undefined;
      eclipsedDown(T.RELIC_X); beatDue(); break;
  }
}

/** She is at it now, at this stage; held there until "Let her go" or a visit. */
export function devAct(id: string, stage: number) {
  const n = N(), a = n.apt, x = DEV_ACTS.find(d => d.id === id); if (!x || n.unplugged) return;
  clear();
  const dur = (ACT_BY_ID[x.act].dur[0] + ACT_BY_ID[x.act].dur[1]) / 2, set = x.bed ?? (x.bedroom === 'read' ? 'read' : x.act), st = HER_STAGES[set];
  (globalThis as { __lnBed?: string }).__lnBed = x.bed; (globalThis as { __lnBedroom?: string }).__lnBedroom = x.bedroom;
  let t = dur;
  if (id === 'fakeA') t = dur * 0.6;
  else if (st) {   // the middle of the stage; past the last one, her end cue (the TV's credits)
    let from = 0; for (let i = 0; i < Math.min(stage, st.length); i++) from += st[i].share;
    t = stage >= st.length ? T.END_CUE_SEC / 2 : T.END_CUE_SEC + (1 - from - st[stage].share / 2) * (dur - T.END_CUE_SEC);
  }
  Object.assign(a, { activity: x.act, room: ACT_BY_ID[x.act].room, asleep: x.act === 'sleep', wake: 0, dur, t, moving: 0, soundT: 0.3, cued: t <= T.END_CUE_SEC, ajar: x.act === 'bath', towelAsk: false, wineAt: -1 });
  if (x.act === 'tv' || n.fake === 'A') n.fake = id === 'fakeA' ? 'A' : 'B';   // the fakeout A is this night's flag; any other fakeout there keeps the plain couch plain
  devHer.held = { id, stage, t };
}
/** Every frame while the game runs: she stays where the panel put her, and the next lean gets what was asked for. */
export function devHerTick() {
  const n = S.g.night; if (!n) { devHer.held = null; return; }
  const h = devHer.held, a = n.apt, l = n.lean;
  if (h && n.visit.stage === 'idle' && !n.lap) {
    const act = DEV_ACTS.find(d => d.id === h.id)!.act;
    if (a.activity === act && a.moving <= 0) { a.t = h.t; a.calm = Math.max(a.calm, 1); a.calmHard = true; } else devHer.held = null;
  }
  if (devHer.arm && l && l.t >= T.LEAN_OPEN_SEC && l.seen && l.look === 'busy') {
    l.scripted = false; l.safe = 0;
    if (devHer.arm === 'tell') { l.look = 'tell'; l.lookT = T.SPOT_TELL_SEC; } else { l.look = 'sees'; l.lookT = T.LEAN_LOOK_SEC; l.bar = 1; }
    devHer.arm = '';
  }
}

/** Her chat in his hand, so the photo is there to click. */
function chatUp() { const n = N(); if (n.game || n.interrupts.length || n.phoneDown > 0) return; n.preMenu = 'phone'; n.phApp = 'babe'; herRead(); n.phUp = performance.now(); }
export function devPhoto(key: string) {
  const n = N(); if (n.unplugged) return;
  for (const k of key === 'all' ? DEV_PHOTOS.map(p => p[0]) : [key]) {
    const p = WEEKDAY_PHOTOS.find(x => x.key === k);
    if (p) { herSay('l', p.line); textIn('Jessie', 'babe', p.line); }
    sendSelfie(k, false, true);
  }
  n.photo = null; chatUp();
}
export function devText(id: string) {
  const n = N(); if (n.unplugged) return;
  if (id === 'night' || id === 'nightRed') { const m = n.mood; n.mood = id === 'night' ? 0 : T.MOOD_MAX - 1; n.goodnight = false; goodnightText(); n.mood = m; if (id === 'night') chatUp(); return; }
  if (id === 'bedtime') { spawnInterrupt('text', true); return; }
  const x = LIFE_TEXTS[devHer.life++ % LIFE_TEXTS.length];
  herSay('l', x.line); textIn('Jessie', 'babe', x.line);
}
export const devNote = (i: number) => { N().note = { text: DEV_NOTES[i], state: 'stuck' }; };
export const devMood = (m: number) => { N().mood = m; };
export const devGoodwill = (g: number) => { S.g.goodwill = g; };
/** The night ends now, on this morning. */
export function devMorning(id: string) {
  const n = N(); clear();
  if (id === 'unplugged') { n.mood = T.MOOD_MAX; return; }   // the real one: her picture, the blackout, then the night's end
  if (id.startsWith('bed')) { n.mood = 0; n.clock = [24 * 60 + 20, 26 * 60, 28 * 60][Number(id[3]) - 1]; endNight('sleep', true); return; }   // the real end (#626): the scene, the pay, the morning
  if (id !== 'red') n.clock = Math.max(n.clock, 28 * 60);   // the mornings as they were: he came too late for the bed's own
  n.mood = id === 'green' ? 0 : id === 'yellow' ? (T.MOOD_GREEN + T.MOOD_RED) / 2 : T.MOOD_RED + 5; endNight('sleep', true);
}
