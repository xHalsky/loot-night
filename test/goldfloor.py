# Gold on the floor (#219), in the browser: three piles (a few coins, a heap, a hoard) where enemies fell, the amount on
# hover, a click takes one and its coins fly into the gold counter, which swells; Space takes the next. Writes
# test/shots/gold_*.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))
BA = (312, 12, 1262, 478)   # the battle area and the side panel
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        ev = lambda js: pg.evaluate(EV, js)
        async def until(js, sec=12):
            for _ in range(int(sec * 20)):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        await pg.add_init_script('window.__lnDay = 2'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2000)
        await ev("(g.realLifeOff = true, n.curioPlan = [], 0)")
        await pg.evaluate(GO, 'portal')
        await until("n.location==='dungeon' && n.phase==='walk' && !n.entry", 10)
        await ev("(n.pack=null, n.enemies=[], n.reserve=[], n.phaseT=-60, n.linger=99, n.floorGold=[{id:1,x:150,amount:3,t:0},{id:2,x:205,amount:9,t:0},{id:3,x:262,amount:40,t:0}], 0)")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path='test/shots/gold_piles.png', clip={'x': BA[0], 'y': BA[1], 'width': BA[2] - BA[0], 'height': BA[3] - BA[1]})
        # hover the hoard: its amount
        box = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}}")
        sx, sy = box['w'] / 334, box['h'] / 232
        await pg.mouse.move(box['x'] + 262 * sx, box['y'] + 186 * sy); await pg.wait_for_timeout(250)
        await pg.screenshot(path='test/shots/gold_hover.png', clip={'x': BA[0], 'y': BA[1], 'width': BA[2] - BA[0], 'height': BA[3] - BA[1]})
        run0 = await ev("n.run.gold")
        await pg.mouse.click(box['x'] + 262 * sx, box['y'] + 186 * sy)
        check(await ev("!n.floorGold.some(p=>p.id===3) && n.goldFlights.length===1"), 'a click takes the hoard')
        for k in range(5):
            await pg.wait_for_timeout(110)
            await pg.screenshot(path=f'test/shots/gold_fly{k}.png', clip={'x': BA[0], 'y': BA[1], 'width': BA[2] - BA[0], 'height': BA[3] - BA[1]})
        await pg.wait_for_timeout(300)
        check(await ev("n.run.gold") >= run0 + 40, f'it lands in the run\'s gold ({await ev("n.run.gold")})')
        await pg.screenshot(path='test/shots/gold_counter.png', clip={'x': 990, 'y': 440, 'width': 120, 'height': 38})
        await pg.keyboard.press(' '); await pg.wait_for_timeout(100)
        check(await ev("!n.floorGold.some(p=>p.id===1)"), 'Space takes the leftmost pile')
        check(not errs, f'no page errors {errs[:1]}')
        await b.close()
    print('FAILS: ' + str(fails) if fails else 'all ok')
asyncio.run(main())
