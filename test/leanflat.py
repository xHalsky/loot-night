# The lean's flat apartment (claude/loot-night-lean-rooms.md) with the real mouse, at x2 and x3: the turn; it opens on the middle wall and stays; a push
# scrolls at a capped speed and never stops at the screen's edge; a quick swipe doesn't find her; every activity, pose, tell and spotted is found in
# the open door, 1:1 in her 24 colours; the red bar fills only while he sees her; shut doors; the hint, the hand, letting go; Monday's first
# lean with its steps. `python3 test/leanflat.py [html]` (another build, a release: the code-drawn rooms and stand-in). Run after `npm run build`.
import asyncio, os, json, re, io
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; 0"
YOGA = "n.apt.activity='yoga'; n.apt.room='living'; n.apt.moving=0; n.apt.asleep=false; n.apt.t=60; n.apt.dur=90; n.apt.calm=99; n.apt.calmHard=true; 0"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
GRAPHITE = {(10, 8, 20), (23, 25, 30), (36, 39, 46), (54, 59, 68), (141, 132, 121), (201, 195, 184)}
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
IDS = [i for i in re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)]
PREFS = "localStorage.getItem('lootnight.prefs') || localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps({i: 9 for i in IDS})

async def night(b, k, ctx=None):
    ctx = ctx or await b.new_context(viewport={'width': 640 * k, 'height': 360 * k})
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.add_init_script(PREFS); await pg.add_init_script('window.__lnDay = 1; window.__lnTutorials = true')
    await pg.goto(URL); await pg.wait_for_timeout(500)
    ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
    await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await go('voiceOk'); await go('howtoClose')
    await ev(QUIET); await go('portal'); await pg.wait_for_timeout(3000); await ev(YOGA)
    box = await pg.locator('#stage').bounding_box(); s = box['width'] / 640
    door = None
    for yy in range(60, 210, 10):
        for xx in range(30, 130, 10):
            await pg.mouse.move(box['x'] + xx * s, box['y'] + yy * s); await pg.wait_for_timeout(10)
            if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab' and (xx, yy) != (30, 60): door = (box['x'] + xx * s, box['y'] + yy * s); break
        if door: break
    return pg, ev, door, errs, ctx

if len(__import__('sys').argv) > 1: URL = 'file://' + os.path.abspath(__import__('sys').argv[1])
RELEASE = len(__import__('sys').argv) > 1
HER = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in json.load(open('docs/design/her-sprites-palette.json'))}
CASES = [('yoga %d' % (i + 1), 'yoga', 'living', t, None) for i, t in enumerate((85, 70, 55, 40, 26, 10))] + [('couch %d' % (i + 1), 'tv', 'living', t, None) for i, t in enumerate((85, 50, 12))] + [('couch, the fakeout', 'tv', 'living', 50, None)] + \
        [('kitchen %d' % (i + 1), 'tea', 'kitchen', t, None) for i, t in enumerate((85, 20, 2))] + [('sheet mask', 'mask', 'bathroom', 50, 'mask'), ('mirror routine', 'mask', 'bathroom', 50, 'mirror'), ('bath', 'bath', 'bathroom', 50, None)] + \
        ([] if RELEASE else [('on the phone', 'phone', 'bedroom', 80, 'call'), ('on the phone, laughing', 'phone', 'bedroom', 12, 'call'), ('reading', 'phone', 'bedroom', 50, 'read')])
SET = lambda act, room, t, bed=None, fake='B': (f"window.__lnBedroom='{bed}'; " if act == 'phone' else f"window.__lnBed='{bed}'; " if bed else '') + f"n.apt.activity='{act}'; n.apt.room='{room}'; n.apt.ajar=true; n.apt.moving=0; n.apt.asleep=false; n.apt.dur=90; n.apt.t={t}; n.apt.calm=99; n.apt.calmHard=true; n.fake='{fake}'; g.tipsSeen.push('lean:first'); "
X = "(3615 * n.lean.u + 32)"
async def firstlean(b):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); cur = "((L.tut.cur() || {}).id || null)"
    await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}})); window.__lnDay = 0; window.__lnTutorials = true" % json.dumps({i: 9 for i in IDS if i not in ('lean1', 'lean2', 'lean3')}))
    await pg.goto(URL); await pg.wait_for_timeout(500); await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await go('voiceOk'); await go('howtoClose'); await go('portal'); await pg.wait_for_timeout(2500)
    await ev("n.phoneScript=[]; n.friendsLeft=0; n.apt.activity='tv'; n.apt.room='living'; n.apt.moving=0; n.apt.t=80; n.apt.dur=90; n.apt.calm=99; n.apt.calmHard=true; 0")
    async def until(js, sec):
        for _ in range(int(sec * 20)):
            if await ev(js): return True
            await pg.wait_for_timeout(50)
        return False
    check(await until(cur + " === 'lean1'", 8), 'Monday: lean1'); door = None
    for yy in range(120, 420, 20):
        for xx in range(60, 260, 20):
            await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
            if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab' and (xx, yy) != (60, 120): door = (xx, yy); break
        if door: break
    os.makedirs('test/shots/leanflat', exist_ok=True)
    await pg.mouse.move(*door); await pg.mouse.down(); check(await until(cur + " === 'lean2'", 6), 'Monday: lean2 as he leans in'); await pg.wait_for_timeout(300); await pg.screenshot(path='test/shots/leanflat/monday_lean2.png')
    check(not await until(cur + " !== 'lean2'", 3), 'Monday: lean2 waits until he looks for her')
    await pg.mouse.move(door[0] - 90, door[1], steps=6); found = await until("L.leanSeen() >= 1500", 8); await pg.mouse.move(door[0] - 60, door[1], steps=6)
    check(found and await until(cur + " !== 'lean2'", 3), 'Monday: he pushes left, finds her, lean2 is done')
    got = await until(cur + " === 'lean3'", 20); await pg.wait_for_timeout(300); px = await ev("L.leanSeen()"); await pg.screenshot(path='test/shots/leanflat/monday_lean3.png')
    check(got and px >= 40, f'Monday: lean3 comes with her in the slit ({px} px)')
    await pg.mouse.up(); await pg.wait_for_timeout(600); check(await ev("!n.lean && !n.leanSpotted && L.tut.banked('lean3')") and not errs, f'Monday: let go: lean3 banked, not spotted {errs[:1]}'); await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); dist = {}
        for k in (2, 3):
            pg, ev, door, errs, ctx = await night(b, k)
            async def lean(js): await ev("g.timeScale=1; 0"); await ev(js + '0'); await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1100)
            async def off(): await ev("g.timeScale=1; 0"); await pg.mouse.up(); await pg.wait_for_timeout(450)
            check(RELEASE or await ev("L.leanRooms()"), f'x{k}: the four rooms are loaded')
            await lean(SET('tv', 'living', 50)); await ev("n.lean.lookT=99; 0")
            check(abs(await ev(X) - 1973) < 1.5 and await ev("L.leanSeen()") == 0, f'x{k}: it opens on the middle wall, she is not in view'); check(not await ev("L.pointer.info().shown") and await ev("!!L.pk.leanHint() && !!L.pk.leanHand()"), f'x{k}: no pointer; the hint and his hand are up')
            await pg.mouse.move(door[0] - 700, door[1], steps=3); await pg.mouse.move(door[0], door[1], steps=3); await pg.wait_for_timeout(250); d = 1973 - await ev(X)
            check(abs(d) < 150 and await ev("L.leanSeen()") == 0, f'x{k}: a quick swipe 700 px and back moves the view {d:.0f} px: she is not found')
            # the minimap (blueprint.js planMini): it names the room he looks into, its cone ends in that room, and it is the same wherever she is
            M = await ev("L.pk.leanMini()"); clip = {'x': (148 + M['x']) * k, 'y': M['y'] * k, 'width': M['w'] * k, 'height': M['h'] * k}; SP = ((300, 'living'), (850, 'living'), (1620, 'kitchen'), (1973, 'hallway'), (2400, 'bedroom'), (3218, 'bathroom'), (3476, 'bathroom')); pics = []
            for act, room in (('tv', 'living'), ('tea', 'kitchen'), ('mask', 'bathroom')):
                await ev(SET(act, room, 50, 'mask' if act == 'mask' else None) + '0'); one = []
                for x, want in SP:
                    await ev(f"L.leanAt(({x} - 32) / 3615); n.lean.lookT=99; 0"); await pg.wait_for_timeout(120); got = await ev("L.pk.leanMini()"); one.append(await pg.screenshot(clip=clip)); act == 'tv' and check(got['room'] == want, f"x{k}: the minimap at {x}: {got['room']}")
                pics.append([Image.open(io.BytesIO(q)).convert('RGB').tobytes() for q in one])
            check(pics[0] == pics[1] == pics[2] and len(set(pics[0])) == len(SP), f'x{k}: the minimap never shows where she is (7 looks, the same with her in three rooms)')
            await ev(SET('tv', 'living', 50) + 'L.leanAt((1973 - 32) / 3615); n.lean.lookT=99; 0')
            x0 = await ev(X); await pg.mouse.move(0, door[1], steps=4); await pg.wait_for_timeout(300); a = await ev(X); await pg.wait_for_timeout(1000); c = await ev(X); dist[k] = a - c
            check(280 < a - c < 440, f'x{k}: at the screen\'s left edge it goes on scrolling, about LEAN_SPEED ({a - c:.0f} px in 1 s)')
            for _ in range(120):
                if await ev("L.leanSeen()") >= 600: break
                await pg.wait_for_timeout(50)
            await pg.mouse.move(22, door[1], steps=3); await pg.wait_for_timeout(500); s = await ev("[L.leanSeen(), n.lean.v]"); check(s[0] >= 40 and s[1] == 0, f'x{k}: found on the couch by scrolling, a nudge back stops it ({s})'); check(not await ev("!!L.pk.leanHint()"), f'x{k}: the hint is gone'); await off()
            for name, act, room, t, bed in CASES:
                await lean(SET(act, room, max(t, 20), bed, 'A' if 'fakeout' in name else 'B')); await ev(f"n.lean.lookT=99; n.lean.safe=0; n.lean.u=L.leanSpot().u; 0"); await pg.wait_for_timeout(500); await ev(f"g.timeScale=0.001; n.apt.t={t}; 0"); seen, bad, crop = [], 0, []
                for look in ('busy', 'tell', 'sees'):
                    await ev(f"n.lean.look='{look}'; n.lean.spotX=null; 0"); await pg.wait_for_timeout(130); seen.append(await ev("L.leanSeen()")); h = await ev("L.leanHer()")
                    if h and not RELEASE:
                        shot = np.asarray(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')); g0 = shot[:360 * k, 148 * k:].reshape(360, k, 492, k, 3); flat = (g0 == g0[:, :1, :, :1]).all((1, 3, 4)); bad += int((~flat[24:300, 216:276]).sum())
                check(min(seen) >= 40, f'x{k} {name}: in the open door (her pixels: busy, tell, sees {seen})'); RELEASE or check(bad == 0, f'x{k} {name}: every pixel a whole {k} x {k} block ({bad} not)')
                bar = "(()=>{n.lean.look='sees'; n.lean.lookT=9; n.lean.bar=0.3; g.timeScale=1; return 0})()"
                await ev(bar); await pg.wait_for_timeout(300); up = await ev("n.lean && n.lean.bar"); check(up and up > 0.35, f'x{k} {name}: she looks and he sees her: the bar rises ({up})')
                await ev(f"n.lean.u += {-0.12 if act in ('mask', 'bath') else 0.12}; n.lean.bar=0; 0"); await pg.wait_for_timeout(150); await ev(bar); await pg.wait_for_timeout(300); dn = await ev("n.lean.bar"); check(dn < 0.3, f'x{k} {name}: looking elsewhere, it drains ({dn:.2f})'); await off()
            if not RELEASE:   # asleep: a picture of the whole room; he finds her, the view slows on her, she never notices
                await lean(SET('sleep', 'bedroom', 50).replace('asleep=false', 'asleep=true')); await ev("n.lean.u=L.leanSpot().u; n.lean.lookT=0.1; n.lean.bar=0; 0"); await pg.wait_for_timeout(1500)
                s = await ev("[L.leanSeen(), n.lean.look, n.lean.bar, n.lean.seen]"); check(s[0] > 1500 and s[1] == 'busy' and s[2] == 0 and s[3], f'x{k} asleep: she is seen, never looks up, no red bar ({s})'); await off()
                await ev("n.apt.asleep=false; 0")
            for act, room in (('shower', 'bathroom'),) + ((('phone', 'bedroom'),) if RELEASE else ()):
                await lean(SET(act, room, 50)); check(await ev("L.leanSpot() === null && L.leanSeen() === 0 && n.lean.look === 'busy'"), f'x{k} {act}: she is behind a shut door'); await off()
            await lean(SET('yoga', 'living', 40)); await pg.mouse.move(-400, 200); await pg.mouse.up(); await pg.wait_for_timeout(500); check(await ev("!n.lean && !n.peeking"), f'x{k}: let go outside the window: the lean ends')
            await pg.mouse.move(*door); await pg.wait_for_timeout(100); await ev("g.timeScale = 0.25; 0"); await pg.mouse.down(); await pg.wait_for_timeout(1000); held = await ev("n.leanHold"); await pg.mouse.up(); await pg.wait_for_timeout(500); check(0.1 < held < 0.6 and not await ev("!!n.lean"), f'x{k}: let go at {held:.2f} s: no lean')
            check(not errs, f'x{k}: no page errors {errs[:2]}'); await ctx.close()
        check(abs(dist[2] - dist[3]) < 60, f'the same speed at x2 and x3 ({dist[2]:.0f}, {dist[3]:.0f} px in 1 s)')
        if not RELEASE: await firstlean(b)
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nall flat lean checks passed'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
