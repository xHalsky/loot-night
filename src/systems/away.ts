import { S, type Night } from '../core/state';
import { T } from '../config/tuning';
import { WHO } from '../data/party';
import { partySay, partyRand, setAway, setPartySink, partyWipeGold, partyEndAwayThread, type Ctx, type Utter } from './party';
import { textIn } from './texts';

// Away texts and coming back (#251; docs/design/party-voices.md 5b). While the RPG is not in front the boys text, on the
// phone, in three tiers; the moments that would be bubbles go out as event texts; when he comes back, one of them
// answers in a bubble. Text and Noise only: nothing here touches a rule of play.

/** The RPG is not in front: Excel, mid alt-tab, the monitor off, away from the PC, her on your lap, the lean-in view.
 *  A peek at the door does not count (it changes none of these). */
export function awayNow(n: Night): boolean {
  if (S.g.screen !== 'night' || (n.location !== 'dungeon' && n.location !== 'town')) return false;
  return n.monitor === 'excel' || !!n.switching || n.monitorOff > 0 || n.action !== 'none' || !!n.unplugged || !!n.lean || !!n.lap;
}

interface Pend { trigger: string; ctx: Ctx }
interface Log { wipes: number; gold: number; boss: boolean; epic: boolean }
const fresh = (): Log => ({ wipes: 0, gold: 0, boss: false, epic: false });
const st = {
  night: null as Night | null, t: 0,               // the night, and its clock (the window for "again?")
  in: false, on: false, secs: 0, next: 0, sent: 0, // an absence: in front-less now, past the grace, how long, when the next text, texts so far
  first: true, again: false, count: 0, stamps: [] as number[],
  pending: [] as Pend[], log: fresh(),
  back: null as (Pend & { left: number }) | null,
};
/** For the tests: the absence's state, read only. */
export const awayState = () => ({ in: st.in, on: st.on, secs: st.secs, sent: st.sent, count: st.count, again: st.again, log: { ...st.log } });
/** Every text sent tonight with its tier's trigger and the absence clock (for the tests and the logs). */
export const awayTexts: { secs: number; trigger: string; who: string; text: string; turn: number }[] = [];
export function awayForget() { st.night = null; }

const EVENT: Record<string, string> = { WIPE: 'EV_WIPE', BOSS_START: 'EV_BOSS', LEGEND: 'EV_LEGEND', LOW: 'EV_LOW', GOBLIN: 'EV_GOBLIN' };

function reset(n: Night) {
  st.night = n; st.t = 0; st.in = false; st.on = false; st.secs = 0; st.next = 0; st.sent = 0; st.first = true; st.again = false;
  st.count = 0; st.stamps = []; st.pending = []; st.log = fresh(); st.back = null; awayTexts.length = 0;
}

/** partySay's first look at a moment while he is away: an event goes out as a text, a bubble's moment is dropped. */
function route(trigger: string, ctx: Ctx): { trigger: string; ctx: Ctx } | 'drop' | null {
  const n = S.g.night;
  if (!n || st.night !== n || !awayNow(n)) return null;
  if (trigger === 'BOSS_DOWN') st.log.boss = true;
  if (trigger === 'DROP_RARE') st.log.epic = true;
  if (trigger === 'WIPE') { st.log.wipes++; st.log.gold += partyWipeGold(); }
  const ev = EVENT[trigger] ?? (trigger.startsWith('EV_') ? trigger : null);
  if (ev) {
    const slots = trigger === 'WIPE' ? { ...ctx.slots, gold: Math.min(9999, partyWipeGold()) } : ctx.slots;
    const out = { trigger: ev, ctx: { ...ctx, slots } };
    if (!st.on) { st.pending.push(out); if (st.pending.length > T.AWAY_EVENT_MAX) st.pending.shift(); return 'drop'; }   // in the grace: it waits for it
    return out;
  }
  if (trigger.startsWith('AWAY_') || trigger.startsWith('BACK')) return null;
  return st.on ? 'drop' : null;   // a bubble's moment is gone; in the grace it may still show if he is back in time
}

function pickTrigger(n: Night): { trigger: string; slots: Ctx['slots'] } {
  const secs = Math.round(st.secs);
  if (st.first && st.again) return { trigger: 'AWAY_AGAIN', slots: { n: Math.min(9, st.count), secs } };
  const hold = n.floorLoot.find(l => l.hold && l.hold.left >= 1);
  if (hold && partyRand() < T.AWAY_HOLD_CHANCE) return { trigger: 'AWAY_HOLD', slots: { secs: Math.min(999, Math.ceil(hold.hold!.left)) } };
  if (n.location === 'dungeon' && partyRand() < T.AWAY_DOING_CHANCE) return { trigger: n.phase === 'battle' ? 'AWAY_FIGHT' : 'AWAY_WALK', slots: { secs } };
  return { trigger: st.secs >= T.AWAY_MUTINY_SEC ? 'AWAY_MUTINY' : st.secs >= T.AWAY_NAG_SEC ? 'AWAY_NAG' : 'AWAY_NOTICE', slots: { secs } };
}

function begin() {   // the grace is over: this is an absence
  st.on = true; st.sent = 0; st.first = true;
  st.stamps = st.stamps.filter(s => st.t - s <= T.AWAY_AGAIN_WINDOW_SEC); st.stamps.push(st.t); st.count++;
  st.again = st.stamps.length >= T.AWAY_AGAIN_COUNT;
  st.next = st.secs;
  const p = st.pending; st.pending = [];
  for (const e of p) partySay(e.trigger, e.ctx);   // what happened in the grace
}

function end() {   // the RPG is in front again
  const secs = st.secs, was = st.on;
  st.in = false; st.on = false; st.secs = 0; st.pending = [];
  if (!was) return;
  partyEndAwayThread();
  if (secs < T.AWAY_BACK_MIN_SEC) return;
  const l = st.log, s = Math.min(999, Math.round(secs));
  const [trigger, slots]: [string, Ctx['slots']] =
    l.wipes ? ['BACK_WIPE', { deaths: Math.min(9, l.wipes), gold: Math.min(9999, l.gold), secs: s }]
    : l.boss ? ['BACK_BOSS', { secs: s }]
    : l.epic ? ['BACK_EPIC', { secs: s }]
    : st.again ? ['BACK_AGAIN', { secs: s }]
    : ['BACK', { secs: s }];
  st.back = { trigger, ctx: { slots }, left: T.AWAY_BACK_WITHIN_SEC };
}

function tick(dt: number) {
  const n = S.g.night; if (!n) return;
  if (st.night !== n) reset(n);
  st.t += dt;
  if (awayNow(n)) {
    if (!st.in) { st.in = true; st.secs = 0; st.log = fresh(); st.pending = []; st.back = null; }
    st.secs += dt;
    if (!st.on && st.secs >= T.AWAY_GRACE_SEC) begin();
    if (st.on && st.secs >= st.next && st.sent < T.AWAY_MAX_TEXTS) {
      const p = pickTrigger(n);
      if (partySay(p.trigger, { slots: p.slots })) { st.first = false; st.next = st.secs + T.AWAY_TEXT_SEC[0] + partyRand() * (T.AWAY_TEXT_SEC[1] - T.AWAY_TEXT_SEC[0]); }   // (the party's own dice: the seeded nights are untouched)
      else st.next = st.secs + 0.5;   // nothing to say just now (a thread is on, every line was heard lately): look again
    }
  } else if (st.in) end();
  if (st.back) {   // the welcome back, within a second of the game coming to the front
    if (partySay(st.back.trigger, st.back.ctx) || (st.back.left -= dt) <= 0) st.back = null;
  }
}

setAway({ on: () => st.on && !!S.g.night && st.night === S.g.night && awayNow(S.g.night), route, tick });
setPartySink({
  gapSec: 0,
  show(u: Utter) {   // a text: into The Boys' chat and up over the phone (#250)
    const n = S.g.night; if (!n) return;
    const name = WHO[u.who].name, th = (S.g.boysThread ??= []);
    th.push({ s: 'l', text: `${name}: ${u.text}`, night: S.g.nightsPlayed, day: S.g.day ?? S.g.nightsPlayed, clock: Math.floor(n.clock) });
    if (th.length > T.BOYS_THREAD_MAX) th.splice(0, th.length - T.BOYS_THREAD_MAX);
    textIn(name, 'boys', u.text);
    awayTexts.push({ secs: Math.round(st.secs * 10) / 10, trigger: u.trigger, who: name, text: u.text, turn: u.turn ?? 0 }); if (awayTexts.length > 80) awayTexts.shift();
    if (!u.turn) st.sent++;   // a thread counts as one
  },
}, true);
