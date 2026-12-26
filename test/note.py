# Her sticky note in Chrome (J4, 0.234.0; docs/design/evenings.md §3): on the bezel at the night's start (Tuesday on, none on
# Monday), a real click zooms it to the card in steps (no alpha), another click anywhere closes it and does nothing else, the
# note is gone for the night; Esc closes it too; the night runs under it; refused before Let's go. Stills x2 and x3:
# test/shots/note_*.png. Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); e.remove();}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 2'); await pg.goto(URL); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300)
            box = await pg.locator('#stage').bounding_box(); s = box['width'] / 640
            at = lambda x, y: (box['x'] + x * s, box['y'] + y * s)
            check(await ev("L.note.state().state") == 'stuck', f'x{k}: her note is up at the night start (unread; the launch owns the screen, so it is not drawn yet)')
            if k == 2:
                await pg.mouse.click(*at(190, 36)); await pg.wait_for_timeout(150)
                check(await ev("L.note.state().state") == 'stuck', "before Let's go: the click is refused")
            await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1500)
            check(await ev("L.note.shown()"), f'x{k}: after the launch it is drawn at the top left')
            await pg.screenshot(path=f'test/shots/note_bezel_x{k}.png')
            await pg.mouse.move(*at(190, 36)); await pg.wait_for_timeout(100)
            q = await ev("L.pointer.info()")
            check(q and q.get('state') == 'click', f"over the note: the pointer's can-click ({q and q.get('state')})")
            await pg.mouse.click(*at(190, 36))
            ks = []
            for _ in range(8): ks.append(await ev("L.note.k()")); await pg.wait_for_timeout(35)
            check(await ev("L.note.state().state") == 'open' and await ev("L.note.state().readAt") >= 1200, 'a real click opens it, read and logged')
            check(set(ks) <= {0, 0.25, 0.5, 0.75, 1} and ks[-1] == 1, f'it grows from the note in steps ({ks})')
            check(await ev("L.plog.lines().some(l => l.e === 'note_read')") and await ev("L.plog.lines().some(l => l.e === 'note')"), 'logged: shown and read')
            await pg.screenshot(path=f'test/shots/note_card_x{k}.png')
            # the night runs under it
            c0 = await ev("n.threat + (n.stood || 0)"); await pg.wait_for_timeout(600); check(await ev("n.threat + (n.stood || 0)") > c0 and not await ev("g.paused"), 'the night runs under the card')
            if k == 2:
                # a click on the dungeon button closes the card and does nothing else
                loc0 = await ev("n.location")
                btn = await pg.evaluate("(()=>{const r=[...document.querySelectorAll('[data-act]')].find(e=>e.dataset.act==='enterDungeon'||/dungeon/i.test(e.textContent||''));if(!r)return null;const b=r.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
                tgt = btn or at(560, 120)
                await pg.mouse.click(*tgt); await pg.wait_for_timeout(200)
                check(await ev("L.note.state().state") == 'gone' and not await ev("L.note.shown()"), 'another click anywhere: closed, the note gone from the bezel')
                check(await ev("n.location") == loc0, f'...and that click did nothing else (still in {loc0})')
                await pg.mouse.click(*at(190, 36)); await pg.wait_for_timeout(100)
                check(await ev("L.note.state().state") == 'gone', 'gone for the night: the bezel spot does nothing')
            else:
                await pg.wait_for_timeout(400); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
                check(await ev("L.note.state().state") == 'gone' and not await ev("g.paused"), 'Esc closes it (and does not pause)')
            check(not errs, f'no page errors ({errs[:2]})')
            await pg.close()
        # #380: while a scene owns the screen the small note is not drawn and a click there does not open it; after it, it is back, unread
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 2'); await pg.goto(URL); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200)
        box = await pg.locator('#stage').bounding_box(); s = box['width'] / 640
        for name, on, off in [('a boss still (the Judgment)', "n.still = { id: 'the_fall', t: 0, skip: null }", "n.still = null"),
                              ('the turn\'s question', "n.turn = { stage: 'ask' }", "n.turn = null"),
                              ('caught', "n.scare = 5", "n.scare = 0"),
                              ('the wipe\'s hold', "n._ph = n.phase; n.phase = 'fallen'", "n.phase = n._ph"),
                              ('a microsleep', "n.blink = { state: 'closed', lid: 1, nextIn: 99 }", "n.blink = { state: 'open', lid: 0, nextIn: 99 }")]:
            await ev(on + "; 0"); await pg.wait_for_timeout(250)
            hidden = not await ev("L.note.shown()")
            await pg.mouse.click(box['x'] + 190 * s, box['y'] + 36 * s); await pg.wait_for_timeout(120)
            check(hidden and await ev("L.note.state().state") == 'stuck', f'{name}: the small note is not drawn and a click there does not open it')
            await ev(off + "; 0"); await pg.wait_for_timeout(250)
            check(await ev("L.note.shown()") and await ev("L.note.state().state") == 'stuck', f'{name} over: the note is back, unread')
        await pg.close()
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 0'); await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300)
        check(await ev("L.note.state()") is None and not await ev("L.note.shown()"), 'Monday: no note')
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nall note browser checks passed')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
