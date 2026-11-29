"""The title screen's picture, its parts and its moving parts' data into the renderer (#198, #201).

    python3 tools/title/make_img.py

Reads design/title/runtime/ (the bake's outputs: re-run design/title/bake, `npm i` then `npm run bake`, and copy
base.png, bg.png, parts.png, parts.json and meta.json there as title_*) and writes src/render/page/title_img.js: the
picture (TITLE_BASE_SRC), the background without the logo and the badge (TITLE_BG_SRC), the parts' atlas
(TITLE_PARTS_SRC, TITLE_PARTS: each part's place and its box in the atlas) and the meta (TITLE_META).
"""
import base64, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
RT = os.path.join(ROOT, 'design', 'title', 'runtime')
png = open(os.path.join(RT, 'title_base.png'), 'rb').read()
bg = open(os.path.join(RT, 'title_bg.png'), 'rb').read()
parts_png = open(os.path.join(RT, 'title_parts.png'), 'rb').read()
parts = json.load(open(os.path.join(RT, 'title_parts.json')))
meta = json.load(open(os.path.join(RT, 'title_meta.json')))
out = os.path.join(ROOT, 'src', 'render', 'page', 'title_img.js')
with open(out, 'w') as f:
    f.write('// The title screen (#198): the baked picture (design/title/runtime/title_base.png, 640 x 360, palette-exact) and\n')
    f.write('// what its moving parts need (title_meta.json). Written by tools/title/make_img.py; do not edit by hand.\n')
    f.write('const TITLE_BASE_SRC = "data:image/png;base64,' + base64.b64encode(png).decode() + '";\n')
    f.write('const TITLE_BG_SRC = "data:image/png;base64,' + base64.b64encode(bg).decode() + '";\n')
    f.write('const TITLE_PARTS_SRC = "data:image/png;base64,' + base64.b64encode(parts_png).decode() + '";\n')
    f.write('const TITLE_PARTS = ' + json.dumps(parts, separators=(',', ':')) + ';\n')
    f.write('const TITLE_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('wrote', os.path.relpath(out, ROOT), len(png) + len(bg) + len(parts_png), 'bytes of PNG')
