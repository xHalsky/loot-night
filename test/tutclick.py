# A click on a tutorial window's body closes it (#387, 0.272.0): a Lesson, a Pointer and a passing thought each, with a real mouse at x2
# and x3. A click 0.2 s after it opens does nothing; a click after that closes it as its X does (banked "closed" for a Lesson,
# "shown" for the others) and nothing under the window gets it; a click outside the window leaves it up and reaches the game; the X
# stays drawn; the first drop's Lesson (loot) keeps its nudge. Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def boot(b, k):
    cx = await b.new_context(viewport={'width': 640 * k, 'height': 360 * k}); pg = await cx.new_page()
    pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
    await pg.add_init_script('window.__lnDay = 2; window.__lnTutorials = true')
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(500); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(1200)
    await pg.evaluate(EV, "n.monitor='rpg'; n.game=null; n.switching=null; n.visit.nextAt=1e9; 0")
    await pg.evaluate("()=>{window.__under = 0; document.getElementById('stage').addEventListener('pointerdown', () => { window.__under++; })}")   # a click that reaches the game
    return cx, pg

async def at(pg, x, y):
    r = await pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width,b.height]}")
    return (r[0] + x / 640 * r[2], r[1] + y / 360 * r[3])
async def click(pg, x, y):
    px, py = await at(pg, x, y); await pg.mouse.move(px, py); await pg.mouse.click(px, py)
async def hits(pg): return await pg.evaluate("window.__lnCoach()")
async def age(pg): return await pg.evaluate(EV, "L.tut.cur() ? L.tut.cur().t : -1")
async def settle(pg):
    for _ in range(40):
        if await age(pg) > 0.45: return
        await pg.wait_for_timeout(50)

async def one(pg, tid, k, kind):
    ev = lambda js: pg.evaluate(EV, js)
    await ev("L.tut.pin(null); 0"); await ev(f"L.tut.pin('{tid}'); 0"); await pg.wait_for_timeout(130)
    h = await hits(pg); body = next(x for x in h if x['act'] in ('tutBody', 'tutWrong'))
    x0, y0 = body['x'] + 6, body['y'] + body['h'] - 4   # the body's lower left: never the X (top right), never a keycap
    u0 = await pg.evaluate("window.__under")
    await click(pg, x0, y0)
    check(await ev("!!L.tut.cur()") and await age(pg) < 0.5, f'x{k} {tid} ({kind}): a click 0.2 s after it opens does nothing')
    check(await pg.evaluate("window.__under") == u0, f'x{k} {tid}: ...and it is swallowed (nothing under it got it)')
    await settle(pg)
    await click(pg, x0, y0)
    gone = await ev("!L.tut.cur()")
    check(gone, f'x{k} {tid} ({kind}): a click on its body closes it')
    check(await ev("L.tut.log[L.tut.log.length - 1].how") == ('closed' if kind == 'lesson' else 'shown'), f'x{k} {tid}: banked as its X does ({await ev("L.tut.log[L.tut.log.length - 1].how")})')
    check(await pg.evaluate("window.__under") == u0, f'x{k} {tid}: no click left underneath')
    return h

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            cx, pg = await boot(b, k); ev = lambda js: pg.evaluate(EV, js)
            h = await one(pg, 'portal', k, 'lesson')
            check(any(x['act'] == 'tutClose' and x['tip'] for x in h), f'x{k}: the Lesson keeps its X')
            await one(pg, 'town', k, 'pointer')
            await one(pg, 'sleep', k, 'passing thought')
            # a click outside the window leaves it up and reaches the game
            await ev("L.tut.pin(null); 0"); await ev("L.tut.pin('town'); 0"); await pg.wait_for_timeout(700)
            body = next(x for x in await hits(pg) if x['act'] == 'tutBody'); u0 = await pg.evaluate("window.__under")
            await click(pg, 4, 4 if body['y'] > 20 else 356)
            check(await ev("!!L.tut.cur()") and await pg.evaluate("window.__under") == u0 + 1, f'x{k}: a click outside the window changes nothing and reaches the game')
            # the first drop's Lesson keeps the nudge: its body does not close it, its X does
            await ev("L.tut.pin(null); 0"); await ev("L.tut.pin('loot', 'x'); 0"); await pg.wait_for_timeout(700)
            h = await hits(pg); body = next(x for x in h if x['act'] == 'tutWrong'); d0 = len(await ev("L.tut.dead()"))
            await click(pg, body['x'] + 6, body['y'] + body['h'] - 4); await pg.wait_for_timeout(100)
            check(await ev("!!L.tut.cur()") and len(await ev("L.tut.dead()")) == d0 + 1, f'x{k}: loot: a click on its body is the nudge, it stays')
            x = next(x for x in h if x['act'] == 'tutClose'); await click(pg, x['x'] + 5, x['y'] + 5); await pg.wait_for_timeout(100)
            check(await ev("!L.tut.cur()"), f'x{k}: loot: its X still closes it')
            check(not pg.errs, f'x{k}: no page errors {pg.errs}')
            await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
