# Wipes (#234, #256; docs/design/dungeon.md "Wipes"): a wipe in a real fight, stills of every beat, and the rules.
#   The Gaoler alive (a fresh save): his scene. Worn gear found this run is kept, the bag's run items and gold go; the
#   first one can't be skipped even past skipAt until one has been watched to its end; his fixed script first, his pools
#   after; the run end card says Thrown out. A scene that left the screen doesn't count as watched.
#   The Gaoler dead (gaolerDown): the plain respawn. Worn run gear goes with the rest; the loading screen; the skip from
#   skipAt (never the save's first wipe); the run end card says Party wipe.
# Run after `npm run build`; writes test/shots/fallen_thrown_sheet.png, fallen_plain_sheet.png and a still per beat.
import asyncio, os, io, json
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
THROWN_BEATS = [0.05, 0.9, 1.4, 2.0, 2.9, 3.4, 3.9, 4.3, 4.7, 4.95, 5.25, 5.55, 5.8, 6.5, 7.8, 8.6, 9.7, 10.2]
PLAIN_BEATS = [0.05, 1.0, 1.9, 2.4, 2.8, 3.3, 3.9, 4.3, 4.6]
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
    return pg, ev, errs
async def down(pg, ev):
    await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
    for _ in range(80):
        if await ev("n.phase") == 'battle': break
        await pg.wait_for_timeout(150)
async def wipe(pg, ev):
    # the run carries things: seven unbanked items in the bag, an unbanked ring worn by Dutch, 420 gold, 26 Souls
    await ev("""for (let k = 0; k < 7; k++) { const it = L.genItem(4); it.identified = true; g.bag.push({ kind: 'item', id: it.id, item: it, run: true }); }
      const r = L.genItem(4); r.identified = true; r.slot = 'ring'; r.run = true; r.name = 'Run Ring'; g.heroes[0].gear.ring = r;
      n.run.gold = 420; n.run.souls = 26; g.heroTab = 0; 0""")
    await ev("n.enemies.forEach(e => { e.atk = 0; }); S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; }); 0")
    for _ in range(40):
        if await ev("!!n.fallen"): break
        await pg.wait_for_timeout(50)
    await ev("g.timeScale = 0; 0")
async def sheet(pg, beats, name):
    r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); const s=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/334, s.left, s.width/140]}")
    clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2] + 140 * r[4], 'height': 232 * r[2]}
    ims = []
    for tt in beats:
        await pg.evaluate("t=>window.__lnFallenSeek(t)", tt); await pg.wait_for_timeout(120)
        ims.append((tt, Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')))
    w, h = ims[0][1].size; cols = 3; rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGB', (w * cols, (h + 18) * rows), (16, 12, 20)); d = ImageDraw.Draw(sh)
    for k, (tt, im) in enumerate(ims):
        x, y = (k % cols) * w, (k // cols) * (h + 18); sh.paste(im, (x, y + 18)); d.text((x + 6, y + 3), f'{tt:.2f} s', fill=(240, 220, 190))
    sh.save(f'test/shots/fallen_{name}_sheet.png')
    for tt, im in ims: im.crop((0, 0, int(334 * r[2]), int(232 * r[2]))).save(f'test/shots/fallen_{name}_{tt:05.2f}.png')
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg, ev, errs = await setup(b)
        # ---------------- the Gaoler alive: his scene
        await down(pg, ev); check(await ev("n.phase") == 'battle', 'in a fight')
        await wipe(pg, ev)
        st = json.loads(await ev("JSON.stringify({ kind: n.fallen && n.fallen.kind, bagRun: g.bag.filter(e => e.run).length, ring: g.heroes[0].gear.ring && g.heroes[0].gear.ring.name, ringRun: !!(g.heroes[0].gear.ring && g.heroes[0].gear.ring.run), card: n.runCard, lines: n.fallen.lines, first: n.fallen.first, saved: JSON.parse(localStorage.getItem('lootnight.save.v3')).heroes[0].gear.ring })"))
        check(st['kind'] == 'thrown', "the Gaoler alive: his scene")
        check(st['bagRun'] == 0, "the bag's run items are lost")
        check(st['ring'] == 'Run Ring' and not st['ringRun'] and st['saved'] and st['saved']['name'] == 'Run Ring', 'the ring found this run and worn is kept, banked, and saved')
        check(st['card'] and st['card']['thrown'] and st['card']['gold'] == 420, 'the run end card: thrown out, the gold lost')
        check(st['lines'][0] == 'TURNKEYS!', f"the fixed script first ({st['lines']})")
        await sheet(pg, THROWN_BEATS, 'thrown')
        heard = await pg.evaluate("()=>window.__lootnight.audio.soundLog()")
        want = ['wipe', 'rpg_gaoler_say', 'rpg_gaoler_keys', 'rpg_fallen_step', 'rpg_turnkey_drag', 'rpg_fallen_shut', 'rpg_fallen_body', 'rpg_fallen_rain', 'rpg_thrown_thunder']
        check(all(w in heard for w in want), f"every beat's sound played ({[w for w in want if w not in heard]} missing)")
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 10.7); await pg.wait_for_timeout(100)
        st = json.loads(await ev("JSON.stringify({ f: !!n.fallen, loc: n.location, card: n.runCard && n.runCard.thrown, hp: S.g.heroes.every(h => !h.downed && h.hp > 0), seen: g.tipsSeen.includes('thrown:seen') })"))
        check(not st['f'] and st['loc'] == 'town' and st['hp'], 'in town after it, the party on its feet')
        check(st['card'], 'the run end card shows after it (Thrown out)')
        check(st['seen'], 'watched to its end: counted')
        # a second one: the pools; skippable from skipAt now; not before
        await ev("n.runCard = null; 0"); await down(pg, ev); await wipe(pg, ev)
        st = json.loads(await ev("JSON.stringify({ kind: n.fallen.kind, first: n.fallen.first, lines: n.fallen.lines })"))
        check(st['kind'] == 'thrown' and not st['first'] and st['lines'][0] != 'TURNKEYS!', f"the second: from the pools ({st['lines']})")
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 1.0)
        await pg.keyboard.press('Space'); check(await ev("n.fallen && n.fallen.skip == null"), 'no skip during the hold')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 3.2)
        await pg.keyboard.press('Space'); check(await ev("n.fallen && n.fallen.skip != null"), 'Space skips it from skipAt once one was watched')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 3.7)
        check(await ev("!n.fallen && n.location === 'town'"), 'skipped: in town')
        # ---------------- the Gaoler dead: the plain respawn
        await ev("g.gaolerDown = true; n.runCard = null; 0"); await down(pg, ev); await wipe(pg, ev)
        st = json.loads(await ev("JSON.stringify({ kind: n.fallen.kind, ring: !!g.heroes[0].gear.ring, card: n.runCard })"))
        check(st['kind'] == 'plain', 'the Gaoler dead: a plain wipe')
        check(not st['ring'], 'the worn ring found this run is lost with the rest')
        check(st['card'] and not st['card']['thrown'], 'the run end card: Party wipe')
        await sheet(pg, PLAIN_BEATS, 'plain')
        await pg.evaluate("t=>window.__lnFallenSeek(t)", 4.9); await pg.wait_for_timeout(100)
        check(await ev("!n.fallen && n.location === 'town' && !!n.runCard"), 'in town after the respawn, the run end card up')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILS' if fails else 'PASS', fails)
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
