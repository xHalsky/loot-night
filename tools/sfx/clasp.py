#!/usr/bin/env python3
"""The clasp's sounds (claude/loot-night-clasp.md, #631): stand-ins, all synthesised, Paweł redoes them. Two small metal hooks, elastic, lace. Her voice comes from the massage's and the towel's.
   python3 tools/sfx/clasp.py [out folder]"""
import numpy as np
from massage import say, mix, save, lp, hp, norm, SR, rng
from her_ask import reson
from bed import cloth
def tick(f, sec, ring=5200):   # a small piece of metal: a click and its own ring
    n = int(sec * SR); t = np.arange(n) / SR; return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 90) + .6 * np.sin(2 * np.pi * ring * t) * np.exp(-t * 60) + .5 * hp(rng.standard_normal(n), 3000) * np.exp(-t * 300), 1)
def slap(f, sec): n = int(sec * SR); t = np.arange(n) / SR; return norm(lp(rng.standard_normal(n), 2600) * np.exp(-t * 55) + .8 * np.sin(2 * np.pi * f * np.exp(-t * 6) * t) * np.exp(-t * 40), 1)   # elastic on skin
def twang(f, sec): n = int(sec * SR); t = np.arange(n) / SR; return norm(np.sin(2 * np.pi * (f * t + 3 * np.sin(2 * np.pi * 21 * t) * np.exp(-t * 9) / 21 * 4)) * np.exp(-t * 14), 1)
def air(sec): n = int(sec * SR); k = np.linspace(0, 1, n); return norm(reson(rng.standard_normal(n), 900, 900) * np.sin(np.pi * k) ** 1.5, 1)
if __name__ == '__main__':
    save('clasp_slack', mix(.1, (0, tick(1500, .08, 4300), 1)), .3)
    for k, f in enumerate((210, 235)): save(f'clasp_snap_{k}', mix(.25, (0, tick(900, .08, 3600), .6), (.006, slap(f, .2), 1)), .75)
    save('clasp_pop', mix(.2, (0, tick(2300, .1), 1), (.03, tick(1500, .1, 4600), .7), (.02, cloth(.12, 1200, 3200), .3)), .55)
    save('clasp_twang', mix(.55, (0, tick(2300, .1), .8), (.03, tick(1500, .1), .6), (.05, twang(190, .4), .7), (.04, cloth(.35, 1000, 2800), .8)), .7)
    save('clasp_whoosh', air(.42), .5)
    save('clasp_pat', mix(.2, (0, slap(120, .16), .7), (0, cloth(.12, 700, 2200), 1)), .6)
    save('clasp_pull', mix(.45, (0, cloth(.4, 1100, 3400), 1)), .6)
    save('clasp_ooh', say(.45, [(0, 262), (.4, 330), (1, 294)], [(0, .2), (.4, .7), (1, .3)], .05, .16, .14, .3), .65)
