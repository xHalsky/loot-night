# Hint first, text second (#302, claude/loot-night-hint-first.md §1): a fresh first Monday with the tutorial on, played twice.
#  - the doer: does each thing while it blinks (1, Space, a right-click on the item, a path): every one of the four ends
#    "at hint" and its text never shows;
#  - the waiter: never acts during a hint, only on the text; his first fight is cut short at 3 s of battle time, so
#    skills' hint carries into the next fight (its text at 8 s of battle time, not of wall time); the first drop is still
#    on the floor 5 s into loot's hint; gear's text at 12 s, path's at 6 s.
# Writes the overlay's log of each (test/shots/hintfirst_<who>.log), a GIF of the waiter's skills hint across the two
# fights and the first drop waiting (docs/review/hint-first/), stills in test/shots/. Run after `npm run build`.
import asyncio, os, io, time, json
from PIL import Image
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what); (None if ok else fails.append(what))
LINE = lambda l: f"{l['clock']}  {l['id']:<8} {l['form']:<8} {l['secs']:>5} s  {l['how']}"

async def start(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.add_init_script('window.__lnTutorials = true'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1700)
    await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
    return b, pg, errs

async def frame_center(pg, r, fy=0.5):
    return await pg.evaluate("([r,f])=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]*f)/360*b.height]}", [r, fy])
async def bag_cell(pg, ev, item):
    h = await ev(f"(L.tut.hits().panel.find(h => h.act === 'bagCell' && h.arg === '{item}') || null)")
    if not h: return None
    return await pg.evaluate("h=>{const e=document.getElementById('spArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/140*e.width, e.top+(h.y+h.h/2)/232*e.height]}", h)

async def common(pg, ev, c):
    """What both players do outside the four: the Heads-ups, the portal, her, the map once taught."""
    if c and c['def'].get('weight') == 'stop': await pg.keyboard.press('Enter'); return True
    if c and c['id'] == 'portal': await pg.evaluate(GO, 'portal'); return True
    if await ev("n.turn && n.turn.stage === 'ask'"): await pg.evaluate(GO, 'turnAnswer|0')
    ph = await ev("[n.monitor, n.visit.stage]")
    if ph[0] == 'excel' and ph[1] == 'idle': await pg.keyboard.press('Tab')
    return False

async def doer(p):
    b, pg, errs = await start(p); ev = lambda js: pg.evaluate(EV, js)
    texts = set(); acted = {}; t0 = time.time()
    while time.time() - t0 < 200 and len(acted) < 4:
        c = await ev("L.tut.cur()"); h = await ev("L.tut.hint()")
        if c and c['id'] in ('skills', 'loot', 'gear', 'path'): texts.add(c['id'])
        if await common(pg, ev, c): await pg.wait_for_timeout(300); continue
        if h and h['shown'] and h['t'] >= 2.0 and h['id'] not in acted:
            hid = h['id']; acted[hid] = round(h['t'], 1)
            if hid == 'skills': await pg.keyboard.press('1')
            elif hid == 'loot':   # he clicks the thing that blinks (Space takes the gold pile first, which no longer banks loot: #306)
                d = await ev(f"(L.tut.hits().live.find(x => x.act === 'lootTake' && x.arg === '{h['arg']}') || null)")
                if d: await pg.mouse.click(*(await pg.evaluate("h=>{const e=document.getElementById('rpgArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/334*e.width, e.top+(h.y+h.h/2)/232*e.height]}", d)))
                else: await pg.keyboard.press('Space')
            elif hid == 'gear':   # the hero who wears it glows when another is picked (#121): he picks him first, then right-clicks
                who = await ev(f"(() => {{ const e = g.bag.find(x => x.id === '{h['arg']}'); const c = e && e.item.cls; return c ? g.heroes.findIndex(x => x.id === c) : n.heroTab; }})()")
                if who is not None and who >= 0 and who != await ev("n.heroTab"): await pg.evaluate(GO, f'heroTab|{who}'); await pg.wait_for_timeout(300)
                pt = await bag_cell(pg, ev, h['arg'])
                if pt: await pg.mouse.click(*pt, button='right')
            elif hid == 'path': await pg.evaluate(GO, 'path|0')
            await pg.screenshot(path=f'test/shots/hintfirst_doer_{hid}.png')
        if c and c['id'] == 'cover':
            for k in 'abcd': await pg.keyboard.press(k)
        if c and c['id'] in ('steps', 'clear', 'back'): await pg.keyboard.press('Tab')
        await pg.wait_for_timeout(250)
    log = [l for l in await ev("L.tut.log") if l['id'] in ('skills', 'loot', 'gear', 'path')]
    open('test/shots/hintfirst_doer.log', 'w').write('\n'.join(LINE(l) for l in log) + '\n'); print('\n'.join('  ' + LINE(l) for l in log))
    for hid in ('skills', 'loot', 'gear', 'path'):
        ends = [l['how'] for l in log if l['id'] == hid and l['form'] == 'hint']
        check(ends == ['at hint'] and hid not in texts and await ev(f"L.tut.banked('{hid}')"), f"the doer: {hid} done during its hint (at {acted.get(hid)} s): banked, its text never shown ({ends})")
    check(not errs, f'no page errors {errs}')
    await b.close()

async def waiter(p):
    b, pg, errs = await start(p); ev = lambda js: pg.evaluate(EV, js)
    shots = []; snap_until = None; cut = False; fights = 0; was_battle = False; drop_checked = False; t0 = time.time()
    seen_at = {}; parked_walk = False
    async def snap():
        shots.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST))
    while time.time() - t0 < 240:
        c = await ev("L.tut.cur()"); h = await ev("L.tut.hint()"); ph = await ev("n.phase")
        if ph == 'battle' and not was_battle: fights += 1
        was_battle = ph == 'battle'
        if await common(pg, ev, c): await pg.wait_for_timeout(300); continue
        # the first fight ends 3 s into skills' hint: its time is kept for the next fight
        if h and h['id'] == 'skills' and h['t'] >= 3.0 and not cut:
            cut = True; snap_until = time.time() + 40
            await ev("n.enemies.forEach(e => { e.hp = 0; }); 0"); await pg.wait_for_timeout(400)
            await ev("(() => { const id = L.loot.drop(0, 230), l = n.floorLoot.find(x => x.entry.id === id); l.entry.item.slot = 'ring'; l.entry.item.cls = undefined; l.entry.item.identified = true; return id; })()")   # a ring: anyone can wear it, so gear's Lesson follows
        if snap_until and time.time() < snap_until and len(shots) < 120: await snap()
        if cut and ph != 'battle' and h is None and await ev("!L.tut.banked('skills')"): parked_walk = True
        if h and h['id'] == 'loot' and h['t'] >= 4.9 and not drop_checked:
            drop_checked = True
            check(await ev("n.floorLoot.some(l => l.entry.kind === 'item') && n.phase === 'walk'"), f"5 s into loot's hint the first drop is still on the floor, the party standing ({await ev('n.phase')})")
            await pg.screenshot(path='test/shots/hintfirst_waiter_drop.png')
        if c and c['id'] in ('skills', 'loot', 'gear', 'path') and c['id'] not in seen_at:
            seen_at[c['id']] = True; await pg.screenshot(path=f"test/shots/hintfirst_waiter_{c['id']}.png"); await pg.wait_for_timeout(900)
            if c['id'] == 'skills': await pg.keyboard.press('1')
            elif c['id'] == 'loot':   # he clicks it (Space takes a gold pile first, which leaves loot undone: #306)
                d = await ev(f"(L.tut.hits().live.find(x => x.act === 'lootTake' && x.arg === '{c['arg']}') || null)")
                if d: await pg.mouse.click(*(await pg.evaluate("h=>{const e=document.getElementById('rpgArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/334*e.width, e.top+(h.y+h.h/2)/232*e.height]}", d)))
            elif c['id'] == 'gear':
                pt = await bag_cell(pg, ev, c['arg'])
                if pt: await pg.mouse.click(*pt, button='right')
            elif c['id'] == 'path': await pg.evaluate(GO, 'path|0')
        if c and c['id'] == 'cover':
            for k in 'abcd': await pg.keyboard.press(k)
        if c and c['id'] in ('steps', 'clear', 'back'): await pg.keyboard.press('Tab')
        if len(seen_at) == 4 and await ev("L.tut.banked('path')"): break
        await pg.wait_for_timeout(200)
    log = [l for l in await ev("L.tut.log") if l['id'] in ('skills', 'loot', 'gear', 'path')]
    open('test/shots/hintfirst_waiter.log', 'w').write('\n'.join(LINE(l) for l in log) + '\n'); print('\n'.join('  ' + LINE(l) for l in log))
    hint = lambda i: next((l for l in log if l['id'] == i and l['form'] == 'hint'), None)
    sk = hint('skills')
    check(cut and parked_walk, "the first fight ended before 8 s: skills' hint set aside between fights")
    check(sk is not None and sk['how'] == 'at text' and abs(sk['secs'] - 8) < 0.3 and fights >= 2, f"skills' text came at 8 s of battle time, in the second fight ({sk and sk['secs']} s, fights {fights})")
    for i, want in (('loot', 5), ('gear', 12), ('path', 6)):
        l = hint(i); check(l is not None and l['how'] in ('at text', 'at ghost') and abs(l['secs'] - want) < 0.3, f"{i}'s text at {want} s ({l and (l['secs'], l['how'])})")
    check(all(i in seen_at for i in ('skills', 'loot', 'gear', 'path')), f'each text then shows as built ({sorted(seen_at)})')
    check(not errs, f'no page errors {errs}')
    if shots:
        os.makedirs('docs/review/hint-first', exist_ok=True)
        crop = [s.crop((150, 0, 640, 360)) for s in shots]
        crop[0].save('docs/review/hint-first/skills_carry_and_first_drop.gif', save_all=True, append_images=crop[1:], duration=300, loop=0)
        print('  gif', len(crop), 'frames')
    await b.close()

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        print('the doer'); await doer(p)
        print('the waiter'); await waiter(p)
    print('PASS' if not fails else f'FAILS {fails}')
asyncio.run(main())
