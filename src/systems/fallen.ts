// A wipe (#256; docs/design/dungeon.md "Wipes"; claude/loot-night-gaoler-gate.md 5 and 6). The losses are applied and saved
// the moment the last hero falls (dungeon.ts wipe(): the run's bag items and gold gone, Souls kept, the travel time, the desk
// slam), so nothing here can change what a wipe costs: this is only what plays. Both kinds open on the hold (the view stays
// on the fight: the enemies idle, the music fades, the light dims, the run's items crumble, the gold counts down).
//   plain  : Age of Judgment is a mock MMO, and a wipe sends you back to town like any MMO: dark, the loading screen
//            ("Ravenhold", "Returning to town", the bar), the town; the run end card says what it cost. No lore.
//   thrown : until the Gaoler's first kill (run.ts gaolerMercy) a wipe keeps what the party wears, and he says why: he calls
//            his turnkeys, they drag the party off, and the still shows them thrown out on the cathedral steps, with its card.
// A click or Space skips from skipAt, never on the save's first wipe; the Gaoler's scene also can't be skipped until one has
// been watched to its end. Runs on the night's clock: Esc holds it, the night ending drops it, the real-life half goes on;
// not in front, it plays unseen and the taskbar blinks.
import { T } from '../config/tuning';
import { S, N, type BagEntry, type Item, type Slot } from '../core/state';
import { sfx } from '../ui/audio';
import { askAttention } from '../ui/attention';
import { maxHp } from './stats';
import { clearCorpses } from './corpses';
import { save } from './save';
import { THROWN_FIRST, THROWN_POOLS } from '../data/gaoler';

/** This wipe's beats (T.FALLEN for a plain one, T.THROWN for the Gaoler's). */
export const beatsOf = (kind: 'plain' | 'thrown') => (kind === 'thrown' ? T.THROWN : T.FALLEN);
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
  n.fallen = { kind: o.kind, t: 0, floor: o.floor, items: o.items, gold: o.gold, souls: o.souls, first, skip: null, town: false, fired: [], bag: o.bag, gear: o.gear,
    ...(thrown ? { unseen: !front(), lines: thrownLines(), boss: n.enemies.some(e => e.defId === 'bailiff' && e.hp > 0) } : {}) };
  sfx.fallen(beatsOf(o.kind));   // the dirge, the desk slam on its last chord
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
  if (!f || f.skip != null || f.t < beatsOf(f.kind).skipAt) return false;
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
  const B = T.THROWN;
  if (t < B.out && !front()) f.unseen = true;   // it left the screen: not watched through
  B.say.forEach((at, k) => beat('say' + k, at, () => { sfx.gaolerSay(k, !!f.boss); if (k === 0) sfx.gaolerKeys(!!f.boss); }));
  [0, 0.42, 0.84].forEach((d, k) => beat('boots' + k, B.walk + d, () => sfx.turnkeyStep(k)));
  beat('drag', B.grab, () => sfx.turnkeyDrag());
  beat('doors', B.doors, () => sfx.aoj('fallen_shut'));
  for (let k = 0; k < 4; k++) beat('body' + k, B.splash + k * B.splashGap, () => sfx.fallenBody(k));   // each hero's own: plate, leather, robe, staff
  beat('rain', B.still, () => { sfx.fallenRain(true); sfx.thrownThunder(); });
  if (!f.town && t >= B.black) fallenToTown();
  if (t >= B.out && !f.fired.includes('watched')) {
    f.fired.push('watched');
    if (!f.unseen && f.skip == null && !S.g.tipsSeen.includes(SEEN)) S.g.tipsSeen.push(SEEN);   // watched to its end: the script is done, it may be skipped
  }
  if (f.skip != null ? t >= f.skip + B.skipSec : t >= B.end) { n.fallen = null; sfx.fallenRain(false); }
}

/** The thrown scene's speech now: which bubble (0 to 2) and how long it has been up, or null. */
export function thrownSay(f: { t: number; lines?: string[] }): { k: number; age: number; text: string } | null {
  const B = T.THROWN;
  for (let k = B.say.length - 1; k >= 0; k--) { const age = f.t - B.say[k]; if (age >= 0 && age < B.sayFor) return { k, age, text: f.lines?.[k] ?? '' }; }
  return null;
}
