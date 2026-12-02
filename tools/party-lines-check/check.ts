// The party's line pool check (#248): counts the lines and FAILS on a line over its cap (slots filled at their largest),
// an em dash, a banned term (a meme, a film or game name, a real name), or a capital letter or "!" in a Lance line.
// Also: every trigger has a kind, every slot exists, a thread's turns are real speakers.
//   npx tsx tools/party-lines-check/check.ts        (0 failures, or exit 1)
// Rebuild the data first after editing the doc:  python3 tools/party-lines/gen.py
import { pathToFileURL } from 'node:url';
import { PARTY_ROWS, PARTY_THREADS, CAP, SLOT_MAX, kindOf, slotsOf, widest, type Who } from '../../src/data/party';

/** Terms the pool may not carry (the town chat's no-memes rule, aoj-world.md, the decisions log's "never a film or a
 *  real game by name; a quote is exact only up to five words"; the old character names and real people). */
export const BANNED: [string, RegExp][] = [
  ['meme', /\b(leeroy|jenkins|rick ?roll\w*|poggers|kekw|yeet|stonks|gigachad|skill issue|git gud|all your base|doge|pepe|sussy|among us|big chungus|nyan cat)\b/i],
  ['film', /(terminator|schwarzenegger|stallone|predator|\baliens?\b|rambo|die hard|the matrix|blade runner|star wars|\bjedi\b|\byoda\b|lord of the rings|gandalf|harry potter|back to the future|marty mcfly|robocop|total recall|commando|chopper|i'll be back|hasta la vista|great scott|gigawatts|nuke it from orbit|game over man|if it bleeds|construct additional|buy that for a dollar|know more|tears in rain|ain't got time)/i],
  ['game', /(warcraft|\bwow\b|diablo|runescape|everquest|ultima online|lineage|guild wars|final fantasy|\bff ?xiv\b|\bquake\b|quad damage|unreal tournament|counter-strike|fortnite|minecraft|zelda|mario|pokemon|dark souls|elden ring|skyrim|dota|league of legends)/i],
  ['name', /(pawel|paweł|halsky|kuba|danny|magoo|garrote|healero|knightenstein|discord|twitch|youtube|tiktok|reddit|google|facebook)/i],
];

export interface Line { who: Who; trigger: string; text: string; where: string; thread?: string }
/** Every line in the pool with where it is (a row or a thread turn). */
export function allLines(): Line[] {
  const out: Line[] = [];
  PARTY_ROWS.forEach(([who, trigger, lines], i) => lines.forEach(text => out.push({ who, trigger, text, where: `row ${i + 1} (${who} | ${trigger})` })));
  for (const t of PARTY_THREADS) t.turns.forEach(([who, text], i) => out.push({ who, trigger: t.trigger, text, where: `thread ${t.id} turn ${i + 1}`, thread: t.id }));
  return out;
}

/** What is wrong with one line (empty if nothing): its cap, a dash, a banned term, Lance's capitals, an unknown slot. */
export function lineFails(l: Line): string[] {
  const f: string[] = [], kind = kindOf(l.trigger);
  if (!kind) return [`${l.where}: trigger ${l.trigger} has no kind`];
  const text = widest(l.text), cap = CAP[kind];
  if (text.length > cap) f.push(`${l.where}: ${text.length} > ${cap} (${kind}): "${text}"`);
  if (/[—–]/.test(l.text)) f.push(`${l.where}: an em or en dash: "${l.text}"`);
  for (const [what, re] of BANNED) if (re.test(l.text)) f.push(`${l.where}: banned ${what} term (${re.exec(l.text)![0]}): "${l.text}"`);
  if (l.who === 'L' && /[A-Z!]/.test(l.text.replace(/\{\w+\}/g, ''))) f.push(`${l.where}: a capital letter or "!" in a Lance line: "${l.text}"`);
  for (const s of slotsOf(l.text)) if (!(s in SLOT_MAX)) f.push(`${l.where}: unknown slot {${s}}`);
  if (!l.text.trim()) f.push(`${l.where}: an empty line`);
  return f;
}

export function checkParty(): { fails: string[]; warns: string[]; counts: Record<string, { singles: number; threads: number; turns: number }>; total: { singles: number; threads: number; turns: number } } {
  const fails: string[] = [], warns: string[] = [];
  const lines = allLines();
  for (const l of lines) fails.push(...lineFails(l));
  for (const t of PARTY_THREADS) {
    if (t.turns.length < 2 || t.turns.length > 4) fails.push(`thread ${t.id}: ${t.turns.length} turns (2 to 4)`);
    if (!/^A?T\d+$/.test(t.id)) fails.push(`thread ${t.id}: an odd id`);
    if (t.id.startsWith('AT') !== (kindOf(t.trigger) === 'away')) fails.push(`thread ${t.id}: away threads are ATnn and only they`);
  }
  const ids = PARTY_THREADS.map(t => t.id); if (new Set(ids).size !== ids.length) fails.push('a thread id is used twice');
  const seen = new Map<string, string>();   // the same words by the same speaker twice (a repeat waiting to happen)
  for (const l of lines) { const k = l.who + '|' + l.text; if (seen.has(k) && !l.thread) warns.push(`${l.where}: the same line as ${seen.get(k)}: "${l.text}"`); else seen.set(k, l.where); }
  const counts: Record<string, { singles: number; threads: number; turns: number }> = {};
  const part = (trigger: string, id?: string) => id?.startsWith('AT') || trigger.startsWith('AWAY_') ? 'C away texts' : trigger.startsWith('EV_') ? 'D events while away' : trigger.startsWith('BACK') ? 'E coming back' : trigger === 'TOWN' ? 'F Ravenhold' : id ? 'B dungeon threads' : 'A dungeon singles';
  for (const [, trigger, ls] of PARTY_ROWS) (counts[part(trigger)] ??= { singles: 0, threads: 0, turns: 0 }).singles += ls.length;
  for (const t of PARTY_THREADS) { const c = (counts[part(t.trigger, t.id)] ??= { singles: 0, threads: 0, turns: 0 }); c.threads++; c.turns += t.turns.length; }
  const total = { singles: 0, threads: 0, turns: 0 };
  for (const c of Object.values(counts)) { total.singles += c.singles; total.threads += c.threads; total.turns += c.turns; }
  return { fails, warns, counts, total };
}

export function report(): number {
  const r = checkParty();
  for (const k of Object.keys(r.counts).sort()) console.log(`${k.padEnd(22)} ${String(r.counts[k].singles).padStart(4)} singles   ${String(r.counts[k].threads).padStart(3)} threads (${r.counts[k].turns} turns)`);
  console.log(`${'total'.padEnd(22)} ${String(r.total.singles).padStart(4)} singles   ${String(r.total.threads).padStart(3)} threads (${r.total.turns} turns)`);
  for (const w of r.warns) console.log('warn ' + w);
  for (const f of r.fails) console.log('FAIL ' + f);
  console.log(r.fails.length ? `${r.fails.length} failures` : '0 failures');
  return r.fails.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(report() ? 1 : 0);
