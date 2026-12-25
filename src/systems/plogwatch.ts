// The playtest log's watcher (#275): what can be seen from the state without touching the systems. One call a step
// (core/loop.ts, after the dungeon). The events the systems know best (a run's end, a wipe, a boss, an earn, a catch,
// a drop) are logged where they happen, with plog() and eco().
import { S, N, type Night } from '../core/state';
import { abilityUnlocked } from './battle';
import { plog, plogAdvance, plogNightStart, plogSecs, bagLog, townLog } from './plog';

let nightRef: Night | null = null;
let where = 'rpg', whereAt = 0, missed = 0;
const readySince = new Map<string, number>();   // a skill ready and left: counted as missed once it has waited this long
const MISS_AFTER_SEC = 1.5;
let visitStage = '', cueAt = -1, visitKind = '', visitHid = false, catchesAtStart = 0;

/** Where his attention is: the RPG ('rpg'), or what has it (the cover, the phone, the door, a minigame, away from the PC). */
export function attention(): string {
  const n = N();
  if (n.monitor === 'excel' || n.switching?.to === 'excel') return 'excel';
  if (n.game) return n.game.kind === 'phone' ? 'phone' : 'game';
  if (n.pre?.away) return 'pc';
  if (n.peeking || n.lean) return 'door';
  return 'rpg';
}
export const awayNow = () => ({ where, sec: Math.round((plogSecs() - whereAt) * 10) / 10 });
/** The seconds since the first cue of the visit now coming (a footstep far off), or -1. */
export const cueAge = () => (cueAt >= 0 ? plogSecs() - cueAt : -1);

export function updateLogWatch(dt: number) {
  const n = S.g.night; if (!n) return;
  if (n !== nightRef) { nightRef = n; plogNightStart(); where = 'rpg'; whereAt = 0; missed = 0; readySince.clear(); visitStage = ''; cueAt = -1; }
  plogAdvance(dt);
  const s = plogSecs();
  if (n.location === 'dungeon' && S.g.bag.length >= S.g.bagSize) bagLog.sec += dt;   // #477: seconds with a full bag
  if (n.location === 'town') { townLog.sec += dt; if (n.monitor === 'excel') townLog.xl += dt; }   // #644
  // away: a stretch off the RPG, how long, and the skill casts that were ready and left (section 3, Away)
  const w = attention();
  if (w !== where) {
    if (where !== 'rpg' && s - whereAt >= 0.5) plog('away', { where, sec: Math.round((s - whereAt) * 10) / 10, missed });
    where = w; whereAt = s; missed = 0; readySince.clear();
  }
  if (where !== 'rpg' && n.location === 'dungeon' && n.phase === 'battle') {
    S.g.heroes.forEach((h, i) => [1, 2, 3].forEach(k => {
      const key = i + ':' + k, ready = h.cd[k] <= 0 && abilityUnlocked(h, k) && (k !== 3 || h.ult >= 1) && !h.downed && !h.queued;
      if (!ready) { readySince.delete(key); return; }
      const at = readySince.get(key);
      if (at === undefined) readySince.set(key, s); else if (at >= 0 && s - at >= MISS_AFTER_SEC) { missed++; readySince.set(key, -1); }
    }));
  }
  // visits: the first cue, her at the door, how it ended
  const v = n.visit;
  if (v.stage !== visitStage) {
    if (visitStage === 'idle' && v.stage !== 'idle') { cueAt = s; visitKind = v.kind; visitHid = false; catchesAtStart = n.catches; }
    if (v.stage === 'in') { visitHid = n.monitor === 'excel' && !n.switching; plog('visit', { kind: v.kind, cue: Math.round((s - cueAt) * 10) / 10, hid: visitHid, room: v.room ?? '', near: !!v.near, feet: v.feet ?? '', cause: v.cause ?? '' }); }
    if (v.stage === 'idle' && visitStage !== '' && cueAt >= 0) {
      const out = n.catches > catchesAtStart ? 'caught' : v.result || (n.monitor === 'excel' ? 'hidden' : 'answered');
      plog('visit_end', { kind: visitKind, out });
      cueAt = -1;
    }
    visitStage = v.stage;
  }
}
