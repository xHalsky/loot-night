# The dark by depth (#456): the same frozen fight on floors 1 to 5 and 6 (the next act lit again), x2 and x3 (test/shots/dark/), and a
# strip of the five Crypt steps. Look only.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/dark'
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
            await ev("n.note = null; g.realLifeOff = true; 0"); await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); g.timeScale=0; 0")
            r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width,r.height]}")
            clip = {'x': r[0], 'y': r[1], 'width': r[2], 'height': r[3]}
            shots = []
            for f in (1, 2, 3, 4, 5, 6):
                await ev(f"n.floor = {f}; 0"); await pg.wait_for_timeout(400)
                path = f'{OUT}/floor{f}_x{k}.png'; await pg.screenshot(path=path, clip=clip); shots.append(path)
            ims = [Image.open(s) for s in shots]; w, h = ims[0].size
            strip = Image.new('RGB', (w * 3, h * 2))
            for i, im in enumerate(ims): strip.paste(im, ((i % 3) * w, (i // 3) * h))
            strip.save(f'{OUT}/strip_x{k}.png')
            await pg.close()
        await b.close()
asyncio.run(main())
