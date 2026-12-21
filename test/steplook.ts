// The step's look (#473; claude/loot-night-step-look.md): the geometry of the dim, and the words in the box. Run: npx tsx test/steplook.ts
// 1. The outline is STEP_PAD + 1 px off the shape, one pixel thin, touching the lit area edge to edge; nothing past the layer's edge.
// 2. The lit area is every pixel within STEP_PAD + 0.5 of the shape (a mask's own pixels, not its bounds).
// 3. The dim comes in with the distance from the outline over STEP_RAMP px by the 4 x 4 Bayer threshold.
// 4. The text lint: every step's gold line and thought fit the box at STEP_BOX_W: two rows each at most, in `head`.
// (The pixels in Chrome: test/steplook.py.)
import { T } from '../src/config/tuning';
import { buildLook, dimmed, discOffsets, FRAME_W as W, type StepShape } from '../src/render/stepLook';
import { TUT, TUT_SLOT_VALUES, TARGET_LINES } from '../src/data/tutorial';
import { stepKind } from '../src/systems/tutorial';
import { layout } from '../src/text/atlas';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const PAD = T.STEP_PAD, RAMP = T.STEP_RAMP;
ok(PAD === 2 && T.STEP_SHADE === 0.4 && RAMP === 6 && T.STEP_BOX_W === 300, 'the spec\'s numbers: STEP_PAD 2, STEP_SHADE 0.4, STEP_RAMP 6, STEP_BOX_W 300');

// ---- 1 and 2: a rectangle
{
  const r: [number, number, number, number] = [100, 80, 40, 30];
  const L = buildLook([{ rect: r, clip: [0, 0, 640, 360] }], PAD, RAMP);
  const lit = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < 360 && L.lit[y * W + x] === 1, ol = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < 360 && L.outline[y * W + x] === 1;
  ok(lit(r[0] - PAD, r[1] + 10) && !lit(r[0] - PAD - 1, r[1] + 10) && lit(r[0] + r[2] - 1 + PAD, r[1] + 10) && !lit(r[0] + r[2] + PAD, r[1] + 10), `a rectangle: lit ${PAD} px out on the left and right (and no further)`);
  ok(ol(r[0] - PAD - 1, r[1] + 10) && ol(r[0] + r[2] + PAD, r[1] + 10) && ol(r[0] + 10, r[1] - PAD - 1) && ol(r[0] + 10, r[1] + r[3] + PAD), `the outline is exactly STEP_PAD + 1 = ${PAD + 1} px off each side's middle`);
  let n = 0, bad = 0, thick = 0, minD = 99, maxD = 0;
  for (let y = 0; y < 360; y++) for (let x = 0; x < W; x++) if (ol(x, y)) {
    n++;
    if (lit(x, y)) bad++;
    if (!(lit(x - 1, y) || lit(x + 1, y) || lit(x, y - 1) || lit(x, y + 1))) bad++;   // touching the lit area edge to edge
    // one pixel thin: no outline pixel has an outline neighbour on both sides along a line (a 2 px band would)
    if ((ol(x - 1, y) && ol(x + 1, y) && ol(x, y - 1)) || (ol(x, y - 1) && ol(x, y + 1) && ol(x - 1, y))) thick++;
    const dx = Math.max(r[0] - x, 0, x - (r[0] + r[2] - 1)), dy = Math.max(r[1] - y, 0, y - (r[1] + r[3] - 1)), d = Math.hypot(dx, dy);
    minD = Math.min(minD, d); maxD = Math.max(maxD, d);
  }
  ok(n > 0 && bad === 0, `every outline pixel is outside the lit area and touches it edge to edge (${n} pixels)`);
  ok(thick === 0, 'the outline is one pixel thin (no 2 px band, no spur)');
  ok(minD >= PAD + 0.5 && maxD <= PAD + 1.5, `every outline pixel is ${PAD + 0.5} to ${PAD + 1.5} px from the shape (${minD.toFixed(2)} to ${maxD.toFixed(2)})`);
  let missing = 0; for (let y = 0; y < 360; y++) for (let x = 0; x < W; x++) if (!lit(x, y) && !ol(x, y) && (lit(x - 1, y) || lit(x + 1, y) || lit(x, y - 1) || lit(x, y + 1))) missing++;
  ok(missing === 0, 'the outline is whole: every pixel touching the lit area edge to edge is on it');
  ok(L.bounds![0] === r[0] - PAD - 1 && L.bounds![1] === r[1] - PAD - 1 && L.bounds![2] === r[2] + 2 * (PAD + 1) && L.bounds![3] === r[3] + 2 * (PAD + 1), 'the look\'s bounds are the outline\'s: the shape grown by STEP_PAD + 1 each side');
}
// ---- a mask (a round building): lit is within PAD + 0.5 of the mask's own pixels, not of its bounds
{
  const cx = 300, cy = 150, R = 20, mask = (x: number, y: number) => (x - cx) ** 2 + (y - cy) ** 2 <= R * R;
  const s: StepShape = { rect: [cx - R, cy - R, 2 * R + 1, 2 * R + 1], mask, clip: [0, 0, 640, 360] };
  const L = buildLook([s], PAD, RAMP);
  let wrong = 0, cornerLit = 0;
  for (let y = cy - R - 6; y <= cy + R + 6; y++) for (let x = cx - R - 6; x <= cx + R + 6; x++) {
    let near = false; for (let j = -3; j <= 3 && !near; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= (PAD + 0.5) ** 2 && mask(x + i, y + j)) { near = true; break; }
    if ((L.lit[y * W + x] === 1) !== near) wrong++;
  }
  for (const [x, y] of [[cx - R, cy - R], [cx + R, cy - R], [cx - R, cy + R], [cx + R, cy + R]]) cornerLit += L.lit[y * W + x];
  ok(wrong === 0, 'a mask: lit is exactly the pixels within STEP_PAD + 0.5 of the mask\'s own pixels');
  ok(cornerLit === 0, 'a mask: its bounding box\'s corners (not its pixels) are not lit');
  ok(discOffsets(PAD).length === 21, 'the round pad: 21 offsets for STEP_PAD 2 (a square would have 25)');
}
// ---- the layer's edge
{
  const clip: [number, number, number, number] = [157, 8, 334, 232];
  const s: StepShape = { rect: [270, 0, 90, 60], clip };   // the cathedral's spires reach past the AOJ screen's top
  const L = buildLook([s], PAD, RAMP);
  let out = 0, top = 0;
  for (let y = 0; y < 360; y++) for (let x = 0; x < W; x++) if ((L.lit[y * W + x] || L.outline[y * W + x]) && (x < clip[0] || y < clip[1] || x >= clip[0] + clip[2] || y >= clip[1] + clip[3])) out++;
  for (let x = 270; x < 360; x++) top += L.lit[8 * W + x];
  ok(out === 0, 'nothing lit or outlined outside the target\'s own layer');
  ok(top > 0, 'the lit area reaches the layer\'s edge (the shape is cut by it, not by the pad)');
  // the outline does not run along the cut: no outline pixel on the layer's top row between the sides
  let along = 0; for (let x = 275; x < 355; x++) along += L.outline[7 * W + x] + L.outline[8 * W + x];
  ok(along === 0, 'no outline along the cut edge itself');
}
// ---- 3: the ramp
{
  const L = buildLook([{ rect: [300, 150, 20, 20], clip: [0, 0, 640, 360] }], PAD, RAMP);
  const frac = (d: number) => { let n = 0, m = 0; for (let y = 0; y < 360; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (L.lit[k] || L.outline[k]) continue; if (Math.abs(L.dist[k] - d) < 0.5 && x >= 323 && y > 155 && y < 165) { m++; if (dimmed(L, x, y, RAMP)) n++; } } return m ? n / m : -1; };
  const f1 = frac(1), f3 = frac(3), f5 = frac(5), f7 = frac(7);
  ok(f1 >= 0 && f1 < f3 && f3 < f5 && f5 <= 1, `the dim comes in with the distance (fraction dimmed at 1, 3, 5 px: ${f1.toFixed(2)}, ${f3.toFixed(2)}, ${f5.toFixed(2)})`);
  ok(f7 === 1, 'full strength from STEP_RAMP px out');
  let on = 0; for (let y = 0; y < 360; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if ((L.lit[k] || L.outline[k]) && dimmed(L, x, y, RAMP)) on++; }
  ok(on === 0, 'never dimmed on the lit area or the outline');
  const none = buildLook([], PAD, RAMP); let allDim = true; for (let y = 0; y < 360 && allDim; y += 7) for (let x = 0; x < W; x += 5) if (!dimmed(none, x, y, RAMP)) allDim = false;
  ok(allDim && none.bounds === null, 'no target (a story page): the whole frame is dimmed');
}

// ---- 4: the text lint
{
  const BOX = T.STEP_BOX_W, INNER = BOX - 28, head = (s: string) => layout('head', s).w;
  const sp = head('i i') - head('ii'), capW = (k: string) => head(k) + 10;
  const wrap = (str: string) => { const out: string[] = []; let cur = ''; for (const w of str.split(' ')) { const n = cur ? cur + ' ' + w : w; if (head(n) > INNER && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; };
  const wrapGold = (str: string) => {   // [Key] chips are caps of their own
    const out: number[] = []; let cw = 0, any = false;
    for (const word of str.split(' ')) {
      const m = /^\[([^\]]+)\](.*)$/.exec(word), w = m ? capW(m[1]) + (m[2] ? 1 + head(m[2]) : 0) : head(word), nw = any ? cw + sp + w : w;
      if (nw > INNER && any) { out.push(cw); cw = w; } else { cw = nw; any = true; }
    }
    if (any) out.push(cw); return out;
  };
  const longest = (xs: string[]) => xs.reduce((a, b) => (b.length > a.length ? b : a), '');
  const slotFill = (str: string) => str.replace(/\{(\w+)\}/g, (m, k: string) => k === 'floor' ? '15' : k in TUT_SLOT_VALUES ? longest(TUT_SLOT_VALUES[k as keyof typeof TUT_SLOT_VALUES]()) : m);
  const dynamic = new Set<string>();   // bodies whose words are made at the moment ({keys}, {windup}): their parts are checked in play
  const over: string[] = []; let thoughts = 0, golds = 0, worstW = 0;
  for (const [id, d] of Object.entries(TUT)) {
    const kind = stepKind(id); if (!kind) continue;
    const bodies = [d.body, ...(d.variants ?? []).map(v => v.body)];
    for (const raw of bodies) {
      if (/\{(keys|windup|target|cause|condition)\}/.test(raw) && !/\{(cause|condition)\}/.test(raw)) { dynamic.add(id); continue; }
      const text = slotFill(raw);
      if (kind === 'do') {
        golds++; const rows = wrapGold(text); worstW = Math.max(worstW, ...rows);
        if (rows.length > 2) over.push(`${id}: gold line ${rows.length} rows: ${text}`);
      } else {
        const pages = text.split(' / ').flatMap(p => p === '{target}' ? TARGET_LINES.map(slotFill) : [p]);
        for (const p of pages) { thoughts++; const rows = wrap(p); worstW = Math.max(worstW, ...rows.map(head)); if (rows.length > 2) over.push(`${id}: thought ${rows.length} rows: ${p}`); }
      }
    }
    if (d.thought) { thoughts++; const rows = wrap(slotFill(d.thought)); worstW = Math.max(worstW, ...rows.map(head)); if (rows.length > 2) over.push(`${id}: its thought ${rows.length} rows: ${d.thought}`); }
  }
  // Pages that take 3 or 4 rows at 300 px: Paweł's words, not changed here (#473 is view only). The box grows to hold them (never cut);
  // listed for his review: a wider box, a second page, or a trim. Anything NEW fails.
  const KNOWN = ['lie: thought 3 rows', 'lie: thought 4 rows', 'sleep: thought 3 rows', 'new_tue: thought 3 rows', 'new_thu: thought 3 rows', 'target_sun: thought 3 rows', 'listen: thought 3 rows'];   // listen far in the living room: Paweł's text pass (2026-12-20)
  const fresh = over.filter(o => !KNOWN.some(k => o.startsWith(k)));
  ok(!fresh.length, `fit: ${golds} gold lines and ${thoughts} thoughts at STEP_BOX_W ${BOX}, two rows at most each (the widest row ${worstW} px of ${INNER}); ${over.length} thought pages are longer (KNOWN, listed for Paweł)` + (fresh.length ? '\n  ' + fresh.join('\n  ') : ''));
  if (over.length) console.log('     KNOWN, for Paweł:\n       ' + over.join('\n       '));
  if (dynamic.size) console.log('     (words made at the moment, checked in play: ' + [...dynamic].join(', ') + ')');
}
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
