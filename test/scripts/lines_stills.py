# The lines that changed on 2026-12-22 (#551 who can know it, #552 what Jessie knows), each where the game shows it, in Chrome at x2 and x3:
# the boys' chats, their texts over the phone, the party's bubbles, his thought, her note, her door, chat, evening, lean-in, lap sit, cuddle, morning.
# Stills in test/shots/lines/. After a build:  python3 test/scripts/lines_stills.py [2 3] [--only=chat,texts,...]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from playwright.async_api import async_playwright
OUT = 'test/shots/lines'; fails = []
ALL = ['chat', 'texts', 'bubbles', 'thought', 'note', 'door', 'evening', 'lean', 'lap', 'morning']
only = next((a.split('=')[1].split(',') for a in sys.argv if a.startswith('--only=')), ALL)
KS = [int(a) for a in sys.argv[1:] if a.isdigit()] or [2, 3]
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in KS:
            async def save(P, name, box=None):   # box: a crop on the grid
                im = await P.shot()
                if box: im = im.crop(tuple(v * k for v in box))
                im.save(f'{OUT}/{name}_x{k}.png')
            async def done(P, what): check(not P.errs, f'x{k} {what}: no page errors {P.errs[:1]}'); await P.pg.close()
            async def until(P, js, ms=12000):
                for _ in range(ms // 50):
                    if await P.ev(js): return True
                    await P.wait(50)
                return False
            if 'chat' in only:   # Tuesday at 20:00, and Tuesday again after the plug
                for name, replay in (('chat_tue', False), ('chat_replay', True)):
                    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); P = Page(pg, k); pg.on('pageerror', lambda e: P.errs.append(str(e)[:300]))
                    await pg.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, launch: true, tutorial: {off: true, seen: {}, shows: {}}}))")
                    await pg.goto(URL); await P.wait(900); await pg.mouse.click(320 * k, 180 * k); await P.go('newGame'); await P.wait(600)
                    if replay:
                        await P.ev('L.launch.skip(); 0'); await P.wait(600); await P.go('voiceOk'); await P.go('howtoClose'); await P.ev('n.mood = 100; 0'); await until(P, "g.screen === 'results'"); await P.go('morning'); await P.wait(300); await P.go('startNight'); await P.wait(900)
                    await P.ev('L.launch.skip(); 0'); await P.wait(5500); await save(P, name); await done(P, name)
            if 'texts' in only:   # the first descent's exchanges, Billy's line, the longest away texts
                for name, lines in (('invite1', [('Billy', 'come with me if you want to loot'), ('Mike', 'stay frosty'), ('Lance', 'i prefer the term "support main"')]), ('invite2', [('Mike', 'everyone in. good.'), ('Billy', 'i was here first'), ('Lance', 'you were not.')]),
                                    ('away', [('Mike', '41 seconds before that rare is legally mine'), ('Lance', "i've been healing a statue this whole time")]), ('away2', [('Billy', "dutch went dark. i'm pulling the next pack anyway"), ('Lance', 'mike misses you. so do i. a bit.')])):
                    P = await boot(b, k, day=1); await P.ev("g.realLifeOff = false; n.interrupts = []; n.phoneDown = 0; n.apt.lastVisitEnd = 1e9; 0"); await P.wait(300)
                    for who, x in lines: await P.ev(f"L.texts.in({who!r}, 'boys', {x!r}); 0"); await P.wait(150)
                    await P.wait(500); await save(P, 'texts_' + name, (140, 180, 400, 360)); await done(P, 'texts ' + name)
            if 'bubbles' in only:   # the party's: the lines whose bubbles are new, said by the engine
                for trig, want in (('BACK_EPIC', 'mike said goodbye'), ('BACK_EPIC', 'kept it safe'), ('BACK_EPIC', 'watched it go'), ('BACK_WIPE', 'healed everyone'), ('BACK_AGAIN', 'out of reasons')):
                    P = await boot(b, k, day=1); got = None; hush = {'mike said goodbye': [], 'kept it safe': ['you missed a rare. i watched it go.'], 'watched it go': ["there was a rare. i'd have kept it safe."]}.get(want, []); who = 'M' if want in ('kept it safe', 'watched it go') else 'L'
                    for _ in range(500):
                        await P.ev(f"for (const x of {hush}) L.party.bank().said['M|' + x] = L.party.bank().clock; L.party.say('{trig}', {{who: '{who}', slots: {{secs: 41, deaths: 2, gold: 340}}}}); 0"); await P.wait(60)
                        got = await P.ev("(b => b ? b.lines.join(' ') : '')(L.party.bubble())")
                        if got and want in got: break
                    check(bool(got) and want in got, f'x{k} {trig}: {want}'); await P.wait(250); await save(P, f'bubble_{trig}_{want.split()[-1]}', (150, 0, 640, 250)); await done(P, 'bubble ' + want)
            if 'thought' in only:
                P = await boot(b, k, day=0, prefs="(window.__lnTutorials = true, {music: false})"); await P.ev("n.apt.activity='yoga'; n.apt.room='living'; n.apt.moving=0; n.apt.t=60; n.visit.stage='idle'; L.tut.pin('lean1'); 0"); await P.wait(1200)
                check(await P.ev("(L.tut.cur()||{}).id === 'lean1'"), f'x{k}: lean1 while she does yoga'); await save(P, 'thought_yoga'); await done(P, 'thought')
            if 'note' in only:
                P = await boot(b, k, day=1, dungeon=False); await P.ev("n.note = {text: 'Your report has wings. Interesting. J', state: 'stuck'}; 0"); await P.at(190, 36); await P.wait(200); await P.pg.mouse.down(); await P.pg.mouse.up(); await P.wait(1200); await save(P, 'note'); await done(P, 'note')
            if 'door' in only:   # her first line, her sister, the fake-out's line in the feed
                P = await boot(b, k, day=2); await P.ev("g.realLifeOff=false; n.monitor='excel'; n.headset=false; 0"); n_seen = None
                for go_ in range(3):   # her first line past the Noise mark, the pool's third: three real peeks
                    await P.ev("n.visit.stage='idle'; n.say=[]; 0"); await P.go('dbgVisit', 'peek'); await P.ev("n.visit.lean=false; n.visit.fake=false; n.visit.cause='soon'; 0"); await until(P, "n.visit.stage === 'in'"); n_seen = await P.ev("n.visit.heard")
                check('heard something' in (n_seen or ''), f'x{k}: her door line ({n_seen})'); await P.ev("n.visit.quip=null; n.visit.t=9; n.say=[{text: 'I heard something. Still alive?', t: 5.4, max: 5.4}]; 0"); await P.wait(1800); await save(P, 'door_heard')   # her bubbles queue: this one alone
                await P.ev("n.visit.stage='idle'; n.say=[]; 0"); await P.go('dbgVisit', 'chat'); await P.ev("n.visit.lapSit=false; n.visit.fake=false; n.monitor='excel'; 0"); await until(P, "n.visit.result === 'chat'"); await P.ev("n.visit.chat.order[0]=1; n.visit.chat.line='\"My sister wants us over next week. Okay?\"'; n.visit.chat.t=12; 0"); await P.wait(3000); await save(P, 'chat_sister')
                await P.ev("n.visit.stage='idle'; n.visit.result=''; n.visit.chat=null; n.monitor='rpg'; 0"); await P.go('dbgVisit', 'peek'); await P.ev("n.visit.fake=true; n.visit.stage='passing'; n.visit.t=0.1; 0")
                check(await until(P, "n.log.some(l => /walked right past\\. Now she's in the /i.test(l.text))"), f"x{k}: the fake-out's line, once she is there"); await P.wait(300); await save(P, 'fakeout'); await done(P, 'door')
            if 'evening' in only:   # Tuesday: her callback after a catch, the menu, the rude answer's reaction, her send-off; then every other scene's menu
                for i, name in enumerate(['tue', 'thu', 'sat', 'satmia', 'p1', 'badday', 'p3', 'p4', 'p5', 'p6', 'p7', 'rain', 'sunday']):
                    if name[0] == 'p' or name == 'sat': continue
                    P = await boot(b, k, day={'tue': 1, 'thu': 3, 'satmia': 5, 'sunday': 6}.get(name, 2), dungeon=False)
                    await P.ev("g.herWeek = {...(g.herWeek||{}), rude: 0, catches: 1, dawnRun: 0, work: 0, last: {end: 'sleep', caught: 1, day: 0}}; 0"); await P.ev(f'L.prologue.eveningNow({i}); 0'); await P.wait(300)
                    async def key(): await P.pg.keyboard.press('Enter'); await P.wait(120); await P.pg.keyboard.press('Enter'); await P.wait(200)
                    await P.pg.keyboard.press('Enter'); await P.wait(300)
                    if name == 'tue': await save(P, 'evening_tue_1callback')
                    for _ in range(30):
                        if await P.ev('L.prologue.choosing()'): break
                        await P.pg.keyboard.press('Enter'); await P.wait(200)
                    await P.wait(300); await save(P, f'evening_{name}_2menu')
                    await P.pg.keyboard.press('Digit2' if name == 'sunday' else 'Digit3'); await P.wait(500); await P.pg.keyboard.press('Enter'); await P.wait(400); await save(P, f'evening_{name}_3reaction')
                    if name in ('tue', 'thu'): await P.pg.keyboard.press('Enter'); await P.wait(300); await P.pg.keyboard.press('Enter'); await P.wait(300); print('     send-off:', await P.ev("(L.prologue.view().say||{}).line")); await save(P, f'evening_{name}_4sendoff')
                    await done(P, 'evening ' + name)
            if 'lean' in only:
                for q in (0, 1, 2, 5, 6):
                    P = await boot(b, k, day=3); await P.ev("g.realLifeOff=false; n.headset=false; 0"); await P.go('dbgLap'); await until(P, "n.lap && n.lap.stage === 'ask'"); await P.ev(f"n.lap.q={q}; n.lap.order=[0,1,2]; n.lap.t=20; n.lap.line=JSON.stringify(L.lapQs()[{q}].q); 0"); await P.wait(2600); await save(P, f'lean_q{q}')
                    if q < 2:
                        await P.ev("n.lap.stage='react'; n.lap.t=0.05; n.lap.asked=9; n.lap.sweet=%d; n.lap.rude=%d; 0" % ((2, 0) if q == 0 else (0, 1))); await until(P, "n.lap && n.lap.stage === 'leave'"); await P.ev("n.lap.t=9; 0"); await P.wait(2200); await save(P, 'lean_leave_' + ('sweet' if q == 0 else 'rude'))
                    await done(P, f'lean q{q}')
            if 'lap' in only:
                for name, kind, res in (('lapsit_meh', 'chat', 'lapMeh'), ('lapsit_rude', 'chat', 'lapBad'), ('cuddle_good', 'cuddle', 'cuddleGood')):
                    P = await boot(b, k, day=5); await P.ev("g.realLifeOff=false; n.monitor='excel'; n.headset=false; g.goodwill=80; 0"); await P.go('dbgVisit', kind); await P.ev(f"n.visit.fake=false; n.visit.lapSit={'true' if kind == 'chat' else 'false'}; 0"); await until(P, "n.visit.stage === 'in' && n.visit.checked"); await P.ev(f"n.visit.result='{res}'; n.visit.t=30; 0"); await P.wait(1200); print('     ', await P.ev("JSON.stringify((L.herView().note||L.herView().line||L.herView().body||null))")); await save(P, name); await done(P, name)
            if 'morning' in only:
                for cans in (0, 1):
                    P = await boot(b, k, day=2, dungeon=False); await P.ev(f"n.mood=30; n.catches=0; n.fuel.cans={cans}; n.clock=30*60; 0"); await until(P, "g.screen === 'results'"); await P.go('morning'); await P.wait(1500); await save(P, f'morning_cans{cans}'); await done(P, f'morning, {cans} cans')
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
