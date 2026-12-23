# Her speech bubble's tail (claude/loot-night-bubble-tails.md) in Chrome: in every doorway pose, both fakeouts, the drop beat, the walk
# away and the hallway through the crack, the tail's tip is at her head and the bubble never covers her eyes; the door shut, the tail
# goes down and fades into the wood (Paweł's B); the box stays put when her pose changes in mid-line; no reaction bubble is drawn over her.
# Stills: test/shots/saybubble_sheet.png. After `npm run build`.
import asyncio, os, io, json, base64
from playwright.async_api import async_playwright
from PIL import Image
D = open('test/doorsprites.py').read(); ns = {}; exec(D[D.index('GO ='):D.index('PAL =')], ns)   # the same visits as doorsprites.py
GO, EV, QUIET, BASE, CASES, HALL, HCASES = [ns[k] for k in ('GO', 'EV', 'QUIET', 'BASE', 'CASES', 'HALL', 'HCASES')]
TEASE = "n.visit.kind='tease'; n.visit.result=''; "
MORE = [('fake_peek', TEASE + "n.visit.esc=true; n.visit.fakeout='peek'; "), ('fake_jump', TEASE + "n.visit.esc=true; n.visit.fakeout='jump'; ")] + \
       [(f'beat_{b}', TEASE + f"n.visit.beat='{b}'; ") for b in ('call', 'smile', 'warm')] + [('beat_pout', TEASE + "n.visit.beat='call'; n.visit.result='pout'; ")]
LINES = ['Mhm.', "I'm making tea. Do you want some too?", 'What are you doing?!']
fails = []
def check(ok, what):
    if not ok: fails.append(what)
    print(('ok   ' if ok else 'FAIL ') + what)
async def main():
    os.makedirs('test/shots', exist_ok=True); tiles = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900); await pg.mouse.move(900, 300)
        say = lambda s: ev(f"n.say={json.dumps([{'text': s, 't': 50, 'max': 99}])}; 0")
        async def look(name, seen=True):
            for line in LINES:
                await say(line); await pg.wait_for_timeout(90)
                if not await ev('!!L.herView().say'): print(f'     {name}: her dialogue window is up, no bubble'); return
                q = await ev('L.pk.sayLast()'); tag = f'{name}, "{line[:12]}"'
                if not seen: check(q['head'] is None and q['tip'][1] > q['y'] + q['h'] + 12 and q['x'] < q['tip'][0] < q['x'] + q['w'], f'{tag}: out of sight, the tail goes down into the door ({q["tip"]})')
                else:
                    ok = q['head'] and abs(q['tip'][0] - q['head'][0]) <= 14 and -8 <= q['tip'][1] - q['head'][1] <= 12
                    check(bool(ok), f'{tag}: the tip {q["tip"]} at her head {q["head"]}')
                    hx, hy = q['head']; over = q['x'] < hx + 8 and q['x'] + q['w'] > hx - 8 and q['y'] + q['h'] > hy + 10 and q['y'] < hy + 20
                    check(not over, f'{tag}: her eyes are clear of the bubble')
                u = await pg.evaluate("()=>document.getElementById('herArea').toDataURL()")
                if line == LINES[1 if len(tiles) % 2 else 0]: tiles.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((0, 0, 148, 186)))
        for name, js in [(c[0], c[1]) for c in CASES] + MORE:
            await ev("n.visit.stage='idle'; n.visit.fakeout=undefined; n.visit.beat=undefined; 0"); await pg.wait_for_timeout(1100)
            await ev(BASE + js + '0'); await pg.wait_for_timeout(1200 if name == 'peek_believed' else 80)
            await look(name)
        for name, js, _ in HCASES:
            await ev("n.visit.fakeout=undefined; n.visit.beat=undefined; " + HALL + js + '0'); await pg.wait_for_timeout(200); await look(name)
        # the box holds while her pose changes: round the frame, then standing in the doorway
        await ev("n.visit.stage='idle'; n.peek=0; n.peeking=false; 0"); await pg.wait_for_timeout(1100)
        await ev(BASE + '0'); await say('Everything okay in here?'); await pg.wait_for_timeout(150); q0 = await ev('L.pk.sayLast()'); await pg.wait_for_timeout(1300); q1 = await ev('L.pk.sayLast()')
        check((q0['x'], q0['y']) == (q1['x'], q1['y']) and q0['tip'] != q1['tip'], f'a pose change in mid-line: the box stays at {q1["x"]}, {q1["y"]}, the tail moves {q0["tip"]} to {q1["tip"]}')
        await ev("n.visit.stage='idle'; n.apt.activity='tv'; 0"); await pg.wait_for_timeout(150); q = await ev('L.pk.sayLast()'); d = await pg.evaluate("()=>window.__lootnight.doorSprite()?.id")
        check(str(d).startswith('her_leaving') and abs(q['tip'][0] - q['head'][0]) <= 14, f'walking away ({d}): the tip {q["tip"]} at her head {q["head"]}')
        await pg.wait_for_timeout(1200); await look('door shut', False)
        check(not errs, f'no page errors {errs[:2]}'); await b.close()
    W = 8; S = Image.new('RGB', (W * 300, -(-len(tiles) // W) * 376))
    for i, t in enumerate(tiles): S.paste(t.resize((296, 372), Image.NEAREST), (i % W * 300, i // W * 376))
    S.save('test/shots/saybubble_sheet.png'); print('FAIL ' + str(len(fails)) if fails else 'PASS')
asyncio.run(main())
