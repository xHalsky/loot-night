# The week-one cliffhanger's map picture (#317) at x2 and x3 with the card showing, from the dev panel's "Week-one map".
# Also the picture's own pixels against the PNG (the part of the frame it fills) and the bottom band the card sits over.
# Output test/shots/cliffmap_x2.png, cliffmap_x3.png. No pass/fail except the page errors. Run after `npm run build`.
import asyncio, os, sys
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k, (w, h) in ((2, (1280, 720)), (3, (1920, 1080))):
            pg = await b.new_page(viewport={'width': w, 'height': h})
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 6'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await go('dbgCliff')
            for _ in range(200):
                if await ev("g.cliff && g.cliff.t > 2.6"): break
                await pg.wait_for_timeout(50)
            await pg.wait_for_timeout(300); path = f'test/shots/cliffmap_x{k}.png'; await pg.screenshot(path=path)
            print(path, 'page errors:', errs or 'none'); await pg.close()
        await b.close()
asyncio.run(main())
