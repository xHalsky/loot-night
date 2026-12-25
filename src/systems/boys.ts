import { canWear } from './gear';
import { T } from '../config/tuning';
import { textIn } from './texts';
import { boysPush } from './messages';
import { S, type Night, type Item, type Hero } from '../core/state';
import { pick, rand } from '../core/rng';
import { maxHp, heroPower } from './stats';
import { BOYS_LINES, BOYS_MOVED, BOYS_ONCE, type BoysTrigger } from '../data/boys';
import { partyNote, partySay, partyUpdate } from './party';
import { on } from './week';
import { awayNow } from './front';
import { timeStands } from './standstill';

// The boys' chat between the calls (#109; data/boys.ts): a game moment posts one of its lines in The Boys' chat, quiet
// (no banner, no sound, no effect on play), kept until the next call or 20:00 chat replaces the thread. Spaced so the
// thread reads like a chat: BOYS_GAP_SEC between any two posts, BOYS_SAME_GAP_SEC between two of the same moment, some
// moments once a night; and now and then, in the dungeon, a line with no moment of its own.
type Pace = { night: Night; last: number; byTrigger: Partial<Record<BoysTrigger, number>>; once: Set<BoysTrigger>; nextRandom: number; downRun: unknown; dark: { line: [string, string][]; front: boolean } | null };   // dark (#551): Billy's line, waiting for Dutch to leave the game; front: the RPG has been in front since she set out
let pace: Pace | null = null;
function P(): Pace | null {
  const n = S.g.night;
  if (!n) return null;
  if (pace?.night !== n) pace = { night: n, last: -1e9, byTrigger: {}, once: new Set(), nextRandom: rand(...T.BOYS_RANDOM_SEC), downRun: null, dark: null };
  return pace;
}
const clockNow = () => S.g.night?.threat ?? 0;

// The in-dungeon moments are the party's voices (#248; systems/party.ts, shown as bubbles over the party, #249): they
// pace themselves (8 s between triggered lines, 25 to 45 s between ambient ones). The old gate below still runs, and
// still burns the old draw per post, so the seeded nights play exactly as before; it paces only the real-life lines
// that stay in The Boys' chat on the phone.
function post(lines: [string, string][]) {
  const n = S.g.night; if (!n) return;
  const now = { night: S.g.nightsPlayed, day: S.g.day ?? S.g.nightsPlayed, clock: Math.floor(n.clock) };
  for (const [who, text] of lines) { boysPush(`${who}: ${text}`, T.BOYS_THREAD_MAX, now); textIn(who, 'boys', text); }   // over the phone too (#250); unread until the chat is opened (#388)
}

/** A moment in the night: maybe a line (or an exchange) in The Boys' chat. */
export function boysSay(trigger: BoysTrigger): boolean {
  const p = P(), n = S.g.night;
  if (!p || !n || S.g.screen !== 'night') return false;
  const moved = BOYS_MOVED[trigger];
  if (moved) partySay(moved);   // the party's own pacing (#249)
  const t = clockNow();
  if (t - p.last < T.BOYS_GAP_SEC) return false;
  if (BOYS_ONCE.includes(trigger) ? p.once.has(trigger) : t - (p.byTrigger[trigger] ?? -1e9) < T.BOYS_SAME_GAP_SEC) return false;
  p.last = t; p.byTrigger[trigger] = t; p.once.add(trigger);
  const pool = BOYS_LINES[trigger];
  if (!pool) {
    Math.random();   // the old pick's draw, burned: the seeded nights play exactly as before (#248)
    return true;
  }
  const line = pick(pool);   // (the draw and the spacing are always taken, said or not: the seeded nights)
  if (trigger === 'invite' && n.turn) return true;   // the first Monday (#272): its first hour is the route's, nobody invites
  // what they can know (#551): Dutch standing still in the dungeon, nothing of the flat
  if (trigger === 'herVisit') { p.dark = { line, front: false }; return true; }   // never at her first step: updateBoys posts it once he is off the game
  if (trigger === 'cleanTab' && n.location !== 'dungeon') return true;   // in town nobody has to be kept alive
  if (trigger === 'raidUnlock' && (S.g.day ?? 0) % 7 >= 5) return true;   // "siege on saturday" is over, or tonight
  post(line);
  return true;
}
/** An item that would raise this hero's power: identified, his to wear, and it adds Power in its slot. The one test the bag's
 *  green arrow and the "!" on a hero's portrait both use (B3, #353), so the two always agree. */
export function upgradesHero(h: Hero, it: Item): boolean { return it.identified && canWear(h, it) && heroPower(h, { [it.slot]: it }) > heroPower(h); }
/** An item that would raise someone's power (the bag's upgrade arrow). */
export function isUpgradeForSomeone(it: Item): boolean { return S.g.heroes.some(h => upgradesHero(h, it)); }
/** The "!" on a hero's portrait (B3, #353): the bag holds an item that is an upgrade for him, by the arrow's own test. A downed hero
 *  has none (#235). `except`: the bag entry in the hand (its cell shows no arrow while it is lifted, so it does not count). */
export function bagUpgradeFor(h: Hero, except: string | null = null): boolean {
  return !h.downed && S.g.bag.some(e => e.kind === 'item' && e.id !== except && upgradesHero(h, e.item));
}
/** A hero went down this run: a banked run is not a clean one. */
export function boysNoteDown() { const p = P(); if (p) p.downRun = S.g.night?.run ?? null; partyNote('revive'); partySay('DOWN'); }   // ...and one more revive owed: Lance's count (#248)
/** The run is banked: a clean one (nobody went down) gets Lance's line. */
export function boysRunBanked() { const p = P(), r = S.g.night?.run; partySay('BANKED', { clean: !!p && !!r && p.downRun !== r }); if (p && r && p.downRun !== r) boysSay('cleanRun'); }

/** Each frame: the moments that are states (the party low, Raid night? open) and the odd line in the dungeon. */
export function updateBoys(dt: number) {
  const p = P(), n = S.g.night, g = S.g;
  if (!p || !n || g.screen !== 'night' || g.paused) return;
  partyUpdate(dt);
  if (p.dark) {   // Billy's "dutch went dark" (#551): only when the RPG goes off the front while she is about, and only if the party is in the dungeon
    const off = awayNow(n) && !n.switching;
    if (n.visit.stage === 'idle') p.dark = null;   // she has come and gone, he never left the game: nobody says it
    else if (!off) p.dark.front = true;
    else if (p.dark.front && n.location === 'dungeon') { const { line } = p.dark; p.dark = null; post(line); }
  }
  if (n.location === 'dungeon' && n.phase === 'battle') {
    const hp = g.heroes.reduce((a, h) => a + (h.downed ? 0 : h.hp), 0) / g.heroes.reduce((a, h) => a + maxHp(h), 0);
    if (hp < T.AUTOPILOT_FLASH_HP) boysSay('partyLow');
  }
  if (g.goodwill >= T.GOODWILL_RAID && on('messages') && !timeStands()) boysSay('raidUnlock');   // Raid night? is open
  if (n.location === 'dungeon') {
    p.nextRandom -= dt;
    if (p.nextRandom <= 0) { boysSay('random'); p.nextRandom = rand(...T.BOYS_RANDOM_SEC); }
  }
}
