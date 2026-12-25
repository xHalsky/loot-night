# Monday's hiding steps when he leaves Excel by himself (#363), in Chrome at x2 with the real Tab: (1) Tab a moment after `lie` closes, (2) Tab while
# `cover` is up. Neither may freeze the night (the switch must finish), and `cover` then comes on her guided first visit, `clear` after it.
# (3) The phone still in his hand at 21:00 (Monday's photo teaches picking it up): Excel opening puts it down, so `lie`, `cover` and `back` come. The rules: test/turnsteps.ts. After `npm run build`. python3 test/turnsteps.py [html]   Stills test/shots/turnsteps_*.png
import asyncio, os, sys
from playwright.async_api import async_playwright
HTML = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'dist/index.html')
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CALM = "n.enemies=[]; if (n.phase==='battle') n.phase='walk'; n.floorLoot=[]; n.fallen=null; n.phoneScript=[]; n.dog.next=1e9; for (const h of g.heroes) h.downed=false; 0"
bad = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or bad.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for case in ('the phone in his hand at 21:00', 'Tab 1 s after `lie`', 'Tab while `cover` is up'):
            pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnTutorials = true'); await pg.goto('file://' + HTML); await pg.wait_for_timeout(1500)
            await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(500); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
            await ev("['tonight','portal','skills','loot','gear','path','home','merchant'].forEach(i => L.tut.did(i)); 0")
            async def until(js, sec, calm=True):
                for _ in range(int(sec * 10)):
                    if calm: await ev(CALM)
                    if await ev(js): return True
                    await pg.wait_for_timeout(100)
                return False
            await pg.evaluate(GO, 'portal'); check(await until("n.location==='dungeon' && n.phase==='walk'", 20), f'{case}: in the dungeon')
            if 'phone' in case: await pg.evaluate(GO, 'openPhone'); check(await until("n.preMenu==='phone'", 3), 'he has it in his hand')
            await ev("n.clock = 21*60 + 1; 0")
            check(await until("n.turn.stage==='ask'", 20), 'her question'); await pg.wait_for_timeout(2500); await pg.evaluate(GO, 'turnAnswer|0')
            up = await until("L.tut.cur() && L.tut.cur().id==='lie'", 30); check(up, '`lie` is up'); await pg.wait_for_timeout(700)
            if not up: await pg.close(); continue
            for _ in range(12):
                if not await ev("L.tut.cur()"): break
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(120)
            if 'phone' in case:
                check(await until("L.tut.cur() && L.tut.cur().id==='cover'", 12), '`cover`')
                for i in range(60):
                    if await ev("L.tut.banked('cover')"): break
                    await pg.keyboard.press('asdf'[i % 4]); await pg.wait_for_timeout(180)
                check(await until("L.tut.cur() && L.tut.cur().id==='back'", 12), '`back`'); await pg.close(); continue
            tag = 'gap' if 'lie' in case else 'cover'
            if tag == 'gap': await pg.wait_for_timeout(900)
            else: check(await until("L.tut.cur() && L.tut.cur().id==='cover'", 12), '`cover` is up'); await pg.wait_for_timeout(500)
            await pg.keyboard.press('Tab')
            back = await until("n.monitor==='rpg' && !n.switching && !L.tut.cur()", 12)
            await pg.screenshot(path=f'test/shots/turnsteps_{tag}.png')
            check(back, 'the switch finishes: he is back at the game ' + ('' if back else str(await ev("[n.monitor, n.switching && n.switching.t, L.tut.cur() && L.tut.cur().id]"))))
            if not back:
                for k in ('Tab', 'a', 'Enter', 'Escape', 'Escape'): await pg.keyboard.press(k); await pg.wait_for_timeout(300)
                await pg.mouse.click(300, 200); await pg.wait_for_timeout(3000)
                print('     after Tab, a letter, Enter, Esc twice and a click:', await ev("[n.monitor, n.switching && n.switching.t, L.tut.cur() && L.tut.cur().id, g.paused]")); await pg.close(); continue
            check(await until("L.tut.cur() && L.tut.cur().id==='steps'", 90), '`steps` at her guided first visit'); await pg.wait_for_timeout(400); await pg.keyboard.press('Tab')
            got = await until("L.tut.cur() && L.tut.cur().id==='cover'", 25); check(got, '`cover` comes while she is on her way or at the door ' + str(await ev("[n.visit.stage, n.monitor]")))
            if got:
                await pg.wait_for_timeout(500); await pg.screenshot(path=f'test/shots/turnsteps_{tag}_visit.png')
                keys = 0
                while keys < 60 and not await ev("L.tut.banked('cover')"): await pg.keyboard.press('asdf'[keys % 4]); keys += 1; await pg.wait_for_timeout(180)
                check(await ev("L.tut.banked('cover')"), f'typing three cells ends it ({keys} keys)')
            check(await until("L.tut.cur() && L.tut.cur().id==='clear'", 40), '`clear` once she has gone'); await pg.wait_for_timeout(400); await pg.keyboard.press('Tab')
            check(await until("L.tut.banked('clear') && n.monitor==='rpg' && !n.switching", 8), 'Tab: back at the game'); check(await ev("n.catches") == 0 and not errs, 'no catch, no page errors'); await pg.close()
        await b.close()
    print('PASS' if not bad else f'{len(bad)} FAILED'); raise SystemExit(1 if bad else 0)
asyncio.run(main())
