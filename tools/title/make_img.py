"""The title screen's picture and its moving parts' data into the renderer (#198).

    python3 tools/title/make_img.py

Reads design/title/runtime/title_base.png and title_meta.json (the handoff's bake; re-run design/title/bake to remake
them) and writes src/render/page/title_img.js: the picture as a data URI (TITLE_BASE_SRC) and the meta as TITLE_META.
"""
import base64, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
RT = os.path.join(ROOT, 'design', 'title', 'runtime')
png = open(os.path.join(RT, 'title_base.png'), 'rb').read()
meta = json.load(open(os.path.join(RT, 'title_meta.json')))
out = os.path.join(ROOT, 'src', 'render', 'page', 'title_img.js')
with open(out, 'w') as f:
    f.write('// The title screen (#198): the baked picture (design/title/runtime/title_base.png, 640 x 360, palette-exact) and\n')
    f.write('// what its moving parts need (title_meta.json). Written by tools/title/make_img.py; do not edit by hand.\n')
    f.write('const TITLE_BASE_SRC = "data:image/png;base64,' + base64.b64encode(png).decode() + '";\n')
    f.write('const TITLE_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('wrote', os.path.relpath(out, ROOT), len(png), 'bytes of PNG')
