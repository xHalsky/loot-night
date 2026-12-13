"""The status row in a fight (#430): icons coming and going as states start and end, a GIF at x2 of the battle area's top.
No pass/fail. Usage: python3 test/scripts/status_gif.py  -> test/shots/status/row_fight_x2.gif"""
import asyncio, io, base64, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = os.path.join(os.path.dirname(__file__), '..', 'shots', 'status'); os.makedirs(OUT, exist_ok=True)
# (second, what turns on): each runs out by itself
SCRIPT = [(0.3, "n.taunt = 3"), (1.0, "n.ward = 4"), (1.8, "n.boost = 4"), (2.6, "n.smoke = 2.5"), (3.4, "n.headset = true; n.zone = 0.85"),
          (4.2, "n.frenzy = [1.5]"), (4.6, "n.frenzy = [1.5, 2.2]"), (5.0, "n.frenzy = [1.2, 1.9, 2.6]"), (5.6, "n.heist = 3"), (7.2, "n.headset = false; n.zone = 0")]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); g.realLifeOff = true; n.tired = 0; g.heroes.forEach(h => h.level = 6); 0")
        await go('portal')
        for _ in range(200):
            await pg.wait_for_timeout(100)
            if await ev("n.phase==='battle'"): break
        await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 1 }); n.tired = 0; 0")
        frames, t0 = [], await pg.evaluate("()=>performance.now()")
        k = 0
        while True:
            t = (await pg.evaluate("()=>performance.now()") - t0) / 1000
            if t > 9.5: break
            while k < len(SCRIPT) and SCRIPT[k][0] <= t: await ev(SCRIPT[k][1] + "; 0"); k += 1
            await ev("n.tired = 0; 0")
            u = await pg.evaluate("()=>document.getElementById('rpgArea').toDataURL()")
            im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((134, 0, 334, 120))
            frames.append((im.resize((im.width * 2, im.height * 2), Image.NEAREST), t))
            await pg.wait_for_timeout(70)
        durs = [max(40, int((frames[i + 1][1] - frames[i][1]) * 1000)) for i in range(len(frames) - 1)] + [600]
        frames[0][0].save(os.path.join(OUT, 'row_fight_x2.gif'), save_all=True, append_images=[f for f, _ in frames[1:]], duration=durs, loop=0)
        print(len(frames), 'frames')
        await b.close()
asyncio.run(main())
