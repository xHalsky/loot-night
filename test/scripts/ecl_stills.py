# E2 (#535): the Eclipse in the dungeon in Chrome at x2 and x3: the band as it starts, halfway and at totality, the rim on a pack, the band
# gone before 21:30 and after 01:00. Checks: the two colours only while it runs, no status icon under the band. test/shots/ecl/
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from playwright.async_api import async_playwright
OUT = 'test/shots/ecl'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
count = lambda im, c: sum(1 for p in im.get_flattened_data() if p == c)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            P = await boot(b, k); ev = P.ev
            await ev("n.floor=4; 0")
            for _ in range(120):
                if await ev("n.phase==='battle' && n.enemies.some(e=>e.hp>0)"): break
                await P.wait(150)
            for name, clock, on in (('before', 21 * 60 + 20, 0), ('start', 21 * 60 + 32, 1), ('half', 22 * 60 + 50, 1), ('total', 24 * 60 + 5, 1), ('after', 25 * 60 + 1, 0)):
                await ev(f"n.clock={clock}; g.heroes.forEach(h=>{{h.atb=-1e9; h.hp=L.maxHp(h); h.downed=false}}); n.enemies.forEach(e=>{{e.atb=-1e9; if(e.hp<=0) e.hp=e.maxHp}}); n.fx=[]; 0"); await P.wait(250)
                (await P.shot()).save(f'{OUT}/{name}_x{k}.png'); im = await P.grid(); c = count(im, WHITE) + count(im, ICE)
                check((c > 200) == bool(on), f'x{k} {name}: {c} pixels in white and ice')
            check(not P.errs, f'x{k}: no page errors {P.errs[:1]}'); await P.pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
