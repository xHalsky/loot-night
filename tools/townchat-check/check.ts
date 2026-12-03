// Ravenhold's chat pool check (#252): counts the lines and FAILS on a line over 26 characters once every slot is filled with
// every value it can take, an em dash, a banned term (a meme, a film or game, a real name, the player's own life, the room, the
// night), a persona under 8 lines, a thread outside 2 to 3 lines, a duplicate line, fewer than 30 names or a persona under 3
// names, a name that does not fit its tag and its bubble, a category over about 20% of the pool.
//   npx tsx tools/townchat-check/check.ts           (0 failures, or exit 1)
//   npx tsx tools/townchat-check/check.ts --table   (the lines and names as markdown tables, for Paweł to cut and add to)
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SINGLES, THREADS, NAMES, CATS, PERSONAS, WEIGHTS, BANNED as OWN_BANNED, ROLES, FLOORS, PRICES, RARITIES, NS, type Line } from '../../src/data/townchat';
import { BANNED } from '../party-lines-check/check';
import { layout, hasGlyph } from '../../src/text/atlas';

export const CAP = 26;
/** The bubble stays under about 110 px (design doc section 1) for the line; with the speaker's name before it, no wider than 160 (the 0.154.0 town's widest was 147). */
export const LINE_PX = 110, BUBBLE_PX = 160;
/** The building names the town has (render/page/town.js SPOTS: the town's live data), by door id. */
export function townNames(): Record<string, string> {
  const src = readFileSync(new URL('../../src/render/page/town.js', import.meta.url), 'utf8');
  const out: Record<string, string> = {};
  for (const m of src.matchAll(/\{ id: '(\w+)', name: '([^']+)', kind: '(\w+)'/g)) if (m[3] !== 'gate') out[m[1]] = m[2];
  return out;
}
/** Every filled form of a template: each slot taking each of its values (a {building} only the doors the line is said at). */
export function expand(text: string, doors: string[] | null, names = townNames()): string[] {
  const vals: Record<string, string[]> = {
    role: ROLES, floor: [...new Set(FLOORS)].map(String), n: NS.map(String), price: PRICES, rarity: RARITIES,
    name: NAMES.map(n => n.name), building: (doors ? doors.filter(d => d in names).map(d => names[d]) : Object.values(names)),
  };
  let out = [text];
  for (const k of Object.keys(vals)) if (text.includes('{' + k + '}')) out = out.flatMap(t => vals[k].map(v => t.split('{' + k + '}').join(v)));
  return out;
}
const DOOR_IDS = ['appraiser', 'auction', 'merchant', 'forge', 'library', 'treasury', 'training', 'inn'];
const doorsOf = (where: string[]) => { const d = where.filter(w => DOOR_IDS.includes(w)); return d.length && !where.includes('door') && !where.includes('any') ? d : null; };
const BAD: [string, RegExp][] = [...BANNED, ['own', new RegExp('(^|[^a-z])(' + OWN_BANNED.filter(w => /^[a-z ]+$/.test(w)).map(w => w.replace(/ /g, ' ')).join('|') + ')([^a-z]|$)', 'i')]];

export interface Entry { text: string; where: string[]; cat: string; persona?: string; kind: 'single' | 'thread'; id: string }
export function entries(): Entry[] {
  const out: Entry[] = SINGLES.map((l, i) => ({ text: l.text, where: l.where, cat: l.cat, persona: l.persona, kind: 'single' as const, id: 'S' + (i + 1) }));
  THREADS.forEach((t, i) => t.lines.forEach((l, k) => out.push({ text: l.text, where: t.where, cat: l.c ?? t.cat, persona: l.p?.join('/'), kind: 'thread' as const, id: `T${i + 1}.${k + 1}` })));
  return out;
}
/** What is wrong with one template (empty if nothing). */
export function lineFails(e: { text: string; where: string[]; id: string }): string[] {
  const f: string[] = [];
  let worst = '';
  for (const t of expand(e.text, doorsOf(e.where))) if (t.length > worst.length) worst = t;
  if (worst.length > CAP) f.push(`${e.id}: ${worst.length} > ${CAP}: "${worst}"`);
  if (/[—–]/.test(e.text)) f.push(`${e.id}: an em or en dash: "${e.text}"`);
  for (const [what, re] of BAD) if (re.test(e.text)) f.push(`${e.id}: banned ${what} term (${re.exec(e.text)![0].trim()}): "${e.text}"`);
  if (!e.text.trim()) f.push(`${e.id}: an empty line`);
  for (const ch of e.text.replace(/\{\w+\}/g, '')) if (!hasGlyph('tiny', ch)) f.push(`${e.id}: Tiny5 has no "${ch}": "${e.text}"`);
  return f;
}
export const widthOf = (s: string) => layout('tiny', s).w;

export function checkTown() {
  const fails: string[] = [], all = entries(), names = townNames();
  for (const e of all) fails.push(...lineFails(e));
  const seen = new Map<string, string>();
  for (const e of all) { const k = e.text.toLowerCase(); if (seen.has(k)) fails.push(`${e.id}: a duplicate of ${seen.get(k)}: "${e.text}"`); else seen.set(k, e.id); }
  for (const p of PERSONAS) {
    const own = SINGLES.filter(l => l.persona === p).length;
    if (own < 8) fails.push(`persona ${p}: ${own} own lines (8 needed)`);
    for (const l of SINGLES) if (l.persona === p && !(WEIGHTS[p][l.cat]! > 0)) fails.push(`persona ${p} has its own line in a category it never talks about: "${l.text}"`);
    if (NAMES.filter(n => n.persona === p).length < 3) fails.push(`persona ${p}: fewer than 3 names`);
  }
  for (const l of SINGLES) if (!l.persona && !PERSONAS.some(p => (WEIGHTS[p][l.cat] ?? 0) > 0)) fails.push(`nobody says "${l.text}"`);
  THREADS.forEach((t, i) => {
    if (t.lines.length < 2 || t.lines.length > 3) fails.push(`T${i + 1}: ${t.lines.length} lines (2 to 3)`);
    t.lines.forEach((l, k) => { for (const p of l.p ?? []) if (!((WEIGHTS[p][l.c ?? t.cat]) ?? 0)) fails.push(`T${i + 1}.${k + 1}: ${p} never talks about ${l.c ?? t.cat}`); if (!l.p && !PERSONAS.some(p => (WEIGHTS[p][l.c ?? t.cat] ?? 0) > 0)) fails.push(`T${i + 1}.${k + 1}: nobody says it`); });
    if (t.lines[0].p === undefined && false) fails.push('');
  });
  if (NAMES.length < 30) fails.push(`${NAMES.length} names (30 needed)`);
  if (new Set(NAMES.map(n => n.name.toLowerCase())).size !== NAMES.length) fails.push('a name twice');
  if (NAMES.filter(n => n.portal).length !== 1) fails.push('exactly one portal runner');
  if (NAMES.filter(n => n.persona === 'waiter').some(n => !n.role)) fails.push('a waiter without his missing role');
  // a name fits its tag and the bubble's name line: no wider than the widest of the 13 the town had, with the widest line it may say
  const OLD = ['Stabby', 'Healzilla', 'Tankenstein', 'xXReaperXx', 'Arrowz', 'Pyromancer', 'Smite', 'Vex', 'Bubbles', 'Grimm', 'Lootalot', 'Lulu', 'Sir Pwnsalot'];
  const oldTag = Math.max(...OLD.map(widthOf)), widestLine = Math.max(...all.flatMap(e => expand(e.text, doorsOf(e.where)).map(widthOf)));
  for (const n of NAMES) {
    if (widthOf(n.name) > oldTag) fails.push(`name "${n.name}" is ${widthOf(n.name)} px, wider than the town's widest tag (${oldTag})`);
  }
  const bubble = Math.max(...NAMES.map(n => widthOf(n.name + ': ')));
  if (widestLine > LINE_PX) fails.push(`the widest line is ${widestLine} px (${LINE_PX} at most)`);
  if (bubble + widestLine + 7 > BUBBLE_PX) fails.push(`the widest bubble is ${bubble + widestLine + 7} px (${BUBBLE_PX} at most)`);
  // no category over about 20% of the pool
  const total = all.length, byCat = Object.fromEntries(CATS.map(c => [c, all.filter(e => e.cat === c).length]));
  for (const c of CATS) if (byCat[c] / total > 0.2) fails.push(`category ${c} is ${(100 * byCat[c] / total).toFixed(1)}% of the pool (about 20% at most)`);
  return { fails, total, singles: SINGLES.length, threads: THREADS.length, threadLines: all.length - SINGLES.length, names: NAMES.length, byCat, tag: oldTag, bubble: bubble + widestLine + 7, townNames: names };
}

const tbl = (h: string[], rows: string[][]) => [`| ${h.join(' | ')} |`, `|${h.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.map(c => c.replace(/\|/g, '\\|')).join(' | ')} |`)].join('\n');
export function tables(): string {
  const o: string[] = [];
  o.push('### Names (33)\n', tbl(['Name', 'Persona', 'Class', 'Rarity', 'Note'], NAMES.map(n => [n.name, n.persona, n.cls, n.rar, [n.portal ? 'walks into the great door, in every cast' : '', n.role ? `waits for a ${n.role}` : ''].filter(Boolean).join('; ')])));
  o.push('\n### Singles\n', tbl(['#', 'Category', 'Persona', 'Where', 'Line'], SINGLES.map((l: Line, i) => [String(i + 1), l.cat, l.persona ?? 'anyone', l.where.join(', '), l.text])));
  o.push('\n### Threads\n', tbl(['#', 'Category', 'Where', 'Turn', 'Who may say it', 'Line'], THREADS.flatMap((t, i) => t.lines.map((l, k) => [k ? '' : `T${i + 1}`, k ? '' : t.cat, k ? '' : t.where.join(', '), String(k + 1), l.p ? l.p.join(', ') : 'anyone', l.text]))));
  return o.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--table')) console.log(tables());
  else {
    const r = checkTown();
    console.log(`${r.total} lines: ${r.singles} singles + ${r.threads} threads (${r.threadLines} turns); ${r.names} names; widest tag ${r.tag} px, widest bubble ${r.bubble} px (the old town's: 147)`);
    console.log('by category: ' + CATS.map(c => `${c} ${r.byCat[c]} (${(100 * r.byCat[c] / r.total).toFixed(0)}%)`).join(', '));
    for (const f of r.fails) console.log('FAIL ' + f);
    console.log(r.fails.length ? `${r.fails.length} FAILED` : '0 failures');
    process.exit(r.fails.length ? 1 : 0);
  }
}
