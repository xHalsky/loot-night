#!/usr/bin/env python3
"""Bake the game's fonts to 1-bit bitmap atlases (#247).

The browser never rasterizes text at run time: every glyph the game draws is a bitmap baked here from the font file,
with FreeType in mono mode (no anti-aliasing) and no hinting, at the size the game asks for. Outputs, all committed:

  src/assets/glyphs/<id>.png    one atlas per face (white ink on black, 1 px gaps), to look at
  src/assets/glyphs/<id>.json   the glyph table (advance, bearings, rectangle in the atlas, kerning)
  src/text/glyphs.gen.ts        the same bitmaps packed as bits, what the game imports (no image decode at run time)

Usage:  python3 tools/fonts/bake.py            (re-bake everything; needs freetype-py, uharfbuzz, fonttools, brotli, pillow)
        python3 tools/fonts/bake.py --report   (also print the characters each face lacks, against what the game uses)

The faces and sizes are the game's text styles (src/render/page/engine.js FONTS, #237) plus the logos' display faces at
the sizes their art asks for (src/render/page/logos.js, fallen.js) and the webcam panel's three marks (src/ui/door.ts).
"""
import base64, io, json, os, re, sys
import freetype
from freetype import Matrix, Vector
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONTS = os.path.join(ROOT, 'src', 'assets', 'fonts')
OUT = os.path.join(ROOT, 'src', 'assets', 'glyphs')
GEN = os.path.join(ROOT, 'src', 'text', 'glyphs.gen.ts')

# ---- the text styles: id, font file, size in px, cap height (the engine's y is the top of the capitals), dx (the pen's
# offset before the cut: DotGothic16's dots sit off the pixel grid, 13/32 samples them crispest in mono; Jersey 10 1/16), snap (set a
# glyph at a time on whole pixels: Jersey 10's advances are 0.06 % short)
PIXEL = [
    dict(id='silkb', file='silkscreen-700.woff2', size=8, cap=5),
    dict(id='tiny', file='tiny5-400.woff2', size=8, cap=5),
    dict(id='micro', file='micro5-400.woff2', size=11, cap=5),
    dict(id='tinyL', file='tiny5-400.woff2', size=16, cap=10),
    dict(id='black', file='jacquarda-bastarda-9-400.woff2', size=13, cap=9),
    dict(id='head', file='jersey10-400.woff2', size=1400 / 75, cap=10, dx=0.0625, snap=True),
    dict(id='headL', file='jersey15-400.woff2', size=27, cap=15, dx=0.0625, snap=True),   # the scene frame's clock (0.200.0): Jersey 15's own pixel is 1/27 em, so a font pixel = a grid pixel and the digits are 15 tall (Jersey 10 doubled would be a scaled font)
    dict(id='dot16', file='dotgothic16-400.woff2', size=16, cap=11, dx=0.40625),   # 13/32: mono samples its round dots as crisply as Chrome's 0.375 did (checked by eye, tools/fonts/compare.py)
    dict(id='u16', file='unscii-16.ttf', size=16, cap=14, only=(0x20, 0x7e)),   # Unscii-16 by Viznut (public domain): the title's menu, PC-98 style. Its em is 16 font pixels, so a font pixel = a grid pixel; capitals on cell rows 2 to 12, the cell's bottom the baseline (cap 14); ASCII only
    dict(id='u8', file='unscii-8.ttf', size=8, cap=8, only=(0x20, 0x7e)),       # Unscii-8: the menu window's title; capitals on cell rows 0 to 6 (cap 8)
]
# ---- display faces (outline faces drawn big by the logos, and the webcam panel's marks): a set of sizes, a vertical
# stretch, and the characters each is asked for. Positions are whole pixels; kerning is baked as a pair table.
def rng(a, b): return list(range(a, b + 1))
DISPLAY = [
    dict(id='czd', file='cinzel-decorative-900.woff2', sizes=rng(14, 64), sy=1, chars='JudGMent', cap='H'),          # the title's JUDGMENT, 60 px shrinking with the logo
    dict(id='cz', file='cinzel-900.woff2', sizes=rng(8, 20), sy=1, chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ .,!?\'-', cap='H'),   # AGE OF (11 to 16) and a still card's title (17, #256): every capital, so a new still needs no re-bake
    dict(id='sync', file='syncopate-700.woff2', sizes=[30, 36], sy=1, chars='HALSKY', cap='H'),                        # Halsky Labs
    dict(id='rock', file='new-rocker-400.woff2', sizes=[40], sy=1.45, chars='PROCRASTINATION', cap='H'),               # Procrastination Studios
    dict(id='gren', file='grenze-400.woff2', sizes=[16], sy=1, chars='Established: Eventually...', cap='H'),           # its tagline
    dict(id='ph16', file='patrick-hand-400.woff2', sizes=[16], sy=1, chars='z', cap='H'),                              # her sleeping z (door.ts)
    dict(id='ph9', file='patrick-hand-400.woff2', sizes=[9], sy=1, chars='plan', cap='H'),                             # the plan's label on her panel
    dict(id='int15', file='inter-700.woff2', sizes=[15], sy=1, chars='?!.z♥', cap='H'),                           # her reaction marks
]
# a bitmap for a character the face lacks, drawn by hand (rows of '#' and '.'), keyed by face id then character
CUSTOM = {
    'tiny': {   # #502 (Paweł, 2026-12-20): her heart mid-line in a text ('in the bath ♥ talk after'), the phone's own heart (PG.heart)
        '♥': ['.#.#.', '#####', '.###.', '..#..'],
    },
    'int15': {
        '♥': ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    },
}


def ttf_of(woff2):
    """The font file as TrueType bytes (FreeType does not read woff2)."""
    t = TTFont(os.path.join(FONTS, woff2)); t.flavor = None
    b = io.BytesIO(); t.save(b); return b.getvalue(), t


def mono_glyph(face, gi, sx, sy, dx):
    """One glyph, mono, unhinted, at ppem (sx, sy), its outline shifted dx px right first: (bits rows, left, top, cbox px)."""
    face.set_char_size(int(round(sx * 64)), int(round(sy * 64)), 72, 72)
    face.set_transform(Matrix(0x10000, 0, 0, 0x10000), Vector(int(round(dx * 64)), 0))
    face.load_glyph(gi, freetype.FT_LOAD_NO_HINTING | freetype.FT_LOAD_NO_BITMAP | freetype.FT_LOAD_TARGET_MONO)
    cb = face.glyph.outline.get_cbox()
    face.glyph.render(freetype.FT_RENDER_MODE_MONO)
    bm = face.glyph.bitmap; w, h, pitch = bm.width, bm.rows, bm.pitch
    buf = list(bm.buffer)
    rows = [[(buf[r * pitch + (x >> 3)] >> (7 - (x & 7))) & 1 for x in range(w)] for r in range(h)]
    return rows, face.glyph.bitmap_left, face.glyph.bitmap_top, (cb.xMin / 64, cb.xMax / 64, cb.yMin / 64, cb.yMax / 64)


def pack_bits(rows):
    """Row-major bits, MSB first, the glyph starting on a byte."""
    flat = [b for r in rows for b in r]
    out = bytearray((len(flat) + 7) // 8)
    for i, b in enumerate(flat):
        if b: out[i >> 3] |= 0x80 >> (i & 7)
    return bytes(out)


def kern_pairs(data, chars, px):
    """Kerning among `chars` (GPOS kern), in px: {"ab": px} for the pairs that move."""
    font = hb.Font(hb.Face(data)); t = TTFont(io.BytesIO(data)); cm = t.getBestCmap(); hm = t['hmtx']
    out = {}
    for a in chars:
        for b in chars:
            if ord(a) not in cm or ord(b) not in cm: continue
            buf = hb.Buffer(); buf.add_str(a + b); buf.guess_segment_properties(); hb.shape(font, buf, {'kern': True, 'liga': False})
            tot = sum(p.x_advance for p in buf.glyph_positions); base = hm[cm[ord(a)]][0] + hm[cm[ord(b)]][0]
            if tot != base and len(buf.glyph_infos) == 2: out[a + b] = round((tot - base) * px, 4)
    return out


def atlas_png(entries, name):
    """Shelf-pack the bitmaps into one PNG (white ink on black, 1 px gaps); sets each entry's atlas rect."""
    W, x, y, rowh = 480, 1, 1, 0
    for e in entries:
        w, h = e['w'], e['h']
        if w == 0 or h == 0: e['ax'] = e['ay'] = 0; continue
        if x + w + 1 > W: x, y, rowh = 1, y + rowh + 1, 0
        e['ax'], e['ay'] = x, y; x += w + 1; rowh = max(rowh, h)
    H = y + rowh + 1
    img = Image.new('1', (W, max(H, 2)), 0)
    for e in entries:
        for j, r in enumerate(e['rows']):
            for i, b in enumerate(r):
                if b: img.putpixel((e['ax'] + i, e['ay'] + j), 1)
    img.save(os.path.join(OUT, name + '.png'), optimize=True)
    return W, max(H, 2)


def bake_pixel(F, report):
    data, t = ttf_of(F['file']); cm = t.getBestCmap(); hm = t['hmtx']; upem = t['head'].unitsPerEm
    face = freetype.Face(io.BytesIO(data)); size = F['size']; px = size / upem
    entries = []; chars = []
    for cp in sorted(cm):
        if cp < 32 or 0x7f <= cp < 0xa0: continue
        if 'only' in F and not (F['only'][0] <= cp <= F['only'][1]): continue   # a face baked for a few strings: its own range only
        rows, left, top, cb = mono_glyph(face, face.get_char_index(cp), size, size, F.get('dx', 0))
        adv = hm[cm[cp]][0] * px
        entries.append(dict(cp=cp, adv=round(adv, 4), ox=left, top=-top, w=len(rows[0]) if rows else 0, h=len(rows), rows=rows))
        chars.append(chr(cp))
    for ch, r in CUSTOM.get(F['id'], {}).items():   # a hand-drawn glyph the face lacks, standing on the baseline
        if ord(ch) in cm: continue
        rows = [[1 if c == '#' else 0 for c in row] for row in r]
        entries.append(dict(cp=ord(ch), adv=float(len(rows[0]) + 1), ox=0, top=-len(rows), w=len(rows[0]), h=len(rows), rows=rows))
    entries.sort(key=lambda e: e['cp'])
    W, H = atlas_png(entries, F['id'])
    kern = kern_pairs(data, [c for c in chars if 32 <= ord(c) < 0x250], px) if 'GPOS' in t else {}
    return dict(id=F['id'], kind='pixel', file=F['file'], size=round(size, 4), cap=F['cap'], dx=F.get('dx', 0), snap=bool(F.get('snap')),
                upem=upem, atlas=[W, H], kern=kern, glyphs=entries)


def bake_display(F, report):
    data, t = ttf_of(F['file']); cm = t.getBestCmap(); hm = t['hmtx']; upem = t['head'].unitsPerEm
    face = freetype.Face(io.BytesIO(data)); sizes = []
    chars = sorted(set(F['chars']), key=ord)
    allent = []
    for size in F['sizes']:
        px = size / upem; sy = F['sy']
        ent = []
        for ch in chars:
            if F['id'] in CUSTOM and ch in CUSTOM[F['id']]:
                rows = [[1 if c == '#' else 0 for c in r] for r in CUSTOM[F['id']][ch]]
                ent.append(dict(cp=ord(ch), adv=float(len(rows[0]) + 1), ox=0, top=-len(rows), w=len(rows[0]), h=len(rows), rows=rows, bb=[0, len(rows[0]), -0.0, float(len(rows))]))
                continue
            if ord(ch) not in cm: report.setdefault(F['id'], set()).add(ch); continue
            rows, left, top, cb = mono_glyph(face, face.get_char_index(ord(ch)), size, size * sy, 0)
            ent.append(dict(cp=ord(ch), adv=round(hm[cm[ord(ch)]][0] * px, 4), ox=left, top=-top, w=len(rows[0]) if rows else 0, h=len(rows), rows=rows, bb=[round(v, 4) for v in cb]))
        # the cap height Chrome would measure: the ink's height over the baseline for H, in px (stretched)
        capH = 0.0
        if F['cap'] in {chr(c) for c in cm} or ord(F['cap']) in cm:
            _, _, _, cb = mono_glyph(face, face.get_char_index(ord(F['cap'])), size, size * sy, 0); capH = round(cb[3], 4)
        sizes.append(dict(size=size, capH=capH, glyphs=ent)); allent += ent
    W, H = atlas_png(allent, F['id'])
    kern = {str(s['size']): kern_pairs(data, chars, s['size'] / upem) for s in sizes} if 'GPOS' in t else {}
    return dict(id=F['id'], kind='display', file=F['file'], sy=F['sy'], upem=upem, atlas=[W, H], kern=kern, sizes=sizes)


def encode(faces):
    """glyphs.gen.ts: per face a byte blob (base64) and a table keyed by character code: [adv, ox, top, w, h, byteOffset]."""
    L = ['// GENERATED by tools/fonts/bake.py (#247): the game\'s fonts as 1-bit bitmaps. Do not edit; re-bake.', '']
    L.append('export type PixelFace = { id: string; size: number; cap: number; dx: number; snap: boolean; bits: string; g: Record<number, [number, number, number, number, number, number]>; kern: Record<string, number> };')
    L.append('export type DisplayFace = { id: string; sy: number; bits: string; sizes: Record<number, { capH: number; g: Record<number, [number, number, number, number, number, number, number, number, number, number]>; kern: Record<string, number> }> };')
    L.append('')
    for F in faces:
        blob = bytearray(); g = {}
        if F['kind'] == 'pixel':
            for e in F['glyphs']:
                off = len(blob); blob += pack_bits(e['rows']) if e['w'] and e['h'] else b''
                g[e['cp']] = [e['adv'], e['ox'], e['top'], e['w'], e['h'], off]
            L.append(f"export const {F['id'].upper()}_FACE: PixelFace = {{ id: '{F['id']}', size: {F['size']}, cap: {F['cap']}, dx: {F['dx']}, snap: {str(F['snap']).lower()}, kern: {json.dumps(F['kern'], ensure_ascii=False)},")
            L.append(f"  g: {json.dumps(g)},")
            L.append(f"  bits: '{base64.b64encode(bytes(blob)).decode()}' }};")
        else:
            sz = {}
            for s in F['sizes']:
                gg = {}
                for e in s['glyphs']:
                    off = len(blob); blob += pack_bits(e['rows']) if e['w'] and e['h'] else b''
                    gg[e['cp']] = [e['adv'], e['ox'], e['top'], e['w'], e['h'], off, *e['bb']]
                sz[s['size']] = dict(capH=s['capH'], g=gg, kern=F['kern'].get(str(s['size']), {}))
            L.append(f"export const {F['id'].upper()}_FACE: DisplayFace = {{ id: '{F['id']}', sy: {F['sy']}, sizes: {json.dumps(sz, ensure_ascii=False)},")
            L.append(f"  bits: '{base64.b64encode(bytes(blob)).decode()}' }};")
        L.append('')
    L.append('export const PIXEL_FACES: Record<string, PixelFace> = { ' + ', '.join(f"{F['id']}: {F['id'].upper()}_FACE" for F in faces if F['kind'] == 'pixel') + ' };')
    L.append('export const DISPLAY_FACES: Record<string, DisplayFace> = { ' + ', '.join(f"{F['id']}: {F['id'].upper()}_FACE" for F in faces if F['kind'] == 'display') + ' };')
    open(GEN, 'w').write('\n'.join(L) + '\n')


def json_of(F):
    """The face's table as JSON (no pixels: those are in the PNG): advance, bearings, rect in the atlas, kerning."""
    def row(e): return dict(cp=e['cp'], ch=chr(e['cp']), adv=e['adv'], ox=e['ox'], top=e['top'], w=e['w'], h=e['h'], ax=e['ax'], ay=e['ay'], **({'bb': e['bb']} if 'bb' in e else {}))
    d = {k: v for k, v in F.items() if k not in ('glyphs', 'sizes')}
    if F['kind'] == 'pixel': d['glyphs'] = [row(e) for e in F['glyphs']]
    else: d['sizes'] = [dict(size=s['size'], capH=s['capH'], glyphs=[row(e) for e in s['glyphs']]) for s in F['sizes']]
    json.dump(d, open(os.path.join(OUT, F['id'] + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))


def used_chars():
    """Every non-ASCII character in the game's source, with where (a face lacking one draws the dev placeholder)."""
    found = {}
    for dp, _, fs in os.walk(os.path.join(ROOT, 'src')):
        if 'assets' in dp or dp.endswith('glyphs') or 'text' in dp.split(os.sep)[-1:]: continue
        for f in fs:
            if not f.endswith(('.ts', '.js')) or f.endswith('.gen.ts'): continue
            src = open(os.path.join(dp, f), encoding='utf8').read()
            for m in re.finditer(r'[^\x00-\x7f]', src): found.setdefault(m.group(), set()).add(f)
    return found


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(os.path.dirname(GEN), exist_ok=True)
    report = {}
    faces = [bake_pixel(F, report) for F in PIXEL] + [bake_display(F, report) for F in DISPLAY]
    for F in faces: json_of(F)
    encode(faces)
    n = sum(len(F['glyphs']) if F['kind'] == 'pixel' else sum(len(s['glyphs']) for s in F['sizes']) for F in faces)
    print(f'baked {len(faces)} faces, {n} glyph bitmaps -> {os.path.relpath(OUT, ROOT)}/ and {os.path.relpath(GEN, ROOT)} ({os.path.getsize(GEN) // 1024} KB)')
    for r, cs in report.items(): print(f'  display face {r} lacks {sorted(cs)}')
    if '--report' in sys.argv:
        used = used_chars()
        for F in faces:
            if F['kind'] != 'pixel': continue
            have = {e['cp'] for e in F['glyphs']}
            lack = sorted((c for c in used if ord(c) not in have), key=ord)
            print(f"  {F['id']:6} lacks {len(lack)} of the {len(used)} non-ASCII characters in the source: " + ' '.join(f"{c}(U+{ord(c):04X}:{','.join(sorted(used[c]))[:30]})" for c in lack))


if __name__ == '__main__':
    main()
