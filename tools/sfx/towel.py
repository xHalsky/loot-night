#!/usr/bin/env python3
"""The towel's sounds (claude/loot-night-towel.md §5, #629): stand-ins, Paweł redoes them. Her voice is the massage's (her own murmur, opened up); the cloth and the water are noise, the splash has the massage's CC0 water in it.
   python3 tools/sfx/towel.py [out folder]"""
import numpy as np
from massage import say, breath, mix, save, lp, hp, norm, rec, SR, rng
from bed import cloth
def water(sec, f0, f1, att=.03):   # a body of water: noise whose top closes (or opens) over it
    n = int(sec * SR); x = lp(rng.standard_normal(n), 9000); k = np.linspace(0, 1, n); lo, hi = lp(x, min(f0, f1)), lp(x, max(f0, f1)); m = k if f1 < f0 else 1 - k
    e = np.minimum(1, np.arange(n) / SR / att) * np.exp(-np.linspace(0, 5, n)); w = 1 + .5 * np.sin(np.arange(n) / SR * 46 + np.sin(np.arange(n) / SR * 15) * 4); return norm((hi * (1 - m) + lo * m) * e * w, 1)
def plop(f, sec=.12): n = int(sec * SR); t = np.arange(n) / SR; p = f * (1 + 1.1 * np.minimum(1, t / .07)); return np.sin(2 * np.pi * np.cumsum(p) / SR) * np.minimum(1, t / .008) * np.exp(-t * 34)
def ha(a, i): return say(.11, [(0, a - i * 11), (1, a * .86 - i * 10)], [(0, .7), (.3, 1), (1, .6)], .01, .055, .24, .7)
if __name__ == '__main__':
    for k, (lo, hi) in enumerate(((1000, 2900), (1200, 3300))): save(f'towel_cloth_{k}', cloth(.3, lo, hi), .5)
    save('towel_clothup', mix(.5, (0, cloth(.22, 900, 2600), .7), (.1, cloth(.34, 1300, 3600), 1)), .6)
    save('towel_rise', mix(1.3, (0, water(.8, 1800, 500), 1), (.05, lp(rec('splash_02', .9), 3200), .5), *[(.32 + i * .11, plop(500 + 90 * ((i * 5) % 6)), .28) for i in range(6)]), .7)
    save('towel_splash', mix(1.7, (0, water(1.4, 5000, 260, .012), 1), (0, water(.55, 900, 120, .01), .8), (.02, rec('splash_01', .72), .7), *[(.4 + i * .07, plop(180 + 29 * ((i * 4) % 9)), .22) for i in range(9)]), .85)
    save('towel_up', mix(.9, (0, water(.7, 900, 2600), 1), (.1, hp(rec('splash_02', 1.2), 700), .4)), .6)
    for k, f in enumerate((640, 790, 960)): save(f'towel_drip_{k}', plop(f), .4)
    save('towel_what', say(.38, [(0, 262), (.4, 294), (1, 415)], [(0, .2), (.4, .9), (1, .5)], .03, .1, .1, .5), .7)
    save('towel_got', say(.42, [(0, 349), (.25, 330), (1, 247)], [(0, .5), (.3, 1), (1, .2)], .015, .16, .12, .5), .75)
    for k, a in enumerate((440, 415)): save(f'towel_laugh_{k}', mix(1.35, (0, breath(.12, True), .3), *[(.1 + i * .135, ha(a, i * 2), 1 - i * .085) for i in range(7)]), .7)
