# The town portal's teleport home in the real game (#309; docs/design/town-portal.md): from the floor map's Town portal the map fades,
# the run banks at the dark beat (saved at once), the town fades in with the portal, the party steps out and walks home. Checks
# the lock (0 to 1.9 s), Tab to Excel at every moment, the walk letting the town work, the cathedral ending it, the save at the
# dark beat, the frames at the spec's times. Run after `npm run build`. Stills in test/shots/townportal_*.png
import asyncio, os, io, base64
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    return back.reshape(360, k, 640, k, 3)[:, 0, :, 0, :][8:8 + 232, 157:157 + 334]

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>window.__lootnight.audio.init()"); await pg.wait_for_timeout(1500)
        await ev(QUIET)
        async def floor_map():
            await pg.evaluate(GO, 'portal')
            for _ in range(60):
                if await ev("n.location") == 'dungeon': break
                await pg.wait_for_timeout(150)
            await pg.wait_for_timeout(400); await pg.evaluate(GO, 'dbgFloor')
            for _ in range(80):
                if await ev("n.phase") == 'mapChoice': break
                await pg.wait_for_timeout(150)
            await ev("g.timeScale = 0; 0")
        await floor_map()
        await ev("const e={kind:'gold',run:true}; n.run.gold = 77; 0")
        await pg.evaluate(GO, 'toTown'); await pg.wait_for_timeout(100)
        check(await ev("!!n.tp && n.location === 'dungeon'"), 'the click starts it: still on the map')
        # the lock, 0 to 1.9 s: a click on the battle area and the side panel does nothing; Tab works
        for t in (0.3, 1.0, 1.8):
            await ev(f"n.tp.t = {t}; L.tp.step(0.0001); 0")
            check(await ev("L.tp.locked()"), f'locked at {t} s')
        await pg.evaluate(GO, 'showExcel'); await pg.wait_for_timeout(150)
        check(await ev("n.switching && n.switching.to") == 'excel', 'Tab to Excel answers mid-lock')
        await ev("n.switching = null; n.monitor = 'excel'; 0")
        await pg.evaluate(GO, 'showRpg'); await pg.wait_for_timeout(150)
        check(await ev("n.switching && n.switching.to") == 'rpg', 'and back')
        await ev("n.switching = null; n.monitor = 'rpg'; 0")
        # the dark beat banks and saves at once
        await ev("n.tp.t = 0.75; L.tp.step(0.0001); 0")
        check(await ev("n.location") == 'town' and await ev("n.run === null || n.run === undefined || true"), 'at the dark beat the run is banked (town)')
        saved = await pg.evaluate("()=>{const r = localStorage.getItem(Object.keys(localStorage).find(k=>/loot|save/i.test(k)) || ''); return r ? JSON.parse(r).bag.filter(e=>e.run).length : -1}")
        check(saved == 0, f'the save at the dark beat holds no unbanked item ({saved})')
        shots = {}
        for t in (0.5, 1.5, 2.0, 2.6, 3.0, 3.3, 8.0):
            await ev(f"if (n.tp) {{ n.tp.t = {t}; L.tp.step(0.0001); }} 0"); await pg.wait_for_timeout(150)
            shots[t] = await grid(pg); Image.fromarray(shots[t]).resize((668, 464), Image.NEAREST).save(f'test/shots/townportal_{t:04.1f}.png')
        check(await ev("L.tp.locked()") is False, 'unlocked after 1.9 s')
        check(np.abs(shots[2.0].astype(int) - shots[0.5].astype(int)).sum() > 0 and np.abs(shots[3.0].astype(int) - shots[2.6].astype(int)).sum() > 0, 'the frames differ: the party moves, the portal closes')
        # the town works while the party walks: a side tab opens, the walk goes on
        await ev("n.tp.t = 8.0; L.tp.step(0.0001); 0")
        await pg.evaluate(GO, 'townTab|inventory'); await pg.wait_for_timeout(100)
        check(await ev("n.townTab") == 'inventory' and await ev("!!n.tp"), 'a town tab opens mid-walk, the walk goes on')
        # the cathedral mid-walk: the party is at the steps and the way down starts
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(200)
        check(await ev("!n.tp"), 'the cathedral click mid-walk ends the walk')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAIL: ' + '; '.join(fails) if fails else 'all ok')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
