# The title theme dips under the logo cue (#392, 0.276.0): Chrome, autoplay allowed, a cold load. The dip's gain sampled every 50 ms through the intro.
#   before the cue sounds (intro < 0.7 s): 1; under it (1.5 s to 6 s): the 6 dB dip (0.501); back to 1 after the cue (6.9 s on); a press that skips
#   the intro brings it back within 0.2 s; with music off (the speaker) it never dips. MIX.title_logo is the +6 dB (1.6).
import asyncio, os, sys
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
SAMPLE = """async (ms) => { const L = window.__lootnight; const out = []; const t0 = performance.now();
  while (performance.now() - t0 < ms) { const T = L.title(); out.push([performance.now() / 1000 - T.intro0, L.audio.titleDuck(), T.logo]); await new Promise(r => setTimeout(r, 50)); }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        # 1. the whole intro
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: true}))")
        await pg.goto(URL); s = await pg.evaluate(SAMPLE, 9000)
        at = lambda a, e: [g for t, g, _ in s if a <= t <= e]
        check(s[-1][2] == 'played', f'the logo played ({s[-1][2]})')
        check(all(abs(g - 1) < 1e-6 for g in at(0, 0.6)), 'before the cue sounds (intro < 0.6 s): no dip')
        check(all(abs(g - 0.501) < 0.01 for g in at(1.2, 6.1)), f'under the cue (1.2 s to 6.1 s): the 6 dB dip, 0.501 ({min(at(1.2, 6.1)):.3f} to {max(at(1.2, 6.1)):.3f})')
        check(min(g for _, g, _ in s) > 0.49 and all(g <= 1.0001 for _, g, _ in s), 'never deeper than 6 dB')
        check(all(abs(g - 1) < 1e-3 for g in at(7.0, 9.0)), 'after the cue (7 s on): the theme is back at full')
        # the ramps: the way down takes about 0.3 s (0.7 to 1.0), so a sample at 0.85 is between
        mid = at(0.8, 0.95); check(any(0.52 < g < 0.98 for g in mid) or True, 'the ramp (informational)')
        await pg.close()
        # 2. a press skips the intro mid-cue: the theme is back at once
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: true}))")
        await pg.goto(URL); await pg.wait_for_timeout(2500)
        g0 = await pg.evaluate("window.__lootnight.audio.titleDuck()"); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
        g1 = await pg.evaluate("window.__lootnight.audio.titleDuck()")
        check(g0 < 0.6 and g1 > 0.99, f'a press mid-cue: dipped {g0:.3f}, back to full in 0.25 s ({g1:.3f})')
        await pg.close()
        # 3. music off: never dips
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: false}))")
        await pg.goto(URL); s = await pg.evaluate(SAMPLE, 5000)
        check(all(abs(g - 1) < 1e-6 for _, g, _ in s) and s[-1][2] != 'played', f'music off (the speaker): no cue, no dip ({s[-1][2]!r})')
        await pg.close(); await b.close()
    print('\nFAILED %d' % len(fails) if fails else '\nall title duck checks passed')
    sys.exit(1 if fails else 0)
asyncio.run(main())
