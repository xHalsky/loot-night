# P4 (#283): the first Monday's turn played through in the browser, three times: the question answered by a click, by Enter, by
# Space; Got it on "Your cover" closed by a real mouse click, Enter, Space (Excel in front each time). A sampler reads the open
# windows every frame from the question to the end of `lie`: never two at once, her window gone before Excel opens, and the
# question has no bar. Run after a build. Stills of the first run: docs/review/p4/ (STILLS=1).
import asyncio, os, sys, json
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse'})); e.remove();}"
STILLS = os.environ.get('STILLS') == '1'; OUT = 'docs/review/p4'
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def run(b, ans, got, shots):
    import time
    VID = os.environ.get('VIDEO') == '1' and shots
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}, **({'record_video_dir': '/tmp/p4video', 'record_video_size': {'width': 1280, 'height': 720}} if VID else {}))
    pg = await cx.new_page(); T0 = time.time(); marks = {}; errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.add_init_script("window.__lnTutorials = true")
    ev = lambda js: pg.evaluate(EV, js)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(900)
    async def until(js, secs=10):
        for _ in range(int(secs * 10)):
            try:
                if await ev(js): return True
            except Exception: pass
            await pg.wait_for_timeout(100)
        return False
    async def shot(name):
        if shots: await pg.screenshot(path=f'{OUT}/{name}.png')
    await until("L.title().introDone"); await pg.keyboard.press('Enter'); await until("L.prologue.on()", 5)
    await pg.click('#skipIntro'); await until("g.screen==='night' && n", 5); await pg.wait_for_timeout(1500)
    await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(800)
    await pg.wait_for_timeout(5000); await shot('her-panel-5s-into-the-launch')
    for _ in range(40):
        if await ev("L.tut.cur() && L.tut.cur().kind!=='do'"): await pg.keyboard.press('Enter')
        if await ev("n.location==='town' && !L.tut.cur()"): await shot('town-before-first-run')
        if await ev("n.location==='dungeon'"): break
        if await ev("n.location==='town' && (L.tut.banked('portal') || (L.tut.cur() && L.tut.cur().id==='portal'))"): await pg.evaluate(GO, 'portal')
        await pg.wait_for_timeout(500)
    await ev("n.clock = 20*60+58")
    for i in range(400):
        await pg.wait_for_timeout(300)
        st = await ev("n.turn && n.turn.stage")
        if await ev("n.phase==='mapChoice'"): await pg.evaluate(GO, 'path|0')
        if await ev("L.tut.cur() && L.tut.cur().kind!=='do'") and st == 'allow': await pg.keyboard.press('Enter')
        if await ev("L.tut.cur() && L.tut.cur().kind==='do' && L.tut.cur().id!=='portal'"): await ev("L.tut.did(L.tut.cur().id); 0")   # O2: a do step has no close: the player does it
        if await ev("n.floorLoot.length>0 && n.turn.stage==='allow' && !L.modals().length"): await pg.keyboard.press('Space')
        if await ev("n.location==='town' && !L.tut.cur()"): await pg.evaluate(GO, 'portal')   # the run ended before the calm moment: another
        if await ev("n.location==='town' && n.clock < 20*60+58"): await ev('n.clock = 20*60+58')
        if False: print('   w', await ev("[n.location, n.phase, n.clock|0, n.turn && n.turn.stage, n.visit.stage, n.monitor, L.tut.cur() && L.tut.cur().id, n.floorLoot.length]"))
        if i % 10 == 0 and (await ev("n.clock>=1260 && n.location==='dungeon' && (n.phase==='walk'||n.phase==='mapChoice')")): print('   not ready:', await ev("JSON.stringify({still:!!n.still,gate:n.gate,fallen:!!n.fallen,curio:!!n.curio,descend:!!n.descend,door:!!n.door,hold:n.floorLoot.some(l=>l.hold),quiet:L.tut.cur()&&L.tut.cur().id,visit:n.visit.stage,mon:n.monitor,sw:!!n.switching,off:n.monitorOff,game:!!n.game,pre:!!n.pre,lap:!!n.lap,lean:!!n.lean,peek:!!n.peeking})"))
        if st == 'ask': break
    if st != 'ask': print('   stuck:', await ev("JSON.stringify([n.location, n.phase, n.clock|0, n.turn, n.visit.stage, n.monitor, L.tut.cur() && L.tut.cur().id, n.still && n.still.id, n.floorLoot.length, g.paused, !!n.game])"))
    # the sampler: every frame, the windows that take input and the stage
    await pg.evaluate("""()=>{window.__samp=[]; const L=window.__lootnight; const f=()=>{const n=L.S.g.night; if(n&&n.turn) window.__samp.push([performance.now()|0, n.turn.stage, L.modals(), n.monitor, !!n.switching, L.tut.cur()&&L.tut.cur().id]); requestAnimationFrame(f)}; f()}""")
    marks['ask'] = time.time() - T0
    check(st == 'ask', f'[{ans}/{got}] the question came up at 21:00')
    await until("(window.__lootnight.askHits||[]).some(h=>h.act==='turnAnswer')", 4)   # #378: her question is in the dialogue window
    await pg.wait_for_timeout(300)
    await shot('turn-question'); hits = await ev("window.__lootnight.askHits || []"); print('   hits', [h['act']+':'+str(h.get('arg')) for h in hits])
    check(not any('bar' in json.dumps(h) for h in hits) and await ev("!L.herView || !JSON.stringify(L.herView()).match(/\"bar\"|\"secs\"/)") , f'[{ans}/{got}] the question has no time bar and no seconds')
    if ans == 'click':
        h0 = [h for h in hits if h['act'] == 'turnAnswer' and h['arg'] == '0'][0]
        pt = await pg.evaluate("h=>{const b=document.getElementById('stage').getBoundingClientRect(); return [b.left+(h.x+h.w/2)/640*b.width, b.top+(h.y+h.h/2)/360*b.height]}", h0)   # the dialogue window's grid (#378)
        await pg.mouse.move(*pt); await pg.wait_for_timeout(150); await pg.mouse.click(*pt)
    else: await pg.keyboard.press('Enter' if ans == 'enter' else 'Space')
    await pg.wait_for_timeout(1000); await shot('turn-her-reply')
    check(await ev("n.turn.stage") == 'reply' and not await ev("L.tut.hits().her.some(h=>h.act==='turnAnswer')"), f'[{ans}/{got}] answered: the pills are gone, her reply is up')
    okx = await until("n.turn.stage==='excel'", 6)
    if not okx: print('   state:', await ev("JSON.stringify([n.turn, n.monitor, !!n.switching, L.tut.cur() && L.tut.cur().id, L.modals(), g.timeScale, g.paused])"))
    check(okx, f'[{ans}/{got}] Excel opens')
    okl = await until("n.monitor==='excel' && !n.switching && L.tut.cur() && L.tut.cur().id==='lie'", 10)
    if not okl: print('   lie state:', await ev("JSON.stringify([L.tut.clear(), L.tut.queue, L.tut.cur() && L.tut.cur().id, n.turn && n.turn.stage, n.monitor, !!n.switching, L.tut.log.slice(-4)])"))
    check(okl, f'[{ans}/{got}] `Your cover` comes once Excel is up and not switching')
    await pg.wait_for_timeout(1200); await shot('lie-over-excel')
    coach = await pg.evaluate("window.__lnCoach()"); g0 = [h for h in coach if h.get('act') == 'tutGot'][0]   # T7: a stopping thought: the whole frame goes on
    presses = 0
    for _ in range(10):   # a press a page (it types out first if a page is still typing)
        if not await ev("L.tut.cur() && L.tut.cur().id==='lie'"): break
        if got == 'click':
            pt = await pg.evaluate("h=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(h.x+h.w/2)/640*b.width, b.top+(h.y+h.h/2)/360*b.height]}", g0)
            await pg.mouse.move(*pt); await pg.mouse.click(*pt)
        else: await pg.keyboard.press('Enter' if got == 'enter' else 'Space')
        presses += 1; await pg.wait_for_timeout(250)
    check(await until("!(L.tut.cur() && L.tut.cur().id==='lie')", 3) and 3 <= presses <= 7, f'[{ans}/{got}] his thought `lie` goes page by page and closes ({got}, {presses} presses for 3 pages)')
    await pg.wait_for_timeout(800); marks['end'] = time.time() - T0
    s = await pg.evaluate("window.__samp")
    check(all(len([m for m in r[2] if m != 'opener']) <= 1 for r in s), f'[{ans}/{got}] at most one window open on any of {len(s)} frames: ' + str(sorted({tuple(r[2]) for r in s})))
    i_ex = next((i for i, r in enumerate(s) if r[1] == 'excel'), None)
    check(i_ex is not None and not any('turn' in r[2] for r in s[i_ex:]), f'[{ans}/{got}] her window had closed before Excel opened')
    check(not any(r[5] == 'lie' and r[4] for r in s), f'[{ans}/{got}] `lie` never up while the switch runs')
    check(not errs, f'[{ans}/{got}] no page errors {errs}')
    await pg.close(); await cx.close()
    if VID: print('   marks', marks)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for i, (ans, got) in enumerate([x for x in [('click', 'click'), ('enter', 'enter'), ('space', 'space')] if not os.environ.get('ONLY') or x[0] == os.environ['ONLY']]): await run(b, ans, got, STILLS and i == 0)
        await b.close()
    print('\nPASS' if not fails else f'\n{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
