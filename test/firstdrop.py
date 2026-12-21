# The first drop and the first equip, staggered, in Chrome (P1, #525; claude/loot-night-first-drop-pacing.md), real clicks and keys.
# 1. a fresh Monday, [1] at contact, the first pack fought for real: no item, no gold, no pillar until the last enemy dies; `loot`
#    opens FIRST_DROP_BEAT_SEC after that landing; after the pickup `gear` waits GEAR_STEP_DELAY_SEC of game time and opens at a calm
#    moment (the log says pickup time, open time and what it waited for);
# 2. the pack killed inside 2 s of `skills` ending (a debug cheat): `loot` waits for the gap;
# 3. the item worn by a real right-click inside the 5 s: `gear` never shows, banked, the equip toast plays;
# 4. ...and by a real drag onto the hero;
# 5. a second New game with the steps banked: the first pack still holds its drops, no box.
# Run after `npm run build` (playtest build: the dev toggles). Stills test/shots/firstdrop_*.png. Needs Chrome at /usr/bin/google-chrome.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
REC = """() => { const L = window.__lootnight; window.__rec = []; const f = () => { const g = L.S.g, n = g.night; if (n) { const alive = n.enemies.filter(e => e.hp > 0).length + n.reserve.length;
  window.__rec.push({ t: performance.now(), alive, loot: n.floorLoot.filter(l => l.entry.kind === 'item').length, gold: n.floorGold.length, cur: (L.tut.cur() || {}).id || '', rt: n.threat, ph: n.phase }); } requestAnimationFrame(f); }; f(); }"""
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    url = 'file://' + os.path.abspath('dist/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        async def session():
            cx = await b.new_context(viewport={'width': 1280, 'height': 720})
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script("window.__lnDay = 0; window.__lnTutorials = true; if (!localStorage.getItem('lootnight.prefs')) localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto(url); await pg.wait_for_timeout(500)
            ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
            async def until(js, ms=8000):
                for _ in range(ms // 50):
                    if await ev(js): return True
                    await pg.wait_for_timeout(50)
                return False
            async def start():
                for _ in range(160):
                    if await ev("L.title().introDone"): break
                    await pg.wait_for_timeout(50)
                await pg.mouse.click(640, 561); await pg.wait_for_timeout(300)   # New game's bar at x2 (the PC-98 title, 0.366.0)
                await go('skipIntro'); await pg.wait_for_timeout(600); await go('howtoClose'); await pg.wait_for_timeout(300)   # the testers' skip, then the Let's go card
            async def ring_click(frac=0.5, button='left'):
                r = await ev("L.tut.rect()")
                if not r: return False
                pt = await pg.evaluate("([r,f])=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]*f)/360*b.height]}", [r, frac])
                await pg.mouse.click(*pt, button=button); return True
            async def to_fight(banked=False):
                """Fresh Monday to the first contact; with the steps on, `tonight` and `portal` done by hand and [1] pressed at `skills`."""
                await start()
                if not banked:
                    check(await until("(L.tut.cur()||{}).id === 'tonight'", 8000), 'the 20:00 story')
                    for _ in range(12):
                        if (await ev("(L.tut.cur()||{}).id")) != 'tonight': break
                        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
                    check(await until("(L.tut.cur()||{}).id === 'portal'", 15000), 'the portal step')
                    await pg.wait_for_timeout(1200); await ring_click(); await pg.wait_for_timeout(500)
                else:
                    check(await until("n.location === 'town' && n.gate == null", 20000), 'town (the steps banked: no box)')
                    await ev("L.tut.cur() && 0"); await go('townSpot|portal'); await pg.wait_for_timeout(500)
                check(await until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'the raid starts and the first pack is in reach')
                await pg.evaluate(REC)
            return pg, ev, go, until, ring_click, to_fight, errs, cx, start
        # ------------------------------------------------------------------ 1. the first pack, fought for real
        pg, ev, go, until, ring_click, to_fight, errs, cx, start = await session()
        await to_fight()
        check(await until("(L.tut.cur()||{}).id === 'skills'", 10000), 'skills opens at contact')
        await pg.wait_for_timeout(1200); await pg.keyboard.press('Digit1')
        check(await until("L.tut.banked('skills')", 3000), 'pressing [1]: skills done')
        check(await until("n.floorLoot.some(l => l.entry.kind === 'item')", 90000), 'the first pack falls and its item lands')
        rec = await pg.evaluate("()=>window.__rec")
        held = [r for r in rec if r['alive'] > 0]
        check(len(held) > 30 and all(r['loot'] == 0 and r['gold'] == 0 for r in held), f"no item and no gold on the floor in any of {len(held)} frames while an enemy stood or waited")
        land = next(r for r in rec if r['loot'] > 0)
        check(land['alive'] == 0, 'it lands with nobody left')
        check(await until("(L.tut.cur()||{}).id === 'loot'", 8000), 'loot opens')
        await pg.screenshot(path='test/shots/firstdrop_loot.png')
        rec = await pg.evaluate("()=>window.__rec")
        t_land = next(r['t'] for r in rec if r['loot'] > 0); t_loot = next((r['t'] for r in rec if r['cur'] == 'loot'), None)
        check(t_loot is not None and (t_loot - t_land) / 1000 >= 0.9, f"loot opened {((t_loot or 0) - t_land) / 1000:.2f} s after the landing (at least FIRST_DROP_BEAT_SEC)")
        await pg.wait_for_timeout(700); await pg.keyboard.press('Space')
        check(await until("L.tut.banked('loot')", 3000), 'Space: the item is taken, loot done')
        check(await until("n.fresh.length > 0 || g.bag.some(e => e.kind === 'item')", 4000), 'the item is in the bag')
        t_pick = await pg.evaluate("()=>performance.now()")
        # gear: not before 5 s of game time, then at a calm moment
        t0 = await ev("n.threat"); opened = None
        for _ in range(1200):
            if (await ev("(L.tut.cur()||{}).id")) == 'gear': opened = True; break
            await pg.wait_for_timeout(50)
        t1 = await ev("n.threat")
        gl = json.loads(await ev("JSON.stringify(L.tut.log)")); gcur = await ev("L.tut.cur()")
        check(bool(opened), 'gear opens')
        check(t1 - t0 >= 4.8, f"gear opened {t1 - t0:.1f} s of game time after the pickup (GEAR_STEP_DELAY_SEC 5, a fight in between adds its length and the gap)")
        await pg.screenshot(path='test/shots/firstdrop_gear.png')
        await pg.wait_for_timeout(700); await ring_click(0.5, 'right'); await pg.wait_for_timeout(500)
        gl = json.loads(await ev("JSON.stringify(L.tut.log)")); g = next((l for l in gl if l['id'] == 'gear'), None)
        check(g is not None and g.get('from') is not None and g.get('at') is not None, f"the overlay log shows gear: pickup {g and g.get('from')} s, opened {g and g.get('at')} s, waited for '{g and g.get('wait')}'")
        check(await ev("L.tut.banked('gear')"), 'a real right-click wears it: gear done')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await cx.close()
        # ------------------------------------------------------------------ 2. the pack killed inside 2 s of skills ending
        pg, ev, go, until, ring_click, to_fight, errs, cx, start = await session()
        await to_fight()
        check(await until("(L.tut.cur()||{}).id === 'skills'", 10000), 'skills opens at contact')
        await pg.wait_for_timeout(800); await pg.keyboard.press('Digit1')
        await until("L.tut.banked('skills')", 3000)
        await ev("n.enemies.forEach(e => { e.hp = 0 }); 0")   # the debug cheat: the pack is dead inside a frame
        check(await until("n.floorLoot.some(l => l.entry.kind === 'item')", 3000), 'the pack died: the item lands')
        rec = await pg.evaluate("()=>window.__rec")
        t_land = next(r['t'] for r in rec if r['loot'] > 0)
        await pg.wait_for_timeout(1000)
        check((await ev("(L.tut.cur()||{}).id")) != 'loot', f'1.0 s after the landing, loot is still waiting (the gap is not up)')
        check(await until("(L.tut.cur()||{}).id === 'loot'", 4000), 'then it opens')
        log = json.loads(await ev("JSON.stringify(L.tut.log)")); sk = next(l for l in log if l['id'] == 'skills')
        rec = await pg.evaluate("()=>window.__rec"); t_loot = next((r['t'] for r in rec if r['cur'] == 'loot'), None)
        check(t_loot is not None and (t_loot - t_land) / 1000 >= 1.0, f'loot opened {((t_loot or 0) - t_land) / 1000:.2f} s after the landing, never sooner than 2 s after skills ended (skills ended at {sk["end"]} s)')
        await cx.close()
        # ------------------------------------------------------------------ 3 and 4. worn inside the 5 s: right-click, then drag
        for how in ('rightclick', 'drag'):
            pg, ev, go, until, ring_click, to_fight, errs, cx, start = await session()
            await to_fight()
            await until("(L.tut.cur()||{}).id === 'skills'", 10000); await pg.wait_for_timeout(800); await pg.keyboard.press('Digit1'); await until("L.tut.banked('skills')", 3000)
            await ev("n.enemies.forEach(e => { e.hp = 0 }); 0")
            await until("(L.tut.cur()||{}).id === 'loot'", 6000); await pg.wait_for_timeout(600); await pg.keyboard.press('Space')
            check(await until("L.tut.banked('loot')", 3000), f'{how}: the item is taken')
            await until("g.bag.some(e => e.kind === 'item')", 4000); await pg.wait_for_timeout(1500)
            check((await ev("(L.tut.cur()||{}).id")) != 'gear', f'{how}: gear is not open 1.5 s after the pickup')
            id_ = await ev("g.bag.find(e => e.kind === 'item').id")
            ctr = lambda r: pg.evaluate("r=>{const b=document.getElementById('stage').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
            r = await pg.evaluate("(id)=>window.__lootnight.tut.targetRect('bagItem', String(id))", id_)
            r = r or [497, 134, 21, 21]   # the first bag cell (the screenshot shows it there; the engine's rect only resolves once a step rings it)
            if how == 'rightclick':
                pt = await ctr(r); await pg.mouse.click(*pt, button='right')
            else:
                w = await pg.evaluate("(id)=>window.__lootnight.tut.targetRect('wearer', id)", id_)
                w = w or [495, 20, 33, 40]   # Dutch's card
                pt = await ctr(r); dst = await ctr(w)
                await pg.mouse.move(*pt); await pg.mouse.down(); await pg.mouse.move(pt[0] + 12, pt[1] + 4, steps=4); await pg.mouse.move(*dst, steps=10); await pg.wait_for_timeout(150); await pg.mouse.up()
            await pg.wait_for_timeout(500)
            check(await ev("g.heroes.some(h => Object.keys(h.gear).length > 0)"), f'{how}: it is worn (the equip plays as always)')
            check(await ev("L.tut.banked('gear')"), f'{how}: gear is banked')
            await pg.wait_for_timeout(7000)
            cur_ids = await pg.evaluate("()=>window.__rec.map(r=>r.cur)")
            check('gear' not in cur_ids and not any(l['id'] == 'gear' for l in json.loads(await ev("JSON.stringify(L.tut.log)"))), f'{how}: gear never showed (not in 7 s more, nor in the log)')
            check(not errs, f'{how}: no page errors ' + ' / '.join(errs[:2]))
            await cx.close()
        # ------------------------------------------------------------------ 5. a second New game, the steps banked
        pg, ev, go, until, ring_click, to_fight, errs, cx, start = await session()
        await to_fight()
        await until("(L.tut.cur()||{}).id === 'skills'", 10000); await pg.wait_for_timeout(600); await pg.keyboard.press('Digit1'); await until("L.tut.banked('skills')", 3000)
        await ev("n.enemies.forEach(e => { e.hp = 0 }); 0")
        await until("(L.tut.cur()||{}).id === 'loot'", 6000); await pg.wait_for_timeout(600); await pg.keyboard.press('Space'); await until("L.tut.banked('loot')", 3000)
        await until("g.bag.some(e => e.kind === 'item')", 4000)
        for _ in range(60):
            if (await ev("(L.tut.cur()||{}).id")) == 'gear': break
            await pg.wait_for_timeout(100)
        await ring_click(0.5, 'right'); await pg.wait_for_timeout(400)
        await ev("L.tut.did('portal'); L.tut.did('tonight'); 0")
        await pg.goto(url); await pg.wait_for_timeout(600)
        await start()
        for _ in range(60):
            if await ev("n.location === 'town'"): break
            await pg.wait_for_timeout(100)
        await ev("L.tut.did('tonight'); L.tut.did('portal'); 0"); await pg.wait_for_timeout(300)
        await go('townSpot|portal')
        check(await until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'second New game: the first pack is in reach')
        await pg.evaluate(REC)
        check(await until("n.floorLoot.some(l => l.entry.kind === 'item')", 90000), 'the pack falls and its item lands')
        rec = await pg.evaluate("()=>window.__rec"); held = [r for r in rec if r['alive'] > 0]
        check(len(held) > 30 and all(r['loot'] == 0 and r['gold'] == 0 for r in held), f"steps banked: still no item and no gold in {len(held)} frames while an enemy stood")
        check(all(r['cur'] == '' for r in rec), 'and no box opened at all')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
