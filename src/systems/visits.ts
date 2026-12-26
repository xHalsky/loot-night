import { plog } from './plog';
import { fakeOk, fakeStart } from './fakeouts';
import { awayNow, cueAge } from './plogwatch';
import { q4Look, q4Up } from './q4';
import { herLook, stepsFor, wearing } from './wardrobe';
import type { Feet } from '../ui/her';
import { sitDown, updateLapSit, lapSitEnd } from './lapsit';
import { updateAsks } from './asks';
import { herAskBegin, herTyping, updateHerTy, CUDDLE_LINE } from './herType';
import { updateSelfies } from './selfies';
import { wet, ROOM_DISTANCE } from '../data/apartment';
import { eyesBusy } from './eyes';
import { realLifeFree } from './reallife';
import { bedAt } from './week';
import { endNight } from './night';
import { rules, on } from './week';
import { T } from '../config/tuning';
import { S, N, type VisitKind } from '../core/state';
import { chance, pick, weighted, rand } from '../core/rng';
import { addMood, moodZone, moodTxt } from './meters';
import { toastAs, say, readSec } from '../core/fx';
import { DOOR_FIRST } from '../data/doorLines';
const toast = toastAs('HER');   // feed tag (#49)
import { sfx, ambience } from '../ui/audio';
import { PEEK_PASS, CHAT_QS } from '../data/content';
import { caughtShotFor, visitVerdict } from './caughtShot';
import { applyAnswer, answerHold, SWEET, RUDE, SILENT, type AnswerKind } from './answers';
import { quipRoll, startQuip, updateQuip } from './asides';
import { updatePromises } from './promises';
import { maybeLap } from './lap';
import { maxHp } from './stats';
import { turnHolds } from './turn';
import { updateApartment, afterVisit, herDressing, sendHerSoon, hearsApartment, hearsHallway, initApartment, aptAmbience, herStageCues } from './apartment';
import { hasLife } from './affixes';
import { startCuddle } from './cuddle';
import { sealSteps } from './home';
import { addBuff } from './curios';
import { addGoodwill, lookGoodwill, lookGained, tryForgive } from './goodwill';
import { tut } from './tutorial';
import { boysSay } from './boys';
import { eclipseNow } from './eclipse';
import { noVisits } from './bedNight';
import { timeStands } from './standstill';

// Her visits (docs/design/her.md). Her movements between visits come from apartment.ts.
// Each visit type asks for a different answer:
//   Peek:   she checks the screen. Excel + Looks busy 60.
//   Snack:  she brings food and never looks at the screen; she checks the desk for Monster cans.
//   Chat:   she checks the screen, wants the headset off, then asks 3 things while you stay on Excel.
//   Cuddle: no check. She asks you to come over; yes = a cuddle minigame, "one sec" = a sulk.
const FAR = T.TELEGRAPH_SEC.far - T.TELEGRAPH_SEC.hall;
const HALL = T.TELEGRAPH_SEC.hall - T.TELEGRAPH_SEC.handle;
const HANDLE = T.TELEGRAPH_SEC.handle;
let stepTimer = 0, cueTimer = 0;

export function initVisits() {
  const v = N().visit;
  v.stage = 'idle'; v.checked = false; v.result = ''; v.kind = 'peek'; v.chat = null;
  initApartment();
  N().apt.lastVisitEnd = -(T.DOOR_MAX_GAP_SEC / rules().visits - T.VISIT_FIRST_DELAY_SEC);   // her first visit comes VISIT_FIRST_DELAY_SEC in at the latest
  // the night's first chance (the week, #56): her first visit is tonight's new type, early, and safe
  const f = rules().first;
  if (f && on(f)) { N().apt.forceKind = f as VisitKind; N().firstSafe = f; }
}

export function endVisit() {
  const n = N();
  const v = n.visit;
  if (v.stage === 'in') sfx.doorClose();      // she pulls the door shut behind her
  if (v.stage === 'in' && v.checked && ['pass', 'chatGood', 'chatMeh', 'chatBad', 'quipDone'].includes(v.result) && !v.letoff && !noCheck()) visitVerdict('safe');   // she looked, she believed it: the eye shuts (in the Eclipse she doesn't look)
  if (v.stage === 'in' && !v.fake) n.lastVisitKind = v.kind;   // no aside on the visit right after a chat visit (0.228.0)
  v.stage = 'idle'; v.checked = false; v.chat = null; v.quip = null; v.minStay = 0; v.inAge = 0;   // V1
  n.cansHidden = false;                       // you pull the cans back out
  afterVisit();
}

/** Draws the next visit type from what she was doing (T.VISIT_BIAS), so listening predicts it.
 *  VISIT_RANDOM of the time the bias is ignored and the flat table is used instead.
 *  Cuddle only while she is happy (green). Woken visits are always Peeks. */
export function pickKind(from: string, woken = false, green = moodZone(N().mood) === 'green', roll = Math.random()): VisitKind {
  if (woken) return 'peek';
  const table0 = roll < T.VISIT_RANDOM || !T.VISIT_BIAS[from] ? T.VISIT_FLAT : T.VISIT_BIAS[from];
  const table = wearing('fury') ? { ...table0, peek: (table0.peek ?? 0) * T.GIFT_FURY_PEEK || T.GIFT_FURY_PEEK - 1 } : table0;   // the Goblin Fury tee (#91): she peeks more
  const kinds = Object.keys(table).filter(k => on(k) && (k !== 'cuddle' || green)) as VisitKind[];   // the week (#56): chat from Tuesday, cuddle Thursday
  if (!kinds.length) return 'peek';
  return kinds[weighted(kinds.map(k => table[k]))];
}

/** The Eclipse (E2, #535): no visit that sets out or stands at the door while it runs checks the screen or catches; it costs time, and Mood as built. */
const noCheck = () => !!N().visit.ecl || eclipseNow();
/** A visit that would check the screen, during the Eclipse: she comes for something else (T.ECL_SWAP; a cuddle only while she's happy). */
function eclipseKind(): VisitKind {
  const kinds = Object.keys(T.ECL_SWAP).filter(k => on(k) && (k !== 'cuddle' || moodZone(N().mood) === 'green')) as VisitKind[];
  return kinds[weighted(kinds.map(k => T.ECL_SWAP[k]))];
}

export function startVisit(woken = false, kind?: VisitKind) {
  const v = N().visit;
  if (v.stage !== 'idle') return;
  tut('steps');
  N().apt.passed = false;
  v.cause = woken || kind ? 'own' : N().apt.doorCause ?? 'own'; N().apt.doorCause = undefined;   // why she came (#445)
  v.stage = 'far'; v.t = FAR; v.fake = !woken && !kind && !N().apt.forceKind && v.cause === 'own' && chance(T.FAKEOUT_CHANCE); v.checked = false; v.result = ''; v.chat = null; v.woke = woken;   // she heard you: never a fake-out
  if (!v.fake) boysSay('herVisit');   // the boys' chat (#109)
  v.letoff = false; v.bed = false; v.pic = undefined; v.picOff = false; v.looked = 0; v.gw = 0; v.gwFull = undefined; v.esc = false; v.fakeout = undefined; v.ask = undefined; v.lapSit = false; v.quip = null; v.quipTried = []; v.sealAsk = false;
  v.from = woken ? 'sleep' : N().apt.activity;
  { const ap = N().apt; v.room = woken ? 'bedroom' : ap.doorFrom ?? (ap.moving > 0 ? 'hallway' : ap.room); ap.doorFrom = undefined; v.near = ROOM_DISTANCE[v.room] === 'next'; }   // where she set out from (H2)
  v.kind = kind ?? N().apt.forceKind ?? pickKind(v.from, woken);   // a pre-emptive action can set the type
  v.ecl = eclipseNow(); if (v.ecl && v.kind === 'peek') v.kind = eclipseKind();   // E2 (#535)
  v.tea = !kind && N().apt.promise === 'tea' && v.kind === 'snack';   // a promised tea (0.229.0)
  if (!kind) { N().apt.forceKind = null; N().apt.promise = null; }
  if (v.kind === 'night') v.from = 'night';   // the hoodie outfit
  v.feet = herLook(v.from ?? 'tv').feet;   // what's on her feet: her footsteps (#90)
  if (v.near && T.NEAR_SKIPS_FAR && v.kind !== 'tease') { if (v.fake) { v.stage = 'passing'; v.t = 2; } else { v.stage = 'hall'; v.t = HALL; } }   // near (H2): no far stage; a fake-out walks past in the hall
  const st = stepsFor(v.feet as Feet); if (st.early) v.t += st.early;   // slippers: heard earlier
  if ((N().sharpEars ?? 0) > 0) v.t += T.TRICK_EARS_EARLY;   // Sharp ears (#399, the Trick pour's GULP): heard earlier too
  v.safe = !woken && !!N().firstSafe && v.kind === N().firstSafe; if (v.safe) N().firstSafe = '';
  v.lean = v.kind === 'peek' && !woken && !v.fake && moodZone(N().mood) === 'green' && chance(T.LEAN_CHANCE);
  v.lapSit = v.kind === 'chat' && !woken && !v.fake && on('lapSit') && S.g.goodwill >= T.LAP_GOODWILL;   // the lap sit (#86): she hums as for a chat
  if (v.kind === 'tease') {   // she wants you (#85): no footsteps, her soft call, then the doorway
    const n = N(); v.t = T.TEASE_CALL_SEC; v.fake = false; v.safe = false; v.lean = false;
    n.apt.heard = 'hallway'; n.apt.heardWhat = 'BABE?'; n.apt.heardAt = n.threat; sfx.babe(0);
    return;
  }
  if (v.kind === 'snack' && !v.fake && on('fuel') && hasLife('cans') && !N().cansHidden) { N().cansHidden = true; toast('Plates clinking. Your cans slide under the desk by themselves.', '#ff7ab8'); }
}
export const visitSooner = () => sendHerSoon();
export const triggerVisitNow = (kind?: VisitKind) => startVisit(false, kind);
/** She saw you leaning in (watching her H4, A): a peek from the room she's in (near or far), never a fake-out, never only a look. False: she isn't coming (Monday's first hour, #587). */
export function spottedVisit(): boolean {
  const v = N().visit;
  if (v.stage !== 'idle' || turnHolds() || noVisits()) return false;
  startVisit(false, 'peek');
  if (v.stage === 'idle') return false;
  v.cause = 'spotted'; v.lean = false; v.fake = false; return true;
}

/** She saw you at the door's crack from the hallway (#593; Paweł, 2026-12-24): it costs her visit and nothing else. She comes to check, whatever she was coming for, with the
 *  hallway's normal warning; already in the hallway she never comes sooner, and there is always time for a switch begun now. The goodnight and a visit in the Eclipse stay what they
 *  are (they don't check). False: she isn't coming (Monday's first hour). */
export function spottedInHall(): boolean {
  const v = N().visit;
  if (v.stage === 'idle') return spottedVisit();
  if (v.kind !== 'night' && !noCheck()) { v.kind = 'peek'; v.lapSit = false; v.tea = false; }
  v.cause = 'spotted'; v.lean = false; v.fake = false;
  if (v.stage === 'far' || v.stage === 'passing') { v.stage = 'hall'; v.t = HALL; }
  else if (v.stage === 'hall') v.t = Math.max(v.t, T.ALT_TAB_LAG_SEC + T.PEEK_SEEN_SPARE_SEC - HANDLE);
  return true;
}

/** Footstep tempo and the hallway cue sound per visit type. */
function telegraphSounds(dt: number) {
  const n = N();
  const v = n.visit;
  stepTimer -= dt;
  const slow = (v.kind === 'cuddle' || v.kind === 'night') && v.stage !== 'passing';
  const st = stepsFor((v.feet ?? 'bare') as Feet), quiet = st.from === 'never' || (st.from === 'hall' && v.stage === 'far');   // socks: not yet; fluffy socks: never (#90, #91)
  if (quiet) return;
  if (stepTimer <= 0) {
    stepTimer = slow ? 0.8 : 0.45;
    const loud = (v.stage === 'hall' ? 0.7 : v.stage === 'passing' ? 0.25 : 0.35) * (slow ? 0.6 : 1);
    sfx.step(loud * sealSteps() * st.vol * ((n.sharpEars ?? 0) > 0 ? T.TRICK_EARS_VOL : 1));   // Sharp ears (#399): louder   // the door seal muffles her steps too; slippers louder, socks quieter
    if (n.headset && hasLife('earplugs')) sfx.stepClear(loud);   // Earplugs of Peace: the steps come through the headset
    if (hearsHallway()) { n.apt.heard = 'hallway'; n.apt.heardWhat = 'STEPS'; n.apt.heardAt = n.threat; }
  }
  if (v.stage !== 'hall' && v.stage !== 'far') return;
  cueTimer -= dt;
  if (cueTimer <= 0 && !v.fake) {
    cueTimer = v.kind === 'chat' ? 1.1 : 0.9;
    if (v.kind === 'snack') sfx.plates();
    if (v.kind === 'chat') sfx.hum();
  }
}

export function updateVisits(dt: number) {
  const n = N();
  const v = n.visit;
  n.scare = Math.max(0, n.scare - dt);
  if (n.sharpEars && !timeStands()) n.sharpEars = Math.max(0, n.sharpEars - dt);   // Sharp ears (#399): real seconds, like her visits
  const amb = aptAmbience();
  const still = timeStands() && !turnHolds();   // he looks at the town (#644): her routine waits, and so does its sound (the first Monday's hour keeps her TV)
  ambience(still ? null : amb?.cue ?? null, amb?.room, amb?.level);   // her TV, kettle or shower, while she is at it
  if (timeStands()) return;
  herStageCues(dt);                  // her stage's sound as each starts (H3)
  updatePromises();                  // "Ten minutes, promise" comes due (0.229.0)
  if (n.lap) return;                 // she is leaning in: the apartment waits
  updateAsks(dt);                    // her requests from the bathroom (#93, #88)
  updateHerTy(dt);                   // her question typing into her window (0.264.0)
  updateSelfies(dt);                 // her photos: 60 s to open one (#92)
  if (n.turn?.guide && v.stage === 'idle') n.turn.guide = false;   // the guided first visit is over
  if (turnHolds()) return;           // the first Monday's allowance and turn (#272): her TV, nothing else of hers until her routine starts
  if (v.stage === 'idle') {
    const tz = teaseDue(dt);   // her tease, or come to bed (#85, #89): one demand at a time, like the rest of her
    if (tz) { startVisit(false, 'tease'); if (tz === 'bed') { v.bed = true; v.from = 'night'; n.apt.asleep = false; n.apt.wake = 0; n.apt.heardWhat = 'BABE?'; } return; }
    const r = updateApartment(dt);
    if (r) startVisit(r === 'wake');
    return;
  }
  if (v.stage === 'hall' || v.stage === 'handle' || v.stage === 'in') n.noise = 0;   // she reached your door: she checked, the slate is clean (#445)
  if (v.kind === 'tease') { updateTease(dt); return; }
  if (v.stage === 'far' || v.stage === 'hall' || v.stage === 'passing') telegraphSounds(dt);
  if (v.stage === 'in' && n.game?.kind === 'cuddle') return;     // you are cuddling: the visit waits for it
  // looking busy (#55, 4.5): she watches you work in Excel; busy, she leaves sooner; idle, she waits and asks
  const look = v.stage === 'in' && v.checked && v.result === 'pass' && q4Up() ? (n.turn?.guide ? Math.max(1, q4Look()) : q4Look()) : 1;   // the first Monday's guided visit never waits for him to look busy (#272)
  if (look !== 1 || v.stage !== 'in') n.q4.asked = look === 0 && !n.turn?.guide;
  if (v.result === 'pass' && n.q4.asked && quipRoll('idle')) startQuip('idle');   // you sat idle in Excel: she asks about it (0.228.0)
  if (!(v.stage === 'in' && herTyping())) v.t -= dt * look;   // her question is typing: her time waits (0.264.0)
  if (v.stage === 'in') v.inAge = (v.inAge ?? 0) + dt;   // V1: real time, never hurried by Excel's look
  if (v.stage === 'in') { updateIn(dt); if (v.t > 0) return; }
  if (v.t > 0) return;
  if (v.stage === 'in' && (v.result === 'pass' || v.result === 'caught') && (v.inAge ?? 0) < (v.minStay ?? 0)) return;   // V1: she stays until her lines can be read
  switch (v.stage) {
    case 'far':
      if (v.fake) { v.stage = 'passing'; v.t = 2; } else { v.stage = 'hall'; v.t = HALL; }
      break;
    case 'passing': if (hearsApartment()) { Math.random(); n.apt.passed = true; } endVisit(); break;   // the line comes once she is in the room she goes to (#551; the old pick's draw is kept)
    case 'hall': v.stage = 'handle'; v.t = HANDLE; sfx.handle(); break;
    case 'handle': v.stage = 'in'; v.t = T.VISIT_IN_SEC; v.checked = false; sfx.door(); n.peekCaught = false;   // peekCaught: view only (0.241.0)
      v.inAge = 0; v.minStay = 0; v.heard = '';   // V1
      if (v.kind === 'peek' && !v.woke && !v.lean && !v.ask) { v.heard = doorFirst(v.cause ?? 'own'); say(v.heard); }   // N4 (#448): her first line names why she came
      break;
    case 'in': leave(); break;
  }
}

const doorN = { soon: 0, full: 0, own: 0, spotted: 0 };
/** Her first line at your door by why she came (N4): walks its pool in order, so never the same twice in a row; no dice. */
export function doorFirst(cause: 'soon' | 'full' | 'own' | 'spotted'): string {
  const pool = DOOR_FIRST[cause];
  return pool[doorN[cause]++ % pool.length];
}

/** What happens while she stands in the doorway. */
function updateIn(dt: number) {
  const n = N();
  const v = n.visit;
  if (!v.checked) {
    v.checked = true;
    if (n.seal) {   // the seal's hit stays; on a roll she asks about it as an aside once she has believed the screen (0.228.0)
      addMood(T.SEAL_SEEN_MOOD, 'seal');
      if (quipRoll('seal')) { v.sealAsk = true; toast(`She frowns at the seal on your door. ${moodTxt(T.SEAL_SEEN_MOOD)}.`, '#ffb07a'); }
      else toast(`"Why is your door sealed? What are you doing in there?" ${moodTxt(T.SEAL_SEEN_MOOD)}.`, '#ffb07a');
    }
    if (n.pre?.away) { emptyChair(); return; }
    if (v.lean) lookOnly();
    else if (v.kind === 'snack') snackArrive();
    else if (v.kind === 'cuddle') { v.result = 'ask'; v.t = T.CUDDLE_ASK_SEC; sfx.kiss(); herAskBegin(CUDDLE_LINE); }
    else if (v.kind === 'night') walkBy();
    else if (v.lapSit) sitDown();   // on your lap (#86): no check, KEEP PLAYING
    else check();
    return;
  }
  // Switching back to the game while she still watches (Peek, Chat) gets you caught.
  if ((v.result === 'pass' || v.result === 'chat' || (v.result === 'quip' && v.quip?.ctx !== 'walkby')) && !noCheck() && n.monitor === 'rpg' && n.monitorOff <= 0) { v.result = 'caught'; v.chat = null; v.quip = null; v.t = T.VISIT_IN_SEC; caught('back'); return; }
  if (v.result === 'quip') { updateQuip(dt); return; }   // her aside: she waits for an answer, then goes (0.228.0)
  if (v.result === 'lap') { updateLapSit(dt); return; }
  if (v.result === 'chat' && v.chat) {
    const c = v.chat;
    v.t = Math.max(v.t, 1);   // she stays in the doorway while she talks (chatNext sets when she goes)
    if (c.react) { c.react.t -= dt; if (c.react.t <= 0) chatNext(); }   // her reaction to his answer, held per the table
    else if (!herTyping()) { c.t -= dt; if (c.t <= 0) chatAnswer(SILENT, true); }          // her bar ran out: silence (0.226.0; was meh)
  }
}

/** Leaves the doorway; timeouts of open prompts resolve here. */
function leave() {
  const n = N();
  const v = n.visit;
  if (v.result === 'offer') { addMood(T.SNACK_IGNORE_MOOD, 'plate'); toast(v.tea ? '"Fine. I\'ll drink it." She takes the mug back.' : '"Fine. More for me." She takes the plate back.', '#ffb07a'); }
  if (v.result === 'ask') { cuddleAnswer(false); return; }
  if (v.result === 'lap') { lapSitEnd(); return; }   // LAP_SIT_SEC: she gets up
  if ((v.result === 'pass' || v.result === 'chatGood') && maybeLap()) { afterVisit(); v.stage = 'idle'; v.checked = false; n.cansHidden = false; return; }
  endVisit();
}

/** Is a tease due now (#85), or "come to bed" (#89)? Her odds run while she is up and real life is free, x3 at the
 *  worst moments (a boss wind-up, a legendary on the floor). Come to bed: once, after 01:00, from her bed. */
function teaseDue(dt: number): 'tease' | 'bed' | null {
  const n = N(), tz = n.tease, a = n.apt;
  if (!realLifeFree(true) || S.g.realLifeOff || n.herAsk) return null;   // one demand at a time, but a boss wind-up is fair game
  if (on('comeToBed') && !tz.bedDone && a.asleep && n.clock >= Math.max(tz.bedAt, T.BEDTIME)) { tz.bedDone = true; return 'bed'; }
  if (!(on('tease') || wearing('cathoodie')) || tz.left <= 0 || a.asleep || wet(a.activity) || herDressing() || a.moving > 0 || n.clock >= bedAt()) return null;
  const hot = n.enemies.some(e => (e.wind ?? 0) > 0 && e.hp > 0) || n.floorLoot.some(l => l.entry.kind === 'item' && l.entry.item.rarity === 'legendary');
  if (noVisits()) return null;   // after his hands (#623)
  if (n.threat < tz.next - (hot ? T.TEASE_HOT_EARLY_SEC : 0)) return null;   // due, or early for the worst moment
  tz.left--; tz.next = n.threat + rand(...T.TEASE_GAP_SEC);
  return 'tease';
}

/** The tease in your doorway (#85): look at her (the pointer on the webcam, the game on screen) and Goodwill fills; 3 s
 *  of looking and she's happy. Ignored, she asks once more, then leaves pouting. Never a catch: she knows you're
 *  gaming. Come to bed (#89) is the same, stronger, and Coming, babe ends the night. */
function updateTease(dt: number) {
  const n = N(), v = n.visit;
  if (v.beat) return;   // the drop beat's (E4, #537): systems/beat.ts runs her
  v.t -= dt;
  if (v.stage === 'far') { if (v.t <= 0) { v.stage = 'in'; v.t = T.TEASE_SEC; v.checked = true; sfx.door(); n.peekCaught = false; } return; }
  if (v.stage !== 'in') { endTease(); return; }
  if (v.result) { if (v.t <= 0) endTease(); return; }   // kissed or pouting: she goes
  if (eyesBusy()) {
    if (v.pic != null && !v.picOff && (v.pic += dt) < T.BED_PIC_SEC) { v.t += dt; return; }   // her big picture (#603): the look waits while he takes it in; what it gives and when she asks again stay as built
    const gw = T.TEASE_GOODWILL_PER_SEC * dt * (v.bed ? T.BED_TEASE_GOODWILL_MULT : 1) * (wearing('cathoodie') ? T.GIFT_CAT_GOODWILL : 1);
    lookGoodwill(gw);
    v.looked = (v.looked ?? 0) + dt;
    if (v.bed && v.pic == null && v.looked >= T.BED_PIC_AT && bedPic()) v.pic = 0;
    if (v.looked >= T.TEASE_LOOK_SEC) {
      v.result = 'kissed'; v.t = 1.8; sfx.kiss();
      if (v.fakeout === 'peek') { v.fakeout = 'jump'; n.say = []; }   // the fakeout D (#527): she jumps into the doorway; her old line goes, so "Made you look." comes with the jump
      toast(`${v.fakeout === 'jump' ? '"Made you look."' : v.bed ? 'She smiles, half asleep. "Don\'t be long."' : 'She blows you a kiss. "Ok. Go play."'}${lookGained() ? ` Goodwill +${lookGained()}.` : ''}`, '#ff9ab8');
    }
    return;
  }
  if (v.t > 0) return;
  if (!v.esc) { if (!v.bed && fakeOk('D')) { v.fakeout = 'peek'; fakeStart('D'); }   // the fakeout D (#527): D1 instead of the escalation pose
    v.esc = true; v.t = T.TEASE_ESCALATE_SEC; sfx.hum(); toast(v.bed ? '"Babe... come to bed."' : '"Baaabe."', '#ff9ab8'); return; }
  const m = Math.round(T.TEASE_IGNORE_MOOD * (v.bed ? T.BED_TEASE_MOOD_MULT : 1));
  addMood(m, 'teaseIgnored'); v.result = 'pout'; v.t = 1.5;
  toast(`${v.bed ? '"Fine. Goodnight."' : '"Fine. Enjoy your elves."'} ${moodTxt(m)}.`, '#ffb07a');
}
function endTease() {
  const n = N(), bed = n.visit.bed;
  endVisit();
  if (bed) { n.apt.asleep = true; n.apt.wake = 0; }   // back to bed
}
let bedPic = () => false;
/** The browser: come to bed's big picture is in the build and may come (#603; the sims and a release without it: never, and the visit is as it was). */
export const setBedPic = (f: () => boolean) => { bedPic = f; };
/** The picture is over the screen: he is looking at her, wherever his pointer is. */
export const bedPicUp = (): boolean => { const v = S.g.night?.visit; return !!v && v.stage === 'in' && v.kind === 'tease' && !!v.bed && v.pic != null && !v.picOff && v.result !== 'pout'; };
/** A press beside the answer, or Esc: the picture goes, she still stands in the doorway. */
export function bedPicClose() { if (bedPicUp()) N().visit.picOff = true; }
/** Coming, babe (#89): the night ends like Sleep, in bed with her: the green morning whatever her Mood. */
/** "Coming, babe" is on offer now. */
export const bedOffered = () => { const v = N().visit; return v.kind === 'tease' && !!v.bed && v.stage === 'in' && !v.result; };
export function comingBabe() {
  if (!bedOffered()) return;
  endNight('sleep', true, true);
}

/** She comes in while you are out of the room: the screen speaks for you. */
function emptyChair() {
  const v = N().visit;
  if (noCheck() && !screenPasses()) { v.result = 'look'; toast('She finds your chair empty. She waits a moment, then goes.', '#ff9ab8'); return; }   // E2 (#535)
  if (screenPasses()) { v.result = 'pass'; toast('She finds your chair empty. Excel is open. "Hm. Working, I guess."', '#6fcf7f'); return; }
  v.result = 'caught'; toast('She finds your chair empty, and the game running.', '#ff8a80'); caught('away');
}


/** Green Mood at bedtime: she stops at your door in your gaming hoodie on her way to bed. No check. */
function walkBy() {
  const v = N().visit;
  v.result = 'night'; v.t = T.WALKBY_SEC;
  addMood(T.WALKBY_MOOD);
  sfx.kiss();
  if (on('quip')) { toast('She stops at your door.', '#ff9ab8'); startQuip('walkby'); return; }   // she always asks (0.228.0): answer from the game, no check
  toast('"Night, babe." "Don\'t stay up too late."', '#ff9ab8');
}

/** She just leans on the door frame and looks at you: no check, a little warmth. */
function lookOnly() {
  const v = N().visit;
  v.result = 'look';
  addMood(T.LEAN_MOOD);
  addGoodwill(T.GOODWILL_LEAN, 'she just wanted to look at you');
  toast(pick(['She leans on the door frame, barefoot, watching you. "Nothing. Carry on."', '"Just checking on my nerd." She smiles and stays a moment.', 'She leans in the doorway, rubbing one foot against her calf. "...Hi."']), '#ff9ab8');
}

const screenPasses = () => { const n = N(); return n.monitorOff > 0 || n.monitor === 'excel'; };   // Excel on screen = pass

/** Peek and Chat: she looks at the screen. */
function check() {
  const n = N();
  const v = n.visit;
  if (noCheck() && v.kind === 'peek') { lookOnly(); return; }   // E2 (#535): she set out before the Eclipse, she's here during it: she only looks at him
  if (!noCheck() && !screenPasses()) { v.result = 'caught'; caught(n.switching?.to === 'excel' ? 'lag' : 'missed'); return; }
  if (v.kind === 'chat') {   // the headset no longer ends it (0.226.0): she is muffled, each question left unanswered is silence
    const order = CHAT_QS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, T.CHAT_QUESTIONS);
    v.chat = { order, asked: 0, good: 0, bad: 0, t: T.CHAT_ASK_SEC, line: `"${CHAT_QS[order[0]].q}"`, last: -1 };
    v.result = 'chat'; v.t = T.CHAT_ASK_SEC + 1; herAskBegin(v.chat.line);
    return;
  }
  v.result = 'pass'; boysSay('cleanTab');   // the boys' chat (#109)
  addMood(T.PEEK_PASS_MOOD);
  const line = pick(PEEK_PASS), first = n.turn && !n.turn.peeked;   // the first Monday's first visit (#272): she checks on the lie
  if (first) { n.turn!.peeked = true; n.turn!.guide = true; }
  const ask = v.sealAsk ? 'seal' : quipRoll('peek') ? 'peek' : null;   // an aside (0.228.0): the seal's, or a peek's on its own roll
  toast(`Clear. Back to the game.${ask ? '' : ' ' + (first ? '"Working hard? Cute."' : line)}`, '#6fcf7f'); sfx.good();
  stayToRead(ask ? '' : first ? '"Working hard? Cute."' : line);
  if (ask) startQuip(ask);
}

// ---------- Snack run ----------
export const cansInSight = () => { const n = N(); return n.game?.kind === 'monster' || (on('fuel') && S.g.monsters > 0 && !n.cansHidden); };   // before Thursday (#56) there are no cans to find

function snackArrive() {
  const n = N();
  const v = n.visit;
  if (cansInSight() && v.safe) {   // the night's first chance (#56): she only points at them
    v.safe = false;
    toast('"Are those cans? Again?" She lets it go. Once.', '#ff9ab8');
  } else if (cansInSight()) {
    v.result = 'snackFail';
    addMood(T.SNACK_FAIL_MOOD, 'cans');
    if (S.g.monsters > 0) S.g.monsters--;
    toast(`"Another one?! I am taking this." She confiscates a can. ${moodTxt(T.SNACK_FAIL_MOOD)}.`, '#ff8a80'); sfx.bad();
    return;
  }
  v.result = 'offer'; v.t = T.SNACK_TAKE_SEC;
  if (v.tea) { toast('"Your tea." She holds out a mug.', '#ff9ab8'); return; }   // the promised tea (0.229.0)
  toast('"Made you a plate. Hang on, Mom\'s texting."', '#ff9ab8');   // T5 (3.1): the phone in her hand is why she isn't looking at your screen
}

/** The plate (or the mug) can be taken now. */
export const plateOffered = () => { const v = N().visit; return v.stage === 'in' && v.result === 'offer'; };
export function takePlate() {
  const n = N();
  const v = n.visit;
  if (!plateOffered()) return;
  v.result = 'snackOk'; v.t = 1.4;
  addMood(T.SNACK_PASS_MOOD);
  if (v.tea) { n.tired = Math.max(0, n.tired - T.TEA_TIRED); toast(`Tea. Warm. Tiredness -${T.TEA_TIRED}.`, '#6fcf7f'); sfx.heal(); return; }   // the promised tea (0.229.0)
  S.g.heroes.forEach(h => { if (!h.downed) h.hp = Math.min(maxHp(h), h.hp + Math.round(maxHp(h) * T.SNACK_HEAL)); });
  toast(`Sandwich! Party healed ${Math.round(T.SNACK_HEAL * 100)}%. "Eat, nerd."`, '#6fcf7f'); sfx.heal();
}

/** Click the Monster cans during a visit's footsteps: shove them under the desk. */
/** What [G] does now: she is on her way and the cans stand there, it hides them; else it goes for a drink; null while his hands are busy. */
export function gKey(): 'hide' | 'drink' | null {
  const n = N(); if (!on('fuel')) return null;   // not its night yet (#56)
  if (!['idle', 'passing', 'in'].includes(n.visit.stage) && S.g.monsters > 0 && !n.cansHidden) return 'hide';
  return n.pre ? null : 'drink';
}
export function hideCans() {
  const n = N();
  if (n.visit.stage === 'idle' || n.cansHidden) return false;
  n.cansHidden = true; sfx.click();
  return true;
}

// ---------- Chat ----------
/** kind: 0 sweet, 1 meh, 2 rude, 3 silence (her bar ran out). Each answer is the table's (systems/answers.ts), applied now:
 *  sweet, she stays a bit before the next question; meh, the next after a beat; rude ends the chat (no more questions, so
 *  no silence cost); silence, the next follows. Goodwill for the whole talk: 2 or more sweet. */
/** Her question waits for an answer. */
export const chatOpen = () => { const v = N().visit; return v.result === 'chat' && !!v.chat && !v.chat.react; };
export function chatAnswer(kind: number, timeout = false) {
  const n = N();
  const v = n.visit;
  const c = v.chat;
  if (!c || !chatOpen()) return;
  const k = (timeout ? SILENT : kind) as AnswerKind;
  c.last = k;
  if (k === SWEET) c.good++; else if (k === RUDE) c.bad++;
  const line = applyAnswer(k, 'chat', c.asked);
  c.asked++;
  c.react = { line: `"${line}"`, t: answerHold(k, line), end: k === RUDE || c.asked >= T.CHAT_QUESTIONS };   // V1: long enough to read
}
/** Her reaction is over: the next question, or she goes. */
function chatNext() {
  const n = N(), v = n.visit, c = v.chat!;
  const end = c.react!.end; c.react = null;
  if (!end) { c.t = T.CHAT_ASK_SEC; c.line = `"${CHAT_QS[c.order[c.asked]].q}"`; v.t = T.CHAT_ASK_SEC + 1; herAskBegin(c.line); return; }
  v.chat = null; v.t = 0.01;
  v.result = c.bad ? 'chatBad' : c.good >= 2 ? 'chatGood' : 'chatMeh';
  if (c.good >= 2) { addGoodwill(T.GOODWILL_CHAT, 'good chat'); toast('Nice talk. "Okay, back to your spreadsheets, cutie."', '#6fcf7f'); }
}

// ---------- Cuddle ----------
/** She has asked for a cuddle and waits. */
export const cuddleAsked = () => { const v = N().visit; return v.stage === 'in' && v.result === 'ask'; };
export function cuddleAnswer(yes: boolean) {
  const n = N();
  const v = n.visit;
  if (!cuddleAsked()) return;
  if (yes) { v.result = 'cuddling'; startCuddle(); return; }
  v.result = 'refused'; v.t = 1.6;
  addMood(T.CUDDLE_REFUSE_MOOD, 'pulledAway');
  toast(`"One sec, babe." She sighs and leaves. ${moodTxt(T.CUDDLE_REFUSE_MOOD)}.`, '#ff8a80'); sfx.bad();
}
/** Called by the cuddle minigame when it ends. */
export function cuddleDone(score: number | null) {
  const v = N().visit;
  if (v.stage !== 'in') return;
  v.t = 1.6;
  if (score === null) { v.result = 'refused'; addMood(T.CUDDLE_REFUSE_MOOD, 'pulledAway'); toast(`You pulled away for the game. ${moodTxt(T.CUDDLE_REFUSE_MOOD)}.`, '#ff8a80'); return; }
  if (score >= T.CUDDLE_PASS) {
    v.result = 'cuddleGood'; addMood(T.CUDDLE_PASS_MOOD); toast(`Warm. "Okay, back to it. Love you." ${moodTxt(T.CUDDLE_PASS_MOOD)}.`, '#ff9ab8'); sfx.kiss();
    addGoodwill(T.GOODWILL_CUDDLE, 'cuddle');
    addBuff({ name: 'Loved', dmg: T.ECHO_LOVED_DMG, speed: 0, crit: T.ECHO_LOVED_CRIT, t: 1, max: 1, icon: 'loved', fights: 1 });   // echo: life feeds the RPG
    toast(`Loved: party +${Math.round(T.ECHO_LOVED_DMG * 100)}% damage, +${T.ECHO_LOVED_CRIT}% crit for the next fight.`, '#ff9ab8');
  }
  else { v.result = 'cuddleMeh'; addMood(T.CUDDLE_FAIL_MOOD, 'restless'); toast(`"You are so restless." ${moodTxt(T.CUDDLE_FAIL_MOOD)}.`, '#ffb07a'); }
}

/** why (the playtest log, H1/H2): missed (never hid), lag (the switch was still running), back (back to the game while she watched),
 *  away (an empty chair). */
/** V1 (visit-length §2): a pass or a catch stays at least readSec(all she said this visit), VISIT_IN_SEC to VISIT_STAY_MAX_SEC, counted from
 *  the door's opening in real time (Excel's look never hurries it). A catch later in the visit (switching back) counts from that moment, for
 *  its own line. */
function stayToRead(verdict: string) {
  const v = N().visit, age = v.inAge ?? 0, said = (v.minStay ? '' : v.heard ?? '') + verdict;   // the first verdict of the visit counts her opening too
  v.heard = (v.heard ?? '') + verdict;
  v.minStay = Math.max(v.minStay ?? 0, (v.minStay ? age : 0) + Math.min(T.VISIT_STAY_MAX_SEC, Math.max(T.VISIT_IN_SEC, said ? readSec(said) : 0)));
}

function caught(why: 'missed' | 'lag' | 'back' | 'away' = 'missed') {
  const n = N();
  if (n.visit.safe) {   // the night's first chance (#56): she lets it go, once
    n.visit.safe = false; n.visit.result = 'forgiven'; n.visit.chat = null; n.visit.t = 1.8;
    toast('She sees the game. "Raid night? Fine. Just this once."', '#ff9ab8'); sfx.kiss(); visitVerdict('letoff', 'Just this once');
    return;
  }
  if (hasLife('excuses') && !n.excused) {   // of Infinite Excuses: once a night she buys it
    n.excused = true; n.visit.result = 'pass'; n.visit.letoff = true;
    addMood(T.AFFIX_EXCUSE_MOOD, 'excuse');
    toast(`You: "It's a team-building exercise, for work." She squints. She buys it. Once. ${moodTxt(T.AFFIX_EXCUSE_MOOD)}.`, '#ff7ab8'); sfx.good(); visitVerdict('letoff', `Your excuse worked · ${moodTxt(T.AFFIX_EXCUSE_MOOD)}`);
    return;
  }
  if (tryForgive()) {   // Goodwill 60+: once a night she lets it go (and leaves: no second look)
    n.visit.result = 'forgiven'; n.visit.chat = null; n.visit.t = 1.8;
    toast(`She sees the game. Sighs. "I know, I know. Raid night." Forgiven (Goodwill -${T.GOODWILL_FORGIVE}).`, '#ff9ab8'); sfx.kiss(); visitVerdict('letoff', `Goodwill -${T.GOODWILL_FORGIVE}`);
    return;
  }
  n.everCaught = true;
  n.catches++;
  { const w = awayNow(); plog('catch', { kind: n.visit.kind, warn: Math.round(cueAge() * 10) / 10, hid: n.monitor === 'excel', stage: n.visit.stage, on: w.where, why, room: n.visit.room ?? '', near: !!n.visit.near, feet: n.visit.feet ?? '', cause: n.visit.cause ?? '' }); }
  addGoodwill(T.GOODWILL_CATCH, 'caught');
  n.scare = T.SCARE_SEC;
  why === 'back' ? sfx.turn() : sfx.burst();   // she is in the doorway already: no door
  const step = Math.min(n.catches, 3);
  const shot = n.shot = caughtShotFor(why, step);   // her picture and her line, by why she came (caughtShot.ts)
  n.say = [];   // her line is with her picture (it waits for a click): no bubble of it, or of her opening, after
  toast(`CAUGHT! ${shot.line}`, '#ff8a80');
  stayToRead('');
  addMood(Math.round(T.CATCH_MOOD[step - 1] * (wearing('fury') ? T.GIFT_FURY_CATCH_MOOD : 1)), 'caught');   // in the Goblin Fury tee she gets it (#91)
  n.guilt = T.GUILT_SEC; toast(`Guilt: party -${Math.round(T.GUILT_DMG * 100)}% damage for ${T.GUILT_SEC} s.`, '#ff8a80');   // every rung (echo)
  if (step === 1) { n.flow = T.FLOW_MIN; toast('Warning: Flow reset.', '#ff8a80'); }
  if (step === 3) { n.monitorOff = T.MONITOR_OFF_SEC; n.flow = T.FLOW_MIN; toast('Hey! She switched my screen off!', '#ff8a80'); }
}
