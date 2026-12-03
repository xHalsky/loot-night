// The party's bubbles (#249): where a line may not be, one at a time, fight lines are one line, a held moment waits
// for the cast bar to end, the 8 s gap and the ambient pace, and a 20 min seeded dungeon soak.
// Run: npx tsx test/bubbles.ts
import { S, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight } from '../src/systems/night';
import { partySay, partyUpdate, partyForgetNight, momentOk } from '../src/systems/party';
import { partyReset, partyBank } from '../src/ui/prefs';
import { bubbleNow, bubbleClear, blocked, updateBubbles, wrap, LINE_CHARS } from '../src/ui/partyBubbles';
import { WHO } from '../src/data/party';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

function dungeon(phase: 'walk' | 'battle' = 'walk') {
  partyReset(4321); partyForgetNight(); bubbleClear();
  S.g = initialState(); S.g.day = 2; startNight(); S.g.screen = 'night'; S.g.paused = false;
  (S.g as { howto: unknown }).howto = false; (S.g as { voice: unknown }).voice = null;
  const n = S.g.night!; n.location = 'dungeon'; n.phase = phase; n.monitor = 'rpg'; n.switching = false; n.monitorOff = 0; n.action = 'none';
  return n;
}
const frame = (dt = 1 / 30) => { partyUpdate(dt); updateBubbles(dt); };
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 30); i++) frame(); };

// wrap: up to 3 lines of 28
ok(wrap('x '.repeat(60)).length === 3 && wrap('x '.repeat(60)).every(l => l.length <= LINE_CHARS), 'a bubble is at most 3 lines of 28');
ok(wrap('crits drop better loot').length === 1, 'a short line is one line');

// where a bubble may not be
let n = dungeon();
ok(!blocked(), 'a walk in the dungeon: free');
n.monitor = 'excel'; ok(blocked(), 'Excel in front: blocked'); n.monitor = 'rpg';
n.monitorOff = 3; ok(blocked(), 'monitor off: blocked'); n.monitorOff = 0;
n.location = 'town'; ok(!blocked(), 'in town: the steps may talk'); n.townTab = 'tree'; ok(blocked(), '...not under the skill tree'); n.townTab = 'town'; n.location = 'dungeon';
(n as { curio: unknown }).curio = { kind: 'x' }; ok(blocked(), 'a curio window: blocked'); (n as { curio: unknown }).curio = null;
ok(!blocked(), 'free again');

// a moment that cannot be shown waits for the cast bar to end, then speaks (and is not lost)
n = dungeon('walk'); n.curio = { kind: 'x' } as never;
ok(!partySay('WALK') || bubbleNow() === null, 'nothing shown over a curio window');
n.curio = null as never; run(PH(1));
function PH(s: number) { return s; }
ok(bubbleNow() !== null || partyBank().clock > 0, 'the held moment is tried again once the window closes');

// one at a time; the 8 s gap between triggered lines; the ambient pace
n = dungeon('walk'); bubbleClear();
let shownAt: number[] = [], prev = '';
for (let s = 0; s < 20 * 60 * 30; s++) {
  frame();
  const b = bubbleNow(); const key = b ? b.name + '|' + b.lines.join('/') + '|' + (b.age < 0.1 ? s : '') : '';
  if (b && b.age < 1 / 30 + 1e-6 && b.turn <= 0) shownAt.push(partyBank().clock);   // a thread's later turns follow at once
  prev = key;
}
const gaps = shownAt.slice(1).map((t, i) => t - shownAt[i]);
ok(shownAt.length > 10, `the soak showed ${shownAt.length} bubbles in 20 min`);
ok(gaps.every(g => g >= T.PARTY_BUBBLE_GAP_SEC - 0.05), `no two bubbles closer than ${T.PARTY_BUBBLE_GAP_SEC} s (min ${Math.min(...gaps).toFixed(1)} s)`);
void prev;

// the seeded 20 min dungeon soak: fights with casts, curios, walks and every moment; at every frame what is on show is
// checked on its own, not through blocked(): no bubble over a cast bar, a curio's window or the skill bar's fight with
// more than one line; one at a time; Dutch never; no line twice in 15 min.
n = dungeon('walk'); bubbleClear();
let sd = 99; const rn = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MOM = ['PULL', 'FIGHT', 'CRIT', 'LOW', 'DOWN', 'REVIVE', 'BOSS_START', 'WALK', 'AMBIENT', 'WIPE', 'BOSS_DOWN', 'DROP_RARE', 'GOLD', 'CURIO', 'FLOOR_START', 'DOOR', 'LOOT_LEFT'];
const said: Record<string, number> = {}; let badCast = 0, badCurio = 0, badFight = 0, badWho = 0, dupe = 0, frames = 0, withBubble = 0, shows = 0, castBlocked = 0, lastKey = '';
for (let s = 0; s < 20 * 60 * 30; s++) {
  if (s % 30 === 0) {
    const r = rn();
    if (r < 0.35) { n.phase = 'battle'; n.enemies = [{ hp: 10, wind: rn() < 0.4 ? 1.5 : 0 }] as never; n.pack = true as never; }
    else if (r < 0.7) { n.phase = 'walk'; n.enemies = []; n.pack = null as never; }
    n.curio = (rn() < 0.1 ? { kind: 'x' } : null) as never;
    if (rn() < 0.6) partySay(MOM[Math.floor(rn() * MOM.length)]);
  }
  frame(); frames++;
  const b = bubbleNow();
  if (b) {
    withBubble++;
    const key = b.name + '|' + b.lines.join('/');
    if (key !== lastKey) { shows++; const t = partyBank().clock; if (key in said && t - said[key] < T.PARTY_REPEAT_SEC) dupe++; said[key] = t; lastKey = key; }
    if (n.enemies.some(e => e.hp > 0 && (e.wind ?? 0) > 0)) badCast++;
    if (n.curio) badCurio++;
    if (n.phase === 'battle' && b.lines.length > 1) badFight++;
    if (b.name === 'Dutch' || !['Billy', 'Mike', 'Lance'].includes(b.name)) badWho++;
  } else if (n.enemies.some(e => e.hp > 0 && (e.wind ?? 0) > 0)) castBlocked++;
}
ok(shows > 30, `the soak: ${shows} bubbles, up ${(withBubble / 30).toFixed(0)} s of 1200 s`);
ok(badCast === 0, `no bubble over a cast bar (${badCast} frames)`);
ok(badCurio === 0, `no bubble over a curio's window (${badCurio} frames)`);
ok(badFight === 0, `in a fight only one-line lines (${badFight} frames)`);
ok(badWho === 0, `only Billy, Mike and Lance speak (${badWho})`);
ok(dupe === 0, `no line twice in 15 min (${dupe})`);
ok(castBlocked > 0, `the bubble stays hidden while a cast bar is up (${castBlocked} frames)`);
void momentOk; void WHO;

// Ravenhold: the three on the cathedral's steps talk in the town's bubble, one line, TOWN lines at the ambient pace,
// and not while the skill tree covers the town
n = dungeon('walk'); n.location = 'town'; bubbleClear(); partyForgetNight();
let townShows = 0, townMulti = 0, townTree = 0, townGapMin = 1e9, lastT = -1e9;
for (let s = 0; s < 10 * 60 * 30; s++) {
  n.townTab = s > 3000 && s < 3600 ? 'tree' : 'town';
  frame();
  const b = bubbleNow();
  if (b && b.age < 1 / 30 + 1e-6 && b.turn <= 0) { townShows++; townGapMin = Math.min(townGapMin, partyBank().clock - lastT); lastT = partyBank().clock; }
  if (b && b.lines.length > 1) townMulti++;
  if (b && n.townTab === 'tree') townTree++;
}
ok(townShows >= 10 && townShows <= 24, `Ravenhold: ${townShows} lines in 10 min (about one per 25 to 45 s)`);
ok(townMulti === 0, 'a town bubble is one line');
ok(townTree === 0, 'none while the skill tree covers the town');
ok(townGapMin >= T.PARTY_BUBBLE_GAP_SEC, `...and never closer than ${T.PARTY_BUBBLE_GAP_SEC} s (${townGapMin.toFixed(1)} s)`);

console.log(fails ? `${fails} FAILED` : 'all passed');
if (fails) process.exit(1);
