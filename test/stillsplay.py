# The stills in the real game (#256 6.6; claude/loot-night-stills-handoff.md 5): the_fall (W7, 0.218.0: the first cathedral click goes
# straight down; floor 6 is where it plays; the dev panel hook plays it too), gaoler_dead after the Gaoler's first kill (the dev panel's "Gaoler dies"),
# bellringer_dead and inquisitor_dead (0.218.0, 0.219.0: the dev panel's "Bellringer dies" and "Inquisitor dies"), and the Judgment held at the floor-6 stair. Each: the picture over the
# battle area, the card rising with its crimson last line, its sound, nothing before 2 s; its card waits with a blinking gold ▼
# (#300: a click mid-rise finishes it, a click once the ▼ shows reads it), seen saved, and
# what comes next (floor 1; the floor map). Run after `npm run build`. Stills in test/shots/stillsplay_*.png
import asyncio, os, io, base64
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
CRIMSON = np.array([0xd2, 0x3c, 0x5a]); MOON = np.array([0xf2, 0xef, 0xdc])
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    return back.reshape(360, k, 640, k, 3)[:, 0, :, 0, :][8:8 + 232, 157:157 + 334]

def count(a, c): return int((np.abs(a.astype(int) - c).sum(2) == 0).sum())

async def at(pg, ev, t):
    await ev(f"n.still.t = {t}; 0"); await pg.wait_for_timeout(120); return await grid(pg)

async def play(pg, ev, sid, sound, name):
    await ev("g.timeScale = 0; 0")
    check(await ev("n.still && n.still.id") == sid, f'{sid}: it plays')
    black = await at(pg, ev, 0.2); pic = await at(pg, ev, 1.5); card = await at(pg, ev, 3.0)
    Image.fromarray(pic).resize((668, 464), Image.NEAREST).save(f'test/shots/stillsplay_{name}_picture.png')
    Image.fromarray(card).resize((668, 464), Image.NEAREST).save(f'test/shots/stillsplay_{name}_card.png')
    check((np.abs(black.astype(int) - [0x0a, 0x08, 0x14]).sum(2) == 0).mean() > 0.99, f'{sid}: from black (the void)')
    ref = np.asarray(Image.open(f'src/assets/scenes/placeholder/{sid}.png').convert('RGB'))
    same = (np.abs(pic.astype(int) - ref).sum(2) == 0).mean()
    check(same > 0.98, f'{sid}: its picture drawn 1:1 ({100 * same:.1f}% of pixels as the PNG)')
    band = card[232 - 37:]
    check(count(band, CRIMSON) > 40 and count(band, MOON) > 40, f'{sid}: the card in the bottom band, a moon line and a crimson line ({count(band, MOON)}, {count(band, CRIMSON)} px)')
    check(count(pic[232 - 37:], CRIMSON) < count(band, CRIMSON), f'{sid}: the card rises at 2 s (not there at 1.5 s)')
    await ev("n.still.t = 0.3; g.timeScale = 1; 0"); await pg.wait_for_timeout(600); await ev("g.timeScale = 0; 0")   # through its sound's beat (0.5 s), in real time
    heard = await pg.evaluate("()=>window.__lootnight.audio.soundLog()")
    check(sound is None or sound in heard, f'{sid}: its sound ({sound or "none"})')
    await ev("n.still.t = 1.5; 0"); await pg.wait_for_timeout(80)
    r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]}")
    await pg.mouse.click(*r); await pg.wait_for_timeout(80)
    check(await ev("n.still && n.still.skip == null"), f'{sid}: a click before 2 s does nothing')
    # #300: the card waits. A click while it rises finishes it (no dismiss); the ▼ (gold, its lower right) blinks; a click reads it
    await ev("n.still.t = 2.2; 0"); await pg.wait_for_timeout(300)
    for _ in range(20):   # a frame drawn with the card's hit (the click goes where the last drawn frame says)
        if await pg.evaluate("()=>window.__lnTips.hits().live.some(h=>h.act==='stillSkip')"): break
        await pg.wait_for_timeout(50)
    for _ in range(12):   # #301: its click area is the whole battle area (334 x 232) in every frame, whichever of the panel or the battle area drew last
        hw = await pg.evaluate("()=>window.__lnTips.hits().live.filter(h=>h.act==='stillSkip').map(h=>[h.w,h.h])")
        if hw != [[334, 232]]: break
        await pg.wait_for_timeout(37)
    check(hw == [[334, 232]], f'{sid}: its click area is the whole battle area, every frame ({hw})')
    await pg.mouse.click(*r); await pg.wait_for_timeout(80)
    check(await ev("n.still && n.still.skip == null && Math.abs(n.still.t - 2.4) < 1e-6"), f'{sid}: a click while the card rises finishes it, and does not dismiss it')
    on = await at(pg, ev, 3.0); off = await at(pg, ev, 3.5)
    box = lambda a: a[232 - 8:232 - 4, 334 - 11:334 - 4].astype(int)
    gold = sum(1 for row in box(on) for c in row if c[0] > 200 and c[1] > 140 and c[2] < 110)
    check(gold == 16 and (box(on) != box(off)).any(), f'{sid}: the gold ▼ in its lower right, blinking ({gold} of 16 px gold)')
    Image.fromarray(on).resize((668, 464), Image.NEAREST).save(f'test/shots/stillsplay_{name}_waits.png')
    await ev("n.still.t = 30; 0"); await pg.wait_for_timeout(120)
    check(await ev("n.still && n.still.skip == null"), f'{sid}: it waits past where the old timer ended')
    await pg.mouse.click(*r); await pg.wait_for_timeout(80)
    check(await ev("n.still && n.still.skip != null"), f'{sid}: a click on the ▼ reads it')
    await ev("g.timeScale = 1; 0"); await pg.wait_for_timeout(700)
    check(await ev(f"!n.still && g.tipsSeen.includes('still:{sid}')"), f'{sid}: over, seen')

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 2; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>window.__lootnight.audio.init()"); await pg.wait_for_timeout(1500)
        await ev(QUIET)
        # ---- the_fall's picture and card still play from the dev hook (dev panel), for W7: the same component, its placeholder (in town, as it first did)
        await pg.evaluate(GO, 'dbgFall'); await pg.wait_for_timeout(200)
        await play(pg, ev, 'the_fall', 'thunder_far', 'the_fall')
        await ev("g.tipsSeen = g.tipsSeen.filter(k => k !== 'still:the_fall'); 0")
        # ---- and it is out of the game (parked as W7): the first cathedral click goes doors, then floor 1, no still and no hold
        await pg.evaluate(GO, 'portal'); seen_still = False
        for _ in range(60):
            if await ev("!!n.still"): seen_still = True
            if await ev("n.location === 'dungeon'"): break
            await pg.wait_for_timeout(100)
        check(await ev("n.location === 'dungeon' && n.floor === 1") and not seen_still, 'the first cathedral click: the doors, then floor 1, no still and no hold at the doors')
        check(await ev("!g.tipsSeen.includes('still:the_fall')"), 'the_fall is not marked seen by it')
        # ---- gaoler_dead: the dev panel's Gaoler dies: his first kill, the still before the floor map
        for _ in range(80):
            if await ev("n.phase") in ('battle', 'walk'): break
            await pg.wait_for_timeout(100)
        await pg.evaluate(GO, 'dbgGaoler'); await pg.wait_for_timeout(200)
        check(await ev("g.gaolerDown && n.phase === 'mapChoice'"), 'gaoler_dead: his mercy off, the floor ended')
        await play(pg, ev, 'gaoler_dead', 'rpg_gaoler_keys', 'gaoler_dead')
        await pg.wait_for_timeout(300); await pg.evaluate(GO, 'rpClose'); await pg.wait_for_timeout(200)   # the boss's relic choice comes first (run picks): put off
        dbg = await ev("JSON.stringify([n.phase, !!n.relicUp, !!(n.run && n.run.oath), (window.__lnTips.hits().live||[]).map(h=>h.act).filter((a,i,x)=>x.indexOf(a)===i)])")
        check(await ev("n.phase === 'mapChoice'") and await pg.evaluate("()=>window.__lnTips.hits().live.some(h=>h.act==='toTown')"), f'gaoler_dead: then the floor map {dbg}')
        # ---- bellringer_dead and inquisitor_dead: their first kills (the dev panel hooks): the still before the floor map, once, the card waits for a click
        for hook, sid in (('dbgBellringer', 'bellringer_dead'), ('dbgInquisitor', 'inquisitor_dead')):
            await ev("n.phase = 'walk'; n.paths = null; n.mapAway = 0; 0"); await pg.wait_for_timeout(200)
            await pg.evaluate(GO, hook); await pg.wait_for_timeout(300)
            await play(pg, ev, sid, None, sid)
            await pg.evaluate(GO, 'rpClose'); await pg.wait_for_timeout(300)   # the boss's relic choice first: put off
            check(await ev("n.phase === 'mapChoice'") and await pg.evaluate("()=>window.__lnTips.hits().live.some(h=>h.act==='toTown')"), f'{sid}: then the floor map')
        # ---- the Judgment held at the floor-6 stair: the first descent 5 -> 6 does not arrive while it plays; once per save
        await ev("g.tipsSeen = g.tipsSeen.filter(k => k !== 'still:the_fall'); n.floor = 5; n.phase = 'mapChoice'; n.enemies = []; n.reserve = []; n.pack = null; 0")
        await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{const e=document.createElement('button'); e.dataset.act='path'; e.dataset.arg='0'; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}")
        for _ in range(80):
            if await ev("!!n.still"): break
            await pg.wait_for_timeout(100)
        check(await ev("n.still && n.still.id === 'the_fall' && n.floor === 5"), 'floor 6: the Judgment holds the descent at the stair (still on, floor 5 not left)')
        await ev("n.still.t = 30; 0"); await pg.wait_for_timeout(200)
        await pg.mouse.click(*await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]}")); await pg.wait_for_timeout(100)
        await ev("g.timeScale = 1; 0")
        for _ in range(80):
            if await ev("n.floor === 6 && n.phase === 'walk'"): break
            await pg.wait_for_timeout(100)
        check(await ev("n.floor === 6 && !n.still && g.tipsSeen.includes('still:the_fall')"), 'floor 6: after it, the floor fades in; the Judgment is seen, once per save')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILS' if fails else 'PASS', fails)
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
