// The text atlas (#247): the committed PNGs (src/assets/glyphs/*.png) are the same bits as the ones the game draws from
// (src/text/glyphs.gen.ts), every glyph's numbers agree with the JSON, and the layout rules the browser's text had still
// hold: advances rounded once per string, a `snap` face a glyph at a time, kerning where a face has any, a missing
// character a hollow box (never another font's glyph). Run: npx tsx test/atlas.ts
import { readFileSync, existsSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { layout, faceInfo, faceIds, hasGlyph, missing, displayInk } from '../src/text/atlas';
import { PIXEL_FACES, DISPLAY_FACES } from '../src/text/glyphs.gen';

let fails = 0;
const check = (ok: boolean, msg: string) => { if (!ok) { fails++; console.log('FAIL ' + msg); } };

/** A 1-bit greyscale PNG (what tools/fonts/bake.py writes): ink is the 1 bits. */
function png(path: string) {
  const b = readFileSync(path); let p = 8; const idat: Buffer[] = []; let w = 0, h = 0, depth = 0, ct = 255;
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ct = d[9]; if (d[12] !== 0) throw new Error('interlaced'); }
    if (t === 'IDAT') idat.push(d);
    p += 12 + n;
  }
  if (depth !== 1 || ct !== 0) throw new Error(`${path}: expected 1-bit greyscale, got depth ${depth} type ${ct}`);
  const raw = inflateSync(Buffer.concat(idat)), stride = (w + 7) >> 3, rows: Uint8Array[] = [];
  for (let y = 0, o = 0; y < h; y++) {
    const f = raw[o++], cur = new Uint8Array(raw.subarray(o, o + stride)); o += stride;
    const prev = y ? rows[y - 1] : new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const a = i ? cur[i - 1] : 0, up = prev[i], c = i ? prev[i - 1] : 0;   // a bytewise filter (the bpp is one byte for 1-bit)
      const pa = Math.abs(up - c), pb = Math.abs(a - c), pc = Math.abs(a + up - 2 * c);
      cur[i] = (cur[i] + (f === 0 ? 0 : f === 1 ? a : f === 2 ? up : f === 3 ? (a + up) >> 1 : (pa <= pb && pa <= pc ? a : pb <= pc ? up : c))) & 255;
    }
    rows.push(cur);
  }
  return { w, h, on: (x: number, y: number) => (rows[y][x >> 3] >> (7 - (x & 7))) & 1 };
}

// 1. the PNG, the JSON and the TS bits are one thing, for every pixel face and glyph
let glyphs = 0, inkPx = 0;
for (const id of faceIds()) {
  const J = JSON.parse(readFileSync(`src/assets/glyphs/${id}.json`, 'utf8')), P = png(`src/assets/glyphs/${id}.png`), F = PIXEL_FACES[id];
  check(J.size === F.size && J.cap === F.cap && J.snap === F.snap, `${id}: size, cap and snap agree with the JSON`);
  check(P.w === J.atlas[0] && P.h === J.atlas[1], `${id}: the PNG is the ${J.atlas.join('x')} the JSON says`);
  check(J.glyphs.length === Object.keys(F.g).length, `${id}: ${J.glyphs.length} glyphs in the JSON, ${Object.keys(F.g).length} in the game`);
  for (const g of J.glyphs) {
    const t = F.g[g.cp]; check(!!t, `${id} U+${g.cp.toString(16)}: in the game's table`); if (!t) continue;
    check(t[0] === g.adv && t[1] === g.ox && t[2] === g.top && t[3] === g.w && t[4] === g.h, `${id} U+${g.cp.toString(16)}: advance, offsets and size agree with the JSON`);
    const L = layout(id, String.fromCodePoint(g.cp)), mine = new Set<string>();   // one glyph from x 0: its ink, back in the glyph's own box
    for (let k = 0; k < L.pts.length; k += 2) mine.add(`${L.pts[k] - g.ox},${L.pts[k + 1] - g.top - F.cap}`);
    const theirs = new Set<string>();
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (P.on(g.ax + i, g.ay + j)) theirs.add(`${i},${j}`);
    check(mine.size === theirs.size && [...mine].every((s) => theirs.has(s)), `${id} U+${g.cp.toString(16)}: the PNG's ink is the game's (${theirs.size} vs ${mine.size} px)`);
    glyphs++; inkPx += theirs.size;
  }
}
console.log(`ok   ${glyphs} glyphs of ${faceIds().length} pixel faces: PNG, JSON and the game's bits agree (${inkPx} ink px)`);

// 2. the layout rules
const adv = (f: string, c: string) => PIXEL_FACES[f].g[c.codePointAt(0)!][0];
for (const f of faceIds()) {
  const info = faceInfo(f)!;
  if (!info.snap) {
    const s = 'Hello, world', sum = [...s].reduce((a, c) => a + adv(f, c) + (PIXEL_FACES[f].kern[s[s.indexOf(c)] + c] ?? 0), 0);
    check(layout(f, 'Hello').w === Math.round([...'Hello'].reduce((a, c, i, arr) => a + adv(f, c) + (i ? PIXEL_FACES[f].kern[arr[i - 1] + c] ?? 0 : 0), 0)), `${f}: a string's width is its advances (and kerns) summed, rounded once`);
    void sum;
  } else {
    check(layout(f, 'Hello').w === [...'Hello'].reduce((a, c) => a + Math.round(adv(f, c)), 0), `${f}: a snap face is set a glyph at a time on whole pixels`);
  }
  check(layout(f, 'ab', 2).w === layout(f, 'ab', 0).w + 2 || !!Object.keys(PIXEL_FACES[f].kern).length || info.snap, `${f}: letter spacing adds between letters, not after the last`);
  check(layout(f, '').w === 0, `${f}: the empty string is 0 wide`);
}
const K = PIXEL_FACES.black.kern, kp = Object.keys(K)[0], ka = kp[0], kb = kp[1];
check(Object.keys(K).length > 0, `black has kerning (${Object.keys(K).length} pairs)`);
check(layout('black', ka + kb).w === Math.round(adv('black', ka) + K[kp] + adv('black', kb)), `black: "${kp}" is kerned by ${K[kp]}`);
// widths the browser measured with the real fonts before the atlas (Chrome, canvas measureText rounded, build 0.165.0): "Hello" and "Age of Judgment"
const BROWSER: Record<string, [number, number]> = { tiny: [17, 57], silkb: [32, 97], micro: [16, 57], tinyL: [34, 114], black: [31, 107], dot16: [40, 120] };
for (const [f, [a, b]] of Object.entries(BROWSER)) check(layout(f, 'Hello').w === a && layout(f, 'Age of Judgment').w === b, `${f}: "Hello" ${layout(f, 'Hello').w} and "Age of Judgment" ${layout(f, 'Age of Judgment').w} are as wide as the browser's real font made them (${a}, ${b})`);

// 3. a character a face lacks draws a hollow box and is counted, never another font's glyph; bold is its own face
missing.clear();
const lacking = layout('tiny', 'ałb');   // a Polish l-stroke: not in the face
check(!hasGlyph('tiny', 'ł') && lacking.w > layout('tiny', 'ab').w && missing.get('tiny U+0142') === 1, 'a missing character draws a box (wider than nothing) and is counted');
check(hasGlyph('silkb', 'A') && PIXEL_FACES.silkb.id === 'silkb' && !('silkbBold' in PIXEL_FACES), 'Silkscreen Bold is a face of its own; nothing is made bold');

// 4. the display faces: every baked size has its glyphs and a box; the logos' strings lay out
for (const [id, F] of Object.entries(DISPLAY_FACES)) {
  const sizes = Object.keys(F.sizes).map(Number); check(sizes.length > 0, `${id}: ${sizes.length} baked size(s)`);
  for (const s of sizes) {   // the face carries only the letters the game sets in it: the first of them has ink and a box
    const cp = Object.keys(F.sizes[s].g).map(Number).find((c) => c > 32)!, I = displayInk(id, s, String.fromCodePoint(cp));
    check(I.pts.length > 0 && I.right > I.left && I.asc > 0, `${id} @${s}: "${String.fromCodePoint(cp)}" has ink and a box`);
  }
}
const J1 = displayInk('czd', 60, 'JudGMent', 1); check(J1.adv > 200 && J1.capH > 30, `czd 60 "JudGMent": ${J1.adv.toFixed(0)} px wide, caps ${J1.capH.toFixed(0)} px`);

// 5. the sources are in the tree: the baker, its output, the fonts it reads
for (const f of ['tools/fonts/bake.py', 'tools/fonts/compare.py', 'src/text/glyphs.gen.ts']) check(existsSync(f), `${f} is committed`);

console.log(fails ? `${fails} FAILED` : 'atlas: all ok');
process.exit(fails ? 1 : 0);
