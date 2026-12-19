# Every panel at every stage (stage layouts, claude/loot-night-stage-layouts.md §9), review stills at x2: her panel at each stage of §3
# (awake and asleep, a chat with her answers on Wednesday), the skill bar on Monday (sockets) and Tuesday, Monday with Dutch down and with
# the bar blocked, the desk's keyboard and the YOU card at each night (§5), the corner, the side panel's tabs, the phone and the taskbar.
# Out: test/shots/stages/<stage>_full.png (the whole frame) and sheets her_x2.png, bar_x2.png, desk_x2.png. After `npm run build`.
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/stages'; K = 2
STAGES = [   # name, day, what to set after the dungeon's first fight starts
    ('mon', 0, "n.mood = 70; 0"),
    ('mon_asleep', 0, "n.apt.asleep = true; n.apt.wake = 0; 0"),
    ('mon_down', 0, "g.heroes[0].hp = 0; g.heroes[0].downed = true; 0"),
    ('mon_blocked', 0, "n.action = 'phone'; 0"),
    ('tue', 1, "n.noise = 35; n.tired = 40; 0"),
    ('wed', 2, "n.noise = 35; g.goodwill = 40; 0"),
    ('wed_chat', 2, None),
    ('thu', 3, "n.noise = 20; g.goodwill = 55; 0"),
    ('fri', 4, "n.noise = 20; g.goodwill = 55; 0"),
    ('fri_asleep', 4, "n.apt.asleep = true; n.apt.wake = 30; 0"),
    ('fri_stirring', 4, "n.apt.asleep = true; n.apt.wake = 72; 0"),
    ('sat', 5, "n.noise = 60; g.goodwill = 80; 0"),
    ('sun', 6, "n.noise = 10; g.goodwill = 90; 0"),
]
async def stage(b, name, d, js):
    cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
    await cx.add_init_script("window.__lnDay = %d; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))" % d)
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda s: pg.evaluate(EV, s)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300)
    if await ev("!g.night"):
        await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(300)
    await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
    await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); if (n.turn) n.turn.ran = true; n.note = null; 0")
    await pg.evaluate(GO, 'portal')
    for _ in range(200):
        if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
        await pg.wait_for_timeout(100)
    await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 0 }); 0")
    if js: await ev("g.realLifeOff = false; g.timeScale = 0; " + js)   # frozen: the meters keep what is set
    else:   # a chat with her answers up (Wednesday)
        await ev("g.realLifeOff = false; n.visit.stage = 'idle'; n.headset = false; n.monitor = 'excel'; g.timeScale = 4; 0"); await pg.evaluate(GO, 'dbgVisit|chat')
        for _ in range(150):
            if await ev("n.visit.result === 'chat' && n.visit.chat && !n.visit.chat.react"): break
            await pg.wait_for_timeout(100)
        await ev("g.timeScale = 1; 0"); await pg.wait_for_timeout(2500)
    await pg.mouse.move(2, 2); await pg.wait_for_timeout(700)
    path = f'{OUT}/{name}_full.png'; await pg.screenshot(path=path)
    rows = await ev("JSON.stringify(L.herView ? L.herView().stats.rows : null)")
    print(name, 'rows', rows, 'errors', errs[:1])
    await cx.close()
    return path
def sheet(paths, box, out, cols=4):
    ims = [Image.open(p).crop(box) for p in paths]; w, h = ims[0].size
    S = Image.new('RGB', (cols * (w + 8), ((len(ims) + cols - 1) // cols) * (h + 8)), (20, 18, 24))
    for i, im in enumerate(ims): S.paste(im, ((i % cols) * (w + 8), (i // cols) * (h + 8)))
    S.save(out)
async def main():
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        paths = []
        for name, d, js in STAGES:
            if want and name not in want: continue
            paths.append(await stage(b, name, d, js))
        await b.close()
    if not want:
        sheet(paths, (0, 532, 296, 720), f'{OUT}/her_x2.png', cols=7)
        sheet(paths, (318, 428, 980, 486), f'{OUT}/bar_x2.png', cols=1)
        sheet(paths, (300, 530, 1280, 720), f'{OUT}/desk_x2.png', cols=3)
asyncio.run(main())
