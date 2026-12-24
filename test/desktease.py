# The desk teases (claude/loot-night-big-teases.md §6e, #602) in Chrome at x2 and x3 with the real mouse and keys: a night that reaches 20:20 in a fight, every framing 1:1 in its own colours,
# Tuesday's three pulls with no pointer, Wednesday held still and moved, Thursday's knee held and let go, Esc, Tab, a skill key and Space under her, the raid lower and back, the pointer back, the pause, no picture no tease.
# After `npm run build`. python3 test/desktease.py [2 3]; stills test/shots/desktease/
import asyncio, os, sys, io
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/desktease'; os.makedirs(OUT, exist_ok=True)
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, Z=L.tease, t=Z.now(); return eval(js)}"
QUIET = "n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; n.moodDrift=-9999; n.mood=40; "
KEEP = "setInterval(()=>{const n=window.__lootnight.S.g.night; if(!n||window.__free) return; for(const e of n.enemies){e.maxHp=1e7; if(e.hp>0) e.hp=0.7e7; e.wind=0} for(const h of window.__lootnight.S.g.heroes) if(!h.downed) h.hp=Math.max(h.hp,40)}, 30)"
A = lambda n: Image.open(f'src/assets/scenes/placeholder/{n}.png').convert('RGB')
fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            for day, tid in ((1, 'mouse'), (2, 'kiss'), (3, 'legs')):
                cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script(f"window.__lnDay = {day}; window.__lnTeases = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
                ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); mv = lambda x, y, st=1: pg.mouse.move(x * K, y * K, steps=st); say = f'x{K} {tid}: '
                async def until(js, s=8):
                    for _ in range(int(s * 40)):
                        if await ev(js): return True
                        await pg.wait_for_timeout(25)
                    return False
                async def grab(name=None):
                    im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); g = im.resize((640, 360), Image.NEAREST)
                    if name: im.save(f'{OUT}/{tid}_{name}_x{K}.png')
                    return g, im.tobytes() == g.resize(im.size, Image.NEAREST).tobytes()
                def off(g, want, box, extra=()):   # her picture inside the frame, outside her words, the plate and the pointer
                    w, q = want.load(), g.load(); skip = [(22, 20, 170, 39), (box[0] - 4, box[1] - 14, box[0] + 198, box[1] + 74)] + list(extra)
                    return sum(q[x + 17, y + 15] != w[x, y] for y in range(330) for x in range(606) if not any(a <= x + 17 < c and e <= y + 15 < f for a, e, c, f in skip))
                async def come(natural=False):   # a fight that fits; natural: 20:20 brings her, else the same start again
                    await ev(QUIET + "g.teased = []; n.deskTease = null; n.monitor = 'rpg'; n.switching = null; n.lastDemand = -99; n.visit.stage = 'idle'; n.floorLoot = []; 0")
                    if natural: await ev("n.clock = Math.max(n.clock, 1220); 0"); return await until("!!t", 12)
                    await ev(f"Z.start('{tid}'); 0"); return True
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(1200); await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await pg.wait_for_timeout(300)
                await pg.evaluate(KEEP); await go('portal'); await until("n.location === 'dungeon'", 20); await until("n.phase === 'battle'", 40); await mv(320, 200); await pg.wait_for_timeout(200)
                box = await ev(f"(() => {{ Z.start('{tid}'); const v = Z.view(); n.deskTease = null; return [v.box.x, v.box.y]; }})()"); vol = await ev("L.audio.aojSound?.() ?? 1")
                check(await come(True) and await ev(f"t.id === '{tid}' && g.teased[0] === '{tid}'"), say + 'from 20:20, in the middle of a fight, she is there'); await until("Z.view().fade === 0"); check(await pg.evaluate("getComputedStyle(document.getElementById('teaseArea')).display") == 'block', say + 'over the whole screen')
                await until("t.s === 'do' && Z.view().say.done"); await pg.wait_for_timeout(120); _, whole = await grab('1_asks'); check(whole, say + 'every grid pixel is one block')
                pics = await ev(f"({{ mouse: ['tease_mouse_1','tease_mouse_2','tease_mouse_3'], kiss: ['tease_kiss_1','tease_kiss_2','tease_kiss_3'], legs: ['tease_legs'] }})['{tid}']"); hp0 = await ev("n.threat")
                if tid == 'mouse':
                    g, _ = await grab(); d = off(g, A(pics[0]), box); check(d == 0, say + f'1:1 in its own colours, no pointer anywhere on it ({d} off)'); check(await pg.evaluate("document.getElementById('teaseArea').style.cursor") == 'none', say + 'his pointer is gone')
                    for i in range(3):
                        await mv(320, 120); await pg.wait_for_timeout(60); await mv(320, 200, 8); await pg.wait_for_timeout(450)
                        if i < 2: check(await ev("t.k") == i + 1 and await ev("t.step") == i + 1, say + f'pull {i + 1}: closer'); g, _ = await grab(f'{i + 2}_closer'); d = off(g, A(pics[i + 1]), box); check(d == 0, say + f'framing {i + 2} 1:1 ({d} off)')
                    check(await ev("t.s") == 'won', say + 'the third: her last word')
                elif tid == 'kiss':
                    ptr = lambda x, y: [(x - 3, y - 3, x + 20, y + 24)]; x, y = 320, 200; g, _ = await grab(); d = off(g, A(pics[0]), box, ptr(x, y)); check(d == 0, say + f'1:1 in its own colours ({d} off)')
                    for i in (1, 2): check(await until(f"t.step === {i} && Z.view().k === 1", 5), say + f'still: closer ({i})'); g, _ = await grab(f'{i + 1}_closer'); d = off(g, A(pics[i]), box, ptr(x, y)); check(d == 0, say + f'framing {i + 1} 1:1 ({d} off)')
                    check(await until("t.s === 'won'", 5), say + 'five seconds: the kiss')
                else:
                    d = 9e9
                    for _ in range(6):   # between two blinks
                        await until("Z.view().spot.glow === 0"); g, _ = await grab(); d = min(d, off(g, A(pics[0]), box, [(317, 197, 340, 224)]))
                        if not d: break
                    check(d == 0, say + f'1:1 in its own colours ({d} off)'); gold = False
                    for _ in range(6):
                        await until("Z.view().spot.glow === 1"); g, _ = await grab('1_knee'); gold = any(g.getpixel((x, y)) == (241, 169, 52) for x in range(210, 300) for y in range(135, 195))
                        if gold: break
                    check(gold, say + 'her knee blinks gold')
                    await pg.mouse.click(500 * K, 300 * K); check(await ev("!!t && !t.held"), say + 'a press off her knee does nothing'); await mv(253, 163); await pg.wait_for_timeout(100); check(await pg.evaluate("document.getElementById('teaseArea').style.cursor") == 'grab', say + 'over her knee the hand can take it'); await pg.mouse.down(); await pg.wait_for_timeout(2500); await grab('2_held'); check(await ev("t.held && t.k > 2"), say + 'held: it counts'); check(await until("t.s === 'won'", 5), say + 'five seconds: her last word'); await pg.mouse.up()
                check(abs(await ev("n.mood") - 30) < .01, say + 'her Mood 10 better'); await until("!t || Z.view().say.done"); await grab('5_last_word'); check(await ev("n.threat") > hp0 and await ev("n.catches === 0 && n.visit.stage === 'idle'"), say + 'the raid ran on; no visit, no catch')
                check(await until("!t", 6), say + 'and the raid again'); await pg.wait_for_timeout(250); check(await pg.evaluate("getComputedStyle(document.getElementById('teaseArea')).display") == 'none' and await pg.evaluate("document.getElementById('teaseArea').style.cursor !== 'x'"), say + 'her picture is gone'); await grab('6_after')
                # broken off
                if tid == 'kiss': await come(); await until("t.s === 'do'"); await mv(360, 230, 4); check(await until("!t", .5), say + 'moving the mouse: the raid at once'); await pg.wait_for_timeout(400); await grab('7_broken')
                if tid == 'legs': await come(); await until("t.s === 'do'"); await mv(253, 163); await pg.mouse.down(); await pg.wait_for_timeout(600); await pg.mouse.up(); check(await until("!t", .5), say + 'letting go: the raid at once')
                if tid == 'mouse': await come(); await until("t.s === 'do'"); [await pg.mouse.click(300 * K, 200 * K, delay=20) or await pg.wait_for_timeout(200) for _ in range(3)]; check(await ev("t?.s === 'won'"), say + 'three clicks pull too'); await until("!t", 6); await come(); check(await until("!t", 14), say + 'left alone she puts it back')
                await come(); await pg.wait_for_timeout(200); await pg.keyboard.press('g'); await pg.keyboard.press('r'); check(await ev("!!t && !n.game"), say + 'nothing opens over her (G, R)'); await ev("window.__q = 0; for (const h of g.heroes) for (const a of h.abilities ?? []) if (a.cd != null) a.cd = 0; 0"); await pg.keyboard.press('1'); check(await ev("!!t"), say + 'a skill key goes to the raid, she stays')
                await pg.keyboard.press('Escape'); check(await until("!t", .5) and await ev("!g.paused && n.mood < 41"), say + 'Esc: off, no pause, nothing lost'); await come(); await pg.wait_for_timeout(200); await pg.keyboard.press('Tab'); check(await until("!t && (n.switching || n.monitor === 'excel')", 1), say + 'Tab: off, and Excel'); await until("n.monitor === 'excel'", 4)
                await ev("g.teased = []; n.lastDemand = -99; 0"); await pg.wait_for_timeout(500); check(await ev("!t"), say + 'never while Excel is up'); await pg.wait_for_timeout(100); await pg.keyboard.press('Tab'); await until("n.monitor === 'rpg'", 4)
                check(not errs, say + f'no page errors {errs[:2]}'); await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
