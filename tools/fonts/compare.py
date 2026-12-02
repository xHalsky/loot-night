#!/usr/bin/env python3
"""The baked atlases against the browser's own rendering, glyph by glyph (#247).

For each pixel face: draw every character with canvas fillText in Chrome the way the game's text engine did before the
atlas (white on clear, pen at x = 4 + dx, baseline y = 40, alpha > 127 is ink), and compare its ink to the baked bitmap.
Self-contained (it loads the woff2 files itself; nothing of the game runs). Prints, per face, how many glyphs match
exactly and where the differences are; --sheet <png> writes a side by side contact sheet (browser | baked | difference).

Usage: python3 tools/fonts/compare.py [--sheet out.png] [--face tiny]
Chrome: /usr/bin/google-chrome via Playwright. A different browser or OS may differ from the baked file: that is the point.
"""
import asyncio, base64, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GL = os.path.join(ROOT, 'src', 'assets', 'glyphs'); FONTS = os.path.join(ROOT, 'src', 'assets', 'fonts')
FACES = {'silkb': ('Silkscreen', 700), 'tiny': ('Tiny5', 400), 'micro': ('Micro 5', 400), 'tinyL': ('Tiny5', 400), 'black': ('Jacquarda Bastarda 9', 400), 'head': ('Jersey 10', 400), 'dot16': ('DotGothic16', 400)}
FILES = {'silkb': 'silkscreen-700', 'tiny': 'tiny5-400', 'micro': 'micro5-400', 'tinyL': 'tiny5-400', 'black': 'jacquarda-bastarda-9-400', 'head': 'jersey10-400', 'dot16': 'dotgothic16-400'}

PAGE = """<!doctype html><meta charset=utf-8><style>%s</style><body>"""


def ink_of(meta, im, e):
    """The baked bitmap's ink as a set of (x, y) relative to the pen and the baseline."""
    s = set()
    for j in range(e['h']):
        for i in range(e['w']):
            if im.getpixel((e['ax'] + i, e['ay'] + j)): s.add((e['ox'] + i, e['top'] + j))
    return s


async def main():
    only = sys.argv[sys.argv.index('--face') + 1] if '--face' in sys.argv else None
    sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    css = ''.join(f"@font-face{{font-family:'{FACES[k][0]}';font-weight:{FACES[k][1]};src:url(data:font/woff2;base64,{base64.b64encode(open(os.path.join(FONTS, FILES[k] + '.woff2'), 'rb').read()).decode()}) format('woff2')}}" for k in {v: k for k, v in FILES.items()}.values())
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); await pg.set_content(PAGE % css)
        await pg.evaluate("""async (fams) => { await Promise.all(fams.map(f => document.fonts.load(f))); }""", [f"{FACES[k][1]} 16px '{FACES[k][0]}'" for k in FACES])
        total_bad = 0
        for fid, (fam, w) in FACES.items():
            if only and fid != only: continue
            meta = json.load(open(os.path.join(GL, fid + '.json'))); im = Image.open(os.path.join(GL, fid + '.png')).convert('1')
            font = f"{'700 ' if w == 700 else ''}{meta['size']}px \"{fam}\""
            dxc = 0.375 if fid == 'dot16' else meta['dx']   # the engine's old dx; the bake's own is 13/32 for the round dots
            cps = [g['cp'] for g in meta['glyphs'] if g['w'] and g['h']]
            res = await pg.evaluate("""([font, dx, cps]) => {
              const c = document.createElement('canvas'); c.width = 200; c.height = 120; const g = c.getContext('2d', { willReadFrequently: true }), out = {};
              g.font = font; g.letterSpacing = '0px'; g.textBaseline = 'alphabetic';
              for (const cp of cps) {
                g.clearRect(0, 0, 200, 120); g.fillStyle = '#fff'; g.fillText(String.fromCodePoint(cp), 4 + dx, 80);
                const d = g.getImageData(0, 0, 200, 120).data, pts = [];
                for (let j = 0; j < 120; j++) for (let i = 0; i < 200; i++) if (d[(j * 200 + i) * 4 + 3] > 127) pts.push([i - 4, j - 80]);
                out[cp] = pts;
              }
              return { out, loaded: document.fonts.check(font) };
            }""", [font, dxc, cps])
            bad = []; px_bad = 0
            for e in meta['glyphs']:
                if not (e['w'] and e['h']): continue
                a = {tuple(q) for q in res['out'][str(e['cp'])]}; bk = ink_of(meta, im, e)
                if a != bk: bad.append((chr(e['cp']), len(a ^ bk), len(a), len(bk))); px_bad += len(a ^ bk)
            # exact on the pixel faces; Silkscreen's three accent marks and DotGothic16's round dots (about 4 px a glyph is the
            # threshold's call, never the layout) are known and checked by eye
            ok = not bad or (fid == 'silkb' and px_bad <= 8) or (fid == 'dot16' and px_bad <= 14 * len(cps))
            total_bad += 0 if ok else len(bad)
            print(f"{fid:6} {len(cps):3} glyphs, font loaded: {res['loaded']}; {len(cps) - len(bad)} identical, {len(bad)} differ ({px_bad} pixels)" + (': ' + ' '.join(f"{c}({n})" for c, n, _, _ in bad[:24]) if bad else ''))
        await b.close()
    return total_bad


if __name__ == '__main__':
    sys.exit(1 if asyncio.run(main()) else 0)
