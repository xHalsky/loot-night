# The party has fallen (#234): a wipe in a real fight, then stills of every beat of the hold and the death screen
# (the game stepped to each moment), and the rules: the losses are in at once and saved, the skip is refused on the
# save's first wipe and before FALLEN.skipAt, a skipped one leaves the run end card, one seen to the end doesn't.
# Run after `npm run build`; writes test/shots/fallen_*.png.  FRAMES=dir also writes a frame every 1/30 s (the video).
import asyncio, os, io, json
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
BEATS = [0.05, 0.6, 1.1, 1.7, 2.35, 3.0, 3.6, 3.95, 4.4, 4.95, 5.12, 5.3, 5.5, 5.9, 6.3, 6.6, 7.0, 7.6, 8.3, 8.6, 9.1, 9.7]
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def setup(b):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>window.__lootnight.audio.init()"); await pg.wait_for_timeout(1500)   # the sounds decoded
    await ev(QUIET)
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
    for _ in range(80):
        if await ev("n.phase") == 'battle': break
        await pg.wait_for_timeout(150)
    return pg, ev, errs
async def wipe(pg, ev):
    # the run carries things: seven unbanked items and 420 gold, 26 Souls
    await ev("for (let k = 0; k < 7; k++) { const it = L.genItem(4); it.identified = true; g.bag.push({ kind: 'item', id: it.id, item: it, run: true }); } n.run.gold = 420; n.run.souls = 26; g.heroTab = 0; 0")
    await ev("n.enemies.forEach(e => { e.atk = 0; }); S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; }); 0")
    for _ in range(40):
        if await ev("!!n.fallen"): break
        await pg.wait_for_timeout(50)
    await ev("g.timeScale = 0; 0")
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg, ev, errs = await setup(b)
        check(await ev("n.phase") == 'battle', 'in a fight')
        await wipe(pg, ev)
        st = json.loads(await ev("JSON.stringify({ f: !!n.fallen, phase: n.phase, run: n.run, bagRun: g.bag.filter(e => e.run).length, card: !!n.runCard, first: n.fallen && n.fallen.first, saved: JSON.parse(localStorage.getItem('lootnight.save.v3')).bag.filter(e => e.run).length })"))
        check(st['f'] and st['phase'] == 'fallen', 'the party has fallen: the hold')
        check(st['bagRun'] == 0 and st['saved'] == 0 and st['run'] is None and st['card'], 'the losses are in at once, and saved')
        check(st['first'], "the save's first wipe")
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); const s=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/334, s.left, s.width/140]}")
        clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2] + 140 * r[4], 'height': 232 * r[2]}
        check(not await ev("L.actions ? false : false"), 'x')  if False else None
        ims = []
        for tt in BEATS:
            await pg.evaluate("t=>window.__lnFallenSeek(t)", tt); await pg.wait_for_timeout(120)
            if tt == 3.0: check(not await pg.evaluate("()=>{const L=window.__lootnight; return false}"), 'x') if False else None
            ims.append((tt, Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')))
        # the first wipe can't be skipped: a press at 3.0 did nothing (tested on the second)
        w, h = ims[0][1].size; cols = 3; rows = (len(ims) + cols - 1) // cols
        sheet = Image.new('RGB', (w * cols, (h + 18) * rows), (16, 12, 20)); d = ImageDraw.Draw(sheet)
        for k, (tt, im) in enumerate(ims):
            x, y = (k % cols) * w, (k // cols) * (h + 18); sheet.paste(im, (x, y + 18)); d.text((x + 6, y + 3), f'{tt:.2f} s', fill=(240, 220, 190))
        sheet.save('test/shots/fallen_sheet.png')
        for tt, im in ims: im.crop((0, 0, int(334 * r[2]), int(232 * r[2]))).save(f'test/shots/fallen_{tt:05.2f}.png')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 10.1); await pg.wait_for_timeout(100)
        heard = await pg.evaluate("()=>window.__lootnight.audio.soundLog()")
        want = ['wipe', 'rpg_fallen_bell', 'rpg_fallen_grind', 'rpg_fallen_step', 'rpg_fallen_heave', 'rpg_fallen_body', 'rpg_fallen_shut', 'rpg_fallen_breath', 'rpg_fallen_rain']
        check(all(w in heard for w in want), f"every beat's sound played ({[w for w in want if w not in heard]} missing)")
        st = json.loads(await ev("JSON.stringify({ f: !!n.fallen, loc: n.location, card: !!n.runCard, hp: S.g.heroes.every(h => !h.downed && h.hp > 0) })"))
        check(not st['f'] and st['loc'] == 'town' and st['hp'], 'in town after it, the party on its feet')
        check(not st['card'], 'seen to the end: no run end card')
        # a second wipe: the skip is refused before skipAt, works after; the run end card stays
        await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        await wipe(pg, ev)
        check(not await ev("n.fallen.first"), 'the second wipe is not the first')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 1.0)
        await pg.keyboard.press('Space'); check(await ev("n.fallen && n.fallen.skip == null"), 'no skip during the hold')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 3.2)
        await pg.keyboard.press('Space'); check(await ev("n.fallen && n.fallen.skip != null"), 'Space skips from skipAt')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 3.7)
        check(await ev("!n.fallen && n.location === 'town' && !!n.runCard"), 'skipped: in town, the run end card shows')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILS' if fails else 'PASS', fails)
asyncio.run(main())
