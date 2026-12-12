# The title's buttons (#426, docs/design/title-buttons.md): the four states (no save, a save, the box, week two) by their plates and
# pixels; the sound rule where the browser blocks it (no autoplay flag: silent until the first click, one click on a button brings
# the theme in and enters; music off: one click enters, no theme); keys (Up and Down, W and S, Enter on release, a held key's repeat
# does nothing, Esc does nothing on the title and is NO in the box, the box's 0.35 s guard); the box (NO, Esc and a click outside
# leave the save's bytes as they were; YES starts a fresh save); Continue to the next night's login; the pixels at x2 and x3 (flat
# blocks, Moonwell 32 only in the plates, the arrow and the box). `release`: a release build after the ended save shows Continue
# and New game, never the week-two screen. Stills in test/shots/titlebuttons/. Run after `npm run build`.
import asyncio, os, sys, json, re, base64, subprocess, tempfile
from playwright.async_api import async_playwright
from PIL import Image

EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
OUT = 'test/shots/titlebuttons'
REL = 'release' in sys.argv[1:]
KEY = 'lootnight.save.v3'
PAL = ["#0a0814", "#1e1a3e", "#263160", "#2d4e80", "#39719d", "#5398b5", "#81c1c8", "#092334", "#113c44", "#135a54", "#3f7960", "#749970", "#aebb89", "#241939", "#452750", "#6b3b62", "#925673", "#b87a83", "#d9a69c", "#241c2e", "#452c3d", "#6a4240", "#8a614d", "#aa8667", "#c7b18c", "#f2efdc", "#852e30", "#c16229", "#f1a934", "#fae299", "#d23c5a", "#8b5ad6"]
PALSET = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in PAL}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def fresh(b, prefs=None, save=None, w=1280, h=720):
    cx = await b.new_context(viewport={'width': w, 'height': h})
    if prefs is not None: await cx.add_init_script("localStorage.setItem('lootnight.prefs', %s)" % json.dumps(json.dumps(prefs)))
    if save is not None: await cx.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem(%s, %s); sessionStorage.setItem('seeded', '1'); }" % (json.dumps(KEY), json.dumps(save)))
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(URL); await pg.wait_for_timeout(600)
    return cx, pg, errs

async def until(pg, js, secs=7):
    for _ in range(int(secs * 20)):
        if await pg.evaluate(EV, js): return True
        await pg.wait_for_timeout(50)
    return False

async def screen_xy(pg, gx, gy):
    r = await pg.evaluate("()=>{ const r = document.getElementById('titleArea').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    return r[0] + (gx + 0.5) * r[2] / 640, r[1] + (gy + 0.5) * r[3] / 360

async def click_grid(pg, gx, gy):
    x, y = await screen_xy(pg, gx, gy)
    await pg.mouse.move(x, y); await pg.mouse.down(); await pg.wait_for_timeout(60); await pg.mouse.up(); await pg.wait_for_timeout(120)

async def grid_px(pg, x, y, w, h):
    """The title canvas's own pixels (grid), as a list of rows of (r, g, b)."""
    d = await pg.evaluate("([x, y, w, h])=>Array.from(document.getElementById('titleArea').getContext('2d').getImageData(x, y, w, h).data)", [x, y, w, h])
    return [[tuple(d[(r * w + c) * 4:(r * w + c) * 4 + 3]) for c in range(w)] for r in range(h)]

def count(rows, rgb): return sum(1 for r in rows for p in r if p == rgb)
HEX = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))

async def shot(pg, name):
    await pg.locator('#titleArea').screenshot(path=f'{OUT}/{name}.png')
    return Image.open(f'{OUT}/{name}.png').convert('RGB')

def crisp(im, k, rects, pal):
    """Every k x k block in rects (grid px) is one colour; in pal (the plates' insides, the box) that colour is in Moonwell 32
    (the plates' cut corners and the caption show the title's picture behind, in its own colours)."""
    bad_flat = bad_pal = 0; px = im.load()
    for (x0, y0, x1, y1) in rects:
        for gy in range(y0, y1):
            for gx in range(x0, x1):
                c = px[gx * k, gy * k]
                if any(px[gx * k + i, gy * k + j] != c for i in range(k) for j in range(k)): bad_flat += 1
    for (x0, y0, x1, y1) in pal:
        for gy in range(y0, y1):
            for gx in range(x0, x1):
                if px[gx * k, gy * k] not in PALSET: bad_pal += 1
    return bad_flat, bad_pal

INSIDE = lambda y: (223, y + 1, 417, y + 21)    # a plate inside its chamfer
MENU = [(206, 260, 422, 330)]                   # the caption, the stack and the arrow
BOX = [(88, 90, 552, 254)]                      # the box and its plates (and the arrow beside NO)
BOXPAL = [(90, 92, 550, 252)]

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        plain = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        auto = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

        if REL:
            tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
            for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
                f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
            r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
            check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
            global URL; URL = 'file://' + os.path.join(tmp, 'out', 'index.html')
            cx, pg, errs = await fresh(auto)
            await pg.evaluate(EV, "L.S.g.day = 7; L.S.g.weekOne = 'ended'; L.save(); 0")
            await pg.reload(); await pg.wait_for_timeout(600); await until(pg, "L.title().introDone")
            ids = await pg.evaluate(EV, "L.title().plates.map(p => p.id).join()")
            check(ids == 'continue,newGame', f'release, the ended save: Continue and New game, no week-two screen ({ids})')
            await shot(pg, 'release_ended_x2')
            check(not errs, f'no page errors {errs[:2]}')
            await cx.close(); await plain.close(); await auto.close()
            print('PASS' if not fails else f'{len(fails)} FAILED'); return

        # ---- B, no save, the browser blocking sound: New game alone; silent until the first click; one click brings the theme in and enters
        cx, pg, errs = await fresh(plain)
        ev = lambda js: pg.evaluate(EV, js)
        check(await until(pg, "L.title().introDone"), 'the intro lands')
        check(await ev("L.title().state") == 'suspended' and await ev("L.title().theme") is None, 'blocked: the menu is silent (the context suspended, no theme) until the first click')
        pl = await ev("L.title().plates")
        check([(q['id'], q['x'], q['y'], q['kind']) for q in pl] == [('newGame', 220, 306, 'gold')], f'no save: one gold New game at (220, 306) ({pl})')
        rows = await grid_px(pg, 220, 270, 200, 30)
        check(count(rows, HEX('#f1a934')) == 0, 'no save: nothing gold in the Continue slot (not greyed, not drawn)')
        cap = await grid_px(pg, 220, 262, 200, 10)
        check(count(cap, HEX('#d9a69c')) == 0, 'no save: no caption')
        face = await grid_px(pg, 220, 306, 200, 22)
        check(count(face, HEX('#f1a934')) > 2500 and count(face, HEX('#fae299')) == 388 and count(face, HEX('#c16229')) == 388, 'New game is the gold plate: face, lit band, shade band')
        arrow = await grid_px(pg, 208, 311, 10, 12)
        check(count(arrow, HEX('#f2efdc')) > 15 and count(arrow, HEX('#0a0814')) > 15, 'the focus arrow sits left of the focused plate (moon, void outline)')
        im = await shot(pg, 'nosave_x2'); f, pbad = crisp(im, 2, MENU, [INSIDE(306)])
        check(f == 0 and pbad == 0, f'x2: the stack is flat blocks, Moonwell 32 only ({f} not flat, {pbad} off the palette)')
        await ev("L.audio.soundLog(true); 0")
        await click_grid(pg, 320, 317)
        check(await until(pg, "g.screen === 'night' && g.day === 0", 2) and 0 <= await ev("L.launch.t()") < 4, "one click on New game enters: the first Monday's launch")
        log = await ev("L.plog.lines().map(l => JSON.stringify(l)).filter(l => l.includes('\"title\"')).join('|')")
        check('"theme":true' in log and '"b":"newGame"' in log, f'...the same click started the theme ({log[:160]})')
        check(await ev("L.title().state") == 'running' and 'press_start' in await ev("L.audio.soundLog()"), '...the sound runs, press_start sounds')
        check(not errs, f'no page errors {errs[:2]}')
        await cx.close()

        cx, pg, errs = await fresh(auto, w=1920, h=1080)
        await until(pg, "L.title().introDone")
        im = await shot(pg, 'nosave_x3'); f, pbad = crisp(im, 3, MENU, [INSIDE(306)])
        check(f == 0 and pbad == 0, f'x3: the stack with no save, flat blocks, Moonwell 32 only ({f}, {pbad})')
        await cx.close()

        # ---- music off in the tray: one click enters, no theme
        cx, pg, errs = await fresh(plain, prefs={'music': False})
        ev = lambda js: pg.evaluate(EV, js)
        await until(pg, "L.title().introDone")
        await click_grid(pg, 320, 317)
        check(await until(pg, "g.screen === 'night'", 2), 'music off: one click enters')
        log = await ev("L.plog.lines().map(l => JSON.stringify(l)).filter(l => l.includes('\"title\"')).join('|')")
        check('"theme":false' in log and await ev("L.title().theme") is None, f'...no theme ({log[:120]})')
        await cx.close()

        # ---- A, a save: the caption, Continue (gold), New game (bronze); keys; Continue to the next night's login
        cx, pg, errs = await fresh(auto)
        ev = lambda js: pg.evaluate(EV, js)
        await ev("L.S.g.day = 1; L.save(); 0")
        save_a = await pg.evaluate("k=>localStorage.getItem(k)", KEY)
        await cx.close()
        for k, (w, h) in ((2, (1280, 720)), (3, (1920, 1080))):
            cx, pg, errs = await fresh(auto, save=save_a, w=w, h=h)
            ev = lambda js: pg.evaluate(EV, js)
            await until(pg, "L.title().introDone")
            pl = await ev("L.title().plates")
            if k == 2:
                check([(q['id'], q['y'], q['kind']) for q in pl] == [('continue', 276, 'gold'), ('newGame', 306, 'bronze')], f'a save: Continue (gold, 276) then New game (bronze, 306) ({[(q["id"], q["y"], q["kind"]) for q in pl]})')
                cap = await grid_px(pg, 220, 262, 200, 12)
                check(count(cap, HEX('#d9a69c')) > 40, f"the night's caption in her pink above Continue ({count(cap, HEX('#d9a69c'))} px)")
                check(await ev("L.title().focus") == 0, 'focus starts on the first plate (Continue)')
                br = await grid_px(pg, 220, 306, 200, 22)
                check(count(br, HEX('#452c3d')) > 2500 and count(br, HEX('#6a4240')) == 16 and count(br, HEX('#241c2e')) == 388, 'New game is the bronze plate with its lit left column')
            im = await shot(pg, f'save_x{k}'); f, pbad = crisp(im, k, MENU, [INSIDE(276), INSIDE(306)])
            check(f == 0 and pbad == 0, f'x{k}: a save\'s stack, flat blocks, Moonwell 32 only ({f}, {pbad})')
            if k == 3:
                await cx.close(); continue
            # keys
            await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(60)
            check(await ev("L.title().focus") == 1, 'Down moves focus to New game')
            await pg.keyboard.press('ArrowUp'); await pg.wait_for_timeout(60)
            check(await ev("L.title().focus") == 0, 'Up moves it back')
            await pg.keyboard.press('s'); await pg.wait_for_timeout(60); a = await ev("L.title().focus")
            await pg.keyboard.press('w'); await pg.wait_for_timeout(60); b2 = await ev("L.title().focus")
            check(a == 1 and b2 == 0, 'S and W move it too')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(80)
            check(await ev("g.screen === 'title' && !L.title().box && g.paused !== true"), 'Esc on the title does nothing')
            await pg.evaluate("()=>{ document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', repeat: true, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true })); }"); await pg.wait_for_timeout(100)
            check(await ev("g.screen") == 'title' and await ev("L.title().press") < 0, "a held key's repeat does not press")
            # hover sets focus
            x, y = await screen_xy(pg, 320, 317); await pg.mouse.move(x, y); await pg.wait_for_timeout(60)
            check(await ev("L.title().focus") == 1, 'a pointer over New game sets focus')
            await pg.keyboard.press('ArrowUp'); await pg.wait_for_timeout(60)
            await pg.keyboard.down('Enter'); await pg.wait_for_timeout(60)
            check(await ev("g.screen") == 'title' and await ev("L.title().down") == 'continue', 'Enter presses Continue (it sits 1 px lower)...')
            dn = await grid_px(pg, 220, 276, 200, 23)
            check(dn[0][100] != HEX('#0a0814') and dn[1][100] == HEX('#0a0814') and count(dn, HEX('#c16229')) == 0, '...pressed: 1 px lower, its shade band gone')
            await pg.keyboard.up('Enter'); await pg.wait_for_timeout(150)
            check(await until(pg, "g.screen === 'night' && g.day === 1", 2) and await ev("L.launch.t()") >= 23, "...and enters on release: the next night's login, as before")
            check(not errs, f'no page errors {errs[:2]}')
            await cx.close()

        # ---- D, the box: New game with a save; the guard; NO, Esc and a click outside leave the save as it was; YES starts afresh
        for k, (w, h) in ((2, (1280, 720)), (3, (1920, 1080))):
            cx, pg, errs = await fresh(auto, save=save_a, w=w, h=h)
            ev = lambda js: pg.evaluate(EV, js)
            await until(pg, "L.title().introDone")
            before = await pg.evaluate("k=>localStorage.getItem(k)", KEY)
            await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(30)
            check(await ev("L.title().box") and await ev("L.title().plates.map(p => p.id).join()") == 'yes,no' and await ev("L.title().focus") == 1, f'x{k}: New game with a save opens the box, NO focused')
            if k == 3:
                await pg.wait_for_timeout(400); im = await shot(pg, 'box_x3'); f, pbad = crisp(im, 3, BOX, BOXPAL)
                check(f == 0 and pbad == 0, f'x3: the box, flat blocks, Moonwell 32 only ({f}, {pbad})')
                await cx.close(); continue
            await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(40)
            check(await ev("L.title().box") and await ev("g.screen") == 'title', 'the box takes no press in its first 0.35 s (a held Enter cannot say YES)')
            await pg.wait_for_timeout(400)
            await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(40)
            im = await shot(pg, 'box_x2'); f, pbad = crisp(im, 2, BOX, BOXPAL)
            check(f == 0 and pbad == 0, f'x2: the box, flat blocks, Moonwell 32 only ({f}, {pbad})')
            no = await grid_px(pg, 330, 196, 200, 22)
            check(count(no, HEX('#f1a934')) > 30, "NO focused: its label is gold")
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(80)
            check(not await ev("L.title().box") and await ev("L.title().focus") == 1 and await pg.evaluate("k=>localStorage.getItem(k)", KEY) == before, 'Esc is NO: the box closes, focus on New game, the save byte for byte as it was')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(420)
            await click_grid(pg, 430, 207)
            check(not await ev("L.title().box") and await pg.evaluate("k=>localStorage.getItem(k)", KEY) == before, 'a click on NO: closed, the save unchanged')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(420)
            await click_grid(pg, 30, 30)
            check(not await ev("L.title().box") and await pg.evaluate("k=>localStorage.getItem(k)", KEY) == before and await ev("g.screen") == 'title', 'a click outside the box: closed, the save unchanged')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(420)
            await click_grid(pg, 210, 207)
            check(await until(pg, "g.screen === 'night'", 2) and await ev("g.day") == 0 and 0 <= await ev("L.launch.t()") < 4, "YES: a fresh save, the first Monday's launch")
            after = await pg.evaluate("k=>localStorage.getItem(k)", KEY)
            check(after != before and (after is None or json.loads(after).get('day', 0) == 0), 'the old save is gone')
            check(not errs, f'no page errors {errs[:2]}')
            await cx.close()

        # ---- C, week two (a playtest build, the ended save): "Week two is coming.", New game alone, its press through the box
        cx, pg, errs = await fresh(auto)
        await pg.evaluate(EV, "L.S.g.day = 7; L.S.g.weekOne = 'ended'; L.save(); 0")
        save_c = await pg.evaluate("k=>localStorage.getItem(k)", KEY)
        await cx.close()
        for k, (w, h) in ((2, (1280, 720)), (3, (1920, 1080))):
            cx, pg, errs = await fresh(auto, save=save_c, w=w, h=h)
            ev = lambda js: pg.evaluate(EV, js)
            await until(pg, "L.title().introDone")
            pl = await ev("L.title().plates")
            if k == 2:
                check([(q['id'], q['y'], q['kind']) for q in pl] == [('newGame', 306, 'gold')], f'week two: New game alone, gold ({pl})')
                cap = await grid_px(pg, 220, 262, 200, 12)
                check(count(cap, HEX('#d9a69c')) > 40, 'week two: its caption in her pink')
            im = await shot(pg, f'weektwo_x{k}'); f, pbad = crisp(im, k, MENU, [INSIDE(306)])
            check(f == 0 and pbad == 0, f'x{k}: week two\'s stack, flat blocks, Moonwell 32 only ({f}, {pbad})')
            if k == 2:
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(60)
                check(await ev("L.title().box"), 'week two: New game goes through the box')
            await cx.close()

        # ---- the intro: a press during it only skips it
        cx, pg, errs = await fresh(auto)
        ev = lambda js: pg.evaluate(EV, js)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(100)
        check(await ev("L.title().introDone && L.title().press < 0 && g.screen === 'title'"), 'a press during the intro skips it and stays on the title')
        await cx.close()
        await plain.close(); await auto.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')

asyncio.run(main())
