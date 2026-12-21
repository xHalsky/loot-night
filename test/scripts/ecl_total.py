# E3 (#536): totality in Chrome at x2 and x3: the Eclipsed standing, winding up and striking, the Reliquary on the floor (a real Space takes
# it), the four weapons over the town (the real mouse on a column, a real click takes one) and over the morning. test/shots/ecl/
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from playwright.async_api import async_playwright
OUT = 'test/shots/ecl'; fails = []
KS = [int(a) for a in sys.argv[1:]] or [2, 3]
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in KS:
            P = await boot(b, k); ev = P.ev
            async def shot(n): (await P.shot()).save(f'{OUT}/{n}_x{k}.png')
            await ev("n.floor=7; n.clock=24*60+2; g.gaolerDown=true; 0")
            for _ in range(160):
                if await ev("n.phase==='battle' && !!n.ecl && n.ecl.fight"): break
                await P.wait(150)
            check(await ev("n.enemies.length===1 && n.enemies[0].defId==='eclipsed'"), f'x{k}: at totality the next fight is the Eclipsed')
            HOLD = "g.heroes.forEach(h=>{h.atb=-1e9; h.hp=L.maxHp(h); h.downed=false; h.hang=null}); n.enemies[0].hp=n.enemies[0].maxHp*0.8; n.fx=[]; n.spread=0;"
            await ev(HOLD + "n.enemies[0].atb=-1e9; 0"); await P.wait(300); await shot('eclipsed')
            await ev(HOLD + "n.enemies[0].acts=1; n.enemies[0].atb=100; 0"); await P.wait(200)
            wm = await ev("n.enemies[0].windMax"); check(bool(wm), f'x{k}: his SMASH winds up')
            await ev(f"n.enemies[0].wind={wm}*0.35; 0"); await P.wait(100); await shot('eclipsed_wind')
            await ev("n.ward=9; 0")
            for _ in range(80):
                if await ev("n.enemies[0].wind<=0"): break
                await P.wait(30)
            await shot('eclipsed_strike')
            await ev("n.enemies[0].hp=0; 0"); await P.wait(350); await shot('eclipsed_fall')
            for _ in range(60):
                if await ev("!!n.relic"): break
                await P.wait(50)
            await P.wait(1600); await shot('relic_floor')
            await P.pg.keyboard.press('Space'); await P.wait(300)
            print('   relic', await ev("n.relic"))
            await ev("g.relic={s:'banked',fl:7}; n.relic=undefined; n.location='town'; n.enemies=[]; n.phase='walk'; n.run=null; n.runCard=null; n.tp=null; 0"); await P.go('relicOpen'); await P.wait(300)
            await P.at(158 + 6 + 11 + 75 + 37, 8 + 20 + 90); await P.wait(250); await shot('relic_town')
            await P.pg.mouse.down(); await P.pg.mouse.up(); await P.wait(300)
            check(await ev("g.relic.s==='taken' && g.relic.hero==='rogue' && !n.relicOpen"), f'x{k}: a real click on the second column takes his weapon')
            await shot('relic_taken')
            await ev("g.relic={s:'banked',fl:7}; g.morning={paid:0,listings:0,chest:null,chestWaits:false,trust:false,breakfast:false}; g.results=null; g.screen='morning'; 0"); await P.wait(500); await P.at(164 + 6 + 75 * 2 + 37, 82 + 100); await P.wait(300); await shot('relic_morning')
            await P.pg.mouse.down(); await P.pg.mouse.up(); await P.wait(400); await shot('relic_morning_after')
            check(await ev("g.relic.s==='taken' && g.relic.hero==='mage' && g.screen==='morning'"), f'x{k}: over the morning too, a real click takes the third; then her morning')
            check(not P.errs, f'x{k}: no page errors {P.errs[:1]}'); await P.pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
