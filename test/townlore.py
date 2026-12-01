# Ravenhold's lore mockups (#224): the town as built and in each style (a, b, c), the whole map and each service
# building close up at 3x. Writes test/shots/lore_<style>.png and lore_<style>_<building>.png, and a sheet per building.
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
STYLES = sys.argv[1].split(',') if len(sys.argv) > 1 else ['now', 'a', 'b', 'c']
BOX = {'appraiser': (0, 0, 68, 82), 'auction': (198, 0, 70, 82), 'merchant': (194, 74, 74, 62), 'forge': (174, 116, 94, 80)}
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2500)
        await pg.evaluate(EV, "(g.realLifeOff = true, g.tutOff = true, g.furniture = {training: 1, inn: 1, library: 1, treasury: 1}, 0)")
        await pg.mouse.move(5, 5)
        box = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}}")
        for st in STYLES:
            await pg.evaluate("s=>window.__lnTownStyle(s)", None if st == 'now' else st); await pg.wait_for_timeout(900)
            path = f'test/shots/lore_{st}.png'
            await pg.screenshot(path=path, clip={'x': box['x'], 'y': box['y'], 'width': box['w'], 'height': box['h']})
            im = Image.open(path); sx = im.width / 334
            for name, (x, y, w, h) in BOX.items():
                c = im.crop((round(x * sx), round(y * sx), round((x + w) * sx), round((y + h) * sx)))
                c.resize((c.width * 2, c.height * 2), Image.NEAREST).save(f'test/shots/lore_{st}_{name}.png')
        print('errors:', errs[:2] or 'none')
        await b.close()
asyncio.run(main())
