# The run end card (#225): after the town portal, "Run banked" stays over the town until its OK is clicked (it used to
# vanish after 2.5 s). Writes test/shots/runcard.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
fails = []
def ok(c, what): print(('ok   ' if c else 'FAIL ') + what); fails.extend([] if c else [what])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
        await pg.evaluate("()=>{const g=window.__lootnight.S.g; g.realLifeOff=true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map')}")
        await pg.evaluate(GO, 'portal')
        for _ in range(60):
            if await pg.evaluate("()=>window.__lootnight.S.g.night.location==='dungeon'"): break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>{const n=window.__lootnight.S.g.night; n.enemies=[]; n.reserve=[]; n.pack=null}")
        await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(300)   # the portal is on the floor map (#258)
        await pg.evaluate(GO, 'toTown'); await pg.wait_for_timeout(4500)
        ok(await pg.evaluate("()=>!!window.__lootnight.S.g.night.runCard"), 'the card is still up 4.5 s after the portal')
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        await pg.mouse.move(r[0] + 20 * r[2], r[1] + 20 * r[2]); await pg.wait_for_timeout(300)
        await pg.screenshot(path='test/shots/runcard.png', clip={'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]})
        hit = await pg.evaluate("()=>window.__lnTips.hits().live.find(h=>h.act==='runCardOk')")
        ok(bool(hit), 'the card is a button')
        if hit:
            await pg.mouse.move(r[0] + (hit['x'] + hit['w'] / 2) * r[2], r[1] + (hit['y'] + hit['h'] - 8) * r[2]); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(300)
            ok(await pg.evaluate("()=>!window.__lootnight.S.g.night.runCard"), 'OK closes it')
        ok(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('all passed' if not fails else f'{len(fails)} failed')
asyncio.run(main())
