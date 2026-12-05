# The first Monday's desk as it fills in (#273, P3): stills at 5 s, 20 s and 40 s into the launch, in town before the first
# run, her question (the turn), and right after the turn. No pass/fail. Run after `npm run build`:
#   python3 test/scripts/prologue_stills.py     -> test/shots/prologue_*.png
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.mouse.click(640, 360)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(800)
        for T in (5, 20, 39.5):
            await ev(f"L.launch.seek({T}, true); 0"); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'test/shots/prologue_launch_{int(T)}s.png')
        await ev("L.launch.seek(40); 0"); await pg.wait_for_timeout(1500)
        await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='test/shots/prologue_town_before_run.png')
        print('town locked', await ev("!!n.turn && !n.turn.ran"), 'stage', await ev("n.turn && n.turn.stage"))
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(5000)
        await ev("n.clock = 21*60 + 2; 0")
        for _ in range(120):
            if await ev("n.turn && n.turn.stage") == 'ask': break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(700); await pg.screenshot(path='test/shots/prologue_turn_ask.png')
        print('stage', await ev("n.turn && n.turn.stage"))
        await pg.evaluate(GO, 'turnAnswer|0'); await pg.wait_for_timeout(5500)
        await pg.screenshot(path='test/shots/prologue_lie.png')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='test/shots/prologue_after_turn_excel.png')
        await pg.keyboard.press('Tab'); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='test/shots/prologue_after_turn.png')
        print('stage', await ev("n.turn && n.turn.stage"), 'errors', errs)
        await b.close()
asyncio.run(main())
