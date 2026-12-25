import { spendRudeDelay } from './answers';
import { easeVisitTimer } from './ease';
import { tutDid } from './tutorial';
import { T } from '../config/tuning';
import { maybeSelfie, goodnightText } from './selfies';
import { wearing } from './wardrobe';
import { rules, bedAt, on, isNewTonight } from './week';
import { S, N, type ActivityId, type Room } from '../core/state';
import { ACTIVITIES, ACT_BY_ID, ROOM_DISTANCE, wet } from '../data/apartment';
import { FAKEOUT_LINE } from '../data/content';
import { herStageAt, HER_STAGES } from '../data/herStages';
import { bedRoutine, bedroomPick } from '../data/herSprites';
import { askFree, startAsk } from './asks';
import { rand, weighted, chance, clamp } from '../core/rng';
import { moodZone, addMood } from './meters';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');   // feed tag (#49)
import { sfx, setHeadset, ambienceFor } from '../ui/audio';
import { spawnInterrupt } from './interrupts';
import { hasLife } from './affixes';
import { sealNoise, sealPace, sealSteps } from './home';
import { ROOM_ACTIVITY } from '../data/home';
import { addGoodwill } from './goodwill';
import { noiseSoon, noiseFull } from './noise';
import { noVisits } from './bedNight';
import { readyNow, towelBack, towelBathNow, towelDue, towelPlan } from './towelweek';
import { rubQuiet, rubWantsBedroom, rubWantsWine, rubBathNow, rubWineDue } from './massageweek';
import { eclipseNight } from './eclipse';

// Where she is between visits (docs/design/her.md, FNAF layer).
// You track her by sound; the headset muffles it (and costs your Zone to take off); after midnight she sleeps.

export function initApartment() {
  const n = N();
  n.apt = { room: 'living', activity: 'tv', t: rand(...ACT_BY_ID.tv.dur), moving: 0, soundT: 1,
    heard: 'living', heardWhat: 'TV', heardAt: 0, showerUsed: false, lastVisitEnd: 0, forceDoor: false,
    asleep: false, wake: 0, textSent: false, cued: false, calm: 0, forceKind: null };
  n.apt.dur = n.apt.t;
  // lean in's first chance (#77, week one 2b; O4: Monday): the night it comes in she starts on the couch with the TV, in the living
  // room where the lean reaches (stop 3), for a yoga's length, and no visit comes while that first stretch lasts (spec §6, chapter 3)
  if (isNewTonight('lean')) { const a = n.apt; a.t = a.dur = rand(...ACT_BY_ID.yoga.dur); a.calm = a.t; a.calmHard = true; }
}

/** Called by visits.ts when she leaves your door or walks past it. */
export function afterVisit() {
  const a = N().apt;
  a.lastVisitEnd = spendRudeDelay(N().threat);   // a rude answer: she leaves you alone a while longer (0.226.0)
  if (N().clock >= bedAt()) { goToBed(T.WAKE_AFTER_VISIT); return; }
  pickActivity();
}

/** The first Monday's allowance is over (#272): her routine starts. She picks her first activity, and her first visit is
 *  due T.TURN_FIRST_VISIT_SEC from now (the tutorial moves it: the guided visit, tutwatch). */
export function startRoutine() {
  const a = N().apt, vm = rules().visits;
  a.lastVisitEnd = N().threat - (T.DOOR_MAX_GAP_SEC / vm - T.TURN_FIRST_VISIT_SEC);
  pickActivity();
}

export const hearsApartment = () => !N().headset;
/** Hallway steps: also heard through the headset with Earplugs of Peace. */
export const hearsHallway = () => hearsApartment() || hasLife('earplugs');

function hear(room: Room, what: string, force = false) {
  const n = N();
  if (!force && !hearsApartment()) return;
  n.apt.heard = room; n.apt.heardWhat = what; n.apt.heardAt = n.threat;
}

function goToBed(wake = 0) {
  const n = N();
  const a = n.apt; a.dressing = false;
  const first = !a.asleep && a.activity !== 'sleep';
  a.activity = 'sleep'; a.room = 'bedroom'; a.asleep = true; a.wake = wake; a.textSent = false;
  n.noise = 0;   // asleep, what she hears fills her waking bar instead (#445): the row is blank
  a.t = 99999; a.moving = T.APT_MOVE_SEC; a.soundT = 1; a.cued = false;
  if (first || wake > 0) toast(first ? 'She went to bed.' : 'She went back to bed.', '#b98cff');
  if (first && on('goodnight')) goodnightText();   // Monday (O4): her goodnight text and her photo
}

function pickActivity() {
  const n = N();
  const a = n.apt;
  let id: ActivityId;
  if (rubWantsBedroom()) { a.activity = 'phone'; a.room = 'bedroom'; a.t = a.dur = rand(...ACT_BY_ID.phone.dur); a.moving = T.APT_MOVE_SEC; a.soundT = 0.5; a.cued = false; a.ajar = false; a.towelAsk = false; a.wineAt = -1; return; }   // Tuesday (#623): she goes and lies down
  if (towelBack()) { a.activity = 'bath'; a.room = 'bathroom'; a.t = a.dur = T.TOWEL_BACK_SEC; a.moving = T.APT_MOVE_SEC; a.soundT = 0.5; a.cued = false; a.ajar = false; a.rubWine = false; a.wineAt = -1; return; }   // back into the water (#630)
  a.dressing = readyNow(); if (a.dressing) { a.readyDue = false; a.activity = 'mask'; a.room = 'bathroom'; a.t = a.dur = rand(...ACT_BY_ID.bath.dur); a.moving = T.APT_MOVE_SEC; a.soundT = 0.5; a.cued = false; a.ajar = false; a.towelAsk = false; a.wineAt = -1; return; }   // the Eclipse (#633): she gets ready for their night, as long as a bath
  const bath = on('bath');   // the weekend: her shower is a bath (#88)
  if (!a.showerUsed && n.clock >= T.SHOWER_FROM && n.clock < bedAt() && chance(bath ? T.BATH_CHANCE : T.SHOWER_CHANCE) || !a.showerUsed && (rubBathNow() || towelBathNow())) {
    id = bath ? 'bath' : 'shower'; a.showerUsed = true;
  }
  else if (on('mask') && !a.maskUsed && n.clock >= bedAt() - T.MASK_BEFORE_BED_MIN && n.clock < bedAt()) { id = 'mask'; a.maskUsed = true; }   // getting ready for bed (#77)
  else {
    const w = (x: typeof ACTIVITIES[number]) => x.id === 'yoga' ? (on('lean') ? 1 : 0) : x.weight;   // yoga from Monday (lean in, #77; O4)
    const pool = ACTIVITIES.filter(x => w(x) > 0 && x.id !== a.activity);
    id = pool[weighted(pool.map(w))].id;
  }
  a.activity = id; a.room = ACT_BY_ID[id].room; a.t = a.dur = rand(...ACT_BY_ID[id].dur);
  a.moving = T.APT_MOVE_SEC; a.soundT = 0.5; a.cued = false;
  // her requests from the bathroom (#93, #88), decided as she goes in; the door ajar for her bath music
  a.ajar = id === 'bath' && chance(T.BATH_DOOR_AJAR);
  a.towelAsk = wet(id) && on('towelReq') && chance(T.TOWEL_CHANCE); towelPlan(id);   // the save's first one is the scene (#630)
  a.wineAt = id === 'bath' && on('wine') && chance(T.WINE_CHANCE) ? a.t - rand(...T.WINE_AT_SEC) : -1;
  a.rubWine = id === 'bath' && rubWantsWine(); if (a.rubWine) a.wineAt = a.t - T.RUB_WINE_SEC;
}

/** How much of your Noise reaches her, by room and what she is doing (never shown). Asleep: not used. */
export function hearing(): number {
  const a = N().apt;
  const room = a.moving > 0 ? 'hallway' : a.room;
  const ajar = a.activity === 'bath' && a.ajar && a.moving <= 0 ? T.BATH_AJAR_HEAR : 1;   // the bath's door ajar for her music
  return T.HEAR_DISTANCE[ROOM_DISTANCE[room]] * (a.moving > 0 ? 1 : T.HEAR_MASK[a.activity] ?? 1) * ajar * sealNoise();
}

/** The Eclipse's Sunday (#633): she is getting ready for their night at the mirror. Like the bath: no tease and no look at his door for a loud card meanwhile. */
export const herDressing = () => { const a = N().apt; return !!a.dressing && a.activity === 'mask'; };
/** What her `mask` slot is now: the routine at the mirror while she gets ready (#633), else the night's pick (0.259.0). __lnBed: the browser tests pick it. */
export const routineNow = (): 'mask' | 'mirror' => (N()?.apt.dressing ? 'mirror' : (globalThis as { __lnBed?: 'mask' | 'mirror' }).__lnBed ?? bedRoutine(S.g.day ?? 0, S.g.evening?.seed ?? 0));
/** Her activity's stage table (watching her H3): the activity, or the routine at the mirror on its nights (the `mask` slot). */
export function herStageSet(): string {
  const a = N().apt;
  if (a.activity === 'mask') return routineNow();
  if (a.activity === 'phone' && bedReads()) return 'read';
  return a.activity;
}
/** Tonight she reads in the bedroom instead of being on the phone (#581): the same slot, length and rules; only what is seen and heard differs. */
export const bedReads = () => ((globalThis as { __lnBedroom?: string }).__lnBedroom ?? bedroomPick(S.g.day ?? 0, S.g.evening?.seed ?? 0)) === 'read';
/** Her stage now (data/herStages.ts): from her timer, no dice. The end cue is the last index. */
export const herStage = () => { const a = N().apt; return herStageAt(herStageSet(), a.t, a.dur || a.t || 1); };
let stageKey = '', stageTick = 0;
/** Her stage's one-shot as each stage starts, and its tick now and then (H3): sound only, read from her timer, no dice. Every frame. */
export function herStageCues(dt: number) {
  const n = N(), a = n?.apt;
  if (!n || n.visit.stage !== 'idle' || n.lap || n.pre?.withHer || a.asleep || a.moving > 0) { stageKey = ''; return; }
  const set = herStageSet(), st = HER_STAGES[set];
  if (!st) { stageKey = ''; return; }
  const i = herStage(), key = `${set}:${i}:${a.dur}`;
  if (key !== stageKey) {
    const was = stageKey; stageKey = key; stageTick = 0;
    if (i < st.length && st[i].once && (was !== '' || i === 0)) sfx.herCue(st[i].once!, a.room);   // a stage he arrives in the middle of stays quiet
  }
  const tk = i < st.length ? st[i].tick : undefined;
  if (tk && (stageTick += dt) >= tk[1]) { stageTick = 0; sfx.herCue(tk[0], a.room); }
}

/** Her continuous sound right now (TV, kettle, shower) and how loud: null while she moves, visits or sleeps.
 *  The loop stops at the end cue, which takes over (credits, the kettle clicking off, the hair dryer). */
export function aptAmbience(): { cue: string; room: Room; level: number } | null {
  const n = N();
  const a = n.apt;
  if (!n || n.visit.stage !== 'idle' || n.lap || n.pre?.withHer || a.asleep || a.moving > 0 || a.cued) return null;
  const st = HER_STAGES[herStageSet()], i = herStage();   // her stage's own loop (H3); a stage without one is quiet (the shower's off, the toilet's)
  const cue = st ? (i < st.length ? st[i].loop ?? null : null) : ambienceFor(a.activity);
  if (!cue) return null;
  const level = a.activity === 'bath' ? (a.ajar ? 1 : 0.55) : 1;   // the kettle gets louder towards the boil; her bath music through the door, or ajar
  return { cue, room: a.room, level };
}

/** Returns true when she decides to come to your door (visits.ts starts the telegraph). */
export function updateApartment(dt: number): 'door' | 'wake' | null {
  const n = N();
  const a = n.apt;
  a.calm = Math.max(0, a.calm - dt);
  if (a.calm <= 0) a.calmHard = false;
  const quiet = noVisits(); if (rubQuiet()) { a.forceDoor = false; a.forceKind = null; }   // after his hands (#623), or he came to bed in time last night (#626: what she was coming for waits till 21:00): no visit for an hour
  if (n.pre?.withHer || n.herAsk) return null;   // you're bringing her something, or she waits for it: her routine waits (#93, #88)
  // the Noise rework (#445): full, she drops what she is doing and comes now (a hard calm, the Raid night's, holds; a soft one breaks)
  if (!a.asleep && noiseFull() && !a.calmHard && !quiet) { a.calm = 0; a.forceDoor = false; a.doorFrom = a.moving > 0 ? 'hallway' : a.room; a.moving = 0; a.room = 'hallway'; a.doorCause = 'full'; return 'door'; }
  if (a.moving > 0) {
    a.moving -= dt;
    a.soundT -= dt;
    if (a.soundT <= 0) { a.soundT = 0.5; sfx.step(0.15 * sealSteps()); hear('hallway', 'STEPS', hearsHallway()); }
    if (a.moving <= 0) { a.soundT = 0.3; sfx.aptStart(a.activity, a.room); if (a.passed) { a.passed = false; if (hearsApartment()) toast(FAKEOUT_LINE, '#a999bd'); } }
    return null;
  }
  const act = ACT_BY_ID[a.activity];
  a.soundT -= dt;
  if (a.soundT <= 0) {
    a.soundT = act.id === 'shower' ? 1.5 : act.id === 'sleep' ? 3 : 2.5;   // the bath's music: 2.5
    if (act.sound) { sfx.aptTick(act.id, a.room); hear(act.room, act.sound); }
  }

  if (a.asleep) return updateSleep(dt);

  const steady = wet(a.activity) || herDressing();   // getting ready takes as long as the bath would (#633)
  // past the mark she wraps up twice as fast (not in the shower or the bath: their length is what his thoughts promise)
  // the door seal: she gets up less often; the week's visits (#56): she gets through her things faster (not the shower)
  a.t -= dt * (noiseSoon() && !steady && !(a.calm > 0) ? 2 : 1) * sealPace() * (steady ? 1 : rules().visits / easeVisitTimer());
  // from the bathroom: "Babe, bring my wine?" partway into her bath, "Babe, towel!" as she gets out (#88, #93)
  if (a.activity === 'bath' && a.rubWine) { if (rubWantsWine(true) && n.clock < bedAt()) { if (a.t <= a.wineAt! && rubWineDue()) { a.rubWine = false; a.wineAt = -1; return null; } a.t = Math.max(a.t, T.RUB_BATH_HOLD_SEC); return null; } a.rubWine = false; a.wineAt = -1; }   // Saturday (#623): her wine, and his hands
  if (a.activity === 'bath' && (a.wineAt ?? -1) >= 0 && a.t <= a.wineAt! && askFree()) { a.wineAt = -1; startAsk('wine'); return null; }
  if (a.towelScene && a.towelAsk && a.t <= T.END_CUE_SEC && a.activity === 'bath') { const r = towelDue(); if (r === 'wait') { a.t = T.END_CUE_SEC; return null; } a.towelAsk = false; if (r === 'asked') return null; }   // #630
  if (wet(a.activity) && a.towelAsk && a.t <= T.END_CUE_SEC) { a.towelAsk = false; if (askFree()) { startAsk('towel'); return null; } }
  if (!a.cued && a.t <= T.END_CUE_SEC && act.end) {      // the tell: this activity is ending, she is about to move
    const read = herStageSet() === 'read';
    a.cued = true; sfx.endCue(read ? 'read' : act.id, a.room, n.clock >= T.COCOA_CLOCK); hear(act.room, read ? 'BOOK SHUT' : act.end);
  }
  // how often she comes is the week's (#56): x1 Monday to x1.6 Sunday; the gaps shrink and her odds grow with it
  const gap = n.threat - a.lastVisitEnd, vm = rules().visits / easeVisitTimer() * (S.g.owned.includes('lav') ? T.SHOP_LAV_VISITS : 1),   // the lavender diffuser (O8)
    minGap = T.DOOR_MIN_GAP_SEC / vm, maxGap = T.DOOR_MAX_GAP_SEC / vm;
  if (a.t > 0 && !(a.forceDoor && gap >= minGap)) return null;
  // past the mark at her end sound: she comes, whatever the coin, the 40 s and her bedtime (a calm holds her: only full breaks it)
  if (quiet || eclipseNight() && rubWantsBedroom()) { pickActivity(); return null; }   // before the Eclipse, the bedroom she still wants him in comes before a look at his door (#630)
  if (noiseSoon() && !(a.calm > 0)) { a.forceDoor = false; a.doorFrom = a.room; a.room = 'hallway'; a.doorCause = 'soon'; return 'door'; }
  if (n.clock >= bedAt()) {
    if (!n.walkby && moodZone(n.mood) === 'green') { n.walkby = true; a.forceKind = 'night'; a.doorFrom = a.room; a.room = 'hallway'; return 'door'; }   // good night, in your hoodie
    goToBed(); return null;
  }
  if (a.calm > 0 && !a.forceDoor) { pickActivity(); return null; }   // a pre-emptive action bought some quiet
  const p0 = (T.DOOR_BASE_CHANCE + (moodZone(n.mood) === 'red' ? T.DOOR_RED_CHANCE : 0)) * vm;   // her own visit: no Noise term (#445), no Tiredness term (F3, #485)
  let p = p0;
  if (gap > maxGap || a.forceDoor) p = 1;
  if (gap < minGap) p = 0;          // even a forced visit waits for the minimum gap
  if (chance(p)) { a.forceDoor = false; a.doorFrom = a.room; a.room = 'hallway'; a.doorCause = 'own'; return 'door'; }
  pickActivity();
  return null;
}

/** Asleep: what she hears fills her waking bar (systems/noise.ts, #445), which drains. First a text, then she gets up. */
function updateSleep(dt: number): 'wake' | null {
  const n = N();
  const a = n.apt;
  if (a.nap) {   // after the massage (#623): nothing wakes her; then she is up again, in the bedroom
    a.wake = 0; if (rubQuiet()) return null;
    a.nap = false; a.asleep = false; a.activity = 'phone'; a.room = 'bedroom'; a.t = a.dur = rand(...ACT_BY_ID.phone.dur); a.moving = 0; a.soundT = 0.3; a.cued = false; a.ajar = false; toast('She is up again.', '#b98cff'); return null;
  }
  a.wake = clamp(a.wake - T.WAKE_DECAY * dt, 0, T.WAKE_UP);
  if (a.wake >= T.WAKE_TEXT && !a.textSent) {
    if (spawnInterrupt('text')) {
      a.textSent = true;
      const photo = on('selfies') && maybeSelfie();   // her photo with it (#92)
      toast(photo ? '[Phone] Jessie sent a photo. "are you coming to bed?"' : '[Phone] Jessie: "are you coming to bed?"', '#b98cff');
    }
  }
  if (a.wake >= T.WAKE_UP) {
    a.asleep = false; a.activity = 'phone'; a.room = 'hallway';
    toast('You woke her up. She is coming.', '#ff8a80');
    hear('bedroom', 'AWAKE', true);
    return 'wake';
  }
  return null;
}

/** Reply to her bedtime text (no mini-game: one click). */
export function replyText(ok: boolean) {
  const n = N();
  const a = n.apt;
  if (ok) {
    a.wake = clamp(a.wake + T.TEXT_REPLY_WAKE, 0, T.WAKE_UP); addMood(T.TEXT_REPLY_MOOD);
    toast('[Phone] You: "Five more minutes, love." She dozes off.', '#6fcf7f'); sfx.good();
    addGoodwill(T.GOODWILL_TEXT, 'answered her text');
  } else {
    a.wake = clamp(a.wake + T.TEXT_IGNORE_WAKE, 0, T.WAKE_UP); addMood(T.TEXT_IGNORE_MOOD, 'textIgnored');
    a.textSent = false;
    toast('You left her on read. She is wide awake now.', '#ff8a80'); sfx.bad();
  }
}

/** A device sent her (the Home app, #57): she walks to that room, sees to it for a moment, then back to her things. */
export function sendHerTo(room: Room, what: string, sec = T.CHECK_SEC) {
  const a = N().apt;
  a.room = room; a.activity = ROOM_ACTIVITY[room]; a.t = a.dur = sec + T.APT_MOVE_SEC; a.moving = T.APT_MOVE_SEC; a.cued = false; a.soundT = 0.3;
  hear(room, what);
}

/** Mom's failed call: she gets a call and heads your way soon. */
export function sendHerSoon() { const a = N().apt; if (a.asleep) return; a.forceDoor = true; a.t = Math.min(a.t, 3); }

export function toggleHeadset() {
  const n = N();
  n.headset = !n.headset;
  if (n.headset) tutDid('headset');   // found it alone: banked, never shown (#49, #194)
  if (!n.headset && n.zone > 0) toast('[You] Headset off: Zone lost.', '#ff9a4d');
  setHeadset(n.headset);
  sfx.click();
}

