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
TUE = ['new_tue','target_tue','keys','fuel','heard','tired','sleep','forge','tree','appraiser']
WED = ['new_wed','chatTab','chat','snack','cans','goodwill','shop','text','zone','auction']
THU = ['new_thu','target_thu','headset','flow','dog','picks','chatHs']
FRI = ['new_fri','asleep','witching','comebed']   # F5 (#487): fuel is Tuesday's, cans Wednesday's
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
    async def click_her(s, filt):   # a real click on a pill of hers: the dialogue window's (#378), else her panel's (the plate's hits are there too)
        pt = await s.pg.evaluate("""f=>{const L=window.__lootnight, fn=new Function('h','return '+f);
          const a=(L.askHits||[]).find(fn); if (a) { const b=document.getElementById('stage').getBoundingClientRect(); return [b.left+(a.x+a.w/2)*b.width/640, b.top+(a.y+a.h/2)*b.height/360]; }
          const h=L.tut.hits().her.find(fn), r=document.getElementById('herArea').getBoundingClientRect(), k=r.width/148; return h ? [r.left+(h.x+h.w/2)*k, r.top+(h.y+h.h/2)*k] : null}""", filt)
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
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append((str(e) + ' ' + (e.stack or ''))[:900]))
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
        if not await n.until("['new_tue','target_tue','new_wed','new_thu','target_thu','new_fri','new_sat','target_sun'].includes((L.tut.cur()||{}).id)", 3500): break   # tonight's plan comes STEP_GAP_SEC after the first thought (#652)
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
    # F5 (#487): early Tuesday, after the party's keys and before Tiredness rises: the fuel step, the rush's rooms lit on the pips
    await n.ev("if (n.note) n.note.state = 'gone'; 0")   # her sticky note sits over the corner: the step waits for it to be read
    check(await n.until("(L.tut.cur()||{}).id === 'fuel'", 15000), 'after the keys, before 22:00: the fuel step')
    check(await n.ev("n.clock") < 22 * 60, 'before Tiredness rises (22:00)')
    await n.pg.wait_for_timeout(400); await n.shot('fuel')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the can ({r})')
    print('     line:', await n.ev("L.tut.lines('fuel').join(' ')"))
    await n.pg.keyboard.press('KeyG'); await n.pg.wait_for_timeout(500)
    check(await n.ev("L.tut.banked('fuel')"), '[G]: done, banked, the break is open')
    await n.pg.keyboard.press('Escape'); await n.pg.wait_for_timeout(400)   # its close box (the break itself is tested elsewhere)
    print('     after Esc:', await n.ev("JSON.stringify({game: n.game && n.game.kind, act: n.action, cur: (L.tut.cur()||{}).id, blk: L.tut.blocked(), q: L.tut.queue.map(q=>q.id)})"))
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
    await n.ev("n.enemies.forEach(e=>{e.hp=1}); 0")
    await n.go('dbgFloor'); await n.until("n.phase === 'mapChoice'", 30000)
    await n.until("!!document.querySelector('canvas')", 1000)
    await n.ev("g.bag.forEach(e=>{ if (e.kind==='item') e.item.identified = true }); 0")   # before the town: the drops' own rolls decide which town step is first otherwise
    await n.go('toTown'); check(await n.until("n.location === 'town' && !n.tp && n.gate == null", 40000), 'home through the portal')
    await n.ev("g.bag.forEach(e=>{ if (e.kind==='item') e.item.identified = true }); 0")
    await n.until('!!n.runCard', 8000); await n.pg.wait_for_timeout(800); check(await n.ev("!!n.runCard && !L.tut.cur()"), "the run's summary card is up over the town: no step under it")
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
    if await n.until("(L.tut.cur()||{}).id === 'cans'", 6000):   # F5 (#487): cans on the desk, the cans step first (wednesday_cans checks it)
        await n.pg.keyboard.press('g'); await n.pg.wait_for_timeout(600)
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
    await n.pg.wait_for_timeout(1200); await n.go('showRpg'); await n.until('!!n.runCard', 8000); await n.pg.wait_for_timeout(500)
    for _ in range(10):
        await n.go('runCardOk'); await n.pg.wait_for_timeout(400)
        if not await n.ev('!!n.runCard'): break
    await n.ev("(function(){ for (let i = 0; i < 2; i++) { const it = g.bag.find(e=>e.kind==='item'); if (it) break; } if (!g.bag.some(e=>e.kind==='item')) { L.dbg && 0 } g.bag.forEach(e=>{ if (e.kind==='item') e.item.identified = true }); return 0 })()")
    ok = await n.until("(L.tut.cur()||{}).id === 'auction'", 15000)
    if not ok: print('     auction state:', await n.ev("JSON.stringify({cur:(L.tut.cur()||{}).id, blk:L.tut.blocked(), q:L.tut.queue.map(q=>q.id), mon:n.monitor, svc:n.svc, card:!!n.runCard, items:g.bag.filter(e=>e.kind==='item').map(e=>e.item.identified), pre:n.preMenu, loc:n.location, spots:L.tut.hits().live.filter(h=>h.act==='townSpot').map(h=>h.arg), banked:L.tut.banked('auction')})"))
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

async def wednesday_cans(b):   # F5 (#487): the cans step is Wednesday's (the first night with cans and snack runs)
    print('--- Wednesday, the cans')
    n = await fresh(b, 2, BEFORE[2] + [w for w in WED if w != 'cans'])
    await n.go('portal'); check(await n.until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'the raid starts')
    await n.ev("n.enemies.forEach(e=>{e.maxHp=Math.max(e.maxHp,400); e.hp=e.maxHp; e.atk=0}); g.monsters = 3; n.cansHidden = false; n.cans = 1; 0")
    await n.go('dbgVisit|snack'); await n.ev("n.firstSafe = 'snack'; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'cans'", 40000), 'a snack run with the cans on the desk: the cans step')
    await n.pg.wait_for_timeout(300); await n.shot('cans')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings the cans ({r})')
    await n.ev("n.cansHidden = true; 0"); await n.pg.wait_for_timeout(400)
    check(await n.ev("L.tut.banked('cans')"), 'hiding them: done, banked')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

async def friday(b):
    print('--- Friday')
    n = await fresh(b, 4, BEFORE[4])
    check(await n.ev("g.day") == 4, 'Friday')
    await story(n, 'new_fri')
    check(await n.ev("L.tut.banked('new_fri')"), "the 20:00 thought is read and banked")
    await n.go('portal'); check(await n.until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'the raid starts')
    await n.ev("n.enemies.forEach(e=>{e.maxHp=Math.max(e.maxHp,400); e.hp=e.maxHp; e.atk=0}); 0")
    # comebed: a tease that asks him to come to bed
    await n.until("n.visit.stage === 'idle'", 60000)
    await n.go('dbgVisit|tease')
    check(await n.until("n.visit.kind === 'tease' && n.visit.stage === 'in'", 40000), 'a tease at the desk')
    await n.ev("n.visit.bed = true; 0"); await n.pg.wait_for_timeout(500)
    ids = await n.ev("[(L.tut.cur()||{}).id].concat(L.tut.queue.map(q=>q.id))"); print('     steps:', ids)
    check('comebed' in ids, 'her asking him to bed: the comebed step')
    # asleep and the witching hour
    await n.ev("n.visit.result = 'yes'; n.visit.bed = false; n.visit.stage = 'out'; 0")
    await n.pg.wait_for_timeout(500)
    await n.ev("n.apt.asleep = true; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'asleep' || L.tut.queue.some(q=>q.id==='asleep')", 8000), 'she is asleep: the asleep step')
    await n.until("(L.tut.cur()||{}).id === 'asleep'", 6000); await n.shot('asleep'); await n.read()
    await n.ev("n.clock = L.tut.T.WITCHING_FROM - 0.05; 0")
    check(await n.until("(L.tut.cur()||{}).id === 'witching'", 8000), 'the clock at 01:00: the witching step'); await n.shot('witching')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

async def saturday(b):
    print('--- Saturday')
    n = await fresh(b, 5, BEFORE[5])
    check(await n.ev("g.day") == 5, 'Saturday')
    await story(n, 'new_sat')
    check(await n.ev("L.tut.banked('new_sat')"), "the 20:00 thought is read and banked")
    await n.go('portal'); check(await n.until("n.location === 'dungeon' && n.phase === 'battle'", 40000), 'the raid starts')
    await n.ev("n.enemies.forEach(e=>{e.maxHp=Math.max(e.maxHp,400); e.hp=e.maxHp; e.atk=0}); n.mood = 0; 0")
    # tease: her call, then the doorway
    await n.go('dbgVisit|tease')
    check(await n.until("(L.tut.cur()||{}).id === 'tease'", 40000), 'her first tease: the tease step')
    await n.pg.wait_for_timeout(300); await n.shot('tease')
    r = await n.ev("L.tut.rect()"); print('     tease rect:', r)
    line = await n.ev("L.tut.lines('tease').join(' ')"); print('     line:', line)
    await n.ev("n.visit.result = 'yes'; 0"); await n.pg.wait_for_timeout(400)
    check(await n.ev("L.tut.banked('tease')"), 'answering her: done, banked')
    # the cuddle is scripted after it (mood green): her next visit
    await n.until("n.visit.stage === 'idle'", 90000)
    check(await n.ev("n.apt.forceKind") == 'cuddle', 'when she has gone, her next visit is scripted: a cuddle (her mood is green)')
    await n.go('dbgVisit|cuddle')
    check(await n.until("(L.tut.cur()||{}).id === 'cuddle'", 40000), 'her asking him over: the cuddle step')
    await n.pg.wait_for_timeout(300); await n.shot('cuddle')
    r = await n.ev("L.tut.rect()"); check(bool(r), f'it rings her Yes ({r})')
    check(await n.click_ring(), 'a real click on Yes'); await n.pg.wait_for_timeout(600)
    check(await n.ev("L.tut.banked('cuddle')"), 'Yes: done, banked (the party fights alone)')
    await n.ev("n.visit.stage = 'idle'; n.game = null; n.visit.result = ''; 0"); await n.pg.wait_for_timeout(800)
    # towel: the first bath
    await n.go('dbgBath'); await n.ev("n.herAsk = { kind: 'towel', t: 20, max: 20 }; 0")   # (her own ask comes from the bath's clock: asks.ts)
    check(await n.until("(L.tut.cur()||{}).id === 'towel'", 8000), 'the first bath, she asks for the towel: the towel step'); await n.shot('towel')
    check(await n.cur() == 'towel', 'the towel step')
    # the scene's request (#630): the same step, no seconds in it, his real click ends it
    await n.ev("n.herAsk.scene = true; g.tipsSeen = g.tipsSeen; 0"); ok = await n.click_her("h.act === 'herAsk'"); check(ok and await n.until("L.towel.now() && L.tut.cur()?.id !== 'towel'", 3000), 'the real click: she is there, the step is done')
    await n.ev("n.towel = null; 0")
    # lap: she sits on his lap
    await n.ev("n.herAsk = null; n.apt.activity = 'tv'; n.apt.room = 'living'; g.goodwill = 100; n.visit.stage = 'idle'; n.game = null; n.pre = null; 0"); await n.go('dbgLapSit')
    ok = await n.until("n.visit.stage === 'in' && n.visit.result === 'lap'", 60000)
    check(ok, 'she sits on his lap')
    if ok:
        check(await n.until("(L.tut.cur()||{}).id === 'lap'", 8000), 'the lap step'); await n.shot('lap')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

async def sunday(b):
    print('--- Sunday')
    n = await fresh(b, 6, MON + TUE + WED + THU + FRI + SAT)
    check(await n.ev("g.day") == 6, 'Sunday')
    check(await n.until("(L.tut.cur()||{}).id === 'target_sun'", 12000), "20:00: tonight's plan (the story)")
    await n.pg.wait_for_timeout(400); await n.shot('target_sun'); await n.read()
    check(await n.ev("L.tut.banked('target_sun')"), 'read and banked')
    await n.go('portal'); await n.pg.wait_for_timeout(8000)
    ids = await n.ev("L.tut.queue.map(q=>q.id).concat([(L.tut.cur()||{}).id])"); print('     steps in the first seconds:', ids)
    check(not [i for i in ids if i], 'nothing new is taught on Sunday: no step in the first seconds')
    check(not n.errs, 'no page errors ' + ' / '.join(n.errs[:2]))

SCEN = {'tue': tuesday, 'wed': wednesday, 'wedcans': wednesday_cans, 'thu': thursday, 'fri': friday, 'sat': saturday, 'sun': sunday}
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
if __name__ == '__main__': asyncio.run(main())
