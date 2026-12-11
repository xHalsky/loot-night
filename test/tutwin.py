# T5 (#284) and T6 (#285): every control on every tutorial window does something, in every app that can be in front; one
# Esc dismisses the top window and never also pauses. Part A: every registry entry rendered in its form: its controls come
# from the form (a Lesson: X and, with a key, the keycap; a Pointer: none, a click anywhere dismisses it; a Heads-up: Got it
# only), each one clicked with a real mouse, in the game, in Excel with a cell in edit and with the phone open. Part B: the
# routes: the key, the keycap and the arrow's target each pass a Lesson's done test, with the crawl on. Part C: Esc, per
# window of the layer stack, and the stacked cases, the 0.35 s guard and a held key. Run after `npm run build`.
#   python3 test/tutwin.py          (add A, B or C to run one part)
import asyncio, os, sys, json
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse'})); e.remove();}"
PARTS = sys.argv[1:] or ['A', 'B', 'C']
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def boot(b, day=2):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
    await pg.add_init_script(f'window.__lnDay = {day}; window.__lnTutorials = true')
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(1200)
    return pg
def E(pg): return lambda js: pg.evaluate(EV, js)
async def to_page(pg, x, y):
    """A frame point (640 x 360) as a page point."""
    r = await pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width,b.height]}")
    return (r[0] + x / 640 * r[2], r[1] + y / 360 * r[3])
async def coach(pg): return await pg.evaluate("window.__lnCoach()")
async def click_hit(pg, h):
    x, y = await to_page(pg, h['x'] + h['w'] / 2, h['y'] + h['h'] / 2)
    await pg.mouse.move(x, y); await pg.mouse.click(x, y)

KEEPS = ['loot']   # Lessons whose body click does not close them (data/tutorial.ts keepOnClick, #387)
CONTEXTS = {
    'game': "n.monitor='rpg'; n.game=null; n.switching=null; 0",
    'excel': "n.monitor='excel'; n.game=null; n.switching=null; 0",   # a cell in edit is typed below
    'phone': "n.monitor='rpg'; n.switching=null; n.game={kind:'phone',app:'text',stage:'chat',t:30,max:30,unlock:1,holding:false,drag:0,beat:0,misses:0,sweep:0,zone:0,need:0,line:'',read:0,row:0,rows:[],feedback:'',msgs:[]}; 0",
}

async def part_a(b):
    pg = await boot(b); ev = E(pg)
    ids = await ev("L.tut.ids()")
    print(f'   {len(ids)} registry entries')
    for ctx, setup in CONTEXTS.items():
        await ev(setup)
        if ctx == 'excel':
            for k in 'abc': await pg.keyboard.press(k); await pg.wait_for_timeout(40)   # a cell is in edit
        for tid in ids:
            d = await ev(f"L.tut.def('{tid}')")
            await ev("L.tut.pin(null); 0"); await ev(f"L.tut.pin('{tid}'); 0"); await pg.wait_for_timeout(180)
            hits = await coach(pg); acts = [h['act'] for h in hits if h['act']]
            form, key, weight = d['form'], d.get('key'), d.get('weight')
            if ctx == 'game':   # the controls by form, once per entry
                if tid == 'letsgo': continue
                if form == 'lesson':
                    want_key = bool(key) and await ev(f"/\\[[^\\]]+\\]/.test(L.tut.lines('{tid}').join(' '))")
                    check('tutClose' in acts and 'tutGot' not in acts, f'{tid} (lesson): an X and no Got it ({acts})')
                    check(('tutKey' in acts) == want_key, f'{tid}: the keycap is drawn exactly when its line names the key ({key})')
                elif form == 'pointer' or weight == 'pass':
                    check(acts == ['tutBody'], f'{tid} ({form}): no controls, a click on it dismisses it ({acts})')
                else:
                    check(acts == ['tutGot'], f'{tid} (stopping thought): no buttons, a click anywhere goes on ({acts})')
            # every control does something: the X and Got it end it; the body of a Lesson, a Pointer or a passing thought ends it
            # after the 0.35 s guard (#387), the first drop's Lesson answers with the nudge instead
            main = next((h for h in hits if h['act'] in ('tutClose', 'tutGot', 'tutBody')), None)
            if main is None: continue
            dead0 = len(await ev("L.tut.dead()"))
            if form == 'lesson':
                keeps = tid in KEEPS
                body = next(h for h in hits if h['act'] in ('tutBody', 'tutWrong'))
                check(body['act'] == ('tutWrong' if keeps else 'tutBody'), f'{tid}: its body is {"the nudge (closing it changes the game)" if keeps else "a click-to-close"} ({body["act"]})')
                pt = {**body, 'x': body['x'] + 4, 'y': body['y'] + body['h'] - 3, 'w': 1, 'h': 1}
                await ev("L.tut.pin(null); 0"); await ev(f"L.tut.pin('{tid}'); 0"); await pg.wait_for_timeout(150)   # a fresh window: under the guard
                await click_hit(pg, pt); await pg.wait_for_timeout(60)
                check(await ev("!!L.tut.cur()") and (keeps or len(await ev("L.tut.dead()")) == dead0 + 1), f'{tid} [{ctx}]: a click on the body 0.2 s in does nothing, the callout stays')
                for _ in range(20):
                    if await ev("L.tut.cur().t") > 0.45: break
                    await pg.wait_for_timeout(50)
                await click_hit(pg, pt); await pg.wait_for_timeout(120)
                if keeps: check(await ev("!!L.tut.cur()"), f'{tid} [{ctx}]: a click on the body answers (nudge, logged), the callout stays')
                else: check(await ev("!L.tut.cur()") and await ev("L.tut.log[L.tut.log.length - 1].how") == 'closed', f'{tid} [{ctx}]: a click on the body closes it as the X does (banked "closed")')
                if keeps: await click_hit(pg, main); await pg.wait_for_timeout(150)
            elif main['act'] == 'tutBody':   # a Pointer or a passing thought: the guard, then the click
                await ev("L.tut.pin(null); 0"); await ev(f"L.tut.pin('{tid}'); 0"); await pg.wait_for_timeout(120)   # a fresh window: under the guard
                await click_hit(pg, main); await pg.wait_for_timeout(60)
                check(await ev("!!L.tut.cur()"), f'{tid} ({form}) [{ctx}]: a click 0.2 s in does nothing')
                for _ in range(20):
                    if await ev("L.tut.cur().t") > 0.45: break
                    await pg.wait_for_timeout(50)
                await click_hit(pg, main); await pg.wait_for_timeout(150)
            else:
                await click_hit(pg, main); await pg.wait_for_timeout(150)
            if weight == 'stop':   # T7: a click a page (the first finishes the typing); a stopping thought ends at its last page's click
                for _ in range(12):
                    if not await ev("!!L.tut.cur()"): break
                    await pg.wait_for_timeout(400); await click_hit(pg, main); await pg.wait_for_timeout(150)
            check(await ev("!L.tut.cur()"), f'{tid} [{ctx}]: {main["act"]} ends it')
    print('   page errors:', pg.errs)
    check(not pg.errs, 'part A: no page errors')
    await pg.close()

# ---- Part B: every route counts. Each Lesson with a key, in its trigger state, with the crawl on: the key, the keycap and the
# arrow's target each pass its done test (the lesson ends done: banked).
CALM = "n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.pre=null; n.game=null; n.switching=null; g.heroes.forEach(h => { h.hp = 1e5; h.downed = false; }); n.enemies.forEach(e => { e.atk = 0; }); 0"   # A1 (0.247.0): no wipe mid-scenario (its scene would hold every callout)
SCEN = [
  # id, key to press, setup (JS), arg (JS), cleanup (JS)
  ('skills',  '1',     "n.monitor='rpg'; n.visit.stage='idle'; g.heroes.forEach(h => { h.skillCd = 0; h.cd = [0, 0, 0] }); 0", None, "0"),
  ('steps',   'Tab',   "n.monitor='rpg'; n.visit.kind='peek'; n.visit.stage='far'; n.visit.t=1e9; 0", None, "n.monitor='rpg'; n.switching=null; n.visit.stage='idle'; 0"),
  ('back',    'Tab',   "n.monitor='excel'; n.visit.stage='idle'; 0", None, "n.monitor='rpg'; n.switching=null; 0"),
  ('clear',   'Tab',   "n.monitor='excel'; n.visit.stage='idle'; 0", None, "n.monitor='rpg'; n.switching=null; 0"),
  ('chatTab', 'Tab',   "n.monitor='rpg'; n.visit.kind='chat'; n.visit.stage='hall'; n.visit.t=1e9; 0", None, "n.monitor='rpg'; n.switching=null; n.visit.stage='idle'; 0"),
  ('headset', 'h',     "n.monitor='rpg'; n.headset=false; n.visit.stage='idle'; 0", None, "n.headset=false; 0"),
  ('chatHs',  'h',     "n.monitor='excel'; n.headset=true; n.visit.kind='chat'; n.visit.stage='hall'; n.visit.t=1e9; 0", None, "n.monitor='rpg'; n.switching=null; n.headset=false; n.visit.stage='idle'; 0"),
  ('cans',    'g',     "n.monitor='rpg'; g.monsters=3; n.cansHidden=false; n.visit.kind='snack'; n.visit.stage='hall'; n.visit.t=1e9; 0", None, "n.cansHidden=false; n.visit.stage='idle'; 0"),
  ('fuel',    'g',     "n.monitor='rpg'; g.monsters=3; n.visit.stage='idle'; 0", None, "window.__lnEsc.set.inspect(false); 0"),
  ('loot',    ' ',     "n.monitor='rpg'; n.location==='dungeon'; 0", "(()=>{ const e=L.itemEntry ? 0 : 0; return n.floorLoot.length ? n.floorLoot[0].entry.id : '' })()", "0"),
]
async def part_b(b):
    pg = await boot(b, day=3); ev = E(pg)
    await ev("L.tut.T.TUT_SPACING_SEC = 0; L.tut.T.TUT_POINTER_GAP_SEC = 0; 0")
    for _ in range(24):   # the night's stopping thoughts, a press a page (Thursday has two)
        if await ev("!!L.tut.cur() && L.tut.cur().def.weight==='stop'"): await pg.keyboard.press('Enter')
        await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'portal')
    for _ in range(40):
        await pg.wait_for_timeout(300)
        if await ev("n.location==='dungeon'"): break
    check(await ev("n.location") == 'dungeon', 'part B: in the dungeon')
    await ev(CALM)
    for (tid, key, setup, argjs, cleanup) in SCEN:
        d = await ev(f"L.tut.def('{tid}')")
        for route in ('key', 'keycap', 'target'):
            for _ in range(160):   # A1 (0.247.0): a wipe's scene (thrown out, the respawn) holds every callout; he reads it and goes on
                if not await ev("!!n.fallen || !!L.tut.clear().scene"): break
                if await ev("!!n.fallen"): await pg.keyboard.press('Space')
                await pg.wait_for_timeout(250)
            await ev("L.tut.reset(); L.tut.pin(null); 0"); await ev(CALM); await ev(setup)
            # bank every other callout, so only the one under test can come up (the battle's own `skills` came first)
            await ev(f"L.tut.ids().filter(i => i !== '{tid}').forEach(i => L.tut.did(i)); 0")
            if tid == 'loot':   # a drop on the floor, parked far from the party (a clone of an earlier epic, so no race with the walk-past)
                if not await ev("!!window.__tpl"):
                    await pg.evaluate(GO, 'dbgEpic')
                    for _ in range(200):
                        await pg.wait_for_timeout(20)
                        if await ev("n.floorLoot.length > 0 && (window.__tpl = JSON.parse(JSON.stringify(n.floorLoot[0].entry)), true)"): break
                arg = await ev("g.bag.length = 0; n.floorLoot.length = 0; n.lootFlights.length = 0; n.floorLoot.push({ entry: { ...window.__tpl, id: window.__tpl.id + 'x' + Math.floor(Math.random() * 1e6) }, x: 330, t: 0, hold: { left: 1e6, max: 1e6, tick: 1 } }); n.floorLoot[0].entry.id")
            else: arg = ''
            up = False
            for attempt in range(4 if tid == 'skills' else 1):   # `skills` is only valid while a fight is on: the fight may end first
                for _ in range(100):
                    if await ev("n.phase === 'battle' && n.enemies.some(e => e.hp > 0)"): break
                    await pg.wait_for_timeout(100)
                await ev(f"L.tut.show('{tid}', '{arg}'); 0")
                for _ in range(30):
                    await pg.wait_for_timeout(100)
                    if await ev(f"!!L.tut.cur() && L.tut.cur().id==='{tid}'"): up = True; break
                if up: break
                await ev("L.tut.reset(); " + f"L.tut.ids().filter(i => i !== '{tid}').forEach(i => L.tut.did(i)); 0")
            if not up:
                print('   state:', await ev("JSON.stringify([L.tut.clear(), L.tut.cur() && L.tut.cur().id, L.tut.queue, n.location, n.phase, g.paused, n.scare, n.lean, n.visit.stage, n.visit.kind, n.apt.asleep, !!n.game, !!n.switching, n.monitor, n.pre && n.pre.id, n.floorLoot.length, n.dropQueue && n.dropQueue.length, L.tut.banked('loot'), L.modals()])"), await ev("JSON.stringify(L.tut.log.slice(-2))"))
                check(False, f'{tid} [{route}]: it did not come up in its trigger state'); continue
            await pg.wait_for_timeout(250)
            scale = await ev("L.S.g.timeScale")
            if route == 'key': await pg.keyboard.press(key)
            elif route == 'keycap':
                h = next((h for h in await coach(pg) if h['act'] == 'tutKey'), None)
                if not h: check(False, f'{tid} [keycap]: no keycap drawn'); continue
                await click_hit(pg, h)
            else:
                if not d.get('target'): continue   # a key-only Lesson (fuel, in its own window) has no target to click
                tgt = None
                for _ in range(30):   # the drop's hit is there once it has landed
                    tg = (await ev("L.tut.arrow()")); tgt = tg and tg.get('target')
                    if tgt: break
                    await pg.wait_for_timeout(100)
                if not tgt:
                    check(False, f'{tid} [target]: the arrow has no target on screen'); continue
                x, y = await to_page(pg, tgt[0] + tgt[2] / 2, tgt[1] + tgt[3] / 2); await pg.mouse.move(x, y); await pg.mouse.click(x, y)
            ok = False
            for _ in range(25):
                await pg.wait_for_timeout(100)
                if await ev(f"L.tut.banked('{tid}')"): ok = True; break
            check(ok, f'{tid}: the {route} {"(" + key.strip() + ")" if route == "key" else "click"} passes its done test (crawl on)')
            await ev(cleanup); await pg.wait_for_timeout(600)
    print('   page errors:', pg.errs); check(not pg.errs, 'part B: no page errors')
    await pg.close()


# ---- Part C: Esc. Every window of the layer stack, in its trigger state: one Esc dismisses it and never also pauses; a second
# Esc (nothing else open) pauses. 'pass' windows (Bag full, her question) pause at once and stay up. Then the stacked cases,
# the 0.35 s guard, key repeat, Excel's own Esc and the dev panel.
QUIET = "L.tut.ids().forEach(i => L.tut.did(i)); n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.pre=null; n.game=null; n.switching=null; n.monitor='rpg'; n.photo=null; n.preMenu=null; n.svc=null; n.discardAsk=null; n.dropPopup=null; n.selected=null; g.howto=false; g.paused=false; window.__lnEsc.set.plan(false); window.__lnEsc.set.inspect(false); 0"
MONSTER = "n.game = { kind: 'monster', stage: 'drawer', opened: false, feedback: '', drunk: 0, result: null }; n.action = 'miniGame'; 0"
CUDDLE = "n.game = { kind: 'cuddle', t: 30, max: 30, warmth: 0.3, mx: 100, my: 100, lastMx: 100, lastMy: 100, jerk: 0 }; n.action = 'miniGame'; 0"
PHONE = CONTEXTS['phone']
async def stack(ev): return await ev("window.__lnEsc.sync(); window.__lnEsc.stack().map(w => w.id)")
async def press(pg, key='Escape', wait=160, **kw):
    await pg.keyboard.press(key); await pg.wait_for_timeout(wait)
async def esc_to_pause_and_back(pg, ev):
    await press(pg)
    p = await ev("g.paused")
    if p: await press(pg)   # resume
    return p
async def put_item(pg, ev):
    """An item in the bag (for item details, the discard card)."""
    if not await ev("!!window.__tpl"):
        await pg.evaluate(GO, 'dbgEpic')
        for _ in range(200):
            await pg.wait_for_timeout(20)
            if await ev("n.floorLoot.length > 0 && (window.__tpl = JSON.parse(JSON.stringify(n.floorLoot[0].entry)), true)"): break
    await ev("n.floorLoot.length = 0; n.lootFlights.length = 0; g.bag.length = 0; g.bag.push({ ...window.__tpl, id: 'esc1' }); 0")
    return 'esc1'

async def part_c(b):
    pg = await boot(b, day=3); ev = E(pg)
    for _ in range(24):   # the night's stopping thoughts, a press a page
        if await ev("!!L.tut.cur() && L.tut.cur().def.weight==='stop'"): await pg.keyboard.press('Enter')
        await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'portal')
    for _ in range(40):
        await pg.wait_for_timeout(300)
        if await ev("n.location==='dungeon'"): break
    await ev(QUIET)
    reg = await ev("window.__lnEsc.table().map(w => [w.id, w.esc])")
    print('   layers:', ', '.join(f'{i}:{e}' for i, e in reg))
    check(len(reg) >= 14, 'the layer stack has every window registered')
    item = await put_item(pg, ev)
    # id -> (opener, the stack id it makes, expected: 'end' = closes, 'pass' = pauses and stays)
    OPEN = {
      'plan':         ("window.__lnEsc.set.plan(true); 0", 'end'),
      'item-details': (f"n.selected = '{item}'; 0", 'end'),
      'discard':      (f"n.discardAsk = '{item}'; 0", 'end'),
      'preMenu':      ("n.preMenu = 'door'; 0", 'end'),
      'phone':        (PHONE, 'end'),
      'energy-break': (MONSTER, 'end'),
      'cuddle-break': (CUDDLE, 'end'),
      'inspect':      ("window.__lnEsc.set.inspect(true); 0", 'end'),
      'lesson':       ("L.tut.pin('portal'); 0", 'end'),
      'thought':      ("L.tut.pin('new_fri'); 0", 'end'),
      'photo':        ("n.photo = { key: 'p1', first: true, clock: 1200, t: 0 }; 0", 'end'),
      'lets-go':      ("g.howto = true; 0", 'end'),
      'bag-full':     ("n.dropPopup = { entry: { ...window.__tpl, id: 'esc2' }, t: 60 }; 0", 'pass'),
    }
    for wid, (open_js, want) in OPEN.items():
        await ev(QUIET); await ev("L.tut.pin(null); 0"); await pg.wait_for_timeout(300)
        await ev(open_js); await pg.wait_for_timeout(700)   # past the 0.35 s guard
        st = await stack(ev)
        if wid not in st: check(False, f'{wid}: it did not open (stack: {st})'); await ev(QUIET); continue
        for _ in range(30):   # past the guard by the stack's own clock (a slow frame stamps a window late)
            if await ev("window.__lnEsc.stack().every(w => w.age > 0.45)"): break
            await pg.wait_for_timeout(100)
        await press(pg)
        after = await stack(ev); paused = await ev("g.paused")
        if want == 'end':
            check(wid not in after and not paused, f'{wid}: one Esc closes it and does not pause (top of the stack was {st[-1]}; now {after}, paused {paused})')
            p2 = await esc_to_pause_and_back(pg, ev)
            check(p2, f'{wid}: the next Esc, with nothing open, pauses')
        else:
            still = await ev("!!n.dropPopup")   # (the pause hides the side panel, so the stack no longer lists it: the state is the proof)
            check(paused and still, f'{wid}: Esc passes to the pause and the window stays up (popup still there: {still}, paused {paused})')
            await press(pg); check(not await ev("g.paused"), f'{wid}: Esc in the pause resumes')
        await ev(QUIET); await pg.wait_for_timeout(200)

    # --- stacked cases: Esc takes them off one at a time, top first (the stack's own order), and only the last press pauses
    async def stacked(label, opens, mid=None):
        await ev(QUIET); await ev("L.tut.pin(null); 0"); await pg.wait_for_timeout(300)
        for o in opens: await ev(o); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(600)
        for _ in range(30):
            if await ev("window.__lnEsc.stack().every(w => w.age > 0.45)"): break
            await pg.wait_for_timeout(100)
        st = await stack(ev); ok = True
        print(f'   {label}: stack {st}')
        for k in range(len(st)):
            top = (await stack(ev))[-1]
            await press(pg)
            now = await stack(ev); paused = await ev("g.paused")
            good = top not in now and not paused and len(now) == len(st) - k - 1
            if not good: print(f'      press {k + 1}: top {top}, now {now}, paused {paused}')
            ok = ok and good
        check(ok and len(st) >= 2, f'{label}: Esc takes them off one at a time, top first, no pause on the way ({len(st)} windows)')
        await press(pg)
        check(await ev("g.paused"), f'{label}: the last press pauses')
        await press(pg); await ev(QUIET)
    await stacked('phone over a Lesson', ["L.tut.pin('portal'); 0", PHONE])
    await stacked('Goblin Fuel scene over a Lesson', ["L.tut.pin('portal'); 0", MONSTER])
    await stacked('item details over the plan', ["window.__lnEsc.set.plan(true); 0", f"n.selected = '{item}'; 0"])
    # a stopping thought over Excel with the macros pane open: Esc closes it, then the macros pane (Excel's own Esc), then the pause
    await ev(QUIET); await ev("L.tut.pin(null); 0"); await ev("n.monitor = 'excel'; n.q4.focus = true; 0"); await ev("L.tut.pin('new_fri'); 0"); await pg.wait_for_timeout(700)
    st = await stack(ev); check(st == ['thought'], f'a thought over Excel: the thought is the window ({st})')
    await press(pg); check(await stack(ev) == [] and not await ev("g.paused") and await ev("n.q4.focus"), 'a thought over Excel: the first Esc closes it (Excel keeps its pane, no pause)')
    await press(pg); check(not await ev("n.q4.focus") and not await ev("g.paused"), 'a thought over Excel: the next Esc leaves the macros pane (Excel keeps its own Esc), no pause')
    await press(pg); check(await ev("g.paused"), 'a thought over Excel: the last Esc pauses'); await press(pg)
    # Excel with something typed (a cell in edit): the build has no separate edit mode, so Esc pauses; as built
    await ev(QUIET); await ev("n.monitor = 'excel'; 0")
    for k in 'abc': await pg.keyboard.press(k); await pg.wait_for_timeout(40)
    await press(pg); check(await ev("g.paused"), 'Excel with a cell in edit: Esc pauses (no edit mode to cancel)'); await press(pg); await ev(QUIET)

    # --- the X, with a real mouse, on the phone (a DOM button): the same close as Esc
    await ev(QUIET); await ev("L.tut.pin(null); 0"); await ev(PHONE); await pg.wait_for_timeout(700)
    bb = await pg.evaluate("() => { const r = document.getElementById('phClose').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width] }")
    check(bb[2] > 0, f'the phone has its X on screen ({bb})')
    await pg.mouse.move(bb[0], bb[1]); await pg.mouse.click(bb[0], bb[1]); await pg.wait_for_timeout(300)
    check('phone' not in await stack(ev) and not await ev("g.paused"), 'the phone X closes it (a real click), no pause')
    await ev(QUIET)

    # --- the guard: Esc 0.2 s after a window opens pauses and leaves the window up (a panic pause never declines a call)
    for wid, open_js in (('phone', PHONE), ('lesson', "L.tut.pin('portal'); 0"), ('energy-break', MONSTER)):
        await ev(QUIET); await ev("L.tut.pin(null); n.curio = null; n.curioAt = null; n.curioPlan = []; if (n.phase === 'curio') n.phase = 'walk'; 0"); await pg.wait_for_timeout(400)   # no curio's card on top (the party lives longer since 0.247.0's test fix)
        await ev(open_js); await pg.wait_for_timeout(120)
        await ev("window.__lnEsc.sync(); 0"); await pg.wait_for_timeout(80)
        await press(pg, wait=120)
        st = await stack(ev); paused = await ev("g.paused")
        log = await ev("JSON.stringify(window.__lnEsc.log.slice(-2))")
        still = await ev("(window.__lnEsc.recordOpen(), n.game ? n.game.kind : (L.tut.cur() ? 'lesson' : ''))")   # the window's own state (the pause hides the stack)
        check(paused and still == {'phone': 'phone', 'lesson': 'lesson', 'energy-break': 'monster'}[wid], f'{wid}: Esc 0.2 s after it opened opens the pause and leaves it up (paused {paused}, state {still!r}, log {log})')
        await press(pg)   # resume
        await ev(QUIET)

    # --- key repeat: a held Esc over two windows closes the top one only
    await ev(QUIET); await ev("L.tut.pin(null); 0"); await ev("window.__lnEsc.set.plan(true); 0"); await ev(f"n.selected = '{item}'; 0"); await pg.wait_for_timeout(700)
    await pg.evaluate("() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); for (let i = 0; i < 4; i++) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', repeat: true, bubbles: true, cancelable: true })); }")
    await pg.wait_for_timeout(200)
    st = await stack(ev); check(st == ['plan'] and not await ev("g.paused"), f'a held Esc (4 repeats) closes the top window only ({st}, paused {await ev("g.paused")})')
    await ev(QUIET)

    # --- the dev panel shows what Esc did, and no dead inputs
    await ev(QUIET); await ev("window.__lnEsc.set.plan(true); 0"); await pg.wait_for_timeout(700); await press(pg)
    lg = await ev("JSON.stringify(window.__lnEsc.log.slice(-1))")
    check('plan' in lg and 'end' in lg, f'the Esc log records the dismissal ({lg})')
    print('   page errors:', pg.errs); check(not pg.errs, 'part C: no page errors')
    await pg.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        if 'A' in PARTS: await part_a(b)
        if 'B' in PARTS: await part_b(b)
        if 'C' in PARTS: await part_c(b)
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nPASS'); sys.exit(1 if fails else 0)
asyncio.run(main())
