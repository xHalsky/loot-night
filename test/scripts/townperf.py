# The town's frame time (#252): the same boot as test/crowd.py, then PK.benchTown (n frames of the town's drawing on its last view
# model) in rounds, alternating the builds so the machine's drift is shared. No pass or fail: prints each build's median and spread.
#   DIST=/tmp/old/dist/index.html,dist/index.html python3 test/scripts/townperf.py
import asyncio, os, statistics
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1,isPrimary:true,button:0,buttons:1})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
DISTS = os.environ.get('DIST', 'dist/index.html').split(',')
ROUNDS, N = int(os.environ.get('ROUNDS', '7')), int(os.environ.get('N', '240'))

async def boot(b, dist):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath(dist)); await pg.wait_for_timeout(600)
    await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(500); await pg.evaluate(EV, "L.launch.skip(); 0"); await pg.wait_for_timeout(300)
    await pg.evaluate(GO, ['voiceOk', None]); await pg.evaluate(GO, ['howtoClose', None]); await pg.wait_for_timeout(1500)
    await pg.evaluate(EV, "n.phoneScript=[]; n.friendsLeft=0; n.visit.nextAt=1e9; 0")
    await pg.wait_for_timeout(4000)   # the town drawn for a while: a bubble or two up
    return pg

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pages = [await boot(b, d) for d in DISTS]
        res = {d: [] for d in DISTS}
        for r in range(ROUNDS):
            for d, pg in zip(DISTS, pages):
                res[d].append(await pg.evaluate(f"()=>window.__lnBenchTown({N})"))
        for d in DISTS:
            v = res[d]; print(f"{d}: median {statistics.median(v):.3f} ms, min {min(v):.3f}, max {max(v):.3f}  ({ROUNDS} rounds of {N} frames)")
        await b.close()
asyncio.run(main())
