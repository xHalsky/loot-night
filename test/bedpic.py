# Come to bed's big picture (claude/loot-night-big-teases.md §6e, #603) in Chrome at x2 and x3 with the real mouse: Friday after 01:00, 1.5 s of looking, her picture 1:1 with the built question and answer on it;
# Coming, babe ends the night; a press beside it or Esc puts it away and the visit goes on; looked to the end the Goodwill is the built one's; not looked at, it never comes and she pouts as built.
# After `npm run build`. python3 test/bedpic.py [2 3]; stills test/shots/desktease/bed_*
import asyncio, os, sys, io
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/desktease'; os.makedirs(OUT, exist_ok=True)
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, v=n&&n.visit; return eval(js)}"
want = Image.open('src/assets/scenes/placeholder/tease_bed.png').convert('RGB').load(); fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnDay = 4; window.__lnTeases = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); mv = lambda x, y: pg.mouse.move(x * K, y * K); say = f'x{K}: '
            async def until(js, s=8):
                for _ in range(int(s * 40)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(25)
                return False
            async def night():
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(1000); await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await pg.wait_for_timeout(200)
                await ev("n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.tease.bedDone=true; n.clock=25*60+15; n.apt.asleep=true; n.apt.lastVisitEnd=1e9; n.moodDrift=-9999; g.goodwill=10; 0")
            async def come(look=True):
                await mv(400, 200); await until("v.stage === 'idle'", 12); await go('dbgBedTease'); await until("v.stage === 'in'", 6)
                if look: await mv(74, 120)
            await night(); await come(); check(not await ev("L.tease.bed()"), say + 'not at once'); check(await until("L.tease.bed()", 4) and await ev("v.looked >= 1.5 && v.looked < 1.7"), say + 'after 1.5 s of looking her picture is up')
            await until("L.tease.bedView().fade === 0"); await mv(560, 130); await pg.wait_for_timeout(150); s = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); s.save(f'{OUT}/bed_x{K}.png'); g = s.resize((640, 360), Image.NEAREST)
            block = await ev("L.askBlock ?? []"); skip = [(q['x'] - 2, q['y'] - 14, q['x'] + q['w'] + 4, q['y'] + q['h'] + 4) for q in block] + [(22, 20, 170, 39), (556, 126, 582, 156)]
            check(s.tobytes() == g.resize(s.size, Image.NEAREST).tobytes(), say + 'every grid pixel is one block'); q = g.load(); off = sum(q[x + 17, y + 15] != want[x, y] for y in range(330) for x in range(606) if not any(a <= x + 17 < c and e <= y + 15 < f for a, e, c, f in skip)); check(block and off == 0, say + f'1:1 in its own colours, her question on it ({off} off)')
            hit = await ev("(L.askHits || []).find(h => h.act === 'comingBabe')"); check(bool(hit), say + 'the built answer is on it'); await ev("window.__up = performance.now(); 0"); check(await until("v.result === 'kissed'", 9), say + 'looked to the end: she smiles'); gw = await ev("g.goodwill"); await pg.wait_for_timeout(700); s = Image.open(io.BytesIO(await pg.screenshot())); s.save(f'{OUT}/bed_smile_x{K}.png'); check(await until("v.stage === 'idle' && !L.tease.bed()", 5), say + 'and the raid again')
            check(abs(gw - 10 - 3 * 4 * 2) < .6, say + f'the Goodwill of the built visit, no more for the longer look (+{gw - 10:.1f})')
            await come(); await until("L.tease.bed()", 4); await pg.wait_for_timeout(300); await pg.mouse.click(560 * K, 60 * K); check(await until("!L.tease.bed()", 1) and await ev("v.stage === 'in' && !v.result"), say + 'a press beside it: the raid, she still stands there'); await pg.wait_for_timeout(200); await mv(400, 200); check(not await ev("n.looking"), say + 'his eyes are his own again'); await until("v.stage === 'idle'", 20)
            await come(); await until("L.tease.bed()", 4); await pg.wait_for_timeout(500); await pg.keyboard.press('Escape'); check(await until("!L.tease.bed()", 1) and await ev("!g.paused && v.stage === 'in'"), say + 'Esc too, no pause'); m = await ev("n.mood"); check(await until("v.result === 'pout'", 20), say + 'then left alone she asks again and pouts, as built'); check(await ev("n.mood") - m == 15, say + '...at the built price')
            await come(False); m = await ev("n.mood"); check(await until("v.result === 'pout'", 20) and await ev("v.pic == null"), say + 'never looked at: no picture')
            await until("v.stage === 'idle'", 6); await come(); await until("L.tease.bed()", 4); await pg.wait_for_timeout(300); hit = await ev("(L.askHits || []).find(h => h.act === 'comingBabe')"); await mv(hit['x'] + 30, hit['y'] + 8); await pg.wait_for_timeout(150); check(await pg.evaluate("document.getElementById('teaseArea').style.cursor") == 'pointer' and await ev("n.looking"), say + 'over the answer the pointer can click, she stays'); await pg.mouse.down(); await pg.mouse.up()
            check(await until("g.screen === 'results' && g.results.coming", 3), say + 'Coming, babe: the night ends with her'); check(await pg.evaluate("getComputedStyle(document.getElementById('teaseArea')).display") == 'none', say + 'nothing of it over the morning'); check(not errs, say + f'no page errors {errs[:2]}'); await cx.close()
        for live in ('false', 'true'):   # the `comebed` step (#610): the game runs under it, so looking, waiting or the answer all end it
            for how in ('look', 'wait'):
                if live == 'true' and how == 'wait': continue
                cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script(f"window.__lnDay = 4; window.__lnTutorials = true; window.__lnTeases = {live}"); pg = await cx.new_page(); ev = lambda js: pg.evaluate(EV, js); say = f'the step, {how}{", her picture" if live == "true" else ""}: '
                async def until(js, s=8):
                    for _ in range(int(s * 40)):
                        if await ev(js): return True
                        await pg.wait_for_timeout(25)
                    return False
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(2500); await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(500)
                try: await pg.click('#skipIntro', timeout=1500)
                except Exception: pass
                await pg.wait_for_timeout(1200); await pg.evaluate(GO, ['howtoClose', None])
                for _ in range(12):
                    if not await ev("L.tut.cur()"): break
                    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)
                await ev("['tease','steps','asleep','sleep','witching','goodwill'].forEach(i => L.tut.did(i)); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.tease.bedDone=true; n.clock=25*60+15; n.apt.asleep=true; n.apt.lastVisitEnd=1e9; 0"); await pg.mouse.move(900, 300); await pg.evaluate(GO, ['dbgBedTease', None])
                check(await until("(L.tut.cur() || {}).id === 'comebed'", 8), say + 'it opens'); t0 = await ev("v.t"); await pg.wait_for_timeout(500); check(await ev("v.t") < t0 - .2 and not await ev("n.looking"), say + 'the game runs under it')
                if how == 'look': await pg.mouse.move(148, 240, steps=4); check(await until("L.tease.bed() && !L.tut.cur()" if live == 'true' else "v.result === 'kissed' && !L.tut.cur()", 6), say + 'looking at her ends it')
                else: check(await until("v.result === 'pout' && !L.tut.cur()", 18), say + 'and so does waiting, at the built price')
                await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
