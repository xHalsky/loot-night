# E6 (#547): the Eclipse's teasers through week one, in Chrome: each night's 20:00 chat with its screenshot bubble, the screenshot opened by a
# real click (and shut by Esc, the chat still up), the login plate's stages, the town's seven moons, the strangers, her Saturday note's card.
# Stills in test/shots/tease/. python3 test/scripts/ecl_tease.py [k ...] [--only chat,plate,moon,note]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from playwright.async_api import async_playwright
OUT = 'test/shots/tease'; fails = []
only = next((a.split('=')[1].split(',') for a in sys.argv if a.startswith('--only=')), ['chat', 'plate', 'moon', 'app', 'note'])
KS = [int(a) for a in sys.argv[1:] if a.isdigit()] or [2]
DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
SHOT = [None, 'shot_leak', 'shot_teaser', 'shot_sword', 'shot_town', 'shot_four', None]
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def launch(b, k, day):
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); P = Page(pg, k); pg.on('pageerror', lambda e: P.errs.append((e.stack or str(e))[:400]))
    await pg.add_init_script(f"window.__lnDay = {day}; localStorage.setItem('lootnight.prefs', JSON.stringify({{music: false, launch: true, tutorial: {{off: true, seen: {{}}, shows: {{}}}}}}))")
    await pg.goto(URL); await pg.wait_for_timeout(900); await pg.mouse.click(320 * k, 180 * k); await P.go('newGame'); await P.wait(600)
    return P
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in KS:
            if 'chat' in only:
                for d in range(7):
                    P = await launch(b, k, d); await P.ev('L.launch.skip(); 0'); await P.wait(5000 if d else 1500)
                    (await P.shot()).save(f'{OUT}/chat_{d}{DAYS[d]}_x{k}.png')
                    if SHOT[d]:
                        h = await P.pg.evaluate("window.__lnPhone().filter(h => h.act === 'photoOpen').map(h => [h.x, h.y, h.arg])[0]")
                        check(bool(h) and h[2] == SHOT[d], f'x{k} {DAYS[d]}: its screenshot is a bubble in the chat ({h})')
                        if h:
                            await P.pg.mouse.move(h[0], h[1]); await P.pg.mouse.click(h[0], h[1]); await P.wait(400); (await P.shot()).save(f'{OUT}/open_{d}{DAYS[d]}_x{k}.png')
                            gw = await P.ev('g.goodwill'); check(await P.ev(f"n.photo && n.photo.key === '{SHOT[d]}' && !!g.voice"), f'x{k} {DAYS[d]}: a real click opens it, the chat still up')
                            await P.pg.keyboard.press('Escape'); await P.wait(500); check(await P.ev("!n.photo && !!g.voice && !g.paused"), f'x{k} {DAYS[d]}: Esc shuts the picture, not the chat')
                            await P.go('voiceOk'); await P.wait(300); check(await P.ev(f"!g.voice && g.boysThread.some(l => l.s === 'photo' && l.text === '{SHOT[d]}' && l.seen)") and gw == await P.ev('g.goodwill'), f'x{k} {DAYS[d]}: it stays in The Boys\' chat, no Goodwill')
                    check(not P.errs, f'x{k} {DAYS[d]}: no page errors {P.errs[:1]}'); await P.pg.close()
            if 'plate' in only:
                for d in range(7):
                    P = await launch(b, k, d); await P.ev('L.launch.seek(28.5, true); 0'); await P.wait(500); (await P.shot()).save(f'{OUT}/plate_{d}{DAYS[d]}_x{k}.png'); check(not P.errs, f'x{k} {DAYS[d]}: the login, no page errors {P.errs[:1]}'); await P.pg.close()
            if 'moon' in only:
                for d in range(8):
                    P = await boot(b, k, day=d, dungeon=False); await P.wait(1500); (await P.shot()).save(f'{OUT}/moon_{d}{(DAYS + ["week2"])[d]}_x{k}.png'); check(not P.errs, f'x{k} night {d}: the town, no page errors {P.errs[:1]}'); await P.pg.close()
            if 'app' in only:   # later in the night: the gold dot, the screenshots in The Boys' chat, a real click there
                P = await launch(b, k, 2); await P.ev("g.boysThread = [{s: 'l', text: 'Billy: leaked from the test server', night: 0, day: 1, clock: 1200, stay: true}, {s: 'photo', text: 'shot_leak', night: 0, day: 1, clock: 1200, stay: true, seen: true}]; g.boysSeen = 2; g.nightsPlayed = 1; 0")
                await P.ev('L.launch.skip(); 0'); await P.wait(4000); await P.go('voiceOk'); await P.wait(300); await P.ev(QUIET); await P.ev("n.preMenu='phone'; n.phApp='home'; 0"); await P.wait(700); (await P.shot()).save(f'{OUT}/app_home_x{k}.png')
                await P.ev("n.phApp='messages'; 0"); await P.wait(400); (await P.shot()).save(f'{OUT}/app_messages_x{k}.png'); check(await P.ev('(g.boysSeen ?? 0) < g.boysThread.length'), f'x{k}: an unopened screenshot is unread')
                await P.go('phApp', 'boys'); await P.wait(500); (await P.shot()).save(f'{OUT}/app_boys_x{k}.png'); h = await P.pg.evaluate("window.__lnPhone().filter(h => h.act === 'photoOpen').map(h => [h.x, h.y, h.arg])")
                check(any(q[2] == 'shot_teaser' for q in h), f"x{k}: it is in The Boys' chat ({[q[2] for q in h]})")
                q = h[-1]; await P.pg.mouse.move(q[0], q[1]); await P.pg.mouse.click(q[0], q[1]); await P.wait(400); check(await P.ev("n.photo && n.photo.boys === true"), f'x{k}: a real click opens it there too'); (await P.shot()).save(f'{OUT}/app_open_x{k}.png')
                same = await P.ev("(() => { const t0 = performance.now(); L.pk.shot('shot_town'); return performance.now() - t0; })()"); print(f'     the town\'s screenshot took {same:.0f} ms to draw')
                check(not P.errs, f'x{k}: the phone, no page errors {P.errs[:1]}'); await P.pg.close()
            if 'note' in only:
                P = await boot(b, k, day=5, dungeon=False); await P.ev("n.note = {text: 'Tomorrow is ours. ♥ J', state: 'stuck'}; 0"); check(True, f'x{k}: Saturday\'s note'); await P.at(190, 36); await P.wait(200)
                await P.pg.mouse.down(); await P.pg.mouse.up(); await P.wait(1200); (await P.shot()).save(f'{OUT}/note_x{k}.png'); check(not P.errs, f'x{k}: the note, no page errors {P.errs[:1]}'); await P.pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
