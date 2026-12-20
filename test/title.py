# The title screen (#198 to #201, #253; claude/loot-night-title-handoff.md, docs/ref/title/): the picture and what moves
# against the stills (01 to 08, the moving parts pixel for pixel, the text by place; the stills are the build's own frames
# since Paweł's painting (#253): test/scripts/title_stills.py --ref makes them), its frame cost, the
# intro (it builds itself from void and lands exactly on the picture; a press during it only skips it), and the
# buttons in fresh tabs (#426; their own checks in test/titlebuttons.py): where the browser blocks sound (no autoplay
# flag) a key that is not the menu's brings in the theme and keeps the title, Enter on New game enters; where sound runs
# Enter enters; with music off a click on New game enters; a key's repeat does nothing; a new profile goes to the first
# Monday's launch from the desktop, a saved one to the next night's login; the theme loops without a click at its seam.
# Screens: test/shots/title_*.png. Run after `npm run build`.
import asyncio, os, json, base64
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

# the text's boxes on the grid (the stills' text is the browser's, smoothed: compared by place, not by pixel)
TEXT_BOXES = [(0, 305, 640, 356), (5, 5, 81, 116)]   # the band the text sits in (the stills' text has the browser's shadows round it); the Halsky card since 0.367.0 (test/halskymark.py checks it; the stills have the old badge, which this band covers)
COMPARE = """async ([src, t, twist, fade, boxes]) => {
  const im = new Image(); await new Promise(r => { im.onload = r; im.src = src; });
  const L = window.__lootnight, f = L.titleFrame({ t, twist, fade, prompt: false, next: '', ver: '' });   // drawn and read in one go: the live title draws into the same canvas every frame
  if (!f) return -1;
  const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, 640, 360);
  const a = g.getImageData(0, 0, 640, 360).data, b = f.getContext('2d').getImageData(0, 0, 640, 360).data;
  let n = 0, same = 0;
  for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
    if (boxes.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1)) continue;
    const i = (y * 640 + x) * 4; n++; if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) same++;
  }
  return same / n;
}"""

async def fresh(b, autoplay=True, prefs=None, init=None):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720})
    if prefs is not None: await cx.add_init_script("localStorage.setItem('lootnight.prefs', %s)" % json.dumps(json.dumps(prefs)))
    if init: await cx.add_init_script(init)
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(URL); await pg.wait_for_timeout(700)
    return cx, pg, errs

async def until(pg, js, secs=5):
    for _ in range(int(secs * 20)):
        if await pg.evaluate(EV, js): return True
        await pg.wait_for_timeout(50)
    return False

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        plain = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        auto = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

        # ---- the picture and what moves, against the stills (the overlay's port: pixel for pixel outside the text)
        cx, pg, errs = await fresh(auto)
        ev = lambda js: pg.evaluate(EV, js)
        check(await until(pg, "!!L.titleFrame({ t: 1, twist: true, fade: 0, prompt: true, next: '', ver: '' })"), 'the title draws')
        still = lambda name: 'data:image/png;base64,' + base64.b64encode(open(f'docs/ref/title/{name}.png', 'rb').read()).decode()
        best = {}
        for name, ts, fade in (('01-title', [1.0], 0), ('02-title-returning', [1.0], 0), ('03-title-prompt-off', [1.0], 0),
                               ('04-glint-and-sparkles', [k / 60 for k in range(0, 360)], 0),
                               ('05-blink', [4.6], 0),
                               ('08-hall-dip', [9.3], 0)):
            src = still(name); top = (-1, 0)
            for t in ts:
                m = await pg.evaluate(COMPARE, [src, t, True, fade, TEXT_BOXES])
                if m > top[0]: top = (m, t)
                if m > 0.9999: break
            best[name] = top
            check(top[0] > 0.999, f'{name}: {top[0] * 100:.2f}% of its pixels outside the text the same (at t {top[1]:.2f} s)')
        # the text by place: the prompt, the next night, PRE-ALPHA PLAYTEST under the logo (0.270.0; HALSKY LABS is a picture now), the bottom row (the stills' text is the browser's,
        # smoothed: its ink is compared by where it starts, within a grid pixel)
        import io
        from PIL import Image
        import numpy as np
        def ink(im, box, col, tol=40):
            x0, y0, x1, y1 = box; sub = im[y0:y1, x0:x1]; m = np.abs(sub - np.array(col)).sum(axis=2) < tol
            ys, xs = np.where(m); return (int(xs.min() + x0), int(ys.min() + y0), int(xs.max() + x0), int(ys.max() + y0)) if len(xs) else None
        for still_name, nxt in (('01-title', ''), ('02-title-returning', 'TUESDAY · NIGHT 2')):
            url = await pg.evaluate("(nx)=>window.__lootnight.titleFrame({ t: 1, twist: true, fade: 0, prompt: true, next: nx, ver: '0.130.2' }).toDataURL()", nxt)
            ours = np.array(Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB').resize((1280, 720), Image.NEAREST)).astype(int)
            ref = np.array(Image.open(f'docs/ref/title/{still_name}.png').convert('RGB')).astype(int)
            parts = [('PRE-ALPHA PLAYTEST', (440, 270, 840, 320), (199, 177, 140)),   # PRESS ANY BUTTON and the next night's old place went with #426
                     ('the version', (10, 682, 240, 704), (57, 113, 157)), ('the sound line', (440, 682, 840, 704), (129, 193, 200))]
            for what, box, col in parts:
                a1, b1 = ink(ref, box, col), ink(ours, box, col)
                close = a1 and b1 and abs(a1[0] - b1[0]) <= 4 and abs(a1[1] - b1[1]) <= 2 and abs(a1[2] - b1[2]) <= (40 if 'version' in what else 8)
                check(bool(close), f'{still_name}, {what}: its ink at {b1} (the still: {a1}; x2 px)')
        await pg.screenshot(path='test/shots/title_x2.png')
        # the frame's cost: the renderer's title frame (the picture, what moves, the text), against a 30 fps frame
        ms = await pg.evaluate("""()=>{ const L = window.__lootnight, t0 = performance.now();
          for (let k = 0; k < 60; k++) L.titleFrame({ t: 1 + k / 60, twist: true, fade: 0, next: 'TUESDAY, NIGHT 2', ver: '0' });
          const a = (performance.now() - t0) / 60, t1 = performance.now();
          const menu = { box: true, plates: [{ x: 110, y: 196, w: 200, h: 22, label: 'YES', kind: 'crimson', focus: false, down: false }, { x: 330, y: 196, w: 200, h: 22, label: 'NO', kind: 'bronze', focus: true, down: false }] };
          for (let k = 0; k < 30; k++) L.titleFrame({ t: 1 + k / 60, twist: true, next: '', ver: '0', menu });
          return [a, (performance.now() - t1) / 30]; }""")
        print(f'  a title frame: {ms[0]:.1f} ms, with the New game box {ms[1]:.1f} ms')
        check(ms[0] < 12 and ms[1] < 16, f'a title frame costs {ms[0]:.1f} ms ({ms[1]:.1f} ms with the box): well inside the launch\'s 30 fps frame')
        # the intro (#201): its frames cost, its first frame is void, and its last is the picture exactly
        im = await pg.evaluate("""()=>{ const L = window.__lootnight, e = L.titleIntroEnd(), t0 = performance.now(); let worst = 0;
          for (let k = 0; k < 64; k++) { const a = performance.now(); L.titleFrame({ t: k / 15, intro: k / 15, glintT: 0, twist: true, fade: 0, prompt: true, next: '', ver: '0' }); worst = Math.max(worst, performance.now() - a); }
          const px = (f) => f.getContext('2d').getImageData(0, 0, 640, 360).data;
          const v = px(L.titleFrame({ t: 0, intro: 0, twist: true, fade: 0, prompt: false, next: '', ver: '0' }));
          let lit = 0; for (let i = 0; i < v.length; i += 4) if (v[i] !== 10 || v[i + 1] !== 8 || v[i + 2] !== 20) lit++;
          const a = px(L.titleFrame({ t: 7.3, intro: e - 0.001, glintT: 3, twist: true, fade: 0, prompt: false, next: 'TUESDAY · NIGHT 2', ver: '0' })).slice();
          const b = px(L.titleFrame({ t: 7.3, glintT: 3, gold: false, twist: true, fade: 0, prompt: false, next: 'TUESDAY · NIGHT 2', ver: '0' }));
          let diff = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
          return { worst, lit, diff, end: e }; }""")
        print(f'  the intro: {im["end"]} s, its worst frame {im["worst"]:.1f} ms')
        check(im['lit'] < 200, f'the intro opens on void ({im["lit"]} px lit: the monitor\'s first dither)')
        check(im['diff'] == 0, f'the intro lands on the picture exactly ({im["diff"]} values differ)')
        check(im['worst'] < 16, f'an intro frame costs at most {im["worst"]:.1f} ms')
        # sound runs (the autoplay flag): the theme from the first frame; its seam
        check(await until(pg, "L.title().state === 'running' && L.title().theme === 'title_theme'", 6), 'sound runs: the theme plays from the first frame (no press)')
        seam = await ev("L.audio.seam('title_theme')")
        check(seam is not None and seam[0] < seam[1] * 1.5, f'the theme loops without a click: the seam\'s biggest step {seam and round(seam[0], 4)} against the loop\'s own {seam and round(seam[1], 4)}')
        loop = await ev("L.audio.loopPoints().title_theme")
        check(loop is not None and abs(loop[1] - loop[0] - 68.5714) < 0.01, f'its loop is 68.571 s ({loop})')
        # Enter on New game (the one plate) enters on its release: press_start, the night at once (#426: no fade, no wait)
        await ev("L.audio.soundLog(true); 0")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(80)
        check(await ev("g.screen") == 'night' and 'press_start' in await ev("L.audio.soundLog()"), 'Enter on New game enters: press_start sounds')
        check(await ev("g.screen") == 'night' and await ev("g.day") == 0 and 0 <= await ev("L.launch.t()") < 4, 'a new profile: the first Monday\'s launch from the Windows desktop (T from 0)')
        await pg.wait_for_timeout(1600)
        check(await ev("L.title().theme") is None, 'the theme is gone with the title')
        check(not errs, f'no page errors {errs[:2]}')
        await cx.close()

        # ---- a fresh tab (#201): the intro builds the title; a press during it skips it to its end and does nothing more
        cx, pg, errs = await fresh(auto)
        ev = lambda js: pg.evaluate(EV, js)
        check(not await ev("L.title().introDone"), 'the intro is still building (0.7 s in)')
        await pg.wait_for_timeout(1300); await pg.screenshot(path='test/shots/title_intro.png')
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(120)
        check(await ev("L.title().introDone && L.title().press < 0 && g.screen === 'title'"), 'a press during the intro skips it, and stays on the title')
        await pg.wait_for_timeout(300); await pg.keyboard.press('Space'); await pg.wait_for_timeout(80)
        check(await ev("g.screen") == 'night', '...the next press enters (Space on New game)')
        await pg.wait_for_timeout(300)
        check(await ev("g.screen") == 'night' and not errs, f'...then the night, no page errors {errs[:2]}')
        await cx.close()

        # ---- a fresh tab where the browser blocks sound (#426): a key that is not the menu's brings the theme in and keeps the title;
        # Enter on New game enters with press_start
        cx, pg, errs = await fresh(plain)
        ev = lambda js: pg.evaluate(EV, js)
        await pg.screenshot(path='test/shots/title_blocked.png')
        check(await ev("L.title().state") == 'suspended' and await ev("L.title().theme") is None, 'blocked: the context opened suspended, no theme yet')
        await until(pg, "L.title().introDone", 6)
        await ev("L.audio.soundLog(true); 0")
        await pg.keyboard.press('x'); await pg.wait_for_timeout(60)
        check(await ev("g.screen") == 'title' and await ev("L.title().first > 0 && L.title().press < 0"), 'a key that is not the menu\'s keeps the title (it is the gesture)')
        check(await until(pg, "L.title().state === 'running' && L.title().theme === 'title_theme'", 4), '...the context runs and the theme fades in')
        check('press_start' not in await ev("L.audio.soundLog()"), '...no press sound')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(80)
        check(await ev("g.screen") == 'night' and 'press_start' in await ev("L.audio.soundLog()"), 'Enter on New game enters: press_start')
        check(await ev("g.screen") == 'night', '...the night at once')
        check(not errs, f'no page errors {errs[:2]}')
        await cx.close()

        # ---- a key's repeat on the title does nothing
        cx, pg, errs = await fresh(auto)
        ev = lambda js: pg.evaluate(EV, js)
        await pg.evaluate("()=>window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', repeat: true, bubbles: true }))"); await pg.wait_for_timeout(100)
        check(await ev("L.title().press < 0 && L.title().first < 0"), 'a key repeat does nothing')
        await cx.close()

        # ---- music off in the tray: no theme, one press enters (blocked sound or not)
        cx, pg, errs = await fresh(plain, prefs={'music': False})
        ev = lambda js: pg.evaluate(EV, js)
        await ev("L.audio.soundLog(true); 0")
        await until(pg, "L.title().introDone", 6)
        await pg.mouse.click(640, 561); await pg.wait_for_timeout(80)   # New game's bar at x2 (grid 320, 280; the PC-98 window, 0.366.0)
        check(await ev("g.screen === 'night' && L.title().theme === null"), 'music off: one click on New game enters, no theme')
        check(await until(pg, "L.audio.soundLog().includes('press_start')", 2), '...the press still sounds')
        await pg.wait_for_timeout(1600)
        check(await ev("g.screen") == 'night', '...then the night')
        await cx.close()
        cx, pg, errs = await fresh(auto, prefs={'music': False})
        await pg.wait_for_timeout(800)
        check(await pg.evaluate(EV, "L.title().theme") is None, 'music off where sound runs: no theme')
        check(await pg.evaluate(EV, "L.title().logo") == 'skipped' and 'title_logo' not in await pg.evaluate(EV, "L.audio.soundLog()"), "music off: no logo sound either (0.271.0)")
        await cx.close()
        cx, pg, errs = await fresh(auto)
        check(await until(pg, "L.title().logo === 'played'", 2), 'where sound runs: the logo sound plays with the intro (0.270.0)')
        await cx.close()

        # ---- a saved profile: the next night above the buttons, and Continue goes to its login
        cx, pg, errs = await fresh(auto)
        ev = lambda js: pg.evaluate(EV, js)
        await ev("L.S.g.day = 1; L.save(); 0")
        await pg.reload(); await pg.wait_for_timeout(900)
        check(await ev("g.screen") == 'title', 'reloaded: the title')
        await until(pg, "L.title().introDone", 6)
        await pg.screenshot(path='test/shots/title_returning.png')
        nxt = await pg.evaluate("""()=>{ const c = document.getElementById('titleArea').getContext('2d'), d = c.getImageData(250, 262, 140, 12).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 217 && d[i + 1] === 166 && d[i + 2] === 156) n++; return n; }""")
        check(nxt > 40, f'the next night is above the buttons, in her pink ({nxt} px of its ink)')
        await until(pg, "L.title().introDone", 6)
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(300)   # Continue is focused
        check(await ev("g.screen") == 'night' and await ev("g.day") == 1 and await ev("L.launch.t()") >= 23, 'a saved profile: the next night\'s login (the launch from T 23)')
        await cx.close()

        # ---- ×3: the same picture on a 1080p window (whole-number scale)
        cx = await auto.new_context(viewport={'width': 1920, 'height': 1080}); pg = await cx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(900)
        await pg.screenshot(path='test/shots/title_x3.png')
        box = await pg.evaluate("()=>{ const r = document.getElementById('titleArea').getBoundingClientRect(); return [r.width, r.height]; }")
        check(abs(box[0] - 1920) < 1 and abs(box[1] - 1080) < 1, f'1080p: the title at x3 ({box})')
        await cx.close()
        await plain.close(); await auto.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')

asyncio.run(main())
