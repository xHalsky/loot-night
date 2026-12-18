# The bag's class dim (#435) in Chrome, at x2 and x3. A fixture bag (every class's gear, rarities up to legendary, a ring, boots, a
# trinket, an unidentified helm, a map, a feather, a locked item, a fresh item, upgrades with their ▲), the dungeon's bag and the
# town's Inventory tab, each hero selected in turn:
#  - a cell is dimmed exactly when the real mouse over it brings the red ring, and exactly for the other classes' class gear;
#  - against the same cell with a hero who can wear it, a dimmed cell differs only by void pixels, only inside the rarity frame,
#    only at the pattern's '#' (tiled from the cell's top left), never on the frame's four inner corners; its ▲ and lock pixels,
#    its frame and the fresh outline are the same (drawn over the dim at full strength);
#  - every grid pixel of the bag is a flat k x k block, in Moonwell 32;
#  - the Town tab's bag never dims; changing hero changes the dim on the next frame;
#  - gear's hint (a fresh Monday, its item made another class's): the gold outline round the dimmed cell is on the coach canvas,
#    over the panel, every pixel of it gold in the screenshot.
# Run after `npm run build`.
import asyncio, os, io, time, json
from PIL import Image
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
PAL = ["#0a0814", "#1e1a3e", "#263160", "#2d4e80", "#39719d", "#5398b5", "#81c1c8", "#092334", "#113c44", "#135a54", "#3f7960", "#749970", "#aebb89", "#241939", "#452750", "#6b3b62", "#925673", "#b87a83", "#d9a69c", "#241c2e", "#452c3d", "#6a4240", "#8a614d", "#aa8667", "#c7b18c", "#f2efdc", "#852e30", "#c16229", "#f1a934", "#fae299", "#d23c5a", "#8b5ad6"]
PALSET = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in PAL}
VOID = (10, 8, 20); CRIMSON = (210, 60, 90)
UP = [(2 + i, 2 + j) for j, r in enumerate(['..g..', '.ggg.', 'ggggg']) for i, ch in enumerate(r) if ch != '.']
LOCK = [(2 + i, 14 + j) for j, r in enumerate(['.3.', '3.3', '222', '222']) for i, ch in enumerate(r) if ch != '.']
src = open('test/scripts/classdim_stills.py').read()
BAG = src.split('BAG = """')[1].split('"""')[0]
fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what); (None if ok else fails.append(what))
PATTERN = None

async def grid(pg):   # the side panel's own canvas, grid px: {(x, y): rgb}
    d = await pg.evaluate("()=>{const c=document.getElementById('spArea'); return [c.width, c.height, Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)]}")
    w, h, a = d; return w, h, [tuple(a[i:i + 3]) for i in range(0, len(a), 4)]
def cell_px(G, x, y):
    w, h, a = G; return {(i, j): a[(y + j) * w + x + i] for j in range(21) for i in range(21)}
def frame_or_corner(i, j): return i in (0, 20) or j in (0, 20) or (i in (1, 19) and j in (1, 19))

async def bag_checks(pg, ev, k, where, cellxy):
    heroes = await ev("g.heroes.map(h=>h.id)")
    bag = json.loads(await ev("JSON.stringify(g.bag.map(e=>({id:e.id, kind:e.kind, cls:e.item?e.item.cls||null:null, lock:!!(e.item&&e.item.locked)})))"))
    sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/140]}")
    per = {}
    for hi, hid in enumerate(heroes):
        await ev(f"n.heroTab={hi}; 0"); await pg.mouse.move(2, 2); await pg.wait_for_timeout(150)
        per[hid] = await grid(pg)
        im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); px = im.load()
        notflat = offpal = 0
        for kk in range(len(bag)):
            x, y = cellxy(kk)
            for j in range(-1, 22):
                for i in range(-1, 22):
                    X, Y = round(sp[0] + (x + i) * sp[2]), round(sp[1] + (y + j) * sp[2])
                    c = px[X, Y]
                    if any(px[X + a, Y + b] != c for a in range(k) for b in range(k)): notflat += 1
                    if c not in PALSET: offpal += 1
        check(notflat == 0 and offpal == 0, f'x{k} {where}, {hid} selected: the bag is flat {k}x{k} blocks, Moonwell 32 only ({notflat} not flat, {offpal} off the palette)')
        # hover each cell with the real mouse: the red ring exactly on the dimmed ones
        agree = 0
        for kk, e in enumerate(bag):
            x, y = cellxy(kk)
            await pg.mouse.move(sp[0] + (x + 10) * sp[2], sp[1] + (y + 10) * sp[2]); await pg.wait_for_timeout(70)
            G = await grid(pg); ring = sum(1 for i in range(-1, 22) for j in (-1, 21) if G[2][(y + j) * G[0] + x + i] == CRIMSON)
            want = e['kind'] == 'item' and e['cls'] is not None and e['cls'] != hid
            if (ring >= 20) == want: agree += 1
            else: print(f'   cell {kk} {e}: ring {ring} px, misfit {want}')
        await pg.mouse.move(2, 2); await pg.wait_for_timeout(100)
        check(agree == len(bag), f'x{k} {where}, {hid}: the red ring on hover = a misfit, every cell ({agree} of {len(bag)})')
    # each cell dimmed (for a hero who can't wear it) against the same cell undimmed (one who can)
    bad = dims = 0; shown = set()
    for kk, e in enumerate(bag):
        x, y = cellxy(kk)
        ref_h = e['cls'] or heroes[0]; ref = cell_px(per[ref_h], x, y)
        for hid in heroes:
            c = cell_px(per[hid], x, y)
            diff = [(i, j) for (i, j), v in c.items() if v != ref[(i, j)]]
            want = e['kind'] == 'item' and e['cls'] is not None and e['cls'] != hid
            if not want:
                if diff: bad += 1; print(f'   {where} cell {kk} with {hid}: {len(diff)} px differ, should be clear')
                continue
            dims += 1; shown.add(kk)
            pat = lambda i, j: PATTERN[j % len(PATTERN)][i % len(PATTERN[0])] == '#'
            wrong = [(i, j) for (i, j) in diff if frame_or_corner(i, j) or not pat(i, j) or c[(i, j)] != VOID or (i, j) in UP or (e['lock'] and (i, j) in LOCK)]
            if wrong or not diff: bad += 1; print(f'   {where} cell {kk} with {hid}: {len(diff)} px dimmed, {len(wrong)} where they must not be {wrong[:4]}')
    check(bad == 0 and dims > 0, f'x{k} {where}: {dims} dimmed cells differ from their clear selves only by void at the pattern inside the frame; frame, corners, ▲, lock and the fresh outline untouched')
    return per

async def run(p, k):
    global PATTERN
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
    PATTERN = await ev("L.tut.T.CLASS_DIM_PATTERN")
    check(isinstance(PATTERN, list) and len(PATTERN) > 0, f"the pattern from tuning.ts: {PATTERN}")
    await ev(BAG); await ev("n.fresh.push({id:'k2',t:1e9}); n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; 0")
    check(await ev("g.bag.filter(e=>e.item&&e.item.locked).length") == 1 and await ev("g.bag.filter(e=>e.kind!=='item').length") == 2, 'the fixture: a locked item, a map and a feather')
    # the town: Inventory tab (bag at y 126 under the tabs), and the Town tab (bag at y 134)
    await ev("n.townTab='inventory'; 0"); await pg.wait_for_timeout(200)
    await bag_checks(pg, ev, k, 'Inventory tab', lambda kk: (6 + (kk % 6) * 22, 126 + (kk // 6) * 22))
    await ev("n.townTab='town'; 0")
    same = True
    G0 = None
    for hi in range(4):
        await ev(f"n.heroTab={hi}; 0"); await pg.wait_for_timeout(120); G = await grid(pg)
        if G0 and G[2] != G0[2]: same = False
        G0 = G
    check(same, f'x{k} the Town tab: its bag looks the same whoever is selected (never dims)')
    # the dungeon
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
    await ev("n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; n.fresh.push({id:'k2',t:1e9}); 0")
    await bag_checks(pg, ev, k, 'dungeon', lambda kk: (6 + (kk % 6) * 22, 126 + (kk // 6) * 22))
    # changing hero: the next frame
    await ev("n.heroTab=0; 0"); await pg.wait_for_timeout(150); a = (await grid(pg))[2]
    await ev("n.heroTab=1; 0"); await pg.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"); b2 = (await grid(pg))[2]
    check(a != b2, f'x{k}: changing hero changes the dim at once (two frames)')
    check(not errs, f'x{k}: no page errors {errs[:2]}')
    await b.close()

async def hint(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnTutorials = true'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1700)
    await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
    dropped = False; t0 = time.time(); got = None
    WEAPON = "(() => { const id = L.loot.drop(0, 230), l = n.floorLoot.find(x => x.entry.id === id); l.entry.item.slot = 'weapon'; l.entry.item.cls = 'mage'; l.entry.item.identified = true; return id; })()"
    while time.time() - t0 < 120:   # O2 (#458): the steps of a fresh Monday, each done as a player would
        c = await ev("L.tut.cur()")
        if c and c['kind'] != 'do': await pg.keyboard.press('Enter')
        elif c and c['id'] == 'portal': await pg.evaluate(GO, 'portal')
        elif c and c['id'] == 'skills' and c['t'] > 0.5: await pg.keyboard.press('1')
        if not dropped and await ev("L.tut.banked('skills') && n.phase === 'battle'"):
            dropped = True; await ev("n.enemies.forEach(e => { e.hp = 0; }); 0"); await pg.wait_for_timeout(400); await ev(WEAPON)
        if c and c['id'] == 'loot' and c['t'] > 0.5:
            d = await ev(f"(L.tut.hits().live.find(x => x.act === 'lootTake' && x.arg === '{c['arg']}') || null)")
            if d: await pg.mouse.click(*(await pg.evaluate("h=>{const e=document.getElementById('rpgArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/334*e.width, e.top+(h.y+h.h/2)/232*e.height]}", d)))
        if c and c['id'] == 'gear': got = c; break
        await pg.wait_for_timeout(200)
    check(got is not None, "a fresh Monday reaches gear's step on a mage's weapon")
    if got:
        await pg.wait_for_timeout(400)
        kk = await ev(f"g.bag.findIndex(e=>e.id==='{got['arg']}')"); x, y = 6 + (kk % 6) * 22, 126 + (kk // 6) * 22
        G = await grid(pg); dimmed = sum(1 for j in range(1, 20) for i in range(1, 20) if G[2][(y + j) * G[0] + x + i] == VOID)
        order = await pg.evaluate("()=>{const z=id=>{const e=document.getElementById(id), s=getComputedStyle(e); return [s.position, Number(s.zIndex), s.display]}; return [z('coachArea'), z('spArea')]}")
        tg = await ev("L.tut.arrow().target")
        im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); px = im.load()
        cb = await pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width/640]}")
        X0, Y0, X1, Y1 = tg[0] - 3, tg[1] - 3, tg[0] + tg[2] + 2, tg[1] + tg[3] + 2   # #473: the 1 px outline, STEP_PAD + 1 off the cell (its four corners are rounded off by the round pad: about 14 of the ring's pixels are not outline)
        ring = [(i, Y0) for i in range(X0, X1 + 1)] + [(i, Y1) for i in range(X0, X1 + 1)] + [(X0, j) for j in range(Y0, Y1 + 1)] + [(X1, j) for j in range(Y0, Y1 + 1)]
        gold = sum(1 for (gx, gy) in ring if px[round(cb[0] + (gx + 0.5) * cb[2]), round(cb[1] + (gy + 0.5) * cb[2])] == (241, 169, 52))
        check(order[0][2] == 'block' and order[0][1] > order[1][1], f"the step's coach canvas is shown, stacked over the panel (z {order[0][1]} over {order[1][1]})")
        check(dimmed >= 100 and gold >= 0.8 * len(ring), f"gear's step: the class-dimmed cell shows through its cut-out ({dimmed} void px inside), its gold outline round it ({gold} of {len(ring)} px)")
        os.makedirs('test/shots/classdim', exist_ok=True); im.crop((int(cb[0] + (X0 - 30) * cb[2]), int(cb[1] + (Y0 - 30) * cb[2]), int(cb[0] + (X1 + 30) * cb[2]), int(cb[1] + (Y1 + 30) * cb[2]))).save('test/shots/classdim/step_over_dim_x2.png')
    check(not errs, f'hint: no page errors {errs[:2]}')
    await b.close()

async def main():
    async with async_playwright() as p:
        for k in (2, 3): await run(p, k)
        await hint(p)
    print(f'{len(fails)} failed' if fails else 'classdim.py: all ok')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
