import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { toastAs } from '../core/fx';
import { sfx } from '../ui/audio';
import { plog } from './plog';
import { eyesBusy } from './eyes';
import { lootWatching } from './lootcues';
import { addMood, moodTxt } from './meters';
import { wearing } from './wardrobe';
import { relicOnFloor, relicTake } from './reliquary';
import { endVisit } from './visits';
const toast = toastAs('HER');

// The drop beat, "Baby, wait." (E4, #537; docs/design/eclipse.md): the Eclipsed falls, his Reliquary lies there, and she calls from the
// doorway. Holding Space fills the ice ring (the claim); looking at her fills the pink one. Neither ever drains. One of them, or both.
// The claim outlives the beat: the ring keeps what it has, and the Reliquary waits (systems/reliquary.ts).
// The game crawls while she stands there and holds under the event picture; her clocks here are real seconds.

const beat = () => S.g.night?.beat;
/** It is due or running: nothing else opens over it. */
export const beatBusy = (): boolean => { const b = beat(); return !!b && b.s !== 'done'; };
export const beatOn = (): boolean => beat()?.s === 'on';
/** The event picture is up: one click ends it. */
export const beatPicture = (): boolean => beat()?.s === 'cg';
/** The game's speed: the Lesson's crawl while she stands there, held under the picture. */
export const beatScale = (): number => { const b = beat(); return b?.s === 'on' ? T.BEAT_CRAWL : b?.s === 'cg' ? 0 : 1; };

/** The Eclipsed fell (dungeon.ts). */
export function beatDue() { N().beat = { s: 'due', t: 0, look: 0 }; }
/** Space on the Reliquary: down starts the hold, up pauses it. */
export function relicHold(down: boolean) { const n = S.g.night; if (n) n.holding = down && relicOnFloor(); }

/** She may call now: you are at the game, the RPG is in front, no window of hers or yours in the way. */
function ready(): boolean {
  const n = N();
  return relicOnFloor() && n.location === 'dungeon' && n.phase === 'walk' && lootWatching() && !n.peeking && !n.tp && !n.still && !n.fallen && !n.lap && !n.flee && n.visit.result !== 'cuddling';
}
/** She is in the doorway: no footsteps. Whatever visit was on its way or standing there gives way to this one, at no cost. */
function call() {
  const n = N(), v = n.visit;
  n.beat = { s: 'on', t: 0, look: 0, asleep: n.apt.asleep };
  n.apt.asleep = false; n.apt.wake = 0;
  Object.assign(v, { kind: 'tease', stage: 'in', t: T.BEAT_STAY_SEC, checked: true, result: '', beat: 'call', bed: false, looked: 0, gw: 0, esc: false, fake: false, fakeout: undefined,
    ask: undefined, lapSit: false, lean: false, woke: false, safe: false, ecl: true, chat: null, quip: null, minStay: 0, inAge: 0, from: 'night' });
  n.apt.heard = 'hallway'; n.apt.heardWhat = 'BABE?'; n.apt.heardAt = n.threat;
  n.say = [];   // whatever she was saying from out there: her call is the bubble now
  sfx.door(); sfx.babe(0);
  plog('eclipse', { what: 'beat', floor: n.floor });
}
function leaveNow() {
  const n = N(), b = n.beat!;
  endVisit(); n.visit.beat = undefined; n.visit.result = '';
  if (b.asleep) { n.apt.asleep = true; n.apt.wake = 0; }
  b.s = 'done';
}
/** One full look: Sunday's Sweet star is his, whatever her Mood does after. */
function lockSweet() {
  const n = N(); n.sweetLock = true; n.beat!.stamp = 0; sfx.stamp();
  toast('She saw you look up. The Sweet star is yours tonight.', '#ff9ab8');
}

/** Every step, before the visits (core/loop.ts). dt is the crawl's: the beat's own clocks run in real seconds. */
export function updateBeat(dt0: number) {
  const n = S.g.night, b = n?.beat; if (!n || !n.relic && !b) return;
  const dt = dt0 / (beatScale() || 1);
  if (b?.s === 'due') { b.t += dt; if (S.g.realLifeOff) { b.s = 'done'; return; } if (!relicOnFloor()) { n.beat = undefined; return; } if (b.t >= T.BEAT_AFTER_SEC && ready()) call(); return; }
  // the claim: the ring fills while Space is down and you are at the game
  const on = b?.s === 'on', hold = !!n.holding && relicOnFloor() && n.location === 'dungeon' && lootWatching(); let took = false;
  if (n.relic) n.relic.held = hold;
  if (hold) {
    n.relic!.hold = Math.min(T.BEAT_HOLD_SEC, (n.relic!.hold ?? 0) + dt);
    if (n.relic!.hold >= T.BEAT_HOLD_SEC - 1e-6) took = relicTake();   // (the hold stays down: `holding` is Space itself)
  }
  if (b?.stamp != null) b.stamp += dt;
  if (!on || !b) return;
  const v = n.visit; b.t += dt; if (took) b.took = true;
  if (v.kind !== 'tease' || v.stage !== 'in') { b.s = 'done'; v.beat = undefined; return; }   // the night took her (its end, a reload)
  if (v.result) { v.t -= dt; if (v.t <= 0) leaveNow(); return; }   // happy or pouting: she goes
  const looks = eyesBusy(); let saw = false;
  if (looks && b.look < T.BEAT_LOOK_SEC) {
    const was = b.look; b.look = Math.min(T.BEAT_LOOK_SEC, b.look + dt); v.looked = b.look;
    const gw = T.TEASE_GOODWILL_PER_SEC * dt * (wearing('cathoodie') ? T.GIFT_CAT_GOODWILL : 1);
    S.g.goodwill = Math.min(T.GOODWILL_MAX, S.g.goodwill + gw); v.gw = (v.gw ?? 0) + gw; n.gwWhy = 'look'; n.gwWhyAt = n.threat;
    const step = T.BEAT_LOOK_SEC / T.BEAT_CHIMES; if (Math.floor(b.look / step) > Math.floor(was / step)) sfx.look(Math.floor(b.look / step) - 1);
    if (b.look >= T.BEAT_SMILE_AT && v.beat === 'call') { v.beat = 'smile'; n.say = []; }   // each picture brings its line
    if (b.look >= T.BEAT_LOOK_SEC - 1e-6) { b.look = T.BEAT_LOOK_SEC; saw = true; lockSweet(); }
  }
  const seen = b.look >= T.BEAT_LOOK_SEC;
  if (b.took && seen && ((took && (saw || looks)) || (saw && n.holding))) {   // the second ring closed with the other still held: both
    b.s = 'cg'; b.out = 'both'; plog('eclipse', { what: 'both' }); sfx.kiss(); return;
  }
  if (seen) {
    if (looks && hold) return;   // the claim is still filling and his eyes are on her: she waits for it
    v.beat = 'warm'; n.say = []; v.result = 'kissed'; v.t = T.BEAT_WARM_SEC; b.out = b.took ? 'one, then the other' : 'look'; sfx.kiss();
    plog('eclipse', { what: b.took ? 'turns' : 'look' });
    return;
  }
  if (b.t < T.BEAT_STAY_SEC) return;
  const m = Math.round(T.TEASE_IGNORE_MOOD);   // the ignored tease's, as built
  n.say = []; addMood(m, 'teaseIgnored'); v.beat = 'call'; v.result = 'pout'; v.t = T.BEAT_POUT_SEC; b.out = b.took ? 'loot' : 'none';
  plog('eclipse', { what: b.took ? 'loot' : 'neither' });
  toast(`"Fine. Enjoy your elves." ${moodTxt(m)}.`, '#ffb07a');
}
/** The one click under her line. */
export function beatClose(): boolean { if (!beatPicture()) return false; N().beat!.s = 'on'; leaveNow(); return true; }
