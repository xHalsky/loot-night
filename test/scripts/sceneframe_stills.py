# The scene frame's stills (0.200.0), no pass/fail: the opener's line typing, a finished line with the ▶, the menu with each
# answer selected, and line 4b with the liar picture. Each at 1x (the canvas, exact) and 3x (nearest, as the mockups are).
# Output: test/shots/scene_*.png. Run after `npm run build`.
import asyncio, os, base64, io
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script("window.__lnTutorials = true")
        pg = await cx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(700)
        async def until(js, secs=8):
            for _ in range(int(secs * 20)):
                if await pg.evaluate(EV, js): return True
                await pg.wait_for_timeout(50)
            return False
        async def shot(name):
            d = await pg.evaluate("document.getElementById('prologueArea').toDataURL()")
            im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
            im.save(f'test/shots/scene_{name}_1x.png'); im.resize((1920, 1080), Image.NEAREST).save(f'test/shots/scene_{name}_3x.png')
        await until("L.title().introDone"); await pg.keyboard.press('Enter'); await until("L.prologue.on()", 4); await ev("L.prologue.couch()")
        await until("L.prologue.view().say.n > 8", 4); await pg.wait_for_timeout(60); await shot('typing')   # mid-line
        await until("L.prologue.done()", 4)
        for _ in range(40):   # a frame with the ▶ lit
            if await pg.evaluate(EV, "(() => { const c = document.getElementById('prologueArea').getContext('2d').getImageData(12 + 616 - 26, 270 + 80 - 20, 3, 3).data; return c[0] > 150 && c[1] < 120 })()"): break
            await pg.wait_for_timeout(50)
        await shot('line_done')
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(500); await until("L.prologue.done()", 4); await pg.wait_for_timeout(400)
        await pg.keyboard.press('Space'); await until("L.prologue.choosing()", 6); await pg.wait_for_timeout(120)
        await shot('menu_answer1')
        await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(120); await shot('menu_answer2')
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(150); await shot('dissolve')
        await until("L.prologue.view().say.done", 5); await pg.wait_for_timeout(700); await shot('line_4b_liar')
        await b.close()
asyncio.run(main())
