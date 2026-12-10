# Review GIFs for A2 (#349; no pass/fail): the moment Paweł hit, the first Monday's question at 21:00 (her "BABE?" window with
# two pills while the whole game crawls at x0.25), before (0.246.0) and after (0.248.0). Her panel and the monitor at x2, 10
# frames a second, real time: her window comes up, 3 s of the crawl, then the answer (a real click on the first pill) and 1 s
# after. Before: nothing says the game waits. After: her window's frame blinks gold twice with her blip, the RPG sits under a
# 50% void checker until the answer.
# Run: python3 test/scripts/waits_gif.py <dist/index.html> <name>   Output: docs/review/waits/<name>.gif
import asyncio, os, io, sys, base64
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL, NAME = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'dist/index.html'), (sys.argv[2] if len(sys.argv) > 2 else 'turn_after')
FPS, OUT = 10, 'docs/review/waits'
async def grab(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    return Image.fromarray(back[:360 * k, :492 * k].astype('uint8'))   # her panel and the monitor
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 0'); await pg.goto('file://' + URL); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(200)
        await ev("n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.apt.lastVisitEnd=1e9; 0")
        await pg.evaluate(GO, 'portal')
        for _ in range(200):
            if await ev("n.location === 'dungeon' && n.phase === 'walk' && !n.fadeIn"): break
            await pg.wait_for_timeout(50)
        await pg.wait_for_timeout(1500)
        await ev("n.clock = 21*60 + 1; 0")
        for _ in range(100):
            if await ev("n.turn && n.turn.stage === 'ask'"): break
            await pg.wait_for_timeout(20)
        frames = []
        for _ in range(int(3.0 * FPS)): frames.append(await grab(pg)); await pg.wait_for_timeout(int(1000 / FPS) - 40)
        h = [x for x in await ev("L.tut.hits().her") if x['act'] == 'turnAnswer' and str(x['arg']) == '0'][0]
        pt = await pg.evaluate("h=>{const b=document.getElementById('herArea').getBoundingClientRect(); return [b.left+(h.x+h.w/2)/148*b.width, b.top+(h.y+h.h/2)/360*b.height]}", h)
        await pg.mouse.click(*pt)
        for _ in range(int(1.0 * FPS)): frames.append(await grab(pg)); await pg.wait_for_timeout(int(1000 / FPS) - 40)
        pal = [f.convert('P', palette=Image.ADAPTIVE, colors=255) for f in frames]
        path = f'{OUT}/{NAME}.gif'; pal[0].save(path, save_all=True, append_images=pal[1:], duration=int(1000 / FPS), loop=0)
        print('wrote', path, len(frames), 'frames', os.path.getsize(path) // 1024, 'KB')
        await b.close()
asyncio.run(main())
