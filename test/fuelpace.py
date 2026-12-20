# Goblin Fuel's pace (#417) in Chrome at x2. A whole break with the real mouse and Space in the try-out (?fuel) and in a night
# (Thursday), each with a GIF (test/shots/gf/pace_fuel_x2.gif, pace_night_x2.gif): the time from each step's last action (the
# drawer's thunk, the can set down, the tab's pop, the can empty) to the next step on screen, each under 0.5 s; the throw's contact
# to the window closing (in a night) or the try-out's card: FUEL_TOSS_CLOSE_SEC. Then four throws in the try-out (a swish, in off
# the rim, a bank shot, a miss): the jingle starts on the frame of the contact (within one frame, on the audio clock) and the
# verdict names that throw. After `npm run build`.   python3 test/fuelpace.py
import asyncio, base64, io, os, sys, statistics
from playwright.async_api import async_playwright
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fueltry   # noqa: E402  (play: one whole break with the real mouse)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html'); OUT = 'test/shots/gf'; K = 2
CLOSE = 0.5   # T.FUEL_TOSS_CLOSE_SEC
NEXT = {'thunk': 'enter:grab', 'placed': 'enter:open', 'pop': 'enter:drink', 'empty': 'enter:toss'}
# throws found with the physics at 60 frames a second (empty bin); the frame rate can tip one, so each kind has a few
THROWS = {'swish': [[510, -484.5], [510, -493], [510, -501.5], [510, -510]], 'rim': [[510, -467.5], [510, -527], [510, -535.5]],
          'bank': [[714, -765], [705.5, -765], [722.5, -765], [671.5, -756.5]], 'miss': [[629, -561]]}
VERDICT = {'swish': 'SWISH!', 'rim': 'IN OFF THE RIM', 'bank': 'BANK SHOT!', 'miss': 'MISS. IT STAYS THERE.'}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def film(pg, canvas, box, stop, frames):
    """Frames of a canvas while `stop` is unset, each with the page's clock (the GIF's timing is the real one)."""
    while not stop.is_set():
        u, t = await pg.evaluate("c=>[document.getElementById(c).toDataURL(), performance.now()]", canvas)
        frames.append((t, Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop(box).resize(((box[2] - box[0]) * K, (box[3] - box[1]) * K), Image.NEAREST)))
        await asyncio.sleep(0.06)

def gif(frames, path):
    if len(frames) < 2: return
    ims = [f for _, f in frames]; dur = [max(20, int(frames[i + 1][0] - frames[i][0])) for i in range(len(frames) - 1)] + [600]
    ims[0].save(path, save_all=True, append_images=ims[1:], duration=dur, loop=0)

def gaps(pace, where):
    """Each step's last action to the next step on screen; the contact to the close."""
    out = {}
    for i, (ev, t, _) in enumerate(pace):
        if ev in NEXT:
            nxt = [tt for e, tt, _ in pace[i + 1:] if e == NEXT[ev]]
            if nxt: out[ev] = nxt[0] - t
        if ev == 'contact':
            nxt = [tt for e, tt, _ in pace[i + 1:] if e == 'close']
            if nxt: out['contact'] = nxt[0] - t
    for ev in NEXT:
        g = out.get(ev)
        check(g is not None and g < 0.5, f"{where}: {ev} -> {NEXT[ev][6:]} {g if g is None else round(g, 3)} s")
    g = out.get('contact')
    # the contact is seen on the first sampled frame after it: up to two frames late in Firefox, so the gap reads short (#506)
    check(g is not None and CLOSE - 0.034 < g < CLOSE + 0.1, f"{where}: the can's contact -> closed {g if g is None else round(g, 3)} s (FUEL_TOSS_CLOSE_SEC {CLOSE})")
    return out

async def tryout(b):
    pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(URL + '?fuel'); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 5)
    stop, frames = asyncio.Event(), []
    task = asyncio.create_task(film(pg, 'fuelArea', (fueltry.X + 46, 30, fueltry.X + 446, 330), stop, frames))
    ok = await fueltry.play(pg, K)
    await pg.wait_for_timeout(700); stop.set(); await task
    gif(frames, f'{OUT}/pace_fuel_x2.gif')
    pace = await pg.evaluate("()=>window.__lnPace()")
    print('  ?fuel: the steps reached', ok, '| the card', await pg.evaluate("()=>window.__lnFuel().phase"))
    g = gaps(pace, '?fuel')
    # the throws: the jingle on the frame of the contact
    dts = await pg.evaluate("()=>new Promise(r=>{const a=[]; let l=0; const f=t=>{if(l) a.push(t-l); l=t; a.length<60?requestAnimationFrame(f):r(a)}; requestAnimationFrame(f)})")
    frame = statistics.median(dts) / 1000
    seen = {}
    for kind, list_ in THROWS.items():
        for v in list_:
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)   # AGAIN
            await pg.evaluate(EV, "n.game.stage='toss'; n.game.opened=true; 0"); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
            await pg.evaluate("v=>window.__lnThrow(v[0], v[1])", v)
            for _ in range(200):
                if await pg.evaluate("()=>window.__lnFuel().phase") == 'end': break
                await pg.wait_for_timeout(30)
            tz = await pg.evaluate("()=>window.__lnToss()"); pc = [e for e in await pg.evaluate("()=>window.__lnPace()") if e[0] == 'contact'][-1]
            jg = [t for c, t in await pg.evaluate("()=>window.__lootnight.audio.soundLogT()") if c == 'fuel_mus_jingle']
            got = next((k for k, s in VERDICT.items() if s == tz['verdict']), '?')
            if got == kind:
                seen[kind] = (pc[2], jg)
                check(len(jg) == 1 and abs(jg[0] - pc[2]) <= frame + 1e-3, f"{kind}: the jingle {round((jg[0] - pc[2]) * 1000, 1) if jg else None} ms from the contact (a frame is {frame * 1000:.1f} ms), verdict {tz['verdict']!r}")
                break
        else:
            check(False, f'{kind}: no throw on the list came out as one (frame rate {1 / frame:.0f})')
    check(not errs, f'?fuel: no page errors {errs[:2]}')
    await pg.close()
    return g

async def night(b):
    pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js)
    GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
    await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto(URL); await pg.wait_for_timeout(500)
    await pg.mouse.click(5, 5)
    await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose')
    await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0")
    await pg.wait_for_timeout(800)
    await ev("n.game={kind:'monster', stage:'drawer', opened:false, feedback:'', drunk:0, result:null}; n.action='miniGame'; 0"); await pg.wait_for_timeout(600)
    # where the break's window sits in the grid: the right screen's canvas, from its own box
    r = await pg.evaluate("()=>{const b=document.getElementById('ebArea').getBoundingClientRect(), s=document.getElementById('stage').getBoundingClientRect(); return [(b.left-s.left), (b.top-s.top), b.width/492]}")
    kx = r[2] * 1   # px per grid px on this page
    gx = round(r[0] / kx); gy = round(r[1] / kx)
    print(f'  a night: the right screen at grid ({gx}, {gy}), {kx:.2f} px a grid px')
    hold = asyncio.create_task(keep_quiet(pg))
    stop, frames = asyncio.Event(), []
    task = asyncio.create_task(film(pg, 'ebArea', (46, 30, 446, 330), stop, frames))
    fueltry.X = gx   # play() maps scene px through the window's x in the grid (the try-out's is 74)
    ok = await play_night(pg, gy)
    fueltry.X = 74
    await pg.wait_for_timeout(900); stop.set(); await task; hold.cancel()
    gif(frames, f'{OUT}/pace_night_x2.gif')
    pace = await pg.evaluate("()=>window.__lnPace()")
    print('  a night: the steps reached', ok, '| the break', await ev("n.game ? n.game.stage : 'closed'"))
    g = gaps(pace, 'a night')
    jg = [t for c, t in await pg.evaluate("()=>window.__lootnight.audio.soundLogT()") if c == 'fuel_mus_jingle']
    pc = [e for e in pace if e[0] == 'contact']
    check(pc and jg and abs(jg[-1] - pc[-1][2]) < 0.02, f"a night: the jingle on the contact ({round((jg[-1] - pc[-1][2]) * 1000, 1) if pc and jg else None} ms)")
    check(not errs, f'a night: no page errors {errs[:2]}')
    await pg.close()
    return g

async def keep_quiet(pg):   # nothing of the night comes in meanwhile (her, the phone, the dog)
    while True:
        await pg.evaluate(EV, "if (n) { n.noise = 0; n.visit.nextAt = 1e9; n.dog.nextAt = 1e9; } 0"); await asyncio.sleep(0.25)

async def play_night(pg, gy):
    # fueltry.play with the window's own top: it maps y as 68 + y (the try-out's window and the night's share their top)
    check(gy == 0, f'a night: the window shares the try-out\'s top ({gy})')
    return await fueltry.play(pg, K)

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        g1 = await tryout(b); g2 = await night(b)
        await b.close()
    print('pace (s):', {k: round(v, 3) for k, v in g1.items()}, '| night', {k: round(v, 3) for k, v in g2.items()})
    print('\n' + ('ALL OK' if not fails else f'{len(fails)} FAILED'))
    sys.exit(1 if fails else 0)
asyncio.run(main())
