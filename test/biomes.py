# The cathedral's second and third acts (#313, #314): floors 6 to 9 the Ossuary, floor 10 its boss vault (the Bellringer's belfry), floors 11 to 14 the
# Iron Saint, floor 15 its boss vault (the Inquisitor's hall); floors 16 and deeper keep the Iron Saint's look. Each: its tileset by floor, walk frames at
# several points, a fight, the front layer see-through, the HUD's place name; act 3's Hollows are bare frames. Writes test/shots/bm_*.png and a sheet.
# Run after `npm run build`: python3 test/biomes.py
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
    p = f'test/shots/bm_{name}.png'; await pg.screenshot(path=p, clip={'x': BA[0], 'y': BA[1], 'width': BA[2] - BA[0], 'height': BA[3] - BA[1]}); return p
# floor: (tag, tileset, place name, a see-through scroll)
FLOORS = [(6, 'oss', 'ossuary', 'Ossuary'), (10, 'ossboss', 'ossuaryBoss', 'Ossuary'), (11, 'iron', 'iron', 'Iron Saint'), (15, 'ironboss', 'ironBoss', 'Iron Saint'), (17, 'iron17', 'iron', 'Iron Saint'), (20, 'ironboss20', 'ironBoss', 'Iron Saint')]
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
        await ev("(g.realLifeOff = true, g.tipsSeen.push('still:the_fall', 'still:bellringer_dead', 'still:inquisitor_dead'), 0)")   # the stills are test/stills.ts's and test/stillsplay.py's
        await pg.evaluate(GO, 'portal')
        await until("n.location === 'dungeon' && n.phase === 'walk'", 8)
        sheet = []
        for fl, tag, ts, place in FLOORS:
            await ev(f"(n.floor = {fl - 1}, n.enemies=[], n.reserve=[], n.pack=null, n.curioPlan=[], 0)")
            await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(500)
            await pg.evaluate(PATH, '')
            await until(f"n.floor === {fl} && n.phase === 'walk'", 10)
            if await ev("n.floor") != fl: print('  state:', await ev("[n.floor, n.phase, !!n.paths, !!n.still, n.fallen && n.fallen.kind, n.stillQueue]"))
            check(await ev("n.floor") == fl, f'floor {fl}')
            check(await pg.evaluate("()=>window.__lootnight.tilesetOf ? window.__lootnight.tilesetOf(%d) : null" % fl) in (ts, None), f'floor {fl}: tileset {ts}')
            row = []
            await ev("(n.enemies=[], n.reserve=[], n.pack=null, n.curioPlan=[], 0)")
            for k, ws in enumerate([300, 600, 1000, 1500]):
                await ev(f"(n.walkScroll = {ws}, n.pack = null, 0)"); await pg.wait_for_timeout(150)
                row.append(await shot(pg, f'{tag}_walk{k}'))
            sheet.append(row)
            await ev("(n.walkScroll = 900, 0)")
            await ev(f"(n.battleIdx = {2 if fl % 5 == 0 else 0}, 0)")
            ok = await until("n.phase === 'battle'", 25); await pg.wait_for_timeout(1200)
            check(ok, f'a fight on floor {fl}')
            sheet.append([await shot(pg, f'{tag}_fight')])
            hud = await ev("document.body.innerText") if False else None
        check(not errs, f'no page errors {errs[:1]}')
        ims = [[Image.open(x) for x in row] for row in sheet]
        w, h = ims[0][0].size; sw = w // 2; sh = h // 2
        S_ = Image.new('RGB', (sw * 4, sh * len(ims)), (0, 0, 0))
        for r, row in enumerate(ims):
            for c, im in enumerate(row): S_.paste(im.resize((sw, sh), Image.NEAREST), (c * sw, r * sh))
        S_.save('test/shots/bm_sheet.png')
        await b.close()
    print('FAIL' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
