# E5 (#538): the Eclipse's dressing in Chrome at x2 and x3: the login's plate Monday and Saturday, Sunday's login and loading, the town on
# Sunday (empty altar, a Reliquary waiting: a real click on it opens the window), Saturday's town untouched. Stills in test/shots/ecl/.
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from playwright.async_api import async_playwright
OUT = 'test/shots/ecl'; fails = []
KS = [int(a) for a in sys.argv[1:]] or [2, 3]
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def count(im, box, col): return sum(1 for p in im.crop(box).getdata() if p == col)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in KS:
            async def launch(day, name, t):   # the launch frozen at a second
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); P = Page(pg, k); pg.on('pageerror', lambda e: P.errs.append((e.stack or str(e))[:400]))
                await pg.add_init_script(f"window.__lnDay = {day}; localStorage.setItem('lootnight.prefs', JSON.stringify({{music: false, launch: true, tutorial: {{off: true, seen: {{}}, shows: {{}}}}}}))")
                await pg.goto(URL); await pg.wait_for_timeout(900); await pg.mouse.click(320 * k, 180 * k); await P.go('newGame'); await P.wait(600)
                await P.ev(f"L.launch.seek({t}, true); 0"); await P.wait(400); im = await P.shot(); im.save(f'{OUT}/{name}_x{k}.png'); g = im.resize((640, 360), Image.NEAREST); errs = P.errs; await pg.close()
                check(not errs, f'x{k} {name}: no page errors {errs[:1]}'); return g
            g = await launch(0, 'login_mon', 28.5); check(count(g, (160, 90, 310, 210), WHITE) == 0, f'x{k}: Monday, no plate yet (E6)')
            g = await launch(5, 'login_sat', 28.5); check(count(g, (480, 90, 631, 210), WHITE) > 200, f'x{k}: Saturday, the whole plate stands by the login')
            g = await launch(6, 'login_sun', 28.5); check(count(g, (157, 8, 631, 240), WHITE) > 300, f'x{k}: Sunday, the eclipse in the login\'s sky')
            await launch(6, 'loading_sun', 37.8)
            g = await launch(7, 'login_week2', 28.5); check(count(g, (157, 8, 631, 240), WHITE) == 0, f'x{k}: week two: nothing of it')
            P = await boot(b, k, day=5, dungeon=False); await P.wait(1500); g = await P.grid(); g.save(f'{OUT}/town_sat.png'); check(count(g, (157, 8, 491, 240), WHITE) == 0, f'x{k}: Saturday\'s town as it was'); await P.pg.close()
            P = await boot(b, k, day=6, dungeon=False); await P.wait(2500); (await P.shot()).save(f'{OUT}/town_sun_x{k}.png')
            await P.at(157 + 167, 8 + 157); await P.wait(300); (await P.shot()).save(f'{OUT}/town_sun_tip_x{k}.png')
            await P.ev("g.relic={s:'banked',fl:12}; 0"); await P.wait(500); (await P.shot()).save(f'{OUT}/town_sun_waits_x{k}.png')
            await P.pg.mouse.down(); await P.pg.mouse.up(); await P.wait(300); check(await P.ev('n.relicOpen===true'), f'x{k}: a real click on the altar opens the Reliquary')
            check(not P.errs, f'x{k}: no page errors {P.errs[:1]}'); await P.pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
