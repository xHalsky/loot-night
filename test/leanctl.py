# The lean's control (#381; claude/loot-night-lean-control.md A, B, C, E) with the real mouse, at x2 and x3: holding the door is his turn
# (the battle slides off, the door slides in over LEAN_DELAY, in step with him in the webcam); a glance plays back; leaned in, no pointer
# and the mouse moves his head from wherever it is (relative, the same feel at x2 and x3); every lean opens on the hallway and drifts
# to her, a move takes over; the move hint until the first move, banked across a restart; a release outside the window ends it.
# Stills test/shots/leanctl_*.png. Run after `npm run build`.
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

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        feel = {}
        for k in (2, 3):
            pg, ev, door, errs, ctx = await night(b, k)
            check(door is not None, f'x{k}: the door in the webcam')
            # A: the turn, in step: the slide follows the rules' hold, no cut
            await ev("g.timeScale = 0.2; 0"); await pg.mouse.move(*door); await pg.mouse.down()
            seen = []
            for _ in range(20):
                await pg.wait_for_timeout(250); seen.append(await ev("[n.leanHold, window.__lootnight.leanTurn, !!n.lean, document.getElementById('rsSmall').style.display]"))
            inturn = [x for x in seen if not x[2] and x[0] > 0]
            check(all(abs(x[1] - min(1, x[0] / 0.6)) < 0.12 for x in inturn) and len(inturn) >= 4, f'x{k} A: the turn follows the hold over LEAN_DELAY ({len(inturn)} frames in the turn)')
            check(all(x[3] == 'block' for x in seen if x[1] > 0), f'x{k} A: the slide is on screen the whole turn (no cut, no pop)')
            check(seen[-1][2], f'x{k} A: past LEAN_DELAY he leans in')
            check(await ev("!!L.pk.leanHand()"), f'x{k} D: his hand is on the door from the turn on')
            # C: it opens on the hallway, then drifts to her (yoga: stop 3)
            u0 = await ev("n.lean.u0"); check(abs(u0 - 0.38) < 1e-6, f'x{k} C: the lean opens on the hallway (u {u0})')
            await ev("g.timeScale = 1; 0"); await pg.wait_for_timeout(1300)
            check(abs(await ev("n.lean.u") - 0.64) < 0.01, f'x{k} C: then drifts to her ({await ev("n.lean.u")})')
            # B: no pointer; the mouse moves his head from where it is, relative
            info = await ev("L.pointer.info()"); check(not info['shown'], f'x{k} B: leaned in, no pointer')
            check(await ev("!!L.pk.leanHint()"), f'x{k} E: the move hint is up before the first move')
            u1 = await ev("n.lean.u"); await pg.mouse.move(door[0] + 50, door[1], steps=5); await pg.wait_for_timeout(200)
            du = await ev("n.lean.u") - u1; feel[k] = du
            check(abs(du + 50 / 400) < 0.01, f'x{k} B: 50 px right from the door turns the view right: u falls by 50/400 ({du:.3f}), the sign (#390)')
            u2 = await ev("n.lean.u"); await pg.mouse.move(door[0] - 20, door[1], steps=5); await pg.wait_for_timeout(120)
            check(await ev("n.lean.u") > u2 + 0.04, f'x{k} B: and left turns it back (u rises; #390)')
            check(not await ev("L.pointer.info().shown"), f'x{k} B: still no pointer after the move')
            check(not await ev("!!L.pk.leanHint()"), f'x{k} E: the hint goes after the first move')
            await pg.screenshot(path=f'test/shots/leanctl_moved_x{k}.png')
            # D (#382): his hand, the picture, 1:1 in the desk's Graphite at the leaf's edge, moving with it
            hd = await ev("L.pk.leanHand()"); check(hd and hd[4] == 'picture', f'x{k} D: his hand is the placeholder picture ({hd})')
            if hd:
                xl = await ev("L.pk.leanHand()[0] + L.pk.leanHand()[2] - 4")
                shot = np.asarray(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')).astype(int)
                mask = np.asarray(Image.open('src/assets/scenes/placeholder/lean_hand.png'))[..., 3] > 127
                bad = flat = 0
                for j in range(mask.shape[0]):
                    Y = hd[1] + j
                    if Y < 0 or Y >= 360 - 17: continue   # under the stops' strip the UI draws over it
                    for i in range(mask.shape[1]):
                        X = 148 + hd[0] + i
                        if not mask[j, i] or X < 148 or X >= 640: continue
                        blk = shot[Y * k:(Y + 1) * k, X * k:(X + 1) * k].reshape(-1, 3)
                        if (blk != blk[0]).any(): flat += 1
                        if tuple(blk[0]) not in GRAPHITE: bad += 1
                check(flat == 0, f'x{k} D: the hand 1:1, every pixel a flat {k} x {k} block ({flat} not)')
                check(bad == 0, f'x{k} D: 0 hand pixels outside Graphite, no green or magenta ({bad})')
                await pg.mouse.wheel(0, -100); await pg.wait_for_timeout(250)
                hd2 = await ev("L.pk.leanHand()"); check(hd2[0] == hd[0] - 4, f'x{k} D: a notch wider, the hand moves with the leaf edge ({hd[0]} to {hd2[0]})')
            # release outside the window ends it
            await pg.mouse.move(-400, 200); await pg.mouse.up(); await pg.wait_for_timeout(500)
            check(await ev("!n.lean && !n.peeking"), f'x{k}: let go outside the window: the lean ends')
            if k == 2:
                # a glance: let go at 0.3 s, it plays back, no lean
                await pg.mouse.move(*door); await pg.wait_for_timeout(100); await ev("g.timeScale = 0.25; 0"); await pg.mouse.down(); await pg.wait_for_timeout(1200)
                held = await ev("n.leanHold"); await pg.mouse.up()
                back = []
                for _ in range(8): await pg.wait_for_timeout(60); back.append(await ev("[window.__lootnight.leanTurn, !!n.lean]"))
                check(0.15 < held < 0.6 and not any(x[1] for x in back) and back[-1][0] == 0 and any(0 < x[0] < held / 0.6 for x in back), f'x2 A: let go at {held:.2f} s: the turn plays back, no lean ({[round(x[0], 2) for x in back]})')
                await ev("g.timeScale = 1; 0")
                # a move during the drift takes over on that frame
                await ev("n.apt.activity='tv'; n.apt.room='living'; 0"); await pg.mouse.move(*door); await pg.mouse.down()
                for _ in range(40):
                    if await ev("n.lean && n.lean.drift > 0"): break
                    await pg.wait_for_timeout(20)
                await pg.mouse.move(door[0] - 20, door[1]); await pg.wait_for_timeout(50)
                check(await ev("n.lean.drift === -1 && n.lean.u < 0.64"), f'x2 C: a move during the drift takes over ({await ev("n.lean.u")})')
                await pg.mouse.up(); await pg.wait_for_timeout(500)
                # with her in no room the lean reaches, it stays on the hallway
                await ev("n.apt.activity='sleep'; n.apt.asleep=true; 0"); await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(2000)
                check(await ev("n.lean && Math.abs(n.lean.u - 0.38) < 1e-6"), 'x2 C: her in no reachable room: it stays on the hallway')
                await pg.mouse.up(); await pg.wait_for_timeout(500); await ev(YOGA)
                # E banked: a restart never shows it
                pg2 = await ctx.new_page(); await pg2.add_init_script('window.__lnDay = 1; window.__lnTutorials = true'); await pg2.goto(URL); await pg2.wait_for_timeout(500)
                check(await pg2.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).tutorial.seen.leanmove === 1"), 'x2 E: the first move is banked in the settings (leanmove)')
                await pg2.close()
            check(not errs, f'x{k}: no page errors {errs[:2]}')
            await ctx.close()
        check(abs(feel[2] - feel[3]) < 0.02, f'B: the same feel at x2 and x3 ({feel[2]:.3f}, {feel[3]:.3f} for 50 CSS px)')
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nall lean control checks passed')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
