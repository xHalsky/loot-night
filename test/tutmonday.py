# A fresh first Monday with the tutorial on (#195): a player who does what each callout asks, a beat later, with the
# real keyboard and mouse where the callout rings something. It logs every callout from the dev panel's log (id,
# form, the clock, seconds on screen, how it ended), checks the spacing rules on it (no two that aren't urgent within
# 20 s outside the guided visit and lean in's chain; Pointers at most one a minute while the clock runs; one Heads-up
# at 20:00), and that from Let's go to the first fight the player reads one Heads-up and one Lesson.
# Run after `npm run build`: python3 test/tutmonday.py   Writes test/shots/tutmon_*.png and test/shots/tutmonday.log
import asyncio, os, json, time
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
        await pg.mouse.click(640, 634); await pg.wait_for_timeout(300)   # New game's middle at x2 (grid 320, 317)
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
        first_fight = None; reads_before_fight = []; last_c = 0
        t_end = time.time() + 330
        while time.time() < t_end:
            c = await ev("L.tut.cur()")
            ph = await ev("[n.phase, n.location, n.monitor, n.visit.stage, n.clock]")
            if ph[3] != globals().get('_vs'): print('  visit', ph[3], await ev("[n.visit.kind, n.visit.result, n.turn && n.turn.stage, n.monitor]"), round(ph[4])); globals()['_vs'] = ph[3]
            if first_fight is None and ph[0] == 'battle': first_fight = len(await ev("L.tut.log"))
            if c:
                last_c = time.time() + 1.5   # (+ his reading time below)
                cid, form = c['id'], ('stop' if c['def'].get('weight') == 'stop' else c['def']['form'])
                await shot(f'{cid}')
                if first_fight is None and cid not in reads_before_fight: reads_before_fight.append(cid)
                await pg.wait_for_timeout(1200)   # he reads it
                if form == 'stop':   # a stopping thought (T7): a press a page, after its guard
                    for _ in range(12):
                        if not await ev("L.tut.cur() && L.tut.cur().def.weight==='stop'"): break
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
                elif cid == 'path': await ring_click(0.5)
                elif cid in ('steps', 'clear', 'back'): await pg.keyboard.press('Tab')
                elif cid == 'cover':
                    for k in 'abcd': await pg.keyboard.press(k); await pg.wait_for_timeout(250)
                elif cid == 'peek':
                    r = await ev("L.tut.rect()"); print('  peek rings', r)
                    if r:
                        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]/2)/360*b.height]}", r)
                        await pg.mouse.move(*pt); await pg.mouse.down(); await pg.wait_for_timeout(400); await pg.mouse.up()
                elif cid == 'snack': await ring_click()
                elif cid == 'windup': await pg.keyboard.press('1')
                else: pass   # a Pointer: he reads it, it goes by itself
                await pg.wait_for_timeout(300)
                continue
            # between callouts he plays: back to the game after a visit, takes loot, picks a path, answers her. He reads first:
            # nothing for a moment after a callout closes (A1, 0.247.0: the next one comes TUT_GAP_SEC after, so a bot that acts
            # at once would leave Excel before `cover` can come)
            if time.time() - last_c < 2.6: await pg.wait_for_timeout(100); continue
            if await ev("n.turn && n.turn.stage === 'ask'"): await pg.evaluate(GO, 'turnAnswer|0')   # her question at 21:00 (#272): the first lie
            if ph[2] == 'excel' and ph[3] == 'idle': await pg.keyboard.press('Tab')
            if ph[3] in ('far', 'hall') and ph[2] == 'rpg' and await ev("L.tut.banked('steps')"): await pg.keyboard.press('Tab')   # he hides on his own once taught (before, he'd beat `steps` to its first frame)
            if await ev("n.floorLoot.length > 0 && n.monitor === 'rpg' && L.tut.banked('loot')"): await pg.keyboard.press('Space')   # he knows how, once taught
            if ph[0] == 'mapChoice': await pg.evaluate(GO, 'path|0')
            if ph[1] == 'town' and await ev("!L.tut.cur() && L.tut.banked('portal')"): await pg.evaluate(GO, 'portal')   # #272: he waits for the Lesson (6 s after Let's go) that says which building
            if await ev("n.visit.result === 'offer'"): await pg.evaluate(GO, 'takePlate|0')
            if await ev("g.screen") != 'night': break
            await pg.wait_for_timeout(400)
        log = await ev("L.tut.log")
        line = lambda l: f"{l['clock']}  {l['id']:<9} {l['form']:<8} {l['secs']:>5} s  {l['how']:<8} {'' if l.get('seen') is None else ('on screen' if l['seen'] else 'NOT ON SCREEN')}  {('v%d %s' % (l['variant'], l.get('slots') or '')) if (l.get('variant') or -1) >= 0 else ''} {l.get('body') or ''}"
        open('test/shots/tutmonday.log', 'w').write('\n'.join(line(l) for l in log) + '\n')
        print('\n'.join('  ' + line(l) for l in log))
        shown = [l for l in log if l['how'] not in ('dropped', 'passed by', 'waits') and l['form'] != 'hint']   # the hint stage (0.211.0) logs too: not a callout
        check(reads_before_fight[:2] == ['tonight', 'portal'] and len(reads_before_fight) == 2, f'Let\'s go to the first fight: one stopping thought and one Lesson ({reads_before_fight})')
        check(sum(1 for l in shown if l['form'] == 'thought' and l['id'] not in ('lie', 'listen', 'sleep', 'tired', 'late', 'witching', 'comebed', 'grace')) <= 1, 'one stopping thought at 20:00 (and the turn\'s `lie`)')
        ids = [l['id'] for l in shown]
        check(all(i in ids for i in ('lie', 'cover', 'back', 'steps', 'clear')) and ids.index('lie') < ids.index('cover') < ids.index('back') < ids.index('steps') < ids.index('clear'), f'the turn (lie, cover, back), then the guided first visit (steps, clear) ({ids})')
        check(all(l['how'] == 'done' for l in shown if l['id'] in ('cover', 'back', 'steps', 'clear')), 'each done by doing it')
        # the spacing (rule 2): two that aren't urgent at least 20 s apart, outside the chains and town; Pointers a minute
        URGENT = {'steps', 'windup', 'hold', 'snack', 'lean3', 'ring', 'cans', 'chat', 'chatTab', 'chatHs', 'lie'}; CHAIN = {'cover', 'back', 'clear', 'loot', 'skills', 'gear', 'path', 'lean2', 'lean3'}   # the four first-run Lessons (skills, loot, gear, path) are one guided chain; lie: a `now` Heads-up (the turn's), no spacing by design
        prev = None; bad = []
        for l in shown:
            if l['id'] in URGENT or l.get('town'): continue
            if prev and l['id'] not in CHAIN and l['at'] - prev['end'] < 19.5: bad.append(f"{prev['id']}->{l['id']} {l['at'] - prev['end']:.1f}s")
            prev = l
        check(not bad, f'no two within 20 s outside the guided visit ({bad})')
        ptr = [l for l in shown if l['form'] == 'pointer']
        close = [f"{a['id']}->{b['id']}" for a, b in zip(ptr, ptr[1:]) if b['at'] - a['at'] < 59.5]
        check(not close, f'Pointers at most one a minute ({close})')
        # T5 (#270): what each callout names is on screen when it shows (its target found while it was up)
        off = [l['id'] for l in shown if l.get('seen') is False and l['secs'] >= 0.5]   # one done within its first frames (the bot clicks at once) is never judged
        check(not off, f'every callout that points at something had it on screen ({off or "all"})')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
