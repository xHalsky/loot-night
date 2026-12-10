# A wait is shown (A2, 0.248.0, #349; claude/loot-night-ui-fixes-1210.md §1) in Chrome, for each wait of #349's Step 0 list
# that gets the cue: the first Monday's question (the turn, the one Paweł hit), her chat, the towel ask, a rare+ holding the
# walk, the route map (and again after Excel), a curio's card. For each: the cue starts within 0.3 s of the first frame the
# wait was true (the page watches for it); the frame's gold pixels blink on, off, on, off (two blinks), read off the canvas.
# The turn: the RPG under a 50% void checker while her question is up, gone the moment she has her answer.
# Run after `npm run build`: python3 test/waits.py [dist/index.html]
import asyncio, os, sys
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'dist/index.html')
GO = "a=>{const [act,arg]=a.split('|');const e=document.createElement('button'); e.dataset.act=act; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
WATCH = "c=>{window.__wt=null; const f=()=>{const L=window.__lootnight,S=L.S,g=S.g,n=g.night; if(window.__wt==null && eval(c)) window.__wt=performance.now()/1000; if(window.__wt==null) requestAnimationFrame(f)}; requestAnimationFrame(f)}"
PARITY = "([id,c])=>{const e=document.getElementById(id),x=e.getContext('2d').getImageData(0,0,e.width,e.height).data,W=e.width;let a=0,b=0,na=0,nb=0;for(let i=0;i<x.length;i+=4){const p=i/4,X=p%W,Y=(p/W)|0,v=x[i]==c[0]&&x[i+1]==c[1]&&x[i+2]==c[2];if((X+Y)&1){nb++;b+=v}else{na++;a+=v}}return Math.max(a/na,b/nb)}"
COUNT = "([id,c])=>{const e=document.getElementById(id),x=e.getContext('2d').getImageData(0,0,e.width,e.height).data;let k=0;for(let i=0;i<x.length;i+=4)if(x[i]==c[0]&&x[i+1]==c[1]&&x[i+2]==c[2])k++;return [k/(x.length/4),performance.now()/1000]}"
GOLD, VOID = [0xf1, 0xa9, 0x34], [0x0a, 0x08, 0x14]
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a: pg.evaluate(GO, a); ev = lambda js: pg.evaluate(EV, js)
        count = lambda area, col: pg.evaluate(COUNT, [area, col])

        TYPED = "n.herTy && n.herTy.t * 30 >= n.herTy.line.length"   # her question is typed in (0.264.0): its pills, its bar and its blink start with the last letter
        async def wait_for(js, sec=10):
            for _ in range(int(sec / 0.025)):
                if await ev(js): return True
                await pg.wait_for_timeout(25)
            return False

        async def cue(name, area, cond, start, prefix):
            """Starts a wait (start: JS, or 'go:act|arg'); checks the cue's timing and the frame's two gold blinks on `area`."""
            await pg.evaluate(WATCH, cond)
            n0 = await ev("L.waits.log.length")
            if start.startswith('go:'): await go(start[3:])
            else: await ev(start + "; 0")
            await wait_for(cond)
            samples = []
            for _ in range(40): samples.append(await count(area, GOLD)); await pg.wait_for_timeout(12)
            t0 = await pg.evaluate("()=>window.__wt")
            log = await ev(f"L.waits.log.slice({n0}).filter(w=>w.key.startsWith('{prefix}'))")
            d = log[0]['at'] - t0 if (t0 is not None and log) else None
            check(d is not None and d <= 0.3, f'{name}: the cue starts {d if d is None else round(d, 3)} s after the watching frame saw the wait (within 0.3 s; below 0: it came with the wait\'s first frame, before the watching frame ran, e.g. after a slow first draw)')
            at = log[0]['at'] if log else 0
            golds = [g for g, ts in samples if ts >= at]   # from the cue on (before it, the waiting thing may not be drawn yet)
            thr = (max(golds) + min(golds)) / 2; lit = [g > thr for g in golds]
            runs = sum(1 for k, v in enumerate(lit) if v and (k == 0 or not lit[k - 1]))
            check(runs == 2 and not lit[-1] and max(golds) > min(golds), f'{name}: its frame blinks gold twice, then stays off ({"".join("#" if v else "." for v in lit)})')

        await pg.add_init_script('window.__lnDay = 0')
        await pg.goto(URL); await pg.wait_for_timeout(600)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await pg.wait_for_timeout(200)
        await ev("n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; n.tease.bedAt=1e9; 0")
        await go('portal'); await wait_for("n.location === 'dungeon' && n.phase === 'walk' && !n.fadeIn")
        check(await ev("g.screen === 'night' && n.location === 'dungeon' && !!n.turn"), 'in the dungeon on the first Monday, before her question')

        # 1. the turn (the one Paweł hit): her window's frame, and the RPG under the checker until the answer
        await ev("n.enemies=[]; n.pack=null; n.floorLoot=[]; 0"); await pg.wait_for_timeout(300)
        v0 = await pg.evaluate(PARITY, ['rpgArea', VOID])
        await cue('her question at 21:00 (the turn)', 'herArea', "n.turn && n.turn.stage==='ask' && " + TYPED, "n.clock = 21*60 + 1", 'her:BABE?')
        v1 = await pg.evaluate(PARITY, ['rpgArea', VOID])
        check(await ev("L.waits.frozen()") and v1 == 1 and v0 < 0.9, f'the turn: the RPG under a 50% void checker (every other pixel void: {v0:.2f} -> {v1:.2f})')
        await pg.screenshot(path='test/shots/waits_turn_frozen.png')
        await go('turnAnswer|0'); await pg.wait_for_timeout(100)
        v2 = await pg.evaluate(PARITY, ['rpgArea', VOID])
        check(not await ev("L.waits.frozen()") and v2 < 0.9, f'the turn: answered, the checker is gone at once ({v2:.2f})')
        await ev("n.turn.stage='done'; n.monitor='rpg'; n.switching=null; 0"); await pg.wait_for_timeout(800)

        # 2, 5. her other windows with pills: her chat (with Excel up, as she wants it) and the towel ask
        await ev("n.monitor='excel'; 0")
        await cue('her chat (CHAT 1/3)', 'herArea', "n.visit.result==='chat' && !!n.visit.chat && !n.visit.chat.react && " + TYPED, 'go:dbgVisit|chat', 'her:CHAT')
        await ev("n.visit.stage='idle'; n.visit.result=''; n.visit.chat=null; n.monitor='rpg'; 0"); await pg.wait_for_timeout(800)
        await cue('the towel ask', 'herArea', "!!n.herAsk && " + TYPED, 'go:dbgAsk|towel', 'her:')
        await ev("n.herAsk=null; 0"); await pg.wait_for_timeout(800)

        # 6. a rare+ holds the walk: the frame of its bar
        await ev("n.phase='walk'; n.phaseT=0; n.linger=0; n.curioPlan=[]; n.enemies=[]; n.pack=null; n.floorLoot=[]; 0")
        await cue('a rare+ holding the walk', 'rpgArea', "n.floorLoot.some(l=>l.hold)", 'go:dbgEpic', 'loot:')
        await ev("n.floorLoot=[]; 0"); await pg.wait_for_timeout(800)

        # 7. the route map: the party waits at the stair; and again when you come back from Excel
        await cue('the route map', 'rpgArea', "n.phase==='mapChoice' && !!n.paths", 'go:dbgFloor', 'map:')
        await ev("n.monitor='excel'; 0"); await pg.wait_for_timeout(800)
        await cue('the route map, back from Excel', 'rpgArea', "n.monitor==='rpg' && n.phase==='mapChoice'", "n.monitor='rpg'", 'map:')
        await go('path|0'); await pg.wait_for_timeout(2500)

        # 8. a curio's card
        await cue("a curio's card", 'rpgArea', "n.phase==='curio' && !!n.curio && n.curio.stage==='ask'", "n.enemies=[]; n.phase='curio'; n.curio={id:'strongbox',stage:'ask',t:7,max:7}", 'curio:')
        check(not errs, f'no page errors {errs}')
        await b.close()
    print('PASS' if not fails else f'FAIL {len(fails)}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
