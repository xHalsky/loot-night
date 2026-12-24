# Monday's bedtime in the browser (O5, #461; onboarding route section 6, chapter 4): at 00:00 she goes to bed: `bed` (a story, "She went to bed
# alone"); her goodnight text buzzes the phone: `phone` (do) rings the phone and a real click picks it up; opening her photo for the first time
# brings `selfie` (a story). Twice: her Mood green at x2, red at x3 (#601: the photo always comes, the words cooler). Everything before it is banked. Run after `npm run build`: python3 test/bedtime.py   Stills test/shots/bed_*.png
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for K, mood, LINE in ((2, 'green', "Your side's cold."), (3, 'red', "Still mad. Your side's cold anyway.")):
            print('Mood', mood, 'x' + str(K))
            pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
            url = 'file://' + os.path.abspath('dist/index.html')
            await pg.add_init_script("window.__lnDay = 0; window.__lnTutorials = true; if (!localStorage.getItem('lootnight.prefs')) localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto(url); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('skipIntro'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(800)
            await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
            for i in "tonight portal skills loot gear path home merchant lie cover back steps clear listen lean1 lean2 lean3".split(): await ev(f"L.tut.did('{i}'); 0")
            await ev("n.location = 'dungeon'; n.clock = 24*60 + 1; n.apt.calm = 0; n.apt.calmHard = false; n.apt.t = 0.1; 0")
            async def until(js, ms=60000):
                for _ in range(ms // 100):
                    if await ev(js): return True
                    await pg.wait_for_timeout(100)
                return False
            await ev(f"n.mood = {5 if mood == 'green' else 80}; 0")
            # her bedtime: she goes when her activity ends, so push it
            got = False
            for i in range(2400):
                await ev("(() => { const c = L.tut.cur(); if (c && !['bed', 'phone', 'selfie'].includes(c.id)) L.tut.did(c.id) })(); 0")   # any other night's step out of the way
                if await ev("(L.tut.cur()||{}).id === 'bed'"): got = True; break
                if i % 50 == 0: print('  dbg', await ev("JSON.stringify([n.visit.stage, n.visit.kind, n.visit.result, n.apt.activity, n.apt.asleep, n.monitor, Math.round(n.clock), (L.tut.cur()||{}).id])"))
                if await ev("n.visit.stage !== 'idle' && n.monitor === 'rpg'"): await pg.keyboard.press('Tab')
                if i % 5 == 0: await ev(f"n.mood = {5 if mood == 'green' else 80};" + " g.heroes.forEach(h => { h.hp = L.maxHp(h); h.downed = false }); 0")   # nobody wipes while the test waits for her bedtime
                if i % 20 == 0: await ev("if (!n.apt.asleep && n.visit.stage === 'idle') { n.apt.calm = 0; n.apt.calmHard = false; n.apt.t = Math.min(n.apt.t, 0.1) } 0")
                await pg.wait_for_timeout(100)
            check(got, 'midnight: she went to bed, and `bed` opens (a story)')
            await pg.wait_for_timeout(500); await pg.screenshot(path=f'test/shots/bed_{mood}_story.png')
            print('  dbg2', await ev("JSON.stringify([n.apt.asleep, n.goodnight, L.tut.queue, L.tut.blocked(), L.tut.clear(), n.monitor, !!n.game, n.visit.stage, L.tut.banked('bed'), L.tut.target('bed')])"))
            check(await ev("(L.tut.cur()||{}).kind") == 'story' and await ev("n.apt.asleep"), 'it is a story page and she is asleep')
            check(await ev("n.goodnight === true && g.herThread.filter(l => l.s === 'l').slice(-1)[0].text") == LINE, f'her goodnight text is sent: "{LINE}"')
            for _ in range(8):
                if (await ev("(L.tut.cur()||{}).id")) != 'bed': break
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            check(await until("(L.tut.cur()||{}).id === 'phone'", 15000), '`phone` follows: do, ringing the phone')
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'test/shots/bed_{mood}_phone.png')
            await ev("L.texts.in('Mike', 'boys', 'u there'); 0")   # a newer bubble than hers
            r = await ev("L.tut.rect()"); cb = await pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width/640]}")
            check(bool(r) and await ev("L.tut.arrow().target") is not None, f'the phone is on screen and ringed ({r})')
            t0 = await ev("n.threat"); await pg.wait_for_timeout(500); check(await ev("n.threat") == t0, 'the game waits under it')
            tg = await ev("L.tut.arrow().target")
            await pg.mouse.click(cb[0] + (tg[0] + tg[2] / 2) * cb[2], cb[1] + (tg[1] + tg[3] / 2) * cb[2]); await pg.wait_for_timeout(700)
            check(await ev("n.preMenu === 'phone' || (n.game && n.game.kind === 'phone')") and await ev("L.tut.banked('phone')"), 'a real click on the phone picks it up: done, banked')
            check(await ev("n.phApp") == 'babe', 'her chat opens, though the boys wrote after her (#605)')
            pi = await ev("g.herThread ? g.herThread.findIndex(l => l.s === 'photo' && !l.seen) : -1")
            await pg.screenshot(path=f'test/shots/bed_{mood}_phoneup.png')
            check(pi >= 0, f'her photo is in the chat ({pi})')
            await go(f'photoOpen|{pi}'); await pg.wait_for_timeout(300)
            check(await until("(L.tut.cur()||{}).id === 'selfie'", 8000), 'opening it: `selfie` (a story)')
            await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(3500)
            await pg.screenshot(path=f'test/shots/bed_{mood}_selfie.png')
            from PIL import Image
            im = Image.open(f'test/shots/bed_{mood}_selfie.png').convert('RGB'); r = await ev("L.tut.arrow().rect"); want = Image.open('src/assets/scenes/placeholder/goodnight_bed.png').convert('RGB'); px, py = (await ev("L.pk.photoRect('goodnight')"))[:2]
            paper = sum(im.getpixel((x * K, (r[1] + 8) * K)) == im.getpixel(((r[0] + 8) * K, (r[1] + 8) * K)) for x in range(r[0] + 8, r[0] + r[2] - 8)); check(paper == r[2] - 16, f'his thought is whole, in front of the photo ({paper} of {r[2] - 16} px of its paper)')
            off = sum(im.getpixel(((px + 6 + x) * K, (py + 16 + y) * K)) != want.getpixel((x, y)) for y in range(0, 206) for x in range(180)); check(off == 0, f'above the Goodwill chip the photo is lit, 1:1 ({off} off)')
            for _ in range(8):
                if (await ev("(L.tut.cur()||{}).id")) != 'selfie': break
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            check(await ev("L.tut.banked('selfie')"), 'it ends on a press: banked')
            await go('photoClose'); check(not errs, 'no page errors ' + ' / '.join(errs[:2])); await pg.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
