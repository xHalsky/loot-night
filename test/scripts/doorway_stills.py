# Stills of the doorway's corridor (#367): a chat visit, a snack run, the tease lean, the leaving pose, the crack for comparison.
# Output: test/shots/doorway_*.png (her panel) and test/shots/doorway_sheet_x2.png. No pass/fail.
import asyncio, io, base64, os, sys
from playwright.async_api import async_playwright
from PIL import Image
sys.path.insert(0, 'test')
src = open('test/doorsprites.py').read()
ns = {}
for name in ('GO', 'EV', 'QUIET', 'BASE', 'HALL'):
    line = next(l for l in src.splitlines() if l.startswith(name + ' = '))
    exec(line, ns)
GO, EV, QUIET, BASE, HALL = (ns[k] for k in ('GO', 'EV', 'QUIET', 'BASE', 'HALL'))
CASES = [('chat', "n.visit.kind='chat'; n.visit.result='chatGood'; "), ('snack', "n.visit.kind='snack'; n.visit.result='offer'; "),
         ('tease', "n.visit.kind='tease'; n.visit.result=''; "), ('come_to_bed', "n.visit.kind='tease'; n.visit.bed=true; n.visit.result=''; n.visit.from='night'; "),
         ('towel', "n.visit.ask='towel'; "), ('wine', "n.visit.ask='wine'; ")]
def png(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
async def main():
    tiles = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
        await pg.mouse.move(900, 300)
        async def shot(name):
            im = png(await pg.evaluate("()=>document.getElementById('herArea').toDataURL()")); im.save(f'test/shots/doorway_{name}.png'); tiles.append((name, im))
        for name, js in CASES:
            await ev("n.visit.stage='idle'; 0"); await pg.wait_for_timeout(150)
            await ev(BASE + js + "0"); await pg.wait_for_timeout(500); await shot(name)
        # the leaving pose: in -> idle
        await ev("n.visit.stage='in'; n.visit.kind='chat'; n.visit.result='chatGood'; 0"); await pg.wait_for_timeout(400)
        await ev("n.visit.stage='idle'; 0"); await pg.wait_for_timeout(250); await shot('leaving')
        await ev("n.visit.stage='idle'; 0"); await pg.wait_for_timeout(3500)
        for name, js in (('crack_far', "n.visit.stage='far'; n.visit.t=99; n.peekCaught=false; "), ('crack_near', "n.visit.stage='hall'; n.visit.t=99; n.peekCaught=false; ")):
            await ev(HALL + js + "0"); await pg.wait_for_timeout(400); await shot(name)
        print('page errors:', errs)
        await b.close()
    w, h = tiles[0][1].size; H = min(h, 230)
    sheet = Image.new('RGB', (w * 5, H * 2), (20, 20, 24))
    for i, (n_, im) in enumerate(tiles): sheet.paste(im.crop((0, 0, w, H)), ((i % 5) * w, (i // 5) * H))
    sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST); sheet.save('test/shots/doorway_sheet_x2.png'); print([n_ for n_, _ in tiles], sheet.size)
asyncio.run(main())
