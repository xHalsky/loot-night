// His thoughts (T7, docs/design/thoughts.md) and the word lint (thoughts §3, her guardrail 11). Run: npx tsx test/thought.ts
// 1. The fit check: every page of every thought, its slots at their longest values ({floor} two digits, the longest room, each of
//    tonight's goals), takes two rows at most of the box (476 px wide less 40), in the opener's dialogue font (`head`) from the atlas.
//    Nothing is shrunk to fit: a page that doesn't fit fails here and is listed.
// 2. His voice: no key, click, press or meter number in a thought; contractions are his; no em dash.
// 3. The word lint: every string literal in src/ (the dev panel and baked images aside), hers, his, the boys', the callouts', the
//    morning's, Excel's, against the never-lists. A hit that is about something else (the RPG's boss, his work boss, the boys' loot) is
//    reviewed once below with its reason; a hit about her that the specs give no new line for is KNOWN (listed for Pawel, not
//    rewritten). Anything new fails. "Allowance" survives only in code and docs.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { TUT, TARGET_LINES, TUT_SLOT_VALUES } from '../src/data/tutorial';
import { layout } from '../src/text/atlas';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// ---- 1. the fit check
const ROW_W = 476 - 40;   // the box on the desk (0.261.0)
const rows = (str: string) => { const ws = str.split(' '), out: string[] = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (layout('head', n).w > ROW_W && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; };
const room = TUT_SLOT_VALUES.room().reduce((a, b) => (b.length > a.length ? b : a), '');
const fills = (p: string): string[] => p === '{target}' ? TARGET_LINES.flatMap(fills) : [p.replace(/\{floor\}/g, '15').replace(/\{room\}/g, room)];
let pages = 0, worst = { n: 0, page: '' };
const over: string[] = [];
for (const [id, d] of Object.entries(TUT)) {
  if (d.form !== 'thought') continue;
  for (const raw of [d.body, ...(d.variants ?? []).map(v => v.body)].flatMap(b => b.split(' / '))) for (const page of fills(raw)) {
    pages++; const r = rows(page), w = layout('head', r[r.length - 1]).w;
    if (r.length > worst.n || (r.length === worst.n && w > layout('head', rows(worst.page).at(-1)!).w)) worst = { n: r.length, page };
    if (r.length > 2) over.push(`${id}: ${r.length} rows: ${page}`);
  }
}
const long = Object.entries(TUT).filter(([, d]) => d.form === 'thought').flatMap(([id, d]) => [d.body, ...(d.variants ?? []).map(v => v.body)].map(b => [id, b.split(' / ').length, d.weight] as const)).filter(([, n, w]) => n > (w === 'stop' ? 3 : 1));
ok(!long.length, 'pages: a stopping thought has 3 pages at most, a passing one 1 (thoughts.md)' + (long.length ? ' ' + JSON.stringify(long) : ''));
ok(!over.length, `fit: every page of every thought in two rows at most, slots at their longest (${pages} pages; the fullest: ${worst.n} rows, "${worst.page.slice(0, 60)}...")` + (over.length ? '\n  ' + over.join('\n  ') : ''));

// ---- 2. his voice in the thoughts
const thoughtTexts = Object.entries(TUT).filter(([, d]) => d.form === 'thought').flatMap(([id, d]) => [d.body, ...(d.variants ?? []).map(v => v.body), d.record ?? ''].map(t => [id, t] as const));
ok(thoughtTexts.every(([, t]) => !/\[[^\]]+\]|\b(press|click|tap)\b/i.test(t)), 'no key, click or press in a thought');
ok(thoughtTexts.every(([, t]) => !/\d/.test(t.replace(/\{floor\}/g, ''))), 'no number in a thought but the night\'s floor');
ok(thoughtTexts.every(([, t]) => !/—| - /.test(t)), 'no em dash or spaced dash');
ok(TARGET_LINES.every(l => /\{floor\}/.test(l)) && new Set([0, 1, 2, 3, 4, 5].map(d => TARGET_LINES.indexOf(TARGET_LINES[d % 3]))).size === 3, "tonight's goal: three lines, each names the floor");

// ---- 3. the word lint
const files: string[] = [];
const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|js)$/.test(f) && !/_img\.js$|glyphs\.gen\.ts$/.test(f)) files.push(p); } };
walk('src');
// thoughts §3 (his) and her guardrail 11 (hers), together
const NEVER = /\b(gave me|gave you|lets me|let me|let you|allow\w*|permission|curfew|grounded|not allowed|warden|her rules|my rules|won't let|she makes me|in trouble|the boss|ball and chain|mine)\b/i;
/** Reviewed: about something else. [file, word, a piece of the string, why] */
const OTHER: [RegExp, RegExp, string][] = [
  [/party\.gen\.ts|content\.ts|townchat\.ts|curios\.ts|shouts\.ts/, /^(mine|the boss)$/i, "the boys' and the town's loot talk, his loot shout, the RPG's boss"],
  [/heroes\.ts|tutorial\.ts|main\.ts|paths\.js|rpgView\.ts|battle\.ts|dungeon\.ts|small\.js|interrupts\.ts|lapsit\.ts|flee\.ts|itemCard\.ts|shard\.ts/, /^the boss$/i, "the RPG's boss, or his work boss on the phone"],
  [/prologue\.ts/, /^let me$/i, 'her "Let me guess.": no permission in it'],
  [/tutorial\.ts/, /^let me$/i, 'his "Let me just check the coast is clear." (Paweł\'s text pass 2026-12-20): no permission in it'],
];
/** Hits about her that no spec gives a new line for: listed for Pawel, not rewritten. [file, the line] */
const KNOWN: [string, string][] = [
  ['src/data/jessie.ts', "Found your hoodie. It's mine now."],
  ['src/data/bedLadder.ts', 'You hugged me and said "mine".'], ['src/data/bedLadder.ts', 'I let you.'],   // the bed ladder's morning (#625), the design chat's lines: a sword, and the duvet
  ['src/data/teases.ts', 'Never let me buy these again.'],   // the intro (#615), the design chat's line: her heels, no permission in it
];
const hits: string[] = [], known: string[] = [];
for (const f of files) {
  if (/panels\.ts$/.test(f)) continue;   // the dev panel
  const src = readFileSync(f, 'utf8').split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n').replace(/\s\/\/\s.*$/gm, '');
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
    const s = m[2].replace(/\\'/g, "'"); if (s.length > 400 || !/[a-z] [a-z]/i.test(s)) continue;   // a sentence, not an identifier or a key
    const h = NEVER.exec(s); if (!h) continue;
    if (OTHER.some(([fr, wr]) => fr.test(f) && wr.test(h[1]))) continue;
    if (KNOWN.some(([kf, kl]) => f === kf && s.includes(kl))) { known.push(`${f}: "${s.slice(0, 80)}"`); continue; }
    hits.push(`${f} (${h[1]}): "${s.slice(0, 100)}"`);
  }
}
ok(!hits.length, 'the word lint: no player string uses a never-word about her or him' + (hits.length ? ':\n  ' + hits.join('\n  ') : ''));
console.log(`     listed for Pawel (her lines, no new wording given): ${known.length}\n       ` + [...new Set(known)].join('\n       '));
const allSrc = files.filter(f => !/panels\.ts$/.test(f)).map(f => readFileSync(f, 'utf8').split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n').replace(/\s\/\/\s.*$/gm, '')).join('\n');
ok(![...allSrc.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)].some(m => /\ballowance\b/i.test(m[2]) && /[a-z] [a-z]/i.test(m[2])), '"Allowance" is in no player string (code and docs only)');
ok(allSrc.includes(`'Alright, but promise me you won\\'t stay up long.'`) && !allSrc.includes("Then you're mine"), 'the opener: "Alright, but promise me you won\'t stay up long." (Paweł\'s text pass 2026-12-20; never "Then you\'re mine", her guardrail 11)');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('PASS');
