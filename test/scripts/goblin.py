# The loot goblin (#245) in the browser: stills of him running behind the party, and the catch's beats.
# Run after `npm run build`: python3 test/scripts/goblin.py   Writes test/shots/goblin_*.png (no pass/fail)
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})); e.dispatchEvent(new MouseEvent('click',{bubbles:true})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; 0"
HOLD = "n.phase = 'curio'; n.curio = null; n.floorLoot = []; n.enemies = []; n.pack = null; n.reserve = []; 0"
FLOOR = int(os.environ.get('FLOOR', '1'))
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
        await ev(QUIET); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2400); await ev(QUIET)
        await ev(HOLD + f"; n.floor = {FLOOR}; 0")
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width,r.height]}")
        clip = {'x': r[0], 'y': r[1], 'width': r[2], 'height': min(r[3], r[2] * 0.62)}
        async def shot(name): await pg.screenshot(path=f'test/shots/goblin_{name}.png', clip=clip)
        # running: at a quarter, halfway and three quarters of his way across, behind the party
        for k, q in enumerate([0.3, 0.45, 0.6]):
            await pg.evaluate(GO, 'dbgGoblin'); await ev(HOLD)
            await ev(f"n.goblin.dur = 9999; n.goblin.t = 9999 * {q}; 0")   # he stands still at that x: his run stretched
            await pg.wait_for_timeout(80); await shot(f'run{k}')
        # the catch: frozen at each beat (his clock set just before the shot)
        for name, c in [('c0_1', 0.06), ('c0_6', 0.6), ('c1_0', 1.0), ('c1_5', 1.5), ('c2_0', 2.0), ('c2_6', 2.6)]:
            await ev("window.__gc && clearInterval(window.__gc); 0")
            await pg.evaluate(GO, 'dbgGoblin'); await ev(HOLD)
            await ev("n.goblin.t = n.goblin.dur * 0.2; 0")   # caught out in the clear, at about x 254
            await pg.evaluate(GO, 'goblin')
            await ev(f"window.__gc && clearInterval(window.__gc); window.__gc = setInterval(() => {{ const m = window.__lootnight.S.g.night; if (m.goblin) m.goblin.caught = {c}; }}, 3); 0")   # held at that beat: his clock is rewritten faster than the game ticks it
            await pg.wait_for_timeout(120); await shot(name)
        await ev("clearInterval(window.__gc); 0")
        # in real time: the drops leave his sack, arc and land (their pillars come up as they land)
        await ev("clearInterval(window.__gc); 0")
        await pg.evaluate(GO, 'dbgGoblin'); await ev(HOLD); await ev("n.goblin.t = n.goblin.dur * 0.2; 0"); await pg.evaluate(GO, 'goblin')
        t0 = 0
        for name, at in [('r0_45', 0.45), ('r0_75', 0.75), ('r1_2', 1.2), ('r2_0', 2.0)]:
            await pg.wait_for_timeout(int((at - t0) * 1000)); t0 = at; await shot(name)
        print('page errors:', errs)
        await b.close()
asyncio.run(main())
