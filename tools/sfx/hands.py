#!/usr/bin/env python3
"""The sounds of the scenes that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636): stand-ins, all synthesised, Paweł redoes them. Her voice, the cloth and the pats are the massage's, the towel's and the clasp's.
   python3 tools/sfx/hands.py [out folder]"""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) < 2: sys.argv.append(os.path.join(HERE, '..', '..', 'src', 'assets', 'hands', 'sfx'))
sys.path.insert(0, HERE)
from massage import mix, save, lp, hp, norm, SR, rng
from clasp import tick, slap, air
from towel import water, plop
from bed import cloth
from her_ask import reson
def shut(sec, f): n = int(sec * SR); t = np.arange(n) / SR; return norm(reson(rng.standard_normal(n), f, 1400) * np.exp(-t * 70), 1)
if __name__ == '__main__':
    save('hand_shutter', mix(.24, (0, shut(.06, 2600), 1), (.004, tick(1800, .05, 4200), .5), (.085, shut(.1, 1700), .8), (.09, tick(1200, .06, 3000), .4)), .6)
