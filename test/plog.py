# The playtest log and the results' two taps (#275) in Chrome: the log records a night's events with the names of
# docs/design/balance-targets.md section 3; the pause card has an Export log button that downloads it; the results
# show "How hard was that?" and "Play the next night?" in the results' own look, one tap each, logged. Stills:
# test/shots/plog_pause.png, plog_results.png. Run after `npm run build`.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a, g]) => { const e = document.createElement('button'); e.dataset.act = a; if (g !== null) e.dataset.arg = g; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, button: 0})); e.remove(); }"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
ok = True
def check(c, msg):
    global ok
    print(('ok   ' if c else 'FAIL ') + msg); ok = ok and bool(c)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}, accept_downloads=True)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 1')
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(500)
        await ev("L.launch.skip(); 0"); await pg.evaluate(GO, ['voiceOk', None]); await pg.evaluate(GO, ['howtoClose', None]); await pg.wait_for_timeout(500)
        await ev("g.realLifeOff = true; g.timeScale = 6; 0")
        await pg.evaluate(GO, ['travelToDungeon', None]) if False else None
        await pg.wait_for_timeout(2500)
        ev_names = await ev("[...new Set(L.plog.lines().map(l => l.e))]")
        check('night' in ev_names and 'screen' in ev_names, f'a night logs its start and the screens: {ev_names}')
        line = await ev("L.plog.lines().find(l => l.e === 'night')")
        check(all(k in line for k in ('n', 'c', 'f', 's')), f'every line carries the night, clock, floor, seconds: {line}')
        # pause: the card has Export log; its click downloads a JSON-lines file with the log
        await ev("g.timeScale = 1; g.paused = true; 0"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='test/shots/plog_pause.png')
        hits = await pg.evaluate("()=>{ const c = document.getElementById('modalArea'); return null }")
        r = await pg.evaluate("()=>{const r=document.getElementById('modalArea').getBoundingClientRect(); return [r.left,r.top,r.width/640]}")
        async with pg.expect_download() as dl:
            await pg.mouse.click(r[0] + (320 - 116 + 12 + 50) * r[2], r[1] + (180 - 57 + 114 - 26 + 7) * r[2])
        d = await dl.value
        path = await d.path(); lines = [json.loads(l) for l in open(path) if l.strip()]
        check(len(lines) >= 3 and all('e' in l for l in lines), f'Export log downloads the log ({len(lines)} lines, {d.suggested_filename})')
        check(await ev("g.paused"), 'the pause card stays up after the export')
        await ev("g.paused = false; 0")
        # the night ends (unplugged): straight to its morning, which has the two taps that night (#643); a tap sets and logs it
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); n.phoneScript=[]; n.visit.nextAt=1e9; g.realLifeOff = false; n.mood=100; 0")
        await pg.wait_for_timeout(2500); await pg.keyboard.press('Space')   # her picture waits for a press (0.417.0), then the dark
        for _ in range(200):
            if await ev("g.screen") == 'morning': break
            await pg.wait_for_timeout(50)
        check(await ev("g.screen") == 'morning', 'the night ended')
        await pg.wait_for_timeout(1600)
        await pg.screenshot(path='test/shots/plog_results.png')
        hits = await pg.evaluate("()=>window.__lootnight.resultsHits().filter(h => h.act === 'tapHard' || h.act === 'tapNext').map(h => [h.act, h.arg, h.x, h.y, h.w, h.h])")
        check(len(hits) == 7, f'five numbers and Yes, No: {len(hits)} chips')
        rr = await pg.evaluate("()=>{const r=document.getElementById('morningArea').getBoundingClientRect(); return [r.left,r.top,r.width/640]}")
        click = lambda h: pg.mouse.click(rr[0] + (h[2] + h[4] / 2) * rr[2], rr[1] + (h[3] + h[5] / 2) * rr[2])
        await click(next(h for h in hits if h[0] == 'tapHard' and h[1] == '4')); await pg.wait_for_timeout(200)
        await click(next(h for h in hits if h[0] == 'tapNext' and h[1] == 'yes')); await pg.wait_for_timeout(200)
        check(await ev("g.results.hard") == 4 and await ev("g.results.again") == 'yes', 'the taps set how hard (4) and the next night (yes)')
        taps = await ev("L.plog.lines().filter(l => l.e === 'tap')")
        check([t['q'] for t in taps] == ['hard', 'next'] and taps[0]['v'] == 4 and taps[1]['v'] == 'yes', f'both taps are logged: {taps}')
        check(await ev("g.screen") == 'morning', 'a tap does not leave the morning')
        names = await ev("[...new Set(L.plog.lines().map(l => l.e))]")
        check('night_end' in names and 'unplug' in names and 'bal' in names, f'the night end is logged: {names}')
        await pg.screenshot(path='test/shots/plog_results_tapped.png')
        check(not errs, f'no page errors {errs}')
        await b.close()
    print('PASS' if ok else 'FAIL')
    raise SystemExit(0 if ok else 1)
asyncio.run(main())
