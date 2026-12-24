# The lean's cost (watching her H4, #481; docs/design/watch-her.md §5) in Chrome at x2 and x3, the lean held with the real mouse on
# the door: (B) on Tuesday the slit opening adds LEAN_OPEN_NOISE x her hearing to her Noise bar with a chip at your door; a glance let
# go during the turn adds nothing; on Monday nothing, no chip. (A) spotted: her line, then she walks from the room she's in (near:
# the hallway first) and her doorway line is one of the spotted lines; no Goodwill or Mood for it. Stills: test/shots/leancost/.
import asyncio, os, re
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel','lean1','lean2','lean3','lean:first'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.turn=null; 0"
HOLD = "n.enemies=[]; n.reserve=[]; n.apt.moving=0; n.apt.asleep=false; n.apt.calm=99; n.apt.calmHard=true; n.apt.lastVisitEnd=1e9; n.apt.activity='yoga'; n.apt.room='living'; n.apt.t=60; n.apt.dur=70; n.noise=0; 0"
SPOTTED = [a or b for a, b in re.findall(r"'([^']+)'|\"([^\"]+)\"", re.search(r"^  spotted: \[(.*?)\],", open('src/data/doorLines.ts').read(), re.M).group(1))]   # the game's own lines (#567), so a rewrite never breaks this
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def door(pg, k):
    for yy in range(120 * k // 2, 420 * k // 2, 10 * k):
        for xx in range(60 * k // 2, 260 * k // 2, 10 * k):
            await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
            if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab': return (xx, yy)
    return None

async def run(b, vw, vh, day):
    pg = await (await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script(f'window.__lnDay = {day}'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
    await ev(QUIET); await ev(HOLD)
    k = await pg.evaluate("()=>__lnScale().k"); name = 'Tuesday' if day else 'Monday'
    d = await door(pg, k); check(d is not None, f'x{k} {name}: the door in the webcam')
    if not d: return
    # a glance let go during the turn: nothing
    await ev(HOLD)
    await pg.mouse.move(*d); await pg.mouse.down(); await pg.wait_for_timeout(250); await pg.mouse.up(); await pg.wait_for_timeout(200)
    gl = await ev("({lean: !!n.lean, noise: n.noise, door: L.noiseFx().chips.filter(c => c.at === 'door').length})")
    check(not gl['lean'] and gl['door'] == 0, f'x{k} {name}: a glance let go in the turn: no lean, no creak (no chip at the door; Noise {gl["noise"]:.2f} from elsewhere, e.g. a phone buzz)')
    # the slit opens
    chips0 = len(await ev("L.noiseFx().chips"))
    await ev(HOLD); await pg.mouse.down(); await pg.wait_for_timeout(1100)
    nz = await ev("n.noise"); chips = await ev("L.noiseFx().chips"); lean = await ev("!!n.lean")
    want = 0 if day == 0 else 5 * 2 * 0.7
    at_door = [c for c in chips if c.get('at') == 'door']
    heard = at_door[0]['heard'] if at_door else 0
    check(lean and abs(heard - want) < 0.01 and nz >= want - 1, f'x{k} {name}: the slit opens: she heard +{heard:.2f} (want {want:.2f}: 5 x her hearing at yoga next door; the bar {nz:.2f} after its drain)')
    check((len(at_door) > 0) == (day > 0), f'x{k} {name}: {"a chip at your door" if day else "no chip"} ({[c.get("at") for c in chips]})')
    os.makedirs('test/shots/leancost', exist_ok=True)
    await pg.screenshot(path=f'test/shots/leancost/{name.lower()}_open_x{k}.png')
    if day == 0: await pg.mouse.up(); return
    # spotted: the slit wide, she looks
    g0, m0 = await ev("g.goodwill"), await ev("n.mood")
    await ev("n.lean.u = L.leanSpot().u; n.lean.look = 'busy'; n.lean.lookT = 0.05; n.lean.safe = 0; n.lean.scripted = false; 0")
    for _ in range(60):
        if await ev("!!n.leanSpotted"): break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(150)
    sp = await ev("({sp: !!n.leanSpotted, stage: n.visit.stage, cause: n.visit.cause, near: !!n.visit.near, lean: !!n.lean})")
    said0 = await ev("(n.say || []).map(s => s.text)")
    check(sp['sp'] and not sp['lean'] and 'Enjoying the view?' in said0, f'x{k}: spotted: her line ({said0}), the lean ends ({sp})')
    await pg.screenshot(path=f'test/shots/leancost/spotted_line_x{k}.png')
    await pg.mouse.up()
    check(sp['cause'] == 'spotted' and sp['stage'] in ('hall', 'handle') and sp['near'], f'x{k}: she comes to check, from the living room (near: no far stage) ({sp["stage"]})')
    await pg.wait_for_timeout(600); await pg.screenshot(path=f'test/shots/leancost/spotted_walk_x{k}.png')
    await ev("n.monitor = 'excel'; 0")   # believed: her doorway line stays in her bubble (a catch moves her words to her picture, 0.417.0)
    for _ in range(60):
        if await ev("n.visit.stage === 'in'"): break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(500)
    said = await ev("(n.say || []).map(s => s.text)")
    check(any(s in SPOTTED for s in said), f'x{k}: her doorway line is a spotted one ({said})')
    await pg.screenshot(path=f'test/shots/leancost/spotted_door_x{k}.png')
    g1, m1 = await ev("g.goodwill"), await ev("n.mood")
    check(g1 == g0, f'x{k}: no Goodwill for being spotted ({g0} -> {g1})')
    check(not errs, f'x{k}: no page errors {errs[:2]}')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vw, vh in [(1280, 720), (1920, 1080)]:
            for day in (1, 0): await run(b, vw, vh, day)
        await b.close()
    print('FAIL' if fails else 'PASS'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
