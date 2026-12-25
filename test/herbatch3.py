# Her sprites, batch 3 (0.252.0 on; docs/design/her-sprites.md) in the browser, at x2 and x3 through the stage: each picture drawn 1:1
# where it belongs (read off the presented grid), nothing of its colours out of place, every grid pixel a flat k x k block.
#   #356 her questions: the five lean-in faces, anchored to the frame's bottom right, the face by the lean-in's state.
#   #358 her evening's six faces: each slot's picture 1:1 in the scene frame, the room the opener's own pixels; a live evening through the stage.
#   her eight caught pictures (the caught visits) 1:1 on the caught screen, live; leaving in the doorway for a moment after a visit.
#   #357 the lap sit: the four faces in the webcam (the view at grid size, drawn over him), the back of her head over the battle.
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
            check(not (flat & m).any(), f'x{k} {face}: every grid pixel of the picture a flat {k}x{k} block')
            check(not flat.any(), f'x{k} {face}: and every grid pixel of the screen, the pink glow round her too (#360; {int(flat.sum())} are not)')
        sheet.append((f'leanin_{face}', back))
    await ev("n.lap = null; g.timeScale = 1; 0"); await pg.wait_for_timeout(200)
def best_match(grid, spr, xs, ys):
    return max(((*match(grid, spr, x, y), x, y) for x in xs for y in ys), key=lambda r: r[0])
async def lapsit(pg, ev, k, sheet):
    await ev("g.goodwill = 80; n.apt.lastVisitEnd = 1e9; 0"); await pg.evaluate(GO, ['dbgLapSit', None])
    for _ in range(150):
        if await ev("n.visit.stage === 'in'"): break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(300)
    if os.environ.get('B3DBG'): print('  visit', await ev("JSON.stringify({d:g.day, r:n.visit.result, s:n.visit.stage, k:n.visit.kind, gw:g.goodwill})"))
    check(await ev("n.visit.result === 'lap'"), f'x{k}: she sits on your lap')
    for face, st in [('smile', "c.last=-1; c.mouse=false"), ('blush', "c.last=0; c.mouse=false"), ('pout', "c.last=2; c.mouse=false"), ('wink', "c.last=-1; c.mouse=true")]:
        await ev(f"g.timeScale=0.0001; const c=n.visit.chat; {st}; 0"); await pg.wait_for_timeout(300)
        kk, grid, bad, back = await grid_of(pg)
        cands = [f'{H}her_lap_{face}.png'] + [f'{H}her_lap_{face}_L{l}.png' for l in range(4) if os.path.exists(f'{H}her_lap_{face}_L{l}.png')]   # lit by the monitor since 0.256.0: one of its levels
        best = None
        for path in cands:
            spr = sprite(path).copy(); spr[224:, :, 3] = 0   # her window (ON YOUR LAP) covers the view's lower rows (its height goes with the question)
            r = best_match(grid, spr, range(0, 4), range(0, 24))
            if best is None or r[0] > best[0][0]: best = (r, spr)
        (same, vis, x, y), spr = best
        if os.environ.get('B3DBG') and same < vis:
            h, w = spr.shape[:2]; mm = (spr[..., 3] >= 128) & ~(grid[y:y + h, x:x + w] == spr[..., :3]).all(-1); ys, xs = np.nonzero(mm); print('  differ at x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
        if REL: check(await ev("L.doorSprite() === null") and same < vis * 0.3, f'x{k} lap {face}: the release draws no sprite, the code-drawn her on his lap ({same} of {vis} px match by chance: the light levels share the room\'s greys)')
        else:
            check(same > vis * 0.9, f'x{k} lap {face}: her_lap_{face}.png 1:1 over him in the webcam (or one of its light levels) at grid {x}, {y} ({same} of {vis} px above her window)')
            m = np.zeros((360, 640), bool); h, w = spr.shape[:2]; m[y:y + h, x:x + w] = spr[..., 3] >= 128
            check(not (bad & m).any(), f'x{k} lap {face}: its pixels flat {k}x{k} blocks')
        sheet.append((f'lap_{face}', back))
    spr = sprite(f'{H}her_lap_back.png').copy()
    for bx in (await ev("window.__lootnight.askBlock || []")):   # #378: her question sits in the dialogue window at bottom center, over her back (intended, dialogue.md 2b)
        spr[max(0, bx['y']):bx['y'] + bx['h'] + 2, max(0, bx['x']):bx['x'] + bx['w'] + 2, 3] = 0
    same, vis = match(grid, spr, 0, 0)
    if REL: check(same < vis * 0.05, f'x{k} lap back: the release shows the code-drawn back of her head ({same} of {vis} px)')
    else:
        check(same > vis * 0.9, f'x{k} lap back: her_lap_back.png 1:1 over the battle ({same} of {vis} px)')
        check(not (spr[:, :148, 3] >= 128).any(), 'lap back: nothing left of x 148 (the left third, as lapOver)')
        m = spr[..., 3] >= 128; check(not (bad & m).any(), f'x{k} lap back: its pixels flat {k}x{k} blocks')
    await ev("n.floorLoot.push({ entry: { kind: 'item', item: { rarity: 'rare' } }, x: 0, y: 0 }); g.timeScale = 1; 0"); await pg.wait_for_timeout(150)
    await ev("n.floorLoot.pop(); g.timeScale = 0.0001; n.visit.chat.mouse=false; n.visit.chat.last=-1; 0"); await pg.wait_for_timeout(250)
    check(await ev("n.lapSay && n.lapSay.text") == 'ooh, shiny', f'x{k}: "ooh, shiny" by her head')
    sheet.append(('lap_shiny', (await grid_of(pg))[3]))
    await ev("g.timeScale = 1; 0")
SC = 'src/assets/scenes/placeholder/'
EVE = {'neutral': 'couch_default', 'laughing': 'couch_laugh', 'sleepy': 'couch_sleepy', 'teasing': 'couch_teasing', 'tired': 'couch_tired', 'upset': 'couch_upset', 'smile': 'couch_default', 'smirk': 'couch_smirk'}
FRAME = """(id) => { const L = window.__lootnight, P = L.prologue, img = P.pic(id);
  return P.frame({ img, imgFrom: null, k: 1, plate: '', when: null, her: null, say: null, menu: null, fade: 0 }).toDataURL(); }"""
async def evening(pg, ev, k, sheet):
    base = np.asarray(Image.open(SC + 'couch_default.png').convert('RGB'))
    for face, want in EVE.items():
        got = await ev(f"L.prologue.faceStill('{face}')")
        if REL:
            check(got == ('couch_smirk' if face in ('teasing', 'smirk') else 'couch_default'), f'x{k} evening {face}: the release falls back to the default or the smirk ({got})'); continue
        check(got == want, f'x{k} evening {face}: its slot shows {want} ({got})')
        if k != 2: continue
        art = png(await pg.evaluate(FRAME, got))[15:15 + 242, 17:17 + 410, :3]; src = np.asarray(Image.open(SC + want + '.png').convert('RGB'))
        check((art == src).all(), f'evening {face}: {want}.png 1:1 in the scene frame, its own colours ({int((art != src).any(-1).sum())} px differ)')
        d = (src != base).any(-1); ys, xs = np.nonzero(d)
        check(not d.any() or (xs.min() >= 160 and xs.max() < 290 and ys.min() >= 8 and ys.max() < 146), f'evening {face}: only her head differs from the default (the dissolve changes only her face)')
        sheet.append((f'evening_{face}', None, Image.fromarray(art)))
    if REL: return
    await ev("window.__lnEvenings = 1; 0"); await pg.evaluate(GO, ['dbgEvening', '-1']); await pg.wait_for_timeout(1500)
    if not await ev("L.prologue.on() && L.prologue.kind() === 'evening'"): check(False, f'x{k}: a live evening'); return
    for _ in range(30):
        if await ev("L.prologue.view().k >= 1"): break
        await pg.wait_for_timeout(100)
    kk, grid, bad, back = await grid_of(pg)
    art = grid[15:257, 17:427]   # the plate and the menu cover some of it: the best match must be near whole
    sc = sorted(((float((art == np.asarray(Image.open(SC + i + '.png').convert('RGB'))).all(-1).mean()), i) for i in set(EVE.values())), reverse=True)
    check(sc[0][0] > 0.85, f'x{k}: a live evening: the picture on screen is {sc[0][1]} 1:1 ({sc[0][0]:.0%} of the art area; the plate covers a corner)')
    m = np.zeros((360, 640), bool); m[15:257, 17:427] = True
    check(not (bad & m).any(), f'x{k}: a live evening: the picture flat {k}x{k} blocks')
    for _ in range(60):
        if await ev("!L.prologue.on()"): break
        if await ev("L.prologue.choosing()"): await pg.keyboard.press('1')
        else: await pg.keyboard.press('Enter')
        await pg.wait_for_timeout(250)
async def caught(pg, ev, k, sheet):
    for rung, want in enumerate(['caught_letdown', 'caught_smirk', 'caught_worried', 'caught_tank', 'caught_towel', 'caught_glare', 'caught_click', 'unplugged_cord'], 1):
        got = await ev(f"L.endFrames.caughtArt('{want}')")
        if REL: check(not got, f'x{k} caught {rung}: the release has no picture, the baked faces show ({got})'); continue
        check(got, f'x{k} caught {rung}: {want} is there ({got})')
        await ev(f"n.catches = {rung - 1}; 0"); await ev(f"n.shot = {{pic: '{want}', line: 'A line.', cost: '', rung: {min(rung, 2)}}}; n.catches = {rung}; n.scare = 1; 0")
        for _ in range(40):
            if await pg.evaluate("()=>document.getElementById('caughtArea').style.display") == 'block': break
            await pg.wait_for_timeout(50)
        await pg.wait_for_timeout(1100)
        kk, grid, bad, back = await grid_of(pg)
        src = np.asarray(Image.open(SC + want + '.png').convert('RGB')); eq = (grid == src).all(-1)
        check(eq.mean() > 0.8, f'x{k} caught {rung}: {want}.png 1:1 on the caught screen ({eq.mean():.0%} of the frame; her words over it)')
        check(not bad.any(), f'x{k} caught {rung}: every grid pixel a flat {k}x{k} block')
        sheet.append((want, back))
        for _ in range(60):
            if await pg.evaluate("()=>document.getElementById('caughtArea').style.display") != 'block': break
            await pg.mouse.click(640, 360); await pg.wait_for_timeout(200)
    await ev("n.catches = 0; n.scare = 0; 0")
async def leaving(pg, ev, k, sheet):
    await ev("n.apt.lastVisitEnd = 1e9; n.mood = 0; 0"); await pg.evaluate(GO, ['dbgVisit', 'peek'])
    for _ in range(150):
        if await ev("n.visit.stage === 'in'"): break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(1500)
    await ev("n.visit.t = 0.01; 0")
    seen = None
    for _ in range(40):
        d = await ev("(()=>{const d=L.doorSprite(); return d && {id:d.id,x:d.x,y:d.y}})()")
        if d and d['id'] in ('her_leaving', 'her_leaving_smile'): seen = d; break   # V2: neutral or smiling
        if await ev("n.visit.stage") == 'idle' and d is None and REL: break
        await pg.wait_for_timeout(30)
    if REL: check(seen is None, f'x{k}: the release: she goes as before, no leaving picture'); return
    check(seen is not None, f'x{k}: leaving shows in the doorway as she goes ({seen})')
    if not seen: return
    await pg.wait_for_timeout(120); kk, grid, bad, back = await grid_of(pg)
    spr = sprite(f"{H}{seen['id']}.png"); same, vis = match(grid, spr, seen['x'], seen['y'])
    check(same > vis * 0.88, f"x{k}: {seen['id']}.png 1:1" f' in the doorway ({same} of {vis} px; her speech bubble covers her crown)')
    m = np.zeros((360, 640), bool); h, w = spr.shape[:2]; m[seen['y']:seen['y'] + h, seen['x']:seen['x'] + w] = spr[..., 3] >= 128
    check(not (bad & m).any(), f'x{k}: leaving flat {k}x{k} blocks')
    sheet.append(('leaving', back))
    await pg.wait_for_timeout(1200)
    check(await ev("L.doorSprite() === null || !L.doorSprite().id.startsWith('her_leaving')"), f'x{k}: then she is gone, as before')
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
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
            await ev(QUIET); await go('portal'); await pg.wait_for_timeout(1200); await ev(QUIET)
            k = await pg.evaluate("()=>__lnScale().k"); sheet = []
            check(await ev("g.screen === 'night' && !!n"), f'x{k}: in a night')
            await leanin(pg, ev, k, sheet)
            await lapsit(pg, ev, k, sheet)
            await caught(pg, ev, k, sheet)
            await leaving(pg, ev, k, sheet)
            await evening(pg, ev, k, sheet)
            if k == 2 and not REL:
                for name, back, *im in sheet: (im[0] if im else Image.fromarray(back)).save(f'test/shots/b3_{name}_x2.png')
            check(not errs, f'x{k}: no page errors {errs[:2]}')
        await b.close()
    print('PASS' if not fails else f'FAIL {len(fails)}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
