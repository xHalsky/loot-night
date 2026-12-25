#!/usr/bin/env python3
"""The sounds of the scenes that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636): stand-ins, all synthesised, Paweł redoes them. Her voice, the cloth and the pats are the massage's, the towel's and the clasp's.
   python3 tools/sfx/hands.py [out folder]"""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) < 2: sys.argv.append(os.path.join(HERE, '..', '..', 'src', 'assets', 'hands', 'sfx'))
sys.path.insert(0, HERE)
from massage import say, breath, mix, save, lp, hp, norm, SR, rng
from clasp import tick, slap, air
from towel import water, plop
from bed import cloth
from her_ask import reson
def shut(sec, f): n = int(sec * SR); t = np.arange(n) / SR; return norm(reson(rng.standard_normal(n), f, 1400) * np.exp(-t * 70), 1)
def creak(f, sec): n = int(sec * SR); t = np.arange(n) / SR; return norm(cloth(sec, 900, 2600)[:n] * .6 + reson(np.sign(np.sin(2 * np.pi * (f * t + 40 * t * t))) * (rng.random(n) < .5), f * 4, 500) * np.sin(np.pi * t / sec) * .5, 1)   # nylon under strain
def boom(f, sec): n = int(sec * SR); t = np.arange(n) / SR; return norm(np.sin(2 * np.pi * f * t * np.exp(-t * 3)) * np.exp(-t * 14) + .5 * lp(rng.standard_normal(n), 420) * np.exp(-t * 18), 1)
if __name__ == '__main__':
    save('hand_shutter', mix(.24, (0, shut(.06, 2600), 1), (.004, tick(1800, .05, 4200), .5), (.085, shut(.1, 1700), .8), (.09, tick(1200, .06, 3000), .4)), .6)
    for k, f in enumerate((120, 145, 170)): save(f'hand_stretch_{k}', creak(f, .16), .5)
    save('hand_snap', mix(.3, (0, slap(140, .22), 1), (.01, cloth(.2, 1200, 3600), .6)), .75)
    save('hand_thud', mix(.6, (0, boom(74, .5), 1), (.02, cloth(.35, 500, 1600), .5)), .8)
    save('hand_cold', mix(.7, (0, breath(.3, True), .8), (.22, say(.2, [(0, 440), (.3, 520), (1, 494)], [(0, .6), (.4, 1), (1, .5)], .012, .09, .3, .8), 1), (.44, say(.14, [(0, 494), (1, 440)], [(0, .7), (1, .5)], .012, .07, .3, .7), .7)), .7)
    for k, f in enumerate((150, 185, 220)): save(f'hand_squirt_{k}', mix(.24, (0, water(.18, 900, 300), 1), (.02, plop(f), .3)), .5)
    save('hand_sputter', mix(.6, *[(i * .1, breath(.07, False), 1 - i * .16) for i in range(4)], (.02, plop(110), .4), (.3, plop(90), .3)), .7)
