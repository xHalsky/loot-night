# The ghost hand (#304, claude/loot-night-hint-first.md §2): on a fresh Monday, gear's hint shows the drag once. Two runs:
#  - hands off: the ghost plays once at 6 s (the open gauntlet carrying a checkered copy of the item to the right hero's
#    slot), then gear's text at 12 s;
#  - a press on the panel while it plays: it stops at once (the pointer is his), and doesn't come back.
# GIFs of both: docs/review/hint-first/ghost_hand.gif, ghost_hand_stop.gif. Run after `npm run build`.
import asyncio, os, io, time
from PIL import Image
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what); (None if ok else fails.append(what))
RING = "(() => { const id = L.loot.drop(0, 230), l = n.floorLoot.find(x => x.entry.id === id); l.entry.item.slot = 'ring'; l.entry.item.cls = undefined; l.entry.item.identified = true; return id; })()"

async def to_gear_hint(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnTutorials = true'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1700)
    await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
    dropped = False; t0 = time.time()
    while time.time() - t0 < 120:
        c = await ev("L.tut.cur()"); h = await ev("L.tut.hint()")
        if c and c['def'].get('weight') == 'stop': await pg.keyboard.press('Enter')
        elif c and c['id'] == 'portal': await pg.evaluate(GO, 'portal')
        elif h and h['id'] == 'skills' and h['t'] > 1: await pg.keyboard.press('1')
        if not dropped and await ev("L.tut.banked('skills') && n.phase === 'battle'"):
            dropped = True; await ev("n.enemies.forEach(e => { e.hp = 0; }); 0"); await pg.wait_for_timeout(400); await ev(RING)
        if h and h['id'] == 'loot' and h['t'] > 1:
            d = await ev(f"(L.tut.hits().live.find(x => x.act === 'lootTake' && x.arg === '{h['arg']}') || null)")
            if d: await pg.mouse.click(*(await pg.evaluate("h=>{const e=document.getElementById('rpgArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/334*e.width, e.top+(h.y+h.h/2)/232*e.height]}", d)))
        if h and h['id'] == 'gear': return b, pg, ev, errs
        await pg.wait_for_timeout(200)
    raise SystemExit('never reached gear\'s hint')

async def snap(pg):
    return Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST).crop((300, 0, 640, 260))

async def main():
    os.makedirs('docs/review/hint-first', exist_ok=True)
    async with async_playwright() as p:
        # ---- hands off
        b, pg, ev, errs = await to_gear_hint(p)
        await pg.mouse.move(40, 700)   # the real pointer out of the way
        frames = []; ghost_t = []; t0 = time.time()
        while time.time() - t0 < 16:
            h = await ev("L.tut.hint()"); c = await ev("L.tut.cur()")
            if h and h['ghost'] is not None: ghost_t.append(round(h['t'], 1))
            if h and 5.5 <= h['t'] <= 8.6: frames.append(await snap(pg))
            if c and c['id'] == 'gear': break
            await pg.wait_for_timeout(60)
        log = [l for l in await ev("L.tut.log") if l['id'] == 'gear' and l['form'] == 'hint']
        check(ghost_t and 5.9 <= ghost_t[0] <= 6.3, f'the ghost starts at 6 s ({ghost_t[:1]})')
        check(ghost_t and ghost_t[-1] - ghost_t[0] < T_GHOST + 0.3, f'it plays once, about {T_GHOST} s ({ghost_t[0] if ghost_t else "?"} to {ghost_t[-1] if ghost_t else "?"})')
        check(log and log[0]['how'] == 'at text' and abs(log[0]['secs'] - 12) < 0.3, f"then gear's text at 12 s ({log and (log[0]['secs'], log[0]['how'])})")
        if frames: frames[0].save('docs/review/hint-first/ghost_hand.gif', save_all=True, append_images=frames[1:], duration=100, loop=0); print('  gif', len(frames))
        check(not errs, f'no page errors {errs}')
        await b.close()
        # ---- a press on the panel stops it
        b, pg, ev, errs = await to_gear_hint(p)
        await pg.mouse.move(40, 700)
        frames = []; stopped = None; t0 = time.time()
        while time.time() - t0 < 12:
            h = await ev("L.tut.hint()")
            if not h: break
            if 5.5 <= h['t'] <= 9: frames.append(await snap(pg))
            if h['ghost'] is not None and h['ghost'] > 0.5 and stopped is None:
                r = await pg.evaluate("()=>{const e=document.getElementById('spArea').getBoundingClientRect(); return [e.left+e.width*0.5, e.top+e.height*0.97]}")
                await pg.mouse.click(*r); await pg.wait_for_timeout(60); stopped = await ev("L.tut.hint() && L.tut.hint().ghost")
                frames.append(await snap(pg))
            await pg.wait_for_timeout(60)
        check(stopped is None, f'a press on the panel while it plays: it stops ({stopped})')
        later = await ev("L.tut.hint() && L.tut.hint().ghost")
        check(later is None, 'and it does not come back')
        if frames: frames[0].save('docs/review/hint-first/ghost_hand_stop.gif', save_all=True, append_images=frames[1:], duration=100, loop=0)
        check(not errs, f'no page errors {errs}')
        await b.close()
    print('PASS' if not fails else f'FAILS {fails}')
T_GHOST = 1.8
asyncio.run(main())
