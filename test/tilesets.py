# The first biome's three looks (#213): floor 1 the Defiled Cathedral's nave, the floors under it its crypt (the
# basement), a boss floor the boss vault; each with its own front layer, see-through in a fight. Walk frames at several
# points of each floor, a fight, the floor's exit door, and a sheet. Run after `npm run build`; writes test/shots/ts_*.png.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
PATH = "a=>{const e=document.createElement('button'); e.dataset.act='path'; e.dataset.arg='0'; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
BA = (312, 12, 984, 478)
async def shot(pg, name):
    p = f'test/shots/ts_{name}.png'; await pg.screenshot(path=p, clip={'x': BA[0], 'y': BA[1], 'width': BA[2] - BA[0], 'height': BA[3] - BA[1]}); return p
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        async def until(js, sec=12):
            for k in range(int(sec * 20)):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        await pg.add_init_script('window.__lnDay = 2'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2000)
        await ev("(g.realLifeOff = true, n.curioPlan = [], 0)")
        town = await pg.screenshot(path='test/shots/ts_town.png', clip={'x': 312, 'y': 12, 'width': 672, 'height': 140})
        await pg.evaluate(GO, 'portal')
        await until("n.location === 'dungeon' && n.phase === 'walk'", 8)
        sheet = []
        async def walkset(tag, n0):
            out = []
            await ev("(n.enemies=[], n.reserve=[], n.pack=null, n.curioPlan=[], 0)")
            for k, ws in enumerate([n0, n0 + 300, n0 + 700, n0 + 1100]):
                await ev(f"(n.walkScroll = {ws}, n.pack = null, 0)"); await pg.wait_for_timeout(120)
                out.append(await shot(pg, f'{tag}_walk{k}'))
            return out
        check(await ev("n.floor") == 1, 'floor 1')
        sheet.append(await walkset('cath', 200))
        await ev("(n.walkScroll = 600, 0)")
        ok = await until("n.phase === 'battle'", 20); await pg.wait_for_timeout(900)
        fight = [await shot(pg, 'cath_fight')]
        check(ok, 'a fight on floor 1')
        see = []; door = []
        async def seeShot(tag, ws):   # the front layer's first pillar put over the fight: see-through
            await ev(f"(n.walkScroll = {ws}, 0)"); await pg.wait_for_timeout(500)
            see.append(await shot(pg, f'{tag}_see'))
        await seeShot('cath', 1369.5)
        # through floor 2 (the crypt), then floor 5 (the boss vault)
        for fl, tag in [(2, 'base'), (5, 'boss')]:
            await ev(f"(n.floor = {fl - 1}, n.enemies=[], n.reserve=[], n.pack=null, 0)")
            await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(500)
            await pg.evaluate(PATH, '')
            await until("n.phase === 'walk'", 8)
            check(await ev("n.floor") == fl, f'floor {fl}')
            sheet.append(await walkset(tag, 300))
            await ev("(n.walkScroll = 900, 0)")
            ok = await until("n.phase === 'battle'", 20); await pg.wait_for_timeout(900)
            fight.append(await shot(pg, f'{tag}_fight'))
            check(ok, f'a fight on floor {fl}')
            await seeShot(tag, {'base': 1950.7, 'boss': 1320.2}[tag])
            if tag == 'base':   # the floor's exit door (#213): only the dark in it, and a light far in, deeper down
                await ev("(n.battleIdx = Math.max(n.battleIdx, (n.rooms ? n.rooms.filter(r => r.t === 'pack' || r.t === 'elite' || r.t === 'boss').length : 3) - 1), n.reserve = [], n.enemies.forEach(e => e.hp = 0), 0)")   # the last fight won (#453: the floor's rooms decide how many; the sweep, #505)
                ok = await until("n.phase === 'exit'", 30)
                check(ok, 'the floor ends at its door')
                for k in range(3):
                    await pg.wait_for_timeout(260); door.append(await shot(pg, f'door{k}'))
                await until("n.phase === 'mapChoice'", 10)
                print('after the door:', await ev("[n.phase, n.floor]"))
        check(not errs, f'no page errors {errs[:1]}')
        # the sheet: three rows of walk frames, a row of fights
        ims = [[Image.open(x) for x in row] for row in sheet] + [[Image.open(x) for x in fight], [Image.open(x) for x in see], [Image.open(x) for x in door]]
        w, h = ims[0][0].size; sw = w // 2; sh = h // 2
        S_ = Image.new('RGB', (sw * 4, sh * len(ims)), (0, 0, 0))
        for r, row in enumerate(ims):
            for c, im in enumerate(row): S_.paste(im.resize((sw, sh)), (c * sw, r * sh))
        S_.save('test/shots/ts_sheet.png')
        await b.close()
    print('FAILS:', fails) if fails else print('all ok')
asyncio.run(main())
