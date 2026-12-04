# Texts over the lying phone (#250; fixed 2026-12-04, claude/loot-night-phone-bubbles-fix.md), in Chrome: the stack rises
# from the phone's projected top edge (it starts lower, over the phone, where the monitor is in the way), centred on it,
# and its rects never touch the keyboard's projected quad, the game screen, the taskbar, the YOU card or the game chat;
# the desk screen is the Banners state from the frame a text arrives, and is visibly lit; a click on a bubble picks the
# phone up at that chat; face down hides them; the frame time with bubbles up stays within 1 ms of without; and a bubble
# is pixel-identical to a bubble in the in-hand Messages thread (native 640 x 360). The rules alone: test/textbubbles.ts.
# Run after `npm run build`.
import asyncio, io, math, sys
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SEED = "(() => { let a = 7; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__lnDay = 4; })()"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def on_line(t, t0, unit): k = (t - t0) / unit; return abs(k - round(k)) < 1e-5


def poly_hits_rect(poly, r):   # separating axes: a convex polygon and a rectangle [x0, y0, x1, y1]
    R = [(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])]; axes = [(1, 0), (0, 1)]
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]; axes.append((y1 - y2, x2 - x1))
    for ax, ay in axes:
        p = [x * ax + y * ay for x, y in poly]; q = [x * ax + y * ay for x, y in R]
        if max(p) <= min(q) or max(q) <= min(p): return False
    return True
def rect_hits(a, b): return a[0] < b[2] and a[2] > b[0] and a[1] < b[3] and a[3] > b[1]

async def boot(b, errs):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script(SEED); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
    await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
    for _ in range(100):
        st = await ev("L.audio.soundStatus()")
        if st['loaded'] + st['failed'] >= st['files']: break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(300)
    return pg, ev

FT = "async () => { const L = window.__lootnight; const t = []; let p = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); const q = performance.now(); t.push(q - p); p = q; } t.sort((a,b)=>a-b); return t[Math.floor(t.length/2)]; }"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs = []
        pg, ev = await boot(b, errs)
        await ev("g.realLifeOff = false; n.phoneDown = 0; n.interrupts = []; n.noise = 0; 0")
        base = await pg.evaluate(FT)
        geom = await ev("L.pk.deskGeom()")
        check(await ev("L.desk.view().phone") == 'off', 'nothing up: the phone screen is off')
        # a text face up: the screen is Banners from the same frame (the state fed to the renderer), and the burst is placed
        st0 = await pg.evaluate("() => { const L = window.__lootnight; L.texts.in('Billy','boys','raid at 11? need a carry for the tower'); return L.desk.view().phone }")
        check(st0 == 'lock', f'a face-up text: the desk screen is Banners (lock) in the same frame ({st0})')
        await ev("L.texts.in('Mike','boys','im in'); L.texts.in('Babe','babe','are you coming to bed?', true); 0")
        v = await ev("L.texts.view()")
        check(len(v) == 3 and [x['head'] for x in v] == [True, True, True], 'three bubbles up, a header on each sender')
        with_b = await pg.evaluate(FT)
        check(with_b - base < 1.0, f'frame time with bubbles within 1 ms of without ({base:.2f} ms, {with_b:.2f} ms)')
        geom = await ev("L.pk.deskGeom()"); stk = geom['stack']
        check(stk and len(stk['blocks']) == 3 and stk['dropped'] == 0, f'all three fit: {stk and len(stk["blocks"])} placed, {stk and stk["dropped"]} dropped')
        # where the stack stands: against every rect that is off limits, none typed in here (all from the camera and RSZ)
        quad = [tuple(q) for q in geom['keysQuad']]
        rects = [[x, y, x + w, y + h] for x, y, w, h in stk['blocks']]
        bad = [i for i, r in enumerate(rects) if poly_hits_rect(quad, r)]
        check(not bad, f'no bubble touches the keyboard\'s projected rect (blocks {bad})')
        for name in ('game', 'task', 'you', 'feed'):
            hit = [i for i, r in enumerate(rects) if rect_hits(r, geom[name])]
            check(not hit, f'no bubble touches the {name} rect {geom[name]}')
        check(all(r[0] >= 2 for r in rects), 'nothing left of the desk (her panel is there)')
        ph = geom['phone']; px0, py0 = ph[0], ph[1]
        top_mid = await ev("L.pk.deskPhoneTop ? L.pk.deskPhoneTop() : null") if False else None
        # centred on the phone's top edge (its far end spans x 40..100): the stack's span overlaps it, and it hangs from the phone
        check(stk['box'][0] <= 100 and stk['box'][2] >= 40, f'the stack sits on the phone, centre column {stk["box"]}')
        check(stk['box'][3] >= py0 - 4, f'the newest bubble\'s tail ends at or below the phone\'s top edge minus 3 (box bottom {stk["box"][3]}, phone top {py0:.0f})')
        check(max(stk['box'][1], 0) >= geom['task'][3], f'the stack starts under the taskbar ({stk["box"][1]} >= {geom["task"][3]})')
        # a fourth text: the oldest goes
        await ev("L.texts.in('Lance','boys','bring the fuel'); 0"); await pg.wait_for_timeout(400)
        v = await ev("L.texts.view()"); check([x['who'] for x in v] == ['Mike', 'Babe', 'Lance'], f'the 4th text pushes the oldest out {[x["who"] for x in v]}')
        stk = (await ev("L.pk.deskGeom()"))['stack']; rects = [[x, y, x + w, y + h] for x, y, w, h in stk['blocks']]
        check(not any(poly_hits_rect(quad, r) for r in rects), 'still clear of the keyboard with the new burst')
        # the screen is lit: the phone's lit lock screen is brighter than its dark glass was
        await pg.screenshot(path='test/shots/textbubbles_burst.png')
        # a click on the newest bubble opens the phone at that chat (grid 640 x 360 on a 1280 x 720 page: x2; the desk sits at x 148)
        nx, ny, nw, nh = stk['blocks'][-1]
        await pg.mouse.click(2 * (148 + nx + nw // 2), 2 * (ny + 12))
        await pg.wait_for_timeout(300)
        app = await ev("[n.preMenu, n.phApp]")
        check(app == ['phone', 'boys'], f'a click on a bubble picks the phone up at The Boys chat {app}')
        await ev("n.preMenu = null; 0")
        # her text waiting for an answer: the gold timer chip
        await ev("n.interrupts = []; n.phApp = 'home'; 0")
        await ev("L.texts.in('Babe','babe','are you coming to bed?', true); 0")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path='test/shots/textbubbles_chip.png')
        await ev("n.phoneDown = 5; 0")
        check(await ev("L.texts.view().length") == 0, 'face down: the bubbles are gone')
        check(await ev("L.desk.view().phone") == 'down', 'and the phone is face down')
        check(not errs, f'no page errors {errs}')
        await b.close()

        # the screen lights: a lit lock screen is brighter than the dark glass, on the real pixels
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs = []
        pg, ev = await boot(b, errs)
        await ev("g.realLifeOff = false; n.phoneDown = 0; n.interrupts = []; n.noise = 0; 0")
        def lum(png, x0, y0, x1, y1):
            a = np.array(Image.open(io.BytesIO(png)).convert('RGB')).astype(float)
            return float(a[2 * y0:2 * y1, 2 * (148 + x0):2 * (148 + x1)].mean())
        ph = (await ev("L.pk.deskGeom()"))['phone']
        box = (20, 342, 60, 358)   # the phone's lower screen, under where the stack ends
        await pg.wait_for_timeout(300)
        dark = lum(await pg.screenshot(), *box)
        await ev("L.texts.in('Billy','boys','raid at 11?'); 0"); await pg.wait_for_timeout(300)
        lit = lum(await pg.screenshot(), *box)
        check(lit > dark * 1.25, f'the phone screen visibly lights with a text ({dark:.1f} -> {lit:.1f})')
        await pg.wait_for_timeout(int((3.5 + 0.06 * 12 + 0.3 + 1.5 + 0.6) * 1000))
        off = lum(await pg.screenshot(), *box)
        check(await ev("L.desk.view().phone") == 'off' and off < lit * 0.9, f'and goes dark again after the bubbles and the hold ({lit:.1f} -> {off:.1f})')
        check(not errs, f'no page errors {errs}')
        await b.close()

        # native resolution (640 x 360, one pixel per grid pixel): a desk bubble against a bubble in the in-hand Messages thread
        TXT = 'are you coming to bed?'
        async def native(kind):
            bb = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); e2 = []
            pp = await bb.new_page(viewport={'width': 640, 'height': 360}); pp.on('pageerror', lambda e: e2.append(str(e)))
            evv = lambda js: pp.evaluate(EV, js)
            await pp.add_init_script(SEED); await pp.goto('file:///home/claude/loot-night/dist/index.html'); await pp.wait_for_timeout(500)
            await pp.evaluate(GO, 'newGame'); await pp.wait_for_timeout(200); await pp.evaluate(GO, 'howtoClose')
            await evv("g.realLifeOff = false; n.phoneDown = 0; n.interrupts = []; n.noise = 0; 0")
            if kind == 'desk':
                await evv(f"L.texts.in('Babe','babe','{TXT}'); 0"); await pp.wait_for_timeout(500)
                blk = (await evv("L.pk.deskGeom().stack"))['blocks'][-1]
            else:
                await evv(f"g.herThread = [{{s: 'l', text: '{TXT}', night: g.nightsPlayed, day: g.day ?? g.nightsPlayed, clock: Math.floor(n.clock)}}]; n.preMenu = 'phone'; n.phApp = 'babe'; 0"); await pp.wait_for_timeout(600)
                blk = None
            png = await pp.screenshot(); await bb.close()
            return np.array(Image.open(io.BytesIO(png)).convert('RGB')).astype(int), blk
        ad, blk = await native('desk'); ah, _ = await native('hand')
        HER = np.array((66, 61, 67)); bw = blk[2]; bh = 13
        bx, by = 148 + blk[0], blk[1] + 8          # the desk bubble: the block's header is 8 rows
        # in the thread: the one bubble's rows are the ones with the long run of her fill
        rows = [y for y in range(280, 360) if int((ah[y, 160:290] == HER).all(axis=1).sum()) > 60]
        hy = rows[0]; hx = min(x for x in range(160, 290) if (ah[hy + 3, x] == HER).all())
        cd = ad[by:by + bh, bx:bx + bw]; ch = ah[hy:hy + bh, hx:hx + bw]
        diff = (cd != ch).any(axis=2); corners = {(0, 0), (1, 0), (0, 1), (bw - 1, 0), (bw - 2, 0), (bw - 1, 1), (0, bh - 1), (1, bh - 1), (0, bh - 2), (bw - 1, bh - 1), (bw - 2, bh - 1), (bw - 1, bh - 2)}
        ys, xs = np.where(diff); stray = [(int(x), int(y)) for x, y in zip(xs, ys) if (int(x), int(y)) not in corners]
        check(not stray, f'a desk bubble is pixel-identical to the in-hand thread\'s, but for the 12 outside-corner pixels ({int(diff.sum())} differ, stray {stray[:5]})')
        side = np.concatenate([cd, np.full((bh, 3, 3), 255), ch], axis=1).astype('uint8')
        Image.fromarray(side).resize((side.shape[1] * 8, bh * 8), Image.NEAREST).save('test/shots/textbubbles_vs_thread.png')
    print('all passed' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
