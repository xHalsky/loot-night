# The lean view's painted apartment (0.263.0, #371): stills at x2 (the five stops, the bath, kitchen and couch at their stops, close-ups,
# the mirror owned), each beside the code's colours, and the lean's frame time with and without the painting. No pass/fail.
# Output: test/shots/leanpano_*.png, test/shots/leanpano_sheet_x2.png; the timing printed.
import asyncio, io, base64, os, sys, json
from playwright.async_api import async_playwright
from PIL import Image
src = open('test/leansprites.py').read(); ns = {}
for name in ('GO', 'EV', 'QUIET', 'ACT', 'STAGE'):
    i = src.index(name + ' = '); j = src.index('\n', i)
    while src[j + 1:j + 8].startswith('       ') : j = src.index('\n', j + 1)
    exec(src[i:j], ns)
GO, EV, QUIET, ACT, STAGE = (ns[k] for k in ('GO', 'EV', 'QUIET', 'ACT', 'STAGE'))
STOPS = [('stop1', 0.1), ('stop2', 0.38), ('stop3', 0.64), ('stop_mirror', 0.84), ('stop_far', 1.0)]
SHOTS = [(n, 'couch', 1, u, False, False) for n, u in STOPS] + [
    ('bath', 'bath', 1, 0.38, False, False), ('kitchen', 'kitchen', 1, 0.1, False, False), ('couch', 'couch', 1, 0.62, False, False),
    ('yoga', 'yoga', 0, 0.5, False, False), ('shower_shut', 'shut', 1, 0.38, False, False),
    ('focus_couch', 'couch', 1, 0.62, True, False), ('focus_kitchen', 'kitchen', 1, 0.1, True, False), ('focus_bath', 'bath', 1, 0.38, True, False), ('focus_yoga', 'yoga', 0, 0.5, True, False),
    ('mirror_owned', 'mirror', 1, 0.84, False, True), ('mirror_none', 'mirror', 1, 0.84, False, False)]
def png(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
async def main():
    os.makedirs('test/shots', exist_ok=True); tiles = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 1'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(1500)
        print('painting ready:', await pg.evaluate("()=>!!window.__lootnight.leanPano()"))
        # timing: the lean renderer alone, with and without the painting
        tm = await pg.evaluate("""()=>{ const L = window.__lootnight, P = L.leanPano(), res = {};
          for (const [name, focus] of [['main', false], ['focus', true]]) for (const [k, pano] of [['code', null], ['painted', P]]) {
            const o = { act: 'couch', stage: 1, u: 0.38, slit: 160, focus, mirror: 'off', look: 'busy', bar: 0, t: 1, pano };
            for (let i = 0; i < 5; i++) L.pk.lean(o);
            const ts = []; for (let i = 0; i < 40; i++) { const a = performance.now(); L.pk.lean(o); ts.push(performance.now() - a); }
            ts.sort((x, y) => x - y); res[name + ' ' + k] = +ts[20].toFixed(2); }
          return res; }""")
        print('lean frame, median ms:', json.dumps(tm))
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
        await ev("n.apt.moving=0; n.apt.calm=99; n.apt.calmHard=true; n.apt.lastVisitEnd=1e9; 0")
        door = None
        for yy in range(60, 210, 10):
            for xx in range(30, 130, 10):
                await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
                if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab': door = (xx, yy); break
            if door: break
        await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(900)
        await ev("g.timeScale = 0.001; n.lean.lookT = 99; n.lean.slit = 160; 0")
        for name, act, st, u, focus, mirror in SHOTS:
            a = ACT.get(act, "n.apt.activity='shower'; n.apt.room='bathroom'; ")
            await ev(a + STAGE[st] + f"n.apt.moving=0; n.lean.u={u}; n.lean.focus={'true' if focus else 'false'}; n.lean.look='busy'; n.lean.lookT=99; " + ("if (!g.owned.includes('mirror')) g.owned.push('mirror'); " if mirror else "g.owned = g.owned.filter(x => x !== 'mirror'); ") + "0")
            await pg.wait_for_timeout(400)
            im = png(await pg.evaluate("()=>document.getElementById('rsSmall').toDataURL()")); im.save(f'test/shots/leanpano_{name}.png'); tiles.append((name, im))
        print('page errors:', errs); await b.close()
    w, h = tiles[0][1].size; cols = 4
    sheet = Image.new('RGB', (w * cols, h * ((len(tiles) + cols - 1) // cols)), (20, 20, 24))
    for i, (n_, im) in enumerate(tiles): sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    sheet.save('test/shots/leanpano_sheet_x1.png'); print([n_ for n_, _ in tiles], sheet.size)
asyncio.run(main())
