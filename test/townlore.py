# Ravenhold in the Age of Judgment's lore (#224): the town built (every plot Lv 1) and unbuilt (Lv 0), and each building
# close up at 4x. Writes test/shots/town_built.png, town_unbuilt.png, town_<building>.png and a sheet.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
BOX = {'appraiser': (0, 0, 70, 82), 'merchant': (60, 0, 66, 82), 'cathedral': (118, 0, 98, 76), 'auction': (206, 0, 70, 82), 'forge': (262, 0, 72, 82),
       'library': (0, 136, 70, 86), 'training': (60, 136, 66, 86), 'inn': (206, 136, 70, 86), 'treasury': (262, 136, 72, 86),
       'saint': (128, 62, 78, 72), 'west': (0, 76, 124, 66), 'south': (0, 140, 334, 92)}
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2500)
        await pg.evaluate(EV, "(L.launch.skip(), g.voice = null, g.howto = false, 0)"); await pg.wait_for_timeout(800)
        await pg.mouse.move(5, 5)
        box = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}}")
        for name, lv in (('built', 1), ('unbuilt', 0)):
            await pg.evaluate(EV, f"(g.realLifeOff = true, g.tutOff = true, g.furniture = {{training: {lv}, inn: {lv}, library: {lv}, treasury: {lv}}}, 0)"); await pg.wait_for_timeout(900)
            path = f'test/shots/town_{name}.png'
            await pg.screenshot(path=path, clip={'x': box['x'], 'y': box['y'], 'width': box['w'], 'height': box['h']})
            if name == 'built':
                im = Image.open(path); sx = im.width / 334
                for bn, (x, y, w, h) in BOX.items():
                    c = im.crop((round(x * sx), round(y * sx), round((x + w) * sx), round((y + h) * sx)))
                    c.resize((c.width * 2, c.height * 2), Image.NEAREST).save(f'test/shots/town_{bn}.png')
        print('errors:', errs[:2] or 'none')
        await b.close()
asyncio.run(main())
