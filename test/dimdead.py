# Dim means dead in Chrome (#475; claude/loot-night-step-look.md section 3b): with a step up, nothing under the dim answers.
# Each scene pins a real step, then for a point on every layer outside the lit area: a real mouse move (no tooltip, no hover
# state, the plain Point), a real click (no action, a do step shows "not now", a see step ends and the click is used up) and
# a wheel; keys other than the step's own do nothing and the step's key still ends it; then the target itself: its normal
# tooltip, drawn over the dim. `python3 test/dimdead.py report` prints what answers today and fails nothing.
# Run after `npm run build`.
import asyncio, os, json, sys
from playwright.async_api import async_playwright
REPORT = len(sys.argv) > 1 and sys.argv[1] == 'report'
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    if REPORT: return
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
# the canvases' logical sizes: where a hit's grid px lands on the page
SIZES = {'rpg': ('rpgArea', 334, 232, 1), 'sp': ('spArea', 140, 232, 1), 'desk': ('rsArea', 492, 360, 1), 'her': ('herArea', 148, 360, 1)}
STATE = "(()=>{const gear=g.heroes.reduce((a,h)=>a+Object.keys(h.gear).length,0); return JSON.stringify({loc:n.location,tab:n.heroTab,mon:n.monitor,sw:!!n.switching,sel:n.selected,svc:n.svc,bag:g.bag.length,gear,scr:g.screen,paused:g.paused,game:n.game&&n.game.kind,gold:g.gold,order:g.heroes.map(h=>h.id).join(),amb:n.phase,interrupts:n.interrupts&&n.interrupts.length,headset:n.headset,plan:0})})()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []
        async def fresh():
            cx = await b.new_context(viewport={'width': 1280, 'height': 720})
            pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script("window.__lnDay = 0; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
            await go('newGame'); await pg.wait_for_timeout(300); await go('skipIntro'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(800)
            await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
            for _ in range(40):
                if await ev("(L.tut.cur()||{}).id") == 'tonight':
                    for _ in range(12):
                        if (await ev("(L.tut.cur()||{}).id")) != 'tonight': break
                        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
                    break
                await pg.wait_for_timeout(150)
            await ev("n.turn=null; 0")
            return pg, ev, go
        async def where(pg, area, h):
            cid, cw, ch, _ = SIZES[area]
            r = await pg.evaluate("id=>{const b=document.getElementById(id).getBoundingClientRect(); return [b.left,b.top,b.width,b.height]}", cid)
            return r[0] + (h['x'] + h['w'] / 2) * r[2] / cw, r[1] + (h['y'] + h['h'] / 2) * r[3] / ch
        async def hits(ev, area):
            return json.loads(await ev({'rpg': "JSON.stringify(L.pointer.hits().live)", 'sp': "JSON.stringify(L.pointer.hits().panel)", 'desk': "JSON.stringify(L.pointer.hits().desk)", 'her': "JSON.stringify(L.tut.hits().her)"}[area]))
        async def read(pg, ev):
            hv = await pg.evaluate("()=>window.__lnHover()"); pt = await ev("JSON.stringify(L.pointer.info())"); pt = json.loads(pt)
            return hv, pt
        rows = []; keyrows = []
        async def probe(pg, ev, name, x, y, kind, see=False):
            await pg.mouse.move(5, 5); await pg.wait_for_timeout(120)
            await pg.mouse.move(x, y, steps=3); await pg.wait_for_timeout(260)
            hv, pt = await read(pg, ev)
            tips = bool(hv['key'] or hv['tipHtml'] or hv['real'] or hv['rpg'])
            hov = bool(hv['live'] or hv['panel'] or hv['her'] or hv['desk'] or hv['ask'] != -1)
            st0 = await ev(STATE); c0 = await ev("(L.tut.cur()||{}).id"); d0 = await ev("L.tut.dead().length")
            await pg.mouse.click(x, y); await pg.wait_for_timeout(250)
            st1 = await ev(STATE); c1 = await ev("(L.tut.cur()||{}).id"); d1 = await ev("L.tut.dead().length")
            row = dict(name=name, kind=kind, tip=tips, tipkey=hv['key'], hover=hov, ptr=f"{pt['world']}:{pt['state']}", acted=json.loads(st0) != json.loads(st1), diff={k:(json.loads(st0)[k], json.loads(st1)[k]) for k in json.loads(st0) if json.loads(st0)[k] != json.loads(st1)[k]}, stepKept=(c0 == c1), nudged=d1 > d0)
            rows.append(row)
            check(not tips, f'{name}: no tooltip under the dim ({hv["key"]})')
            check(not hov, f'{name}: no hover state under the dim')
            check(pt['state'] in ('point',) , f'{name}: the pointer is the plain Point ({pt["world"]}:{pt["state"]})')
            check(not row['acted'], f'{name}: a click does nothing ({row["diff"]})')
            if kind == 'outside' and not see: check(row['nudged'], f'{name}: the do step shows "not now" (nudge)')
            if see:   # a click types the page out, the next ends it: none of them reaches what is underneath
                ok = False; clean = not row['acted']
                for _ in range(5):
                    await pg.mouse.click(x, y); await pg.wait_for_timeout(350)
                    clean = clean and json.loads(await ev(STATE)) == json.loads(st0)
                    if (await ev("(L.tut.cur()||{}).id")) != c0: ok = True; break
                check(ok, f'{name}: clicks anywhere end a see step'); check(clean, f'{name}: and every one of them is used up (nothing underneath answers)')
            return row, st0, st1
        # ---- scene A: the town, `portal` (a do step: the cathedral)
        pg, ev, go = await fresh()
        for _ in range(60):
            if await ev("n.location==='town'"): break
            await pg.wait_for_timeout(100)
        await ev("L.tut.pin('portal'); 0"); await pg.wait_for_timeout(400)
        print('scene A: portal pinned:', await ev("(L.tut.cur()||{}).id"), 'target', await ev("JSON.stringify(L.tut.rect())"))
        live = await hits(ev, 'rpg'); panel = await hits(ev, 'sp'); desk = await hits(ev, 'desk'); her = await hits(ev, 'her')
        pick = lambda hs, f: next((h for h in hs if f(h)), None)
        pts = [('monitor: the Merchant (town)', 'rpg', pick(live, lambda h: h.get('arg') == 'merchant')),
               ('monitor: the Forge (town)', 'rpg', pick(live, lambda h: h.get('arg') == 'forge')),
               ('panel: a Build button', 'sp', pick(panel, lambda h: h.get('act') == 'build')),
               ('panel: the Gold counter', 'sp', pick(panel, lambda h: (h.get('tip') or '').startswith('Gold'))),
               ('desk: the clock', 'desk', pick(desk, lambda h: h.get('tip') == 'clock')),
               ('desk: the phone', 'desk', pick(desk, lambda h: h.get('act') == 'phone')),
               ('taskbar: the game button', 'desk', pick(desk, lambda h: h.get('act') == 'showRpg')),
               ('her panel: the heard line', 'her', pick(her, lambda h: h.get('tip') == 'heard')),
               ('her panel: Noise', 'her', pick(her, lambda h: h.get('tip') == 'noise'))]
        for name, area, h in pts:
            if not h: print('  (no hit for', name, ')'); continue
            x, y = await where(pg, area, h); await probe(pg, ev, name, x, y, 'outside')
        # keys in a do step with no key named: every key but Esc does nothing
        for k in ['Tab', 'KeyH', 'Digit1', 'Space', 'KeyG']:
            s0 = json.loads(await ev(STATE)); await pg.keyboard.press(k); await pg.wait_for_timeout(250)
            s1 = json.loads(await ev(STATE)); kept = (await ev("(L.tut.cur()||{}).id")) == 'portal'
            keyrows.append(dict(scene='A portal', key=k, acted=s0 != s1, stepKept=kept, diff={q: (s0[q], s1[q]) for q in s0 if s0[q] != s1[q]}))
            check(s0 == s1 and kept, f'portal: key {k} does nothing')
            if s0 != s1 or not kept:
                await ev("L.tut.pin('portal'); 0"); await pg.wait_for_timeout(300)
        await pg.mouse.move(5, 5)
        # the target itself: the cathedral, on its own pixels
        tp = await pg.evaluate("()=>window.__lnTown('portal')")
        fr = await pg.evaluate("()=>{const b=document.getElementById('rpgArea').getBoundingClientRect(); return [b.left,b.top,b.width,b.height]}")
        cx_, cy_ = fr[0] + tp[0] * fr[2] / 334, fr[1] + tp[1] * fr[3] / 232
        await pg.mouse.move(5, 5); await pg.wait_for_timeout(100); await pg.mouse.move(cx_, cy_, steps=3); await pg.wait_for_timeout(300)
        hv = await pg.evaluate("()=>window.__lnHover()")
        check(bool(hv['live'] or hv['key'] or hv['tipHtml'] or hv['rpg'] or hv['real']), 'portal: the cathedral (the target) keeps its hover under the step')
        # the tip never covers the step's box or arrow
        tipr = await pg.evaluate("()=>{const t=document.querySelector('#tooltipLayer .tooltip'); if(!t) return null; const b=t.getBoundingClientRect(); return [b.left/2,b.top/2,b.width/2,b.height/2]}")
        av = [r for r in (hv['box'], hv['arrow']) if r]
        ov = lambda a, b_: a[0] < b_[0] + b_[2] and b_[0] < a[0] + a[2] and a[1] < b_[1] + b_[3] and b_[1] < a[1] + a[3]
        if tipr: check(not any(ov(tipr, r) for r in av), f'portal: the DOM tooltip {tipr} steps round the box/arrow {av}')
        # the pointer over the target is the game's real pointer (not the dead Point)
        pt = json.loads(await ev("JSON.stringify(L.pointer.info())"))
        check(pt['state'] != 'point' or pt['world'] != 'aoj', f'portal: over the target the pointer is its own ({pt["world"]}:{pt["state"]})')
        # wheel and right click over the dim do nothing
        s0 = await ev(STATE)
        await pg.mouse.move(*(await where(pg, 'sp', pick(panel, lambda h: h.get('act') == 'build')))) if pick(panel, lambda h: h.get('act') == 'build') else None
        await pg.mouse.wheel(0, 300); await pg.mouse.click(640, 500, button='right'); await pg.wait_for_timeout(250)
        check((await ev(STATE)) == s0, 'portal: wheel and right click on the dim change nothing')
        # the step's own click ends it (the target's centre, as the tutorial test does); Esc pauses first
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(await ev('g.paused') is True, 'portal: Esc still pauses')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        paused = await ev('g.paused')
        if paused: await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await ev("L.tut.pin('portal'); 0"); await pg.wait_for_timeout(900)
        tg = await ev("L.tut.arrow().target"); cb = await pg.evaluate("()=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left,b.top,b.width/640]}")
        await pg.mouse.move(5, 5); await pg.wait_for_timeout(150)
        await pg.mouse.click(cb[0] + (tg[0] + tg[2] / 2) * cb[2], cb[1] + (tg[1] + tg[3] / 2) * cb[2])
        for _ in range(40):
            if await ev("n.location==='dungeon'"): break
            await pg.wait_for_timeout(150)
        check(await ev("n.location==='dungeon'"), 'portal: a click on the target does what it does without a step: the raid starts')
        await pg.context.close()
        # ---- scene B: the dungeon, `gear` (a do step: the item in the bag; the hero it goes on is its other target)
        pg, ev, go = await fresh()
        await go('portal')
        for _ in range(200):
            if await ev("n.location==='dungeon' && n.phase==='battle'"): break
            await pg.wait_for_timeout(100)
        await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); const it=L.genItem(2); it.identified=true; g.bag.push({kind:'item', id:'stillgear', item:it}); const it2=L.genItem(2); it2.identified=true; g.bag.push({kind:'item', id:'stillgear2', item:it2}); 0"); await pg.wait_for_timeout(400)
        await ev("L.tut.pin('gear', 'stillgear'); 0"); await pg.wait_for_timeout(500)
        print('scene B: gear pinned:', await ev("(L.tut.cur()||{}).id"), 'target', await ev("JSON.stringify(L.tut.rect())"))
        live = await hits(ev, 'rpg'); panel = await hits(ev, 'sp'); desk = await hits(ev, 'desk'); her = await hits(ev, 'her')
        # a hero tab that is not lit: the random item may fit another hero, whose tab is then the step's other target (the drag variant)
        offTab = await ev("(()=>{const c=L.tut.cur(), w=c && c.slots && c.slots.hero, i=g.heroes.findIndex(h=>h.name===w); return String([1,2,3,0].find(k=>k!==i && k!==n.heroTab))})()")
        pts = [('monitor: a skill slot', 'rpg', pick(live, lambda h: h.get('act') == 'ability')),
               ('monitor: a party card', 'rpg', pick(live, lambda h: h.get('act') == 'heroTab' and h.get('arg') == '1')),
               ('panel: the other bag item', 'sp', pick(panel, lambda h: h.get('act') == 'bagCell' and h.get('arg') == 'stillgear2')),
               ('panel: a hero tab', 'sp', pick(panel, lambda h: h.get('act') == 'heroTab' and h.get('arg') == offTab)),
               ('desk: the clock', 'desk', pick(desk, lambda h: h.get('tip') == 'clock')),
               ('taskbar: Excel (tab)', 'desk', pick(desk, lambda h: h.get('act') == 'showExcel')),
               ('her panel: Noise', 'her', pick(her, lambda h: h.get('tip') == 'noise'))]
        for name, area, h in pts:
            if not h: print('  (no hit for', name, ')'); continue
            x, y = await where(pg, area, h); await probe(pg, ev, name, x, y, 'outside')
        await ev("L.tut.pin('gear', 'stillgear'); 0"); await pg.wait_for_timeout(400)
        bag = pick(panel, lambda h: h.get('act') == 'bagCell' and h.get('arg') == 'stillgear')
        if bag:
            x, y = await where(pg, 'sp', bag); await pg.mouse.move(5, 5); await pg.wait_for_timeout(100); await pg.mouse.move(x, y, steps=3); await pg.wait_for_timeout(350)
            hv = await pg.evaluate("()=>window.__lnHover()")
            check(hv['rpg'], 'gear: the target bag cell keeps its item card under the step')
            if hv['rpg'] and hv['holes']:
                h0 = hv['holes'][0]; av = [r for r in (hv['box'], hv['arrow']) if r]
                ov = lambda a, b_: a[0] < b_[0] + b_[2] and b_[0] < a[0] + a[2] and a[1] < b_[1] + b_[3] and b_[1] < a[1] + a[3]
                check(not any(ov(h0, r) for r in av), f'gear: the item card {h0} steps round the box/arrow {av}')
                # the dim leaves the card as drawn: the coach canvas is clear at the card's middle
                a = await pg.evaluate("h=>{const c=document.getElementById('coachArea'); const k=c.width/640; const d=c.getContext('2d').getImageData(Math.floor((h[0]+h[2]/2)*k),Math.floor((h[1]+h[3]/2)*k),1,1).data; return d[3]}", h0)
                check(a == 0, f'gear: the dim has a hole where the card is (alpha {a})')
        # the step's own key and a bag cell's wheel: wheel over the bag does nothing
        s0 = await ev(STATE); ox = await where(pg, 'sp', pick(panel, lambda h: h.get('act') == 'bagCell' and h.get('arg') == 'stillgear2'))
        await pg.mouse.move(*ox); await pg.mouse.wheel(0, 400); await pg.wait_for_timeout(200); await pg.mouse.click(*ox, button='right'); await pg.wait_for_timeout(250)
        check((await ev(STATE)) == s0, 'gear: wheel and right click on the other bag item change nothing')
        await pg.context.close()
        # ---- scene C: a see step over the town (`listen`: the thought, a click anywhere ends it)
        pg, ev, go = await fresh()
        for _ in range(60):
            if await ev("n.location==='town'"): break
            await pg.wait_for_timeout(100)
        await ev("n.apt.heard='living'; n.apt.heardWhat='TV'; n.apt.heardAt=n.threat; L.tut.pin('listen'); 0"); await pg.wait_for_timeout(600)
        print('scene C: listen pinned:', await ev("(L.tut.cur()||{}).id"), 'target', await ev("JSON.stringify(L.tut.rect())"))
        live = await hits(ev, 'rpg'); panel = await hits(ev, 'sp'); desk = await hits(ev, 'desk'); her = await hits(ev, 'her')
        pts = [('monitor: the Merchant (see)', 'rpg', pick(live, lambda h: h.get('arg') == 'merchant')),
               ('desk: the clock (see)', 'desk', pick(desk, lambda h: h.get('tip') == 'clock')),
               ('her panel: Noise (see)', 'her', pick(her, lambda h: h.get('tip') == 'noise'))]
        for name, area, h in pts[:3]:
            if not h: print('  (no hit for', name, ')'); continue
            x, y = await where(pg, area, h)
            await ev("L.tut.pin('listen'); 0"); await pg.wait_for_timeout(1800)
            await probe(pg, ev, name, x, y, 'outside', see=True)
        await pg.context.close()
        await b.close()
    for r in rows: print(json.dumps(r))
    for r in keyrows: print(json.dumps(r))
    print(f'{len(fails)} FAILED' if fails else 'PASS' if not REPORT else 'REPORT')
asyncio.run(main())
