# Shared by the Eclipse's stills and checks (E1 to E5, #534 to #538): a playtest build opened on a given night, in the dungeon or in town,
# real life quiet, and the grid's pixels read back. Moonwell 32, the UI-only slots and the Ascendant tier's two colours.
import io, os
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
WHITE, ICE = (0xf7, 0xfb, 0xff), (0xa9, 0xdc, 0xff)
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.note=null; g.realLifeOff=true; g.heroes.forEach(h=>{h.level=8}); 0"
class Page:
    def __init__(s, pg, k): s.pg, s.k, s.errs = pg, k, []
    async def ev(s, js): return await s.pg.evaluate(EV, js)
    async def go(s, a, arg=None): return await s.pg.evaluate(GO, [a, arg])
    async def wait(s, ms): await s.pg.wait_for_timeout(ms)
    async def shot(s): return Image.open(io.BytesIO(await s.pg.screenshot())).convert('RGB')
    async def grid(s): return (await s.shot()).resize((640, 360), Image.NEAREST)
    async def at(s, x, y): await s.pg.mouse.move((x + 0.5) * s.k, (y + 0.5) * s.k)
async def boot(b, k=2, day=6, dungeon=True, prefs="{music: false, tutorial: {off: true, seen: {}, shows: {}}}", seed=True):
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); P = Page(pg, k); pg.on('pageerror', lambda e: P.errs.append((e.stack or str(e))[:400]))
    await pg.add_init_script(f"window.__lnDay = {day}; localStorage.setItem('lootnight.prefs', JSON.stringify({prefs}))")
    await pg.goto(URL); await pg.wait_for_timeout(900); await pg.mouse.click(320 * k, 180 * k)
    await P.go('newGame'); await P.wait(300); await P.go('howtoClose'); await P.go('dbgSkipLaunch'); await P.wait(900); await P.ev('L.launch.skip()'); await P.wait(200); await P.ev(QUIET)
    if dungeon:
        await P.go('portal')
        for _ in range(120):
            await P.wait(150)
            if await P.ev("n.location==='dungeon' && n.phase!=='enter'"): break
    return P
