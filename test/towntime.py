# Time stands still in town (#644) in Chrome (Firefox: tools/firefox/run.py) at x2 and x3: the taskbar clock's digits quieter while he looks at the
# town and dark again in Excel, its tooltip under the real mouse, on Monday without Excel; Gamble and Reroll with their minutes inside their page;
# her sound quiet in town and back in Excel; the clock's own seconds. Stills: test/shots/towntime/. After `npm run build`: python3 test/towntime.py [2 3]
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/towntime'; os.makedirs(OUT, exist_ok=True); fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "([a,g])=>{const e=document.createElement('button'); e.dataset.act=a; if(g!=null) e.dataset.arg=g; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            for day in (5, 0):
                cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script(f'window.__lnDay = {day}'); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                ev = lambda js: pg.evaluate(EV, js); go = lambda a, g=None: pg.evaluate(GO, [a, g]); say = f'x{K} day {day}: '
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(700); await go('newGame'); await pg.wait_for_timeout(1500)
                if await pg.query_selector('#skipIntro'): await pg.click('#skipIntro')
                await pg.wait_for_timeout(2500)
                await ev("g.tutOff = true; g.howto = false; g.voice = null; n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.calm = 900; Object.assign(n.apt, { activity: 'tv', room: 'living', moving: 0, t: 300, dur: 400, cued: false }); n.apt.calmHard = true; g.gold = 3000; g.record = 9; 0"); await pg.wait_for_timeout(400)
                async def hover():   # the real mouse on the taskbar clock, and what its tooltip says
                    pos = await pg.evaluate("()=>{const h=window.__lnTips.hits().desk.find(x=>x.tip==='clock'), r=document.getElementById('rsArea').getBoundingClientRect(); return [r.left+(h.x+h.w/2)/492*r.width, r.top+(h.y+h.h/2)/360*r.height]}")
                    await pg.mouse.move(*pos); await pg.wait_for_timeout(1200); return await pg.evaluate("()=>JSON.stringify(window.__lnTips.now().real)")
                async def shot(name): await pg.screenshot(path=f'{OUT}/{name}_x{K}.png')
                c0 = await ev("[n.clock, n.mood, n.threat]"); await pg.wait_for_timeout(2500); c1 = await ev("[n.clock, n.mood, n.threat]"); check(c0 == c1, say + f'the town in front: nothing moves ({c1[0]:.1f})')
                await shot(f'd{day}_stands')
                words = await hover(); await shot(f'd{day}_tip'); await pg.mouse.move(5, 5)
                check(('runs in the dungeon and in Excel. Town' if day else 'runs in the dungeon. Town') in words.replace('\\n', ' ') and "stands still while you're in town" in words.replace('\\n', ' '), say + f'its tooltip: {words!r}')
                if day:
                    snd = lambda: ev("(L.audio.ambienceNow() || {}).cue || null"); check(await snd() is None, say + 'the town in front: none of her loops hangs')
                    await go('showExcel'); await pg.wait_for_timeout(2600); a = await ev("n.clock"); await pg.wait_for_timeout(1500); check(await ev("n.clock") > a, say + 'Excel in front: it runs'); await shot(f'd{day}_runs'); check(await snd() is not None, say + f'...and her sound is back ({await snd()})'); await go('showRpg'); await pg.wait_for_timeout(2600); check(await snd() is None, say + 'quiet again in town')
                    await go('townSpot', 'merchant'); await go('svcMode', 'gamble'); await pg.wait_for_timeout(500); await shot(f'd{day}_gamble')
                    for _ in range(14):
                        await go('gamble', 'ring'); await pg.wait_for_timeout(60)
                        if await ev("g.bag.some(e=>e.kind==='item' && e.item.identified && e.item.affixes.length>1)"): break
                    await go('svcClose'); await go('townSpot', 'forge'); await go('svcMode', 'reroll'); await ev("(()=>{const x=g.bag.find(e=>e.kind==='item' && e.item.identified && e.item.affixes.length>1); return x && (x.item.rerolls = 12, n.svcPick=[x.id])})()"); await pg.wait_for_timeout(500); await shot(f'd{day}_reroll')
                check(not errs, say + f'no page errors {errs[:1]}'); await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); sys.exit(bool(fails))
asyncio.run(main())
