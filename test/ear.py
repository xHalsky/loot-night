# The ear on her Noise row in Chrome (#452; claude/loot-night-noise.md §3b): 0 to 3 waves for how well she hears you right now, read from
# her panel's own canvas: the ear in its colour, lilac waves at 1 and 2, crimson at 3, at 0 the ear alone with one lilac line, blank asleep;
# the level follows the live multiplier at each of her activities; its own tooltip; stills of every level at x2 and x3 in each of the
# three candidate colours: test/shots/ear/ (the colour pick: beige as the row's label, plum as specced, lilac). Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); e.remove();}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
PX = "([x,y])=>{const c=document.getElementById('herArea'),k=c.width/148,d=c.getContext('2d').getImageData(Math.floor(x*k),Math.floor(y*k),1,1).data;return [d[0],d[1],d[2]]}"
URL = 'file://' + os.path.abspath('dist/index.html')
RGB = {'beige': (0xed, 0xd7, 0xb5), 'lilac': (0xa2, 0x80, 0xc2), 'crimson': (0xd5, 0x35, 0x4f), 'plum': (0x2f, 0x13, 0x1e)}
SY = 327   # stage layouts (#488): the Noise row is the card's last, its text at 347 on Tuesday and from Wednesday; the ear 4 px right (x 30)
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
# an activity, its room, and the level it must show: shower 0 (m 0), bath 1 (x0.35 far or next door), tv 2, tea 3 (the kettle next door)
CASES = [('shower', 'bathroom', 0), ('bath', 'bathroom', 1), ('tv', 'living', 2), ('tea', 'kitchen', 3)]

async def main():
    os.makedirs('test/shots/ear', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            px = lambda x, y: pg.evaluate(PX, [x, y])
            await pg.add_init_script('window.__lnDay = 1'); await pg.goto(URL); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()'); await pg.wait_for_timeout(200)
            await ev("n.turn=null; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.note=null; n.seal=false; 0")
            for col in ('beige', 'plum', 'lilac'):
                await pg.evaluate(f"window.__lnEarColor='{col}'")
                for act, room, want in CASES:
                    await ev(f"Object.assign(n.apt,{{activity:'{act}',room:'{room}',moving:0,t:500,calm:0,calmHard:false,asleep:false,ajar:false}}); n.noise=0; 0"); await pg.wait_for_timeout(250)
                    got = await ev("L.herView().stats.ear"); m = await ev("L.hearing ? L.hearing() : null")
                    if col == 'lilac': check(got == want, f'x{k}: {act} in the {room}: {want} waves (got {got}, hearing x{m})')
                    if k == 2 or col == 'lilac':
                        await pg.screenshot(path=f'test/shots/ear/ear_{col}_{want}_x{k}.png', clip={'x': 0, 'y': 330 * k, 'width': 148 * k, 'height': 30 * k})
                    if col == 'lilac':
                        ink = await px(33, SY + 19)   # the top of the ear's rim: beige
                        check(tuple(ink) == RGB['lilac'], f'x{k}: {want} waves: the ear in the chosen colour {ink}')
                        if want == 0: check(tuple(await px(33, SY + 22)) == RGB['lilac'], f'x{k}: 0: one lilac line across the ear')
                        if want in (1, 2): check(tuple(await px(37, SY + 22)) == RGB['lilac'], f'x{k}: {want}: the first wave lilac')
                        if want == 3: check(tuple(await px(37, SY + 22)) == RGB['crimson'], f'x{k}: 3: the waves crimson (danger)')
                        if want < 3: check(tuple(await px(41 + 1, SY + 22)) != RGB['crimson'] and (want == 2 or tuple(await px(39, SY + 22)) != RGB['lilac']), f'x{k}: {want}: no more waves than that')
            # asleep: no ear; the row is her Waking bar in the Noise row's place (stage layouts #488)
            await ev("n.apt.asleep=true; 0"); await pg.wait_for_timeout(250)
            check(await ev("L.herView().stats.ear") == -1 and await ev("L.herView().stats.rows.includes('wake')") is True, f'x{k}: asleep: no ear, the Waking row in its place')
            check(await ev("L.herTip('ear')") == '', f'x{k}: asleep: no ear tooltip')
            await ev("n.apt.asleep=false; 0")
            # the tooltip's words by level, and the real mouse over the ear (the first hit wins over the row's)
            tips = ["She can't hear a thing.", "She's far away. Only loud moments reach her.", 'She hears you. Keep the loud stuff short.', "She's right next door. She hears everything."]
            for act, room, want in CASES:
                await ev(f"Object.assign(n.apt,{{activity:'{act}',room:'{room}',moving:0,t:500}}); 0"); await pg.wait_for_timeout(200)
                t = await ev("L.herTip('ear')")
                check(t and 'How well she hears you' in t and tips[want] in t and 'Loud things are cheaper when this is low.' in t, f'x{k}: the tooltip at {want}')
            hitAt = lambda x, y: ev(f"(L.herHits.filter(h => {x} >= h.x && {x} < h.x + h.w && {y} >= h.y && {y} < h.y + h.h).pop() || {{}}).tip")   # the last hit wins (main.ts)
            check(await hitAt(34, SY + 23) == 'ear', f'x{k}: the pointer over the ear: its own tooltip')
            check(await hitAt(90, SY + 23) == 'noise', f'x{k}: over the bar: the row\'s tooltip stays')
            check(await hitAt(10, SY + 23) == 'noise', f'x{k}: over the label: the row\'s tooltip stays')
            check(not errs, f'x{k}: no page errors ' + ' / '.join(errs[:2]))
            await pg.close()
        await b.close()
    print('all ok' if not fails else f'{len(fails)} FAILED')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
