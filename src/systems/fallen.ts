// A wipe (#256; docs/design/dungeon.md "Wipes"; claude/loot-night-gaoler-gate.md 5 and 6). The losses are applied and saved
// the moment the last hero falls (dungeon.ts wipe(): the run's bag items and gold gone, Souls kept, the travel time, the desk
// slam), so nothing here can change what a wipe costs: this is only what plays. Both kinds open on the hold (the view stays
// on the fight: the enemies idle, the music fades, the light dims, the run's items crumble, the gold counts down).
//   plain  : Age of Judgment is a mock MMO, and a wipe sends you back to town like any MMO: dark, the loading screen
//            ("Ravenhold", "Returning to town", the bar), the town; the run end card says what it cost. No lore.
//   thrown : until the Gaoler's first kill (run.ts gaolerMercy) a wipe keeps what the party wears, and he says why: he calls
//            his turnkeys, they drag the party off, and the still shows them thrown out on the cathedral steps, with its card.
// A click or Space skips from skipAt, never on the save's first wipe; the Gaoler's scene also can't be skipped until one has
// been watched to its end. His Thrown out card waits to be read (#300, systems/readwait.ts): the fade to town starts on a
// press (or READ_WAIT_SEC on screen); a press while it rises finishes it. His bubbles hold long enough to read (thrownBeats). Runs on the night's clock: Esc holds it, the night ending drops it, the real-life half goes on;
// not in front, it plays unseen and the taskbar blinks.
import { T } from '../config/tuning';
import { S, N, type BagEntry, type Item, type Slot, type ThrownBeats, type FallenState } from '../core/state';
import { sfx } from '../ui/audio';
import { askAttention } from '../ui/attention';
import { maxHp } from './stats';
import { clearCorpses } from './corpses';
import { save } from './save';
import { THROWN_FIRST, THROWN_POOLS } from '../data/gaoler';
import { newReadWait, readBot, readPress, readTick } from './readwait';

/** The Gaoler's scene's beats for his three lines (#300): each bubble holds BUBBLE_READ_BASE_SEC + BUBBLE_READ_PER_CHAR_SEC a
 *  character, one after the other (sayGap apart). The turnkeys walk in so they grab 0.4 s before the third, as drawn up; the
 *  dark comes when the third has been read, and everything after it moves by as much as the dark moved. */
export function thrownBeats(lines: readonly string[]): ThrownBeats {
  const B = T.THROWN, hold = lines.map(l => T.BUBBLE_READ_BASE_SEC + T.BUBBLE_READ_PER_CHAR_SEC * l.length);
  const say = [B.say[0]]; for (let k = 1; k < 3; k++) say.push(say[k - 1] + hold[k - 1] + B.sayGap);
  const grab = Math.max(say[2] - (B.say[2] - B.grab), B.retreat + B.retreatSec + B.walkSec), walk = grab - B.walkSec;
  const blackFrom = say[2] + hold[2], d = blackFrom - B.blackFrom;
  return { ...B, say, sayFor: hold, walk, grab, blackFrom, black: B.black + d, doors: B.doors + d, splash: B.splash + d, still: B.still + d, card: B.card + d, out: B.out + d, town: B.town + d, end: B.end + d };
}
const PLAIN_BEATS = (lines?: readonly string[]) => thrownBeats(lines ?? THROWN_FIRST);
/** This wipe's beats (T.FALLEN for a plain one; the Gaoler's from his lines). */
export const beatsOf = (f: Pick<FallenState, 'kind' | 'B' | 'lines'>) => (f.kind === 'thrown' ? f.B ?? PLAIN_BEATS(f.lines) : T.FALLEN);
const cardUp = (B: ThrownBeats) => B.card + B.cardSec;
const SEEN = 'thrown:seen';   // tipsSeen: a Gaoler's scene was watched to its end (the fixed script is done; it may be skipped)

/** The game is on the monitor and in front (what the player sees of it). */
function front(): boolean { const n = S.g.night; return !!n && n.monitor === 'rpg' && !n.switching; }

/** His three bubbles: the fixed script until one scene has been watched through, then the pools (never twice in a row). */
function thrownLines(): [string, string, string] {
  if (!S.g.tipsSeen.includes(SEEN)) return [...THROWN_FIRST];
  const last = S.g.thrownLast ?? [-1, -1, -1];
  const pick = THROWN_POOLS.map((pool, k) => { let i = Math.floor(Math.random() * pool.length); if (pool.length > 1 && i === last[k]) i = (i + 1) % pool.length; return i; });
  S.g.thrownLast = pick;
  return pick.map((i, k) => THROWN_POOLS[k][i]) as [string, string, string];
}

/** The last hero fell: the losses are in already (dungeon.ts); the sequence starts. */
export function fallenStart(o: { kind: 'plain' | 'thrown'; bag: BagEntry[]; gear: Partial<Record<Slot, Item>>[]; floor: number; items: number; gold: number; souls: number }) {
  const n = N();
  for (const e of n.enemies) { e.wind = 0; e.windMax = 0; e.flash = 0; e.lunge = 0; }   // they stop: casts cancelled, no more blows
  for (const h of S.g.heroes) { h.lunge = 0; h.swing = 0; h.queued = null; }
  n.phase = 'fallen'; n.phaseT = 0;
  const first = !S.g.tipsSeen.includes('fallen');
  if (first) S.g.tipsSeen.push('fallen');
  const thrown = o.kind === 'thrown';
  const lines = thrown ? thrownLines() : undefined;
  n.fallen = { kind: o.kind, t: 0, floor: o.floor, items: o.items, gold: o.gold, souls: o.souls, first, skip: null, town: false, fired: [], bag: o.bag, gear: o.gear,
    ...(thrown ? { unseen: !front(), lines, boss: n.enemies.some(e => e.defId === 'bailiff' && e.hp > 0), B: thrownBeats(lines!), go: null, rd: newReadWait() } : {}) };
  sfx.fallen(thrown ? T.THROWN : T.FALLEN);   // the dirge, the desk slam on its last chord
  askAttention();   // not in front: the taskbar's dread blink (#165)
  save();   // the losses survive a reload
}

/** In the dark: the party wakes in town (as a wipe always did), the dungeon left behind. */
export function fallenToTown() {
  const n = N(), f = n.fallen;
  if (f) f.town = true;
  n.floorLoot = []; n.lootFlights = []; n.floorGold = []; n.goldFlights = []; n.lootSpace = null; n.linger = 0; n.dropQueue = []; n.enemies = []; n.reserve = []; n.pack = null; n.door = null; n.entry = null; n.descend = null; n.goblin = null; n.curio = null; n.curioAt = null; n.bossSay = null; clearCorpses();
  S.g.heroes.forEach(h => { h.downed = false; h.dfx = undefined; h.hp = maxHp(h); h.atb = 0; h.queued = null; });   // no relight: they wake in town (#235)
  n.location = 'town'; n.phase = 'walk';
}

/** The sequence's beats as the page and the sound need them (null: none). */
export function fallenNow() { return S.g.night?.fallen ?? null; }

/** Whether a click or Space may skip it now (bots may skip whenever a player could, and the scripts they never see). */
export function fallenSkippable(bot = false): boolean {
  const f = S.g.night?.fallen;
  if (!f || f.skip != null || f.t < beatsOf(f).skipAt) return false;
  if (f.kind === 'thrown' && f.t >= (beatsOf(f) as ThrownBeats).card) return false;   // the Thrown out card is up: a press reads it (pressFallen), it doesn't skip
  if (bot) return true;
  if (f.first) return false;   // the save's first wipe: never
  return !(f.kind === 'thrown' && !S.g.tipsSeen.includes(SEEN));   // the Gaoler's: not until one has been watched to its end
}
/** A click or Space: skip to town. */
export function skipFallen(bot = false): boolean {
  const f = S.g.night?.fallen;
  if (!f || !fallenSkippable(bot)) return false;
  if (!f.town) fallenToTown();
  f.skip = f.t;
  return true;
}
/** The Gaoler's card is read: the fade to town starts now; watched through if it never left the screen before the card. */
function readThrown(f: FallenState, at: number) {
  f.go = at;
  if (!f.unseen && !S.g.tipsSeen.includes(SEEN)) S.g.tipsSeen.push(SEEN);
}
/** The Thrown out card waits for a press (the ▼ may show). */
export const thrownWaits = () => { const f = S.g.night?.fallen; return !!f && f.kind === 'thrown' && f.skip == null && f.go == null && f.t >= cardUp(beatsOf(f) as ThrownBeats); };
/** A click, Space or Enter on the wipe (#300): before the Gaoler's card, a skip when it may be; while his card rises, it
 *  finishes rising; once its ▼ shows, it goes on. True if it did something. */
export function pressFallen(): boolean {
  const f = S.g.night?.fallen;
  if (!f) return false;
  if (f.kind !== 'thrown' || f.skip != null || f.go != null) return skipFallen();
  const B = beatsOf(f) as ThrownBeats, r = readPress(f.rd ??= newReadWait(), f.t, B.card, cardUp(B));
  if (r === 'before') return skipFallen();
  if (r === 'complete') { f.t = cardUp(B); return true; }
  if (r === 'proceed') { readThrown(f, f.t); return true; }
  return false;
}

/** Every step of the night (the night's clock: Esc holds it). */
export function updateFallen(dt: number) {
  const n = S.g.night, f = n?.fallen;
  if (!n || !f) return;
  f.t += dt;
  const t = f.t;
  const beat = (name: string, at: number, play: () => void) => { if (t >= at && !f.fired.includes(name)) { f.fired.push(name); if (f.skip == null && t < at + 0.5) play(); } };
  if (f.kind === 'plain') {
    const B = T.FALLEN;
    if (!f.town && t >= B.black) fallenToTown();
    if (f.skip != null ? t >= f.skip + B.skipSec : t >= B.end) n.fallen = null;
    return;
  }
  const B = beatsOf(f) as ThrownBeats, up = cardUp(B), bot = readBot();
  if (f.go == null && t < (bot ? B.out : up) && !front()) f.unseen = true;   // it left the screen before its card: not watched through
  B.say.forEach((at, k) => beat('say' + k, at, () => { sfx.gaolerSay(k, !!f.boss); if (k === 0) sfx.gaolerKeys(!!f.boss); }));
  [0, 0.42, 0.84].forEach((d, k) => beat('boots' + k, B.walk + d, () => sfx.turnkeyStep(k)));
  beat('drag', B.grab, () => sfx.turnkeyDrag());
  beat('doors', B.doors, () => sfx.aoj('fallen_shut'));
  for (let k = 0; k < 4; k++) beat('body' + k, B.splash + k * B.splashGap, () => sfx.fallenBody(k));   // each hero's own: plate, leather, robe, staff
  beat('rain', B.still, () => { sfx.fallenRain(true); sfx.thrownThunder(); });
  if (!f.town && t >= B.black) fallenToTown();
  if (f.skip == null && f.go == null) {
    if (bot) { if (t >= B.out) readThrown(f, B.out); }   // a bot reads it where the old timer ended
    else if (t >= up && readTick(f.rd ??= newReadWait(), t, up, dt, front())) readThrown(f, t);   // nobody pressed: on by itself
  }
  if (f.skip != null ? t >= f.skip + B.skipSec : f.go != null && t >= f.go + (B.end - B.out)) { n.fallen = null; sfx.fallenRain(false); }
}

/** The thrown scene's speech now: which bubble (0 to 2) and how long it has been up, or null. */
export function thrownSay(f: FallenState): { k: number; age: number; text: string } | null {
  const B = beatsOf(f) as ThrownBeats;
  for (let k = B.say.length - 1; k >= 0; k--) { const age = f.t - B.say[k]; if (age >= 0 && age < B.sayFor[k]) return { k, age, text: f.lines?.[k] ?? '' }; }
  return null;
}
