# T7 stills (docs/design/thoughts.md §7, first step): a stopping thought (`lie`, page 3, the arrow on its target) and a passing
# thought (`listen`), over real game frames, in the real palette, at x2 and x3. The box is the renderer's (PK.thought), composited
# on the grid; nothing is wired into the game yet. Review only. Run after `npm run build`:
#   python3 test/scripts/thought_stills.py   ->  docs/review/thoughts/*.png
import asyncio, os, io, base64
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog'); g.tutorialsOff = true; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.apt.lastVisitEnd=1e9; 0"
OUT = 'docs/review/thoughts/'
LIE3 = "(Okay, I'm aiming for dungeon floor 3 tonight. If she doesn't see me playing and I keep her happy, this will be a perfect night!)"
LISTEN = "(That's Jessie in the living room. I can tell where she is by the sounds.)"
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))
async def grid(pg):
    d = await pg.evaluate("()=>[__lnScale().backing(), __lnScale().k]"); b = png(d[0])[..., :3]; k = d[1]
    return b.reshape(360, k, 640, k, 3)[:, 0, :, 0].copy()
def comp(g, layer):
    out = g.copy(); m = layer[..., 3] > 0; out[m] = layer[..., :3][m]; return out
def save(im, name):
    for k in (2, 3): Image.fromarray(im).resize((640 * k, 360 * k), Image.NEAREST).save(f'{OUT}{name}_x{k}.png')
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page(); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 1'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
        await ev(QUIET); await pg.evaluate(GO, ['portal', None]); await pg.wait_for_timeout(3500); await ev(QUIET)
        # listen: a passing thought over the running game (RPG in front, her TV on)
        await ev("g.timeScale = 0.0001; 0"); await pg.wait_for_timeout(300); g0 = await grid(pg)
        lay = png(await pg.evaluate("(p)=>window.__lnThought.draw({ weight: 'pass', page: p, n: 999, done: true, t: 0 })", LISTEN))
        save(comp(g0, lay), 'listen_pass')
        # lie, page 3: a stopping thought over Excel; the arrow on the taskbar's Age of Judgment button (the Tonight note is gone since 0.88.0; the desk's hits are in the right screen's own px, at 148 on the grid)
        await ev("g.timeScale = 1; window.__lootnight.S.g.night.monitor = 'excel'; 0"); await pg.wait_for_timeout(1500); await ev("g.timeScale = 0.0001; 0"); await pg.wait_for_timeout(300)
        g1 = await grid(pg)
        hit = await ev("(L.deskHits || []).find(h => h.act === 'showRpg')")
        rect = [round(hit['x']) + 148, round(hit['y']), round(hit['w']), round(hit['h'])] if hit else None
        print('arrow target (the AoJ taskbar button):', rect)
        lay = png(await pg.evaluate("([p, r])=>window.__lnThought.draw({ weight: 'stop', page: p, n: 999, done: true, t: 0, rect: r, side: 'above', bt: 0 })", [LIE3, rect]))
        save(comp(g1, lay), 'lie3_stop')
        rows = await pg.evaluate("(p)=>window.__lnThought.rows(p)", LIE3); print('lie p3 rows:', rows)
        await b.close()
asyncio.run(main())
