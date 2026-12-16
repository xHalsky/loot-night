# The step engine in the browser (O2, #458; claude/loot-night-onboarding-route.md §2, §3): under automation the tutorial is off
# unless asked (__lnTutorials). Asked, on a fresh Monday: the 20:00 story holds the night (Enter page by page); the portal step
# (do) pauses the game, a real click off its target reaches nothing (the nudge), a real click on the cathedral does it; in the
# dungeon the skills step pauses the game, a wrong key reaches nothing, [1] does it; banked in lootnight.prefs; a reload and a
# new game don't show them again; pause > How to play lists them by night; Show tutorials again brings them back. Stills
# test/shots/tut_*.png. Run after `npm run build`.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720})
        pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
        url = 'file://' + os.path.abspath('dist/index.html')
        await pg.goto(url); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300); await go('skipIntro'); await pg.wait_for_timeout(1500)
        check(await ev("L.tut.cur()") is None, 'under automation the tutorial is off (the bots play without it)')
        await pg.add_init_script("window.__lnDay = 0; window.__lnTutorials = true; if (!localStorage.getItem('lootnight.prefs')) localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
        await pg.goto(url); await pg.wait_for_timeout(500)
        async def start():
            await go('newGame'); await pg.wait_for_timeout(300); await go('skipIntro'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(800)
            await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
        async def until(js, ms=8000):
            for _ in range(ms // 100):
                if await ev(js): return True
                await pg.wait_for_timeout(100)
            return False
        await start()
        check(await until("(L.tut.cur()||{}).id === 'tonight'"), "20:00: his story page (tonight)")
        await pg.wait_for_timeout(500); await pg.screenshot(path='test/shots/tut_story.png')
        t0 = await ev("n.threat"); await pg.wait_for_timeout(400); check(await ev("n.threat") == t0, 'a story page holds the night')
        for _ in range(12):
            if (await ev("(L.tut.cur()||{}).id")) != 'tonight': break
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
        check(await ev("L.tut.banked('tonight')"), 'Enter page by page: done, banked')
        check(await until("(L.tut.cur()||{}).id === 'portal'", 15000), 'the portal step (do)')
        await pg.wait_for_timeout(300); await pg.screenshot(path='test/shots/tut_do.png')
        loc = await ev("n.location"); t0 = await ev("n.threat"); await pg.wait_for_timeout(500)
        check(await ev("n.threat") == t0, 'the game is paused under a do step')
        r = await ev("L.tut.rect()"); cb = await pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width/640]}")
        at = lambda x, y: (cb[0] + x * cb[2], cb[1] + y * cb[2])
        n0 = len(await ev("L.tut.dead()"))
        await pg.mouse.click(*at(600, 20)); await pg.wait_for_timeout(300)
        check((await ev("(L.tut.cur()||{}).id")) == 'portal' and await ev("n.location") == loc and len(await ev("L.tut.dead()")) > n0, 'a real click off the target reaches nothing (the nudge, the dead-input log)')
        await pg.keyboard.press('KeyX'); await pg.wait_for_timeout(200); check((await ev("(L.tut.cur()||{}).id")) == 'portal', 'no close: a key, a click, Esc aside, it stays')
        tg = await ev("L.tut.arrow().target")
        await pg.mouse.click(*at(tg[0] + tg[2] / 2, tg[1] + tg[3] / 2)); await pg.wait_for_timeout(600)
        check(await ev("L.tut.banked('portal')"), f'a real click on the cathedral: done, banked (target {tg}, gate {await ev("n.gate")}, dead {await ev("L.tut.dead()")}, hits {await ev("JSON.stringify(L.tut.hits().live.filter(h=>h.act===\'townSpot\').map(h=>[h.arg,h.x,h.y,h.w,h.h]))")})')
        check(await until("n.location === 'dungeon' && n.phase === 'battle'", 30000), 'the raid starts')
        await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999; e.atk=0}); 0")
        check(await until("(L.tut.cur()||{}).id === 'skills'", 10000), 'the first fight: the skills step')
        await pg.wait_for_timeout(300); t0 = await ev("n.threat"); await pg.wait_for_timeout(400); check(await ev("n.threat") == t0, 'paused under it')
        await pg.keyboard.press('KeyQ'); await pg.wait_for_timeout(200)
        check((await ev("(L.tut.cur()||{}).id")) == 'skills', 'a wrong key reaches nothing')
        await pg.keyboard.press('Digit1'); await pg.wait_for_timeout(500)
        check(await ev("L.tut.banked('skills')"), 'pressing [1]: done, banked')
        seen = await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).tutorial.seen")
        check(seen.get('portal') and seen.get('skills') and seen.get('tonight'), 'banked in lootnight.prefs')
        # a reload and a new game: not again
        await pg.goto(url); await pg.wait_for_timeout(500); await start(); await pg.wait_for_timeout(2500)
        check((await ev("(L.tut.cur()||{}).id")) not in ('tonight', 'portal'), f'a reload and a new game: banked steps never come back ({await ev("(L.tut.cur()||{}).id")}, {await ev("JSON.stringify(L.tut.log.slice(-4).map(l=>l.id+':'+l.how))")})')
        # the record, by night
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
        if not await ev("g.paused"): await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
        await go('howtoOpen'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='test/shots/tut_record.png')
        rec = await pg.evaluate("()=>window.__lootnight.tut.record ? window.__lootnight.tut.record() : null")
        if rec: check(rec[0]['name'] == 'Monday' and any(i['id'] == 'skills' for i in rec[0]['items']), f'the record: Monday lists them ({[ (r["name"], [i["id"] for i in r["items"]]) for r in rec][:2]})')
        await go('tutReset'); await pg.wait_for_timeout(200)
        check(not await ev("L.tut.banked('portal')"), 'Show tutorials again: the bank is cleared')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
