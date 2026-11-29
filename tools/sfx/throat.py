"""A throat for the RPG's creatures (#177): a source-filter voice, for laughs, yelps, groans and breaths.

The old formant voice (dsp.voice) sums sine harmonics weighted by three formant peaks: fine for a choir's pad, but a
creature's voice from it sounds like a toy. This one is built the way a real voice is (Klatt's synthesiser):

- the source is the glottis: one pulse of air per period (a Rosenberg-Klatt flow pulse, its open phase per period),
  with jitter (the period wanders), shimmer (each pulse's strength wanders), diplophonia (every other pulse weaker: the
  rasp of a rough throat) and a flutter (the false folds rattling); breath rides the pulses (noise louder while the
  glottis is open), and a plain [h] is noise alone;
- the tract is five resonators in series, their frequencies and bandwidths moving with the sounds (h, vowels, the nose's
  murmur), so a vowel glides into the next;
- a stop ([k]) is a closure, a burst of noise in its own band, then breath into the vowel;
- a creature is a smaller (or bigger) tract: every formant scaled by `size`.

A line is a plan: segments of (seconds, phone, voicing, breath) with options, and a pitch track. The bake goes through the
console's chain after this (aoj_sfx.psx), like every RPG cue.
"""
import numpy as np
from scipy import signal

import dsp as D
from dsp import SR

# a grown man's formants (Hz), F1 to F5 (Klatt's and Peterson & Barney's tables, rounded)
PH = {
    'a': (730, 1090, 2440, 3400, 4300),    # father
    'ae': (660, 1720, 2410, 3400, 4300),   # cat
    'e': (530, 1840, 2480, 3450, 4300),    # bet
    'i': (300, 2250, 2950, 3500, 4300),    # beet
    'ih': (400, 1920, 2560, 3450, 4300),   # bit
    'o': (590, 880, 2410, 3350, 4300),     # bought: "aww"
    'oh': (500, 900, 2450, 3350, 4300),
    'u': (330, 900, 2250, 3300, 4300),     # boot
    'uh': (640, 1190, 2390, 3400, 4300),   # but
    'n': (260, 1450, 2500, 3400, 4300),    # the murmur through the nose (mouth shut)
    'm': (260, 1050, 2350, 3300, 4300),
}
BW = (70, 95, 140, 220, 300)
NASAL_BW = (110, 320, 380, 420, 500)       # the nose damps everything above the murmur


def seg(d, ph, av=0.0, ah=0.0, **kw):
    """One segment: d seconds of phone ph, voicing av, breath ah. kw: fric=(amp, hz, q) a burst of noise in a band
    (a stop's release), nasal=True, diplo (rasp), oq (the glottis's open share: low pressed, high breathy)."""
    return dict(d=d, ph=ph, av=av, ah=ah, **kw)


def gap(d, ah=0.0, ph='uh'):
    return seg(d, ph, 0.0, ah)


def _track(plan, key, default, n):
    y = np.full(n, float(default))
    i = 0
    for s in plan:
        m = min(D.secs(s['d']), n - i)
        y[i:i + m] = s.get(key, default)
        i += m
    return y


def _smooth(x, ms):
    w = max(1, int(SR * ms / 1000))
    if w < 2:
        return x
    k = np.hanning(w + 2)[1:-1]
    k /= k.sum()
    pad = np.concatenate([np.full(w, x[0]), x, np.full(w, x[-1])])
    return np.convolve(pad, k, mode='same')[w:-w]


def _res(x, F, B, blk=32):
    """A time-varying two-pole resonator (unity gain at DC), its coefficients updated every blk samples."""
    y = np.empty_like(x)
    zi = np.zeros(2)
    for i in range(0, len(x), blk):
        f, b = float(np.mean(F[i:i + blk])), float(np.mean(B[i:i + blk]))
        f = min(f, SR * 0.45)
        r = np.exp(-np.pi * b / SR)
        a1, a2 = -2 * r * np.cos(2 * np.pi * f / SR), r * r
        y[i:i + blk], zi = signal.lfilter([1 + a1 + a2], [1, a1, a2], x[i:i + blk], zi=zi)
    return y


def say(plan, f0pts, size=1.0, jitter=0.012, shimmer=0.05, flutter=0.0, diplo=0.0, tilt=0.35, oq=0.6, seed=0,
        smooth_f=22, smooth_a=9, air=0.04):
    """Speak a plan. f0pts: [(seconds, Hz), ...]. air: breath above the tract's formants (the hiss of a real throat,
    up to the console's 11 kHz). Returns the voice at SR, peak 1."""
    rng = np.random.default_rng(seed)
    total = sum(s['d'] for s in plan)
    n = D.secs(total)
    t = np.arange(n) / SR
    # the tracks: formants, bandwidths, voicing, breath, rasp, open phase
    F = np.zeros((n, 5))
    Bw = np.zeros((n, 5))
    i = 0
    for s in plan:
        m = min(D.secs(s['d']), n - i)
        F[i:i + m] = np.array(PH[s['ph']]) * size * s.get('fs', 1.0)
        Bw[i:i + m] = np.array(NASAL_BW if s.get('nasal') or s['ph'] in ('n', 'm') else BW) * (0.85 + 0.15 * size)
        i += m
    for k in range(5):
        F[:, k] = _smooth(F[:, k], smooth_f)
        Bw[:, k] = _smooth(Bw[:, k], smooth_f)
    AV = _smooth(_track(plan, 'av', 0, n), smooth_a)
    AH = _smooth(_track(plan, 'ah', 0, n), smooth_a)
    DIP = _smooth(_track(plan, 'diplo', diplo, n), 30)
    OQ = _smooth(_track(plan, 'oq', oq, n), 30)
    # the pitch: the plan's track, a slow wander and the period-to-period jitter
    f0 = np.interp(t, [p[0] for p in f0pts], [p[1] for p in f0pts])
    wander = np.interp(t, np.linspace(0, total, max(4, int(total * 7) + 4)), rng.uniform(-1, 1, max(4, int(total * 7) + 4)))
    f0 = f0 * (1 + 0.012 * wander)
    # the glottis: one flow pulse per period
    ph = np.cumsum(f0 / SR)
    k = np.floor(ph).astype(np.int64)
    u = ph - k
    npd = int(k[-1]) + 2
    pj = 1 + jitter * rng.standard_normal(npd)          # each period a little long or short (as a phase stretch)
    shim = np.clip(1 + shimmer * rng.standard_normal(npd), 0.3, 1.8)
    odd = (np.arange(npd) % 2).astype(float)
    u = np.clip(u * pj[k], 0, 1)
    op = OQ
    x = np.where(u < op, u / op, 1.0)
    flow = np.where(u < op, 6.75 * x * x * (1 - x), 0.0)   # peak 1 at two thirds of the open phase
    flow *= shim[k] * (1 - DIP * odd[k])
    if flutter:
        flow *= 1 + flutter * np.sin(2 * np.pi * 34 * t + 2 * np.sin(2 * np.pi * 7 * t))
    src = np.diff(flow, prepend=0.0) * SR / (2 * np.pi * np.maximum(f0, 50) * 2.2)   # the flow's slope (with the lips' lift)
    if tilt:   # a softer, breathier voice loses its top
        a = np.clip(tilt, 0, 0.95)
        src = signal.lfilter([1 - a], [1, -a], src)
    noise = D.lp(D.hp(rng.standard_normal(n), 400, 2), 5000, 1) * 0.35
    breath = noise * (AH + 0.5 * AV * flow * 0.6)          # breath: free in an [h], riding the pulses in a vowel
    y = src * AV + breath
    for kf in range(5):
        y = _res(y, F[:, kf], Bw[:, kf])
    # bursts (a stop's release) in their own bands, after the tract
    i = 0
    for s in plan:
        m = min(D.secs(s['d']), n - i)
        if s.get('fric') and m > 4:
            amp, hz, q = s['fric']
            bz = D.bp(rng.standard_normal(m), hz / (1 + 0.5 / q), hz * (1 + 0.5 / q), 2)
            env = np.exp(-np.arange(m) / (m * 0.35))
            env[:min(8, m)] *= np.linspace(0, 1, min(8, m))
            y[i:i + m] += bz * env * amp * 3
        i += m
    if air:   # the breath's hiss above the formants, louder in an [h] and in a breathy vowel
        hiss = D.lp(D.hp(rng.standard_normal(n), 3800 * size, 2), 6500, 1)   # falling away above it, as breath does
        y += hiss * (AH + 0.25 * AV) * air * np.max(np.abs(y))
    y = D.hp(y, 70, 2)
    return y / (np.max(np.abs(y)) + 1e-9)


# ---------------------------------------------------------------- lines a creature says
def laugh(calls, f0a, f0b, rate_a=5.5, rate_b=3.6, vowel='a', amp_a=1.0, amp_b=0.45, h=0.045, seed=0, nasal=False,
          lilt=0.14, last_long=False, start=0.0):
    """A laugh: calls of breath then voice ("h-ah"), each rising then falling in pitch; the bout falls in pitch and
    loudness and slows down. Returns (plan, f0pts)."""
    rng = np.random.default_rng(seed)
    plan, pts, t = [], [], start
    for c in range(calls):
        q = c / max(1, calls - 1)
        per = 1 / (rate_a + (rate_b - rate_a) * q)
        f0 = (f0a + (f0b - f0a) * q) * (1 + 0.05 * rng.uniform(-1, 1))
        amp = amp_a + (amp_b - amp_a) * q
        dh = h * (0.8 + 0.4 * rng.random())
        dv = per * (0.5 + 0.1 * rng.random()) * (1.8 if last_long and c == calls - 1 else 1)
        dg = max(0.015, per - dh - dv) if not (last_long and c == calls - 1) else 0.05
        ph = 'n' if nasal else vowel
        plan += [seg(dh, vowel, 0.0, 0.6 * amp), seg(dv, ph, amp * (0.85 + 0.3 * rng.random()), 0.3 * amp, nasal=nasal), gap(dg, 0.04 * amp, vowel)]
        pts += [(t, f0 * 0.95), (t + dh, f0 * (1 + lilt * 0.4)), (t + dh + dv * 0.35, f0 * (1 + lilt)),
                (t + dh + dv, f0 * (1 - lilt * 0.8)), (t + dh + dv + dg, f0 * 0.9)]
        t += dh + dv + dg
    return plan, pts


def gasp(d=0.32, f0=760, amp=0.25):
    """Breath drawn in after a laugh: a hiss through a high tongue with a squeak of voice in it."""
    return [seg(d * 0.25, 'ih', amp * 0.4, 0.3), seg(d * 0.75, 'i', amp, 0.4)], f0
