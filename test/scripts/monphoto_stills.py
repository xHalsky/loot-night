# Monday's photo (weekday-selfies §6, #523) at x3, a fresh first Monday with the steps on: the route's steps up to `merchant` done
# (banked as a player who did them), her show on, then the first calm moment: her text and photo, the `phone` step on it (his
# thought), a real click on the phone, her photo opened. Stills test/shots/monphoto/. Checks what it shows. After `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/monphoto'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1920, 'height': 1080})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnTutorials = true')
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
        for _ in range(160):
            if await ev("L.title().introDone"): break
            await pg.wait_for_timeout(50)
        await pg.mouse.click(960, 841); await pg.wait_for_timeout(300)   # New game (grid 320, 280 at x3)
        await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
        # the route up to `merchant` done, as a player who did it; the party in the dungeon, nothing asking for him
        await ev("['tonight','portal','skills','loot','gear','path','home','merchant'].forEach(id => L.tut.did(id)); 0")
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
        await ev("n.monMerchant = true; n.lastDemand = -1e9; n.clock = 20*60 + 24; 0")
        for _ in range(100):
            if await ev("(g.photosSent || []).includes('couch_intro')"): break
            await pg.wait_for_timeout(100)
        st = await ev("[Math.round(n.clock), n.apt.activity, n.turn && n.turn.stage, n.monPhoto]")
        check(st[3] is True and st[0] < 1250 and st[1] == 'tv' and st[2] == 'allow', f'her photo before 20:50, her show on, his hour ({st})')
        for _ in range(60):
            c = await ev("L.tut.cur()")
            if c: break
            await pg.wait_for_timeout(100)
        c = await ev("L.tut.cur() && [L.tut.cur().id, L.tut.cur().thought]")
        check(bool(c) and c[0] == 'phone' and c[1] == "(Jessie's on the couch with her show. She sent me a photo.)", f'the phone step on it, his thought ({c})')
        await pg.wait_for_timeout(800); await pg.screenshot(path=f'{OUT}/1_phone_step_x3.png')
        r = await ev("L.tut.rect()")
        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
        await pg.mouse.click(*pt); await pg.wait_for_timeout(700)
        check(not await ev("L.tut.cur()") and await ev("L.tut.banked('phone')"), 'a real click on the phone ends it, banked')
        await pg.evaluate(GO, 'phApp|babe'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'{OUT}/2_thread_x3.png')
        idx = await ev("g.herThread.findIndex(l => l.s === 'photo' && l.text === 'couch_intro')")
        await pg.evaluate(GO, f'photoOpen|{idx}'); await pg.wait_for_timeout(700)
        check(await ev("n.photo && n.photo.key") == 'couch_intro', 'her photo opened')
        await pg.screenshot(path=f'{OUT}/3_photo_open_x3.png')
        check(not await ev("L.tut.cur() && L.tut.cur().id === 'selfie'"), "no bedtime `selfie` thought on it (#522)")
        check(not errs, 'no page errors ' + ' | '.join(errs[:2]))
        await b.close()
    print('FAIL' if fails else 'PASS')
asyncio.run(main())
