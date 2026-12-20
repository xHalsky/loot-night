# The frame at a real device pixel ratio (#229): Chrome started with --force-device-scale-factor, which is what Windows
# display scaling does (DevTools' device emulation lays fractional ratios out differently and is no test of this).
# For devicePixelRatio 1, 1.25, 1.5, 2, 2.25 and 3, windowed and at a 1920 x 1080 screen's full size, in the title,
# the town, the dungeon and the phone (and the dev panel Show grid):
#   - the screen shows the frame canvas's backing store 1:1 (no browser scaling anywhere), and every grid pixel in it is
#     a whole k x k square of device pixels (the pixel fonts, Tiny5 and Silkscreen, included: crops in test/shots);
#   - k is the largest whole number that fits in device pixels, and the letterbox is on whole device pixels;
#   - the pointer: real mouse moves at the edges of the corner grid pixels map to those pixels, and what the browser
#     hits there is the canvas drawn there; the title's Fullscreen button (the top right corner) toggles fullscreen.
# Then a ratio change mid-game with no resize (the window dragged to another monitor, a browser's zoom): the frame
# re-fits by itself, no reload. Prints a table; exits 1 on a failure.
import asyncio, base64, io, sys, numpy as np
from playwright.async_api import async_playwright
from PIL import Image
URL = 'file:///home/claude/loot-night/dist/index.html'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
FREEZE = "()=>{ if (window.__frz) return; const vt = document.getElementById('verTag'); if (vt) vt.style.visibility = 'hidden'; window.__raf = window.requestAnimationFrame.bind(window); window.__q = []; window.requestAnimationFrame = f => { window.__q.push(f); return 0; }; window.__frz = true; }"
THAW = "()=>{ const vt = document.getElementById('verTag'); if (vt) vt.style.visibility = ''; window.requestAnimationFrame = window.__raf; const q = window.__q; window.__frz = false; q.forEach(f => window.__raf(f)); }"
# P1: the game's pointer is a DOM sprite over the frame, not part of the picture's backing store: hidden for the comparison
HIDE_PTR = "addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#ptrSprite{visibility:hidden!important}'; document.head.appendChild(s); })"
HEAD = 87   # headless Chrome's window is this much taller than its page
fails, rows = [], []
def check(ok, what):
    if not ok: fails.append(what); print('FAIL ' + what, flush=True)
    return ok

async def frame_ok(pg, tag, crop=None, grid=False, cdp=None):
    """Freeze, then: the screen equals the backing store; every grid pixel of the backing is a k x k square. With the
    grid on: the dev panel (plain DOM, over the frame) is left out, and the grid pixels the lines cross are the only
    ones that aren't whole squares: each line is on the first device pixel of its grid pixel, on the boundary."""
    await pg.evaluate(FREEZE); await pg.wait_for_timeout(150)
    dbg = await pg.evaluate("()=>{let a=[1e9,1e9,-1e9,-1e9]; for (const e of document.querySelectorAll('#debug, #debug *')) { const r=e.getBoundingClientRect(); if (!r.width) continue; a=[Math.min(a[0],r.left),Math.min(a[1],r.top),Math.max(a[2],r.right),Math.max(a[3],r.bottom)]; } return a.map(v=>v*devicePixelRatio)}")
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, dpr:s.dpr, ox:s.ox, oy:s.oy, dev:s.dev, png:s.backing()}}")
    raw = base64.b64decode((await cdp.send('Page.captureScreenshot', {'format': 'png'}))['data']) if cdp else await pg.screenshot()   # Playwright's own resets DevTools' override
    shot = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(int)
    await pg.evaluate(THAW)
    k, ox, oy = s['k'], s['ox'], s['oy']
    back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGBA')).astype(int)
    a = back[..., 3:4] / 255.0; bg = np.array([5, 4, 7])   # the body's colour under the transparent parts
    back_rgb = np.round(back[..., :3] * a + bg * (1 - a)).astype(int)
    reg = shot[oy:oy + 360 * k, ox:ox + 640 * k]
    same = reg.shape == back_rgb.shape
    # the transparent parts show the DOM's own backgrounds under the frame: compare only where the frame is opaque
    opaque = back[..., 3] == 255
    if grid:   # not under the dev panel
        yy, xx = np.mgrid[0:360 * k, 0:640 * k]; opaque &= ~((xx + ox >= dbg[0] - 3) & (xx + ox <= dbg[2] + 3) & (yy + oy >= dbg[1] - 3) & (yy + oy <= dbg[3] + 3))
    diff = int((np.abs(reg - back_rgb).sum(axis=2)[opaque] > 0).sum()) if same else -1
    if same and diff: dm = (np.abs(reg - back_rgb).sum(axis=2) > 0) & opaque; ys, xs = np.nonzero(dm); print(f'  {tag}: differ in x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()} (frame dev px); the dev panel at {[round(v) for v in dbg]} (window dev px), frame at {ox},{oy}', flush=True)
    blk = reg.reshape(360, k, 640, k, 3) if same else None
    nu = (np.abs(blk - blk[:, :1, :, :1, :]).sum(axis=(1, 3, 4)) > 0) if same else None
    if grid and same:
        gy, gx = np.mgrid[0:360, 0:640]; nu &= ~((gx % 8 == 0) | (gy % 8 == 0) | (gx == 639) | (gy == 359))
        bx0, by0, bx1, by1 = (int((dbg[0] - ox) // k) - 1, int((dbg[1] - oy) // k) - 1, int((dbg[2] - ox) // k) + 1, int((dbg[3] - oy) // k) + 1)
        nu[max(0, by0):by1 + 1, max(0, bx0):bx1 + 1] = False
    nonu = int(nu.sum()) if same else -1
    if crop:   # a still of a text crop, k x k squares visible
        x, y, w, h = crop; Image.fromarray(reg[y * k:(y + h) * k, x * k:(x + w) * k].astype('uint8')).resize((w * 8, h * 8), Image.NEAREST).save(f'test/shots/scale_{tag}.png')
    return k, ox, oy, s['dev'], diff, nonu

async def corners(pg, k, dpr, ox, oy, vp):
    """Real mouse moves 0.15 device px inside each edge of the four corner grid pixels: frameXY lands in that pixel, and
    the element the browser hits is a canvas drawn over that pixel (or the stage under none)."""
    await pg.evaluate("()=>{ window.__pm = []; document.addEventListener('pointermove', e => window.__pm.push([e.clientX, e.clientY, e.target.id || e.target.tagName]), true); }")
    bad = []
    for gx, gy in [(0, 0), (639, 0), (0, 359), (639, 359), (320, 180)]:
        for fx, fy in [(0.15, 0.15), (k - 0.15, 0.15), (0.15, k - 0.15), (k - 0.15, k - 0.15)]:
            cx, cy = (ox + gx * k + fx) / dpr, (oy + gy * k + fy) / dpr
            await pg.mouse.move(cx, cy)
            r = await pg.evaluate("()=>{const p = window.__pm[window.__pm.length - 1]; const g = __lnScale().frameXY(p[0], p[1]); const L = __lnLayers().filter(l => l.id === p[2]); return {p, g, L}}")
            g = [int(np.floor(v)) for v in r['g']]
            hitok = not r['L'] or any(l['x'] <= gx < l['x'] + l['w'] and l['y'] <= gy < l['y'] + l['h'] for l in r['L'])
            if g != [gx, gy] or not hitok: bad.append(f"({gx},{gy})+({fx},{fy}) -> {r['p']} grid {g}{'' if hitok else ' hit ' + r['p'][2] + ' not drawn there'}")
    return bad

async def run(dpr, vw, vh, mode):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', f'--force-device-scale-factor={dpr}', f'--window-size={vw},{vh + HEAD}'])
        pg = await (await b.new_context(no_viewport=True)).new_page()
        await pg.add_init_script(HIDE_PTR)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.goto(URL); await pg.wait_for_timeout(9000)
        vp = await pg.evaluate("()=>[innerWidth, innerHeight, devicePixelRatio]")
        tag = f'{dpr}_{mode}'
        out = {'dpr': vp[2], 'inner': f'{vp[0]}x{vp[1]}', 'mode': mode}
        k, ox, oy, dev, d1, n1 = await frame_ok(pg, f'{tag}_title_tiny', crop=(8, 340, 120, 12))
        W, H = int(vp[0] * vp[2]), int(vp[1] * vp[2]); kk = max(1, min(W // 640, H // 360))
        check(k == kk, f'{tag}: k {k}, the largest that fits {kk}')
        check(dev == [640 * k, 360 * k], f'{tag}: the frame canvas is {dev} device px on screen, not {640 * k}x{360 * k}')
        out.update(k=k, at=f'{ox},{oy}', title=(d1, n1))
        # the title's Fullscreen button, the top right corner: a click toggles, a second one comes back
        fb = await pg.evaluate("()=>window.__lnTitleFs ? window.__lnTitleFs() : null")
        if fb:
            cx, cy = (ox + (fb['x'] + fb['w'] / 2) * k) / dpr, (oy + (fb['y'] + fb['h'] / 2) * k) / dpr
            await pg.mouse.click(cx, cy); await pg.wait_for_timeout(500)
            on = await pg.evaluate("()=>!!document.fullscreenElement"); scr = await ev("g.screen")
            await pg.mouse.click(cx, cy); await pg.wait_for_timeout(500)
            off = await pg.evaluate("()=>!document.fullscreenElement")
            check(on and off and scr == 'title', f'{tag}: the Fullscreen button toggles (on {on}, off {off}, still the title: {scr == "title"})')
            out['fsBtn'] = 'ok' if on and off else 'FAIL'
        else: check(False, f'{tag}: no Fullscreen button'); out['fsBtn'] = '-'
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto(URL); await pg.wait_for_timeout(700)
        await go('newGame'); await pg.wait_for_timeout(500); await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await go('voiceOk'); await go('howtoClose'); await pg.wait_for_timeout(1200)
        await ev("n.phoneScript=[]; n.friendsLeft=0; n.visit.nextAt=1e9; 0")
        out['town'] = (await frame_ok(pg, f'{tag}_town_labels', crop=(155, 0, 170, 20)))[4:]
        out['corners'] = await corners(pg, k, vp[2], ox, oy, vp)
        check(not out['corners'], f'{tag}: corner pointer {out["corners"][:3]}')
        await pg.keyboard.press('Backquote'); await go('dbgGrid'); await pg.wait_for_timeout(300)
        out['grid'] = (await frame_ok(pg, f'{tag}_grid', crop=(300, 100, 40, 24), grid=True))[4:]
        await go('dbgGrid'); await pg.keyboard.press('Backquote')
        await go('portal'); await pg.wait_for_timeout(5000)
        out['dungeon'] = (await frame_ok(pg, f'{tag}_panel_text', crop=(486, 120, 140, 40)))[4:]
        await go('openPhone'); await pg.wait_for_timeout(900)
        out['phone'] = (await frame_ok(pg, f'{tag}_phone'))[4:]
        for st in ('title', 'town', 'grid', 'dungeon', 'phone'):
            v = out[st] if st != 'title' else out['title']
            check(v[0] == 0 and v[1] == 0, f'{tag} {st}: {v[0]} px differ from the backing store, {v[1]} grid px not whole {k}x{k} squares')
        check(not errs, f'{tag}: page errors {errs[:2]}')
        rows.append(out); print(out, flush=True)
        await b.close()

async def zoom():
    """A ratio change with no resize, as a browser zoom or another monitor, through DevTools' override (whole ratios: it
    lays fractional ones out unlike a real screen). The override fires neither resize nor the resolution query's
    change, which a real zoom or monitor change does: here the every-frame check is what catches it. The frame re-fits
    by itself, no reload."""
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1); pg = await ctx.new_page()
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto(URL); await pg.wait_for_timeout(700)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(500); await pg.evaluate(EV, "L.launch.skip(); 0"); await pg.evaluate(GO, ['voiceOk', None]); await pg.evaluate(GO, ['howtoClose', None]); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{ window.__rs = 0; addEventListener('resize', () => window.__rs++); }")
        cdp = await ctx.new_cdp_session(pg)
        for d in (2, 3, 1):
            before = await pg.evaluate("()=>{const s=__lnScale(); return [s.k, s.fits, s.frameFits]}")
            await cdp.send('Emulation.setDeviceMetricsOverride', {'width': 1280, 'height': 720, 'deviceScaleFactor': d, 'mobile': False}); await pg.wait_for_timeout(600)
            s = await pg.evaluate("()=>{const s=__lnScale(); return [s.k, s.fits, s.frameFits, devicePixelRatio, window.__rs, document.getElementById('pixels').width, __lootnight.S.g.screen, s.mqFits]}")
            k, ox, oy, dev, diff, nonu = await frame_ok(pg, f'zoom{d}', cdp=cdp)
            print(f'zoom to dpr {d}: k {before[0]} -> {s[0]}, fits +{s[1] - before[1]} (by the frame check +{s[2] - before[2]}; resize events so far {s[4]}, query changes {s[7]}), backing {s[5]} px wide, frame {diff} px off, {nonu} squares not whole, still {s[6]}', flush=True)
            check(s[0] == 2 * d and s[5] == 1280 * d and diff == 0 and nonu == 0 and s[6] == 'night', f'zoom to {d}: re-fit {s}')
        await b.close()

async def main():
    import os; os.makedirs('test/shots', exist_ok=True)
    only = sys.argv[1:]
    for dpr in (1, 1.25, 1.5, 2, 2.25, 3):
        if only and str(dpr) not in only: continue
        await run(dpr, 1280, 713, 'windowed')   # a 1280-wide browser window
        await run(dpr, round(1920 / dpr), round(1080 / dpr), 'fullscreen')   # a 1920 x 1080 screen's full size
    if not only or 'zoom' in only: await zoom()
    print('FAILS', fails if fails else 'none')
    sys.exit(1 if fails else 0)
asyncio.run(main())
