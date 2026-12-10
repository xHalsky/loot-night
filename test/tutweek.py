# The tutorial on the later nights (#196, T3): each weekday's New tonight Heads-up at 20:00, then each of that night's
# Lessons and Pointers at its first use, with its target ringed (a rect on the frame). Everything else is banked first
# (lootnight.prefs), so each night's log holds only that night's new things. The spacing is shortened for speed
# (test/tutmonday.py checks the real spacing); the moments are forced through the game state.
# Also: the Goblin Fuel window banked as `fuel`, the dog's first hint is the Lesson (no card), the Q4 words gone.
# Run after `npm run build`; screens test/shots/tutweek_*.png, the log test/shots/tutweek.log.
T2 = 2500   # the 2 s gap between two callouts, and a little more
import asyncio, os, re, json
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
IDS = re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)
NIGHT = {
    1: ['new_tue', 'headset', 'chatTab', 'chatHs', 'chat', 'tired', 'late'],   # T5: talking to her is three steps, only those needed   # lean in's three: test/lean.py
    2: ['new_wed', 'ring', 'text', 'goodwill', 'raid'],
    3: ['new_thu', 'dog', 'fuel', 'cans', 'home', 'battery', 'call'],
    4: ['new_fri', 'asleep', 'comebed', 'witching'],
    5: ['new_sat', 'tease', 'lap', 'towel'],
}
fails, log = [], []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        url = 'file://' + os.path.abspath('dist/index.html')
        for day, ids in NIGHT.items():
            if os.environ.get('DAYS') and str(day) not in os.environ['DAYS']: continue
            cx = await b.new_context(viewport={'width': 1280, 'height': 720})
            seen = {i: 9 for i in IDS if i not in ids}
            await cx.add_init_script("window.__lnDay = %d; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % (day, json.dumps(seen)))
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.text.startswith('visit') and print('   ', m.text))
            ev = lambda js: pg.evaluate(EV, js)
            await pg.goto(url); await pg.wait_for_timeout(500)
            await ev("Object.assign(L.tut.T, {TUT_SPACING_SEC: 1.5, TUT_POINTER_GAP_SEC: 2.5, TUT_POINTER_WAIT_SEC: 30, TUT_POINTER_BASE_SEC: 1, TUT_POINTER_PER_CHAR: 0.01}); 0")
            await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(700)
            shown = set()
            async def wait_for(i, secs=8, act=None):   # the callout comes up; act: what the player does about it (JS), once it shows
                if await ev(f"L.tut.log.some(e => e.id === '{i}' && e.how !== 'dropped' && e.how !== 'passed by')"): return {'def': await ev(f"L.tut.def('{i}')"), 'id': i, 'early': True}, 'early'   # it already showed (an earlier step's moment)
                for _ in range(int(secs * 10)):
                    c = await ev("L.tut.cur()")
                    if c and c['id'] == i:
                        r = await ev("L.tut.rect()"); shown.add(i)
                        await pg.wait_for_timeout(250); await pg.screenshot(path=f'test/shots/tutweek_{day}_{i}.png')
                        if act: await ev(act + '; 0')
                        return c, r
                    await pg.wait_for_timeout(100)
                return None, None
            # 20:00: New tonight
            c, r = await wait_for(ids[0], 3)
            check(c is not None and c['def'].get('weight') == 'stop', f'{ids[0]}: his stopping thought at 20:00')
            if c: body = c['def']['body']; check(len(body.split(' / ')) <= 3, f'...{len(body.split(" / "))} pages ({body[:60]})')
            for _ in range(20):   # a press a page; Tuesday's and Thursday's goal follows as its own thought
                if not await ev("L.tut.cur() && L.tut.cur().def.weight==='stop'"): 
                    await pg.wait_for_timeout(T2)
                    if not await ev("L.tut.cur() && L.tut.cur().def.weight==='stop'"): break
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1200)
            await ev("n.apt.lastVisitEnd = 1e9; n.visit.nextAt = 1e9; n.phoneScript = []; n.dog.next = 1e9; n.dog.nextAt = 1e9; n.friendsLeft = 0; n.tease && (n.tease.left = 0); 0")
            # each id: the steps that make its moment ('go' an action, 'js' game state, 'wait' ms), what the player then does
            STEPS = {
                1: [('tired', [('js', "n.tired = 40; n.nextYawn = 0")], None),
                    ('headset', [('go', 'showExcel'), ('wait', 300), ('until', "!n.switching"), ('wait', 200), ('visit', 'peek'), ('type', "n.visit.stage === 'idle'", 40), ('go', 'showRpg'), ('wait', 300), ('until', "!n.switching")], None),
                    ('chatTab', [('js', "n.headset = true"), ('go', 'dbgVisit|chat')], 'chat'),
                    ('late', [('js', "n.visit.stage = 'idle'; n.visit.kind = 'peek'; n.clock = 24 * 60 + 59.8")], None)],
                2: [('ring', [('go', 'dbgCall|courier')], "g.night.interrupts = []"),
                    ('goodwill', [('js', "g.goodwill = Math.min(100, g.goodwill + 5)")], None),
                    ('raid', [('js', "g.goodwill = 45")], None),
                    ('text', [('go', 'showExcel'), ('wait', 300), ('until', "!n.switching"), ('wait', 200), ('visit', 'peek'), ('type', "n.visit.stage === 'idle'", 40)], None)],
                3: [('dog', [('go', 'dbgDog'), ('until', "n.dog.stage === 'up'")], "g.night.dog.pet = 0.3"),
                    ('home', [('js', "g.cash = Math.max(g.cash, 200)")], None),
                    ('call', [('go', 'dbgCall|friends'), ('wait', 300), ('go', 'openPhone'), ('wait', 300), ('go', 'speaker'), ('wait', 300)], 'go:talk'),
                    ('battery', [('js', "n.home.batt = 100"), ('wait', 200), ('js', "n.home.batt = 96")], None),
                    ('cans', [('js', "n.game = null; n.interrupts = []; g.monsters = 3; n.cansHidden = false"), ('go', 'showExcel'), ('wait', 300), ('until', "!n.switching"), ('wait', 200), ('go', 'dbgVisit|snack')], None)],
                4: [('witching', [('js', "n.clock = 24 * 60 + 59.8")], None),
                    ('asleep', [('js', "n.apt.asleep = true; n.apt.wake = 0")], 'headsup'),
                    ('comebed', [('js', "n.apt.asleep = false"), ('go', 'dbgBedTease'), ('until', "n.visit.stage === 'in'")], None)],
                5: [('towel', [('go', 'dbgAsk|towel'), ('until', "!!n.herAsk")], None),
                    ('tease', [('js', "n.herAsk = null"), ('go', 'dbgVisit|tease'), ('until', "n.visit.stage === 'in'")], None),
                    ('lap', [('js', "n.visit.stage = 'idle'; n.visit.result = null"), ('wait', 500), ('go', 'dbgLapSit'), ('until', "n.visit.result === 'lap'", 30)], None)],
            }
            for i, steps, act in STEPS.get(day, []):
                for st in steps:
                    if st[0] == 'go': await pg.evaluate(GO, st[1])
                    elif st[0] == 'js': await ev(st[1] + '; 0')
                    elif st[0] == 'wait': await pg.wait_for_timeout(st[1])
                    elif st[0] == 'visit':   # her visit, now (a click can land in the alt-tab's blackout: again until she comes)
                        for _ in range(30):
                            if await ev("n.visit.stage !== 'idle'"): break
                            await pg.evaluate(GO, 'dbgVisit|' + st[1]); await pg.wait_for_timeout(200)
                    elif st[0] == 'type':   # look busy in Excel (she leaves sooner while you type, #55) until it holds
                        for _ in range(int(st[2] * 6)):
                            if await ev(st[1]) and not await ev("!!n.lap"): break
                            if await ev("!!n.lap && n.lap.stage === 'ask'"): await pg.evaluate(GO, 'lapAns|0')   # she leans in after a good visit: be sweet
                            else: await pg.keyboard.press('7')
                            await pg.wait_for_timeout(150)
                    elif st[0] == 'until':
                        for _ in range(int((st[2] if len(st) > 2 else 20) * 10)):
                            if await ev(st[1]): break
                            await pg.wait_for_timeout(100)
                c, r = await wait_for(i, 12)
                if c is None: print('   state:', await ev("JSON.stringify([n.visit.stage, n.visit.result, n.monitor, L.tut.queue, L.tut.cur(), n.pre, !!n.game, n.phoneDown, L.tut.clear(), L.tut.log.slice(-2)])"))
                for _ in range(5):   # its ring: the target may need a frame or two (the phone going down, the dog's jump)
                    if r is not None: break
                    await pg.wait_for_timeout(100); r = await ev("L.tut.cur() && L.tut.cur().def.form === 'thought' ? (L.tut.arrow() || {}).target : L.tut.rect()")   # T7: a thought's arrow points at it (its target isn't a click zone)
                if i == 'comebed':   # T7: a passing thought never shows over a visit (thoughts §2), and her ask is one: it drops (flagged for Paweł)
                    check(c is None and await ev("L.tut.cur() === null || L.tut.cur().id !== 'comebed'"), 'comebed: never over her visit (it would cover the Coming pill)'); shown.add(i); continue
                check(c is not None, f'{i}: shows at its first use ({c and c["def"]["form"]}, "{c and c["def"]["title"]}": {c and c["def"]["body"]})')
                if c and c['def'].get('target'): check(r is not None, f'...its target ringed {r}')
                if act == 'chat':   # T5: the steps she needs, one at a time: Tab to Excel, the headset off, then her answers
                    await pg.evaluate(GO, 'showExcel'); await pg.wait_for_timeout(300)
                    for _ in range(100):
                        if not await ev("n.switching"): break
                        await pg.wait_for_timeout(100)
                    c2, r2 = await wait_for('chatHs', 8)
                    check(c2 is not None and r2 is not None, f'chatHs: next, its arrow on your head {r2} ("{c2 and c2["body"]}")')
                    await pg.keyboard.press('h'); await pg.wait_for_timeout(300)
                    c3, r3 = await wait_for('chat', 15)
                    check(c3 is not None and r3 is not None and r3[0] < 296, f'chat: then her answers {r3} ("{c3 and c3["body"]}")')
                    await pg.screenshot(path=f'test/shots/tutweek_{day}_chat_answers.png')
                    await pg.evaluate(GO, 'chatAnswer|0'); await pg.wait_for_timeout(400)
                    check(await ev("L.tut.banked('chatTab') && L.tut.banked('chatHs') && L.tut.banked('chat')"), 'chat: each step banked on its own')
                elif act == 'headsup':   # a stopping thought (T7): a press a page
                    for _ in range(10):
                        if not await ev("L.tut.cur() && L.tut.cur().def.weight==='stop'"): break
                        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
                elif act == 'go:talk': await pg.evaluate(GO, 'talk|' + str(await ev("n.game.need")))
                elif act: await ev(act + '; 0')
                await pg.wait_for_timeout(400)
            for _ in range(40):   # the last one ends first, so the log has it
                if not await ev("L.tut.cur()"): break
                await pg.wait_for_timeout(100)
            log.append(f'--- {["", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day]}')
            for e in await ev("L.tut.log.map(e => [e.clock, e.id, e.form, e.secs, e.how, e.seen, e.variant ?? -1, JSON.stringify(e.slots || {}), e.body || ''])"):
                log.append('  %s  %-9s %-8s %5s s  %-8s %s %s %s' % (e[0], e[1], e[2], e[3], e[4], '' if e[5] is None else ('on screen' if e[5] else 'NOT ON SCREEN'), ('v%d %s' % (e[6], e[7])) if e[6] >= 0 else '', e[8]))
                check(e[1] in ids, f'{e[1]}: only tonight\'s new things in the log')
                if e[4] not in ('dropped', 'passed by', 'waits') and e[3] >= 0.5: check(e[5] is not False, f'{e[1]}: what it names was on screen (T5)')
            check(not errs, f'no page errors {errs[:2]}')
            await cx.close()
        # the Goblin Fuel window: banked as fuel (Thursday, tired, cans in the drawer)
        cx = await b.new_context(viewport={'width': 1280, 'height': 720})
        seen = {i: 9 for i in IDS if i != 'fuel'}
        await cx.add_init_script("window.__lnDay = 3; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps(seen))
        pg = await cx.new_page(); ev = lambda js: pg.evaluate(EV, js)
        await pg.goto(url); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(700)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1000)
        await ev("n.apt.lastVisitEnd = 1e9; n.visit.nextAt = 1e9; n.phoneScript = []; n.dog.next = 1e9; g.monsters = 3; n.tired = 40; 0"); await pg.wait_for_timeout(800)
        check(await pg.evaluate("()=>document.getElementById('rsSmall').style.display") == 'block', 'tired with cans: the Goblin Fuel window opens by itself')
        await pg.screenshot(path='test/shots/tutweek_fuel.png')
        check(await ev("L.tut.banked('fuel')") and await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).tutorial.seen.fuel") == 1, '...banked as fuel in lootnight.prefs')
        await cx.close()
        # the Q4 words: none on Excel's sheet, the Shop or the morning (the report's own name aside)
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
        html = open('dist/index.html').read()
        for bad in ["'Q4 tonight'", 'Your Q4 pay', 'Q4 last night', 'Q4 makes half']:
            check(bad not in html, f'no "{bad}" in the build')
        for good in ["Tonight's pay", 'Your pay is up 25%', 'Excel pay', 'Excel makes half the Noise.']:   # the morning's row (#205)
            check(good in html, f'"{good}" in the build')
        await cx.close()
        await b.close()
    open('test/shots/tutweek.log', 'w').write('\n'.join(log) + '\n'); print('\n'.join(log))
    print('PASS' if not fails else f'{len(fails)} FAILED')

asyncio.run(main())
