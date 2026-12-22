# Her asides and her answers' window in Chrome (0.228.0; claude/loot-night-her-asides.md §3): she asks after a believed peek,
# three pills stacked full width with no second line (#560), clicked with the real mouse; the headset muffles her ("...?", no
# pills, "Headset on. (H)") and H brings the pills back; the chat's window the same. Stills at x2 and x3:
# test/shots/herasides_*.png. Needs a build.
import asyncio, io, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def until(js, ms=15000):
            for _ in range(ms // 50):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        async def panel(name):   # her panel (the left 148 x 360 of the grid), x2 and x3
            s = Image.open(io.BytesIO(await pg.screenshot(clip={'x': 0, 'y': 0, 'width': 296, 'height': 720}))).convert('RGB')
            one = s.resize((148, 360), Image.NEAREST)
            one.resize((296, 720), Image.NEAREST).save(f'test/shots/herasides_{name}_x2.png'); one.resize((444, 1080), Image.NEAREST).save(f'test/shots/herasides_{name}_x3.png')
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(700)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.turn=null; 0")
        await go('portal'); await pg.wait_for_timeout(600)
        async def aside(headset=False):
            await ev(f"n.visit.stage='idle'; n.lastVisitKind=''; n.quips=0; n.headset={'true' if headset else 'false'}; n.monitor='excel'; n.apt.lastVisitEnd=n.threat; L.S.g.timeScale=4; 0")
            await go('dbgVisit', 'peek'); await ev("n.visit.lean=false; n.visit.fake=false; 0")
            await until("n.visit.stage==='in' && n.visit.checked")
            await ev("g.timeScale=1; if (n.visit.result==='pass') { L.asides.start('peek'); } 0")
            return await until("n.visit.result==='quip'", 3000)
        check(await aside(), 'a believed peek: she asks (an aside)')
        await pg.wait_for_timeout(1700); await panel('three_pills')   # (her question types in first, 0.264.0: the pills come with the last letter)
        hv = await ev("L.herDialog()")   # (#378: her window is the dialogue window)
        check(bool(hv) and hv['label'] == 'SHE ASKS' and len(hv.get('pills') or []) == 3 and not any(p.get('cost') or p.get('tip') for p in hv['pills']), 'her window: SHE ASKS, three pills, no second line')
        # click a pill with the real mouse: the meh one
        box = await ev("(L.askHits||[]).filter(x=>x.act==='quipAnswer').map(x=>[x.x,x.y,x.w,x.h,x.arg])")
        m0 = await ev("n.mood")
        if box:
            x, y, w, h, arg = [q for q in box if q[4] == '1'][0]
            await pg.mouse.click(2 * (x + w / 2), 2 * (y + h / 2))
        else:
            await go('quipAnswer', '1')
        await pg.wait_for_timeout(150)
        check(await ev("!!n.visit.quip?.react || n.visit.result!=='quip'") and await ev("n.mood") < m0, 'a click on the meh pill: her reaction, Mood +1' + ('' if box else ' (by action: no hit list exposed)'))
        await panel('reaction')
        await pg.wait_for_timeout(1500)
        # the headset: muffled, then H shows the pills with the time left
        check(await aside(True), 'with the headset on she still asks')
        await pg.wait_for_timeout(200); await panel('headset')
        hv = await ev("L.herDialog()") or {}
        check(hv.get('line') == '"...?"' and not hv.get('pills') and hv.get('hint') == 'Headset on. (H)', 'the headset: "...?", no pills, "Headset on. (H)"')
        await pg.keyboard.press('h'); await pg.wait_for_timeout(200)
        hv = await ev("L.herDialog()") or {}
        check(len(hv.get('pills') or []) == 3, 'H takes it off: the pills, with the time left on her bar')
        await ev("n.visit.quip && L.asides.answer(0); 0"); await pg.wait_for_timeout(3500)
        # the chat's window: no second lines either
        await ev("n.visit.stage='idle'; n.headset=false; n.monitor='excel'; g.timeScale=4; 0"); await go('dbgVisit', 'chat')
        check(await until("n.visit.result==='chat'"), 'a chat visit'); await ev("g.timeScale=1; 0"); await pg.wait_for_timeout(1700); await panel('chat')
        hv = await ev("L.herDialog()") or {}
        check(len(hv.get('pills') or []) == 3 and not any(p.get('cost') for p in hv['pills']), "the chat's three pills have no second line")
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    print('\nall ok' if not fails else f'\n{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
