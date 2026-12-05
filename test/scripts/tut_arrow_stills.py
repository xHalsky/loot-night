# The tutorial's arrow (T4, #268): every Lesson and Pointer that points at something, pinned up on its real target in
# the game (the tutorial's pin hook skips the triggers and the rules), one still each, and the checks the Issue's "done
# when" asks: the arrow and the callout inside the 640 x 360 frame, the arrow never over its target, the callout clear
# of it, no ring. Prints the side each one took and whether it flipped. A Saturday (everything unlocked), walked through
# town, a fight, the floor map, Excel and her visits. Run after `npm run build`.
# Out: test/shots/arrow/<id>.png (the frame, x2), test/shots/arrow/sheet.png, test/shots/arrow/targets.md.
# Usage: python3 test/scripts/tut_arrow_stills.py [ids...]
import asyncio, os, sys, json, re
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/arrow'
ONLY = set(sys.argv[1:])
SRC = open('src/data/tutorial.ts').read()
DEFS = {m.group(1): m.group(2) for m in re.finditer(r"^  (\w+): \{ form: '(\w+)'", SRC, re.M)}
rows, fails = [], []

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720})
        seen = {i: 9 for i in DEFS}
        await cx.add_init_script("window.__lnDay = 5; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps(seen))
        pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        go = lambda a: pg.evaluate(GO, a)
        async def until(js, secs=10):
            for _ in range(int(secs * 10)):
                if await ev(js): return True
                await pg.wait_for_timeout(100)
            return False
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300)
        if not ONLY or 'letsgo' in ONLY:   # Let's go asks for you: the launch skipped, a refused click (#173)
            await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(1500)
            for _ in range(80):
                a = await ev("L.tut.arrow()")
                if a and a.get('id') == 'letsgo': break
                await go('portal'); await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/letsgo.png')
            a = await ev("L.tut.arrow()") or {}; ar = a.get('arrow') or {}
            ok = a.get('id') == 'letsgo' and ar.get('fits')
            rows.append({'id': 'letsgo', 'form': 'lesson', 'target': a.get('target'), 'rect': a.get('rect'), 'side': ar.get('side'), 'flipped': ar.get('flipped'), 'dir': ar.get('dir'), 'ok': ok, 'why': '' if ok else 'not up', 'note': ''})
            print(('ok   ' if ok else 'FAIL ') + f"letsgo     lesson   side {ar.get('side')} target {a.get('target')}")
            if not ok: fails.append('letsgo')
        await go('skipIntro'); await pg.wait_for_timeout(700)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        quiet = "n.apt.lastVisitEnd = 1e9; n.visit.nextAt = 1e9; n.phoneScript = []; n.dog.next = 1e9; n.dog.nextAt = 1e9; n.friendsLeft = 0; n.tease && (n.tease.left = 0); 0"
        await ev(quiet)

        async def shot(i, arg='', note=''):
            if ONLY and i not in ONLY: return
            await ev(f"L.tut.pin({json.dumps(i)}, {json.dumps(str(arg))}); 0"); await pg.wait_for_timeout(450)
            info = await ev("JSON.stringify({a: L.tut.arrow(), cur: L.tut.cur() && L.tut.cur().id})")
            info = json.loads(info); a = info['a'] or {}
            await pg.screenshot(path=f'{OUT}/{i}.png')
            await ev("L.tut.pin(null); 0"); await pg.wait_for_timeout(120)
            t, rect, ar = a.get('target'), a.get('rect'), a.get('arrow')
            ok, why = True, []
            if a.get('id') != i: ok = False; why.append(f"stale: the coach mark drew {a.get('id')}")
            if not t: ok = False; why.append('no target on screen')
            if rect and (rect[0] < 0 or rect[1] < 0 or rect[0] + rect[2] > 640 or rect[1] + rect[3] > 360): ok = False; why.append('callout off the frame')
            if ar and not ar['fits']: ok = False; why.append('no side fits')
            if t and rect and DEFS.get(i) != 'headsup' and rect[0] < t[0] + t[2] and t[0] < rect[0] + rect[2] and rect[1] < t[1] + t[3] and t[1] < rect[1] + rect[3]: ok = False; why.append('callout over the target')
            if t and ar:   # the arrow's box (outline in) at its nearest: never over the target
                d = ar['dir']; w, h = (10, 9) if d in ('left', 'right') else (9, 10); gap = 3
                x, y = ar['x'] + (3 if d == 'right' else -3 if d == 'left' else 0), ar['y'] + (3 if d == 'down' else -3 if d == 'up' else 0)
                bx = [x - 1, y - 1, w + 2, h + 2]
                if bx[0] < t[0] + t[2] and t[0] < bx[0] + bx[2] and bx[1] < t[1] + t[3] and t[1] < bx[1] + bx[3]: ok = False; why.append('arrow over the target')
                if bx[0] < 0 or bx[1] < 0 or bx[0] + bx[2] > 640 or bx[1] + bx[3] > 360: ok = False; why.append('arrow off the frame')
            rows.append({'id': i, 'form': DEFS.get(i), 'target': t, 'rect': rect, 'side': ar and ar['side'], 'flipped': ar and ar['flipped'], 'dir': ar and ar['dir'], 'ok': ok, 'why': ', '.join(why), 'note': note})
            print(('ok   ' if ok else 'FAIL ') + f"{i:10s} {DEFS.get(i, '?'):8s} side {ar and ar['side']}{' (flipped)' if ar and ar['flipped'] else ''} target {t} {', '.join(why)}")
            if not ok: fails.append(i)

        # ---- town
        await until("n.location === 'town'")
        await shot('portal'); await shot('town', await ev("(L.tut.hits().live.find(h => h.act === 'townSpot' && h.arg !== 'portal') || {}).arg || ''")); await shot('souls')
        # ---- the desk, the RPG in front
        await shot('sleep'); await shot('late'); await shot('tired'); await shot('cans'); await shot('steps')
        for i in ('shop', 'buzz', 'text', 'raid', 'home', 'battery'): await shot(i)
        await go('dbgDog'); await until("L.tut.hits().desk.some(h => h.act === 'dogHead')", 15); await pg.wait_for_timeout(300); await shot('dog')
        await ev("n.dog.stage = 'away'; n.dog.next = 1e9; 0"); await pg.wait_for_timeout(300)
        await shot('listen'); await shot('mood'); await shot('goodwill'); await shot('peek'); await shot('headset'); await shot('lean1')
        # ---- the dungeon: a fight with a drop, a bag item, a hero out of position
        await go('portal'); await until("n.location === 'dungeon' && n.phase === 'battle'", 20); await ev(quiet)
        await ev("n.enemies.forEach(e => { e.maxHp = 1e7; e.hp = 1e7; e.atk = 0; }); 0")
        await shot('skills'); await shot('flow')
        await ev("n.enemies[0].wind = 3; n.enemies[0].windMax = 3; 0"); await pg.wait_for_timeout(200)
        await shot('windup', await ev("(L.tut.hits().live.find(h => h.act === 'ability') || {}).arg || ''")); await ev("n.enemies.forEach(e => e.wind = 0); 0")
        await go('dbgEpic'); await pg.wait_for_timeout(1500)
        drop = await ev("(L.tut.hits().live.find(h => h.act === 'lootTake') || {}).arg || ''")
        await shot('loot', drop); await shot('hold', drop)
        await go('lootTake|' + drop); await pg.wait_for_timeout(1200)
        await shot('gear', await ev("(L.tut.hits().panel.find(h => h.act === 'bagCell') || {}).arg || ''")); await shot('bagfull')
        await shot('outpos', await ev("(L.tut.hits().live.find(h => h.act === 'hero') || {}).arg || ''"))
        # ---- the floor map
        await go('dbgFloor'); await until("n.phase === 'mapChoice'", 30)
        await pg.wait_for_timeout(600); await shot('path'); await shot('bank')
        # ---- Excel: the report, the way back
        await go('showExcel'); await until("!n.switching"); await pg.wait_for_timeout(300)
        await shot('cover'); await shot('clear')
        # ---- her visits
        await go('showRpg'); await until("!n.switching"); await pg.wait_for_timeout(300)
        await ev("g.monsters = 0; n.cansHidden = true; 0")
        await go('dbgVisit|snack'); await until("L.tut.hits().her.some(h => h.act === 'takePlate')", 25); await pg.wait_for_timeout(300); await shot('snack')
        await ev("n.visit.stage = 'idle'; n.visit.result = null; 0"); await pg.wait_for_timeout(300)
        await go('dbgBedTease'); await until("n.visit.stage === 'in'", 20); await pg.wait_for_timeout(300); await shot('comebed')
        await ev("n.visit.stage = 'idle'; n.visit.result = null; 0"); await pg.wait_for_timeout(300)
        await go('dbgVisit|tease'); await until("n.visit.stage === 'in'", 20); await pg.wait_for_timeout(300); await shot('tease')
        await ev("n.visit.stage = 'idle'; n.visit.result = null; 0"); await pg.wait_for_timeout(500)
        await go('dbgVisit|chat'); await until("n.visit.stage !== 'idle'", 20); await shot('chatTab')   # her steps: the first of talking to her is Excel (T5)
        await ev("n.visit.stage = 'idle'; n.visit.result = null; n.scare = 0; 0"); await pg.wait_for_timeout(800)
        await go('dbgAsk|towel'); await until("L.tut.hits().her.some(h => h.tip === 'ask')", 15); await pg.wait_for_timeout(300); await shot('towel'); await ev("n.herAsk = null; 0")
        await go('dbgLapSit'); await until("!!n.lap || n.visit.result === 'lap'", 30); await pg.wait_for_timeout(600); await shot('lap')
        await ev("n.lap = null; n.visit.stage = 'idle'; n.visit.result = null; 0"); await pg.wait_for_timeout(500)
        # ---- the phone: ringing, then in your hand
        await go('dbgCall|courier'); await pg.wait_for_timeout(600); await shot('ring')
        await ev("n.interrupts = []; n.game = null; 0"); await pg.wait_for_timeout(300)
        await go('dbgCall|friends'); await pg.wait_for_timeout(300); await go('openPhone'); await pg.wait_for_timeout(600); await shot('call')
        await ev("n.interrupts = []; n.game = null; 0"); await pg.wait_for_timeout(400)
        # ---- asleep (a Heads-up that points)
        await ev("n.apt.asleep = true; n.apt.wake = 0; 0"); await pg.wait_for_timeout(300); await shot('asleep'); await shot('witching'); await ev("n.apt.asleep = false; 0")
        # ---- lean in: the slit and her tell
        await ev("const ap = n.apt; ap.activity = 'yoga'; ap.room = 'living'; ap.moving = 0; ap.asleep = false; ap.t = 60; 0")
        door = None
        for yy in range(120, 420, 20):
            for xx in range(60, 260, 20):
                await pg.mouse.move(xx, yy); await pg.wait_for_timeout(15)
                if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab' and (xx, yy) != (60, 120): door = (xx, yy); break
            if door: break
        if door:
            await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1200)
            if await ev("!!n.lean"): await shot('lean2'); await ev("n.lean.safe = 0; n.lean.lookT = 0.01; 0"); await pg.wait_for_timeout(300); await shot('lean3')
            await pg.mouse.up(); await pg.wait_for_timeout(300)
        print('page errors:', errs[:3])
        await b.close()
    # the sheet: every still at half size, its id, side and flip under it
    ims = [(r, Image.open(f"{OUT}/{r['id']}.png").convert('RGB').resize((640, 360), Image.NEAREST)) for r in rows]
    cols = 4; W, H = 640, 360 + 18
    sheet = Image.new('RGB', (cols * W, ((len(ims) + cols - 1) // cols) * H), (10, 8, 20)); d = ImageDraw.Draw(sheet)
    for k, (r, im) in enumerate(ims):
        x, y = (k % cols) * W, (k // cols) * H; sheet.paste(im, (x, y))
        d.text((x + 4, y + 362), f"{r['id']} ({r['form']}) side {r['side']}{' FLIPPED' if r['flipped'] else ''}{'  FAIL: ' + r['why'] if not r['ok'] else ''}", fill=(250, 226, 153) if r['ok'] else (210, 60, 90))
    sheet.save(f'{OUT}/sheet.png')
    # the crops: each callout with its target, arrow and callout, at x2 (what Paweł reviews)
    tiles = []
    for r in rows:
        t, c = r['target'], r['rect']
        if not t or not c: continue
        x0, y0 = max(0, min(t[0], c[0]) - 14), max(0, min(t[1], c[1]) - 14)
        x1, y1 = min(640, max(t[0] + t[2], c[0] + c[2]) + 14), min(360, max(t[1] + t[3], c[1] + c[3]) + 14)
        im = Image.open(f"{OUT}/{r['id']}.png").convert('RGB').crop((x0 * 2, y0 * 2, x1 * 2, y1 * 2))
        im.thumbnail((460, 300), Image.NEAREST); tiles.append((r, im))
    for part in range(0, len(tiles), 12):
        chunk = tiles[part:part + 12]; cw, ch = 470, 320
        sh = Image.new('RGB', (3 * cw, ((len(chunk) + 2) // 3) * ch), (10, 8, 20)); dd = ImageDraw.Draw(sh)
        for k, (r, im) in enumerate(chunk):
            x, y = (k % 3) * cw, (k // 3) * ch; sh.paste(im, (x + 5, y + 2))
            dd.text((x + 6, y + 304), f"{r['id']} ({r['form']}) side {r['side']}{' FLIPPED' if r['flipped'] else ''}", fill=(250, 226, 153))
        sh.save(f'{OUT}/crops_{part // 12 + 1}.png')
    with open(f'{OUT}/targets.md', 'w') as f:
        f.write('| id | form | target (frame px) | side asked | arrow went | flipped |\n|---|---|---|---|---|---|\n')
        side_of = {m.group(1): m.group(2) for m in re.finditer(r"^  (\w+): \{.*?side: '(\w+)'", SRC, re.M)}
        for r in rows: f.write(f"| `{r['id']}` | {r['form']} | {r['target']} | {side_of.get(r['id'], '-')} | {r['side']} | {'yes' if r['flipped'] else ''} |\n")
    print(f'{len(rows)} stills, {len(fails)} failing: {fails}')

asyncio.run(main())
