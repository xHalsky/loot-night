// The party's voices (#248; docs/design/party-voices.md, party-lines.md): who the three are, what each kind of line may
// be, and the slots a line can carry. The lines themselves are src/data/party.gen.ts, built from the lines doc by
// tools/party-lines/gen.py; tools/party-lines-check/check.ts fails on a line that breaks a cap or a voice rule.
// Not balance: the pacing numbers (gaps, tiers, the buzz) are in config/tuning.ts.
import { PARTY_ROWS, PARTY_THREADS, PARTY_NEEDS, type Who, type PartyRow, type PartyThread } from './party.gen';
export { PARTY_ROWS, PARTY_THREADS, type Who, type PartyRow, type PartyThread };

/** B Billy plays Hudzor the Mage, M Mike Hixx the Rogue, L Lance Arkbishop the Priest (the heroes' ids in the code). */
export const WHO: Record<Who, { name: string; hero: 'mage' | 'rogue' | 'healer' }> = {
  B: { name: 'Billy', hero: 'mage' },
  M: { name: 'Mike', hero: 'rogue' },
  L: { name: 'Lance', hero: 'healer' },
};
export const WHO_BY_HERO: Record<string, Who> = { mage: 'B', rogue: 'M', healer: 'L' };
export const WHO_BY_NAME: Record<string, Who> = { Billy: 'B', Mike: 'M', Lance: 'L' };

/** What a line is for, and so how long it may be (after its slots are filled). */
export type Kind = 'fight' | 'bubble' | 'away' | 'back' | 'town';
/** Characters: a fight line is one bubble line, any other bubble line two (28 each); an away text, her phone's; the
 *  welcome back a bubble; Ravenhold the town's bubble. */
export const CAP: Record<Kind, number> = { fight: 28, bubble: 56, away: 60, back: 56, town: 26 };

const KIND_OF: Record<string, Kind> = {};
const add = (kind: Kind, ...ts: string[]) => ts.forEach(t => { KIND_OF[t] = kind; });
add('fight', 'PULL', 'FIGHT', 'CRIT', 'LOW', 'DOWN', 'REVIVE', 'BOSS_START');
add('bubble', 'WALK', 'WIPE', 'BOSS_DOWN', 'LEGEND', 'DROP_RARE', 'GOLD', 'GOBLIN', 'GOBLIN_CAUGHT', 'GOBLIN_ESCAPED', 'CURIO',
  'FLOOR_START', 'DOOR', 'BOSS_NEXT', 'LOOT_LEFT', 'BANKED', 'BUFF', 'MAGE_KILLS_BOSS', 'BACKSTAB', 'AMBIENT', 'UPGRADE');
add('away', 'AWAY_NOTICE', 'AWAY_NAG', 'AWAY_MUTINY', 'AWAY_AGAIN', 'AWAY_FIGHT', 'AWAY_WALK', 'AWAY_HOLD',
  'EV_WIPE', 'EV_BOSS', 'EV_RARE', 'EV_LEGEND', 'EV_LOW', 'EV_GOBLIN');
add('back', 'BACK', 'BACK_WIPE', 'BACK_EPIC', 'BACK_BOSS', 'BACK_AGAIN');
add('town', 'TOWN');
/** The kind of a trigger's lines, or undefined for a trigger the doc has no kind for (the check fails on it). */
export const kindOf = (trigger: string): Kind | undefined => KIND_OF[trigger];
export const TRIGGERS = Object.keys(KIND_OF);

/** The slots a line may carry ({time}, ...), each at its largest value: the check fills every one with it. */
export const SLOT_MAX: Record<string, string> = { time: '23:59', pulls: '99', revives: '99', secs: '999', floor: '99', gold: '9999', deaths: '9', n: '9' };
export type SlotValues = Partial<Record<keyof typeof SLOT_MAX, string | number>>;
const SLOT_RE = /\{(\w+)\}/g;
export const slotsOf = (line: string): string[] => [...line.matchAll(SLOT_RE)].map(m => m[1]);
/** A line with its slots filled from what the game knows; null if it needs one the game has no value for now. */
export function fill(line: string, v: SlotValues): string | null {
  let ok = true;
  const s = line.replace(SLOT_RE, (_, k: string) => { const x = v[k]; if (x === undefined) ok = false; return String(x ?? ''); });
  return ok ? s : null;
}
/** The same line at its longest (what the check measures). */
export const widest = (line: string) => line.replace(SLOT_RE, (_, k: string) => SLOT_MAX[k] ?? '{' + k + '}');

/** What a line needs beyond its trigger, by its text (the doc's [dungeon], [town] or [clean] at its end, #551). */
export const NEEDS: Record<string, 'dungeon' | 'town' | 'clean' | undefined> = PARTY_NEEDS;
/** Every single line by speaker and trigger, and the threads by trigger (built once). */
export const SINGLES: Record<string, Partial<Record<Who, string[]>>> = {};
for (const [who, trig, lines] of PARTY_ROWS) ((SINGLES[trig] ??= {})[who] ??= []).push(...lines);
export const THREADS: Record<string, PartyThread[]> = {};
for (const t of PARTY_THREADS) (THREADS[t.trigger] ??= []).push(t);
