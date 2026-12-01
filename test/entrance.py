# The way in (#210, #211): floor 1 from town through the cathedral's great door, floor 2 through the interior door.
# Frames of each entrance (the door opening as the floor fades in, the party stepping out one by one, the door
# shutting as the walk begins), checks the phases, and a sheet. Run after `npm run build`; writes test/shots/entrance_*.png.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
BA = (312, 12, 984, 478)   # the battle area on the 1280 x 720 page
async def frames(pg, tag, times):
    shots = []
    t0 = 0
    for k, at in enumerate(times):
        await pg.wait_for_timeout(int((at - t0) * 1000)); t0 = at
        path = f'test/shots/entrance_{tag}_{k}.png'; await pg.screenshot(path=path, clip={'x': BA[0], 'y': BA[1], 'width': BA[2] - BA[0], 'height': BA[3] - BA[1]}); shots.append(path)
    return shots
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 2'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2000)
        await ev("(g.realLifeOff = true, n.curioPlan = [], 0)")
        await pg.screenshot(path='test/shots/entrance_town.png')
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        cp = await pg.evaluate("()=>window.__lnTown('portal')")   # a point on the cathedral's own pixels (#230)
        await pg.mouse.move(r[0] + cp[0] * r[2], r[1] + cp[1] * r[2]); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{ window.__ph = []; setInterval(() => { const n = window.__lootnight.S.g.night, k = n.location + ':' + n.phase + ':' + !!(n.entry && n.entry.big); if (window.__ph[window.__ph.length - 1] !== k) window.__ph.push(k); }, 20); }")   # the phases as they come (the frames take a while)
        await pg.mouse.down(); await pg.mouse.up()
        st = await ev("[n.location, n.gate != null]")
        check(st[0] == 'town' and st[1], f'a click: the cathedral\'s doors open in town first ({st})')
        gate = await frames(pg, 'gate', [0.15, 0.45, 0.75, 1.05, 1.35])
        for k in range(40):
            if await ev("n.location") == 'dungeon': break
            await pg.wait_for_timeout(50)
        st = await ev("[n.location, n.phase, !!(n.entry && n.entry.big)]")
        ph = await pg.evaluate("()=>window.__ph")
        check('dungeon:enter:true' in ph, f'the cathedral: floor 1 starts at its great door ({ph})')
        await ev("(n.curioPlan = [], 0)")
        big = await frames(pg, 'big', [0.0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.6])
        for k in range(80):
            if await ev("n.phase") != 'enter': break
            await pg.wait_for_timeout(50)
        st = await ev("[n.phase, n.entry ? n.entry.shut : -9]")
        check(st[0] in ('walk', 'battle') and (st[1] >= 0 or st[1] == -9), f'then the walk, the great door shut behind them and left behind ({st})')
        # floor 2: the interior door
        await ev("(n.enemies=[], n.reserve=[], n.pack=null, 0)")
        await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'path:0') if False else await pg.evaluate("a=>{const e=document.createElement('button'); e.dataset.act='path'; e.dataset.arg='0'; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}", '')
        for k in range(60):
            if await ev("n.phase") == 'enter': break
            await pg.wait_for_timeout(50)
        st = await ev("[n.floor, n.phase, !!(n.entry && !n.entry.big)]")
        check(st[0] == 2 and st[1] == 'enter' and st[2], f'floor 2 starts at the interior door ({st})')
        await ev("(n.curioPlan = [], 0)")
        small = await frames(pg, 'small', [0.0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.6])
        check(not errs, f'no page errors {errs[:1]}')
        rows = [gate, big, small]
        W, H = BA[2] - BA[0], BA[3] - BA[1]
        cols = max(len(r) for r in rows)
        sheet = Image.new('RGB', (W * cols // 2, H * len(rows) // 2), (20, 16, 26))
        for j, r in enumerate(rows):
            for i, f in enumerate(r): sheet.paste(Image.open(f).convert('RGB').resize((W // 2, H // 2)), (i * W // 2, j * H // 2))
        sheet.save('test/shots/entrance_sheet.png'); print('sheet', sheet.size)
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
