"""Excel's music (#164, #168, #204): 90s office hold music, quietly in the background while Excel is in front (the RPG
is muted then). Registered into make.py:

    python3 tools/sfx/make.py mus_excel

The PC's own sound, so none of the console's chain. Paweł on the first take (an 80s corporate funk at 112 BPM): way
slower, very light on drums, synthy, almost elevator music. On the second (mall wave: a string pad, a vibraphone tune,
a breathy flute in a big hall, 72 BPM): it sounded too much like Age of Judgment's music, an RPG town, not a corporate
job (#204). So now the sound of a 90s office: the music on hold when you call the bank, the corporate training video,
the CD-ROM that came with the spreadsheet. F major, 96 BPM, 32 bars of bright pop chords (Fmaj9, C/E, Dm9, Bbmaj9;
ii-V turnarounds), never a minor iv. A DX electric piano comping in syncopation, a clean chorused electric guitar
carrying the tune (then chopping the offbeats while the piano takes the chorus), a tight synth bass in eighths, a
small, dry drum machine (a soft kick, a short snare on two and four, closed hats, an open hat now and then). A small
dry room, a clean CD master: no hall, no tape wow, no strings, no flute, no bells, nothing out of a fantasy town.
Original music.

An exact loop like the RPG's music: rendered twice, the second pass kept, so the echoes and the room over the loop's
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

BPM, BARS = 96, 32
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


def adsr(n, a, d, s, r, hold):
    """Attack, decay to sustain s, hold until `hold` s, release r (all in seconds; n samples)."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip(1 - (t - hold) / max(r, 1e-4), 0, 1)
    return e * np.where(t > hold, rel, 1)


# ---------------------------------------------------------------- the instruments
def epiano(f, dur, vel, bright=1.0):
    """A DX-style electric piano: a 1:1 pair for the body, a 1:14 pair for the tine's bark (brighter for the lead)."""
    d = dur + 0.35
    t = tt(d)
    i1 = (1.5 * vel * bright) * np.exp(-t / 0.3) + 0.2
    body = np.sin(2 * np.pi * f * t + i1 * np.sin(2 * np.pi * f * t))
    tine = np.sin(2 * np.pi * f * t + (1.6 * vel * bright) * np.exp(-t / 0.012) * np.sin(2 * np.pi * 14 * f * t))
    dec = 1.2 * (261.6 / f) ** 0.4
    amp = adsr(len(t), 0.002, dec, 0.0, 0.12, dur) * np.exp(-t / (dec * 2.2))
    return (body * 0.7 + tine * 0.45 * bright) * amp * vel


def guitar(f, dur, vel, mute=False):
    """A clean electric guitar, picked: the string's harmonics (shaped by where it is picked, the high ones dying
    first), a pick's click; muted, it chokes at once (the offbeat chops)."""
    d = dur + (0.04 if mute else 0.25)
    t = tt(d)
    y = np.zeros_like(t)
    base = 0.07 if mute else 1.1
    for k in range(1, 18):
        if k * f > 9000:
            break
        a = abs(np.sin(np.pi * k * 0.19)) / k ** 0.85
        y += a * np.sin(2 * np.pi * k * f * t + 0.7 * k) * np.exp(-t / (base / (1 + 0.3 * (k - 1))))
    y += D.bp(D.white(d), 1800, 6500) * np.exp(-t / 0.004) * (0.35 if mute else 0.2)
    amp = np.minimum(1, t / 0.0015) * np.clip(1 - (t - dur) / (0.03 if mute else 0.12), 0, 1)
    return D.hp(y * amp, 90) * vel * 0.6


def synbass(f, dur, vel):
    """A tight synth bass (a DX solid bass): FM with a quick bright attack that settles round, cut short."""
    d = dur + 0.05
    t = tt(d)
    idx = 1.6 * np.exp(-t / 0.05) + 0.35
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * 0.85 + 0.25 * np.sin(2 * np.pi * f * t)
    return D.hp(D.lp(y, 1800), 32) * adsr(len(t), 0.004, 0.35, 0.65, 0.04, dur) * vel


# ---------------------------------------------------------------- the drum machine: small and dry
def _kick():
    t = tt(0.4)
    f = 52 + 60 * np.exp(-t / 0.025)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13) * np.minimum(1, t / 0.002)


def _snare():
    t = tt(0.25)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.045) * 0.6
    noise = D.bp(D.white(0.25), 1400, 8000) * np.exp(-t / 0.07)
    return (tone + noise) * np.minimum(1, t / 0.001)


def _hat(open_=False):
    d = 0.3 if open_ else 0.08
    t = tt(d)
    return D.hp(D.bp(D.white(d), 6000, 14000), 5000) * np.exp(-t / (0.14 if open_ else 0.018)) * np.minimum(1, t / 0.0008)


# ---------------------------------------------------------------- the song
CH = {   # voicings (the piano's middle) and the bass note
    'Fmaj9': (['A3', 'C4', 'E4', 'G4'], 'F1'), 'C/E': (['G3', 'C4', 'E4', 'G4'], 'E1'), 'Dm9': (['F3', 'A3', 'C4', 'E4'], 'D2'),
    'Bbmaj9': (['A3', 'C4', 'D4', 'F4'], 'Bb1'), 'Am7': (['G3', 'C4', 'E4', 'A4'], 'A1'), 'C9sus': (['Bb3', 'D4', 'F4', 'G4'], 'C2'),
    'C9': (['Bb3', 'D4', 'E4', 'G4'], 'C2'), 'Gm9': (['F3', 'Bb3', 'D4', 'A4'], 'G1'), 'C/Bb': (['G3', 'C4', 'E4', 'G4'], 'Bb1'),
}
FORM = (['Fmaj9', 'C/E', 'Dm9', 'Bbmaj9', 'Fmaj9', 'C/E', 'Bbmaj9', ('C9sus', 'C9')] +     # A: the guitar's tune 0-7
        ['Fmaj9', 'Am7', 'Bbmaj9', 'C9sus', 'Dm9', 'Am7', 'Gm9', ('C9sus', 'C9')] +        # A': again, a new ending 8-15
        ['Bbmaj9', 'C/Bb', 'Am7', 'Dm9', 'Gm9', 'C9sus', 'Fmaj9', ('C9sus', 'C9')] +       # B: the piano's chorus 16-23
        ['Fmaj9', 'Bbmaj9', 'Fmaj9', 'Bbmaj9', 'Dm9', 'C/E', 'Bbmaj9', ('C9sus', 'C9')])   # C: down to hats, then home 24-31
A1, A2, B_, C_ = range(0, 8), range(8, 16), range(16, 24), range(24, 32)
_A = [   # the tune's first four bars (bar, beat, note, beats), played again in A'
    (0, 0, 'A4', 0.5), (0, 0.5, 'C5', 0.5), (0, 1, 'F5', 1), (0, 2, 'E5', 0.5), (0, 2.5, 'C5', 1.5),
    (1, 0, 'D5', 0.5), (1, 0.5, 'E5', 0.5), (1, 1, 'G5', 1.5), (1, 2.5, 'E5', 0.5), (1, 3, 'D5', 1),
    (2, 0, 'F5', 0.5), (2, 0.5, 'E5', 0.5), (2, 1, 'D5', 0.5), (2, 1.5, 'A4', 1), (2, 2.5, 'C5', 0.5), (2, 3, 'D5', 1),
    (3, 0, 'C5', 1.5), (3, 1.5, 'D5', 0.5), (3, 2, 'F5', 2)]
MEL_GTR = _A + [
    (4, 0, 'A5', 0.5), (4, 0.5, 'G5', 0.5), (4, 1, 'F5', 1), (4, 2, 'C5', 0.5), (4, 2.5, 'F5', 1.5),
    (5, 0, 'E5', 0.5), (5, 0.5, 'D5', 0.5), (5, 1, 'C5', 0.5), (5, 1.5, 'G5', 1.5), (5, 3, 'E5', 1),
    (6, 0, 'D5', 1), (6, 1, 'F5', 0.5), (6, 1.5, 'A5', 1), (6, 2.5, 'G5', 0.5), (6, 3, 'F5', 1),
    (7, 0, 'G5', 1.5), (7, 1.5, 'F5', 0.5), (7, 2, 'E5', 2)] + [(b + 8, bt, n, d) for b, bt, n, d in _A] + [
    (12, 0, 'A5', 1), (12, 1, 'G5', 0.5), (12, 1.5, 'F5', 0.5), (12, 2, 'E5', 0.5), (12, 2.5, 'F5', 1.5),
    (13, 0, 'E5', 0.5), (13, 0.5, 'C5', 0.5), (13, 1, 'A4', 1), (13, 2, 'C5', 0.5), (13, 2.5, 'E5', 1.5),
    (14, 0, 'D5', 0.5), (14, 0.5, 'F5', 0.5), (14, 1, 'A5', 1), (14, 2, 'G5', 0.5), (14, 2.5, 'F5', 0.5), (14, 3, 'D5', 1),
    (15, 0, 'C5', 2), (15, 2.5, 'E5', 0.5), (15, 3, 'F5', 0.5), (15, 3.5, 'G5', 0.5),   # a pickup into the chorus
    (28, 0, 'F5', 0.5), (28, 0.5, 'A5', 1), (28, 1.5, 'G5', 0.5), (28, 2, 'F5', 2),
    (29, 0, 'E5', 0.5), (29, 0.5, 'G5', 1), (29, 1.5, 'F5', 0.5), (29, 2, 'E5', 1), (29, 3, 'C5', 1),
    (30, 0, 'D5', 1), (30, 1, 'C5', 1), (30, 2, 'D5', 0.5), (30, 2.5, 'F5', 1.5),
    (31, 0, 'G5', 1.5), (31, 1.5, 'A5', 0.5), (31, 2, 'G5', 2)]
MEL_EP = [   # B: the piano's chorus, in octaves
    (16, 0, 'F5', 0.5), (16, 0.5, 'A5', 0.5), (16, 1, 'C6', 1), (16, 2, 'A5', 0.5), (16, 2.5, 'G5', 1.5),
    (17, 0, 'E5', 0.5), (17, 0.5, 'G5', 0.5), (17, 1, 'C6', 1), (17, 2, 'Bb5', 0.5), (17, 2.5, 'G5', 1.5),
    (18, 0, 'A5', 0.5), (18, 0.5, 'G5', 0.5), (18, 1, 'E5', 1), (18, 2, 'C5', 0.5), (18, 2.5, 'E5', 1.5),
    (19, 0, 'F5', 0.5), (19, 0.5, 'E5', 0.5), (19, 1, 'D5', 0.5), (19, 1.5, 'F5', 0.5), (19, 2, 'A5', 2),
    (20, 0, 'Bb5', 0.5), (20, 0.5, 'A5', 0.5), (20, 1, 'G5', 1), (20, 2, 'F5', 0.5), (20, 2.5, 'D5', 1.5),
    (21, 0, 'G5', 1), (21, 1, 'F5', 0.5), (21, 1.5, 'G5', 0.5), (21, 2, 'Bb5', 2),
    (22, 0, 'A5', 1.5), (22, 1.5, 'G5', 0.5), (22, 2, 'F5', 1), (22, 3, 'E5', 1),
    (23, 0, 'F5', 0.5), (23, 0.5, 'G5', 1.5), (23, 2, 'E5', 2)]
SWING = 0.0   # straight eighths: the drum machine's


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
    D.seed(64100)
    K, SN, HC, HO = _kick(), _snare(), _hat(), _hat(True)
    for bar in range(BARS):
        down = 24 <= bar < 28   # C's first half: hats and the snare only, the bass held
        # the drum machine
        if not down:
            tl.put('drums', K, tl.at(bar, 0), 0.9)
            tl.put('drums', K, tl.at(bar, 2), 0.8)
            if bar % 2 == 1:
                tl.put('drums', K, tl.at(bar, 2.5), 0.45)
        for b in (1, 3):
            tl.put('drums', SN, tl.at(bar, b, 0.002), 0.32 if down else 0.42, 0.1)
        for e in range(8):
            if e == 7 and (bar in B_ or bar % 4 == 3):
                tl.put('drums', HO, tl.at(bar, 3.5, 0.002), 0.3, -0.3)
            else:
                tl.put('drums', HC, tl.at(bar, e / 2, 0.003), 0.36 if e % 2 else 0.24, -0.3)
        if bar == 31:   # a little fill home
            for k, b in enumerate((3, 3.25, 3.5, 3.75)):
                tl.put('drums', SN, tl.at(bar, b, 0.002), 0.18 + 0.06 * k, 0.1)
        for ch, b0, beats in chords_of(bar):
            vo, root = CH[ch]
            r = nf(root)
            fs = [nf(x) for x in vo]
            # the piano comps in syncopation: the one, the and of two, the and of three (two-beat chords: the one, its and)
            comp = [(0, 0.9, 0.42), (1.5, 0.45, 0.3), (2.5, 1.2, 0.34)] if beats == 4 else [(0, 0.9, 0.4), (1.5, 0.45, 0.28)]
            ep_g = 0.55 if bar in B_ else 1.0   # under the chorus the piano's left hand steps back
            for hb, hd, hv in comp:
                for k, f in enumerate(fs):
                    tl.put('ep', epiano(f, hd * SPB, hv), tl.at(bar, b0 + hb, 0.003) + 0.006 * k, 0.32 * ep_g, -0.35 + 0.23 * k)
            # the guitar chops the offbeats while the piano has the tune, and in C
            if bar in B_ or bar in C_:
                for e in range(beats):
                    for k, f in enumerate(fs[1:]):
                        tl.put('chop', guitar(f * 2, 0.12 * SPB, 0.5), tl.at(bar, b0 + e + 0.5, 0.004) + 0.004 * k, 1.0, 0.45)
            # the bass in eighths: the root, an octave jump, the fifth into the next bar
            if down:
                tl.put('bass', synbass(r, beats * 1.0 * SPB, 0.8), tl.at(bar, b0))
            elif beats == 4:
                for b, semi, dur, v in ((0, 0, 1.3, 0.9), (1.5, 0, 0.42, 0.6), (2, 12, 0.4, 0.55), (2.5, 0, 0.9, 0.75), (3.5, 7, 0.42, 0.6)):
                    tl.put('bass', synbass(r * 2 ** (semi / 12), dur * SPB, v), tl.at(bar, b, 0.003))
            else:
                for b, semi, dur, v in ((0, 0, 0.9, 0.85), (1.5, 12, 0.42, 0.55)):
                    tl.put('bass', synbass(r * 2 ** (semi / 12), dur * SPB, v), tl.at(bar, b0 + b, 0.003))
    for bar, beat, nt, beats in MEL_GTR:
        tl.put('gtr', guitar(nf(nt), beats * SPB * 0.92, 0.75 if bar >= 28 else 0.85), tl.at(bar, beat, 0.004), 1.0, -0.1)
    for bar, beat, nt, beats in MEL_EP:
        for o in (0.5, 1.0):
            tl.put('lead', epiano(nf(nt) * o, beats * SPB * 0.85, 0.6, 1.25), tl.at(bar, beat, 0.003), 0.6 if o < 1 else 1.0, 0.05)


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


# the balance: the tune about 3 dB over the rest of the band (#163's lesson); the drum machine light
BUS_GAIN = {'drums': 0.4, 'bass': 0.25, 'ep': 0.7, 'chop': 0.3, 'gtr': 0.61, 'lead': 0.475}


def mixdown(tl):
    """A small dry room: a short plate on everything, chorus on the piano and the guitars, a dotted-eighth echo on
    the tune."""
    b = tl.bus
    parts = {}
    parts['drums'] = plate(b['drums'], 0.7, 0.07)
    parts['bass'] = b['bass']
    parts['ep'] = plate(chorus(b['ep'], 0.6, 0.002, 0.01), 1.1, 0.12)
    parts['chop'] = plate(chorus(b['chop'], 0.8, 0.0018, 0.009), 0.9, 0.1)
    parts['gtr'] = plate(echo(chorus(b['gtr'], 0.7, 0.0022, 0.011), 0.75 * SPB, 0.25, 0.14, 4500), 1.3, 0.12)
    parts['lead'] = plate(echo(chorus(b['lead'], 0.5, 0.002, 0.01), 0.75 * SPB, 0.22, 0.12, 5000), 1.3, 0.13)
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
    """A clean CD master: glue, a little shine (+2 dB from 4 kHz) under a 13 kHz top, a touch of saturation."""
    y = glue(y, -20, 1.8, 0.02, 0.25)
    y = shelf(y, 4000, 2.0)
    y = signal.sosfiltfilt(signal.butter(2, 13000 / (SR / 2), 'low', output='sos'), y, axis=0)
    pk = np.max(np.abs(y)) + 1e-9
    return np.tanh(1.05 * y / pk) / np.tanh(1.05) * pk


def render(stems=False):
    tl = Tl()
    compose(tl)
    parts = mixdown(tl)
    a, b = int(LENGTH * SR), int(2 * LENGTH * SR)
    if stems:
        return {k: v[a:b] for k, v in parts.items()}
    y = master(sum(parts.values()))
    return y[a:b].copy()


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
