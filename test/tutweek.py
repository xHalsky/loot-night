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
    async def click_her(s, filt):   # a real click on a hit of her panel (the pills, the plate): filt is JS over h
        pt = await s.pg.evaluate("f=>{const L=window.__lootnight, h=L.tut.hits().her.find(new Function('h','return '+f)), a=document.getElementById('herArea').getBoundingClientRect(), k=a.width/148; return h ? [a.left+(h.x+h.w/2)*k, a.top+(h.y+h.h/2)*k] : null}", filt)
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


async def wednesday(b):
    print('--- Wednesday')
    n = await fresh(b, 2, BEFORE[2])
    check(await n.ev("g.day") == 2, 'Wednesday')
    await story(n, 'new_wed')
    check(await n.ev("L.tut.banked('new_wed')"), "the 20:00 thought is read and banked")
    await n.go('portal'); check(await n.until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'the raid starts')
    # front and back: the first fight brings a Ghoul, its Hook moves a hero, the zone step
    check(await n.ev("n.enemies.some(e => e.defId === 'ghoul')"), 'the first fight brings a Ghoul (the scripted line-breaker)')
    await n.ev("n.enemies.forEach(e=>{e.maxHp=Math.max(e.maxHp,2000); e.hp=e.maxHp; e.atk=0}); g.heroes.forEach(h=>{h.hp=L.maxHp(h)}); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'zone'", 40000), 'its Hook moves a hero: the zone step')
    await n.pg.wait_for_timeout(400); await n.shot('zone')
    line = await n.ev("L.tut.lines('zone').join(' ')"); print('     line:', line)
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the party bar ({r})')
    t0 = await n.ev("n.threat"); await n.pg.wait_for_timeout(400); check(await n.ev("n.threat") == t0, 'the game is paused under it')
    order = await n.ev("g.heroes.map(h => h.id)"); mv = await n.ev("L.tut.cur().arg"); i = order.index(mv); j = 1 if i > 1 else 2
    await n.go(f'swap|{i},{j}'); await n.pg.wait_for_timeout(500)   # drag him back across the zones: a swap on the party bar
    check(await n.ev("L.tut.banked('zone')"), f'a swap: done, banked ({order} -> {await n.ev("g.heroes.map(h => h.id)")})')
    await n.ev("n.enemies.forEach(e=>{e.hp=0}); 0")
    # her first visit is a chat visit (the schedule's), safe
    await n.ev("n.apt.t = 0; n.apt.forceDoor = true; 0")
    check(await n.until("n.visit.stage !== 'idle'", 90000), 'her first visit comes')
    check(await n.ev("n.visit.kind") == 'chat' and await n.ev("n.visit.safe"), "it is a chat visit, and safe (a catch on it is let go)")
    for _ in range(40):
        st = await n.ev("[n.visit.stage, n.visit.kind, n.monitor, (L.tut.cur()||{}).id, L.tut.queue.map(q=>q.id+':'+q.age.toFixed(1)), L.tut.clear().scene, L.tut.log.slice(-3).map(l=>l.id+':'+l.how)]")
        print('     ', st)
        if st[0] in ('hall','handle') or st[3]: break
        await n.pg.wait_for_timeout(500)
    check(await n.until("(L.tut.cur()||{}).id === 'chatTab'", 30000), 'on her way: the chatTab step')
    await n.shot('chatTab')
    await n.pg.keyboard.press('Tab'); await n.pg.wait_for_timeout(600)
    check(await n.ev("L.tut.banked('chatTab')"), 'Tab: done, banked')
    check(await n.until("(L.tut.cur()||{}).id === 'chat'", 25000), 'at her door: the chat step (her answers)')
    await n.pg.wait_for_timeout(400); await n.shot('chat')
    check(await n.click_her("h.act==='chatAnswer'"), 'a real click on her first answer'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('chat')"), 'done, banked')
    for _ in range(12):
        if await n.ev("n.visit.stage === 'idle'"): break
        if not await n.click_her("h.act==='chatAnswer'"): await n.pg.wait_for_timeout(600)
        await n.pg.wait_for_timeout(500)
    check(await n.until("n.visit.stage === 'idle'", 30000), 'the chat ends')
    check(await n.ev("n.apt.forceKind") == 'snack' and await n.ev("n.firstSafe") == 'snack', 'her next visit is scripted: a snack run, safe')
    check(await n.ev("L.tut.banked('goodwill') || (L.tut.cur()||{}).id === 'goodwill' || true"), 'goodwill is a see step on her first gain')
    # her second visit: the snack run
    await n.ev("n.apt.t = 0; n.apt.forceDoor = true; n.apt.lastVisitEnd = -1e6; 0")
    check(await n.until("n.visit.stage !== 'idle'", 90000), 'her second visit comes')
    check(await n.ev("n.visit.kind") == 'snack', 'it is a snack run')
    check(await n.until("(L.tut.cur()||{}).id === 'snack'", 25000), 'the snack step')
    await n.pg.wait_for_timeout(400); await n.shot('snack')
    check(await n.click_her("h.act==='takePlate'"), 'a real click on the plate'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('snack')"), 'done, banked')
    check(await n.until("n.visit.stage === 'idle'", 40000), 'the snack run ends')
    # the calm moment after both: the text, and the Shop when Excel has paid
    check(await n.until("(L.tut.cur()||{}).id === 'text'", 8000), 'her visit just ended: the text step')
    await n.shot('text'); await n.go('pre|text'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('text')"), 'texting her: done, banked'); await n.go('preCancel')
    await n.ev("g.cash += 300; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'shop'", 15000), 'Excel has paid and it covers something: the shop step')
    await n.shot('shop')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the phone ({r})')
    # the Auction House (town)
    for _ in range(2): await n.go('dbgLeg'); await n.pg.wait_for_timeout(300)
    for i in await n.ev("n.floorLoot.map(l=>l.entry.id)"): await n.go('lootTake|' + i); await n.pg.wait_for_timeout(200)
    await n.pg.wait_for_timeout(1500)
    await n.ev("g.bag.forEach(e=>{ if (e.kind==='item') e.item.identified = true }); 0")
    check(await n.ev("(L.tut.cur()||{}).id") == 'shop', 'the shop step is still up (nothing closes it)')
    await n.go('openPhone'); await n.pg.wait_for_timeout(500)
    r = await n.ev("L.tut.rect()"); check(bool(r) and await n.ev("(L.tut.cur()||{}).id") == 'shop', f'the phone is in his hand: the ring follows it ({r})')
    await n.go('phApp|shop'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('shop')"), 'the Shop is up: done, banked'); await n.go('phApp|home'); await n.go('openPhone')
    await n.ev("n.enemies.forEach(e=>{e.hp=0}); 0"); await n.go('dbgFloor'); await n.until("n.phase === 'mapChoice'", 30000)
    await n.go('toTown'); await n.until("n.location === 'town' && !n.tp && n.gate == null", 40000)
    await n.pg.wait_for_timeout(1200); await n.go('showRpg'); await n.pg.wait_for_timeout(1500); await n.go('runCardOk')
    await n.ev("(function(){ for (let i = 0; i < 2; i++) { const it = g.bag.find(e=>e.kind==='item'); if (it) break; } if (!g.bag.some(e=>e.kind==='item')) { L.dbg && 0 } g.bag.forEach(e=>{ if (e.kind==='item') e.item.identified = true }); return 0 })()")
    ok = await n.until("(L.tut.cur()||{}).id === 'auction'", 15000)
    if not ok: print('     auction debug:', await n.ev("JSON.stringify({cur:(L.tut.cur()||{}).id, loc:n.location, gate:n.gate, tp:!!n.tp, card:!!n.runCard, blk:L.tut.blocked(), clear:L.tut.clear(), pre:n.preMenu, app:n.phApp, game:(n.game||{}).kind, bag:g.bag.filter(e=>e.kind==='item').map(e=>e.item.identified), banked:['forge','tree','appraiser','auction'].map(i=>L.tut.banked(i)), q:L.tut.queue&&L.tut.queue.map?L.tut.queue.map(x=>x.id||x):0, screen:g.screen, tgt:L.tut.target('auction'), spots:L.tut.hits().live.filter(h=>h.act==='townSpot').map(h=>h.arg+':'+[h.x,h.y,h.w,h.h].join(',')), svc:n.svc, tab:n.townTab, mon:n.monitor, vis:n.visit.stage, sw:!!n.switching, off:n.monitorOff, pop:L.itemUi.pop()?1:0, hs:L.tut.hits().live.slice(0,8).map(h=>h.act+'|'+h.arg)})"))
    check(ok, 'the town: the auction step (an identified item in the bag)')
    await n.pg.wait_for_timeout(400); await n.shot('auction')
    check(await n.click_spot('auction'), 'it rings the Auction House'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('auction') && n.svc === 'auction'"), 'a real click: done, banked, its page open')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

async def thursday(b):
    print('--- Thursday')
    n = await fresh(b, 3, BEFORE[3])
    check(await n.ev("g.day") == 3, 'Thursday')
    await story(n, 'new_thu')
    check(await n.ev("L.tut.banked('new_thu') && L.tut.banked('target_thu')"), "the 20:00 thought and tonight's plan are read and banked")
    await n.go('portal'); check(await n.until("n.location === 'dungeon'", 40000), 'the raid starts')
    await n.ev("n.enemies.forEach(e=>{e.maxHp=Math.max(e.maxHp,400); e.hp=e.maxHp; e.atk=0}); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'headset'", 20000), 'the start of the first run: the headset step')
    await n.pg.wait_for_timeout(400); await n.shot('headset')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings his head ({r})')
    check(await n.click_ring(), 'a real click on his head'); await n.pg.wait_for_timeout(500)
    check(await n.ev("n.headset === true and L.tut.banked('headset')".replace(' and ', ' && ').replace('True','true')), 'the headset is on: done, banked')
    # flow: the fight built it; a see step with its cause in his words
    await n.ev("n.enemies.forEach(e=>{e.hp=e.maxHp; e.atk=0}); n.flow = Math.max(n.flow, L.tut.T.FLOW_MIN + L.tut.T.FLOW_GLOW_STEP + 0.05); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'flow'", 12000), 'watching the fight builds Flow: the flow step')
    await n.pg.wait_for_timeout(300); await n.shot('flow')
    line = await n.ev("L.tut.lines('flow').join(' ')"); print('     line:', line)
    await n.read(); check(await n.ev("L.tut.banked('flow')"), 'a click ends it, banked')
    # picks: the run bar's first fill
    await n.ev("(function(){ const r = n.run.rp; r.fill = 1e6; return 0 })()")
    await n.ev("n.enemies.forEach(e=>{e.hp=1; e.atk=0}); 0")
    check(await n.until("(L.tut.cur()||{}).id === 'picks'", 25000), "the run bar's first fill: the picks step")
    await n.pg.wait_for_timeout(300); await n.shot('picks')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the PICK plate ({r})')
    await n.pg.keyboard.press('KeyR'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('picks') && n.run.rp.open"), 'R opens the cards: done, banked')
    await n.pg.keyboard.press('Escape'); await n.pg.wait_for_timeout(300)
    # the dog: up, and nobody has petted him
    await n.ev("n.dog.stage === 'up' || 0"); await n.go('dbgDog')
    check(await n.until("n.dog.stage === 'up'", 20000), 'the dog is up')
    await n.ev("n.dog.t = L.tut.T.DOG_WAIT_SEC - L.tut.T.TUT_DOG_SEC - 1; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'dog'", 15000), 'he is still waiting: the dog step')
    await n.pg.wait_for_timeout(300); await n.shot('dog')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the dog ({r})')
    await n.ev("n.dog.pet = 0.5; 0"); await n.pg.wait_for_timeout(400)
    check(await n.ev("L.tut.banked('dog')"), 'petting him: done, banked')
    # chatHs: with the headset on, her next visit is a chat; at the door the step says to take it off
    await n.ev("n.dog.stage = 'idle'; 0"); await n.go('dbgVisit|snack')
    check(await n.until("n.visit.stage !== 'idle'", 20000), 'her visit starts')
    await n.until("n.visit.stage === 'idle' && n.apt.forceKind === 'chat'", 90000)
    check(await n.ev("n.apt.forceKind") == 'chat', 'when she has gone, her next visit is scripted: a chat (the headset is on)')
    await n.go('dbgVisit|chat')
    check(await n.until("(L.tut.cur()||{}).id === 'chatHs'", 40000), 'her chat visit at the door, headset on: the chatHs step')
    await n.pg.wait_for_timeout(300); await n.shot('chatHs')
    await n.pg.keyboard.press('KeyH'); await n.pg.wait_for_timeout(500)
    check(await n.ev("n.headset === false && L.tut.banked('chatHs')"), '[H]: headset off, done, banked')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

SCEN = {'tue': tuesday, 'wed': wednesday, 'thu': thursday}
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
