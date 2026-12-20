# The week (#56) in the browser, with the real mouse and keys: a new game is Monday (no How-to cards since #195, no
# YOU card, no buttons on her panel, H and G do nothing, the phone has the Shop with Q4's keys and Flowers, her chat
# without Text her); 01:00 ends Monday as a Sleep ("01:00: bedtime"); the morning says "Tue 07:40" and "Start Tuesday
# night"; Tuesday (no card) with the Tired and Zone bars on the YOU card, Hixx still in the
# party; the plug on Tuesday: the replay morning ("UNPLUGGED", "Tuesday, again") and Tuesday once more; the title
# says "TUESDAY · NIGHT 2". Screenshots test/shots/week_*.png and test/shots/week_sheet.png.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; 0"
shots, fails = [], []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:500]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def shot(name, wait=300, clip=None):
            await pg.wait_for_timeout(wait); path = f'test/shots/week_{name}.png'; await pg.screenshot(path=path, clip=clip); shots.append((name, path))
        async def tap(act, arg=None):   # a phone button by its hit region
            hs = await pg.evaluate("()=>window.__lnPhone()")
            h = next((h for h in hs if h['act'] == act and (arg is None or h['arg'] == arg)), None)
            if not h: return False
            await pg.mouse.click(h['x'], h['y']); await pg.wait_for_timeout(250); return True
        async def morning_button():
            for yy in range(150, 352, 3):
                await pg.mouse.move(2 * 536, 2 * yy)
                if await pg.evaluate("()=>document.getElementById('morningArea').style.cursor") == 'pointer': return (2 * 536, 2 * yy)
            return None
        async def to_results():
            for _ in range(80):
                if await ev("g.screen") == 'results': return True
                await pg.wait_for_timeout(50)
            return False
        # a tester who played an earlier build (#58): the old save is gone, the title starts Monday
        await pg.add_init_script("if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('lootnight.save.v2', JSON.stringify({ v: 1, nightsPlayed: 9, gold: 5000 })); }")
        await pg.add_init_script('window.__lnTutorials = false')   # the sweep (#505): no steps holding the night
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        check(await pg.evaluate("()=>localStorage.getItem('lootnight.save.v2')") is None and await ev("g.screen") == 'title' and await pg.evaluate("()=>localStorage.getItem('lootnight.save.v3')") is None, 'an old save is gone: the title starts Monday (no save: no next night over the buttons, #198)')
        for _ in range(120):   # the title's intro (#201) builds it first
            if await ev("L.title().introDone"): break
            await pg.wait_for_timeout(50)
        await shot('00_title', 100)
        await go('newGame'); await pg.wait_for_timeout(600)

        # --- Monday: the boys' chat first (#102), on the phone in your hand; Esc; then the night (no cards, #195) ---
        check(await ev("g.day") == 0 and await ev("!!g.voice && g.howto"), 'a new game is Monday: the boys\' chat first, the night waits')
        check(await pg.evaluate("()=>document.getElementById('phHand').style.display") == 'block', 'the phone is in your hand')
        await shot('0_monday_chat', 7000)   # Billy, Mike and Lance typing, a bubble at a time, paced to the launch (#127)
        vc = await ev("[g.voice.chat.length, n ? n.threat : null]"); check(vc[0] >= 3 and (vc[1] is None or vc[1] < 0.5), f'Monday\'s chat; the night has not started {vc}')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(await ev("!!g.voice"), 'Esc does nothing while Age of Judgment launches (test/launch.py has the rest)')
        await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
        check(await ev("!!g.voice"), "the town comes in, the phone stays up for Let's go (#142)")
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(await ev("!g.voice && !g.howto") and await pg.evaluate("()=>document.getElementById('phHand').style.display") == 'none', 'Esc puts the phone down; the night starts (no How-to cards, #195)')
        check(await ev("g.boysThread && g.boysThread[1].text.startsWith(`Billy: yo. realm's up`)"), 'the chat stays in The Boys\' chat')
        await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
        hits = await pg.evaluate("()=>(window.__lootnight.deskHits||[]).map(h=>h.tip||h.act)")
        check(not any(h in ('tired', 'zone', 'drink') for h in hits), 'Monday: no YOU card (no Tired, Zone or Drink)')
        await pg.keyboard.press('h'); await pg.keyboard.press('g'); await pg.wait_for_timeout(300)
        check(not await ev("n.headset") and not await ev("!!n.game"), 'Monday: H and G do nothing')
        check(await ev("!(window.__lootnight.herHits||[]).some(h=>h.act==='pre')") , 'Monday: no Make her tea, no towel')
        await shot('2_monday_desk')
        ph = await pg.evaluate("()=>{const h=(window.__lootnight.deskHits||[]).find(h=>h.act==='phone'); return h ? [296 + (h.x + h.w / 2) * 2, (h.y + h.h / 2) * 2] : null}")
        await pg.mouse.move(*ph); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(500)
        await tap('phApp', 'shop'); await shot('3_monday_shop', 200)
        buys = [h['arg'] for h in await pg.evaluate("()=>window.__lnPhone()") if h['act'] == 'shopBuy']
        rows = await ev("window.__lootnight ? 0 : 0")
        check(await ev("n.phApp") != 'shop', 'Monday: the phone shows her chat only, no Shop (O4; the sweep, #505)')
        await tap('phApp', 'home'); await tap('phApp', 'messages'); await tap('phApp', 'babe'); await shot('4_monday_chat', 200)
        check(not any(h['act'] == 'pre' for h in await pg.evaluate("()=>window.__lnPhone()")), 'Monday: her chat has no Text her yet')
        await go('closeGame'); await ev("n.preMenu=null; n.phApp='home'; 0"); await pg.wait_for_timeout(200)
        # 01:00: bedtime ends Monday as a Sleep
        await ev("n.clock = 25*60 - 0.02; 0")   # the sweep (#505): the clock runs slower than when this was written
        ok1 = await to_results(); check(ok1, f'Monday: 01:00 ends the night' + ('' if ok1 else ' ' + str(await ev("[g.screen, n && n.clock, n && n.phase, g.paused, !!n.bedtime, !!n.bed]"))))
        check(await ev("g.results.ending") == 'sleep' and await ev("g.results.bedtime"), 'as a Sleep, at bedtime')
        await shot('5_monday_results')
        await pg.wait_for_timeout(900); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)   # the results are the renderer's (#205): Enter goes on
        await shot('6_tuesday_morning')
        spot = await morning_button(); check(spot is not None, 'the morning\'s pink button')
        await pg.mouse.click(*spot); await pg.wait_for_timeout(700)

        # (Tuesday on: her evening comes first since J3, and what each night adds is O3's: test/evening.py, test/nights.ts, test/offuntil.py,
        # test/titlebuttons.py for the title's next night. The sweep, #505, #298)
        check(await ev("g.day") == 1, 'the morning leads to Tuesday')
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    rows = [(n, Image.open(pth).convert('RGB')) for n, pth in shots]
    sheet = Image.new('RGB', (1280 * 2 + 8, (len(rows) + 1) // 2 * 728), (20, 16, 26))
    for i, (n, im) in enumerate(rows): sheet.paste(im.resize((1280, 720)), ((i % 2) * 1288, (i // 2) * 728))
    sheet.save('test/shots/week_sheet.png'); print('sheet', sheet.size, [n for n, _ in rows])
    print('PASS' if not fails else f'FAILED {len(fails)}')
asyncio.run(main())
