# Audit smoke test: plays every night of two weeks in the real build with a random "monkey" player, fires every
# debug event (visits, mom, boss, dog, unplug, drops...), and checks for page errors, console errors and broken state
# (NaN numbers, negative money, bag over size), and reports where the game sat still. Run after `npm run build`.
# usage: python3 test/monkey.py [dist/index.html] [out_dir] [sec_per_night] [speed] [seed]
#   e.g. python3 test/monkey.py "$PWD/dist/index.html" test/shots/monkey 20 6 1
# (From the code audit of 0.158.0, #238. Exits nonzero on any page error, console error or bad state.)
import asyncio, json, os, random, sys
from playwright.async_api import async_playwright

DIST = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath('dist/index.html')
OUT = sys.argv[2] if len(sys.argv) > 2 else 'test/shots/monkey'
SEC = float(sys.argv[3]) if len(sys.argv) > 3 else 20
SPEED = sys.argv[4] if len(sys.argv) > 4 else '4'
random.seed(int(sys.argv[5]) if len(sys.argv) > 5 else 1)
os.makedirs(OUT, exist_ok=True)

GO = """([a, g]) => { const e = document.createElement('button'); e.dataset.act = a; if (g !== null) e.dataset.arg = g;
  document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, button: 0})); e.remove(); }"""
EV = "js => { const L = window.__lootnight, S = L.S, g = S.g, n = g.night; return eval(js) }"
# every hit region the game exposes right now, as [act, arg]
HITS = """() => { const out = [];
  const add = (h) => { if (h && h.act) out.push([h.act, h.arg ?? '']) };
  try { (window.__lnPhone?.() || []).forEach(add) } catch (e) {}
  try { const t = window.__lnTips?.hits?.() || {}; for (const k in t) (t[k] || []).forEach(add) } catch (e) {}
  try { (window.__lootnight.herHits || []).forEach(add) } catch (e) {}
  try { (window.__lootnight.itemUi?.hits?.() || []).forEach(add) } catch (e) {}
  return out.filter(([a]) => !a.startsWith('dbg') && a !== 'newGame' && a !== 'fullscreen' && a !== 'tutReset') }"""
# broken state: NaN anywhere in the state, money below zero, bag over size
CHECK = """() => { const g = window.__lootnight.S.g, bad = [];
  const walk = (o, p, d) => { if (d > 7 || o === null) return;
    if (typeof o === 'number') { if (Number.isNaN(o)) bad.push(p + '=' + o); return }   // Infinity is the game's "never" timer: fine
    if (typeof o !== 'object') return;
    if (o instanceof HTMLElement || o instanceof HTMLCanvasElement) return;
    for (const k in o) walk(o[k], p + '.' + k, d + 1) };
  walk(g, 'g', 0);
  if (g.gold < 0) bad.push('gold<0: ' + g.gold); if (g.cash < 0) bad.push('cash<0: ' + g.cash); if (g.mats < 0) bad.push('mats<0');
  if (g.bag && g.bagSize && g.bag.length > g.bagSize + 2) bad.push('bag ' + g.bag.length + '>' + g.bagSize);
  return bad.slice(0, 8) }"""
KEYS = ['Tab', 'Escape', 'Enter', ' ', '1', '2', '3', 'q', 'w', 'e', 'a', 's', 'd', 'b', 'i', 'm', 't', 'Tab', 'Tab']
DBG = [('dbgVisit', ''), ('dbgVisit', 'peek'), ('dbgVisit', 'snack'), ('dbgVisit', 'chat'), ('dbgVisit', 'tease'),
       ('dbgAsk', ''), ('dbgAsk', 'wine'), ('dbgBath', ''), ('dbgSelfie', ''), ('dbgLapSit', ''), ('dbgBedTease', ''),
       ('dbgMom', ''), ('dbgBoss', ''), ('dbgCall', 'courier'), ('dbgGoblin', ''), ('dbgEpic', ''), ('dbgLeg', ''),
       ('dbgMap', ''), ('dbgGold', ''), ('dbgMood', ''), ('dbgClock', ''), ('dbgFloor', ''), ('dbgRogue', ''),
       ('dbgHook', ''), ('dbgShove', ''), ('dbgDog', ''), ('dbgUnplug', ''), ('dbgLap', ''), ('dbgDebt', ''), ('dbgCalm', '')]

async def main():
    report = {'nights': [], 'page_errors': {}, 'console_errors': {}, 'bad_state': {}, 'dbg_throws': {}, 'stuck': []}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome',
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        cur = {'where': 'boot'}
        def bump(bucket, msg):
            key = msg.split('\n')[0][:220]
            e = report[bucket].setdefault(key, {'count': 0, 'first_at': cur['where']}); e['count'] += 1
        pg.on('pageerror', lambda e: bump('page_errors', f'{e}\n'))
        pg.on('console', lambda m: m.type == 'error' and bump('console_errors', m.text))
        await pg.add_init_script('window.__lnTutorials = true; window.__lnTeases = true; window.__lnBed = true')   # tutorials, the desk teases (#602) and the bed (#626) on, as players get them
        await pg.goto('file://' + DIST); await pg.wait_for_timeout(1500)
        go = lambda a, g='': pg.evaluate(GO, [a, g])
        ev = lambda js: pg.evaluate(EV, js)
        await go('newGame'); await pg.wait_for_timeout(500)
        for day in range(14):
            cur['where'] = f'day {day}'
            await go('resume'); await go('recordClose'); await go('svcClose'); await go('dbgDay', str(day)); await go('dbgSpeed', SPEED); await pg.wait_for_timeout(300)
            steps, last_sig, same = int(SEC / 0.15), None, 0
            seen_screens = set(); ended = []
            for i in range(steps):
                r = random.random()
                try:
                    if await pg.evaluate('window.__lootnight.prologue.on()'):   # the opener (#271): a click chooses, like a player
                        cur['where'] = f'day {day}, the opener'
                        await pg.evaluate('([k]) => { const P = window.__lootnight.prologue; if (P.choose(k) === undefined) P.advance(true) }', [random.randint(0, 1)])
                        await pg.wait_for_timeout(150); continue
                    if r < 0.55:
                        hits = await pg.evaluate(HITS)
                        if hits: a, g = random.choice(hits); cur['where'] = f'day {day}, clicked {a}:{g}'; await go(a, g)
                    elif r < 0.85:
                        k = random.choice(KEYS); cur['where'] = f'day {day}, key {k}'; await pg.keyboard.press(k)
                    elif r < 0.93:
                        a, g = random.choice(DBG); cur['where'] = f'day {day}, debug {a}:{g}'
                        try: await go(a, g)
                        except Exception as e: report['dbg_throws'][a] = str(e)[:200]
                    else:
                        x, y = random.randint(0, 1279), random.randint(0, 719); cur['where'] = f'day {day}, mouse {x},{y}'
                        await pg.mouse.click(x, y)
                except Exception as e:
                    bump('page_errors', f'driver: {e}')
                await pg.wait_for_timeout(150)
                if await ev('g.paused'): await go('resume')
                # O2 (#458): a do step ends only when it is done; a random player rarely does it, so after 4 s it is done for him
                if await ev("(() => { const c = L.tut && L.tut.cur(); return !!c && c.kind === 'do' && c.t > 4 })()"): await ev("L.tut.did(L.tut.cur().id); 0")
                if await ev("(() => { const c = L.tut && L.tut.cur(); return !!c && c.kind !== 'do' && c.t > 4 })()"): await ev("L.tut.close(); 0")
                if i > steps * 0.7 and i % 6 == 0: await go('dbgClock')   # push the night to its end: results, morning, stars
                scr = await ev('g.screen')
                seen_screens.add(scr)
                if scr != 'night' and (not ended or ended[-1] != scr): ended.append(scr)
                if scr != 'night':   # the night ended: results / morning / title: move on like a player would
                    # #450, #469: the week-one stop. The cliff plays its map, chat and end card (a press goes on, the end card's press is Continue);
                    # then the title has only New game, and the dev panel's carry-on goes into the repeat week, as a tester with the panel would.
                    acts = ('cliffPress', 'cliffEnd') if scr == 'cliff' else ('dbgCarryOn',) if scr == 'title' and await ev("g.weekOne === 'ended'") else ('morning', 'continue', 'startNight', 'resume')
                    for a in acts:
                        await go(a); await pg.wait_for_timeout(120)
                if i % 20 == 0:
                    bad = await pg.evaluate(CHECK)
                    for x in bad: report['bad_state'].setdefault(x.split('=')[0].split(':')[0], {'example': x, 'at': cur['where']})
                    sig = await ev('JSON.stringify([g.screen, n && Math.round(n.clock), n && n.floor, n && n.phase, g.paused])')
                    same = same + 1 if sig == last_sig else 0; last_sig = sig
                    if same >= 6:
                        flags = await ev("JSON.stringify({voice: !!g.voice, howto: g.howto, paused: g.paused, held: g.screen==='night' && !!g.night && (!!g.voice || !!g.howto), monitor: n && n.monitor, game: n && n.game && n.game.kind, pre: n && n.pre && n.pre.id, visit: n && n.visit && n.visit.stage, switching: !!(n && n.switching), step: (L.tut && L.tut.cur() || {}).id,  scare: n && n.scare, location: n && n.location})")
                        await go('resume'); after = await ev('g.paused')
                        report['stuck'].append({'at': cur['where'], 'state': sig, 'flags': flags, 'paused_after_resume': after}); same = 0
            info = await ev("({day: g.day, screen: g.screen, clock: n && Math.round(n.clock), floor: n && n.floor, phase: n && n.phase, gold: g.gold, cash: g.cash, levels: g.heroes.map(h => h.level), paused: g.paused})")
            info['screens'] = sorted(seen_screens); info['ended'] = ended
            report['nights'].append(info)
            await pg.screenshot(path=f'{OUT}/day{day:02d}.png')
            print(json.dumps(info), flush=True)
        report['missing_glyphs'] = await pg.evaluate("()=>window.__lnText ? window.__lnText.missing() : null")   # (face, character) the atlas was asked for and lacks (#247)
        await b.close()
    json.dump(report, open(f'{OUT}/report.json', 'w'), indent=1)
    print('PAGE ERRORS', len(report['page_errors']), '| CONSOLE ERRORS', len(report['console_errors']),
          '| BAD STATE', len(report['bad_state']), '| STUCK', len(report['stuck']), '| MISSING GLYPHS', report.get('missing_glyphs'))
    for k in ('page_errors', 'console_errors', 'bad_state'):
        for msg, e in report[k].items(): print(f'  {k}: {msg} {e}')
    sys.exit(1 if report['page_errors'] or report['console_errors'] or report['bad_state'] else 0)

asyncio.run(main())
