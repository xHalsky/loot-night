# The lean-in's scroll speed slider (#390, 0.274.0): in the dev panel's Real life tab, 160 to 800 grid px a second, live; a Vite dev build only.
# Builds a development bundle into /tmp (NODE_ENV=development vite build; import.meta.env.DEV is true there) and checks the slider; checks the
# real build (dist/index.html, run `npm run build` first) has none, and its speed is 360. Run: python3 test/leangain.py
import asyncio, os, subprocess, sys
from playwright.async_api import async_playwright
fails = []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg); ok or fails.append(msg)
OUT = '/tmp/ln_devbuild'
subprocess.run(['npx', 'vite', 'build', '--mode', 'development', '--outDir', OUT, '--emptyOutDir'], env={**os.environ, 'NODE_ENV': 'development'}, check=True, capture_output=True)
OPEN = """()=>{const e=document.createElement('button'); e.dataset.act='newGame'; document.getElementById('stage').appendChild(e); for (const t of ['pointerdown','pointerup']) e.dispatchEvent(new PointerEvent(t,{bubbles:true,button:0})); e.dispatchEvent(new MouseEvent('click',{bubbles:true}));}"""
TAB = "()=>{for (const b of document.querySelectorAll('#debug nav button')) if (b.dataset.arg==='life') {const q=b.getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2]}}"
async def panel(b, url):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.add_init_script('window.__lnDay = 3; window.__lnTutorials = false')
    await pg.goto(url); await pg.wait_for_timeout(1200); await pg.evaluate(OPEN); await pg.wait_for_timeout(700)
    await pg.keyboard.press('Backquote'); await pg.wait_for_timeout(500)
    await pg.mouse.click(*await pg.evaluate(TAB)); await pg.wait_for_timeout(700)
    return pg, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg, errs = await panel(b, 'file://' + OUT + '/index.html')
        check(await pg.evaluate("()=>!!document.getElementById('dbgLeanGain')"), 'dev build: the slider is in the Real life tab')
        check(await pg.evaluate("()=>window.__lootnight.leanSpeed()") == 360 and await pg.evaluate("()=>document.getElementById('dbgLeanGain').value") == '360', 'dev build: it starts at 360')
        check(await pg.evaluate("()=>[document.getElementById('dbgLeanGain').min, document.getElementById('dbgLeanGain').max]") == ['160', '800'], 'dev build: 160 to 800')
        r = await pg.evaluate("()=>{const e=document.getElementById('dbgLeanGain'); e.scrollIntoView({block: 'center'}); const q=e.getBoundingClientRect(); return [q.left,q.top,q.width,q.height]}")   # the sweep (#505): the Real life tab grew past the window: scroll to it
        await pg.mouse.move(r[0] + r[2] * 0.5, r[1] + r[3] / 2); await pg.mouse.down(); await pg.mouse.move(r[0] + r[2] * 0.95, r[1] + r[3] / 2, steps=8); await pg.wait_for_timeout(1000)
        g = await pg.evaluate("()=>window.__lootnight.leanSpeed()")
        check(g > 650, f'dev build: dragging sets the gain live ({g}), and the panel does not rebuild under the drag')
        await pg.mouse.move(r[0] - 200, r[1] + r[3] / 2, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(600)
        check(await pg.evaluate("()=>window.__lootnight.leanSpeed()") == 160, 'dev build: dragged past the left end it stops at 160')
        check(await pg.evaluate("()=>document.getElementById('dbgLeanGainV').textContent") == '160 px/s', 'dev build: the number shows')
        check(not errs, f'dev build: no page errors {errs[:2]}')
        await pg.close()
        pg, errs = await panel(b, 'file://' + os.path.abspath('dist/index.html'))
        check(not await pg.evaluate("()=>!!document.getElementById('dbgLeanGain')"), 'the real build: no slider in the dev panel')
        check(await pg.evaluate("()=>window.__lootnight.leanSpeed()") == 360, 'the real build: the speed is 360')
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nall lean gain checks passed')
    sys.exit(1 if fails else 0)
asyncio.run(main())
