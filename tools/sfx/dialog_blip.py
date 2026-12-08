"""The dialogue's typing sound (0.202.0, retuned in 0.203.0): one soft, low "pop" for each letter of a character's line. A reusable
voice for every scene frame's talking (src/ui/talk.ts), first the opener's girlfriend.

Registered into make.py:   python3 tools/sfx/make.py 'dlg_blip_*'

0.202.0's was a narrow pulse around 1.3 to 2 kHz: bright, "high", tiring at 30 a second (Paweł). Now a rounded pop: a plain sine
that starts a little sharp and settles onto its pitch in ~12 ms (the "pop"), a faint octave over it, a soft click-free attack,
a quick fall, low-passed at 2.2 kHz. Four pitches a step or two apart (G4, A4, C5, D5: a major pentatonic, the cadence Paweł
liked), each ~50 ms. The player also detunes each a few percent. Original synthesis; nothing sampled.
"""
import numpy as np

import dsp as D
from dsp import tt, secs

FREQS = [392, 440, 523, 587]   # G4, A4, C5, D5
DUR = 0.055


def blip(f):
    t = tt(DUR)
    fr = f * (1 + 0.28 * np.exp(-t / 0.006))                          # the pop: starts a minor third sharp, lands on f in ~12 ms
    body = D.osc(fr, DUR, 'sine')
    over = D.osc(fr * 2, DUR, 'sine') * 0.12 * np.exp(-t / 0.008)     # a faint octave in the first few ms, so it is a pop and not a hum
    x = (body + over) * D.env_exp(DUR, 0.02, 0.0025)
    x = D.lp(x, 2200, 2)
    return D.fade(x, 0.002, 0.012)


def register(cue, write):
    for i, f in enumerate(FREQS):
        def make(i=i, f=f):
            D.seed(6200 + i)
            write(f'dlg_blip_{i}', blip(f), 'desk', peak_db=-3.0)
        cue(f'dlg_blip_{i}')(make)
