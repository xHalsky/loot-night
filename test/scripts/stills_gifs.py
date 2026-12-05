# A review GIF of each still (#256 6.6; the stills handoff 5), no pass/fail: its own clock stepped by hand at 15 frames a second
# (black, the picture, the card, the fade), the battle area at x2. Run after `npm run build`.
#   python3 test/scripts/stills_gifs.py the_fall gaoler_dead      -> docs/review/stills/<id>.gif
import asyncio, os, sys, io, base64
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
FPS, END = 15, 5.0
async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    return Image.fromarray(back.reshape(360, k, 640, k, 3)[:, 0, :, 0, :][8:8 + 232, 157:157 + 334]).resize((668, 464), Image.NEAREST)
async def main(ids):
    os.makedirs('docs/review/stills', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(500)
        await ev("g.realLifeOff = true; g.timeScale = 0; 0")
        for sid in ids:
            frames = []
            for i in range(int(END * FPS)):
                await ev(f"n.still = {{ id: '{sid}', t: {i / FPS}, skip: null }}; 0"); await pg.wait_for_timeout(40)
                frames.append((await grid(pg)).convert('P', palette=Image.ADAPTIVE, colors=255))
            await ev("n.still = null; 0")
            path = f'docs/review/stills/{sid}.gif'
            frames[0].save(path, save_all=True, append_images=frames[1:], duration=int(1000 / FPS), loop=0)
            print('wrote', path, len(frames), 'frames', os.path.getsize(path) // 1024, 'KB')
        await b.close()
asyncio.run(main(sys.argv[1:] or ['the_fall', 'gaoler_dead']))
