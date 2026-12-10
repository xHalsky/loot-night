# Her sprites, batch 3 (0.252.0 on; docs/design/her-sprites.md) in the browser, at x2 and x3 through the stage: each picture drawn 1:1
# where it belongs (read off the presented grid), nothing of its colours out of place, every grid pixel a flat k x k block.
#   #356 her questions: the five lean-in faces, anchored to the frame's bottom right, the face by the lean-in's state.
# `python3 test/herbatch3.py release` builds a release (every own/ file faked) and checks the code-drawn art shows instead.
# Stills: test/shots/b3_*.png
import asyncio, os, io, sys, json, base64, subprocess, tempfile, re
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
REL = len(sys.argv) > 1 and sys.argv[1] == 'release'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel','lean1','lean2','lean3'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.apt.lastVisitEnd=1e9; 0"
H = 'src/assets/her/placeholder/'
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))
def sprite(path): return np.asarray(Image.open(path).convert('RGBA'))
def match(grid, spr, x, y):
    """How many of the sprite's opaque pixels are on the grid at (x, y) exactly; how many on screen."""
    h, w = spr.shape[:2]; same = vis = 0
    gx0, gy0 = max(0, x), max(0, y); gx1, gy1 = min(640, x + w), min(360, y + h)
    if gx1 <= gx0 or gy1 <= gy0: return 0, 0
    s = spr[gy0 - y:gy1 - y, gx0 - x:gx1 - x]; g = grid[gy0:gy1, gx0:gx1]
    m = s[..., 3] >= 128; vis = int(m.sum()); same = int((m & (g == s[..., :3]).all(-1)).sum())
    return same, vis
async def grid_of(pg):
    k = await pg.evaluate("()=>__lnScale().k"); back = png(await pg.evaluate("()=>__lnScale().backing()"))[..., :3]
    blk = back.reshape(360, k, 640, k, 3); bad = ~(blk == blk[:, :1, :, :1, :]).all(axis=(1, 3, 4))
    if bad.any() and os.environ.get('B3DBG'): ys, xs = np.nonzero(bad); print('  non-flat grid px:', len(ys), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
    return k, blk[:, 0, :, 0].copy(), bad, back
async def leanin(pg, ev, k, sheet):
    await ev("window.__lnLap = 1; 0"); await pg.evaluate(GO, ['dbgLap', None]); await pg.wait_for_timeout(200)
    check(await ev("!!n.lap"), f'x{k}: she leans in')
    for face, st in [('smile', "l.stage='ask'; l.sweet=0; l.face='smile'"), ('blush', "l.stage='react'; l.sweet=1; l.face='blush'"), ('wink', "l.stage='react'; l.sweet=2; l.face='wink'"),
                     ('pout', "l.stage='react'; l.sweet=0; l.face='pout'"), ('neutral', "l.stage='leave'; l.sweet=1; l.face='neutral'; l.t=1.4")]:
        await ev(f"g.timeScale=0.0001; const l=n.lap; {st}; l.t = l.stage==='leave' ? 1.4 : 99; 0"); await pg.wait_for_timeout(250)
        kk, grid, flat, back = await grid_of(pg)
        spr = sprite(f'{H}her_leanin_{face}.png'); h, w = spr.shape[:2]
        same, vis = match(grid, spr, 640 - w, 360 - h)
        if REL:
            check(same < vis * 0.05, f'x{k} {face}: the release shows the code-drawn lean-in, not the picture ({same} of {vis} px)')
        else:
            check(same > vis * 0.85, f'x{k} {face}: her_leanin_{face}.png 1:1 at the frame\'s bottom right ({same} of {vis} px; her window covers the rest)')
            m = np.zeros((360, 640), bool); m[360 - h:, 640 - w:] = spr[..., 3] >= 128
            check(not (flat & m).any(), f'x{k} {face}: every grid pixel of the picture a flat {k}x{k} block (the pink glow round it is not: #360)')
        sheet.append((f'leanin_{face}', back))
    await ev("n.lap = null; g.timeScale = 1; 0"); await pg.wait_for_timeout(200)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    url = 'file://' + os.path.abspath('dist/index.html')
    if REL:
        tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
            f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
        r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
        check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
        url = 'file://' + os.path.join(tmp, 'out', 'index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vw, vh in [(1280, 720), (1920, 1080)]:
            pg = await (await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)).new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 5'); await pg.goto(url); await pg.wait_for_timeout(600)
            if REL: await go('newGame'); await pg.wait_for_timeout(300)
            else: await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
            await ev(QUIET); await go('portal'); await pg.wait_for_timeout(1200); await ev(QUIET)
            k = await pg.evaluate("()=>__lnScale().k"); sheet = []
            check(await ev("g.screen === 'night' && !!n"), f'x{k}: in a night')
            await leanin(pg, ev, k, sheet)
            if k == 2 and not REL:
                for name, back in sheet: Image.fromarray(back).save(f'test/shots/b3_{name}_x2.png')
            check(not errs, f'x{k}: no page errors {errs[:2]}')
        await b.close()
    print('PASS' if not fails else f'FAIL {len(fails)}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
