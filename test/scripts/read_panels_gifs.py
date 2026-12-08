# Review GIFs for #300 (no pass/fail): the AOJ read panels wait for a click. The Gaoler's thrown-out scene from floor 5 on a
# fresh save (his bubbles held long enough to read, the card waiting with its blinking ▼, the first card's "click" hint, then
# a real Space press and the fade to town), and gaoler_dead's card waiting, then a real click. The battle area at x2, 10
# frames a second. Run after `npm run build`. Output: docs/review/read-panels/<name>.gif
import asyncio, os, io, base64, json
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
FPS, OUT = 10, 'docs/review/read-panels'
async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    return Image.fromarray(back.reshape(360, k, 640, k, 3)[:, 0, :, 0, :][8:8 + 232, 157:157 + 334].astype('uint8')).resize((668, 464), Image.NEAREST)
def gif(frames, name):
    pal = [f.convert('P', palette=Image.ADAPTIVE, colors=255) for f in frames]
    path = f'{OUT}/{name}.gif'; pal[0].save(path, save_all=True, append_images=pal[1:], duration=int(1000 / FPS), loop=0)
    print('wrote', path, len(frames), 'frames', os.path.getsize(path) // 1024, 'KB')
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','fallen'); 0")
        # ---- the thrown-out scene, floor 5, the save's first (the fixed script)
        await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        await ev("n.floor = 5; const e = n.enemies[0]; e.defId = 'bailiff'; e.name = 'The Gaoler'; e.boss = true; e.hp = e.maxHp = 9999; n.enemies.forEach(q => { q.atk = 0; }); S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; }); 0")
        for _ in range(40):
            if await ev("!!n.fallen"): break
            await pg.wait_for_timeout(50)
        await ev("g.timeScale = 0; 0")
        B = json.loads(await ev("JSON.stringify(n.fallen.B)")); press = B['card'] + B['cardSec'] + 6.0   # the hint is up from 4 s after the ▼
        frames = []; t = 0.0
        while t < press + B['end'] - B['out'] + 0.3:
            if abs(t - press) < 1e-6 or (t > press and await ev("n.fallen && n.fallen.go == null")): await pg.keyboard.press('Space')
            await pg.evaluate("t=>window.__lnFallenSeek(t)", t); await pg.wait_for_timeout(15)
            frames.append(await grid(pg)); t = round(t + 1 / FPS, 4)
        gif(frames, 'thrown_waits')
        # ---- gaoler_dead: its card waits, a click reads it
        await ev("n.runCard = null; g.timeScale = 1; 0"); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        await ev("g.timeScale = 0; n.still = { id: 'gaoler_dead', t: 0, skip: null, rd: { w: 0, press: -9, hintable: false, hint: false } }; 0")
        frames = []; click = 2.4 + 0.5 + 3.0
        for i in range(int((click + 0.6) * FPS)):
            t = i / FPS
            await pg.evaluate("t=>window.__lnStillStep && window.__lnStillStep(t)", t)
            if abs(t - click) < 1e-6:
                r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]}")
                await pg.mouse.click(r[0], r[1])
            await pg.wait_for_timeout(30); frames.append(await grid(pg))
        gif(frames, 'gaoler_dead_waits')
        await b.close()
asyncio.run(main())
