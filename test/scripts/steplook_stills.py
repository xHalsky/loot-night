# The step's look (#473): a whole first Monday with the steps on (test/tutmonday.py's bot), a still of every step as it shows, at
# x2 or x3 (python3 test/scripts/steplook_stills.py 2|3), written to docs/review/step-look/ with a json line per step: the box, the
# arrow, the target's shape, the rows. Not a pass/fail test (test/steplook.py is).
import asyncio, os, json, time
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
import sys
K = int(sys.argv[1]) if len(sys.argv) > 1 else 2
OUT = os.environ.get('OUT', 'docs/review/step-look'); RECS = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnTutorials = true')
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
        pass
        check(await pg.evaluate("()=>!/Start Monday night|Your guild needs you/.test(document.body.innerText)"), 'the intro window never shows')
        # the title's buttons (#426): no autoplay flag here, so the browser blocks sound; one click on New game brings the
        # theme in and enters (the opener, since tutorials are on)
        for _ in range(160):
            if await ev("L.title().introDone"): break
            await pg.wait_for_timeout(50)
        check(await ev("g.screen") == 'title' and await ev("L.title().state") == 'suspended', 'the title waits, silent until the first click')
        await pg.mouse.click(320 * K, 280 * K); await pg.wait_for_timeout(300)   # New game's bar (grid 320, 280; the PC-98 window, 0.366.0)
        check(await ev("L.prologue.on()") and await ev("L.title().state") == 'running', 'one click on New game: the sound runs and the opener starts')
        # (g.screen is no proof of play: the Let's go close below and the callouts after it are)
        await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)   # the testers' skip, then the Let's go card (since the opener, #307)
        shots = set()
        async def shot(name):
            if name in shots: return
            shots.add(name); await pg.wait_for_timeout(1500)   # a story's first page has typed, the arrow has bobbed
            await pg.screenshot(path=f'{OUT}/{name}_x{K}.png')
            RECS.append({'id': name, 'k': K, 'tut': await ev("L.tut.arrow()")})
        async def ring_click(frac=0.5):
            r = await ev("L.tut.rect()")
            if not r: return False
            pt = await pg.evaluate("([r,f])=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]*f)/360*b.height]}", [r, frac])
            await pg.mouse.click(*pt); return True
        first_fight = None; reads_before_fight = []; last_c = 0; mx = [0]
        t_start = time.time(); t_end = t_start + 900; jumped = False; cleared_at = None; forced = 0
        while time.time() < t_end:
            if forced == 0 and await ev("L.tut.banked('gear') && n.phase === 'battle'") and not await ev("L.tut.cur()"): forced = 1; await pg.evaluate(GO, 'dbgFloor')   # the floor ends now: the first map (path)
            if forced == 1 and await ev("L.tut.banked('path') && n.phase === 'battle'") and not await ev("L.tut.cur()"): forced = 2; await pg.evaluate(GO, 'dbgFloor')   # the second map: home
            if not jumped and await ev("L.tut.banked('clear')"):
                if cleared_at is None: cleared_at = time.time()
                if (await ev("L.tut.banked('lean3')") or time.time() - cleared_at > 25) and not await ev("!!n.lean"):   # the clock to bedtime (chapter 4): the night's last minutes
                    jumped = True; await ev("n.clock = 23*60 + 57; 0"); t_end = max(t_end, time.time() + 260)
            c = await ev("L.tut.cur()")
            if int(time.time()) % 20 == 0 and globals().get('_dbg') != int(time.time()): globals()['_dbg'] = int(time.time()); print('  dbg', await ev("[n.phase, n.location, n.floor, Math.round(n.clock), n.monitor, !!n.tp, n.gate, n.fallen && n.fallen.kind, g.paused, L.tut.clear && L.tut.clear()]"), 'forced', forced, c and c['id'])
            await ev("n.enemies && n.enemies.forEach(e => { e.atk = 0 }); 0")   # stills only: the party never wipes, so the bot reaches every step
            if int(time.time()) % 30 == 0 and globals().get('_slow') != int(time.time()): globals()['_slow'] = int(time.time()); await ev("n.phase === 'battle' && !L.tut.cur() && n.enemies && n.enemies.forEach(e => { e.hp = Math.min(e.hp, 1) }); 0")   # stills only: a fight that drags on ends
            ph = await ev("[n.phase, n.location, n.monitor, n.visit.stage, n.clock]")
            if ph[3] != globals().get('_vs'): print('  visit', ph[3], await ev("[n.visit.kind, n.visit.result, n.turn && n.turn.stage, n.monitor]"), round(ph[4])); globals()['_vs'] = ph[3]
            if first_fight is None and ph[0] == 'battle': first_fight = len(await ev("L.tut.log"))
            if c:
                last_c = time.time() + 1.5   # (+ his reading time below)
                cid, form = c['id'], ('stop' if c['kind'] != 'do' else 'do')
                await shot(f'{cid}')
                if first_fight is None and cid not in reads_before_fight: reads_before_fight.append(cid)
                await pg.wait_for_timeout(1200)   # he reads it
                if form == 'stop':   # a stopping thought (T7): a press a page, after its guard
                    for _ in range(12):
                        if not await ev("L.tut.cur() && L.tut.cur().kind!=='do'"): break
                        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
                    last_c = time.time() + 1.5   # he reads it from its last page, not its first
                elif cid == 'portal': await ring_click()
                elif cid == 'skills': await pg.keyboard.press('1')
                elif cid in ('loot', 'hold'): await pg.keyboard.press('Space')
                elif cid == 'gear':
                    r = await ev("L.tut.rect()")
                    if r:
                        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
                        await pg.mouse.click(*pt, button='right')
                elif cid == 'path':
                    await ring_click(0.5); await pg.wait_for_timeout(400)
                    if await ev("L.tut.cur() && L.tut.cur().id === 'path'"): await pg.evaluate(GO, 'path|0')   # the middle of the union can be the gap between two cards
                elif cid in ('steps', 'clear', 'back'): await pg.keyboard.press('Tab')
                elif cid == 'cover':
                    for k in 'abcd': await pg.keyboard.press(k); await pg.wait_for_timeout(250)
                elif cid in ('home', 'merchant'): await ring_click()
                elif cid == 'lean1':
                    r = await ev("L.tut.rect()")
                    if r:
                        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
                        mx[0] = pt[0]; await pg.mouse.move(*pt); await pg.mouse.down(); await pg.wait_for_timeout(1500)   # held: the lean
                elif cid == 'lean2':
                    for _ in range(6): mx[0] -= 40; await pg.mouse.move(mx[0], 300, steps=3); await pg.wait_for_timeout(120)
                elif cid == 'lean3': await pg.mouse.up()
                elif cid == 'phone': await ring_click()
                elif cid == 'peek':
                    r = await ev("L.tut.rect()"); print('  peek rings', r)
                    if r:
                        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
                        await pg.mouse.move(*pt); await pg.mouse.down(); await pg.wait_for_timeout(400); await pg.mouse.up()
                elif cid == 'snack': await ring_click()
                elif cid == 'windup': await pg.keyboard.press('1')
                else: await ev("L.tut.cur() && L.tut.did(L.tut.cur().id); 0")   # a do step this bot can't play: done for him
                await pg.wait_for_timeout(300)
                continue
            # between callouts he plays: back to the game after a visit, takes loot, picks a path, answers her. He reads first:
            # nothing for a moment after a callout closes (A1, 0.247.0: the next one comes STEP_GAP_SEC after, so a bot that acts
            # at once would leave Excel before `cover` can come)
            if time.time() - last_c < 2.6: await pg.wait_for_timeout(100); continue
            if await ev("n.turn && n.turn.stage === 'ask'"): await pg.evaluate(GO, 'turnAnswer|0')   # her question at 21:00 (#272): the first lie
            if ph[2] == 'excel' and ph[3] == 'idle': await pg.keyboard.press('Tab')
            if ph[3] in ('far', 'hall') and ph[2] == 'rpg' and await ev("L.tut.banked('steps')"): await pg.keyboard.press('Tab')   # he hides on his own once taught (before, he'd beat `steps` to its first frame)
            if await ev("n.floorLoot.length > 0 && n.monitor === 'rpg' && L.tut.banked('loot')"): await pg.keyboard.press('Space')   # he knows how, once taught
            if ph[0] == 'mapChoice': await pg.evaluate(GO, 'path|0')
            if ph[1] == 'town' and await ev("n.svc"): await ev("n.svc = null; 0")
            if ph[1] == 'town' and await ev("!L.tut.cur() && L.tut.banked('portal') && (L.tut.banked('merchant') || !g.bag.some(e => e.kind === 'item'))"): await pg.evaluate(GO, 'portal')   # #272: he waits for the Lesson (6 s after Let's go) that says which building
            if await ev("n.visit.result === 'offer'"): await pg.evaluate(GO, 'takePlate|0')
            pi = await ev("n.game && n.game.kind === 'phone' && g.herThread ? g.herThread.findIndex(l => l.s === 'photo' && !l.seen) : -1")
            if pi is not None and pi >= 0: await pg.evaluate(GO, f'photoOpen|{pi}')   # the phone is up: he opens her photo
            if await ev("g.screen") != 'night': break
            await pg.wait_for_timeout(400)
        json.dump(RECS, open(f'{OUT}/steps_x{K}.json', 'w'), indent=1)
        print('steps captured:', [r['id'] for r in RECS])
        await b.close()

asyncio.run(main())
