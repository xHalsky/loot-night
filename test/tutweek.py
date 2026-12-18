# Tuesday to Sunday's steps in the browser (O6, #462; claude/loot-night-onboarding-route.md §7). Each night is started on its own
# (the earlier nights' steps banked, as a player who has done them), the tutorials on, and the night's moments are brought on by the
# game or by the clock (dev panel acts only to skip the waiting): the step opens at its moment, what it rings is on screen, doing the
# thing with the real mouse or keyboard ends it and banks it, and the set-ups (the scripted first level, the Ghoul, the scripted
# visits) happen. Stills test/shots/week_*.png. Run after `npm run build`: python3 test/tutweek.py [tue wed thu fri sat]
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
MON = ['tonight','portal','skills','loot','gear','path','home','merchant','lie','cover','back','steps','clear','listen','lean1','lean2','lean3','bed','phone','selfie']
TUE = ['new_tue','target_tue','keys','heard','tired','sleep','forge','tree','appraiser']
WED = ['new_wed','chatTab','chat','snack','goodwill','shop','text','zone','auction']
THU = ['new_thu','target_thu','headset','flow','dog','picks','chatHs']
FRI = ['new_fri','fuel','cans','asleep','witching','comebed']
SAT = ['new_sat','tease','towel','cuddle','lap']
BEFORE = {1: MON, 2: MON + TUE, 3: MON + TUE + WED, 4: MON + TUE + WED + THU, 5: MON + TUE + WED + THU + FRI}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
URL = 'file://' + os.path.abspath('dist/index.html')

class Night:
    def __init__(s, pg, errs): s.pg = pg; s.errs = errs
    async def ev(s, js): return await s.pg.evaluate(EV, js)
    async def go(s, a): return await s.pg.evaluate(GO, a)
    async def until(s, js, ms=8000):
        for _ in range(ms // 100):
            if await s.ev(js): return True
            await s.pg.wait_for_timeout(100)
        return False
    async def cur(s): return await s.ev("(L.tut.cur()||{}).id")
    async def at(s, r, fx=0.5, fy=0.5):
        b = await s.pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width/640]}")
        return (b[0] + (r[0] + r[2] * fx) * b[2], b[1] + (r[1] + r[3] * fy) * b[2])
    async def click_ring(s, button='left'):
        r = await s.ev("L.tut.rect()")
        if not r: return False
        pt = await s.at(r); await s.pg.mouse.move(*pt); await s.pg.wait_for_timeout(250)   # the hover is read each frame
        await s.pg.mouse.click(*pt, button=button); return True
    async def click_spot(s, arg):   # a town building: a point on its own pixels (the hit is its silhouette), then a real click
        pt = await s.pg.evaluate("""arg=>{const L=window.__lootnight, hs=L.tut.hits().live.filter(h=>h.act==='townSpot'&&h.arg===arg&&h.w>20), a=document.getElementById('rpgArea').getBoundingClientRect(), k=a.width/334;
          for (const h of hs) for (let y=h.y+h.h-1; y>=h.y; y-=2) for (let x=h.x; x<h.x+h.w; x+=2) if (!h.mask || h.mask(x,y)) return [a.left+(x+0.5)*k, a.top+(y+0.5)*k];
          return null}""", arg)
        if not pt: return False
        await s.pg.mouse.move(*pt); await s.pg.wait_for_timeout(250); await s.pg.mouse.click(*pt); return True
    async def read(s):   # a see step or a story: press Enter until it is gone
        for _ in range(14):
            c = await s.ev("L.tut.cur()")
            if not c or c['kind'] == 'do': break
            await s.pg.keyboard.press('Enter'); await s.pg.wait_for_timeout(260)
    async def shot(s, name): await s.pg.screenshot(path=f'test/shots/week_{name}.png')

async def fresh(b, day, banked):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720})
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    seen = json.dumps({i: 9 for i in banked})
    await pg.add_init_script(f"window.__lnDay = {day}; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({{music:false, tutorial:{{seen:{seen}, shows:{{}}, off:false, v2:true}}}}))")
    await pg.goto(URL); await pg.wait_for_timeout(500)
    n = Night(pg, errs)
    await n.go('newGame'); await pg.wait_for_timeout(300); await n.go('skipIntro'); await pg.wait_for_timeout(300); await n.go('howtoClose'); await n.go('dbgSkipLaunch'); await pg.wait_for_timeout(800)
    await n.ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
    return n

async def story(n, first):   # the 20:00 thought(s): read them page by page
    check(await n.until(f"(L.tut.cur()||{{}}).id === '{first}'", 12000), f"20:00: {first}")
    await n.pg.wait_for_timeout(400); await n.shot(first)
    for _ in range(14):
        c = await n.cur()
        if c not in ('new_tue','target_tue','new_wed','new_thu','target_thu','new_fri','new_sat','target_sun'): break
        await n.read(); await n.pg.wait_for_timeout(300)

async def tuesday(b):
    print('--- Tuesday')
    n = await fresh(b, 1, BEFORE[1])
    check(await n.ev("g.day") == 1 and await n.ev("n.apt.asleep") is False, 'Tuesday')
    await story(n, 'new_tue')
    check(await n.ev("L.tut.banked('new_tue') && L.tut.banked('target_tue')"), "the 20:00 thought and tonight's plan are read and banked")
    # into the raid: the first fight's step is `keys`, any hero but Dutch
    await n.go('portal'); check(await n.until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'the raid starts')
    await n.ev("n.enemies.forEach(e=>{e.maxHp=Math.max(e.maxHp,400); e.hp=e.maxHp; e.atk=0}); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'keys'", 15000), 'the first fight: the keys step')
    await n.pg.wait_for_timeout(300); await n.shot('keys')
    t0 = await n.ev("n.threat"); await n.pg.wait_for_timeout(400); check(await n.ev("n.threat") == t0, 'the game is paused under it')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings a hero\'s first skill ({r})')
    line = await n.ev("L.tut.lines('keys').join(' ')"); print('     line:', line)
    key = line[line.index('[') + 1: line.index(']')]
    wrong = 'KeyP'
    await n.pg.keyboard.press('Digit1'); await n.pg.wait_for_timeout(200)   # Dutch's key: not the step
    check(await n.cur() == 'keys', "Dutch's key does not end it (any other hero's skill does)")
    await n.pg.keyboard.press('Key' + key.upper()); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('keys')"), f'pressing [{key}]: done, banked')
    # the first kill is a level up: his shout rides on the Noise bar, `heard`
    await n.ev("n.enemies.forEach(e=>{e.hp=1; e.atk=0}); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'heard'", 20000), 'the first kill levels the party: his shout, the heard step')
    await n.pg.wait_for_timeout(500); await n.shot('heard')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the Noise bar ({r})')
    t0 = await n.ev("n.threat"); await n.pg.wait_for_timeout(400); check(await n.ev("n.threat") == t0, 'a see step holds the night')
    await n.read(); check(await n.ev("L.tut.banked('heard')"), 'a click ends it, banked')
    # tired (the first yawn) and sleep (23:00)
    await n.ev("n.tired = Math.max(n.tired, L.tut.T.TIRED_YAWN + 1); n.yawn = 1; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'tired'", 8000), 'the first yawn: tired')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the Tiredness meter ({r})'); await n.read()
    await n.ev("n.clock = 23*60 - 0.05; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'sleep'", 8000), 'the clock at 23:00: sleep')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the Sleep button ({r})'); await n.read()
    # town: forge, tree, appraiser, one at a time, each with its condition
    await n.ev("g.gold += 3000; g.mats += 60; 0")
    for _ in range(2): await n.go('dbgLeg'); await n.pg.wait_for_timeout(300)
    for i in await n.ev("n.floorLoot.map(l=>l.entry.id)"): await n.go('lootTake|' + i); await n.pg.wait_for_timeout(200)
    await n.pg.wait_for_timeout(1500)
    print('     bag:', await n.ev("g.bag.map(e=>e.kind+':'+(e.item&&e.item.identified))"))
    await n.ev("n.enemies.forEach(e=>{e.hp=1}); 0")
    await n.go('dbgFloor'); await n.until("n.phase === 'mapChoice'", 30000)
    await n.until("!!document.querySelector('canvas')", 1000)
    await n.go('toTown'); check(await n.until("n.location === 'town' && !n.tp && n.gate == null", 40000), 'home through the portal')
    print('     town:', await n.ev("[n.location, n.gate, !!n.tp, g.bag.length, g.mats, JSON.stringify((L.tut.cur()||{}).id), L.tut.clear().scene, L.tut.queue.map(q=>q.id)]"))
    await n.ev("g.bag.forEach(e=>{ if (e.kind==='item') e.item.identified = true }); 0")
    await n.pg.wait_for_timeout(1500); check(await n.ev("!!n.runCard && !L.tut.cur()"), "the run's summary card is up over the town: no step under it")
    await n.go('runCardOk')
    check(await n.until("(L.tut.cur()||{}).id === 'forge'", 15000), 'the town: the forge step')
    await n.pg.wait_for_timeout(400); await n.shot('forge')
    check(await n.click_spot('forge'), 'it rings the Forge'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('forge') && n.svc === 'forge'"), 'a real click on the Forge: done, banked, its page open')
    await n.go('svcClose')
    check(await n.until("(L.tut.cur()||{}).id === 'tree'", 15000), 'then the tree step')
    await n.pg.wait_for_timeout(400); await n.shot('tree')
    check(await n.click_ring(), 'it rings the Skill Tree tab'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('tree') && n.townTab === 'tree'"), 'a real click on the tab: done, banked')
    await n.go('townTab|town')
    await n.ev("(() => { const e = g.bag.find(x => x.kind==='item'); if (e) e.item.identified = false })(); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'appraiser'", 15000), 'an unidentified item in the bag: the appraiser step')
    await n.pg.wait_for_timeout(400); await n.shot('appraiser')
    check(await n.click_spot('appraiser'), 'it rings the Appraiser'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('appraiser') && n.svc === 'appraiser'"), 'a real click: done, banked')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

SCEN = {'tue': tuesday}
async def main():
    os.makedirs('test/shots', exist_ok=True)
    want = sys.argv[1:] or list(SCEN)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in want:
            if k in SCEN: await SCEN[k](b)
        await b.close()
    print('FAILED: ' + str(len(fails)) if fails else 'PASS')
    sys.exit(1 if fails else 0)
asyncio.run(main())
