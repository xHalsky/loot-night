# A fresh first Monday with the steps on (O2, #458): a player who does what each step asks, a beat later, with the real
# keyboard and mouse where the step rings something. It logs every step from the dev panel's log (id, kind, the clock,
# seconds up, how it ended) and checks: from Let's go to the first fight one story and one do step; the turn (lie, cover,
# back) then the guided visit (steps, clear), each done by doing it; no do step traps the player (each ends within 30 s of
# his doing it); every step that points at something had it on screen.
# Run after `npm run build`: python3 test/tutmonday.py   Writes test/shots/tutmon_*.png and test/shots/tutmonday.log
import asyncio, os, json, time
from playwright.async_api import async_playwright
# #476: the bot's own picks go through only while no step is up, checked in the same frame as the press (a real click under a
# step's dim answers nothing, test/dimdead.py; a synthetic button press would go round it)
FREE = "a=>{if (window.__lootnight.tut.cur()) return false; const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove(); return true}"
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
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnTutorials = true')
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
        await pg.screenshot(path='test/shots/tutmon_0_title.png')
        check(await pg.evaluate("()=>!/Start Monday night|Your guild needs you/.test(document.body.innerText)"), 'the intro window never shows')
        # the title's buttons (#426): no autoplay flag here, so the browser blocks sound; one click on New game brings the
        # theme in and enters (the opener, since tutorials are on)
        for _ in range(160):
            if await ev("L.title().introDone"): break
            await pg.wait_for_timeout(50)
        check(await ev("g.screen") == 'title' and await ev("L.title().state") == 'suspended', 'the title waits, silent until the first click')
        await pg.mouse.click(640, 561); await pg.wait_for_timeout(300)   # New game's bar at x2 (grid 320, 280; the PC-98 window, 0.366.0)
        check(await ev("L.prologue.on()") and await ev("L.title().state") == 'running', 'one click on New game: the sound runs and the opener starts')
        # (g.screen is no proof of play: the Let's go close below and the callouts after it are)
        await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)   # the testers' skip, then the Let's go card (since the opener, #307)
        shots = set()
        async def shot(name):
            if name in shots: return
            shots.add(name); await pg.screenshot(path=f'test/shots/tutmon_{name}.png')
        async def ring_click(frac=0.5):
            r = await ev("L.tut.rect()")
            if not r: return False
            pt = await pg.evaluate("([r,f])=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]*f)/360*b.height]}", [r, frac])
            await pg.mouse.click(*pt); return True
        first_fight = None; reads_before_fight = []; last_c = 0; mx = [0]; mon_photo = None
        t_start = time.time(); t_end = t_start + 420; jumped = False; cleared_at = None; forced = 0
        while time.time() < t_end:
            if forced == 0 and await ev("L.tut.banked('gear') && n.phase === 'battle'") and not await ev("L.tut.cur()"): forced = 1; await pg.evaluate(GO, 'dbgFloor')   # the floor ends now: the first map (path)
            if forced == 1 and await ev("L.tut.banked('path') && n.phase === 'battle'") and not await ev("L.tut.cur()"): forced = 2; await pg.evaluate(GO, 'dbgFloor')   # the second map: home
            if not jumped and await ev("L.tut.banked('clear')"):
                if cleared_at is None: cleared_at = time.time()
                if (await ev("L.tut.banked('lean3')") or time.time() - cleared_at > 170) and not await ev("!!n.lean"):   # the clock to bedtime (chapter 4): the night's last minutes
                    jumped = True; await ev("n.clock = 23*60 + 57; 0"); t_end = max(t_end, time.time() + 260)
            c = await ev("L.tut.cur()")
            if int(time.time()) % 20 == 0 and globals().get('_dbg') != int(time.time()): globals()['_dbg'] = int(time.time()); print('  dbg', await ev("[n.phase, n.location, n.floor, Math.round(n.clock), n.monitor, !!n.tp, n.gate, n.fallen && n.fallen.kind, g.paused, L.tut.clear && L.tut.clear()]"), 'forced', forced, c and c['id'])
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
                elif cid == 'loot': await pg.keyboard.press('Space')
                elif cid == 'hold': await ring_click()   # the hold step has no key: under its dim only a click on the drop takes it (#475)
                elif cid == 'gear':
                    r = await ev("L.tut.rect()")
                    if r:
                        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
                        line = await ev("L.tut.lines('gear').join(' ')"); w = await ev("L.tut.targetRect('wearer', L.tut.cur().arg)"); print('  gear:', line)
                        if 'Drag' in line and w:   # another hero's: dragged onto his card
                            to = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", w)
                            await pg.mouse.move(*pt); await pg.mouse.down(); await pg.mouse.move(*to, steps=8); await pg.wait_for_timeout(200); await pg.mouse.up()
                        else: await pg.mouse.click(*pt, button='right')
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
            if ph[0] == 'mapChoice': await pg.evaluate(FREE, 'path|0')
            if ph[1] == 'town' and await ev("!!n.runCard && !L.tut.cur()"): await pg.evaluate(FREE, 'runCardOk')   # #476: home now shows, so he banks: he reads the run's card and OKs it
            if ph[1] == 'town' and await ev("n.svc"): await ev("n.svc = null; 0")
            if ph[1] == 'town' and await ev("!L.tut.cur() && L.tut.banked('portal') && (L.tut.banked('merchant') || !g.bag.some(e => e.kind === 'item'))"): await pg.evaluate(GO, 'portal')   # #272: he waits for the Lesson (6 s after Let's go) that says which building
            if await ev("n.visit.result === 'offer'"): await pg.evaluate(GO, 'takePlate|0')
            if mon_photo is None and await ev("(g.photosSent || []).includes('couch_intro')"): mon_photo = await ev("[Math.round(n.clock), n.apt.activity, n.turn && n.turn.stage, L.tut.banked('merchant')]")   # Monday's photo (weekday-selfies §6)
            pi = await ev("n.game && n.game.kind === 'phone' && g.herThread ? g.herThread.findIndex(l => l.s === 'photo' && !l.seen) : -1")
            if pi is not None and pi >= 0: await pg.evaluate(GO, f'photoOpen|{pi}')   # the phone is up: he opens her photo
            if await ev("g.screen") != 'night': break
            await pg.wait_for_timeout(400)
        log = await ev("L.tut.log")
        line = lambda l: f"{l['clock']}  {l['id']:<9} {l['form']:<8} {l['secs']:>5} s  {l['how']:<8} {'' if l.get('seen') is None else ('on screen' if l['seen'] else 'NOT ON SCREEN')}  {('v%d %s' % (l['variant'], l.get('slots') or '')) if (l.get('variant') or -1) >= 0 else ''} {l.get('body') or ''}"
        open('test/shots/tutmonday.log', 'w').write('\n'.join(line(l) for l in log) + '\n')
        print('\n'.join('  ' + line(l) for l in log))
        shown = [l for l in log if l['how'] not in ('dropped', 'passed by', 'waits') and l['form'] != 'hint']   # the hint stage (0.211.0) logs too: not a callout
        check(reads_before_fight[:2] == ['tonight', 'portal'] and len(reads_before_fight) == 2, f'Let\'s go to the first fight: one story and one do step ({reads_before_fight})')
        check(sum(1 for l in shown if l['form'] == 'story' and l['id'] not in ('lie', 'bed', 'selfie')) <= 1, 'one story at 20:00 (and the turn\'s `lie`)')
        ids = [l['id'] for l in shown]
        check(all(i in ids for i in ('lie', 'cover', 'back', 'steps', 'clear')) and ids.index('lie') < ids.index('cover') < ids.index('back') < ids.index('steps') < ids.index('clear'), f'the turn (lie, cover, back), then the guided first visit (steps, clear) ({ids})')
        check(all(l['how'] == 'done' for l in shown if l['id'] in ('cover', 'back', 'steps', 'clear')), 'each done by doing it')
        # Monday's photo (weekday-selfies §6, #523): merchant done before 20:50 -> the photo before 20:50 with her show on and `phone` on it
        # (its thought), before the turn; merchant later (a slow first hour) -> no Monday photo and `phone` at bedtime as built
        ph_rows = [l for l in shown if l['id'] == 'phone']
        m_row = next((l for l in shown if l['id'] == 'merchant'), None)
        if m_row and m_row['clock'] < '20:50':
            check(mon_photo is not None and mon_photo[0] < 1250 and mon_photo[1] == 'tv' and mon_photo[2] == 'allow' and mon_photo[3], f'merchant at {m_row["clock"]}: her photo before 20:50, her show on ({mon_photo})')
            check(len(ph_rows) == 1 and ids.index('merchant') < ids.index('phone') < ids.index('lie') and ph_rows[0].get('variant') == 0, f"`phone` once, on the photo, its thought: {[(l['clock'], l.get('variant')) for l in ph_rows]}")
        else:
            check(mon_photo is None and len(ph_rows) == 1 and ph_rows[0].get('variant') == -1 and ids.index('lie') < ids.index('phone'), f"merchant at {m_row and m_row['clock']} (after 20:50): no Monday photo, `phone` at bedtime as built ({[(l['clock'], l.get('variant')) for l in ph_rows]})")
        trap = [f"{l['id']} {l['secs']}s" for l in shown if l['form'] == 'do' and l['secs'] > 30]
        check(not trap, f'no do step traps the player: each ends within 30 s ({trap or "all"})')
        # T5 (#270): what each callout names is on screen when it shows (its target found while it was up)
        off = [l['id'] for l in shown if l.get('seen') is False and l['secs'] >= 0.5]   # one done within its first frames (the bot clicks at once) is never judged
        check(not off, f'every callout that points at something had it on screen ({off or "all"})')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
