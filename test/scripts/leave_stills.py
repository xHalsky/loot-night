# The leave beat (V2, claude/loot-night-visit-length.md §3) in Chrome: one pass visit, Excel up, from the door opening to after it
# shuts. Stills of her panel at x2 and x3: her line, her walking away (the turn), the door shut; a GIF at x2 every 100 ms; the sound
# log with each cue's time from the door's opening (her Mood out of the green, so she never leans in for a lap instead of leaving) (the door's shut must come HER_LEAVE_POSE_SEC after the rules end the visit).
# Writes test/shots/leave/. After `npm run build`.
import asyncio, os, io, json
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/leave'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def run(k, smile_case):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 5; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','quip'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.dog.next=1e9; n.turn=null; n.apt.lastVisitEnd=1e9; n.quips=99; n.mood=50; if (n.note) n.note.state='gone'; 0")
        await go('portal'); await pg.wait_for_timeout(1500)
        await ev("n.monitor = 'excel'; 0")
        await go('dbgVisit', 'peek'); await ev("n.visit.lean=false; n.visit.fake=false; n.visit.woke=false; n.visit.cause='own'; 0")
        for _ in range(300):
            if await ev("n.visit.stage === 'in'"): break
            await pg.wait_for_timeout(20)
        await ev("L.audio.soundLog(true); 0")
        t0 = asyncio.get_event_loop().time(); frames, cues, marks = [], [], {}
        shot = lambda: pg.screenshot(clip={'x': 0, 'y': 0, 'width': 148 * k, 'height': 270 * k})
        while True:
            t = asyncio.get_event_loop().time() - t0
            st = await ev("n.q4.lastAct = n.threat; [n.visit.stage, n.visit.result, (L.doorSprite() || {}).id || null]")   # he types in Excel (looking busy), so she goes
            for c in await ev("L.audio.soundLog(true)"):
                if not c.startswith(('rpg_', 'q4_', 'dlg_blip')): cues.append((round(t, 2), c))   # her and the door (the fight goes on under Excel)
            if 'end' not in marks and st[0] == 'idle': marks['end'] = round(t, 2)
            if st[2] and st[2].startswith('her_leaving') and 'turn' not in marks: marks['turn'] = round(t, 2); marks['id'] = st[2]; open(f'{OUT}/2_turn_x{k}.png', 'wb').write(await shot())
            if 'line' not in marks and st[0] == 'in' and t > 1.3: marks['line'] = round(t, 2); open(f'{OUT}/1_line_x{k}.png', 'wb').write(await shot())
            if 'end' in marks and 'shut' not in marks and any(c == 'doorclose' for _, c in cues): marks['shut'] = [tt for tt, c in cues if c == 'doorclose'][0]
            if 'shut' in marks and t > marks['shut'] + 0.25 and 'shutshot' not in marks: marks['shutshot'] = 1; open(f'{OUT}/3_door_shut_x{k}.png', 'wb').write(await shot())
            if k == 2: frames.append(Image.open(io.BytesIO(await shot())).convert('RGB'))
            if t > 9 or ('shutshot' in marks and t > marks['shut'] + 1.0): break
            await pg.wait_for_timeout(60)
        print(f'x{k}', json.dumps(marks), cues)
        check('turn' in marks and 'shut' in marks and 'end' in marks, f'x{k}: her line, her walking away, the door shut ({marks})')
        if 'shut' in marks and 'end' in marks:
            gap = marks['shut'] - marks['end']
            check(0.75 <= gap <= 1.2, f'x{k}: the door shuts {gap:.2f} s after the rules end the visit (HER_LEAVE_POSE_SEC 0.9; the poll is about 0.1 s)')
        if k == 2 and frames:
            frames[0].save(f'{OUT}/pass_visit_x2.gif', save_all=True, append_images=frames[1:], duration=100, loop=0)
            open(f'{OUT}/pass_visit_sound_log.json', 'w').write(json.dumps({'marks': marks, 'cues': cues}, indent=1))
        check(not errs, 'no page errors ' + ' | '.join(errs[:2]))
        await b.close()
async def main():
    os.makedirs(OUT, exist_ok=True)
    for k in (2, 3): await run(k, False)
    print('FAIL' if fails else 'PASS')
asyncio.run(main())
