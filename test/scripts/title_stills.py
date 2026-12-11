# The title's stills (#253): its frames at x2 (1280 x 720, nearest) from the built game. No pass/fail.
#   python3 test/scripts/title_stills.py          -> test/shots/title_*.png (to look at)
#   python3 test/scripts/title_stills.py --ref    -> docs/ref/title/0n-*.png: the reference stills test/title.py compares the live frames to
# These are the build's own frames (the picture is Paweł's painting: there is no separate design render to match), so
# test/title.py guards the title against changing by accident; re-make them when the picture or what moves is changed on purpose.
# The version and the night line in the stills are fixed text ('0.130.2', 'TUESDAY · NIGHT 2'), as test/title.py asks for them.
import asyncio, os, sys, base64
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath('dist/index.html')
REF = '--ref' in sys.argv
STILLS = [  # name, frame params (t in s)
    ('01-title', dict(t=1.0, prompt=True, next='', ver='0.130.2')),
    ('02-title-returning', dict(t=1.0, prompt=True, next='TUESDAY · NIGHT 2', ver='0.130.2')),
    ('03-title-prompt-off', dict(t=1.0, prompt=False, next='', ver='0.130.2')),
    ('04-glint-and-sparkles', dict(t=2.0, prompt=True, next='', ver='0.130.2')),
    ('05-blink', dict(t=4.6, prompt=True, next='', ver='0.130.2')),
    ('06-press-fade-half', dict(t=1.0, prompt=True, next='', ver='0.130.2', fade=0.5)),
    ('07-press-fade-full', dict(t=1.0, prompt=True, next='', ver='0.130.2', fade=1.0)),
    ('08-hall-dip', dict(t=9.3, prompt=True, next='', ver='0.130.2')),   # the hall light's dip (t % 9.4 > 9.22); no twist on the title since 0.270.0
]
JS = """async (p) => { const L = window.__lootnight; const f = L.titleFrame(Object.assign({ twist: true, fade: 0 }, p));
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, 1280, 720);
  return c.toDataURL('image/png'); }"""
async def main():
    out = 'docs/ref/title' if REF else 'test/shots'
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        for name, params in STILLS:
            url = await pg.evaluate(JS, params)
            path = f'{out}/{name}.png' if REF else f'{out}/title_{name}.png'
            open(path, 'wb').write(base64.b64decode(url.split(',')[1])); print('wrote', path)
        print('page errors:', errs)
        await b.close()
asyncio.run(main())
