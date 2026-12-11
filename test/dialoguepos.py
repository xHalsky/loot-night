# The dialogue window at bottom center (#379; claude/loot-night-dialogue.md 2b), in the browser: the lean-in's window is centred on
# x 320 with its bottom on the frame's bottom edge; a click on each pill answers; a click on the covered keyboard, taskbar or the
# window's own body does nothing while it is up; Esc is unchanged. Stills in test/shots/dialoguepos_*.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; 0"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev(QUIET); await go('portal'); await pg.wait_for_timeout(1500)
        async def up():
            await ev("g.timeScale = 1; 0"); await go('dbgLap')
            for _ in range(80):
                if await ev("n.lap && n.lap.stage === 'ask'"): break
                await pg.wait_for_timeout(100)
            await ev("g.timeScale = 0.02; 0"); await pg.wait_for_timeout(300)
        await up()
        await ev("g.timeScale = 0.02; 0")
        # the window's pixels: bbox of the ask canvas
        bb = await pg.evaluate("""()=>{const c=document.getElementById('askArea'), d=c.getContext('2d').getImageData(0,0,640,360).data; let x0=999,x1=-1,y0=999,y1=-1;
          for(let y=0;y<360;y++)for(let x=0;x<640;x++) if(d[(y*640+x)*4+3]){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } return [x0,x1,y0,y1]}""")
        print('bbox', bb)
        blocks = await pg.evaluate("()=>window.__lootnight.askBlock"); body = blocks[0]
        check(body['y'] + body['h'] == 360, f"its bottom is the frame's bottom edge ({body['y'] + body['h']})")
        check(body['x'] + body['w'] / 2 == 320, f"centred on x 320 ({body['x'] + body['w'] / 2})")
        check(bb[3] == 359, f'pixels reach the last row ({bb[3]})')
        check(abs((bb[0] + bb[1] + 1) / 2 - 320) <= 1, 'the drawn window is centred (shadow included, within 1 px)')
        hits = await pg.evaluate("()=>window.__lootnight.askHits")
        check(len(hits) == 3 and all(body['x'] <= h['x'] and h['x'] + h['w'] <= body['x'] + body['w'] and h['y'] + h['h'] <= 360 for h in hits), 'three pills, inside the window')
        await pg.mouse.move(900, 300); await pg.wait_for_timeout(100)
        await pg.screenshot(path='test/shots/dialoguepos_leanin.png')
        # clicks on the covered desk do nothing: the keyboard strip, the taskbar, and the window's own body
        before = await ev("JSON.stringify([n.lap.stage, n.lap.asked, n.monitor, n.switching])")
        for (x, y, what) in [(body['x'] + 4, 350, 'the left margin over the taskbar'), (body['x'] + body['w'] - 4, 340, 'the right margin over the taskbar'), (320, (hits[0]['y'] - 2), 'the gap above the first pill'), (320, hits[1]['y'] + hits[1]['h'] + 1, 'the gap between two pills'), (body['x'] + 6, body['y'] + 14, "the window's own body"), (body['x'] + 14, body['y'] - 4, 'the Jessie tab')]:
            await pg.mouse.click(x * 2, y * 2); await pg.wait_for_timeout(120)
            after = await ev("JSON.stringify([n.lap.stage, n.lap.asked, n.monitor, n.switching])")
            if after != before: print("  before", before, "after", after)
            check(after == before, f"a click on {what} does nothing")
        # outside the window the desk still answers its own clicks: the cursor is not stuck, the window does not eat the whole frame
        check(not await pg.evaluate("()=>window.__lootnight.askBlock.some(b=>b.x<=100&&100<b.x+b.w&&b.y<=345&&345<b.y+b.h)"), 'left of the window the desk is not covered')
        # a click on each pill answers (a new ask each time)
        for k in range(3):
            hits = await pg.evaluate("()=>window.__lootnight.askHits"); h = hits[k]
            await ev("g.timeScale = 0.02; 0")
            await pg.mouse.click((h['x'] + h['w'] / 2) * 2, (h['y'] + h['h'] / 2) * 2); await pg.wait_for_timeout(200)
            check(await ev("n.lap.stage === 'react' && n.lap.asked >= 1"), f'pill {k + 1} answers')
            await ev("n.lap = null; 0")
            if k < 2: await up()
        check(not errs, 'no page errors ' + ' | '.join(errs))
        await b.close()
    print('FAIL' if fails else 'PASS')
asyncio.run(main())
