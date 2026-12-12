# Goblin Fuel's drink (#398) in Chrome at x2 and x3: the drawn open mouth is the physics' catch (the same polygon); his head and jaw
# inside the picture; a real pour with the mouse and Space, close and from high up, each reporting the share that went down; stills
# of both into test/shots/gf/drink_*.png. #408: the open mouth is see-through (no pixel of the gap in the old dark wine fill) and what goes
# in is drawn only inside the gap (never on his jaw, a tooth or the tongue's edge outside it). Run after `npm run build`.
import asyncio, math, os, sys
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def can_for(hx, hy, a): return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
async def main():
    os.makedirs('test/shots/gf', exist_ok=True); report = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            fl = lambda: pg.evaluate("()=>window.__lnFluid()")
            sc = lambda x, y: ((148 + 50 + x) * k, (68 + y) * k)
            await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose'); await ev(QUIET)
            await go('portal'); await pg.wait_for_timeout(4500)
            f = await fl(); off = f['off']
            if k == 2:   # the drawn mouth is the physics' catch
                drawn = await ev("L.pk.ebMap.mouthAt(%s)" % str(f['pose']).replace("'", '"'))
                phys = [[x + off[0], y + off[1]] for x, y in f['mouth']]
                d = max(math.hypot(a[0] - c[0], a[1] - c[1]) for a, c in zip(drawn, phys))
                check(len(drawn) == len(phys) and d < 0.01, f'the drawn open mouth is the physics catch (largest gap {d:.4f} px)')
                xs = [q[0] for q in phys]; ys = [q[1] for q in phys]
                print('  the open mouth on screen: x %d to %d, y %d to %d' % (min(xs), max(xs), min(ys), max(ys)))
                hd = [[x + off[0], y + off[1]] for x, y in f['head']]
                check(all(0 <= x <= 391 and 0 <= y <= 257 for x, y in hd), 'his head and jaw stay inside the picture at full tilt (x %d to %d, y %d to %d)' % (min(q[0] for q in hd), max(q[0] for q in hd), min(q[1] for q in hd), max(q[1] for q in hd)))
            for name, h, dx in (('close', 20, 0), ('high', 165, -50)):
                await ev("n.game=null; 0"); await pg.wait_for_timeout(100)
                await ev("n.game={kind:'monster', stage:'drink', opened:true, feedback:'', drunk:0, result:null}; n.action='miniGame'; 0"); await pg.wait_for_timeout(700)
                f = await fl(); mx, my = f['mx'], f['my']
                await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(150)
                cx, cy = can_for(mx + dx, my - h, 1.2); await pg.mouse.move(*sc(cx + off[0], cy + off[1])); await pg.wait_for_timeout(500)
                ms = await ev("L.pk.ebMap.mouthStats()")
                check(ms['cav'] > 0 and ms['filled'] == 0, f"x{k} {name}: the open mouth, empty, is see-through ({ms['cav']} px of gap, {ms['filled']} in the old fill)")
                t0 = await pg.evaluate("performance.now()"); shot = False; inmouth = []; on = True
                for i in range(1400):
                    fl_ = await fl(); a = max(fl_['a'], 1.2); cx, cy = can_for(mx + dx, my - h, a)
                    await pg.mouse.move(*sc(cx + off[0], cy + off[1]))
                    # #414 pour and pause (test/pour.ts's pause bot): tilt until his mouth is a third full, then wait until it is nearly empty
                    if on and fl_['mouthFill'] >= fl_['cap'] / 3: on = False
                    elif not on and fl_['mouthFill'] < 0.5 and fl_['air'] == 0: on = True
                    if i % 15 == 0: await ev("n.noise=0; n.visit.nextAt=1e9; 0")   # a long pour's coughs make Noise: keep her away from the check
                    if on: await pg.keyboard.down(' ')
                    else: await pg.keyboard.up(' ')
                    await pg.wait_for_timeout(20)
                    if not shot and fl_['drunk'] > 18:
                        shot = True; path = f'test/shots/gf/drink_{name}_x{k}.png'; await pg.screenshot(path=path)
                        from PIL import Image
                        im = Image.open(path); x0, y0 = (148 + 46) * k, 30 * k; im.crop((x0, y0, x0 + 400 * k, y0 + 300 * k)).save(path)
                    if fl_['caughtNow'] > 0: inmouth.append(await ev("L.pk.ebMap.mouthStats()"))
                    if fl_['inCan'] == 0 and fl_['air'] == 0: break
                await pg.keyboard.up(' '); await pg.wait_for_timeout(1500)
                f = await fl(); pct = round(100 * f['drunk'] / 80)
                report[(name, k)] = pct; print(f'  x{k} {name} (the hole {h} px over his mouth): {pct}% went down')
                check(shot, f'x{k} {name}: a still mid-pour')
                drawn = [m for m in inmouth if m['liquid'] > 0]
                pooled = [m for m in inmouth if m['poolTop'] >= 0]
                check(all(m['poolTop'] >= m['brim'] for m in pooled), f"x{k} {name}: no pool pixel above the brim (his jaw's tip, row {inmouth[0]['brim'] if inmouth else '?'}; {len(pooled)} frames with a pool, its highest row {min([m['poolTop'] for m in pooled], default='-')})")   # #415
                check(len(drawn) >= 3 and all(m['outside'] == 0 and m['filled'] == 0 for m in inmouth), f"x{k} {name}: what goes in is drawn in the gap and only there ({len(drawn)} of {len(inmouth)} frames with a catch drew liquid in it; none outside, none over a tooth, the gap never in the old fill)")
            check(not errs, f'x{k} no page errors {errs[:2]}')
            await pg.close()
        await b.close()
    check(all(report[('close', k)] >= 50 for k in (2, 3)), 'close, poured in bursts: at least half goes down (this hand reacts slower than test/pour.ts\'s bot)')
    check(all(report[('close', k)] > report[('high', k)] for k in (2, 3)), 'from high up less goes down than close')
    print('\nFAILED %d' % len(fails) if fails else '\nall drink checks passed')
    sys.exit(1 if fails else 0)
asyncio.run(main())
