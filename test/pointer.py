# The in-game pointer (P1; claude/loot-night-pointer-handoff.md): with the real mouse, the hotspot over a known target in each
# zone shows the right pointer and state, at k 2 (1280 x 720) and k 3 (1920 x 1080), and the OS cursor never shows inside the
# frame (the computed cursor under the hotspot is none, or one of the CSS cursors kept as built). Then "system" brings the
# pointers from before P1 back. A contact sheet of every pointer and state at x3 and a crossing of the monitor's edge both ways
# (stills and a GIF) go to test/shots/pointer_*.
import asyncio, os, io, base64
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def run(b, W, H, k, sheet=False):
    pg = await b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
    await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
    vp = await pg.evaluate("()=>{const r=document.getElementById('viewport').getBoundingClientRect(); return [r.left, r.top, r.width]}")
    K = vp[2] / 640
    check(abs(K - k) < 1e-6, f'k {k} at {W} x {H}')
    page = lambda fx, fy: (vp[0] + fx * K, vp[1] + fy * K)
    async def at(fx, fy, wait=90):
        x, y = page(fx, fy); await pg.mouse.move(x, y); await pg.wait_for_timeout(wait)
        q = await ev("L.pointer.info()")
        css = await pg.evaluate(f"()=>{{const e=document.elementFromPoint({x},{y}); return e ? getComputedStyle(e).cursor : ''}}")
        return q, css, (x, y)
    def os_free(q, css, label):   # no OS cursor: our sprite (computed none) or a CSS cursor kept as built (native)
        ok = (q['world'] in ('game', 'aoj', 'win') and css == 'none' and q['shown']) or (q['world'] == 'native' and css.startswith('url(')) or (q['world'] == 'hide' and css == 'none')
        check(ok, f'k{k} {label}: no OS cursor ({q["world"]}, cursor {css[:24]})')
    def hot(q, xy, hx, hy, label):
        bx = q['box']['x'] + hx * k; by = q['box']['y'] + hy * k
        check(abs(bx - round(xy[0])) <= 0.5 and abs(by - round(xy[1])) <= 0.5, f'k{k} {label}: the hotspot sits on the pointer ({bx}, {by} vs {xy[0]:.0f}, {xy[1]:.0f})')

    # the title: outside the fiction, the game's pointer
    q, css, xy = await at(320, 300)
    check(q['world'] == 'game' and q['sprite'].startswith('arrow'), f'k{k} the title: the game\'s arrow ({q["sprite"]})'); os_free(q, css, 'title'); hot(q, xy, 1, 1, 'title arrow')
    check(not q['offPalette'], f'k{k} every colour in its palette {q["offPalette"]}; the shade is {q["shade"]}')

    # a new night: the launch holds it (Let's go not pressed yet)
    await go('newGame'); await pg.wait_for_timeout(1200)
    check(await ev("!!g.voice"), f'k{k} the launch holds the night')
    await pg.wait_for_timeout(300)
    drink = await ev("(L.pointer.hits().desk||[]).find(h=>h.act==='openMonster') || null")
    check(drink is not None, f'k{k} the Drink button is on the desk')
    q, css, xy = await at(148 + drink['x'] + drink['w'] / 2, drink['y'] + drink['h'] / 2) if drink else await at(148 + 250, 320)
    check(q['state'] == 'nope', f'k{k} before Let\'s go, over the Drink button: "not now" ({q["state"]} {q["sprite"]})')
    await pg.mouse.click(*xy); await pg.wait_for_timeout(60)
    q = await ev("L.pointer.info()")
    check(q['state'] == 'nope' and q['sprite'] == 'arrow noentry', f'k{k} a click refused before Let\'s go: arrow + no-entry ({q["sprite"]})')
    kb = page(148 + 250, 330); await pg.mouse.move(*kb); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(60)
    q1 = await ev("L.pointer.info()")
    await pg.wait_for_timeout(700); await pg.mouse.move(kb[0] + 1, kb[1]); await pg.wait_for_timeout(90)
    q2 = await ev("L.pointer.info()")
    print('     (a click on the keyboard before Let\'s go:', q1['state'], 'then', q2['state'], ')')
    check(q2['state'] != 'nope', f'k{k} ...the "not now" of a refused click lets go after 0.6 s ({q2["state"]})')

    await go('skipIntro'); await pg.wait_for_timeout(300); await go('howtoClose')
    await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; 0")
    await go('portal'); await pg.wait_for_timeout(2500)
    await ev("g.timeScale = 0.05; 0")

    # the desk, her panel, the webcam
    q, css, xy = await at(148 + 250, 330); check(q['world'] == 'game' and q['state'] == 'point', f'k{k} the desk: the game\'s arrow ({q["world"]} {q["state"]})'); os_free(q, css, 'desk')
    q, css, xy = await at(74, 300); check(q['world'] == 'game', f'k{k} her panel: the game\'s pointer ({q["world"]})'); os_free(q, css, 'her panel')
    q, css, xy = await at(74, 60); check(q['world'] == 'game', f'k{k} the webcam: the game\'s pointer when not looking at her ({q["world"]})'); os_free(q, css, 'webcam')

    # the battle area: the sword; a hero: the sword's "can click"; dragging him: the gauntlet fist
    q, css, xy = await at(157 + 200, 8 + 60)
    check(q['world'] == 'aoj' and q['sprite'].startswith('sword'), f'k{k} the battle area: the sword ({q["sprite"]})'); os_free(q, css, 'battle'); hot(q, xy, 1, 1, 'sword')
    hero = await ev("L.pointer.hits().live.find(h=>h.act==='hero') || null")
    check(hero is not None, f'k{k} a hero on the battle area')
    if hero:
        q, css, xy = await at(157 + hero['x'] + hero['w'] / 2, 8 + hero['y'] + hero['h'] / 2)
        check(q['world'] == 'aoj' and q['sprite'] == 'gauntletOpen', f'k{k} over a hero: the open gauntlet, "can grab" ({q["sprite"]}, {q["state"]})')
        await pg.mouse.down(); await pg.mouse.move(xy[0] + 6 * k, xy[1]); await pg.wait_for_timeout(90)
        q = await ev("L.pointer.info()")
        check(q['world'] == 'aoj' and q['sprite'] == 'gauntlet', f'k{k} dragging a hero: the gauntlet fist ({q["sprite"]})')
        await pg.mouse.up(); await pg.wait_for_timeout(90)

    # a skill well while Hands busy: "not now"
    well = await ev("L.pointer.hits().live.find(h=>h.act==='ability' && h.arg==='0,1') || null")
    if well:
        await ev("n.action='drink'; 0")
        q, css, xy = await at(157 + well['x'] + 4, 8 + well['y'] + 4)
        check(q['state'] == 'nope' and 'noentry' in q['sprite'], f'k{k} a skill while Hands busy: sword + no-entry ({q["sprite"]})')
        await ev("n.action='none'; 0")

    # loot on the floor: the open gauntlet (you pick it up)
    await ev("g.timeScale = 1; 0"); await go('dbgEpic'); await pg.wait_for_timeout(600); await ev("g.timeScale = 0; 0"); await pg.wait_for_timeout(200)
    drop = await ev("L.pointer.hits().live.find(h=>h.act==='lootTake') || null")
    check(drop is not None, f'k{k} a drop on the floor')
    if drop:
        q, css, xy = await at(157 + drop['x'] + drop['w'] / 2, 8 + drop['y'] + drop['h'] / 2)   # the sweep (#505): the middle of its click area
        check(q['world'] == 'aoj' and q['sprite'] == 'gauntletOpen', f'k{k} over loot on the floor: the open gauntlet ({q["sprite"]})')
    await ev("g.timeScale = 0.05; 0")

    # the side panel: a bag item, and dragging it
    await ev("(()=>{const it=L.genItem(5); S.g.bag.push({kind:'item', id: it.id, item: it})})(), 0"); await pg.wait_for_timeout(300)
    cell = await ev("L.pointer.hits().panel.find(h=>h.act==='bagCell') || null")
    check(cell is not None, f'k{k} a bag item in the panel')
    if cell:
        q, css, xy = await at(157 + 334 + cell['x'] + cell['w'] / 2, 8 + cell['y'] + cell['h'] / 2)
        check(q['world'] == 'aoj' and q['sprite'] == 'gauntletOpen', f'k{k} over a bag item: the open gauntlet ({q["sprite"]})'); os_free(q, css, 'bag')
        await pg.mouse.down(); await pg.mouse.move(xy[0] - 40 * k, xy[1], steps=4); await pg.wait_for_timeout(120)
        q = await ev("L.pointer.info()")
        check(q['sprite'] == 'gauntlet', f'k{k} a bag item during a drag: the gauntlet fist ({q["sprite"]})')
        css = await pg.evaluate(f"()=>getComputedStyle(document.elementFromPoint({xy[0] - 40 * k},{xy[1]})).cursor")
        check(css == 'none', f'k{k} ...no OS cursor over the drag ghost ({css})')
        await pg.mouse.up(); await pg.wait_for_timeout(120)

    # the taskbar: Windows 98's arrow (a CSS cursor, as built)
    q, css, xy = await at(157 + 200, 248)
    check(q['world'] == 'win' and q['sprite'] == 'w_arrow' and q['shown'], f'k{k} the taskbar: Windows 98\'s own arrow ({q["sprite"]})'); os_free(q, css, 'taskbar')

    # a floor fade's dark beat: the sword with the hourglass
    await ev("g.timeScale = 0; n._ph = n.phase; n.phase = 'descend'; 0")
    q, css, xy = await at(157 + 220, 8 + 80)
    check(q['state'] == 'wait' and q['sprite'] == 'sword hourglass', f'k{k} the floor fade\'s dark beat: sword + hourglass ({q["sprite"]})')
    await ev("n.phase = n._ph; g.timeScale = 0.05; 0")

    # the alt-tab to Excel: the blackout waits everywhere; then Excel's report is Windows 98's
    await go('showExcel'); await pg.wait_for_timeout(30)
    if await ev("!!n.switching"):
        q, css, xy = await at(148 + 250, 330, 40)
        check(q['state'] == 'wait' and q['sprite'] == 'arrow hourglass', f'k{k} the alt-tab\'s blackout, on the desk: arrow + hourglass ({q["sprite"]})')
    await ev("g.timeScale = 1; 0")
    for _ in range(80):
        if await ev("n.monitor==='excel' && !n.switching"): break
        await pg.wait_for_timeout(50)
    await ev("g.timeScale = 0.05; 0")
    q, css, xy = await at(157 + 120, 8 + 120)
    check(q['world'] == 'win' and q['sprite'] == 'w_cell', f'k{k} Excel\'s report: Windows 98\'s cell cross ({q["sprite"]})'); os_free(q, css, 'Excel')
    q, css, xy = await at(148 + 250, 330)
    check(q['world'] == 'game', f'k{k} back on the desk from Excel: the game\'s arrow ({q["world"]})')
    await go('showRpg'); await ev("g.timeScale = 1; 0")
    for _ in range(80):
        if await ev("n.monitor==='rpg' && !n.switching"): break
        await pg.wait_for_timeout(50)

    # her window over the monitor (the lap sit's questions) and its pill
    await ev("g.timeScale = 1; 0"); await go('dbgLap')
    for _ in range(60):
        if await ev("!!n.lap && n.lap.stage==='ask'"): break
        await pg.wait_for_timeout(100)
    await ev("g.timeScale = 0; 0"); await pg.wait_for_timeout(200)
    pills = await ev("L.pointer.hits().ask")
    check(len(pills) > 0, f'k{k} her questions are up with their pills')
    if pills:
        p0 = pills[0]
        q, css, xy = await at(p0['x'] + p0['w'] / 2, p0['y'] + p0['h'] / 2)
        check(q['world'] == 'game' and q['state'] == 'click', f'k{k} her pill: the game\'s arrow, "can click" ({q["world"]} {q["state"]})'); os_free(q, css, 'her pill')
    # the window sits bottom center now (#379): over the monitor's lower part, the taskbar and the keyboard its body (not only its pills) is
    # real life, in the game's pointer, "can't click" (dead); sampled over its whole body, never the PC's arrow or the sword
    body = await ev("window.__lootnight.askBlock[0]")
    worlds = []
    for fy in range(int(body['y']) + 3, int(body['y'] + body['h']) - 2, 9):
        for fx in range(int(body['x']) + 4, int(body['x'] + body['w']) - 3, 14):
            q, css, xy = await at(fx, fy, 0); worlds.append(q['world'])
    check(worlds and all(w == 'game' for w in worlds), f'k{k} her window over the monitor, the taskbar and the keyboard: the game\'s pointer everywhere in its body ({len(worlds)} points, {sorted(set(worlds))})')
    await ev("n.lap = null; g.timeScale = 1; 0"); await pg.wait_for_timeout(200)

    # the edge of the monitor's picture, both ways: arrow, sword, arrow
    frames = []
    for i in range(18):
        fx = 150 + (i if i < 9 else 17 - i) * 2
        q, css, xy = await at(fx, 120, 60)
        frames.append((fx, q['world'], q['sprite']))
        if sheet: frames[-1] += (Image.open(io.BytesIO(await pg.screenshot(clip={'x': xy[0] - 30 * k, 'y': xy[1] - 16 * k, 'width': 60 * k, 'height': 40 * k}))),)
    worlds = [f[1] for f in frames]
    check(worlds[0] == 'game' and 'aoj' in worlds and worlds[-1] == 'game', f'k{k} across the monitor\'s edge and back: {" ".join(w[0] for w in worlds)}')
    if sheet:
        imgs = [f[3] for f in frames]
        imgs[0].save('test/shots/pointer_edge.gif', save_all=True, append_images=imgs[1:], duration=160, loop=0)
        strip = Image.new('RGB', (imgs[0].width * 6, imgs[0].height * 3)); [strip.paste(im, ((j % 6) * im.width, (j // 6) * im.height)) for j, im in enumerate(imgs)]
        strip.save('test/shots/pointer_edge.png')

    # system: the pointers from before P1, exactly
    await go('ptrToggle'); await pg.wait_for_timeout(60)
    q, css, xy = await at(157 + 200, 8 + 60)
    check(q['mode'] == 'system' and not q['shown'] and css != 'none', f'k{k} Pointer: system: no game sprite, the browser\'s cursor ({css})')
    await go('ptrToggle'); await pg.wait_for_timeout(60)
    q, css, xy = await at(157 + 200, 8 + 60)
    check(q['mode'] == 'game' and q['shown'], f'k{k} and back to game')
    check(not errs, f'k{k} no page errors {errs}')

    if sheet:
        data = await ev("L.pointer.sheet(3)")
        cw, ch = 130, 100
        out = Image.new('RGB', (cw * 7, ch * 3 + 20), (40, 40, 52)); d = ImageDraw.Draw(out)
        for i, s in enumerate(data):
            im = Image.open(io.BytesIO(base64.b64decode(s['url'].split(',')[1]))).convert('RGBA')
            x, y = (i % 7) * cw, (i // 7) * ch + 16
            bg = Image.new('RGBA', (cw - 8, ch - 18), (70, 70, 84, 255) if i < 7 else (40, 52, 70, 255) if i < 14 else (200, 200, 196, 255)); bg.alpha_composite(im, (10, 6)); out.paste(bg, (x + 4, y))
            d.text((x + 6, y + ch - 30), s['name'], fill=(230, 230, 230))
        d.text((6, 2), 'P1 pointers at x3: rows: the game\'s pointer (real life), Age of Judgment, Windows 98 (on Excel\'s grey)', fill=(240, 220, 150))
        out.save('test/shots/pointer_sheet_x3.png')
    await pg.close()

async def fractional(p, dpr):
    # a real device scale (not DevTools' emulation): the sprite lands on whole device pixels, each of its pixels k x k of them
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', f'--force-device-scale-factor={dpr}', '--window-size=1280,807'])   # 87: headless Chrome's window chrome (test/scale.py)
    pg = await (await b.new_context(no_viewport=True)).new_page()
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await pg.mouse.move(641.3, 300.7); await pg.wait_for_timeout(120)
    q = await pg.evaluate("()=>({...window.__lootnight.pointer.info(), dpr: devicePixelRatio, k: Math.round(document.getElementById('viewport').getBoundingClientRect().width * devicePixelRatio / 640), cw: document.getElementById('ptrSprite').width})")
    bx, by, bw = q['box']['x'] * q['dpr'], q['box']['y'] * q['dpr'], q['box']['width'] * q['dpr']
    check(q['dpr'] == dpr and abs(bx - round(bx)) < 0.02 and abs(by - round(by)) < 0.02 and abs(bw - q['cw']) < 0.02 and q['cw'] == 8 * q['k'], f'dpr {dpr} (reported {q["dpr"]}, k {q["k"]}): the arrow on whole device px at ({bx:.2f}, {by:.2f}), {bw:.1f} device px wide = 8 x k')
    await b.close()

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--force-device-scale-factor=1'])
        await run(b, 1280, 720, 2, sheet=False)
        await run(b, 1920, 1080, 3, sheet=True)
        await b.close()
        for d in (1.25, 1.5, 2): await fractional(p, d)
    print('\nPASS' if not fails else f'\n{len(fails)} failed')
asyncio.run(main())
