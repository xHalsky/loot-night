# The phone's unread dot in Chrome (#388, 0.273.0): her pink on the Messages icon and on her row when any unread text is hers, gold
# for the boys' alone, none when everything is read or for Shop and Home; opening a chat clears its row; a reload keeps the state
# true. The dot is a flat 7 px dot in a 1 px void ring (9 x 9), no number, whole pixels at x2 and x3. Stills: test/shots/unread_*.png.
# Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a[0]; if (a[1]!=null) e.dataset.arg=a[1]; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.apt.lastVisitEnd=1e9; n.visit.nextAt=1e9; 0"
HER = "g.herThread=[{s:'l',text:'dinner was nice',night:-1,day:0,clock:1300},{s:'r',text:'it was',night:-1,day:0,clock:1302}]; g.herSeen=2; 0"
BOYS = "g.boysThread=[{s:'l',text:'Billy: ready?',night:0,day:3,clock:1200}]; g.boysSeen=1; 0"
# the phone's pixels (canvas) around the dot: its colours, shape, bounding boxes
SCAN = """([x0, y0, x1, y1]) => { const c = document.getElementById('phHand'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, at = (x, y) => { const i = (y * c.width + x) * 4; return [d[i], d[i+1], d[i+2]]; };
  const cnt = {}; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = at(x, y).join(','); cnt[k] = (cnt[k] || 0) + 1; }
  return { w: c.width, h: c.height, cnt, at: Object.fromEntries([[ 'p', at(x0, y0) ]]) } }"""
VOID = '10,8,20'
async def boot(b, k):
    cx = await b.new_context(viewport={'width': 640 * k, 'height': 360 * k}); pg = await cx.new_page()
    pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
    await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, ['newGame']); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose']); await pg.evaluate(EV, QUIET)
    return cx, pg
async def phone_up(pg):
    await pg.evaluate(EV, "n.phoneDown = 0; n.preMenu = 'phone'; n.phApp = 'home'; n.phUp = performance.now(); 0"); await pg.wait_for_timeout(450)
async def dot(pg):
    """The dot on the Messages icon: where the pink / gold fill is (box and count), and the ring of void around it."""
    return await pg.evaluate("""() => { const c = document.getElementById('phHand'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const out = { pink: [], gold: [], ring: 0 }; const col = (x, y) => { const i = (y * c.width + x) * 4; return d[i] + ',' + d[i+1] + ',' + d[i+2]; };
      const P = '217,166,156', G = '241,169,52';
      for (let y = 70; y < 90; y++) for (let x = 34; x < 50; x++) { const k = col(x, y); if (k === P) out.pink.push([x, y]); else if (k === G) out.gold.push([x, y]); }
      const box = a => a.length ? [Math.min(...a.map(p => p[0])), Math.min(...a.map(p => p[1])), Math.max(...a.map(p => p[0])), Math.max(...a.map(p => p[1])), a.length] : null;
      return { pink: box(out.pink), gold: box(out.gold), w: c.width, scale: c.getBoundingClientRect().width / c.width } }""")

RING = ['..xxxxx..', '.xxxxxxx.', 'xxxxxxxxx', 'xxxxxxxxx', 'xxxxxxxxx', 'xxxxxxxxx', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..']
FILL = ['..xxx..', '.xxxxx.', 'xxxxxxx', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..']
PINK, GOLD = (217, 166, 156), (241, 169, 52)
ICON = (38, 75)       # the Messages icon's dot: its ring's top left in the phone canvas (the screen's origin is 7, 6)
ROW = [(103, 66), (103, 100)]   # the Messages list: each row's dot (rows 34 px apart)
async def shot(pg, path):   # the phone in the frame, whole (a clip of the page)
    r = await pg.evaluate("()=>{const b=document.getElementById('phHand').getBoundingClientRect(); return {x: Math.floor(b.left), y: Math.floor(b.top), width: Math.ceil(b.width), height: Math.ceil(b.height)}}")
    await pg.screenshot(path=path, clip=r)
async def pixels(pg):
    return await pg.evaluate("""() => { const c = document.getElementById('phHand'), g = c.getContext('2d').getImageData(0, 0, c.width, c.height); return { w: c.width, h: c.height, d: Array.from(g.data) } }""")
def shape_ok(px, at, colour):
    """The 9 x 9 at `at` is the ring (void) with its 7 x 7 fill inside, the corners outside it untouched by the dot."""
    w = px['w']; col = lambda x, y: tuple(px['d'][(y * w + x) * 4:(y * w + x) * 4 + 3])
    for j in range(9):
        for i in range(9):
            if RING[j][i] == 'x':
                inside = 1 <= i <= 7 and 1 <= j <= 7 and FILL[j - 1][i - 1] == 'x'
                want = colour if inside else (10, 8, 20)
                if col(at[0] + i, at[1] + j) != want: return False
    return True
async def flat(pg, k, at, colour):
    """In the page screenshot, each phone pixel of the dot is one flat k' x k' block (k' whole): the scale is whole, the colour exact."""
    import io
    from PIL import Image
    r = await pg.evaluate("()=>{const c=document.getElementById('phHand'), b=c.getBoundingClientRect(); return [b.left, b.top, b.width / c.width]}")
    s = r[2]
    if abs(s - round(s)) > 1e-6: return f'scale {s}'
    s = int(round(s)); im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
    for j in range(9):
        for i in range(9):
            if RING[j][i] != 'x': continue
            inside = 1 <= i <= 7 and 1 <= j <= 7 and FILL[j - 1][i - 1] == 'x'; want = colour if inside else (10, 8, 20)
            x0, y0 = round(r[0] + (at[0] + i) * s), round(r[1] + (at[1] + j) * s)
            for dy in range(s):
                for dx in range(s):
                    if im.getpixel((x0 + dx, y0 + dy)) != want: return f'({i},{j}) not flat: {im.getpixel((x0 + dx, y0 + dy))} vs {want}'
    return True

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            cx, pg = await boot(b, k); ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
            await ev("g.timeScale = 0; 0"); await ev(HER); await ev(BOYS); await phone_up(pg)
            base = await pixels(pg)
            check(not shape_ok(base, ICON, PINK) and not shape_ok(base, ICON, GOLD), f'x{k}: everything read: no dot on the Messages icon')
            # her text alone: pink; the pixels that changed are only the dot's
            await ev("g.herThread.push({s:'l',text:'where are you',night:0,day:3,clock:1210}); 0"); await pg.wait_for_timeout(300)
            her = await pixels(pg)
            check(shape_ok(her, ICON, PINK), f'x{k}: her unread text: a pink dot, 7 px in a 1 px void ring, no number')
            w = base['w']; diff = [(i // 4 % w, i // 4 // w) for i in range(0, len(base['d']), 4) if base['d'][i:i + 3] != her['d'][i:i + 3]]
            check(diff and all(ICON[0] <= x < ICON[0] + 9 and ICON[1] <= y < ICON[1] + 9 for x, y in diff), f'x{k}: only the dot changed: Shop and Home have none ({len(diff)} px, all in its 9 x 9)')
            check(await flat(pg, k, ICON, PINK) is True, f'x{k}: whole pixels, flat in the frame ({await flat(pg, k, ICON, PINK)})')
            await shot(pg, f'test/shots/unread_x{k}_home_her.png')
            # the boys' alone: gold
            await ev(HER); await ev("g.boysThread.push({s:'l',text:'Mike: yo',night:0,day:3,clock:1211}); 0"); await pg.wait_for_timeout(300)
            boys = await pixels(pg)
            check(shape_ok(boys, ICON, GOLD) and not shape_ok(boys, ICON, PINK), f"x{k}: the boys' text alone: gold")
            check(await flat(pg, k, ICON, GOLD) is True, f'x{k}: gold: whole pixels, flat ({await flat(pg, k, ICON, GOLD)})')
            await shot(pg, f'test/shots/unread_x{k}_home_boys.png')
            # both: hers wins
            await ev("g.herThread.push({s:'l',text:'where are you',night:0,day:3,clock:1212}); 0"); await pg.wait_for_timeout(300)
            check(shape_ok(await pixels(pg), ICON, PINK), f"x{k}: hers and the boys': pink")
            # the Messages list: her row pink, the boys' row gold
            await ev("n.phApp = 'messages'; 0"); await pg.wait_for_timeout(300)
            px = await pixels(pg)
            check(shape_ok(px, ROW[0], PINK) and shape_ok(px, ROW[1], GOLD), f"x{k}: Messages: her row a pink dot, the boys' row a gold one")
            check(await flat(pg, k, ROW[0], PINK) is True and await flat(pg, k, ROW[1], GOLD) is True, f'x{k}: the rows\' dots are flat whole pixels')
            await shot(pg, f'test/shots/unread_x{k}_messages.png')
            # reading: opening her chat clears her row (and, with the boys' still unread, the icon goes gold); opening theirs clears theirs
            await go('phApp', 'babe'); await pg.wait_for_timeout(200); await go('phApp', 'messages'); await pg.wait_for_timeout(300)
            px = await pixels(pg)
            check(not shape_ok(px, ROW[0], PINK) and shape_ok(px, ROW[1], GOLD), f"x{k}: her chat opened: her row's dot is gone, the boys' stays")
            await go('phApp', 'home'); await pg.wait_for_timeout(300)
            check(shape_ok(await pixels(pg), ICON, GOLD), f"x{k}: the icon follows: gold now (the boys' alone)")
            await go('phApp', 'boys'); await pg.wait_for_timeout(200); await go('phApp', 'home'); await pg.wait_for_timeout(300)
            px = await pixels(pg)
            check(not shape_ok(px, ICON, GOLD) and not shape_ok(px, ICON, PINK), f"x{k}: the boys' chat opened: no dot")
            # a reload keeps it true: the saved game holds both seen marks, and the new text after is still unread
            await ev("g.boysThread.push({s:'l',text:'Lance: ok',night:0,day:3,clock:1220}); L.save && L.save(); 0")
            sv = await pg.evaluate("()=>{const k = Object.keys(localStorage).find(k => /save/i.test(k) && k !== 'lootnight.prefs'); const o = k ? JSON.parse(localStorage.getItem(k)) : null; return o ? { k, her: o.herSeen, boys: o.boysSeen, nb: (o.boysThread || []).length } : null}")
            check(sv is not None and sv['boys'] == 2 and sv['her'] == 3 and sv['nb'] == 3, f'x{k}: the save holds both seen marks and the boys\' thread, one text unread ({sv})')
            await pg.reload(); await pg.wait_for_timeout(900); await pg.evaluate(GO, ['dbgCarryOn']); await pg.wait_for_timeout(600)   # the saved game loads
            st = await pg.evaluate("()=>{const g = window.__lootnight.S.g; return [g.herSeen, g.boysSeen, (g.herThread || []).length, (g.boysThread || []).length]}")
            check(st == [3, 2, 3, 3], f'x{k}: after a reload the marks and threads are as saved, so the boys\' last text is still unread ({st})')
            check(not pg.errs, f'x{k}: no page errors {pg.errs}')
            await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
