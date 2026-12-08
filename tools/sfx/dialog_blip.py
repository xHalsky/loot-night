"""The dialogue's typing blip (0.202.0): the soft little "pip" a 90s dating sim or a tactics RPG makes for each letter of a
character's line. A reusable voice for every scene frame's talking (src/ui/talk.ts), first the opener's girlfriend.

Registered into make.py:   python3 tools/sfx/make.py dlg_blip

Four variants a step or two apart (a major pentatonic around 1.5 kHz), each ~30 ms: a narrow pulse and a triangle one octave
under it, a hair of upward chirp at the start and a quick exponential fall, low-passed at 5 kHz so it stays soft and does not
tire at 30 a second. Original synthesis; nothing sampled. The player also detunes each one a few percent, so no two are alike.
"""
import numpy as np

import dsp as D
from dsp import tt, secs

FREQS = [1319, 1480, 1760, 1976]   # E6, F#6, A6, B6
DUR = 0.032


def blip(f):
    t = tt(DUR)
    fr = f * (1 + 0.035 * np.exp(-t / 0.004))                         # the chirp: lands on the pitch within ~10 ms
    pulse = D.osc(fr, DUR, 'square', 0.25)
    tri = D.osc(fr * 0.5, DUR, 'tri') * 0.55
    x = (pulse * 0.55 + tri) * D.env_exp(DUR, 0.011, 0.0008)
    x = D.lp(x, 5000, 2)
    return D.fade(x, 0.0005, 0.006)


def register(cue, write):
    for i, f in enumerate(FREQS):
        def make(i=i, f=f):
            D.seed(6200 + i)
            write(f'dlg_blip_{i}', blip(f), 'desk', peak_db=-3.0)
        cue(f'dlg_blip_{i}')(make)
