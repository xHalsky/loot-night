# Watching her (H1, #478; H2, #479) in Chrome at x2 and x3:
# - H1: the alt-tab lag is 1.5 s both ways, pressed with the real Tab key (the switch's own record and the wall clock);
# - H2: a peek from a near room (the kitchen, the living room, the hallway) walks hall then handle, no far stage, about 3 s, her steps
#   heard (the game's sound log) and the visit logged near; from a far room (the bathroom, the bedroom) far, hall, handle, about 5 s;
#   the dev panel's toggle (Real life tab) turns the near walk back into a far one; a near fake-out walks past in the hall stage only.
# Tuesday (Monday's turn holds her visits). Run after `npm run build`; ZK=2 or 3 (both by default).
import asyncio, os, time
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,pointerType:'mouse',button:0,clientX:1,clientY:1})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

HOLD = "n.interrupts=[]; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.apt.asleep=false; n.apt.t=9999; n.apt.calm=9999; n.apt.calmHard=true; n.apt.lastVisitEnd=n.threat; n.tease.left=0; n.noise=0; 0"

async def walk(pg, ev, go, room, fake=False):
    """Starts a peek with her in `room`; samples the visit's stage every 50 ms until she is at the door (or gone)."""
    await ev(f"n.apt.room='{room}'; n.apt.activity={{kitchen:'tea',living:'tv',hallway:'tv',bathroom:'toilet',bedroom:'phone'}}['{room}']; n.apt.moving=0; {HOLD}")
    await ev("n.monitor='excel'; n.switching=null; n.scare=0; n.herAsk=null; L.audio.soundLogT(true); 0")
    if fake:   # a fake-out is her own visit on its coin: the coin forced (Math.random low) around the dev panel's "her own" visit
        await ev("n.apt.doorFrom = n.apt.room; n.apt.doorCause = 'own'; 0")
        await pg.evaluate("go=>{const r=Math.random; Math.random=()=>0.001; try { (eval(go))('dbgVisit|') } finally { Math.random=r }}", GO)
    else:
        await go('dbgVisit|peek')
    if await ev("n.visit.stage") == 'idle':
        print('   (the visit did not start:', await ev("JSON.stringify({game: n.game && n.game.kind, pre: !!n.pre, herAsk: !!n.herAsk, lap: !!n.lap, scare: n.scare, result: n.visit.result, loc: n.location, screen: g.screen, step: !!document.querySelector('.never')})"), ')')
    t0 = time.time(); seen = []
    while time.time() - t0 < 9:
        st = await ev("n.visit.stage")
        if not seen or seen[-1][0] != st: seen.append((st, round(time.time() - t0, 2)))
        if st in ('in', 'idle') and len(seen) > 1: break
        await pg.wait_for_timeout(50)
    v = await ev("({near: !!n.visit.near, room: n.visit.room, fake: n.visit.fake, feet: n.visit.feet})")
    steps = await ev("L.audio.soundLogT().filter(c => c[0] === 'step' || c[0] === 'stepsoft').length")
    await ev(f"n.visit.stage='idle'; n.visit.result=''; n.visit.checked=false; {HOLD}")
    return seen, v, steps

async def run(b, K):
    cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
    await cx.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false}))")
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
    await ev(f"g.heroes.forEach(h => h.level = 6); n.tired = 0; n.note = null; n.turn = null; {HOLD}")
    await go('portal')
    for _ in range(200):
        if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
        await pg.wait_for_timeout(100)
    await pg.mouse.click(320 * K, 200 * K); await pg.wait_for_timeout(200)

    # ---- H1: the lag, the real Tab key, both ways
    for want in ('excel', 'rpg'):
        await ev(HOLD)
        t0 = time.time(); await pg.keyboard.press('Tab')
        mx = await ev("n.switching ? n.switching.max : -1")
        while await ev("!!n.switching") and time.time() - t0 < 5: await pg.wait_for_timeout(20)
        wall = time.time() - t0; mon = await ev("n.monitor")
        check(abs(mx - 1.5) < 1e-9 and mon == want, f'x{K}: Tab to {want}: the lag is {mx} s (fixed 1.5)')
        check(1.3 < wall < 1.9, f'x{K}: Tab to {want}: {wall:.2f} s on the wall clock')

    # ---- H2: near and far
    for room in ('kitchen', 'living', 'hallway'):
        seen, v, steps = await walk(pg, ev, go, room)
        names = [s for s, _ in seen]; tin = dict(seen).get('in', -1)
        check(v['near'] and 'far' not in names and names[:3] == ['hall', 'handle', 'in'], f'x{K} near ({room}): {seen}, no far stage')
        check(2.6 < tin < 3.6, f'x{K} near ({room}): at the door after {tin} s (hall 2.1 + handle 0.9)')
        check(steps > 0 or v['feet'] == 'fluffy', f'x{K} near ({room}): her steps heard ({steps}, {v["feet"]})')
    for room in ('bathroom', 'bedroom'):
        seen, v, steps = await walk(pg, ev, go, room)
        names = [s for s, _ in seen]; tin = dict(seen).get('in', -1)
        check(not v['near'] and names[:4] == ['far', 'hall', 'handle', 'in'], f'x{K} far ({room}): {seen}')
        check(4.5 < tin < 6.2, f'x{K} far ({room}): at the door after {tin} s')
    await go('dbgNear')
    seen, v, _ = await walk(pg, ev, go, 'kitchen')
    check([s for s, _ in seen][:2] == ['far', 'hall'], f'x{K} the toggle off: the kitchen walks as from far ({seen})')
    await go('dbgNear')
    seen, v, _ = await walk(pg, ev, go, 'kitchen', fake=True)
    names = [s for s, _ in seen]
    check(v['fake'] and names[0] == 'passing' and 'far' not in names and 'in' not in names, f'x{K} a near fake-out walks past in the hall only ({seen})')
    check(not errs, f'x{K}: no page errors {errs[:2]}')
    await cx.close()

async def main():
    ks = [int(os.environ['ZK'])] if os.environ.get('ZK') else [2, 3]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        for k in ks: await run(b, k)
        await b.close()
    print('FAIL' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
