# The week-one map picture (#317): the committed PNG is exactly 334 x 232, has 0 pixels outside Moonwell 32 (read from the renderer's
# engine.js), and re-running tools/art/week_one_pass.py on the committed source gives it back byte for byte. Needs numpy, scipy, Pillow.
import os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
PNG = 'src/assets/scenes/placeholder/week_one_map.png'; SRC = 'tools/art/src/week_one_map_src.jpg'
im = Image.open(PNG); check(im.size == (334, 232), f'the picture is 334 x 232 ({im.size})')
hx = re.findall(r'#[0-9a-fA-F]{6}', re.search(r'let PAL = \[(.*?)\];', open('src/render/page/engine.js', encoding='utf8').read(), re.S).group(1))
pal = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in hx}
px = np.array(im.convert('RGB')).reshape(-1, 3); bad = sum(1 for p in {tuple(p) for p in px} if p not in pal)
check(len(pal) == 32 and bad == 0, f'0 colours outside Moonwell 32 ({bad} outside)')
with tempfile.TemporaryDirectory() as d:
    out = os.path.join(d, 'm.png'); r = subprocess.run([sys.executable, 'tools/art/week_one_pass.py', SRC, out, os.path.join(d, 'sheet.png')], capture_output=True, text=True)
    check(r.returncode == 0, 'the pass runs on the committed source' + ('' if r.returncode == 0 else '\n' + r.stderr[-400:]))
    check(r.returncode == 0 and open(out, 'rb').read() == open(PNG, 'rb').read(), 're-running the pass gives the committed PNG byte for byte')
print('FAIL' if fails else 'PASS'); sys.exit(1 if fails else 0)
