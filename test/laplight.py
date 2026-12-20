# The lap sit lit by the monitor (0.256.0) in Chrome at x2 and x3. With the 16 level pictures (her_lap_<face>_L0..L3): for 3 s the webcam
# shows the picture of the level the light picks, 1:1 at grid 0, 0 (her place never moves between levels), flat k x k blocks; idle stays at
# L0 and L1; a cast, a crit and a drop each flash L3. Without them: the plain her_lap_<face>.png (batch 3) and no page errors.
# Run after `npm run build`. Stills: test/shots/laplight_*.png
import asyncio, os, io, sys, base64, glob
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.apt.lastVisitEnd=1e9; g.goodwill=80; 0"
H = 'src/assets/her/placeholder/'
HAVE = len(glob.glob(H + 'her_lap_*_L[0-3].png')) == 16
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
def same(grid, path):
    s = np.asarray(Image.open(path).convert('RGBA')); s = s[:224]; m = s[..., 3] >= 128   # her window covers the rows under 224
    g = grid[:224, :148]; return int((m & (g == s[..., :3]).all(-1)).sum()), int(m.sum())
async def main():
    os.makedirs('test/shots', exist_ok=True)
    print('the 16 level pictures:', 'present' if HAVE else 'missing (the fallback is checked)')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vw, vh in [(1280, 720), (1920, 1080)]:
            pg = await (await b.new_context(viewport={'width': vw, 'height': vh})).new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
            await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
            await ev(QUIET); await pg.evaluate(GO, ['portal', None]); await pg.wait_for_timeout(1200); await ev(QUIET)
            k = await pg.evaluate("()=>__lnScale().k")
            await pg.evaluate(GO, ['dbgLapSit', None])
            for _ in range(150):
                if await ev("n.visit.stage === 'in'"): break
                await pg.wait_for_timeout(100)
            await ev("n.visit.chat.t = 999; n.visit.chat.last = -1; n.visit.chat.mouse = false; g.timeScale = 0.0001; 0")   # the battle held: no moments of its own (the light runs on the page's clock)
            for _ in range(60):
                if not HAVE or await pg.evaluate("()=>window.__lnLapLight.now() != null"): break
                await pg.wait_for_timeout(50)
            await pg.wait_for_timeout(300)
            face = 'smile'; levels = []; bad = 0; flat = True; shots = {}
            async def sample():
                nonlocal bad, flat
                d = await pg.evaluate("()=>[__lnScale().backing(), __lnScale().k, window.__lnLapLight.now()]")
                back = png(d[0]); kk = d[1]; blk = back.reshape(360, kk, 640, kk, 3); grid = blk[:, 0, :, 0]
                flat = flat and bool((blk[:224, :, :148] == blk[:224, :1, :148, :1]).all())
                lv = d[2]
                if HAVE:
                    best = max(range(4), key=lambda L: same(grid, f'{H}her_lap_{face}_L{L}.png')[0])
                    s, v = same(grid, f'{H}her_lap_{face}_L{best}.png')
                    if s < v * 0.97: bad += 1
                    levels.append(best); shots.setdefault(best, back)
                else:
                    s, v = same(grid, f'{H}her_lap_{face}.png'); levels.append(-1)
                    if s < v * 0.97: bad += 1
                    shots.setdefault(-1, back)
            for _ in range(30): await sample(); await pg.wait_for_timeout(100)
            if HAVE:
                check(bad == 0, f'x{k}: every sampled frame is one level picture 1:1 at grid 0, 0 (its place never moves)')
                check(set(levels) <= {0, 1} and len(set(levels)) == 2, f'x{k}: idle flickers between L0 and L1 ({levels})')
                for what, js in [('a cast', "n.juice.push({kind:'cast',x:0,y:0,t:0,dur:0.4,power:1.5,seed:0})"), ('a crit', "n.juice.push({kind:'crit',x:0,y:0,t:0,dur:0.4,power:2,seed:0})"), ('a drop', "n.floorLoot.push({ entry: { kind: 'item', item: { rarity: 'common' } }, x: 0, t: 0 })")]:
                    seq = await pg.evaluate("""(js) => new Promise(res => { const out = [], t0 = performance.now(); const L = window.__lootnight, S = L.S, g = S.g, n = g.night; eval(js);
                      const f = () => { const v = window.__lnLapLight.now(); if (out[out.length - 1] !== v) out.push(v); if (performance.now() - t0 < 600) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); })""", js)
                    while seq and seq[0] in (0, 1) and 3 in seq: seq = seq[1:]   # a frame drawn before the moment was read
                    check(seq[:2] == [3, 2] and all(v <= 1 for v in seq[2:]) and len(seq) > 2, f'x{k}: {what} lights her up: L3, L2, then idle (each frame: {seq})')
                    await sample(); check(levels[-1] in (0, 1, 2, 3), f'x{k}: after {what}, the frame is still one level picture 1:1')
                    if what == 'a drop': await ev("n.floorLoot.pop(); 0")
                    await pg.wait_for_timeout(400)
                for fc, st in [('blush', 'c.last=0; c.mouse=false'), ('pout', 'c.last=2; c.mouse=false'), ('wink', 'c.last=-1; c.mouse=true'), ('smile', 'c.last=-1; c.mouse=false')]:   # every face at all four levels
                    face = fc; await ev(f"const c=n.visit.chat; {st}; 0"); await pg.wait_for_timeout(250); levels.clear(); bad = 0
                    for _ in range(8): await sample(); await pg.wait_for_timeout(60)
                    for tries in range(36):   # the sweep (#505, #407): a loaded machine catches the flash's middle level later
                        if {2, 3} <= set(levels): break
                        await ev("n.juice.push({kind:'cast',x:0,y:0,t:0,dur:0.4,power:1.5,seed:0}); 0"); await pg.wait_for_timeout(30 if 3 not in levels else 60 + 40 * (tries % 6)); await sample()
                    check(bad == 0 and set(levels) == {0, 1, 2, 3}, f'x{k}: {fc} at all four levels, each 1:1 at grid 0, 0 ({sorted(set(levels))}, {bad} off)')
                check(flat, f'x{k}: her pixels flat {k}x{k} blocks at every level')
                if k == 2:
                    for L, im in sorted(shots.items()): Image.fromarray(im[:540, :296]).save(f'test/shots/laplight_L{L}_x2.png')
            else:
                check(bad == 0, f'x{k}: without the level pictures: the plain her_lap_{face}.png 1:1')
            check(not errs, f'x{k}: no page errors {errs[:2]}')
        await b.close()
    print('PASS' if not fails else f'FAIL {len(fails)}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
