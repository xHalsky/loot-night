# Goblin Fuel's grab zones (#396), with the real mouse at x2 and x3: each step pressed at its zone's edge, away from the object
# itself, then dragged the right way, completes the step. The drawer let go at 30% of the way opens by itself; pressed above the
# desk's edge it does nothing. The toss's pull is measured from where you pressed. Run after `npm run build`.
import asyncio, os, sys
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            eb = lambda: pg.evaluate("()=>window.__lnEb()")
            sc = lambda x, y: ((148 + 50 + x) * k, (68 + y) * k)
            stage = lambda: ev("n.game ? n.game.stage : null")
            async def until(want, ms=8000):
                for _ in range(ms // 50):
                    if await stage() == want: return True
                    await pg.wait_for_timeout(50)
                return False
            async def drag(a, bxy, steps=12):
                await pg.mouse.move(*sc(*a)); await pg.mouse.down()
                for i in range(1, steps + 1): await pg.mouse.move(*sc(a[0] + (bxy[0] - a[0]) * i / steps, a[1] + (bxy[1] - a[1]) * i / steps)); await pg.wait_for_timeout(25)
            await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose'); await ev(QUIET)
            await go('portal'); await pg.wait_for_timeout(4500)
            await go('openMonster'); await pg.wait_for_timeout(500)
            e = await eb(); edge = e['deskEdge']; h = e['handle']
            # 1 the drawer: above the desk's edge nothing; far left below it, a 30% pull, let go: it opens by itself
            await drag((h[0], edge - 12), (h[0], edge + 40)); await pg.mouse.up(); await pg.wait_for_timeout(300)
            check((await eb())['drawer'] == 0, f'x{k} drawer: pressed above the desk edge, nothing moves')
            px = 12; py = edge + 8
            check(abs(px - h[0]) > 40 or abs(py - h[1]) > 20, f'x{k} drawer: the press is away from the handle ({px},{py:.0f} vs {h[0]:.0f},{h[1]:.0f})')
            await pg.mouse.move(*sc(px, py)); await pg.mouse.down()
            for i in range(1, 40):
                await pg.mouse.move(*sc(px, py + i * 2)); await pg.wait_for_timeout(25)
                if (await eb())['drawer'] >= 22 * 0.3: break
            d = (await eb())['drawer']; await pg.mouse.up()
            check(0.27 * 22 <= d < 0.45 * 22, f'x{k} drawer: let go at {d / 22:.0%} of the way')
            check(await until('grab'), f'x{k} drawer: it slides open by itself and the step is done')
            # 2 the grab: the drawer's corner, up over the desk top (not the spot), let go: it snaps to its spot
            await pg.wait_for_timeout(300); e = await eb(); x0, y0, x1, y1 = e['drawerBox']; c = e['cans'][0]
            a = (x1 - 4, y1 - 4)
            check(abs(a[0] - c[0]) > 30, f'x{k} grab: the press is away from the front can ({a[0]:.0f} vs {c[0]:.0f})')
            await drag(a, (x1 - 4, e['deskEdge'] - 20)); await pg.mouse.up()
            check(await until('open'), f'x{k} grab: let go over the desk top, the can snaps to its spot')
            # 3 the tab: 25 px above the can, near its left edge; a 22 px drag up pops the seal
            await pg.wait_for_timeout(300); e = await eb(); cx, cy, cw, ch = e['openCan']
            await drag((cx + 3, cy - 25), (cx + 3, cy - 47), 10); await pg.mouse.up()
            check(await until('drink'), f'x{k} open: pressed 25 px above the can, dragged up 22 px: the seal pops')
            # 5 the toss: pressed far from the can, pulled back: thrown
            await ev("n.game.stage='toss'; 0"); await pg.wait_for_timeout(600)
            hd = (await eb())['hand']
            await drag((hd[0] + 120, hd[1] - 40), (hd[0] + 120 - 40, hd[1] - 40 + 25)); await pg.mouse.up(); await pg.wait_for_timeout(300)
            t = await pg.evaluate("()=>window.__lnToss()")
            check(t['thrown'] is not None, f'x{k} toss: pressed 120 px from the can, pulled back, let go: thrown ({t["thrown"]})')
            check(not errs, f'x{k} no page errors {errs[:2]}')
            await pg.close()
        await b.close()
    print('\nFAILED %d' % len(fails) if fails else '\nall Goblin Fuel zone checks passed')
    sys.exit(1 if fails else 0)
asyncio.run(main())
