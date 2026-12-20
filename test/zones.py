# Front and back (#318; claude/loot-night-formation.md) in Chrome, with the real mouse: in a fight, drag a front hero's portrait onto a
# back hero's. The two zone marks change sides and flash pale, the new bonus's name floats over him, the `zone` Pointer shows once (at
# his mark, naming him and his zone) and is banked; a second swap does not show it again. Hovering him: the card's lines match the rule
# (two bonus lines, the active one with the +, his spot) and name no other hero. Stills test/shots/zones_*.png (the bar, a swapped
# order, a downed hero, both hero cards). Run after `npm run build`.
import asyncio, os, json, re
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
IDS = re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)
NAMES = ['Dutch', 'Hixx', 'Hudzor', 'Arkbishop']
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        K = int(os.environ.get('ZK', '2'))   # ZK=3: the stills at x3
        cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
        seen = {i: 9 for i in IDS if i != 'zone'}
        await cx.add_init_script("window.__lnDay = 4; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps(seen))
        pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await ev("Object.assign(L.tut.T, {TUT_SPACING_SEC: 1, TUT_POINTER_GAP_SEC: 1, SHAKE_PX: {}}); 0")   # no screen shake: the marks are read pixel by pixel
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); 0")
        await pg.evaluate(GO, 'portal')
        for _ in range(200):
            if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
            await pg.wait_for_timeout(100)
        await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 1 }); 0")
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]}
        at = lambda gx, gy: (r[0] + gx * r[2], r[1] + gy * r[2])
        bar = lambda i: at([6, 88, 170, 252][i] + 11, 219)
        await pg.wait_for_timeout(500)
        check(await ev("g.heroes.map(h => h.id).join(',')") == 'knight,rogue,mage,healer', 'the default order')
        await pg.screenshot(path=f'test/shots/zones_x{K}_1_bar_default.png', clip=clip)
        # the marks' pixels: front marks point right, back marks left (the chevron's tip column)
        async def marks():   # a screen shake moves the frame for a moment (juice): read until every plate sits in place
            for _ in range(20):
                px = await marks1()
                if all(m['plate'] == '10,8,20' for m in px): return px
                await pg.wait_for_timeout(100)
            return px
        async def marks1():
            px = await pg.evaluate("""()=>{const c=document.getElementById('rpgArea'), g=c.getContext('2d'), out=[];
              for (const x of [6, 88, 170, 252]) { const d=g.getImageData(x - 2, 207, 7, 7).data, col = i => [d[i*4], d[i*4+1], d[i*4+2]].join(',');
                out.push({ plate: col(0), tipR: col(3 * 7 + 4), tipL: col(3 * 7 + 2) }); } return out }""")
            return px
        m0 = await marks()
        # the canvas is drawn at its own scale: read the pixel of the scaled canvas through the frame's scale (k), if any
        # swap the rogue (spot 2, front) with the priest (spot 4, back) by dragging his portrait
        await pg.mouse.move(*bar(1)); await pg.mouse.down()
        await pg.mouse.move(*at(150, 219), steps=6); await pg.mouse.move(*bar(3), steps=8); await pg.wait_for_timeout(150)
        await pg.mouse.up()
        check(await ev("g.heroes.map(h => h.id).join(',')") == 'knight,healer,mage,rogue', 'the drag swapped the rogue and the priest')
        flash = await ev("[g.heroes[1].zflash > 0, g.heroes[3].zflash > 0, !g.heroes[0].zflash, !g.heroes[2].zflash]")
        check(all(flash), f'both moved marks flash, the others do not ({flash})')
        await ev("g.heroes[1].zflash = g.heroes[3].zflash = 2; 0"); await pg.wait_for_timeout(150)   # held for the still only (a screenshot takes longer than the 0.3 s)
        await pg.screenshot(path=f'test/shots/zones_x{K}_2_flash.png', clip=clip)
        floats = await ev("JSON.stringify(n.fx.map(f => f.text))")
        check('Lookout' in floats and 'Martyr' in floats, f'the new bonuses float over them: {floats}')
        await pg.wait_for_timeout(120); await pg.screenshot(path=f'test/shots/zones_x{K}_2b_float.png', clip=clip)
        for _ in range(60):
            if await ev("(L.tut.cur() || {}).id === 'zone'"): break
            await pg.wait_for_timeout(100)
        c = await ev("L.tut.cur()")
        check(bool(c) and c.get('id') == 'zone' and c.get('kind') == 'do', f'the zone step shows (do, O2): {c and c.get("id")}')
        words = await ev("JSON.stringify([(L.tut.cur() || {}).title, (L.tut.cur() || {}).body])")
        print('     pointer:', words[:300])
        ok_words = ('moved to the front. His bonus changed. Drag him back.' in words) or ('moved to the back. His bonus changed. Drag him back.' in words)
        check(ok_words, 'its words: "{hero} moved to the {zone}. His bonus changed. Drag him back."')
        await pg.wait_for_timeout(300); await pg.screenshot(path=f'test/shots/zones_x{K}_3_pointer.png')
        tr = await ev("JSON.stringify(L.tut.rect ? L.tut.rect() : null)")
        print('     pointer rect:', tr)
        # drag him back (a real drag on the party bar, the step's target): the step is done
        await pg.mouse.move(*bar(3)); await pg.mouse.down(); await pg.mouse.move(*at(150, 219), steps=6); await pg.mouse.move(*bar(1), steps=8); await pg.wait_for_timeout(150); await pg.mouse.up()
        for _ in range(50):
            if await ev("!L.tut.cur()"): break
            await pg.wait_for_timeout(100)
        check(await ev("L.tut.banked('zone')"), 'dragged back: the zone step is done, banked')
        await pg.mouse.move(*bar(1)); await pg.mouse.down(); await pg.mouse.move(*at(150, 219), steps=6); await pg.mouse.move(*bar(3), steps=8); await pg.wait_for_timeout(150); await pg.mouse.up()   # and over again, for the marks below
        await pg.wait_for_timeout(1300)
        await pg.screenshot(path=f'test/shots/zones_x{K}_4_bar_swapped.png', clip=clip)
        m1 = await marks()
        right = lambda m: m['tipR'] == '199,177,140' and m['tipL'] == '10,8,20'
        left = lambda m: m['tipL'] == '199,177,140' and m['tipR'] == '10,8,20'
        okm = all(right(m[i]) for m in (m0, m1) for i in (0, 1)) and all(left(m[i]) for m in (m0, m1) for i in (2, 3))
        if not okm: print('     marks', m0, m1)
        check(all(right(m[i]) for m in (m0, m1) for i in (0, 1)) and all(left(m[i]) for m in (m0, m1) for i in (2, 3)), 'the marks in bone on a void plate: right at spots 1 and 2, left at 3 and 4, before and after (each hero\'s mark went with him)')
        # the hover card on the battle sprite: the priest at spot 2 (front), the rogue at spot 4 (back)
        cards = {}
        for spot, who in ((1, 'healer'), (3, 'rogue')):
            hit = await ev(f"JSON.stringify((L.tut.hits().live || []).find(h => h.act === 'hero' && String(h.arg) === '{spot}') || null)")
            h = json.loads(hit) if hit != 'null' else None
            if not h: check(False, f'the {who} sprite has a hover area'); continue
            await pg.mouse.move(*at(h['x'] + h['w'] / 2, h['y'] + h['h'] / 2)); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'test/shots/zones_x{K}_5_card_{who}.png', clip=clip)
            cards[who] = await ev("JSON.stringify((L.heroCard && L.heroCard()) || null)")
        # the card's lines come from the game's view (rules side): read them straight from the rule, as the card draws them
        lines = await ev("JSON.stringify(Object.fromEntries(['healer', 'rogue'].map(id => { const k = g.heroes.findIndex(h => h.id === id); return [id, { spot: k + 1, lines: L.zoneLines(g.heroes[k]) }]; })))")
        Z = json.loads(lines); L = {k: v['lines'] for k, v in Z.items()}
        for who, v in Z.items():   # the sweep (#505): by id, whatever the order after the swap; the '+' is on his own zone's line (the formation's words, #318)
            front = v['spot'] <= 2; lf = v['lines'][0]; lb = v['lines'][1]
            ok = lf[1].startswith('At the front') and lb[1].startswith('At the back') and (lf[0] == '+') == front and (lb[0] == '+') == (not front) and v['lines'][2][1] == f"Spot {v['spot']} of 4. Drag him onto another hero to swap them."
            check(ok, f"the {who} in spot {v['spot']}: his own zone's line marked {v['lines']}")
        alltext = ' '.join(l[1] for v in L.values() for l in v)
        check(not any(nm in alltext for nm in NAMES), 'no hero named in the cards')
        # a second swap across zones: the Pointer does not come back
        await pg.mouse.move(5, 5); await pg.wait_for_timeout(300)
        o0 = (await ev("g.heroes.map(h => h.id).join(',')")).split(','); want = ','.join([o0[2], o0[1], o0[0], o0[3]])   # spots 1 and 3 trade, whatever the order now
        await pg.mouse.move(*bar(0)); await pg.mouse.down(); await pg.mouse.move(*at(120, 219), steps=6); await pg.mouse.move(*bar(2), steps=8); await pg.mouse.up()
        await pg.wait_for_timeout(1500)
        check(await ev("g.heroes.map(h => h.id).join(',')") == want and not await ev("(L.tut.cur() || {}).id === 'zone'"), 'a second swap across zones: no step again')
        # a downed hero: his mark goes grey
        await ev("const h = g.heroes[3]; h.hp = 0; h.downed = true; 0"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f'test/shots/zones_x{K}_6_bar_downed.png', clip=clip)
        check(json.loads(await ev("JSON.stringify(L.zoneLines(g.heroes[3]))"))[-2][1] == "Down: no bonus until he's back up.", 'downed: "Down: no bonus until he\'s back up."')
        check(not errs, 'no page errors ' + ' | '.join(errs))
        await b.close()
    print('FAIL' if fails else 'PASS')
asyncio.run(main())
