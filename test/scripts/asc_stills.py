# E1 (#534): the Ascendant tier's look in Chrome at x2 and x3: the floor beam beside a legendary's, the four cells in the bag, the glint
# crossing the cell, the tooltip under the real mouse. The dev panel's button is the only source. Checks: the beam's top reaches the
# battle area's top, the two colours show nowhere before the drop. Stills test/shots/asc/. Run after `npm run build`.
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from playwright.async_api import async_playwright
OUT = 'test/shots/asc'; fails = []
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
            await ev("n.phase='walk'; n.phaseT=-1e9; n.enemies=[]; n.reserve=[]; n.floor=9; g.bag=[]; 0"); await P.wait(200)
            im = await P.grid(); check(count(im, WHITE) + count(im, ICE) == 0, f'x{k}: neither colour on screen before a drop')
            await P.go('dbgLeg'); await P.go('dbgAsc'); await ev("n.floorLoot[0].x=120; n.floorLoot[1].x=232; n.phaseT=-1e9; 0")
            await P.wait(1500); await ev("n.floorLoot.forEach((l,i)=>{l.x=[120,232][i]}); 0"); await P.wait(80)
            (await P.shot()).save(f'{OUT}/beam_x{k}.png'); im = await P.grid()
            gm = await ev("L.pk.deskGeom().game"); top = min((y for y in range(int(gm[1]), 200) for x in range(360, 420) if im.getpixel((x, y)) in (WHITE, ICE)), default=999)
            check(top <= gm[1] + 6, f'x{k}: the beam reaches the top of the battle area (first pixel at y {top}, the area starts at {gm[1]:.0f})')
            await ev("n.floorLoot=[]; 0")
            for _ in range(4): await P.go('dbgAsc')
            await ev("for (const l of n.floorLoot) g.bag.push(l.entry); n.floorLoot=[]; n.fresh=[]; 0"); await P.wait(200)
            frames = []
            for i in range(14): frames.append(await P.shot()); await P.wait(120)
            hits = await ev("L.itemUi.hits().filter(h=>String(h.tip||'').startsWith('bag:')).slice(0,4)")
            f = max(frames, key=lambda im: count(im, WHITE)); f.save(f'{OUT}/bag_x{k}.png')
            for i in range(4):
                await P.at(507 + 22 * i, 144); await P.wait(500); (await P.shot()).save(f'{OUT}/tip{i}_x{k}.png')
            check(len(hits) == 4, f'x{k}: four cells in the bag ({len(hits)})'); check(not P.errs, f'x{k}: no page errors {P.errs[:1]}'); await P.pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
