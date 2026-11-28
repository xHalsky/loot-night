"""Excel's music (#164, #168): mall wave, almost elevator music, quietly in the background while Excel is in front
(the RPG is muted then). Registered into make.py:

    python3 tools/sfx/make.py mus_excel

The PC's own sound, so none of the console's chain. Paweł on the first take (an 80s corporate funk at 112 BPM): way
slower, very light on drums, synthy, mall wave, almost elevator music; something to be in the background while you do
office work. So: Eb major, 72 BPM, 24 bars of slow major-seventh and ninth chords. A wide string pad and a soft FM
electric piano, a DX-style vibraphone carrying the tune with a slow tremolo, a breathy synth flute in the middle, a
round soft bass; the drums a whisper (a soft kick, a cross-stick, a shaker). All of it in a big bright hall like a mall
atrium, chorused, with a warm tape master (a little wow and flutter, a soft top). Original music.

An exact loop like the RPG's music: rendered twice, the second pass kept, so the echoes and the hall over the loop's
end ring into its start. The file carries LOOP_PAD of wrap-around on both sides; LOOP_SEC in src/data/sounds.ts holds
LENGTH.
"""
import os
import subprocess
import tempfile

import numpy as np
from scipy import signal
from scipy.io import wavfile

import dsp as D
from dsp import SR

BPM, BARS = 72, 24
SPB = 60.0 / BPM
LENGTH = BARS * 4 * SPB   # = LOOP_SEC (80 s)
OUT_SR, OUT_BR = 32000, '48k'   # the PC's sound (the desk's rate), in stereo
tt = D.tt   # the same sample count as D.white(d)


def nf(name):
    """'C4' -> Hz (sharps or flats)."""
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    k = names[name[0]]
    i = 1
    while i < len(name) and name[i] in '#b':
        k += 1 if name[i] == '#' else -1
        i += 1
    return 440.0 * 2 ** ((k + 12 * (int(name[i:]) + 1) - 69) / 12)


tt = D.tt   # the same sample count as D.white(d)


def saw(f, t, fmax=15000):
    """A band-limited saw (additive)."""
    y = np.zeros_like(t)
    for k in range(1, max(1, int(fmax / f)) + 1):
        y += np.sin(2 * np.pi * k * f * t) / k
    return y * 0.55


def square(f, t, fmax=15000):
    y = np.zeros_like(t)
    for k in range(1, max(1, int(fmax / f)) + 1, 2):
        y += np.sin(2 * np.pi * k * f * t) / k
    return y * 0.7


def adsr(n, a, d, s, r, hold):
    """Attack, decay to sustain s, hold until `hold` s, release r (all in seconds; n samples)."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip(1 - (t - hold) / max(r, 1e-4), 0, 1)
    return e * np.where(t > hold, rel, 1)


# ---------------------------------------------------------------- the instruments
def epiano(f, dur, vel):
    """A DX-style electric piano: a 1:1 pair for the body, a 1:14 pair for the tine's ding."""
    d = dur + 0.6
    t = tt(d)
    i1 = (1.6 * vel) * np.exp(-t / 0.4) + 0.25
    body = np.sin(2 * np.pi * f * t + i1 * np.sin(2 * np.pi * f * t))
    tine = np.sin(2 * np.pi * f * t + (1.8 * vel) * np.exp(-t / 0.014) * np.sin(2 * np.pi * 14 * f * t))
    dec = 1.6 * (261.6 / f) ** 0.4
    amp = adsr(len(t), 0.002, dec, 0.0, 0.3, dur) * np.exp(-t / (dec * 2.5))
    return (body * 0.65 + tine * 0.7) * amp * vel


def fmbass(f, dur, vel, pop=False):
    """The slap bass: thumb (a round FM pluck) or pop (an octave up, brighter, with a snap)."""
    d = dur + 0.06
    t = tt(d)
    idx = (3.2 if pop else 2.3) * vel * np.exp(-t / (0.06 if pop else 0.1)) + 0.45
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * 0.8 + np.sin(2 * np.pi * f * t) * 0.22
    amp = adsr(len(t), 0.0015, 0.5, 0.35, 0.04, dur) * np.exp(-t / 0.9)
    y = y * amp
    if pop:
        y[:D.secs(0.004)] += D.bp(D.white(0.004), 2000, 6000) * 0.6
    return D.hp(D.lp(y, 3200), 40) * vel


_KS = {}


def pad(f, dur, vel):
    """A string pad: two detuned saws, slow, open on top (the atrium's shimmer)."""
    d = dur + 0.9
    t = tt(d)
    y = (saw(f * 2 ** (-6 / 1200), t, 6000) + saw(f * 2 ** (6 / 1200), t, 6000)) / 2
    return D.lp(y, 5500, 1) * adsr(len(t), 0.45, 0.6, 0.85, 0.8, dur) * vel


def vibes(f, dur, vel):
    """A DX-style vibraphone: a 1:4 FM pair for the bar's metal, a sine for its body, the motor's slow tremolo."""
    d = dur + 1.6
    t = tt(d)
    idx = 1.1 * vel * np.exp(-t / 0.25) + 0.15
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * 4 * f * t)) * 0.6 + np.sin(2 * np.pi * f * t) * 0.5
    trem = 1 - 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * 4.2 * t))
    amp = np.minimum(1, t / 0.003) * np.exp(-t / 1.6) * np.clip(1 - (t - dur - 0.9) / 0.7, 0, 1)
    return y * amp * trem * vel


def flute(f, dur, vel):
    """A soft synth flute: a sine with a little second harmonic, breath on the attack, vibrato that grows in."""
    d = dur + 0.4
    t = tt(d)
    vib = 2 ** ((14 * np.clip((t - 0.35) / 0.5, 0, 1) * np.sin(2 * np.pi * 4.8 * t)) / 1200)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    breath = D.bp(D.white(d), f * 1.5, min(f * 4, 9000)) * (0.25 * np.exp(-t / 0.12) + 0.05)
    return (y + breath) * adsr(len(t), 0.09, 0.4, 0.85, 0.35, dur) * vel


def softbass(f, dur, vel):
    """A round soft bass (a fretless's warmth): a sine with a touch of FM on the attack."""
    d = dur + 0.15
    t = tt(d)
    idx = 0.8 * np.exp(-t / 0.06) + 0.1
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    return D.hp(D.lp(y, 1200), 35) * adsr(len(t), 0.02, 0.6, 0.7, 0.12, dur) * vel


# ---------------------------------------------------------------- the drums: a whisper
def _kick():
    t = tt(0.5)
    f = 50 + 30 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * np.minimum(1, t / 0.004)


def _rim():
    t = tt(0.12)
    return D.bp(D.white(0.12), 1500, 5000) * np.exp(-t / 0.01) * 0.6 + np.sin(2 * np.pi * 760 * t) * np.exp(-t / 0.018) * 0.5


def _shaker():
    t = tt(0.14)
    return D.bp(D.white(0.14), 4000, 10000) * np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.045)


# ---------------------------------------------------------------- the song
CH = {   # voicings (rootless, the piano's middle) and roots
    'Ebmaj9': (['G3', 'Bb3', 'D4', 'F4'], 'Eb2'), 'Cm9': (['Bb3', 'D4', 'Eb4', 'G4'], 'C2'), 'Abmaj9': (['C4', 'Eb4', 'G4', 'Bb4'], 'Ab1'),
    'Bb13sus': (['Ab3', 'C4', 'Eb4', 'G4'], 'Bb1'), 'Gm7': (['F3', 'Bb3', 'D4', 'G4'], 'G1'), 'Bb7sus': (['Ab3', 'Eb4', 'F4'], 'Bb1'),
    'Bb7': (['Ab3', 'D4', 'F4'], 'Bb1'), 'Fm9': (['Ab3', 'C4', 'Eb4', 'G4'], 'F1'), 'Bb13': (['Ab3', 'D4', 'G4'], 'Bb1'),
    'Abmaj7': (['G3', 'C4', 'Eb4'], 'Ab1'), 'Abm6': (['B3', 'Eb4', 'F4'], 'Ab1'),
}
FORM = (['Ebmaj9', 'Cm9', 'Abmaj9', 'Bb13sus', 'Ebmaj9', 'Gm7', 'Abmaj9', ('Bb7sus', 'Bb7')] +   # A: the vibraphone 0-7
        ['Fm9', 'Bb13', 'Ebmaj9', 'Cm9', 'Fm9', 'Bb13', 'Abmaj7', 'Abm6'] +                    # B: the flute 8-15
        ['Ebmaj9', 'Abmaj9', 'Ebmaj9', 'Abmaj9', 'Cm9', 'Fm9', 'Abmaj9', 'Bb13sus'])             # C: the float, then home 16-23
A_, B_, C_ = range(0, 8), range(8, 16), range(16, 24)
MEL_VIBES = [   # (bar, beat, note, beats): A and C
    (0, 0, 'G5', 1.5), (0, 1.5, 'F5', 0.5), (0, 2, 'D5', 2), (1, 0, 'Eb5', 1), (1, 1, 'D5', 1), (1, 2, 'Bb4', 2),
    (2, 0, 'C5', 1.5), (2, 1.5, 'Eb5', 0.5), (2, 2, 'G5', 2), (3, 0, 'F5', 3), (3, 3, 'Eb5', 1),
    (4, 0, 'G5', 1), (4, 1, 'Bb5', 1), (4, 2, 'D6', 1.5), (4, 3.5, 'C6', 0.5), (5, 0, 'Bb5', 2), (5, 2, 'F5', 2),
    (6, 0, 'G5', 1), (6, 1, 'Eb5', 1), (6, 2, 'C5', 1), (6, 3, 'Eb5', 1), (7, 0, 'F5', 2), (7, 2, 'D5', 2),
    (16, 0, 'Bb5', 2), (16, 2, 'G5', 2), (17, 0, 'C6', 2), (17, 2, 'G5', 2), (18, 0, 'Bb5', 1), (18, 1, 'F5', 1), (18, 2, 'D5', 2),
    (19, 0, 'Eb5', 4), (20, 0, 'D5', 1), (20, 1, 'Eb5', 1), (20, 2, 'G5', 2), (21, 0, 'Ab5', 2), (21, 2, 'G5', 1), (21, 3, 'F5', 1),
    (22, 0, 'Eb5', 2), (22, 2, 'C5', 2), (23, 0, 'D5', 2), (23, 2, 'F5', 2)]
MEL_FLUTE = [   # B
    (8, 0, 'C5', 2), (8, 2, 'Eb5', 1), (8, 3, 'G5', 1), (9, 0, 'F5', 3), (9, 3, 'D5', 1),
    (10, 0, 'Eb5', 1.5), (10, 1.5, 'F5', 0.5), (10, 2, 'G5', 2), (11, 0, 'Bb4', 4),
    (12, 0, 'Ab5', 2), (12, 2, 'G5', 1), (12, 3, 'F5', 1), (13, 0, 'G5', 2), (13, 2, 'D5', 2),
    (14, 0, 'Eb5', 2), (14, 2, 'C5', 2), (15, 0, 'B4', 2), (15, 2, 'Eb5', 2)]
SWING = 0.0   # straight: muzak doesn't swing


class Tl:
    """Stereo buses on a timeline two loops long (+ tail); every note goes in both passes."""
    def __init__(self):
        self.n = int((2 * LENGTH + 5) * SR)
        self.bus = {}

    def at(self, bar, beat, human=0.0):
        step = beat * 4
        sw = SWING if abs(step - round(step)) < 1e-6 and int(round(step)) % 2 == 1 else 0.0
        return max(0.0, (bar * 4 + beat + sw) * SPB + (D.rng.uniform(-human, human) if human else 0.0))

    def put(self, bus, x, t, gain=1.0, pan=0.0):
        b = self.bus.setdefault(bus, np.zeros((self.n, 2)))
        lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for p in (0, 1):
            i = int((t + p * LENGTH) * SR)
            m = min(len(x), self.n - i)
            if m > 0:
                b[i:i + m, 0] += x[:m] * gain * lg
                b[i:i + m, 1] += x[:m] * gain * rg


def chords_of(bar):
    c = FORM[bar]
    return [(c, 0, 4)] if isinstance(c, str) else [(c[0], 0, 2), (c[1], 2, 2)]


def compose(tl):
    D.seed(64000)
    K, RM, SH = _kick(), _rim(), _shaker()
    for bar in range(BARS):
        float_ = 16 <= bar < 20   # the float: no kick or rim, the shaker alone
        # the drums, barely there
        if not float_:
            tl.put('drums', K, tl.at(bar, 0, 0.004), 0.9)
            tl.put('drums', K, tl.at(bar, 2.5, 0.004), 0.55)
            for b in (1, 3):
                tl.put('drums', RM, tl.at(bar, b, 0.004), 0.5, -0.2)
        for e in range(8):
            tl.put('drums', SH, tl.at(bar, e / 2, 0.006), 0.4 if e % 2 else 0.25, 0.35)
        for ch, b0, beats in chords_of(bar):
            vo, root = CH[ch]
            r = nf(root)
            fs = [nf(x) for x in vo]
            # the pad, the whole chord, wide
            for k, f in enumerate(fs):
                tl.put('pad', pad(f, beats * SPB, 0.45), tl.at(bar, b0), 1.0, -0.5 + 1.0 * k / max(1, len(fs) - 1))
            # the piano: the chord rolled gently on the one, touched again on three (not in the float)
            hits = [(b0, beats * 0.48, 0.42)] + ([(b0 + 2, 1.9, 0.3)] if beats == 4 and not float_ else [])
            for hb, hd, hv in hits:
                for k, f in enumerate(fs):
                    tl.put('ep', epiano(f, hd * SPB, hv), tl.at(bar, hb, 0.004) + 0.018 * k, 0.3, -0.3 + 0.2 * k)
            # the bass: the root, a fifth to lean on, the root again
            if beats == 4:
                for b, semi, dur, v in ((0, 0, 1.8, 0.9), (2.5, 7, 0.45, 0.55), (3, 0, 0.9, 0.7)):
                    tl.put('bass', softbass(r * 2 ** (semi / 12), dur * SPB, v), tl.at(bar, b, 0.004))
            else:
                tl.put('bass', softbass(r, beats * 0.9 * SPB, 0.85), tl.at(bar, b0, 0.004))
            # in the float the vibraphone also turns the chord over, high and soft
            if float_:
                for e in range(4):
                    tl.put('vib', vibes(fs[[0, 2, 1, 3][e] % len(fs)] * 2, 1.0 * SPB, 0.22), tl.at(bar, e, 0.006), 1.0, 0.3)
    for bar, beat, nt, beats in MEL_VIBES:
        tl.put('vib', vibes(nf(nt), beats * SPB, 0.7), tl.at(bar, beat, 0.006), 1.0, 0.1)
    for bar, beat, nt, beats in MEL_FLUTE:
        tl.put('flute', flute(nf(nt), beats * SPB * 0.95, 0.6), tl.at(bar, beat, 0.008), 1.0, 0.05)


# ---------------------------------------------------------------- effects and the master
def chorus(x, rate=0.7, depth=0.0022, base=0.011):
    n = len(x)
    t = np.arange(n) / SR
    out = np.zeros_like(x)
    for c, ph in ((0, 0.0), (1, np.pi / 2)):
        d = (base + depth * np.sin(2 * np.pi * rate * t + ph)) * SR
        idx = np.arange(n) - d
        out[:, c] = 0.6 * x[:, c] + 0.55 * np.interp(idx, np.arange(n), x[:, c])
    return out


def echo(x, delay, fb=0.3, wet=0.22, lp=3500):
    """A ping-pong echo."""
    n = len(x)
    d = int(delay * SR)
    y = np.zeros_like(x)
    tap = D.lp(x.mean(axis=1), lp)
    g = 1.0
    for k in range(1, 6):
        g *= fb if k > 1 else 1.0
        i = d * k
        if i >= n:
            break
        y[i:, k % 2] += tap[:n - i] * g
    return x + y * wet


def _comb(x, L, g, damp=0.3):
    """y[n] = x[n-L] + g((1-damp) y[n-L] + damp y[n-L-1]), block by block (L samples at a time)."""
    n = len(x)
    y = np.zeros(n + L + 1)
    xd = np.concatenate([np.zeros(L), x])[:n]
    for s0 in range(0, n, L):
        e0 = min(s0 + L, n)
        o = s0 + L + 1   # y is offset by L + 1
        y[o:e0 + L + 1] = xd[s0:e0] + g * ((1 - damp) * y[o - L:e0 + 1] + damp * y[o - L - 1:e0])
    return y[L + 1:]


def _allpass(x, L, g=0.5):
    """y[n] = -g x[n] + x[n-L] + g y[n-L], block by block."""
    n = len(x)
    y = np.zeros(n + L)
    xd = np.concatenate([np.zeros(L), x])[:n]
    for s0 in range(0, n, L):
        e0 = min(s0 + L, n)
        y[s0 + L:e0 + L] = -g * x[s0:e0] + xd[s0:e0] + g * y[s0:e0]
    return y[L:]


_IR = {}


def _plate_ir(decay):
    """The plate's impulse response (Freeverb's combs and all-passes), stereo, made once per decay."""
    if decay not in _IR:
        n = int(decay * 1.3 * SR)
        imp = np.zeros(n)
        imp[0] = 1.0
        outs = []
        for ch in (0, 1):
            acc = np.zeros(n)
            for c in (1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617):
                L = c + (23 if ch else 0)
                acc += _comb(imp, L, 10 ** (-3 * L / SR / decay))
            acc /= 8
            for ap in (556, 441, 341, 225):
                acc = _allpass(acc, ap + (23 if ch else 0))
            outs.append(D.lp(acc, 7000, 1))
        _IR[decay] = np.stack(outs, axis=1) * 3.0
    return _IR[decay]


def plate(x, decay=1.6, wet=0.18):
    """A bright short plate, by convolution with its response."""
    ir = _plate_ir(decay)
    mono = x.mean(axis=1)
    w = np.stack([signal.fftconvolve(mono, ir[:, c])[:len(x)] for c in (0, 1)], axis=1)
    return x * (1 - wet) + w * wet


def glue(x, thr_db=-16, ratio=2.0, att=0.01, rel=0.2):
    """A gentle bus compressor (RMS envelope, stereo-linked)."""
    lvl = np.sqrt(signal.lfilter([1 - np.exp(-1 / (0.03 * SR))], [1, -np.exp(-1 / (0.03 * SR))], x.mean(axis=1) ** 2) + 1e-12)
    db = 20 * np.log10(lvl)
    over = np.maximum(0, db - thr_db)
    gr = -over * (1 - 1 / ratio)
    # smooth the gain: attack and release
    a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    out = np.zeros_like(gr)
    g = 0.0
    for i in range(0, len(gr), 64):   # block-wise is enough for a glue
        target = gr[i:i + 64].min()
        k = a if target < g else r
        g = target + (g - target) * k ** 64
        out[i:i + 64] = g
    return x * (10 ** (out / 20))[:, None]


# the balance: the tune about 3 dB over the rest of the band where it plays (#163's lesson); the drums a whisper
BUS_GAIN = {'drums': 0.42, 'bass': 0.42, 'ep': 0.55, 'pad': 0.34, 'vib': 0.19, 'flute': 0.21}


def mixdown(tl):
    b = tl.bus
    parts = {}
    parts['drums'] = plate(b['drums'], 1.2, 0.15)
    parts['bass'] = b['bass']
    parts['ep'] = plate(chorus(b['ep'], 0.5, 0.0025, 0.012), 3.2, 0.3)
    parts['pad'] = plate(chorus(b['pad'], 0.3, 0.004, 0.016), 3.6, 0.35)
    parts['vib'] = plate(echo(b['vib'], 0.75 * SPB, 0.3, 0.22), 3.6, 0.35)
    parts['flute'] = plate(echo(b['flute'], 0.75 * SPB, 0.28, 0.18), 3.6, 0.32)
    return {k: v * BUS_GAIN[k] for k, v in parts.items()}


def shelf(x, f, db):
    """A high shelf (RBJ, S = 1)."""
    A_ = 10 ** (db / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / 2 * np.sqrt(2)
    c = np.cos(w)
    b = [A_ * ((A_ + 1) + (A_ - 1) * c + 2 * np.sqrt(A_) * al), -2 * A_ * ((A_ - 1) + (A_ + 1) * c),
         A_ * ((A_ + 1) + (A_ - 1) * c - 2 * np.sqrt(A_) * al)]
    a = [(A_ + 1) - (A_ - 1) * c + 2 * np.sqrt(A_) * al, 2 * ((A_ - 1) - (A_ + 1) * c), (A_ + 1) - (A_ - 1) * c - 2 * np.sqrt(A_) * al]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)


def master(y):
    """The tape: glue, a little shine (+3 dB from 3 kHz) under a soft top, a little saturation, wow and flutter
    (whole cycles per loop)."""
    y = glue(y, -20, 1.8, 0.03, 0.4)
    y = shelf(y, 3000, 3.0)
    y = signal.sosfiltfilt(signal.butter(2, 9000 / (SR / 2), 'low', output='sos'), y, axis=0)
    n = len(y)
    t = np.arange(n) / SR
    r1 = max(1, round(LENGTH * 0.3)) / LENGTH
    r2 = max(1, round(LENGTH * 4.7)) / LENGTH
    d = (0.004 + 0.0009 * np.sin(2 * np.pi * r1 * t) + 0.00012 * np.sin(2 * np.pi * r2 * t)) * SR
    idx = np.arange(n) - d
    y = np.stack([np.interp(idx, np.arange(n), y[:, c]) for c in (0, 1)], axis=1)
    pk = np.max(np.abs(y)) + 1e-9
    return np.tanh(1.1 * y / pk) / np.tanh(1.1) * pk


def render(stems=False):
    tl = Tl()
    compose(tl)
    parts = mixdown(tl)
    a, b = int(LENGTH * SR), int(2 * LENGTH * SR)
    if stems:
        return {k: v[a:b] for k, v in parts.items()}
    y = master(sum(parts.values()))
    seg = y[a:b].copy()
    keep = D.rng
    D.seed(64001)
    hiss = D.lp(D.rng.standard_normal(len(seg)), 6000) * 0.0008
    D.rng = keep
    seg[:, 0] += hiss
    seg[:, 1] += np.roll(hiss, 53)
    return seg


def level(x2):
    """The loudest 300 ms at -18 dB RMS unless the peak would pass -1 dB (as the RPG's music)."""
    m = x2.mean(axis=1)
    w = int(0.3 * SR)
    st = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, mode='same'))) + 1e-9
    return x2 * min(10 ** (-18 / 20) / st, 10 ** (-1 / 20) / (np.max(np.abs(x2)) + 1e-9))


def write_loop(out_dir, name, x2, pad):
    p = int(round(pad * SR))
    x2 = np.concatenate([x2[-p:], x2, x2[:p]])
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, SR, (np.clip(x2, -1, 1) * 32767).astype(np.int16))
        tmp = f.name
    dst = os.path.join(out_dir, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '2', '-ar', str(OUT_SR), '-b:a', OUT_BR,
                    '-map_metadata', '-1', '-write_xing', '1', dst], check=True)
    os.unlink(tmp)


def register(cue, out_dir, pad):
    @cue('mus_excel')
    def _():
        write_loop(out_dir, 'mus_excel', level(render()), pad)
