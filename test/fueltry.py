# The Goblin Fuel try-out (#400) in Chrome: the title's can (after the intro, still between its shakes, the gold outline and the
# 1 px lift when pointed at, the shake within 1 px), a real click opens the try-out, a whole break played with the real mouse and
# Space, the end card (AGAIN, BACK), three tries leave the save byte for byte the same, the best score in the prefs survives a
# reload, ?fuel from a cold load (AGAIN only), the playtest log's line per try. `release`: a release build shows no can and
# ignores ?fuel. Stills in test/shots/fuel/. Run after `npm run build` (or `npm run build:release` with `release`).
import asyncio, math, os, sys, json, re, subprocess, tempfile, base64, time
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html'); OUT = 'test/shots/fuel'
REL = 'release' in sys.argv[1:]
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def can_for(hx, hy, a): return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
X = 74   # T.FUEL_TRY_EB_X

async def intro_done(pg):
    for _ in range(800):
        if await pg.evaluate(EV, "L.title().introDone"): return True
        await pg.wait_for_timeout(50)
    return False

async def play(pg, k, close=True, burst=False, hand=None):   # burst (test/fuelmusic.py): pour in bursts, so each lands its own combo; hand (test/fuelfound.py): 'careful' (tilt while his mouth is under a third full, wait until nearly empty) or 'held' (Space from start to end)
    """One whole break with the real mouse: drawer, grab, tab, a pour (close, Space pulsed), the throw."""
    ev = lambda js: pg.evaluate(EV, js); eb = lambda: pg.evaluate("()=>window.__lnEb()"); fl = lambda: pg.evaluate("()=>window.__lnFluid()")
    sc = lambda x, y: ((X + 50 + x) * k, (68 + y) * k)
    stage = lambda: ev("n && n.game ? n.game.stage : null")
    async def until(want, ms=8000):
        for _ in range(ms // 50):
            if await stage() == want: return True
            await pg.wait_for_timeout(50)
        return False
    async def drag(a, b, steps=12):
        await pg.mouse.move(*sc(*a)); await pg.mouse.down()
        for i in range(1, steps + 1): await pg.mouse.move(*sc(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps)); await pg.wait_for_timeout(25)
        await pg.mouse.up()
    await pg.wait_for_timeout(400)
    e = await eb(); h = e['handle']; await drag((h[0], h[1]), (h[0], h[1] + 60), 16)
    ok1 = await until('grab')
    await pg.wait_for_timeout(300); e = await eb(); c = e['cans'][0]; await drag((c[0], c[1]), (c[0], e['deskEdge'] - 20))
    ok2 = await until('open')
    await pg.wait_for_timeout(300); e = await eb(); cx, cy, cw, ch = e['openCan']; await drag((cx + 3, cy - 25), (cx + 3, cy - 47), 10)
    ok3 = await until('drink')
    await pg.wait_for_timeout(700); f = await fl(); off = f['off']; mx, my = f['mx'], f['my']
    await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(150)
    hgt = 20 if close else 120
    nb, on, next_at = 0, True, 0.0   # burst: pour until his mouth is a third full, then 6 s off (a combo banks TRICK_LAND_SEC, 5 s, after
    for i in range(2000 if burst or hand else 300):   # its last catch, #414), four times; then the rest
        fl_ = await fl(); a = max(fl_['a'], 1.2); cx, cy = can_for(mx, my - hgt, a)
        await pg.mouse.move(*sc(cx + off[0], cy + off[1]))
        if burst:
            if on and nb < 4 and fl_['mouthFill'] >= fl_['cap'] / 3: on, nb, next_at = False, nb + 1, time.monotonic() + 6.0
            elif not on and time.monotonic() >= next_at: on = True
        if hand == 'careful':
            if on and fl_['mouthFill'] >= fl_['cap'] / 3: on = False
            elif not on and fl_['mouthFill'] < 0.5 and fl_['air'] == 0: on = True
        if hand == 'held' or (on if burst or hand == 'careful' else ((i % 16) < 11)): await pg.keyboard.down(' ')
        else: await pg.keyboard.up(' ')
        await pg.wait_for_timeout(30)
        if (fl_['inCan'] == 0 if not hand else not fl_['held'] and i > 10) or await stage() != 'drink': break
    await pg.keyboard.up(' ')
    ok4 = await until('toss', 15000 if burst else 6000)
    await pg.wait_for_timeout(600); hd = (await eb())['hand']
    await drag((hd[0] + 120, hd[1] - 40), (hd[0] + 80, hd[1] - 15)); await pg.wait_for_timeout(300)
    for _ in range(200):
        if (await pg.evaluate("()=>window.__lnFuel().phase")) == 'end': break
        await pg.wait_for_timeout(50)
    return ok1, ok2, ok3, ok4

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        if REL:   # a release build with every own/ file faked (as test/doorsprites.py does)
            tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
            for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
                f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
            os.remove(os.path.join(root, 'src/assets/scenes/own/fuel_can18.png'))   # the can's own file is not made: parked, the release must not need it
            r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
            check(r.returncode == 0, 'the release build goes through without the can\'s own file' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
            html = open(os.path.join(tmp, 'out', 'index.html')).read(); raw = base64.b64encode(open('src/assets/scenes/placeholder/fuel_can18.png', 'rb').read()).decode()
            check(raw[100:180] not in html, 'release: the can\'s bytes are not in the build')
            URL2 = 'file://' + os.path.join(tmp, 'out', 'index.html')
            cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
            await pg.goto(URL2); await intro_done(pg); await pg.wait_for_timeout(500)
            check(await pg.evaluate("()=>typeof window.__lnFuel")=='undefined' or not await pg.evaluate("()=>window.__lnFuel().can"), 'release: the can has no picture')
            await pg.screenshot(path=f'{OUT}/release_title.png')
            from PIL import Image
            im = Image.open(f'{OUT}/release_title.png').convert('RGB'); ref = Image.open('src/assets/scenes/placeholder/fuel_can18.png').convert('RGBA')
            op = [(x, y) for y in range(43) for x in range(18) if ref.getpixel((x, y))[3] == 255]
            same = sum(1 for x, y in op if im.getpixel(((12 + x) * 2 + 1, (293 + y) * 2 + 1)) == ref.getpixel((x, y))[:3])
            check(same < len(op) * 0.05, f'release: no can drawn on the title ({same} of {len(op)} pixels match it)')
            await pg.mouse.click(21 * 2, 314 * 2); await pg.wait_for_timeout(300)
            check(not await pg.evaluate(EV, "L.prologue.on() === undefined ? false : !!window.__lnFuel && window.__lnFuel().on"), 'release: a click there opens no try-out')
            await pg.goto(URL2 + '?fuel'); await pg.wait_for_timeout(1200)
            check(await pg.evaluate(EV, "g.screen") == 'title' and await pg.evaluate("()=>getComputedStyle(document.getElementById('fuelArea')).display") == 'none', 'release: ?fuel is ignored (the title, no try-out)')
            await b.close(); return
        for k in (2, 3):
            cx = await b.new_context(viewport={'width': 640 * k, 'height': 360 * k}); pg = await cx.new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.goto(URL); await pg.wait_for_timeout(300)
            can = await pg.evaluate("()=>window.__lnFuel().can")
            check(not await pg.evaluate("()=>window.__lnFuel().canHot"), f'x{k} the can is not pointed at on load')
            # during the intro: no can
            await pg.screenshot(path=f'{OUT}/intro_x{k}.png')
            await intro_done(pg); await pg.wait_for_timeout(400)
            can = await pg.evaluate("()=>window.__lnFuel().can")
            check(can == {'x': 12, 'y': 293, 'w': 18, 'h': 43}, f'x{k} the can is 18 x 43 at (12, 293): {can}')
            # at rest (between shakes: the cycle's start) and its pixels 1:1
            t0 = await pg.evaluate(EV, "(performance.now()/1000 - L.title().intro0 - L.titleIntroEnd()) % 3")
            await pg.wait_for_timeout(int(max(0, (3.05 - t0) % 3) * 1000) + 100)
            await pg.screenshot(path=f'{OUT}/title_rest_x{k}.png')
            from PIL import Image
            ref = Image.open('src/assets/scenes/placeholder/fuel_can18.png').convert('RGBA')
            shot = Image.open(f'{OUT}/title_rest_x{k}.png').convert('RGB')
            bad = sum(1 for y in range(43) for x in range(18) if ref.getpixel((x, y))[3] == 255 and shot.getpixel(((12 + x) * k + k // 2, (293 + y) * k + k // 2)) != ref.getpixel((x, y))[:3])
            check(bad == 0, f'x{k} at rest: the can 1:1 in its own colours at (12, 293) ({bad} pixels off)')
            # the shake: sample the can's left edge through one burst
            seen = set()
            t0 = await pg.evaluate(EV, "(performance.now()/1000 - L.title().intro0 - L.titleIntroEnd()) % 3")
            await pg.wait_for_timeout(int(max(0, (2.62 - t0) % 3) * 1000))
            frames = []
            for i in range(14):
                buf = await pg.screenshot(clip={'x': 0, 'y': 280 * k, 'width': 48 * k, 'height': 70 * k}); frames.append(buf)
                await pg.wait_for_timeout(25)
            import io
            offs = set()
            for buf in frames:
                im = Image.open(io.BytesIO(buf)).convert('RGB'); best = None
                for dx in (-2, -1, 0, 1, 2):
                    for dy in (-2, -1, 0, 1, 2):
                        m = sum(1 for y in range(0, 43, 3) for x in range(0, 18, 3) if ref.getpixel((x, y))[3] == 255 and im.getpixel(((12 + x + dx) * k + k // 2, (13 + y + dy) * k + k // 2)) == ref.getpixel((x, y))[:3])
                        if best is None or m > best[0]: best = (m, dx, dy)
                offs.add(best[1:])
            check(len(offs) > 1 and all(abs(a) <= 1 and abs(c) <= 1 for a, c in offs), f'x{k} the shake moves the can by whole pixels within 1 px: {sorted(offs)}')
            if k == 2:   # the GIF of the shake
                ims = [Image.open(io.BytesIO(bb)).convert('RGB').resize((48 * 4, 70 * 4), Image.NEAREST) for bb in frames]
                ims[0].save(f'{OUT}/shake.gif', save_all=True, append_images=ims[1:] + [ims[0]] * 10, duration=50, loop=0)
            # pointed at: the outline and the lift
            await pg.mouse.move((12 + 16) * k + k // 2, (293 + 40) * k + k // 2); await pg.wait_for_timeout(200)
            check(await pg.evaluate("()=>window.__lnFuel().canHot"), f'x{k} pointed at: the can is hot')
            await pg.screenshot(path=f'{OUT}/title_hover_x{k}.png')
            shot = Image.open(f'{OUT}/title_hover_x{k}.png').convert('RGB')
            bad = sum(1 for y in range(43) for x in range(18) if ref.getpixel((x, y))[3] == 255 and not (x >= 15 and y >= 38) and shot.getpixel(((12 + x) * k + k // 2, (292 + y) * k + k // 2)) != ref.getpixel((x, y))[:3])
            check(bad == 0, f'x{k} pointed at: the can 1 px up, 1:1 (but under the pointer) ({bad} pixels off)')
            gold = shot.getpixel(((12 + 9) * k + k // 2, (291) * k + k // 2))
            check(gold == (0xf1, 0xa9, 0x34), f'x{k} pointed at: a gold outline above it ({gold})')
            q = await pg.evaluate(EV, "L.pointer.info()")
            check('click' in q['sprite'], f'x{k} pointed at: the game\'s click pointer ({q["sprite"]})')
            # save before (k 2: a game saved first, then back to the title)
            if k == 2:
                await pg.evaluate("()=>{const L=window.__lootnight; L.S.g.monsters=2; L.save()}")
            before = await pg.evaluate("()=>localStorage.getItem('lootnight.save.v3')")
            g0 = await pg.evaluate(EV, "JSON.stringify({m:g.monsters, f:g.floorCans, n:g.night})")
            await pg.mouse.move((12 + 9) * k, (293 + 20) * k); await pg.wait_for_timeout(100); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(300)
            st = await pg.evaluate("()=>window.__lnFuel()")
            check(st['on'] and not st['link'] and st['phase'] == 'play', f'x{k} a real click on the can opens the try-out')
            check(await pg.evaluate(EV, "g.screen") == 'title', f'x{k} the screen is still the title under it')
            await pg.screenshot(path=f'{OUT}/tryout_open_x{k}.png')
            for t in range(3 if k == 2 else 1):
                r = await play(pg, k, close=(t != 1))
                check(all(r), f'x{k} try {t + 1}: every step done with the real mouse {r}')
                st = await pg.evaluate("()=>window.__lnFuel()")
                check(st['phase'] == 'end' and st['report'] is not None, f'x{k} try {t + 1}: the end card (score {st["report"] and st["report"]["trick"]["score"]}, {st["report"] and round(st["report"]["drunk"]*100)}%, best {st["report"] and st["report"]["best"]})')
                await pg.screenshot(path=f'{OUT}/end_{t + 1}_x{k}.png')
                acts = [h['act'] for h in st['hits']]
                check(acts == ['fuelAgain', 'fuelBack'], f'x{k} AGAIN and BACK: {acts}')
                if t < (2 if k == 2 else 0):
                    a = st['hits'][0]; await pg.mouse.click((a['x'] + 10) * k, (a['y'] + 8) * k); await pg.wait_for_timeout(300)
                    check((await pg.evaluate("()=>window.__lnFuel().phase")) == 'play', f'x{k} AGAIN: another can')
            if k == 2:
                pile = await pg.evaluate(EV, "g.floorCans.length")
                print(f'  the floor pile this visit: {pile}')
                log = await pg.evaluate(EV, "L.plog.lines().filter(e=>e.e==='fuelTry')")
                check(len(log) == 3 and all(k_ in log[0] for k_ in ('drawer', 'grab', 'open', 'drink', 'toss', 'drunk', 'trick', 'tier', 'inBin')), f'the playtest log: one fuelTry line per try ({len(log)}): {json.dumps(log[-1])[:220]}')
            st = await pg.evaluate("()=>window.__lnFuel()"); bk = st['hits'][1]
            await pg.mouse.click((bk['x'] + 10) * k, (bk['y'] + 8) * k); await pg.wait_for_timeout(400)
            check(not (await pg.evaluate("()=>window.__lnFuel().on")) and await pg.evaluate(EV, "g.screen") == 'title', f'x{k} BACK: the title')
            g1 = await pg.evaluate(EV, "JSON.stringify({m:g.monsters, f:g.floorCans, n:g.night})")
            check(g0 == g1, f'x{k} the game state is as it was (the cans, the floor, the night)')
            after = await pg.evaluate("()=>localStorage.getItem('lootnight.save.v3')")
            check(before == after, f'x{k} the save byte for byte the same ({len(before or "")} chars)')
            best = await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).fuelBest")
            await pg.screenshot(path=f'{OUT}/back_x{k}.png')
            check(await pg.evaluate("()=>window.__lootnight.title().introDone"), f'x{k} the title does not replay its intro')
            await pg.reload(); await pg.wait_for_timeout(800)
            best2 = await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).fuelBest")
            check(best is not None and best == best2, f'x{k} the best score survives a reload ({best} then {best2})')
            check(not errs, f'x{k} no page errors {errs[:2]}')
            await cx.close()
        # ?fuel from a cold load
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(URL + '?fuel'); await pg.wait_for_timeout(1200)
        st = await pg.evaluate("()=>window.__lnFuel()")
        check(st['on'] and st['link'] and st['phase'] == 'play', '?fuel: the try-out from a cold load')
        check(await pg.evaluate("()=>window.__lootnight.title().open") < 0, '?fuel: the title never opened')
        await pg.screenshot(path=f'{OUT}/link_open.png')
        await pg.evaluate(EV, "L.audio.soundLog(true)")
        r = await play(pg, 2)
        heard = await pg.evaluate(EV, "L.audio.soundLog()")
        names = sorted(set(str(h if isinstance(h, str) else (h.get('cue') if isinstance(h, dict) else h)) for h in heard)) if heard and not isinstance(heard[0], (dict, str)) is False else heard
        check(len(heard) >= 3, f'?fuel: the break\'s sounds play ({len(heard)} heard: {str(names)[:200]})')
        st = await pg.evaluate("()=>window.__lnFuel()")
        check(all(r) and st['phase'] == 'end' and [h['act'] for h in st['hits']] == ['fuelAgain'], f'?fuel: a whole try, then AGAIN only {r}')
        await pg.screenshot(path=f'{OUT}/link_end.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        check(await pg.evaluate("()=>window.__lnFuel().on"), '?fuel: Esc on the card does not leave')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("()=>window.__lnFuel().phase") == 'play', '?fuel: Enter is AGAIN')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("()=>window.__lnFuel().phase") == 'end', '?fuel: Esc in the break closes it to the card')
        check(not errs, f'?fuel: no page errors {errs[:2]}')
        await b.close()
    print('\nFAILED %d' % len(fails) if fails else '\nall try-out checks passed')
    sys.exit(1 if fails else 0)
if __name__ == '__main__': asyncio.run(main())
