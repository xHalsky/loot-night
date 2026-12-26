# A step that pauses the game may only be up while what it asks for works (#651), in Chrome with the real keys and mouse. Every case that froze the
# night (docs: the Issue's step 0): the step is made due in the state that refuses its action, and the night must run on; then the action works, the step
# opens, and the real key or click ends and banks it. Then a real Monday Gaoler: three SMASHes, Bash on the first. After `npm run build`.
# python3 test/steptraps.py [html]   ([html] an older build: prints FROZEN for each case that traps him)   Stills test/shots/traps_*.png
import asyncio, os, sys
sys.path.insert(0, 'test')
import tutweek as W
from playwright.async_api import async_playwright
OLD = len(sys.argv) > 1 and not sys.argv[1].startswith('--')
if OLD: W.URL = 'file://' + os.path.abspath(sys.argv[1])
bad, frozen = [], []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or bad.append(what)
ALL = W.MON + W.TUE + W.WED + W.THU + W.FRI + W.SAT + ['target_sun', 'windup', 'hold']
FOE = "n.phase='battle'; n.location='dungeon'; n.floorLoot=[]; n.enemies.length=1; const e=n.enemies[0]; e.atk=0; e.hp=e.maxHp=99999;"
SLAM = FOE + "e.defId='bailiff'; e.boss=true; e.name='The Gaoler'; e.braced=false; e.wind=e.windMax=3; e.acts=0;"
K = "const K=g.heroes.find(h=>h.id==='knight'), P=g.heroes.find(h=>h.id==='healer'), R=g.heroes.find(h=>h.id==='rogue'); K.downed=P.downed=R.downed=false; for (const h of g.heroes) { h.hp=9999; h.moving=undefined; h.cd=h.cd.map(()=>0); }"
FULL = "while (g.bag.length < g.bagSize) g.bag.push({kind:'feather', id:'f'+g.bag.length});"
ITEM = "n.phase='walk'; n.enemies=[]; n.floorLoot=n.floorLoot.slice(-1); n.floorLoot[0].x=160; n.floorLoot[0].t=5; n.floorLoot[0].hold={left:20,max:20,tick:1}; "
PRE = "n.pre={id:'text',stage:'doing',t:1.2,max:1.2,away:false,withHer:false,mult:1,outcome:'ok'}; n.action='pre';"
QUIET = "n.phoneScript=[]; n.interrupts=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; n.note=null; n.turn=undefined; n.runCard=null; "

async def cases(b):
    # (step, night, what refuses it, the state, the way out (None: the game's own clock is enough), what the player does)
    key = lambda k: (lambda n: n.pg.keyboard.press(k))
    ring = lambda n: n.click_ring()
    async def drop(n):   # a real click on the drop's pillar
        await n.click_ring()
    L = [
        ('windup', 3, 'Bash on cooldown, ready in 2.2 s', K + SLAM + "K.cd[1]=2.2;", None, key('1')),
        ('windup', 3, 'braced, only Bash owned', K + SLAM + "e.braced=true; e.wind=e.windMax=2;", '-', None),
        ('windup', 3, 'braced, Taunt owned', K + SLAM + "g.trees.knight=['g1','g2','s2']; e.braced=true;", None, key('2')),
        ('windup', 3, 'braced, Ward owned', K + SLAM + "g.trees.knight=[]; g.trees.healer=['g1','g2','s2']; e.braced=true;", None, key('x')),
        ('windup', 3, 'Dutch changing places', K + SLAM + "g.trees.healer=[]; K.moving=1; K.from=1;", None, key('1')),
        ('skills', 3, 'Dutch changing places', K + FOE + "K.moving=2; K.from=1;", None, key('1')),
        ('skills', 3, 'hands busy (a text)', K + FOE + PRE, None, key('1')),
        ('keys', 3, 'everyone changing places', K + FOE + "for (const h of g.heroes) { h.moving=2; h.from=0; }", None, 'keysline'),
        ('keys', 3, 'the monitor off', K + FOE + "n.monitorOff=1.2;", "n.monitorOff=0;", 'keysline'),
        ('hold', 3, 'a full bag', ITEM + FULL, "g.bag.pop();", drop),
        ('loot', 3, 'a full bag', ITEM + FULL, "g.bag.pop();", key(' ')),
        ('phone', 3, 'face down', "n.phase='walk'; n.phoneDown=1;", "n.phoneDown=0;", ring),
        ('shop', 3, 'a call waiting', "g.cash=500; n.interrupts=[{kind:'mom',t:30,max:30}];", '-', None),
        ('text', 3, 'she is on her way', "n.visit.kind='peek'; n.visit.stage='far'; n.visit.t=2;", '-', None),
        ('headset', 3, 'hands busy (a text)', "n.headset=false; n.phase='walk';" + PRE, None, key('h')),
        ('cans', 3, 'mid switch', "g.monsters=3; n.cansHidden=false; n.visit.kind='snack'; n.visit.stage='hall'; n.visit.t=30; n.monitor='rpg'; n.switching={to:'excel',t:0.8,max:1.5};", None, key('g')),
        ('cans', 3, 'hands busy (a text)', "g.monsters=3; n.cansHidden=false; n.visit.kind='snack'; n.visit.stage='hall'; n.visit.t=30;" + PRE, None, key('g')),
        ('chatHs', 3, 'mid switch', "n.headset=true; n.visit.kind='chat'; n.visit.stage='hall'; n.visit.t=30; n.switching={to:'excel',t:0.8,max:1.5};", None, key('h')),
        ('chatTab', 3, 'hands busy (a text)', "n.monitor='rpg'; n.visit.kind='chat'; n.visit.stage='hall'; n.visit.t=30;" + PRE, None, key('Tab')),
        ('fuel', 3, 'hands busy (a text)', K + FOE + "g.monsters=3;" + PRE, None, key('g')),
    ]
    only = [x[7:] for x in sys.argv if x.startswith('--only=')]
    for id, day, why, js, out, act in L:
        if only and id not in only[0].split(','): continue
        n = await W.fresh(b, day, [i for i in ALL if i != id]); name = f'{id}, {why}'
        for _ in range(8):
            if not await n.cur(): break
            await n.read(); await n.pg.wait_for_timeout(200)
        await n.go('tutToggle')   # off till the state is set: the game's own moments would open it sooner
        await n.go('portal'); await n.until("n.location==='dungeon' && n.enemies.length>0 && n.phase==='battle'", 30000)
        await n.ev(QUIET + '0'); await n.pg.wait_for_timeout(2300)
        if id in ('hold', 'loot'): await n.ev("n.phase='walk'; n.enemies=[]; 0"); await n.go('dbgLeg'); await n.pg.wait_for_timeout(400)
        if 'switch' in why: await n.go('tutToggle')   # mid switch no click gets through
        await n.ev(QUIET + js + "g.timeScale=1; 0")
        arg = "n.floorLoot[0].entry.id" if id in ('hold', 'loot') else "''"
        if id == 'windup' and OLD:   # an older build picks its skill at the trigger: the best one owned
            arg = "'%s'" % await n.ev(K + "(e=>{const i=g.heroes.indexOf(K), own=(h,s)=>s===1&&h.id==='knight'||(g.trees[h.id]||[]).includes('s2'); return !e.braced ? i+',1' : own(K,2) ? i+',2' : own(P,2) ? g.heroes.indexOf(P)+',2' : ''})(n.enemies[0])")
        if 'switch' not in why: await n.go('tutToggle')
        await n.ev(f"L.tut.show('{id}', {arg}); 0"); t0 = await n.ev("n.threat"); up0 = False; shot = False
        for _ in range(9):
            await n.pg.wait_for_timeout(100)
            c = await n.ev("[(L.tut.cur()||{}).id, !!n.switching]")
            if c[0] == id: up0 = True; c[1] and check(False, f'{name}: open mid switch'); break
        async def do():
            if act == 'keysline':
                line = await n.ev("L.tut.lines('keys').join(' ')"); await n.pg.keyboard.press(line[line.index('[') + 1: line.index(']')].lower())
            elif act: await act(n)
            else: await n.pg.keyboard.press('1')
        if up0:   # it is up in the refused state: does what it asks for get him out?
            await n.pg.wait_for_timeout(300); await do(); await n.pg.wait_for_timeout(700)
            if await n.cur() == id: await do(); await n.pg.wait_for_timeout(500)
            t1 = await n.ev("n.threat"); await n.pg.wait_for_timeout(900)
            stuck = await n.cur() == id and await n.ev("n.threat") - t1 < 0.05
            if stuck: frozen.append(name); await n.pg.screenshot(path='test/shots/traps_frozen.png'); check(False, f'{name}: FROZEN (its own key does nothing, the clock stands)')
            else: check(await n.ev(f"L.tut.banked('{id}')"), f'{name}: it opened, and its key ended it')
            await n.pg.close(); continue
        check(await n.ev("n.threat") - t0 > 0.5, f'{name}: no step, the night runs on')
        if out == '-':
            await n.pg.wait_for_timeout(1500); check(await n.cur() != id and not await n.ev(f"L.tut.banked('{id}')"), '     never while refused, not banked')
        else:
            if out: await n.ev(out + "0")
            opened = await n.until(f"(L.tut.cur()||{{}}).id==='{id}'", 4000); check(opened, '     it works now: the step opens')
            if opened:
                await n.pg.wait_for_timeout(300); await n.pg.screenshot(path=f'test/shots/traps_{id}.png'); await do(); await n.pg.wait_for_timeout(500)
                check(await n.ev(f"L.tut.banked('{id}')") and await n.cur() != id, '     doing it ends and banks it')
                t1 = await n.ev("n.threat"); await n.pg.wait_for_timeout(700); check(id == 'phone' or await n.ev("n.threat") > t1, '     the night runs')
        if n.errs: check(False, f'     page errors {n.errs[:2]}')
        await n.pg.close()

async def gaoler(b):
    print('--- a real Monday Gaoler')
    n = await W.fresh(b, 0, [i for i in ALL if i != 'windup'])
    await n.go('portal'); await n.until("n.location==='dungeon' && n.phase==='battle'", 40000)
    await n.ev(QUIET + "n.floor=4; for (const h of g.heroes) { h.level=9; h.hp=9999; } n.enemies.forEach(e=>e.hp=1); 0"); await n.go('dbgFloor')
    await n.until("n.phase==='mapChoice'", 40000); await n.pg.wait_for_timeout(400); await n.go('path|0')
    await n.until("n.floor===5 && n.phase==='enter'", 9000); await n.ev("n.curioPlan=[]; n.battleIdx = n.rooms.filter(r=>['pack','elite','boss'].includes(r.t)).length - 1; n.rooms.forEach(r=>{ if (r.t!=='boss') r.done=true; }); 0")   # straight to his door
    ok = False
    for _ in range(400):
        await n.ev("for (const h of g.heroes) { h.hp=9999; h.downed=false; } 0")
        s = await n.ev("({f:n.floor, p:n.phase, b:n.enemies.some(e=>e.defId==='bailiff'&&e.hp>0), still:!!n.still, sw:!!n.bossWait})")
        if s['b'] and s['p'] == 'battle' and not s['still']: ok = True; break
        if s['p'] == 'battle' and not s['b']: await n.ev("n.enemies.forEach(e=>e.hp=1); 0")
        if s['p'] == 'mapChoice': await n.go('path|0')
        if s['still']: await n.pg.keyboard.press(' ')
        if await n.ev("n.phase==='curio'"): await n.go('curioLeave')
        if await n.ev("n.floorLoot.length>0"): await n.ev("n.floorLoot=[]; 0")
        await n.pg.wait_for_timeout(150)
    check(ok, f'floor {await n.ev("n.floor")}: the Gaoler himself {"" if ok else await n.ev("JSON.stringify([n.phase, n.enemies.map(e=>[e.defId,e.hp]), n.still, L.tut.blocked(), n.location])")}'); await n.ev("g.timeScale=1; 0")
    if not ok: return
    await n.ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999}); 0")
    smashes = 0; was = False; ups = 0; upw = False; stood = 0; last = await n.ev("n.threat"); longest = 0; line = ''
    for k in range(3000):
        s = await n.ev("n.enemies.length ? ({w:n.enemies.some(e=>e.wind>0&&e.defId==='bailiff'), t:n.threat, c:(L.tut.cur()||{}).id||'', br:!!n.enemies[0].braced, cd:g.heroes.find(h=>h.id==='knight').cd[1]}) : null")
        await n.ev("for (const h of g.heroes) { h.hp=9999; h.downed=false; } n.enemies.forEach(e=>{ if (e.defId==='bailiff') e.hp=99999; }); 0")
        if not s: break
        if s['w'] and not was: smashes += 1; print(f"     SMASH {smashes}: braced {s['br']}, Bash's cooldown {s['cd']:.1f}, step {s['c'] or 'none'}", flush=True)
        was = s['w']; stood = stood + 1 if s['t'] - last < 0.001 else 0; longest = max(longest, stood); last = s['t']
        if s['c'] == 'windup':
            if not upw: ups += 1; line = await n.ev("L.tut.lines('windup').join(' ')"); await n.pg.wait_for_timeout(250); await n.pg.screenshot(path='test/shots/traps_gaoler.png'); await n.pg.keyboard.press('1')
            upw = True
        else: upw = False
        if smashes >= 4 and not was: break
        await n.pg.wait_for_timeout(60)
    check(smashes >= 3, f'{smashes} SMASHes'); check(ups == 1 and await n.ev("L.tut.banked('windup')"), f'`windup` showed {ups} time(s), on the first ("{line}"), Bash banked it')
    check(longest < 20, f'the night never stood still (longest {longest * 0.06:.1f} s)'); check(not n.errs, f'no page errors {n.errs[:2]}')
    await n.pg.close()

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        if '--gaoler' not in sys.argv: await cases(b)
        if not any(a.startswith('--only') for a in sys.argv): await gaoler(b)
        await b.close()
    print('PASS' if not bad else f'{len(bad)} FAILED' + (f', {len(frozen)} FROZEN' if frozen else '')); raise SystemExit(1 if bad else 0)
if __name__ == '__main__': asyncio.run(main())
