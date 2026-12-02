#!/usr/bin/env python3
"""aoj_vault: the boss floor's music (Age of Judgment, Loot Night).
Vendored from the design chat's package (vault_package.zip, seed 1305, byte-identical output); aoj_music.py bakes it
(`python3 tools/sfx/make.py aoj_vault`) through render() below. Needs numpy, scipy and pyloudnorm; numba is optional.

The boss's heart waking. Three stems that loop together, sample-aligned:
  A  asleep    organ pedal on D, low male choir "oo", a deep bell per chord, a heartbeat on 1 and 3
  B  stirring  cellos and basses crawling in eighths (D, E flat), a half-time beat, a dragged chain
  C  waking    string tremolo, the choir opens to "ah", timpani rolls into each change, the heart on 2 and 4
and one one-shot, the drop (organ pedal, the last bell toll, the heart's last beat), played when the
boss's pack waits in the corridor, 1.5 s before Judgment.

60 BPM, 4/4, a bar is 4 s; 16 bars = a 64 s seamless loop. D Phrygian over a D pedal:
Dm | Dm | Eb | Dm | Bb | Gm | Ab | A, two bars each. No tune: the theme is Judgment's.
Withheld for Judgment: brass, crash cymbals, any melody, anything faster.

Built like the rest of AoJ's music: each instrument is made once as a short mono sample at
22,050 Hz (with a loop for its sustain, on 28-sample block boundaries), put through a 4-bit
PS1 ADPCM round trip, and a note is that sample played faster or slower with a soft
interpolation. A comb and all-pass dark hall at 22,050 Hz. A lofi master (tape wow, a little
saturation, a top roll-off; crackle on A only, since A always plays). Seeded.

    python3 vault_music.py [outdir]
writes aoj_vault_a.wav, aoj_vault_b.wav, aoj_vault_c.wav (64 s loops), aoj_vault_drop.wav,
at 44,100 Hz stereo 16-bit, and vault_report.json (levels, seams, voices).
"""
import json
import os
import sys

import numpy as np
import scipy.signal as ss
from scipy.io import wavfile

try:
    from numba import njit
except ImportError:  # runs without numba, just slower
    def njit(*a, **k):
        if a and callable(a[0]):
            return a[0]
        return lambda f: f

SR = 22050            # the console's rate; everything is made at it
OUT_SR = 44100
SEED = 1305
BPM = 60
BEAT = 60.0 / BPM
BAR = 4 * BEAT
BARS = 16
LOOP_SEC = BARS * BAR
L = int(round(LOOP_SEC * SR))       # 1,411,200 samples at 22,050
TAIL = int(14 * SR)                 # how far a note may ring past the loop's end (folded onto its start)
WET = 0.55                          # the hall's return; per-sound sends below

# the chords, two bars each (slot k starts at 8k s)
SLOTS = ['Dm', 'Dm', 'Eb', 'Dm', 'Bb', 'Gm', 'Ab', 'A']
ROOT = [38, 38, 39, 38, 34, 31, 32, 33]                     # basses (D2 .. A1); cellos an octave up
OO = {'Dm': [50, 57], 'Eb': [51, 58], 'Bb': [46, 53], 'Gm': [43, 50], 'Ab': [44, 51], 'A': [45, 52]}
AH = {'Dm': [62, 65, 69], 'Eb': [63, 67, 70], 'Bb': [62, 65, 70], 'Gm': [62, 67, 70],
      'Ab': [60, 63, 68], 'A': [61, 64, 69]}
TIMP = [38, 38, 39, 38, 46, 43, 44, 45]                     # timpani, a slot's root in its range
# the ostinato, in semitones over the root, sixteen eighths per slot
OST = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 3, 1, 0, -1]
OST_VEL = [1.0, .66, .8, .66, .9, .66, .8, .7, 1.0, .66, .8, .66, .92, .78, .72, .7]

# relative levels, LUFS of each sound alone (the stems are balanced after)
TARGET = {
    'organ': -25, 'choir_oo': -21.5, 'bell': -24, 'heart_a': -25,
    'ostinato': -20, 'kick': -24, 'snare': -23.5, 'chain': -30,
    'tremolo': -24, 'choir_ah': -21.5, 'timpani': -24, 'heart_c': -27,
}
CRACKLE_LUFS = -46
A_UNDER_FULL = 6.0     # A alone is this many dB (LUFS) under A+B+C
AB_OVER_A = 3.5        # A+B is this many dB over A
FULL_LUFS = -16.0      # where the full stack is printed; the build matches it to the Crypt in MIX

VOICES = []            # (start, end) of every voice, for the 24-voice check


def mhz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def loopf(f):
    """The nearest frequency with a whole number of cycles in the loop (so the loop is seamless)."""
    return max(1, round(f * LOOP_SEC)) / LOOP_SEC


def rng(tag):
    return np.random.default_rng([SEED] + [ord(c) for c in tag])


def sos_filter(kind, fc, x, order=2):
    sos = ss.butter(order, fc, btype=kind, fs=SR, output='sos')
    return ss.sosfilt(sos, x)


def periodic(fn, x, pre=int(4 * SR)):
    """Run a causal filter over an L-periodic signal in steady state."""
    xt = np.concatenate([x[..., -pre:], x], axis=-1)
    return fn(xt)[..., pre:]


# ---------------------------------------------------------------- the console: ADPCM, sampler

@njit(cache=False)
def _adpcm_rt(x):
    """PS1 SPU ADPCM encode and decode: 28-sample blocks, 4-bit, five predictors, shift 0..12."""
    k0s = np.array([0, 60, 115, 98, 122])
    k1s = np.array([0, 0, -52, -55, -60])
    n = len(x)
    out = np.zeros(n, np.int64)
    s1 = 0
    s2 = 0
    for b in range(n // 28):
        o = b * 28
        best_f = 0
        best_m = 1 << 40
        for f in range(5):
            m = 0
            for i in range(28):
                p1 = x[o + i - 1] if o + i - 1 >= 0 else 0
                p2 = x[o + i - 2] if o + i - 2 >= 0 else 0
                r = x[o + i] - ((p1 * k0s[f] + p2 * k1s[f]) >> 6)
                if r < 0:
                    r = -r
                if r > m:
                    m = r
            if m < best_m:
                best_m = m
                best_f = f
        k = 0
        while k < 12 and best_m > 7 * (1 << k):
            k += 1
        step = 1 << k
        k0 = k0s[best_f]
        k1 = k1s[best_f]
        for i in range(28):
            pred = (s1 * k0 + s2 * k1) >> 6
            r = x[o + i] - pred
            q = int(np.floor(r / step + 0.5))
            if q > 7:
                q = 7
            if q < -8:
                q = -8
            v = q * step + pred
            if v > 32767:
                v = 32767
            if v < -32768:
                v = -32768
            out[o + i] = v
            s2 = s1
            s1 = v
    return out


def adpcm(x):
    peak = np.max(np.abs(x)) or 1.0
    pad = (-len(x)) % 28
    xi = np.round(np.concatenate([x, np.zeros(pad)]) / peak * 29000).astype(np.int64)
    return _adpcm_rt(xi)[:len(x)].astype(np.float64) / 29000.0


class Smp:
    def __init__(self, data, base, loop=None):
        self.data, self.base, self.loop = data, base, loop


def make_sample(raw, base, loop=None, xfade=0.0):
    """loop=(start s, end s), snapped to ADPCM blocks; the end is crossfaded into what comes before
    the start so the sustain loops without a seam."""
    raw = raw / (np.max(np.abs(raw)) or 1.0)
    if loop is None:
        return Smp(np.concatenate([adpcm(raw), [0.0, 0.0]]), base)
    ls = int(loop[0] * SR) // 28 * 28
    le = int(loop[1] * SR) // 28 * 28
    raw = raw[:le].copy()
    if xfade > 0:
        X = min(int(xfade * SR), ls)
        a = np.linspace(0, 1, X)
        raw[le - X:le] = raw[le - X:le] * np.cos(a * np.pi / 2) + raw[ls - X:ls] * np.sin(a * np.pi / 2)
    d = adpcm(raw)
    return Smp(np.concatenate([d, d[ls:ls + 2]]), base, (ls, le))


def pick(bank, f):
    return min(bank, key=lambda s: abs(np.log(f / s.base)))


def play(s, f, dur, att=0.01, rel=0.15, vel=1.0, shape=None, am=None, t0=0.0):
    """A note: the sample read at f/base, linear interpolation and a soft dulling (the console's
    gaussian), an envelope. dur is the held part; the release follows it."""
    n = int((dur + rel) * SR)
    pos = np.arange(n) * (f / s.base)
    if s.loop:
        ls, le = s.loop
        m = pos >= le
        pos[m] = ls + np.mod(pos[m] - ls, le - ls)
    else:
        pos = np.minimum(pos, len(s.data) - 2)
    i = pos.astype(np.int64)
    fr = pos - i
    y = s.data[i] * (1 - fr) + s.data[i + 1] * fr
    env = np.ones(n)
    na = max(1, min(n, int(att * SR)))
    env[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    nd = min(n, int(dur * SR))
    if n > nd:
        env[nd:] *= np.cos(np.linspace(0, np.pi / 2, n - nd)) ** 2
    t = np.arange(n) / SR
    if shape is not None:
        env *= np.interp(t, [0, dur], shape)
    if am is not None:
        env *= am(t)
    VOICES.append((t0, t0 + n / SR))
    return ss.lfilter([0.62, 0.38], [1.0], y * env * vel)


def hit(s, vel=1.0, ratio=1.0, t0=0.0, maxdur=None):
    n = int((len(s.data) - 2) / ratio)
    if maxdur:
        n = min(n, int(maxdur * SR))
    pos = np.arange(n) * ratio
    i = pos.astype(np.int64)
    fr = pos - i
    VOICES.append((t0, t0 + n / SR))
    return ss.lfilter([0.62, 0.38], [1.0], (s.data[i] * (1 - fr) + s.data[i + 1] * fr) * vel)


# ---------------------------------------------------------------- the instruments' samples

def lor(f, fc, bw):
    return 1.0 / (1.0 + ((f - fc) / (bw / 2)) ** 2)


VOWEL = {  # formants of a bass "oo" (between u and o) and a tenor "ah": Hz, dB, bandwidth
    'oo': ([370, 680, 2400, 2650, 2950], [0, -15, -27, -25, -38], [90, 130, 160, 180, 180]),
    'ah': ([650, 1080, 2650, 2900, 3250], [0, -6, -7, -8, -22], [120, 140, 170, 180, 200]),
}


def slow_noise(r, n, rate=3.0):
    k = max(4, int(n / SR * rate) + 4)
    pts = r.normal(size=k)
    return np.interp(np.arange(n) / SR * rate, np.arange(k), pts)


def choir_raw(f0, vowel, r, dur=3.4, voices=8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    F, A, BW = VOWEL[vowel]
    y = np.zeros(n)
    for v in range(voices):
        det = 2 ** (r.normal(0, 9) / 1200)
        vr, vd = r.uniform(4.6, 5.6), r.uniform(0.003, 0.0055)
        fm = f0 * det * (1 + vd * np.sin(2 * np.pi * vr * t + r.uniform(0, 6.3)) + 0.0015 * slow_noise(r, n))
        ph = 2 * np.pi * np.cumsum(fm) / SR
        amp = 1 + 0.15 * slow_noise(r, n, 1.5)
        K = int(SR / 2 * 0.92 / (f0 * 1.02))
        for k in range(1, K + 1):
            fk = k * fm
            g = sum(10 ** (a / 20) * lor(fk, fc, bw) for fc, a, bw in zip(F, A, BW)) + 0.002
            y += amp * g * k ** -1.1 * np.sin(k * ph + r.uniform(0, 6.3))
    # breath through the same vowel
    nz = r.normal(size=n)
    spec = np.fft.rfft(nz)
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec *= sum(10 ** (a / 20) * lor(fr, fc, bw * 2) for fc, a, bw in zip(F, A, BW))
    y += np.fft.irfft(spec, n) * 0.04 * np.std(y) / (np.std(np.fft.irfft(spec, n)) + 1e-9)
    return y


def strings_raw(f0, r, dur=3.4, voices=5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for v in range(voices):
        det = 2 ** (r.normal(0, 8) / 1200)
        fm = f0 * det * (1 + r.uniform(0.002, 0.0035) * np.sin(2 * np.pi * r.uniform(5.0, 6.0) * t + r.uniform(0, 6.3))
                         + 0.001 * slow_noise(r, n))
        ph = 2 * np.pi * np.cumsum(fm) / SR
        K = int(SR / 2 * 0.92 / (f0 * 1.02))
        for k in range(1, K + 1):
            fk = k * f0
            body = 1 + 1.8 * lor(fk, 280, 220) + 1.2 * lor(fk, 520, 300) + 0.8 * lor(fk, 1300, 800) + 0.5 * lor(fk, 2600, 1200)
            g = k ** -0.95 * body / (1 + (fk / 3500) ** 4)
            y += g * np.sin(k * ph + r.uniform(0, 6.3))
    bow = sos_filter('bandpass', [800, 3500], r.normal(size=n)) * (1 + 0.3 * slow_noise(r, n, 8))
    y += bow * 0.05 * np.std(y) / (np.std(bow) + 1e-9)
    return y


def organ_sample(r):
    """The pedal: 16', 8', 5 1/3', 4', 2 2/3', 2' and a little mixture, exactly periodic, so its loop
    is a whole number of periods (and of ADPCM blocks)."""
    P = int(round(SR / mhz(26)))           # D1
    le = P * 28 * 2                        # whole periods, whole blocks
    nn = np.arange(le)
    harm = {1: 1.0, 2: 0.75, 3: 0.3, 4: 0.42, 5: 0.06, 6: 0.18, 8: 0.16, 10: 0.04, 12: 0.06, 16: 0.04}
    y = sum(a * np.sin(2 * np.pi * k * nn / P + r.uniform(0, 6.3)) for k, a in harm.items())
    y = y / np.max(np.abs(y))
    d = adpcm(y)
    return Smp(np.concatenate([d, d[:2]]), SR / P, (0, le))


def bell_raw(prime, r, dur=7.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    # hum, prime, tierce (the minor third), quint, nominal, and the upper partials: ratio, amp, T60
    for ratio, a, t60 in [(0.5, 1.0, 11), (1.0, 0.85, 7.5), (1.2, 0.6, 5.5), (1.5, 0.35, 3.4), (2.0, 0.7, 4.8),
                          (2.5, 0.28, 2.4), (2.66, 0.25, 2.1), (3.0, 0.2, 1.7), (4.0, 0.12, 1.1), (5.33, 0.07, 0.7)]:
        f = prime * ratio
        if f > SR / 2 * 0.9:
            continue
        beat = r.uniform(0.25, 0.9)
        dec = np.exp(-t * 6.9 / t60)
        y += a * dec * (0.6 * np.sin(2 * np.pi * (f - beat / 2) * t + r.uniform(0, 6.3))
                        + 0.4 * np.sin(2 * np.pi * (f + beat / 2) * t + r.uniform(0, 6.3)))
    strike = sos_filter('bandpass', [1500, 5000], r.normal(size=n)) * np.exp(-t / 0.012) * 0.5
    for ratio in (6.4, 7.9, 9.6):
        if prime * ratio < SR / 2 * 0.9:
            strike += 0.15 * np.sin(2 * np.pi * prime * ratio * t) * np.exp(-t / 0.08)
    y = (y + strike) * (1 - np.exp(-t / 0.003))
    y *= np.clip((dur - t) / 1.6, 0, 1) ** 2   # keyed off before the next toll: one voice
    return y


def heart_raw(r):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for t0, a, f0, f1 in [(0.0, 1.0, 64, 38), (0.27, 0.72, 72, 44)]:   # lub, dub
        m = t >= t0
        T = t[m] - t0
        f = f1 + (f0 - f1) * np.exp(-T / 0.03)
        env = (1 - np.exp(-T / 0.004)) * np.exp(-T / 0.10)
        y[m] += a * np.sin(2 * np.pi * np.cumsum(f) / SR) * env
        y[m] += a * 0.3 * sos_filter('lowpass', 240, r.normal(size=m.sum())) * np.exp(-T / 0.025)
    y = sos_filter('lowpass', 210, y)      # through the vault's stone: muffled
    y = y / np.max(np.abs(y))
    return np.tanh(2.4 * y)                # some harmonics, so it reads on small speakers


def kick_raw(r):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 44 + (125 - 44) * np.exp(-t / 0.04)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28) * (1 - np.exp(-t / 0.002))
    click = sos_filter('bandpass', [1500, 6000], r.normal(size=n)) * np.exp(-t / 0.006) * 0.3
    return np.tanh(1.8 * (body + click))


def snare_raw(r):
    """The iron snare: a snare with a struck iron layer."""
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = 172 + 30 * np.exp(-t / 0.02)
    body = 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)
    noise = 0.7 * sos_filter('bandpass', [1000, 5500], r.normal(size=n)) * np.exp(-t / 0.16)
    iron = np.zeros(n)
    for f, a, tau in [(331, .45, .45), (788, .55, .35), (1307, .45, .28), (1866, .35, .2), (2581, .25, .15), (3377, .15, .1)]:
        iron += a * np.sin(2 * np.pi * f * t + r.uniform(0, 6.3)) * np.exp(-t / tau)
    y = (body + noise + 0.5 * iron) * (1 - np.exp(-t / 0.0015))
    return np.tanh(1.4 * y)


def chain_raw(r):
    T = 0.75
    n = int((T + 0.35) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ti in np.sort(r.beta(1.6, 1.3, size=r.integers(13, 19)) * T):
        a = r.uniform(0.3, 1.0) * (0.6 + 0.4 * np.sin(np.pi * ti / T))
        m = (t >= ti) & (t < ti + 0.15)
        T2 = t[m] - ti
        for f, tau in zip(r.uniform(1100, 3800, 3), r.uniform(0.012, 0.045, 3)):
            y[m] += a * np.sin(2 * np.pi * f * T2) * np.exp(-T2 / tau)
    y += 0.12 * sos_filter('bandpass', [700, 2600], r.normal(size=n)) * np.sin(np.pi * np.clip(t / T, 0, 1)) ** 0.8 * 3
    m = t >= T
    T3 = t[m] - T
    y[m] += 0.9 * np.sin(2 * np.pi * 85 * T3) * np.exp(-T3 / 0.06)   # it lands on stone
    return y


def timpani_raw(f0, r):
    n = int(3.0 * SR)
    t = np.arange(n) / SR
    glide = 1 + 0.02 * np.exp(-t / 0.05)
    y = np.zeros(n)
    for ratio, a, tau in [(1, 1, 0.55), (1.5, .55, .35), (1.98, .35, .25), (2.44, .2, .18), (2.94, .12, .12)]:
        y += a * np.sin(2 * np.pi * np.cumsum(f0 * ratio * glide) / SR + r.uniform(0, 6.3)) * np.exp(-t / tau)
    y += 0.4 * sos_filter('lowpass', 800, r.normal(size=n)) * np.exp(-t / 0.02)
    return y * (1 - np.exp(-t / 0.002))


def build_samples():
    print('making samples (ADPCM)...', flush=True)
    S = {}
    S['organ'] = organ_sample(rng('organ'))
    S['oo'] = [make_sample(choir_raw(mhz(m), 'oo', rng(f'oo{m}')), mhz(m), (0.9, 3.3), 0.7) for m in (45, 52)]
    S['ah'] = [make_sample(choir_raw(mhz(m), 'ah', rng(f'ah{m}')), mhz(m), (0.9, 3.3), 0.7) for m in (65,)]
    S['str'] = [make_sample(strings_raw(mhz(m), rng(f'str{m}')), mhz(m), (0.8, 3.3), 0.6) for m in (33, 43, 53)]
    S['bell'] = make_sample(bell_raw(mhz(38), rng('bell')), 1.0)
    S['heart'] = make_sample(heart_raw(rng('heart')), 1.0)
    S['kick'] = make_sample(kick_raw(rng('kick')), 1.0)
    S['snare'] = make_sample(snare_raw(rng('snare')), 1.0)
    S['chain'] = make_sample(chain_raw(rng('chain')), 1.0)
    S['timp'] = [make_sample(timpani_raw(mhz(m), rng(f'timp{m}')), mhz(m)) for m in (38, 44)]
    return S


# ---------------------------------------------------------------- the hall

@njit(cache=False)
def _hall(x, combs, gs, damp, aps, apg):
    n = len(x)
    out = np.zeros(n)
    for c in range(len(combs)):
        D = combs[c]
        g = gs[c]
        buf = np.zeros(D)
        idx = 0
        z = 0.0
        for i in range(n):
            yd = buf[idx]
            z = yd * (1 - damp) + z * damp
            buf[idx] = x[i] + g * z
            idx += 1
            if idx >= D:
                idx = 0
            out[i] += yd
    for a in range(len(aps)):
        D = aps[a]
        buf = np.zeros(D)
        idx = 0
        y = np.zeros(n)
        for i in range(n):
            bo = buf[idx]
            y[i] = -out[i] + bo
            buf[idx] = out[i] + bo * apg
            idx += 1
            if idx >= D:
                idx = 0
        out = y
    return out


def hall_ir(rt60=3.4, seconds=8.0):
    """A long dark hall: eight damped combs into four all-passes, run at 22,050 Hz, stereo by offset."""
    n = int(seconds * SR)
    imp = np.zeros(n)
    imp[int(0.028 * SR)] = 1.0            # pre-delay
    base = np.array([1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) * 0.5 * 1.55
    ir = []
    for spread in (0, 12):
        combs = (base + spread).astype(np.int64)
        gs = 10 ** (-3 * combs / (rt60 * SR))
        aps = (np.array([556, 441, 341, 225]) * 0.5 + spread).astype(np.int64)
        y = _hall(imp, combs, gs, 0.42, aps, 0.5)
        y = sos_filter('lowpass', 3600, y)
        y = sos_filter('highpass', 110, y)
        ir.append(y / np.sqrt(np.sum(y ** 2)))
    return np.array(ir)


# ---------------------------------------------------------------- buses, stems, master

class Bus:
    def __init__(self, n):
        self.dry = np.zeros((2, n))
        self.send = np.zeros(n)

    def add(self, y, t0, pan=0.0, gain=1.0, send=0.3):
        i0 = int(round(t0 * SR))
        y = y[:max(0, self.dry.shape[1] - i0)] * gain
        th = (pan + 1) * np.pi / 4
        self.dry[0, i0:i0 + len(y)] += y * np.cos(th) * np.sqrt(2)
        self.dry[1, i0:i0 + len(y)] += y * np.sin(th) * np.sqrt(2)
        self.send[i0:i0 + len(y)] += y * send


def fold(x):
    out = x[..., :L].copy()
    out[..., :x.shape[-1] - L] += x[..., L:]
    return out


def finish_periodic(bus, IRF):
    dry = fold(bus.dry)
    send = fold(bus.send)
    S = np.fft.rfft(send)
    wet = np.stack([np.fft.irfft(S * IRF[c], L) for c in (0, 1)])
    return dry + WET * wet


def lufs(x, rate=SR):
    import pyloudnorm as pyln
    return pyln.Meter(rate).integrated_loudness(np.ascontiguousarray(x.T))


def master(x, periodic_loop=True, crackle=0.0):
    """The lofi master: lows cleaned, a top roll-off, a little tape saturation, wow and flutter."""
    def filt(z):
        z = sos_filter('highpass', 30, z)
        return sos_filter('lowpass', 6800, z)
    x = periodic(filt, x) if periodic_loop else filt(x)
    pk = np.max(np.abs(x)) or 1.0
    x = np.tanh(1.3 * x / pk) / np.tanh(1.3) * pk
    n = x.shape[-1]
    t = np.arange(n) / SR
    fw, ff = (loopf(0.31), loopf(6.1)) if periodic_loop else (0.31, 6.1)
    pos = np.arange(n) + SR * (0.0022 * np.sin(2 * np.pi * fw * t) + 0.00012 * np.sin(2 * np.pi * ff * t + 1.0))
    i = np.floor(pos).astype(np.int64)
    fr = pos - i
    if periodic_loop:
        i0, i1 = np.mod(i, n), np.mod(i + 1, n)
    else:
        i0, i1 = np.clip(i, 0, n - 1), np.clip(i + 1, 0, n - 1)
    x = x[:, i0] * (1 - fr) + x[:, i1] * fr
    if crackle:
        r = rng('crackle')
        c = np.zeros(n)
        k = r.poisson(6 * n / SR)
        c[r.integers(0, n, k)] = r.exponential(1.0, k) * r.choice([-1, 1], k)
        c = periodic(lambda z: sos_filter('highpass', 1200, z), c)
        hiss = periodic(lambda z: sos_filter('lowpass', 5000, z), r.normal(size=n)) * 0.05
        cr = np.stack([c + hiss, np.roll(c, 37) + hiss])
        x = x + cr * crackle
    return x


def to_out(x, periodic_loop=True):
    if periodic_loop:
        return np.stack([ss.resample(c, x.shape[-1] * OUT_SR // SR) for c in x])
    return np.stack([ss.resample_poly(c, OUT_SR // SR, 1) for c in x])


# ---------------------------------------------------------------- the score

def score(S):
    """Each sound as (stem, name, bus) on its own bus, so each can be levelled."""
    n = L + TAIL
    B = {}

    def bus(name):
        B[name] = Bus(n)
        return B[name]

    slot_t = [8.0 * k for k in range(8)]

    # A: asleep
    b = bus('organ')
    for m, depth, ph in ((26, 0.06, 0.0), (38, 0.09, 1.7)):
        f = loopf(mhz(26)) * (2 if m == 38 else 1)
        trem = loopf(4.3)
        y = play(S['organ'], f, LOOP_SEC, att=0.0, rel=0.0,
                 am=lambda t, d=depth, p=ph: 1 + d * np.sin(2 * np.pi * trem * t + p), t0=0)
        b.add(y, 0, pan=0.0, send=0.5)
    b = bus('choir_oo')
    for k, t0 in enumerate(slot_t):
        for j, m in enumerate(OO[SLOTS[k]]):
            y = play(pick(S['oo'], mhz(m)), mhz(m), 8.0 - 1.3, att=2.2, rel=1.3, vel=1.0 if j == 0 else 0.85,
                     shape=(0.8, 1.0), t0=t0)
            b.add(y, t0, pan=(-0.3, 0.3)[j], send=0.75)
    b = bus('bell')
    for k, t0 in enumerate(slot_t):
        b.add(hit(S['bell'], vel=1.0 if k % 2 == 0 else 0.85, t0=t0), t0, pan=0.08, send=0.85)
    b = bus('heart_a')
    for bar in range(BARS):
        for beat, v in ((0, 1.0), (2, 0.8)):
            t0 = bar * BAR + beat * BEAT
            b.add(hit(S['heart'], vel=v, t0=t0), t0, send=0.15)

    # B: stirring
    rb = rng('ostinato')
    b = bus('ostinato')
    for k, t0 in enumerate(slot_t):
        for e in range(16):
            te = t0 + e * BEAT / 2
            v = OST_VEL[e] * (1 + rb.normal(0, 0.04))
            for oct_, pan, g in ((0, 0.15, 1.0), (12, -0.3, 0.85)):        # basses, cellos
                m = ROOT[k] + OST[e] + oct_
                am = lambda t: 1 + 0.25 * np.exp(-t / 0.08)                  # a marcato bite
                y = play(pick(S['str'], mhz(m)), mhz(m), 0.36, att=0.022, rel=0.13, vel=v * g, am=am, t0=te)
                b.add(y, te, pan=pan, send=0.32)
    rk = rng('kit')
    b = bus('kick')
    for bar in range(BARS):
        t0 = bar * BAR
        b.add(hit(S['kick'], vel=1.0, t0=t0), t0, send=0.12)
        if bar % 2 == 1:
            b.add(hit(S['kick'], vel=0.55, t0=t0 + 1.5), t0 + 1.5, send=0.12)
    b = bus('snare')
    for bar in range(BARS):
        t0 = bar * BAR + 2 * BEAT
        b.add(hit(S['snare'], vel=1.0 if bar % 2 == 0 else 0.9, ratio=rk.uniform(0.985, 1.01), t0=t0), t0, send=0.9)
    b = bus('chain')
    for bar in range(1, BARS, 2):
        t0 = bar * BAR + 3.5 * BEAT
        b.add(hit(S['chain'], vel=1.0, ratio=rk.uniform(0.95, 1.03), t0=t0), t0, pan=0.3, send=0.6)

    # C: waking
    rt = rng('tremolo')
    b = bus('tremolo')
    for k, t0 in enumerate(slot_t):
        for j, m in enumerate(AH[SLOTS[k]]):
            m -= 12
            rate, ph = rt.uniform(10.5, 12.5), rt.uniform(0, 6.3)
            am = lambda t, r_=rate, p=ph: 0.55 + 0.45 * np.abs(np.sin(np.pi * r_ * t + p)) ** 0.6
            y = play(pick(S['str'], mhz(m)), mhz(m), 8.0 - 0.6, att=1.2, rel=0.6, vel=1.0, shape=(0.55, 1.0), am=am, t0=t0)
            b.add(y, t0, pan=(-0.45, 0.0, 0.45)[j], send=0.5)
    b = bus('choir_ah')
    for k, t0 in enumerate(slot_t):
        for j, m in enumerate(AH[SLOTS[k]]):
            y = play(pick(S['ah'], mhz(m)), mhz(m), 8.0 - 1.0, att=1.8, rel=1.0, vel=(1.0, 0.8, 0.9)[j], shape=(0.7, 1.0), t0=t0)
            b.add(y, t0, pan=(-0.25, 0.25, 0.0)[j], send=0.75)
    b = bus('timpani')
    rr = rng('roll')
    for k, t0 in enumerate(slot_t):
        m = TIMP[(k + 1) % 8]
        s = pick(S['timp'], mhz(m))
        ratio = mhz(m) / s.base
        t = t0 + 6.0
        while t < t0 + 7.95:                                    # the roll: beats 3 and 4 of the slot's 2nd bar
            x = (t - (t0 + 6.0)) / 2.0
            v = 0.1 + 0.8 * x ** 1.6
            y = hit(s, vel=v * rr.uniform(0.85, 1.0), ratio=ratio, t0=t, maxdur=0.22)
            y = y * np.cos(np.linspace(0, np.pi / 2, len(y))) ** 0.5   # a stroke is cut by the next ones (3 voices)
            b.add(y, t, pan=0.2, send=0.5)
            t += 1 / 14 + rr.normal(0, 0.006)
        t8 = t0 + 8.0                                           # into the change (the last one folds onto bar 1)
        b.add(hit(s, vel=1.0, ratio=ratio, t0=t8), t8, pan=0.2, send=0.55)
    b = bus('heart_c')
    for bar in range(BARS):
        for beat in (1, 3):
            t0 = bar * BAR + beat * BEAT
            b.add(hit(S['heart'], vel=0.85, t0=t0), t0, send=0.15)
    return B


STEMS = {'a': ['organ', 'choir_oo', 'bell', 'heart_a'],
         'b': ['ostinato', 'kick', 'snare', 'chain'],
         'c': ['tremolo', 'choir_ah', 'timpani', 'heart_c']}


def drop(S, IR):
    """The drop: on the beat the stems cut, the heart's last beat, the last deep toll, the organ pedal
    swelling for 1.5 s and dying into the hall. Judgment starts 1.5 s in."""
    n = int(9.0 * SR)
    b = Bus(n)
    for m, g in ((26, 1.0), (38, 0.8)):
        f = mhz(26) * (2 if m == 38 else 1)
        b.add(play(S['organ'], f, 1.6, att=0.35, rel=3.2, vel=g), 0, send=0.6)
    b.add(hit(S['bell'], vel=1.15), 0, pan=0.08, send=0.9)
    b.add(hit(S['heart'], vel=1.05), 0, send=0.15)
    wet = np.stack([ss.fftconvolve(b.send, IR[c])[:n] for c in (0, 1)])
    return b.dry + WET * wet


def render():
    """The stems and the drop as float arrays at 44,100 Hz, shape (2, n), plus the report. Seeded: the same every time."""
    S = build_samples()
    print('the hall...', flush=True)
    IR = hall_ir()
    IRF = [np.fft.rfft(np.pad(IR[c], (0, L - IR.shape[1]))) for c in (0, 1)]
    print('the score...', flush=True)
    B = score(S)
    global N_LOOP_VOICES
    N_LOOP_VOICES = len(VOICES)
    parts, report = {}, {'elements': {}}
    for name, bus_ in B.items():
        x = finish_periodic(bus_, IRF)
        g = 10 ** ((TARGET[name] - lufs(x)) / 20)
        parts[name] = x * g
        report['elements'][name] = {'gain_db': round(20 * np.log10(g), 1)}
    stems = {k: sum(parts[p] for p in v) for k, v in STEMS.items()}
    print('master...', flush=True)
    stems['a'] = master(stems['a'], crackle=0.0)
    stems['b'] = master(stems['b'])
    stems['c'] = master(stems['c'])
    # crackle on A only, at a fixed level
    cr = master(np.zeros_like(stems['a']), crackle=1.0)
    stems['a'] = stems['a'] + cr * 10 ** ((CRACKLE_LUFS - lufs(cr)) / 20)

    # balance: A+B sits AB_OVER_A over A; A+B+C sits A_UNDER_FULL over A
    la = lufs(stems['a'])

    def solve(base, add, target):
        lo, hi = -40.0, 20.0
        for _ in range(40):
            mid = (lo + hi) / 2
            if lufs(base + add * 10 ** (mid / 20)) < target:
                lo = mid
            else:
                hi = mid
        return 10 ** (mid / 20)
    stems['b'] *= solve(stems['a'], stems['b'], la + AB_OVER_A)
    stems['c'] *= solve(stems['a'] + stems['b'], stems['c'], la + A_UNDER_FULL)
    full = stems['a'] + stems['b'] + stems['c']
    g = 10 ** ((FULL_LUFS - lufs(full)) / 20)
    stems = {k: v * g for k, v in stems.items()}

    print('to 44.1 kHz...', flush=True)
    outs = {k: to_out(v) for k, v in stems.items()}
    dr = drop(S, IR)
    dr = master(dr, periodic_loop=False)
    # the drop's bell and pedal sit at A's level at the moment of the cut, a touch over
    dr *= g * 10 ** ((lufs(stems['a']) + 1.0 - lufs(dr * g)) / 20)
    outs['drop'] = to_out(dr, periodic_loop=False)

    full = outs['a'] + outs['b'] + outs['c']
    peak = np.max(np.abs(ss.resample_poly(full, 4, 1, axis=-1)))
    if peak > 10 ** (-1 / 20):     # keep the full stack's true peak under -1 dBFS
        k = 10 ** (-1 / 20) / peak
        outs = {kk: v * k for kk, v in outs.items()}
    lu = lambda x: round(lufs(x, OUT_SR), 1)
    report['loop'] = {'bpm': BPM, 'bars': BARS, 'seconds': LOOP_SEC, 'samples_44100': int(L * OUT_SR // SR)}
    report['lufs'] = {'A': lu(outs['a']), 'A+B': lu(outs['a'] + outs['b']), 'A+B+C': lu(outs['a'] + outs['b'] + outs['c']),
                      'B': lu(outs['b']), 'C': lu(outs['c']), 'drop': lu(outs['drop'])}
    fl = outs['a'] + outs['b'] + outs['c']
    report['peak_dbfs'] = {k: round(20 * np.log10(np.max(np.abs(v)) + 1e-12), 1) for k, v in outs.items()}
    report['peak_dbfs']['A+B+C'] = round(20 * np.log10(np.max(np.abs(fl))), 1)
    # seam: the step across the loop point vs the loop's typical steps
    seams = {}
    for k in 'abc':
        v = outs[k]
        d = np.abs(np.diff(v, axis=-1))
        across = np.max(np.abs(v[:, 0] - v[:, -1]))
        seams[k] = {'step_across': round(float(across), 5), 'p99_step': round(float(np.percentile(d, 99)), 5)}
    report['seam'] = seams
    grid = np.zeros(int(LOOP_SEC * 20))
    for s0, e0 in VOICES[:N_LOOP_VOICES]:
        i0 = int(round(s0 * 20))
        i1 = i0 + max(1, int(round(min(e0 - s0, LOOP_SEC) * 20)))
        idx = np.arange(i0, i1) % len(grid)          # half-open: a note ending as the next starts is one voice
        grid[idx] += 1
    report['max_voices'] = int(grid.max())
    return outs, report


def main(out):
    os.makedirs(out, exist_ok=True)
    outs, report = render()
    for k, v in outs.items():
        name = f'aoj_vault_{k}.wav'
        wavfile.write(os.path.join(out, name), OUT_SR, np.round(np.clip(v.T, -1, 1) * 32767).astype(np.int16))
    with open(os.path.join(out, 'vault_report.json'), 'w') as f:
        json.dump(report, f, indent=1)
    print(json.dumps(report, indent=1))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'out')
