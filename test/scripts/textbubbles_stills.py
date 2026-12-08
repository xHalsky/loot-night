# Stills of the texts over the lying phone at native res (640 x 360, one pixel per grid pixel), for the readability pass
# (phone-bubbles-fix §D, 0.208.0): a boys' burst, a mixed burst with her waiting text in it, her waiting text after the
# bubbles fade (the screen back to full), and a call during a burst. Usage: textbubbles_stills.py <tag>  (before / after)
# Output: test/shots/tb_<tag>_<scene>.png (the desk's lower left, 3x) and tb_<tag>_sheet.png. Run after `npm run build`.
import asyncio, io, sys
from PIL import Image
from playwright.async_api import async_playwright
TAG = sys.argv[1] if len(sys.argv) > 1 else 'now'
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SEED = "(() => { let a = 7; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__lnDay = 4; })()"
QUIET = "g.realLifeOff = false; n.phoneDown = 0; n.interrupts = []; n.noise = 0; n.phoneScript = []; n.friendsLeft = 0; n.apt.lastVisitEnd = 1e9; n.dog.next = 1e9; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog'); 0"
HER = "n.interrupts.push({kind: 'text', t: 90, max: 90, msgs: ['are you coming to bed?'], pend: [], pingAt: -9}); L.texts.in('Babe', 'babe', 'are you coming to bed?', true); 0"
SCENES = [
    ('boys', ["L.texts.in('Billy','boys','raid at 11? need a carry for the tower'); 0", "L.texts.in('Billy','boys','bring fuel'); 0", "L.texts.in('Mike','boys','im in'); 0"], 600),
    ('mixed', ["L.texts.in('Lance','boys','tower is up'); 0", HER], 600),
    ('her_after', ["L.texts.in('Lance','boys','tower is up'); 0", HER], 9000),
    ('call', ["L.texts.in('Billy','boys','raid at 11?'); 0", "L.texts.in('Mike','boys','im in'); 0", "n.interrupts.push({kind: 'mom', t: 9, max: 9, msgs: [], pend: [], pingAt: -9}); 0"], 600),
]
async def main():
    out = []
    async with async_playwright() as p:
        for name, steps, wait in SCENES:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
            pg = await b.new_page(viewport={'width': 640, 'height': 360})
            ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script(SEED); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
            await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
            await ev(QUIET); await pg.wait_for_timeout(400)
            for s in steps: await ev(s); await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(wait)
            ph = await ev("L.desk.view().phone"); dim = await ev("L.desk.view().dim")
            im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').crop((148, 200, 148 + 220, 360))
            im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(f'test/shots/tb_{TAG}_{name}.png')
            print(name, 'phone', ph, 'dim', dim); out.append(im); await b.close()
    sh = Image.new('RGB', (220 * len(out) + 4 * (len(out) - 1), 160), (255, 255, 255))
    for k, im in enumerate(out): sh.paste(im, (k * 224, 0))
    sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).save(f'test/shots/tb_{TAG}_sheet.png')
asyncio.run(main())
