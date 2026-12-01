// The party has fallen (#234; docs/design/dungeon.md, "The death screen"): a wipe used to put the party in town on the
// spot. Now it has weight. The losses are applied and saved the moment the last hero falls (dungeon.ts wipe(): the run's
// unbanked items and gold gone, its Souls kept, the travel time, the desk slam), so nothing here can change what a wipe
// costs: this is only what plays. The hold (the view stays on the fight: the enemies idle, the music fades, the light
// dims, the bag's unbanked items crumble), then dark; the party is moved to town in the dark; the death screen (the
// Sextons carry them out of the cathedral and cast them down its steps toward the saint); then the town fades in.
// A click or Space skips it from FALLEN.skipAt, never on a save's first wipe. Runs on the night's clock: Esc holds it,
// the night ending drops it, the real-life half goes on. Lore: the Sextons and the Spark, claude/loot-night-aoj-world.md.
import { T } from '../config/tuning';
import { S, N, type BagEntry, type Item, type Slot } from '../core/state';
import { sfx } from '../ui/audio';
import { askAttention } from '../ui/attention';
import { maxHp } from './stats';
import { clearCorpses } from './corpses';
import { save } from './save';

const F = () => T.FALLEN;

/** The game is on the monitor and in front (what the player sees of it). */
function front(): boolean { const n = S.g.night; return !!n && n.monitor === 'rpg' && !n.switching; }

/** The last hero fell: the losses are in already (dungeon.ts); the sequence starts. */
export function fallenStart(o: { bag: BagEntry[]; gear: Partial<Record<Slot, Item>>[]; floor: number; items: number; gold: number; souls: number }) {
  const n = N();
  for (const e of n.enemies) { e.wind = 0; e.windMax = 0; e.flash = 0; e.lunge = 0; }   // they stop: casts cancelled, no more blows
  for (const h of S.g.heroes) { h.lunge = 0; h.swing = 0; h.queued = null; }
  n.phase = 'fallen'; n.phaseT = 0;
  const first = !S.g.tipsSeen.includes('fallen');
  if (first) S.g.tipsSeen.push('fallen');
  n.fallen = { t: 0, floor: o.floor, items: o.items, gold: o.gold, souls: o.souls, first, seen: false, skip: null, town: false, fired: [], bag: o.bag, gear: o.gear };
  sfx.fallen();   // the dirge from FALLEN.dirge, the desk slam on its last chord
  askAttention();   // not in front: the taskbar's dread blink (#165)
  save();   // the losses survive a reload
}

/** In the dark: the party wakes in town (as a wipe always did), the dungeon left behind. */
export function fallenToTown() {
  const n = N(), f = n.fallen;
  if (f) f.town = true;
  n.floorLoot = []; n.lootFlights = []; n.floorGold = []; n.goldFlights = []; n.lootSpace = null; n.linger = 0; n.dropQueue = []; n.enemies = []; n.reserve = []; n.pack = null; n.door = null; n.entry = null; n.descend = null; n.goblin = null; n.curio = null; n.curioAt = null; clearCorpses();
  S.g.heroes.forEach(h => { h.downed = false; h.dfx = undefined; h.hp = maxHp(h); h.atb = 0; h.queued = null; });   // no relight: they wake in town (#235)
  n.location = 'town'; n.phase = 'walk';
}

/** The sequence is on (the hold, the death screen, the town fading in). */
export const fallenActive = (): boolean => !!S.g.night?.fallen;
/** The sequence's beats as the page and the sound need them (null: none). */
export function fallenNow() { return S.g.night?.fallen ?? null; }

/** A click or Space: skip to town, from FALLEN.skipAt, never on a save's first wipe (bots may: they never see it). */
export function skipFallen(bot = false): boolean {
  const f = S.g.night?.fallen;
  if (!f || f.skip != null || f.t < F().skipAt || (f.first && !bot)) return false;
  if (!f.town) fallenToTown();
  f.skip = f.t;
  return true;
}

/** Every step of the night (the night's clock: Esc holds it). */
export function updateFallen(dt: number) {
  const n = S.g.night, f = n?.fallen;
  if (!n || !f) return;
  f.t += dt;
  const t = f.t, B = F();
  const beat = (name: string, at: number, play: () => void) => { if (t >= at && !f.fired.includes(name)) { f.fired.push(name); if (f.skip == null && t < at + 0.5) play(); } };
  beat('bell', B.bell, () => sfx.aoj('fallen_bell'));
  beat('rain', B.black - 0.1, () => sfx.fallenRain(true));
  beat('doors', B.doors, () => sfx.aoj('fallen_grind'));
  [0, 0.12, 0.45, 0.57].forEach((d, k) => beat('out' + k, B.out + d, () => sfx.aoj('fallen_step')));   // two heavy steps each
  beat('heave', B.heave, () => sfx.aoj('fallen_heave'));
  for (let k = 0; k < 4; k++) beat('body' + k, B.heave + k * B.bodyGap + B.flySec, () => sfx.fallenBody(k));   // each hero's own: plate, leather, robe, staff
  [0, 0.12, 0.42, 0.54].forEach((d, k) => beat('back' + k, B.back + d, () => sfx.aoj('fallen_step')));
  beat('shut', B.shut, () => sfx.aoj('fallen_shut'));
  beat('spark', B.spark, () => sfx.aoj('fallen_breath'));
  if (!f.town && t >= B.black) fallenToTown();
  if (t >= B.title && t < B.dark && f.skip == null && front()) f.seen = true;   // its numbers were on screen
  if (t >= B.town && !f.fired.includes('card')) { f.fired.push('card'); if (f.seen && f.skip == null) n.runCard = null; }   // seen to the end: no run end card (the death screen carried it)
  if (f.skip != null ? t >= f.skip + B.skipSec : t >= B.end) { n.fallen = null; sfx.fallenRain(false); }
}
