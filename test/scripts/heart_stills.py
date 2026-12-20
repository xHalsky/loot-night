# Her heart in a text (#502): the tiny face's hand-drawn ♥ mid-line and at the end, in her chat on the phone at x2 and x3; the bath
# text as the game writes it. Writes test/shots/heart/. Needs a build. Also fails if a ♥ draws as the placeholder box.
import asyncio, sys
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))")
            await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
            await pg.mouse.click(320 * k, 180 * k); await pg.wait_for_timeout(300)
            await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(900); await pg.evaluate(GO, 'howtoClose')
            await pg.evaluate(EV, "n.phoneScript=[]; n.friendsLeft=0; g.herThread=[]; L.herSay ? 0 : 0; g.herThread.push({s:'l', text:'in the bath \u2665 talk after', night:1, day:1, clock:0}, {s:'l', text:'what are you up to? \u2665', night:1, day:1, clock:0}, {s:'r', text:'Five more minutes, love \u2665', night:1, day:1, clock:0}); 0")
            await pg.evaluate(GO, 'openPhone'); await pg.wait_for_timeout(600)
            await pg.evaluate(EV, "n.phApp = 'babe'; 0"); await pg.wait_for_timeout(600)
            r = await pg.evaluate("()=>{const r=document.getElementById('phHand').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]}")
            await pg.screenshot(path=f'test/shots/heart/her_chat_x{k}.png', clip={'x': r[0], 'y': r[1], 'width': r[2], 'height': min(r[3], 360 * k - r[1])})
            await pg.close()
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
