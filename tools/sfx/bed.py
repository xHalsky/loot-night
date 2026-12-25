#!/usr/bin/env python3
"""The bed ladder's sounds (claude/loot-night-bed-ladder.md §5, #625): stand-ins, all synthesised, Paweł redoes them. Her voice is the massage's (her own murmur, opened up); the cloth, the kiss and her breath are noise through it.
   python3 tools/sfx/bed.py [out folder]"""
import numpy as np
from massage import say, breath, mix, save, lp, hp, norm, SR, rng
from her_ask import reson
def cloth(sec, lo, hi):   # a hand in the sheets: soft noise that swells and goes
    n = int(sec * SR); b = rng.standard_normal(n); x = lp(reson(b, lo, 700) + .5 * reson(b, hi, 1400), 5200); return norm(hp(x, 250), 1) * np.sin(np.linspace(0, np.pi, n)) ** 1.3 * (1 + .35 * np.repeat(rng.standard_normal(n // 400 + 1), 400)[:n])
def tick(f, sec=.02): n = int(sec * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 260)
if __name__ == '__main__':
    for k, (lo, hi) in enumerate(((900, 2600), (1100, 3000), (800, 2300))): save(f'bed_rustle_{k}', cloth(.24, lo, hi), .5)
    save('bed_hair', mix(.4, (0, cloth(.34, 1500, 3600), 1)), .4)
    for k, a in enumerate((349, 330)): save(f'bed_ha_{k}', mix(.6, *[(i * .13, say(.12, [(0, a - i * 22), (1, a * .87 - i * 18)], [(0, .7), (.3, 1), (1, .5)], .012, .06, .22, .6), 1 - i * .15) for i in range(3)]), .7)
    save('bed_mine', mix(.55, (0, say(.18, [(0, 294), (1, 415)], [(0, .1), (.4, .6), (1, .8)], .012, .05, .1, .6), .9), (.17, say(.26, [(0, 415), (.2, 440), (1, 294)], [(0, .8), (1, .2)], .01, .12, .12, .5), 1)), .75)
    for k, a in enumerate((262, 277)): save(f'bed_strain_{k}', mix(.85, (0, say(.72, [(0, a), (.6, a * 1.12), (1, a * 1.05)], [(0, .1), (.5, .35), (1, .15)], .05, .2, .3, .1), 1)), .6)
    save('bed_lamp', mix(.12, (0, tick(2100), 1), (.05, tick(1300), .8)), .45)
    save('bed_kiss', mix(1.3, (0, breath(.14, True), .35), (.2, tick(700, .012), .25), (.2, cloth(.07, 2200, 3800), .6), (.45, say(.55, [(0, 247), (1, 208)], [(0, 0), (1, .15)], .08, .25, .1), .7)), .6)
    n = int(.4 * SR); t = np.arange(n) / SR; f = 110 * (42 / 110) ** np.minimum(1, t / .2); save('bed_thump', mix(.5, (0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11), 1), (.01, cloth(.35, 700, 2000), .45)), .8)
    save('bed_blow', mix(.8, (0, breath(.25, True), .35), (.25, breath(.45, False), 1)), .5)
    save('bed_sleep', mix(3.4, (0, breath(1.3, True), .5), (1.6, breath(1.6, False), .6)), .3)
    save('bed_mumble', mix(.8, (0, say(.6, [(0, 220), (.5, 208), (1, 185)], [(0, .1), (.4, .4), (1, .05)], .08, .25, .2), 1)), .5)
