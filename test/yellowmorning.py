# The yellow morning (#642) in Chrome (Firefox: tools/firefox/run.py) at x2 and x3: Paweł's picture 1:1 in its own colours, her face and the phone clear of every window with 0 to 3 photos, the caption on one line; `release`: the code-drawn one.
# Stills: test/shots/yellow/. Run after `npm run build`: python3 test/yellowmorning.py [2 3] [release <its html>]
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
HTML = os.path.abspath(next((a for a in sys.argv[1:] if a.endswith('.html')), 'dist/index.html')); ok = True; OUT = 'test/shots/yellow'; REL = 'release' in sys.argv; PIC = Image.open('src/assets/scenes/placeholder/morning_yellow.png').convert('RGB')
FACE, PHONE = (140, 110, 240, 205), (108, 180, 188, 256)   # on the 640 x 360 grid
def check(c, m):
    global ok
    print(('ok   ' if c else 'FAIL ') + m); ok = ok and bool(c)
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in [int(a) for a in sys.argv[1:] if a.isdigit()] or [2, 3]:
            for stars in ((), ('sweet',), ('sweet', 'unseen'), ('sweet', 'unseen', 'deep')):
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
                await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + HTML); await pg.wait_for_timeout(500); await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
                await ev('n.mood=55; n.clock=30*60; 0')   # dawn, her Mood in the middle
                for _ in range(80):
                    if await ev('g.screen') == 'results': break
                    await pg.wait_for_timeout(50)
                await ev('Object.assign(g.results.goals, {deep:%s, unseen:%s, sweet:%s}); 0' % tuple('true' if s in stars else 'false' for s in ('deep', 'unseen', 'sweet'))); await pg.wait_for_timeout(1300)
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500); check(await ev('g.screen') == 'morning', f'x{k}: the morning'); await pg.mouse.move(20 * k, 350 * k); await pg.wait_for_timeout(100)
                f = f'{OUT}/{"release_" if REL else ""}{len(stars)}_x{k}.png'; await pg.screenshot(path=f); im = Image.open(f).convert('RGB')
                def off(r): return sum(im.getpixel((x * k + d, y * k + e)) != PIC.getpixel((x, y)) for x in range(r[0], r[2]) for y in range(r[1], r[3]) for d, e in ((0, 0), (k - 1, k - 1)))
                if REL: check(off(PHONE) > 1000, f'x{k}: a release shows the code-drawn morning')
                else: check(off(FACE) == 0 and off(PHONE) == 0, f'x{k}, {len(stars)} photos: her face and the phone are clear, 1:1 in the picture\'s own colours ({off(FACE)}, {off(PHONE)} off)')
                check(not errs, f'x{k}: no page errors {errs[:1]}'); await pg.close()
        await b.close()
    if REL: check(open('src/assets/scenes/placeholder/morning_yellow.png', 'rb').read() and __import__('base64').b64encode(open('src/assets/scenes/placeholder/morning_yellow.png', 'rb').read())[:400].decode() not in open(HTML).read(), 'none of the file in the release')
    print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
asyncio.run(main())
