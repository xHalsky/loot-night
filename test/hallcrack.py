# The hallway crack (#593) in Chrome at x2 and x3 with the real mouse on the door and the real Tab: she is walking the hallway, sees him, comes to check. Tab at once: a pass, nothing charged.
# No Tab: one catch, the smirk. After `npm run build`. python3 test/hallcrack.py; still test/shots/hallcrack_x{k}.png
import asyncio, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scripts'))
from ecl_common import *
from playwright.async_api import async_playwright
bad = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: bad.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            for tab in (True, False):
                P = await boot(b, k, day=4); ev, pg = P.ev, P.pg; await ev('g.realLifeOff=false; 0')
                for _ in range(100):
                    if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                    await P.wait(100)
                await ev("g.realLifeOff=false; n.phoneScript=[]; n.dog.next=1e9; n.mood=30; g.goodwill=0; n.forgiven=true; n.excused=true; n.firstSafe=''; n.apt.asleep=false; n.apt.activity='phone'; n.apt.room='bedroom'; n.apt.moving=60; n.visit.kind='snack'; n.visit.stage='idle'; n.flow=1.3; 0")
                await pg.mouse.move(90 * k, 100 * k); await pg.mouse.down(); seen = False; log = []
                for _ in range(200):
                    if await ev("n.visit.stage!=='idle'"): seen = True; break
                    await P.wait(20)
                m = await ev("n.mood"); at = await ev("performance.now()"); check(seen and m < 32, f"x{k}: held the door, she saw him; Mood {m:.1f} (30), Flow {await ev('n.flow'):.2f}")
                if tab: await pg.keyboard.press('Tab')
                await P.wait(500); (await P.shot()).save(f'test/shots/hallcrack_x{k}.png') if tab else None; await pg.mouse.up()
                for _ in range(300):
                    if await ev("!!n.visit.result"): break
                    await P.wait(20)
                r = await ev("[n.visit.kind,n.visit.cause,n.visit.result,n.mood,n.catches]"); sec = (await ev("performance.now()") - at) / 1000
                if tab: check(r[:3] == ['peek', 'spotted', 'pass'] and r[3] <= 30 and r[4] == 0, f'x{k} Tab at once: {r}, {sec:.1f} s after she saw him')
                else:
                    await P.wait(400); c = await pg.evaluate("()=>window.__lnCaught()"); check(r[:3] == ['peek', 'spotted', 'caught'] and abs(r[3] - 45) < 1.5 and c['pic'] == 'caught_smirk', f"x{k} no Tab: {r}, {c['pic']} \"{c['line']}\"")
                check(not P.errs, f'x{k}: errors {P.errs or "none"}'); await pg.close()
        await b.close()
    print('PASS' if not bad else f'{len(bad)} FAILED'); raise SystemExit(1 if bad else 0)
asyncio.run(main())
