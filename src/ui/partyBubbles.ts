import { S } from '../core/state';
import { T } from '../config/tuning';
import { setPartySink, type Utter } from '../systems/party';
import { WHO, type Who } from '../data/party';
import { phoneShown } from '../render/phoneView';

// The party's bubbles (#249; docs/design/party-voices.md section 3): what Billy, Mike and Lance say in the dungeon, over
// the speaker, one at a time. This holds what is up and where it may not be; the renderer draws it (render/rpgView.ts).

export const LINE_CHARS = 28;   // a bubble line: 28 characters, up to three lines

/** Word-wrap to lines of at most LINE_CHARS (a word longer than that is cut). */
export function wrap(text: string, max = LINE_CHARS): string[] {
  const out: string[] = []; let cur = '';
  for (const w of text.split(' ')) {
    if (!cur) cur = w; else if ((cur + ' ' + w).length <= max) cur += ' ' + w; else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  return out.map(l => l.slice(0, max)).slice(0, 3);
}

interface Up { who: Who; hero: string; lines: string[]; age: number; sec: number; turn: number; loc: string }
let up: Up | null = null;

/** Is the RPG in front, with nothing laid over the party (Excel, an alt-tab, the monitor off, the phone in your hand,
 *  her on your lap, a minigame, a cable fix, the lean-in view)? The lines are for you to read, so they wait. */
export function rpgInFront(): boolean {
  const n = S.g.night;
  if (!n || S.g.screen !== 'night') return false;
  return n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0 && n.action === 'none' && !n.unplugged && !n.lap && !n.game && !n.lean && !n.herAsk && !phoneShown() && !(S.g.voice && S.g.howto);
}

/** Where a bubble may not be: over a cast bar (an enemy winding up), a curio's window, the floor map, the death screen,
 *  the party hidden in a door or out on a Backstab. In a fight only a one-line line fits between the casts. */
export function blocked(u?: { lines: string[] } | null): boolean {
  const n = S.g.night;
  if (n && n.location === 'town') return !rpgInFront() || n.townTab === 'tree';   // on the cathedral's steps: not under the skill tree or the death screen
  if (!n || n.location !== 'dungeon' || !rpgInFront()) return true;
  if (n.fallen || n.paths || n.phase === 'mapChoice' || n.phase === 'descend' || n.phase === 'fallen') return true;
  if (n.curio) return true;   // the choice's window (ask, pick, sneak) is over the picture
  if (n.enemies.some(e => e.hp > 0 && (e.wind ?? 0) > 0)) return true;   // no cast bar under a bubble: none while anything winds up
  if (u && n.phase === 'battle' && u.lines.length > 1) return true;   // in a fight, one line only
  return false;
}

const sink = {
  gapSec: T.PARTY_BUBBLE_GAP_SEC,
  busy: () => up !== null,
  ready(u: Utter) {
    const n = S.g.night;
    if (!n) return false;
    const hero = S.g.heroes.find(h => h.id === WHO[u.who].hero);
    if (!hero || hero.strike) return false;   // out on a Backstab: not there to talk
    return !blocked({ lines: wrap(u.text) });
  },
  show(u: Utter, sec: number) { up = { who: u.who, hero: WHO[u.who].hero, lines: S.g.night?.location === 'town' ? [u.text] : wrap(u.text), age: 0, sec, turn: u.thread ? (u.turn ?? 0) : -1, loc: S.g.night?.location ?? 'dungeon' }; },
};
setPartySink(sink);

/** Each frame: the line's clock runs while it is shown; it stands still, hidden, while something has covered the spot. */
export function updateBubbles(dt: number) {
  if (!up) return;
  if (S.g.screen !== 'night' || S.g.paused) return;
  if (!S.g.night || (S.g.night.location !== up.loc)) { up = null; return; }   // he left: the line goes with him
  if (S.g.night.location === 'dungeon' && S.g.night.phase === 'battle' && up.lines.length > 1) { up = null; return; }   // a fight began under a long line: it is cut, not held
  if (blocked()) return;
  up.age += dt;
  if (up.age >= up.sec) up = null;
}

/** What the renderer draws now, or null: the speaker's hero id, his name in the class colour, the lines, how long it is up. */
export function bubbleNow(): { hero: string; who: Who; name: string; lines: string[]; age: number; sec: number; down: boolean; index: number; turn: number } | null {
  if (!up || blocked(up)) return null;
  const index = S.g.heroes.findIndex(h => h.id === up!.hero);
  if (index < 0) return null;
  return { hero: up.hero, who: up.who, name: WHO[up.who].name, lines: up.lines, age: up.age, sec: up.sec, down: !!S.g.heroes[index].downed, index, turn: up.turn };
}
/** For the tests. */
export const bubbleClear = () => { up = null; };
