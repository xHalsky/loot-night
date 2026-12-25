# Her evening in Chrome (J3, 0.233.0; docs/design/evenings.md §2): the morning's button and the title's Continue play it before the
# launch, in the opener's frame; her callback, her lines, the menu's three answers with their trade (keys 1 to 3, the arrows,
# a click), her reaction, her send-off, the fade, then the night: warm starts at 20:15 with Goodwill, rude costs Mood, quick
# nothing. A reload before the night saves shows the same scene. Monday and "Monday, again" have none; Skip intro takes none.
# Under automation it plays only with window.__lnEvenings. Stills: test/shots/evening_*.png (x2; the menu also x3).
# Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); e.remove();}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        async def page(day, evenings=True, w=1280, h=720):
            cx = await b.new_context(viewport={'width': w, 'height': h})
            await cx.add_init_script(f'window.__lnDay = {day}' + ('; window.__lnEvenings = true' if evenings else ''))
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
            await pg.goto(URL); await pg.wait_for_timeout(600)
            return cx, pg, errs
        def tools(pg):
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, ms=15000):
                for _ in range(ms // 50):
                    if await ev(js): return True
                    await pg.wait_for_timeout(50)
                return False
            async def unplug():   # a night lost to the plug, then its morning, then the morning's button
                await ev("n.mood = 100; 0"); await pg.wait_for_timeout(2500); await pg.keyboard.press('Space'); await until("g.screen === 'morning'", 12000);   # her picture waits for a press, then the dark (0.417.0), then straight to the morning (#643)
                await pg.wait_for_timeout(300)
            async def to_menu():
                for _ in range(40):
                    if await ev("L.prologue.choosing()"): return True
                    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
                return False
            async def to_night():
                for _ in range(40):
                    if await ev("!L.prologue.on() && !!g.night"): return True
                    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
                return False
            return go, ev, until, unplug, to_menu, to_night

        # --- Tuesday unplugged: its replay from the morning's button (a pool scene, the déjà-vu), warm by the 1 key ---
        cx, pg, errs = await page(1); go, ev, until, unplug, to_menu, to_night = tools(pg)
        await go('newGame'); await pg.wait_for_timeout(200)
        check(await ev("!L.prologue.on() && !!g.night"), 'a new game straight into the night (no evening before the first night of a save started on a later day)')
        await go('howtoClose'); await unplug()
        check(await ev("g.screen") == 'morning', 'unplugged: the morning')
        gw0 = await ev("g.goodwill")
        await go('startNight'); await pg.wait_for_timeout(200)
        check(await ev("L.prologue.on() && L.prologue.kind() === 'evening'"), "the morning's button: her evening before the launch")
        e = await ev("L.prologue.evening()")
        check(e and e['replay'] and e['slot'] == 'pool' and e['callback'] == "Didn't we do Tuesday already? Weird. Anyway.", f"the replay: a pool scene and the déjà-vu ({e})")
        v = await ev("L.prologue.view()")
        check(v['when']['time'] == '19:55' and v['when']['day'] == 'Tuesday' and v['say']['who'] == 'Jessie', 'the when card says Tuesday, 19:55; her name on the tab')
        check(await ev("g.screen") == 'morning', 'the night has not started yet (the morning stays under the frame)')
        await pg.wait_for_timeout(150); await pg.screenshot(path='test/shots/evening_typing.png')
        check(await to_menu(), 'Enter goes through her lines to the choice')
        v = await ev("L.prologue.view()")
        rows = v['menu']['rows'] if v['menu'] else []
        check(len(rows) == 3 and [r['sub'] for r in rows] == ["she's happier · starts 15 min late", 'on time', "on time · she's hurt"], f'three answers, each with its trade ({[r.get("sub") for r in rows]})')
        await pg.screenshot(path='test/shots/evening_menu_x2.png')
        await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(80)
        check(await ev("L.prologue.view().menu.sel") == 1, 'the arrows move the heart')
        await pg.keyboard.press('Digit1'); await pg.wait_for_timeout(200)
        check(await ev("L.prologue.pick()") == 0, 'the 1 key picks warm')
        gwShown = await ev("L.prologue.view().her.goodwill")
        check(abs(gwShown * 100 - (int(gw0 * 0.5) + 5)) < 0.01, f"her card's Goodwill ticks to the night's value ({gwShown * 100:.0f})")
        await pg.wait_for_timeout(400); await pg.screenshot(path='test/shots/evening_reaction.png')
        check(await to_night(), 'her reaction, her send-off, the fade: the night')
        check(await ev("n.clock") == 20 * 60 + 15, f'warm: the night starts at 20:15 ({await ev("n.clock")})')
        check(await ev("g.goodwill") == int(gw0 * 0.5) + 5, 'warm: Goodwill +5 on the carried Goodwill')
        check(await ev("g.evening.used.length") == 1 and await ev("g.evening.used[0]") == e['id'], 'the scene is used up at the launch')
        check(await ev("!!g.voice"), "then the boys' chat, as every night")
        check(not errs, f'no page errors ({errs[:2]})')
        await cx.close()

        # --- the title's Continue: a reload before the night saves shows the same scene; rude by a click ---
        cx, pg, errs = await page(3); go, ev, until, unplug, to_menu, to_night = tools(pg)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.day = 3; g.herWeek = null; L.save(); 0")   # a saved Thursday morning
        await pg.reload(); await pg.wait_for_timeout(700)
        await go('continue'); await pg.wait_for_timeout(200)
        e1 = await ev("L.prologue.evening()")
        check(e1 and e1['slot'] == 'thu' and e1['id'] == 'arc_thu', f"the title's Continue: Thursday's arc ({e1})")
        await pg.reload(); await pg.wait_for_timeout(700); await go('continue'); await pg.wait_for_timeout(200)
        e2 = await ev("L.prologue.evening()")
        check(e2 and e2['id'] == e1['id'] and e2['callback'] == e1['callback'], 'a reload in the middle: the same scene, the same callback')
        await to_menu()
        hits = await ev("window.__lootnight.prologue.hits().map(h => [h.x, h.y, h.w, h.h])")
        canvas = await pg.locator('#prologueArea').bounding_box()
        k = canvas['width'] / 640; hx, hy, hw, hh = hits[2]
        await pg.mouse.click(canvas['x'] + (hx + hw / 2) * k, canvas['y'] + (hy + hh / 2) * k); await pg.wait_for_timeout(200)
        check(await ev("L.prologue.pick()") == 2, 'a click on the third row picks rude')
        check(await ev("L.prologue.view().her.hearts") >= 1, "her card still draws (rude's Mood 4 stays inside a heart: no visible tick)")
        await to_night()
        check(await ev("n.clock") == 20 * 60 and await ev("n.mood") == 15 + 4, f'rude: on time, Mood +4 in code ({await ev("n.mood")})')
        check(await ev("g.herWeek.rude") == 1 and await ev("g.evening.arc.thu") == 'rude', 'rude: she remembers; the arc keeps it')
        check(not errs, f'no page errors ({errs[:2]})')
        await cx.close()

        # --- Skip intro skips it (nothing used, no effect); Monday and "Monday, again" have none; no flag, no evening ---
        cx, pg, errs = await page(4); go, ev, until, unplug, to_menu, to_night = tools(pg)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await unplug()
        await go('startNight'); await pg.wait_for_timeout(200)
        check(await ev("L.prologue.on()"), 'Friday replay: an evening')
        await go('skipIntro'); await until("!L.prologue.on() && !!g.night", 4000)
        check(await ev("n.clock") == 20 * 60 and await ev("(g.evening?.used.length ?? 0)") == 0, 'Skip intro: straight to the night, nothing used, on time')
        await cx.close()
        cx, pg, errs = await page(0); go, ev, until, unplug, to_menu, to_night = tools(pg)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await unplug()
        await go('startNight'); await pg.wait_for_timeout(200)
        check(await ev("!L.prologue.on() && !!g.night"), '"Monday, again": no evening')
        await cx.close()
        cx, pg, errs = await page(2, evenings=False); go, ev, until, unplug, to_menu, to_night = tools(pg)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await unplug()
        await go('startNight'); await pg.wait_for_timeout(200)
        check(await ev("!L.prologue.on() && !!g.night"), 'under automation without __lnEvenings: no evening (the bots)')
        await cx.close()

        # --- the dev panel's picker: every scene draws; the menu at x3 ---
        cx, pg, errs = await page(2, w=1920, h=1080); go, ev, until, unplug, to_menu, to_night = tools(pg)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        for i in range(13):
            await go('dbgEvening', str(i)); await pg.wait_for_timeout(120)
            ok = await ev("L.prologue.on() && L.prologue.kind() === 'evening'") and await to_menu()
            if i == 0: await pg.screenshot(path='test/shots/evening_menu_x3.png')
            if not ok: check(False, f'scene {i} plays to its menu')
        check(True, 'the picker: all 13 scenes play to their menus')
        await go('dbgEvening', '-1'); await pg.wait_for_timeout(120)
        check(await ev("L.prologue.on()"), "Evening now: tonight's evening")
        check(not errs, f'no page errors ({errs[:2]})')
        await cx.close()
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nall evening browser checks passed')
    raise SystemExit(1 if fails else 0)

asyncio.run(main())
