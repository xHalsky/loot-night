"""Her question murmur (0.264.0, claude/loot-night-her-voice.md section 4): three voiced candidates, synthesised (no samples).
A soft glottal source through nasal /m/ formants, a rising question contour. Placeholders: Pawel redoes them with his own voice.

    her_ask_0 = A "mm?"   (short, closed lips, a gentle rise: a third)
    her_ask_1 = B "hm?"   (a soft breath first, then the murmur opening slightly at the top)
    her_ask_2 = C "mm-hm?" (two notes, the second higher, like a soft "hey?"; his favourite)

Ported from the design chat's recipe: the same samples before make.py levels them (rng seed 7 for B's breath). The game plays one of the
three at random, never the same one twice in a row (src/systems/herType.ts), through the loud bus, its own MIX entry (her_ask).

Registered into make.py:   python3 tools/sfx/make.py 'her_ask_*'
"""
import numpy as np
from scipy.signal import lfilter, butter

SR = 44100


def glottal(f0):
    # band-limited pulse with a gentle spectral tilt (soft, not buzzy)
    ph = np.cumsum(f0 / SR) % 1.0
    open_q = 0.6
    g = np.where(ph < open_q, 0.5 - 0.5 * np.cos(np.pi * ph / open_q * 2), 0.0)
    g = np.diff(g, prepend=0)  # flow derivative
    b, a = butter(1, 1800 / (SR / 2))  # tilt
    return lfilter(b, a, g)


def reson(x, f, bw):
    r = np.exp(-np.pi * bw / SR)
    th = 2 * np.pi * f / SR
    a = [1, -2 * r * np.cos(th), r * r]
    return lfilter([1 - r], a, x)


def anti(x, f, bw):
    r = np.exp(-np.pi * bw / SR)
    th = 2 * np.pi * f / SR
    return lfilter([1, -2 * r * np.cos(th), r * r], [1], x)


def nasal(src, open_mouth=0.0):
    # /m/: low nasal formant, antiformant ~1 kHz; open_mouth blends toward a soft "uh"
    m = reson(src, 260, 80) * 1.0 + reson(src, 1050, 200) * 0.15 + reson(src, 2300, 300) * 0.05
    m = anti(m, 1100, 250)
    u = reson(src, 600, 110) * 0.9 + reson(src, 1200, 140) * 0.35 + reson(src, 2600, 250) * 0.08
    return m * (1 - open_mouth) + u * open_mouth


def env(n, att, rel):
    e = np.ones(n)
    a = int(att * SR)
    r = int(rel * SR)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[-r:] = np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return e


def contour(n, pts):
    t = np.linspace(0, 1, n)
    xs, ys = zip(*pts)
    return np.interp(t, xs, ys)


def vib(n, rate=5.5, depth=0.008):
    t = np.arange(n) / SR
    return 1 + depth * np.sin(2 * np.pi * rate * t) * np.clip(t / 0.15, 0, 1)


def finish(x):
    b, a = butter(2, 3200 / (SR / 2))
    x = lfilter(b, a, x)
    b, a = butter(1, 120 / (SR / 2), 'high')
    x = lfilter(b, a, x)
    return x / np.max(np.abs(x)) * 0.7


def mm_q():
    # A: "mm?" short, closed lips, a gentle rise (a third)
    n = int(0.34 * SR)
    f0 = contour(n, [(0, 262), (0.45, 262), (1, 330)]) * vib(n)
    return finish(nasal(glottal(f0)) * env(n, 0.04, 0.12))


def hm_q():
    # B: "hm?" a soft breath first, then the murmur opening slightly at the top
    rng = np.random.default_rng(7)
    n = int(0.36 * SR)
    f0 = contour(n, [(0, 247), (0.4, 250), (1, 349)]) * vib(n)
    om = contour(n, [(0, 0), (0.55, 0), (1, 0.35)])
    g = glottal(f0)
    v = nasal(g, 0) * (1 - om) + nasal(g, 1) * om
    v *= env(n, 0.05, 0.14)
    v /= np.max(np.abs(v))
    nh = int(0.08 * SR)
    h = rng.standard_normal(nh)
    h = reson(h, 700, 400) + reson(h, 1500, 500) * 0.5
    h = h / np.max(np.abs(h)) * env(nh, 0.03, 0.05) * 0.12
    out = np.zeros(nh - int(0.03 * SR) + n)
    out[:nh] += h
    out[nh - int(0.03 * SR):] += v
    return finish(out)


def mmhm_q():
    # C: "mm-hm?" two notes, the second higher, like a soft "hey?"
    parts = []
    n1 = int(0.16 * SR)
    f1 = contour(n1, [(0, 262), (1, 262)]) * vib(n1)
    parts.append(nasal(glottal(f1)) * env(n1, 0.03, 0.05))
    parts.append(np.zeros(int(0.05 * SR)))
    n2 = int(0.28 * SR)
    f2 = contour(n2, [(0, 311), (0.4, 311), (1, 392)]) * vib(n2)
    om = contour(n2, [(0, 0), (0.6, 0), (1, 0.25)])
    v = nasal(glottal(f2), 0) * (1 - om) + nasal(glottal(f2), 1) * om
    parts.append(v * env(n2, 0.03, 0.12))
    return finish(np.concatenate(parts))


def register(cue, write):
    for i, fn in enumerate((mm_q, hm_q, mmhm_q)):
        def make(i=i, fn=fn):
            write(f'her_ask_{i}', fn(), 'desk')
        cue(f'her_ask_{i}')(make)
