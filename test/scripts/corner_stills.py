# The frame's bottom corners in every scene, at x2 (the version string's spot: 0.272.0, Issue 3's Step 0).
# One full frame per scene in test/shots/corners/<name>.png, and test/shots/corners/sheet.png: each scene's bottom left and
# bottom right (CW x CH grid px, x2, a 1 px grid line under the crop's top) so what a corner covers can be judged.
# Run after `npm run build`. No pass/fail.
import asyncio, os, json, re, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=Array.isArray(a)?a[0]:a; if(Array.isArray(a)&&a[1]!=null)e.dataset.arg=a[1]; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
URL = 'file://' + os.path.abspath('dist/index.html')
OUT = 'test/shots/corners'; CW, CH = 150, 44
IDS = re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)
PREFS = "localStorage.getItem('lootnight.prefs') || localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps({i: 9 for i in IDS})
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; 0"
shots = []

async def page(b, day=1, init=''):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.add_init_script(PREFS); await pg.add_init_script(f'window.__lnDay = {day}; {init}')
    await pg.goto(URL); await pg.wait_for_timeout(700)
    return cx, pg, errs

async def snap(pg, name):
    os.makedirs(OUT, exist_ok=True); path = f'{OUT}/{name}.png'
    await pg.screenshot(path=path); shots.append((name, path)); print('shot', name)

async def to_night(pg, ev, go):
    await go('newGame'); await pg.wait_for_timeout(300)
    await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
    await go('voiceOk'); await go('howtoClose'); await ev(QUIET)

async def until(pg, js, ms=15000):
    for _ in range(ms // 50):
        if await pg.evaluate(EV, js): return True
        await pg.wait_for_timeout(50)
    return False

YOGA = "n.apt.activity='yoga'; n.apt.room='living'; n.apt.moving=0; n.apt.asleep=false; n.apt.t=60; n.apt.dur=90; n.apt.calm=99; n.apt.calmHard=true; 0"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        # ---- the launch, the title, the opener (a fresh save, no day set)
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script('window.__lnTutorials = true'); pg = await cx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(500)
        ev = lambda js: pg.evaluate(EV, js)
        await snap(pg, '01_launch_first_logo')
        await until(pg, "L.title().introDone", 40000); await pg.wait_for_timeout(1500); await snap(pg, '02_title')
        await pg.keyboard.press('Enter'); print('opener', await until(pg, "L.prologue.on()", 4000)); await pg.wait_for_timeout(2500)
        await snap(pg, '03_scene_frame_opener')
        await cx.close()
        # ---- a night (day 3)
        cx, pg, errs = await page(b, 3, 'window.__lnTutorials = false')
        ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
        await go('newGame'); await pg.wait_for_timeout(300)
        await snap(pg, '04_launch_login_chat')
        await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(400); await snap(pg, '05_launch_skipped')
        await go('voiceOk'); await go('howtoClose'); await ev(QUIET); await pg.wait_for_timeout(500)
        await snap(pg, '06_desk_town')
        await go('portal'); await pg.wait_for_timeout(5000); await ev(QUIET)
        await snap(pg, '07_desk_dungeon')
        await ev("n.monitor='excel'; 0"); await pg.wait_for_timeout(1500); await snap(pg, '08_desk_excel')
        await ev("n.monitor='rpg'; 0"); await pg.wait_for_timeout(800)
        await ev(YOGA); await pg.wait_for_timeout(300)
        box = await pg.locator('#stage').bounding_box(); s = box['width'] / 640; door = None
        for yy in range(60, 210, 10):
            for xx in range(30, 130, 10):
                await pg.mouse.move(box['x'] + xx * s, box['y'] + yy * s); await pg.wait_for_timeout(10)
                if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab' and (xx, yy) != (30, 60): door = (box['x'] + xx * s, box['y'] + yy * s); break
            if door: break
        if door:
            await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(2600)
            print('lean', await ev("!!n.lean")); await snap(pg, '09_lean_view')
            await pg.mouse.up(); await pg.wait_for_timeout(900)
        await ev("g.paused = true; 0"); await pg.wait_for_timeout(300); await snap(pg, '10_pause'); await ev("g.paused = false; 0")
        await go('dbgFall'); await pg.wait_for_timeout(200); await ev("g.timeScale = 0; n.still.t = 1.5; 0"); await pg.wait_for_timeout(300)
        await snap(pg, '11_still_picture'); await ev("n.still.t = 3.0; 0"); await pg.wait_for_timeout(300); await snap(pg, '12_still_card')
        await ev("g.timeScale = 1; n.still = null; 0"); await pg.wait_for_timeout(300)
        # caught
        for _ in range(8):
            await ev("n.visit.stage='idle'; n.visit.nextAt=1e9; n.apt.lastVisitEnd=-100; n.lastDemand=-100; n.monitor='rpg'; 0")
            await go('dbgVisit', 'peek'); await ev("n.visit.lean=false; 0")
            got = False
            for _ in range(400):
                c = await pg.evaluate("()=>window.__lnCaught()")
                if c['t'] >= 0: got = True; break
                if await ev("n.visit.stage") == 'idle': break
                await pg.wait_for_timeout(20)
            if got: break
        if got:
            await pg.wait_for_timeout(1400); await snap(pg, '13_caught')
        await pg.mouse.click(1000, 400); await pg.wait_for_timeout(500)
        # morning
        await ev("n.mood = 100; 0"); await until(pg, "g.screen === 'results'", 20000); await pg.wait_for_timeout(1500); await snap(pg, '14_results')
        await go('morning'); await pg.wait_for_timeout(1500); await snap(pg, '15_morning')
        await cx.close()
        # an evening (day 1, her evening before the night)
        cx, pg, errs = await page(b, 1, 'window.__lnEvenings = true')
        ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
        await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
        await ev("n.mood = 100; 0"); await until(pg, "g.screen === 'results'", 20000); await go('morning'); await pg.wait_for_timeout(300)
        await go('startNight'); await pg.wait_for_timeout(1500); print('evening', await ev("L.prologue.on() && L.prologue.kind()"))
        await snap(pg, '16_scene_frame_evening')
        await cx.close()
        # the week-one cliffhanger (Sunday passed)
        cx, pg, errs = await page(b, 6, 'window.__lnTutorials = false')
        ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
        await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await ev(QUIET)
        await go('portal'); await pg.wait_for_timeout(800); await go('dbgSpeed', '3')
        await ev("n.mood = 12; n.clock = 23 * 60 + 30; 0"); await go('sleep'); await until(pg, "g.screen === 'results'", 20000)
        await pg.wait_for_timeout(1500); await go('morning'); await pg.wait_for_timeout(500)
        await pg.keyboard.press('Enter'); print('cliff', await until(pg, "g.screen === 'cliff'", 4000), await ev('g.screen'))
        await until(pg, "g.cliff.t > 3.2", 12000); await snap(pg, '17_cliffhanger_map')
        await pg.mouse.click(640, 360); await until(pg, "g.cliff.stage === 'chat'", 6000); await pg.wait_for_timeout(2500)
        await snap(pg, '18_cliffhanger_chat')
        await cx.close()
        await b.close()
    # the sheet: each scene's two corners
    from PIL import ImageFont
    rows = []
    for name, path in shots:
        im = Image.open(path).convert('RGB'); w, h = im.size
        l = im.crop((0, h - CH * 2, CW * 2, h)); r = im.crop((w - CW * 2, h - CH * 2, w, h))
        tl = im.crop((0, 0, CW * 2, CH * 2)); tr = im.crop((w - CW * 2, 0, w, CH * 2))
        rows.append((name, l, r, tl, tr))
    S = Image.new('RGB', (CW * 8 + 200, len(rows) * (CH * 2 + 4)), (40, 40, 40)); d = ImageDraw.Draw(S)
    for i, (name, l, r, tl, tr) in enumerate(rows):
        y = i * (CH * 2 + 4)
        for j, im in enumerate((l, r, tl, tr)): S.paste(im, (j * (CW * 2 + 4), y))
        d.text((CW * 8 + 20, y + 4), name, fill=(255, 255, 255))
    S.save(f'{OUT}/sheet.png'); print('sheet', S.size)

asyncio.run(main())
