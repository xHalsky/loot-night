# The foot massage (#621, #622) in Chrome and Firefox at x2 and x3 with the real mouse: she asks, the way in, three spots freed by rubbing, the stretch, the end; every grid pixel one block; the pink ring only on a sore spot;
# the picture gives no spot away; the skin gives only on the sole he rubs; the frame rate with the dent running; Esc. After `npm run build`. python3 test/massage.py [2 3] [bed bath]; stills test/shots/massage/
import asyncio, io, json, math, os, re, subprocess, sys, tempfile
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; SC = [a for a in sys.argv[1:] if a in ('bed', 'bath')]; OUT = 'test/shots/massage'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, r=L.rub.now(), PK=L.pk; return eval(js)}"
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
GO = re.search(r'^GO = "(.*)"$', open('test/launch.py').read(), re.M).group(1)
# the close picture drawn from a state of our own, as 640 x 360 bytes: what a change of the state changes on the screen
DRAW = """window.__rubDraw = (o) => { const L = window.__lootnight, v = L.rub.view(), r = {...v.r, mode: 'play', react: null, lt: 0, taught: 9, press: 0, ra: 0, pop: 9, glow: 0, warm: 0, T: 0, ft: 9, fet: 9, face: 'watch', feet: 'base', hard: 0, x: 40, y: 300, ax: 40, ay: 300, ...o};
  const c = L.pk.massage({...v, r, fade: 0, close: true, now: true, ring: o.ring ?? v.ring}), D = c.getContext('2d').getImageData(17, 15, 606, 330).data, a = new Uint32Array(D.buffer.slice(0)); return a; };
window.__rubDiff = (a, b) => { const A = window.__rubDraw(a), B = window.__rubDraw(b); let n = 0, x0 = 999, y0 = 999, x1 = -1, y1 = -1; const at = []; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) { n++; const x = i % 606, y = i / 606 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); at.push([x, y]); } return { n, box: [x0, y0, x1, y1], at }; };"""
G = {s: Image.open(f'src/assets/scenes/placeholder/rub_{s}_give.png').convert('RGB') for s in ('bed', 'bath') if os.path.exists(f'src/assets/scenes/placeholder/rub_{s}_give.png')}
TOED = {'bed': [('base', range(1, 11), 0), ('curlu', range(6, 11), 1), ('curll', range(1, 6), 2)], 'bath': [('base', range(1, 6), 0), ('curl', range(1, 6), 1)]}
async def main():
    url = 'file://' + os.path.abspath('dist/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            await pg.goto(url); await until("PK.ready()"); await pg.wait_for_timeout(800); await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(400); await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300); await ev("g.howto = false; g.voice = null; 1"); await pg.evaluate("() => {" + DRAW + "}")
            have = [s for s in ('bed', 'bath') if (not SC or s in SC) and await ev(f"L.rub.ready('{s}')")]; check(have == (SC or have) and have, f'x{K}: its pictures are in: {have}')
            async def shot(name, blocks=True):
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png')
                if blocks: q = im.crop((17 * K, 15 * K, 623 * K, 345 * K)); check(q.resize((606, 330), Image.NEAREST).resize(q.size, Image.NEAREST).tobytes() == q.tobytes(), f'{name}: every grid pixel is one block')
            scr = lambda x, y: ((17 + x) * K, (15 + y) * K)
            for s in have:
                await ev(f"n.rub = null; L.rub.start('{s}', true); 1"); await pg.mouse.move(*scr(20, 320)); await pg.wait_for_timeout(1700)
                if s == 'bath':
                    await shot('bath_wine', False); await pg.mouse.click(*scr(300, 100)); await pg.wait_for_timeout(100); check(await ev("r.mode === 'wine'"), 'bath: a press beside the answer does nothing'); await pg.mouse.click(*scr(480, 294)); check(await until("r.mode === 'given'", 1), 'bath: one answer, the glass'); await pg.wait_for_timeout(900); await shot('bath_hold'); check(await until("r.mode === 'ask'", 5), 'bath: her foot comes up'); await pg.wait_for_timeout(1400)
                await shot(f'{s}_ask', False); await pg.mouse.click(*scr(300, 160)); check(await until("r.mode === 'zoom'", 1), f'{s}: a click goes to her'); await pg.wait_for_timeout(700); await shot(f'{s}_zoom', False); check(await until("r.mode === 'play'", 4), 'the close picture'); await pg.wait_for_timeout(250); await shot(f'{s}_play', False)
                spots = json.loads(await ev("JSON.stringify(r.spots)")); d = json.loads(await ev("JSON.stringify({spots: L.rub.view().def.spots, toes: L.rub.view().def.toes})"))
                # nothing gives a spot away
                same = await ev("(() => { const D = L.rub.view().def, A = r.spots.map(q => ({...q})), B = [...D.spots.slice(0, 2), D.toes[0]].map(q => ({...q, p: 0, done: false})); return [[40, 300], [300, 60]].concat(D.spots.map(q => [q.x + 30, q.y])).map(([x, y]) => window.__rubDiff({spots: A, x, y, press: 1}, {spots: B, x, y, press: 1}).n); })()"); check(all(v == 0 for v in same), f'{s}: the picture is the same wherever the spots are ({len(same)} places)')
                # the skin gives only on that sole, near his pointer
                for q in d['spots']:
                    o = json.dumps({'x': q['x'], 'y': q['y'], 'ax': q['x'] - 8, 'ay': q['y'] + 6}); r2 = await ev(f"window.__rubDiff({{...{o}, press: .031}}, {{...{o}, press: 1}})"); far = [a for a in r2['at'] if math.hypot(a[0] - q['x'], a[1] - q['y']) > 45]
                    other = sum(1 for x, y in r2['at'] if G[s].getpixel((x, y))[1 - q['f']] > G[s].getpixel((x, y))[q['f']]); check(r2['n'] > 300 and not far and other == 0, f"{s}: rubbing at {q['x']}, {q['y']}: {r2['n']} pixels give, all within 44, none on the other foot ({len(far)}, {other})")
                # her toes give one at a time (#647): only the one under his thumb, never its neighbour, never a drawn outline
                for pose, nums, y0 in TOED[s]:
                    M = Image.open(f'src/assets/scenes/placeholder/rub_{s}_toes.png').convert('RGB').crop((0, y0 * 330, 668, y0 * 330 + 330)); px = M.load(); tot = []
                    for num in nums:
                        a = [(x, y, px[x, y][1]) for y in range(330) for x in range(606) if px[x, y][0] == num * 20]; w = sum(c for *_, c in a); X, Y = round(sum(x * c for x, _, c in a) / w), round(sum(y * c for _, y, c in a) / w); near = min(a, key=lambda c: math.hypot(c[0] - X, c[1] - Y) - (c[2] > 200) * 9); X, Y = near[:2]
                        for ddx, ddy in ((8, 5), (-6, 8)):
                            o = json.dumps({'x': X, 'y': Y, 'ax': X - ddx, 'ay': Y - ddy, 'feet': pose, 'ring': -60}); r2 = await ev(f"window.__rubDiff({{...{o}, press: .029, ra: 0}}, {{...{o}, press: 1}})"); at = r2['at']; tot.append((num, len(at), [c for c in at if px[c[0], c[1]][0] != num * 20 or px[c[0], c[1]][1] == 0 or math.hypot(c[0] - X, c[1] - Y) > 31]))
                    check(not any(t[2] for t in tot) and all(t[1] > 60 for t in tot), f'{s} {pose}: each toe gives alone, its neighbours and every outline stay ({[(t[0], t[1], len(t[2])) for t in tot]})')
                # the ring
                ring = "(() => { const c = document.getElementById('teaseArea').getContext('2d').getImageData(17, 15, 606, 330).data; let k = 0; const X = Math.round(r.x), Y = Math.round(r.y); for (let y = Math.max(0, Y - 22); y < Math.min(330, Y + 22); y++) for (let x = Math.max(0, X - 22); x < Math.min(606, X + 22); x++) { const i = (y * 606 + x) * 4; if (c[i] === 0xee && c[i + 1] === 0x66 && c[i + 2] === 0x88) k++; } return k; })()"
                cold = max(d['spots'], key=lambda q: min(math.hypot(q['x'] - a['x'], q['y'] - a['y']) for a in spots)); lit = 0; await pg.mouse.move(*scr(cold['x'], cold['y'])); await pg.mouse.down()
                for i in range(50): await pg.mouse.move(*scr(cold['x'] + 5 * math.cos(i * .5), cold['y'] + 5 * math.sin(i * .5))); lit = max(lit, await ev(ring))
                check(lit == 0, f'{s}: no pink away from a sore spot'); await pg.mouse.up()
                # the frame rate, rubbing: the hand moves by itself in the page
                await ev("r.react = null; r.tick = 0; r.spots.forEach(q => { q.p = 0; }); 1"); q = spots[0]; await pg.mouse.move(*scr(q['x'], q['y'])); await pg.mouse.down()
                fps = await pg.evaluate("""([X, Y]) => new Promise(res => { const L = window.__lootnight, c = document.getElementById('teaseArea'), b = c.getBoundingClientRect(), k = b.width / 640; let n = 0, t0 = 0, w = 0, l = 0, a = 0; const f = t => { a += .3; const r = L.rub.now(); r.spots.forEach(q => { q.p = Math.min(q.p, .5); }); c.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, buttons: 1, clientX: b.left + (17 + X + 7 * Math.cos(a)) * k, clientY: b.top + (15 + Y + 7 * Math.sin(a)) * k })); if (!t0) t0 = t; else { n++; w = Math.max(w, t - l); } l = t; if (t - t0 > 3000) res([n / ((t - t0) / 1000), w, r.press]); else requestAnimationFrame(f); }; requestAnimationFrame(f); })""", [q['x'], q['y']]); draw = await ev("(() => { const v = L.rub.view(), t = performance.now(); for (let i = 0; i < 40; i++) PK.massage(v); return (performance.now() - t) / 40; })()"); check(fps[0] > (50 if K == 2 else 20) and fps[2] > .8, f'{s}: rubbing at {fps[0]:.0f} frames a second, the longest {fps[1]:.0f} ms; the picture takes {draw:.1f} ms'); check(await ev(ring) > 60, f'{s}: on a sore spot the pink ring fills'); await shot(f'{s}_rub', False); await pg.mouse.up()
                # all three, by hand
                seen = []
                for _ in range(3):
                    await until("!r.react", 4); q = json.loads(await ev("JSON.stringify(r.spots.find(q => !q.done))")); await pg.mouse.move(*scr(q['x'], q['y'])); await pg.mouse.down(); i = 0
                    while i < 700 and not await ev("r.react === 'release'"): i += 1; await pg.mouse.move(*scr(q['x'] + 6 * math.cos(i * .45), q['y'] + 6 * math.sin(i * .45))); await pg.wait_for_timeout(8)
                    seen.append(await ev("r.react === 'release'")); await pg.wait_for_timeout(250); await shot(f"{s}_free{len(seen)}", False); await pg.mouse.up()
                check(all(seen), f'{s}: three sore spots let go'); check(await until("r.mode === 'peak' && r.t > 1.2", 5), f'{s}: the long stretch'); await shot(f'{s}_stretch', False); check(await until("r.mode === 'drift'", 6), 'her last word'); await pg.wait_for_timeout(900); await shot(f'{s}_last', False); check(await until("r.mode === 'end'", 10), 'the end'); await shot(f'{s}_end', False); check(await until("!r", 6) and await ev("getComputedStyle(document.getElementById('teaseArea')).display === 'none'"), f'{s}: back at the desk by itself')
                await ev(f"L.rub.start('{s}', true); L.rub.now().mode = 'play'; 1"); await pg.wait_for_timeout(500); await pg.keyboard.press('Escape'); check(await until("!r && !g.paused", 2), f'{s}: Esc goes back, not into the pause')
                for k, js in (('ow', "r.react = 'ow'; r.rt = .1"), ('tickle', "r.react = 'tickle'; r.rt = .2"), ('cushion' if s == 'bed' else 'foam', "r.react = 'tickle'; r.rt = .6; " + ('r.cush = .4' if s == 'bed' else 'r.splat = .5'))): await ev(f"n.rub = null; L.rub.start('{s}', true); 1"); await ev("r.mode = 'play'; r.lt = 0; 1"); await pg.wait_for_timeout(700); await ev(js + "; 1"); await pg.wait_for_timeout(120); await shot(f'{s}_{k}', False)
                await ev("n.rub = null; 1")
            check(not errs, 'no errors ' + str(errs[:2])); await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED: ' + '; '.join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
