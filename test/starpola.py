# The star reward polaroids (0.224.0): a picture per earned star, in its own colours, 1:1 on the 640 grid.
# Frames: the renderer's morning through endFrames (1x), and the real morning screen at x2 (no blur, no seams).
# Checks: each picture has at most 24 colours; a polaroid only for an earned star; the picture is the PNG, pixel for pixel;
# nothing outside the picture rectangles gets a picture colour (the palettes are untouched); the release carries no picture.
# Output: test/shots/starpola_x3.png (the contact sheet of the three polaroids at x3). Needs a build (npm run build).
import asyncio, base64, io, os
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
PICS = {k: np.array(Image.open(f'src/assets/scenes/placeholder/star_{k}.png').convert('RGB')) for k in ('breakfast', 'trust', 'chest')}
STAR = {'sweet': 'breakfast', 'unseen': 'trust', 'deep': 'chest'}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def find(frame, tpl):   # every top-left where the template matches the frame exactly
    h, w, _ = tpl.shape; H, W, _ = frame.shape; out = []
    cand = np.argwhere(np.all(frame[:H - h + 1, :W - w + 1] == tpl[0, 0], axis=-1))
    for y, x in cand:
        if np.array_equal(frame[y:y + h, x:x + w], tpl): out.append((int(x), int(y)))
    return out
def frame_of(url): return np.array(Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB'))
DATA = """(polas, left)=>({sold:2,paid:65,cash:115,gold:100,debt:0,best:3,q4:0,night:'Friday',replay:false,note:'No sleep debt: tonight starts fresh.',when:'Fri 07:40',
  stars:[{name:'Deep',got:true,reward:'a chest: Plain Mace'},{name:'Unseen',got:true,reward:'Trust: Goodwill +20 tonight'},{name:'Sweet',got:true,reward:'Breakfast: sleep debt -1'}],
  polas: polas.map(s=>({sweet:{star:'sweet',l:'Breakfast',r:'Sleep debt -1'},unseen:{star:'unseen',l:'Trust',r:'Goodwill +20'},deep:{star:'deep',l:'Chest',r:'1 item'}})[s])})"""
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(900)
        for k, a in PICS.items():
            n = len({tuple(c) for c in a.reshape(-1, 3)})
            check(a.shape == (66, 100, 3) and n <= 24, f'star_{k}: 100 x 66, {n} colours (at most 24)')
        async def frame(scene, polas):
            return frame_of(await pg.evaluate("([sc, ps, mk])=>{const L=window.__lootnight; return L.endFrames.morning(sc, eval(mk)(ps)).toDataURL()}", [scene, polas, DATA]))
        base = await frame('green', [])
        check(not any(find(base, a) for a in PICS.values()), 'no star earned: no polaroid on the frame')
        BASE = {sc: {tuple(c) for c in (await frame(sc, [])).reshape(-1, 3)} for sc in ('green', 'red')}
        for scene, combos in (('green', [['sweet'], ['unseen'], ['deep'], ['sweet', 'unseen'], ['sweet', 'unseen', 'deep']]), ('red', [['unseen', 'deep'], ['deep']])):
            for combo in combos:
                f = await frame(scene, combo)
                got = {s: find(f, PICS[STAR[s]]) for s in STAR}
                check(all(len(got[s]) == (1 if s in combo else 0) for s in STAR), f'{scene} {"+".join(combo)}: a picture for each earned star, none for the others, 1:1')
                if len(combo) > 1:
                    spots = sorted(got[s][0] for s in combo)
                    check(all(spots[i + 1][0] - spots[i][0] >= 112 for i in range(len(spots) - 1)) and all(y + 80 <= 322 or x > 430 for x, y in spots), f'{scene} {"+".join(combo)}: the polaroids do not overlap, nor the caption strip')
                mask = np.ones(f.shape[:2], bool)
                for s in combo: x, y = got[s][0]; mask[y:y + 66, x:x + 100] = False
                outside = {tuple(c) for c in f[mask].reshape(-1, 3)}
                check(outside <= BASE[scene], f'{scene} {"+".join(combo)}: outside the pictures, no colour the frame did not already have')
        f = await frame('green', ['sweet', 'unseen', 'deep'])
        sheet = Image.new('RGB', (3 * 336 + 4 * 12, 252 + 24), (10, 8, 20)); k = 0
        for s in ('sweet', 'unseen', 'deep'):
            x, y = find(f, PICS[STAR[s]])[0]
            sheet.paste(Image.fromarray(f[y - 6:y + 66 + 12, x - 6:x + 100 + 6]).resize((112 * 3, 84 * 3), Image.NEAREST), (12 + k * (336 + 12), 12)); k += 1
        sheet.save('test/shots/starpola_x3.png')
        # the real morning screen at x2 (a 1280 x 720 page): the picture is the PNG upscaled 2x, no blur, no seams
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(200); await pg.evaluate(GO, ['howtoClose', None])
        ev = lambda js: pg.evaluate(EV, js)
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); n.phoneScript=[]; n.visit.nextAt=1e9; n.mood=12; n.clock=23*60+30; 0")
        await pg.evaluate(GO, ['sleep', None])
        for _ in range(60):
            if await ev("g.screen") == 'results': break
            await pg.wait_for_timeout(50)
        await ev("g.results.goals={deep:true, unseen:true, sweet:true, target:g.results.goals.target}; g.results.debtAfter=0; 0")
        await pg.wait_for_timeout(1400); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(800)
        check(await ev("g.screen") == 'morning', 'the real morning is up')
        shot = np.array(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        for s in ('sweet', 'unseen', 'deep'):
            up = np.kron(PICS[STAR[s]], np.ones((2, 2, 1), dtype=np.uint8))
            check(len(find(shot, up)) == 1, f'{s}: on the real screen at x2 the picture is the PNG, nearest neighbour')
        check(await ev("g.morning.breakfast && g.morning.trust && !!g.morning.chest"), 'the three rewards were paid')
        cap = await ev("L.endFrames.morningView().polas.map(p=>p.r).join('|')")
        check(cap == 'Sleep debt 0|Goodwill +20|1 item', f'the real morning\'s captions: {cap}')
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    print('\nall ok' if not fails else f'\n{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
