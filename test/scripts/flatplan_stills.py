# The flat's plan (#611): stills for Paweł at x2: the plan off the wall (a real click), the lean in each room with its minimap, and the start on the middle wall.
# python3 test/scripts/flatplan_stills.py, after a build. test/shots/flatplan/
import asyncio, io, os, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, 'test')
_s = open('test/leanflat.py').read().split('if len(__import__')[0]; _ns = {}; exec(compile(_s, 'leanflat', 'exec'), _ns); night = _ns['night']
SET = lambda act, room, t, bed=None, fake='B': (f"window.__lnBedroom='{bed}'; " if act == 'phone' else f"window.__lnBed='{bed}'; " if bed else '') + f"n.apt.activity='{act}'; n.apt.room='{room}'; n.apt.ajar=true; n.apt.moving=0; n.apt.asleep=false; n.apt.dur=90; n.apt.t={t}; n.apt.calm=99; n.apt.calmHard=true; n.fake='{fake}'; g.tipsSeen.push('lean:first'); "
OUT = 'test/shots/flatplan/'; K = 2
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg, ev, door, errs, ctx = await night(b, K)
        grab = lambda: pg.screenshot()
        spot = None   # the sheet's corner on his wall: the pointer turns into a magnifier
        for y in range(20, 560, 12):
            for x in range(8, 290, 12):
                await pg.mouse.move(x, y)
                if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'zoom-in': spot = (x, y); break
            if spot: break
        await pg.mouse.click(*spot); await pg.wait_for_timeout(700); Image.open(io.BytesIO(await grab())).save(OUT + 'plan.png'); print('plan at', spot); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1300); T = []
        for name, act, room, x in (('start', 'tv', 'living', 1973), ('living', 'tv', 'living', None), ('kitchen', 'tea', 'kitchen', None), ('bedroom', 'phone', 'bedroom', None), ('bathroom', 'bath', 'bathroom', None)):
            await ev("g.timeScale=0.001; " + SET(act, room, 50, 'read' if act == 'phone' else None) + "n.lean.look='busy'; n.lean.lookT=99; n.lean.spotX=null; n.lean.bar=0; n.lean.moved=1; " + (f"L.leanAt(({x} - 32) / 3615); 0" if x else "const s=L.leanSpot(); L.leanAt(s ? s.u : 0.5); 0")); await pg.wait_for_timeout(300)
            im = Image.open(io.BytesIO(await grab())).convert('RGB'); im.save(OUT + f'lean_{name}.png'); T.append(im)
        S = Image.new('RGB', (1280 * 2, 720 * 3)); S.paste(Image.open(OUT + 'plan.png').convert('RGB'), (0, 0)); [S.paste(im, ((q % 2) * 1280, (q // 2) * 720)) for q, im in enumerate(T, 1)]; S.save(OUT + 'sheet.png'); print('errors', errs); await b.close()
asyncio.run(main())
