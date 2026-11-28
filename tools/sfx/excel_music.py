"""Excel's music (#164): an 80s corporate funk that plays quietly while Excel is in front (the RPG is muted then).
Registered into make.py:

    python3 tools/sfx/make.py mus_excel

The PC's own sound, so none of the console's chain: a clean 80s studio record, like a training video's or a TV
business segment's. FM electric piano and FM slap bass, muted funk guitar chicks, synth brass stabs, a string pad, a
synth lead with a dotted-eighth echo; a drum machine with a gated-reverb snare and claps, 16th hats and a tambourine.
On the whole a light tape master (a touch of wow, a soft top, a little glue). Original music: F major, 112 BPM, 32
bars: an intro, the groove with the lead, a lift (the brass answers it), a soft bridge, a tag back into the intro.

An exact loop like the RPG's music: rendered twice, the second pass kept, so the echoes and the reverb over the loop's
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

BPM, BARS = 112, 32
SPB = 60.0 / BPM
LENGTH = BARS * 4 * SPB   # = LOOP_SEC (68.571... s)
OUT_SR, OUT_BR = 32000, '48k'   # the PC's sound (the desk's rate), in stereo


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


def chick(freqs, vel, key):
    """A muted funk guitar strum: a short damped string per note (Karplus-Strong), struck a few ms apart."""
    if key not in _KS:
        d = 0.16
        out = np.zeros(D.secs(d))
        for k, f in enumerate(freqs):
            L = max(2, int(round(SR / f)))
            x = np.zeros(len(out))
            burst = D.rng.uniform(-1, 1, L)
            o = int(k * 0.004 * SR)
            x[o:o + L] = burst[:max(0, min(L, len(x) - o))]
            g = 0.86   # damped by the palm: short
            a = np.zeros(L + 2)
            a[0], a[L], a[L + 1] = 1, -g / 2, -g / 2
            out += signal.lfilter([1.0], a, x)
        out = D.bp(out, 700, 5000) * np.exp(-np.arange(len(out)) / SR / 0.045)
        _KS[key] = out / (np.max(np.abs(out)) + 1e-9)
    return _KS[key] * vel


def brass(f, dur, vel):
    """Synth brass: three detuned saws through a filter that opens on the attack."""
    d = dur + 0.15
    t = tt(d)
    y = sum(saw(f * 2 ** (c / 1200), t, 9000) for c in (-8, 0, 7)) / 3
    bright = D.lp(y, 4200)
    dark = D.lp(y, 900)
    k = np.exp(-t / 0.07)
    y = dark * (1 - k) * 0.8 + bright * k + dark * 0.2
    return y * adsr(len(t), 0.012, 0.15, 0.7, 0.12, dur) * vel


def pad(f, dur, vel):
    """A string pad: two detuned saws, dark, slow."""
    d = dur + 0.9
    t = tt(d)
    y = (saw(f * 2 ** (-6 / 1200), t, 6000) + saw(f * 2 ** (6 / 1200), t, 6000)) / 2
    return D.lp(y, 2200) * adsr(len(t), 0.45, 0.6, 0.85, 0.8, dur) * vel


def lead(f, dur, vel):
    """The lead: a square and a saw, soft, with a scoop into the note and vibrato that grows in."""
    d = dur + 0.12
    t = tt(d)
    scoop = 2 ** ((-28 * np.exp(-t / 0.03)) / 1200)
    vib = 2 ** ((11 * np.clip((t - 0.22) / 0.3, 0, 1) * np.sin(2 * np.pi * 5.4 * t)) / 1200)
    ph = 2 * np.pi * np.cumsum(f * scoop * vib) / SR
    y = np.zeros_like(t)
    for k in range(1, int(9000 / f) + 1):
        y += np.sin(k * ph) * ((0.75 / k) if k % 2 else (0.3 / k))
    y = D.lp(y, 3000)
    return y * adsr(len(t), 0.014, 0.3, 0.8, 0.09, dur) * vel


# ---------------------------------------------------------------- the drum machine
def _kick():
    t = tt(0.4)
    f = 56 + 80 * np.exp(-t / 0.028)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)   # a tight machine kick, not a boom
    y[:D.secs(0.004)] += D.hp(D.white(0.004), 1500) * 0.6
    return y


def _gated(x, pre=0.0, length=0.24, wet=0.55):
    """The 80s gated reverb: a dense bright tail cut hard."""
    d = length + 0.05
    ir = D.white(d) * np.clip(1 - np.arange(D.secs(d)) / SR / 0.5, 0, 1)
    ir[int(length * SR):] *= np.linspace(1, 0, len(ir) - int(length * SR)) ** 4
    ir = D.bp(ir, 400, 7000)
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    w = signal.fftconvolve(x, ir)[:len(x) + len(ir)]
    y = np.zeros(len(w))
    y[:len(x)] += x
    return y + w * wet


def _snare():
    t = tt(0.25)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.03)
    nz = D.bp(D.white(0.25), 1200, 9000) * np.exp(-t / 0.09)
    return _gated(tone * 0.6 + nz * 0.9, length=0.22, wet=0.5)


def _clap():
    t = tt(0.3)
    y = np.zeros(len(t))
    for k, o in enumerate((0, 0.011, 0.022)):
        i = int(o * SR)
        b = D.bp(D.white(0.012), 900, 4000) * np.exp(-np.arange(D.secs(0.012)) / SR / 0.004)
        y[i:i + len(b)] += b * (0.7 + 0.15 * k)
    i = int(0.03 * SR)
    tail = D.bp(D.white(0.3 - 0.03), 900, 3500)
    m = min(len(tail), len(y) - i)
    y[i:i + m] += tail[:m] * np.exp(-np.arange(m) / SR / 0.06) * 0.6
    return _gated(y, length=0.18, wet=0.35)


def _hat(open_=False):
    d = 0.35 if open_ else 0.07
    t = tt(d)
    m = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (205.3, 304.4, 369.6, 522.7, 540.0, 800.0)) / 6   # six squares, like the TR's
    y = D.hp(m * 0.6 + D.white(d) * 0.5, 7000) * np.exp(-t / (0.14 if open_ else 0.022))
    return y


def _tamb():
    t = tt(0.16)
    y = D.bp(D.white(0.16), 5000, 12000) * np.exp(-t / 0.05)
    for f in (6300, 7900, 9100):
        y += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.04) * 0.08
    return y


def _tom(f0):
    t = tt(0.45)
    f = f0 * (0.7 + 0.3 * np.exp(-t / 0.05))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2) + D.bp(D.white(0.45), 200, 2000) * np.exp(-t / 0.02) * 0.2


# ---------------------------------------------------------------- the song
CH = {   # voicings (rootless, the piano's middle) and roots
    'Fmaj9': (['A3', 'C4', 'E4', 'G4'], 'F1'), 'Bbmaj9': (['A3', 'C4', 'D4', 'F4'], 'Bb1'), 'Am7': (['G3', 'C4', 'E4', 'A4'], 'A1'),
    'Gm9': (['Bb3', 'D4', 'F4', 'A4'], 'G1'), 'C9sus': (['Bb3', 'D4', 'F4', 'G4'], 'C2'), 'C9': (['Bb3', 'D4', 'E4', 'G4'], 'C2'),
    'C13': (['Bb3', 'E4', 'A4'], 'C2'), 'D7#9': (['F#3', 'C4', 'F4'], 'D2'), 'Dm9': (['C4', 'E4', 'F4', 'A4'], 'D2'),
    'Ebmaj9': (['D4', 'F4', 'G4', 'Bb4'], 'Eb2'), 'C11': (['Bb3', 'C4', 'F4', 'G4'], 'C2'), 'Bbmaj7': (['A3', 'D4', 'F4'], 'Bb1'),
    'Bbm6': (['Db4', 'F4', 'G4'], 'Bb1'),
}
# a bar holds one chord or two (the second from beat 2.5... no: from beat 2)
FORM = (['Fmaj9', 'Fmaj9', 'Bbmaj9', ('C9sus', 'C9')] +                                         # intro 0-3
        ['Bbmaj9', 'Am7', 'Gm9', ('C9sus', 'C9'), 'Bbmaj9', ('Am7', 'D7#9'), 'Gm9', 'C13'] +      # the groove 4-11
        ['Dm9', 'Bbmaj9', 'Gm9', 'Am7', 'Dm9', 'Ebmaj9', 'C11', 'C13'] +                        # the lift 12-19
        ['Gm9', 'Am7', 'Bbmaj9', 'C9sus', 'Gm9', 'Am7', 'Bbmaj7', 'Bbm6'] +                     # the bridge 20-27
        ['Fmaj9', 'Dm9', 'Gm9', ('C9sus', 'C13')])                                               # the tag 28-31
INTRO, GROOVE, LIFT, BRIDGE, TAG = range(0, 4), range(4, 12), range(12, 20), range(20, 28), range(28, 32)

MEL_GROOVE = [   # (bar in the section, beat, note, beats)
    (0, 0.5, 'C5', 0.25), (0, 0.75, 'D5', 0.75), (0, 1.5, 'F5', 1.0), (0, 2.75, 'E5', 0.5), (0, 3.25, 'D5', 0.75),
    (1, 0, 'C5', 1.5), (1, 1.75, 'A4', 0.25), (1, 2, 'C5', 0.5), (1, 2.5, 'D5', 0.5), (1, 3, 'E5', 1),
    (2, 0, 'F5', 0.75), (2, 0.75, 'G5', 0.75), (2, 1.5, 'F5', 0.5), (2, 2, 'D5', 1), (2, 3, 'C5', 0.5), (2, 3.5, 'Bb4', 0.5),
    (3, 0, 'C5', 2), (3, 2.5, 'G4', 0.5), (3, 3, 'A4', 0.5), (3, 3.5, 'Bb4', 0.5),
    (4, 0.5, 'C5', 0.25), (4, 0.75, 'D5', 0.75), (4, 1.5, 'F5', 0.75), (4, 2.25, 'G5', 0.25), (4, 2.5, 'A5', 1.5),
    (5, 0, 'G5', 0.75), (5, 0.75, 'F5', 0.25), (5, 1, 'E5', 1), (5, 2, 'F#5', 0.5), (5, 2.5, 'A5', 1.5),
    (6, 0, 'G5', 1), (6, 1, 'F5', 0.5), (6, 1.5, 'D5', 0.5), (6, 2, 'F5', 0.75), (6, 2.75, 'E5', 0.25), (6, 3, 'D5', 1),
    (7, 0, 'E5', 1.5), (7, 1.5, 'D5', 0.5), (7, 2, 'C5', 2)]
MEL_LIFT = [
    (0, 0, 'A5', 0.5), (0, 0.5, 'G5', 0.25), (0, 0.75, 'F5', 0.25), (0, 1, 'E5', 0.5), (0, 1.5, 'F5', 1),
    (1, 0.5, 'D5', 0.5), (1, 1, 'F5', 0.5), (1, 1.5, 'A5', 1.5),
    (2, 0, 'Bb5', 0.5), (2, 0.5, 'A5', 0.5), (2, 1, 'G5', 0.5), (2, 1.5, 'F5', 0.5), (2, 2, 'D5', 1),
    (3, 0, 'E5', 1.5), (3, 2, 'C5', 0.5), (3, 2.5, 'E5', 0.5), (3, 3, 'G5', 1),
    (4, 0, 'A5', 1), (4, 1, 'C6', 1), (4, 2, 'A5', 0.5), (4, 2.5, 'G5', 0.5), (4, 3, 'F5', 1),
    (5, 0, 'G5', 1.5), (5, 1.5, 'Bb5', 1), (5, 2.5, 'D6', 1.5),
    (6, 0, 'C6', 1), (6, 1, 'Bb5', 0.5), (6, 1.5, 'G5', 0.5), (6, 2, 'F5', 1),
    (7, 0, 'E5', 2)]
MEL_TAG = [(0, 0.5, 'A5', 0.5), (0, 1, 'G5', 0.5), (0, 1.5, 'F5', 0.5), (0, 2, 'C5', 1.5),
           (1, 0.5, 'D5', 0.25), (1, 0.75, 'F5', 0.75), (1, 1.5, 'A5', 0.5), (1, 2, 'G5', 2)]
# the brass answers in the lift: (bar in the section, beat, beats)
STABS = [(0, 2.5, 0.25), (0, 3.25, 0.5), (1, 2.75, 0.25), (1, 3.5, 0.5), (2, 2.5, 0.25), (2, 3.25, 0.5), (3, 1.5, 0.25), (3, 2, 0.5),
         (4, 2.5, 0.25), (4, 3.25, 0.5), (5, 3, 0.75), (6, 2.5, 0.25), (6, 3, 0.25), (6, 3.5, 0.5), (7, 1, 0.25), (7, 1.5, 0.5), (7, 2.5, 1)]
# the slap bass, per bar: (16th step, semitones over the root, pop, velocity); the second chord of a split bar from step 8
BASS_A = [(0, 0, False, 1.0), (3, 0, False, 0.45), (4, 12, True, 0.8), (6, 0, False, 0.6), (7, 10, False, 0.5), (8, 0, False, 0.9),
          (10, 7, False, 0.6), (11, 12, True, 0.75), (13, 0, False, 0.5), (14, 10, False, 0.6), (15, 12, True, 0.55)]
BASS_SOFT = [(0, 0, False, 0.9), (6, 0, False, 0.55), (8, 7, False, 0.7), (11, 12, False, 0.5), (14, 10, False, 0.5)]
GTR_STEPS = (2, 6, 10, 14)   # offbeat 16ths, plus a few ghosts
SWING = 0.035   # of a beat, on the offbeat 16ths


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
    K, SN, CL, HC, HO, TB = _kick(), _snare(), _clap(), _hat(), _hat(True), _tamb()
    for bar in range(BARS):
        sec = 'intro' if bar in INTRO else 'groove' if bar in GROOVE else 'lift' if bar in LIFT else 'bridge' if bar in BRIDGE else 'tag'
        soft = sec == 'bridge'
        # drums
        for b in (0, 1.75, 2.5) if not soft else (0, 2.5):
            tl.put('drums', K, tl.at(bar, b, 0.002), 0.8 if b == 0 else 0.6)
        if bar >= 1 or sec != 'intro':
            for b in (1, 3):
                tl.put('drums', SN, tl.at(bar, b, 0.002), 0.5 if soft else 0.8, 0.05)
                if not soft:
                    tl.put('drums', CL, tl.at(bar, b + 0.005, 0.002), 0.45, -0.1)
        for s in range(16):
            if soft and s % 2:
                continue
            acc = 0.7 if s % 4 == 0 else 0.45 if s % 2 == 0 else 0.3
            tl.put('drums', HC, tl.at(bar, s / 4, 0.003), acc, 0.25)
        if not soft:
            tl.put('drums', HO, tl.at(bar, 3.5, 0.002), 0.35, 0.25)
            for s in range(0, 16, 2):
                tl.put('drums', TB, tl.at(bar, s / 4 + 0.25, 0.003), 0.25 if s % 4 else 0.36, -0.35)
        if bar in (11, 19, 27):   # a tom fill into the next part
            for k, (b, f) in enumerate(((3.0, 200), (3.25, 170), (3.5, 140), (3.75, 115))):
                tl.put('drums', _tom(f), tl.at(bar, b), 0.55, -0.3 + 0.2 * k)
        # bass, piano, guitar, pad
        for ch, b0, beats in chords_of(bar):
            vo, root = CH[ch]
            r = nf(root)
            pat = BASS_SOFT if soft else BASS_A
            for st, semi, pop, v in pat:
                if not (b0 * 4 <= st < (b0 + beats) * 4):
                    continue
                f = r * 2 ** (semi / 12)
                tl.put('bass', fmbass(f, 0.22 if pop else 0.3, v, pop), tl.at(bar, st / 4, 0.003), 1.0)
            # the piano: the chord on the one and pushed into the "and" of 2, a short comp
            fs = [nf(x) for x in vo]
            hits = [(b0, 0.9 if soft else 0.5, 0.75), (b0 + 1.5, 0.5, 0.55)] if beats == 4 else [(b0, 0.9, 0.75)]
            if soft:
                hits = [(b0, beats - 0.1, 0.7)]
            for hb, hd, hv in hits:
                for k, f in enumerate(fs):
                    tl.put('ep', epiano(f, hd * SPB, hv), tl.at(bar, hb, 0.004) + 0.006 * k, 0.3, -0.25 + 0.17 * k)
            if not soft and (sec != 'intro' or bar >= 2):
                gf = [x * 2 for x in fs[1:]]
                for st in GTR_STEPS:
                    if gf and b0 * 4 <= st < (b0 + beats) * 4:
                        tl.put('gtr', chick(gf, 1.0, (ch, 'up')), tl.at(bar, st / 4, 0.003), 0.55, 0.45)
                for st in (5, 13):   # ghost scratches
                    if gf and b0 * 4 <= st < (b0 + beats) * 4:
                        tl.put('gtr', chick(gf, 1.0, (ch, 'up')), tl.at(bar, st / 4, 0.003), 0.22, 0.45)
            if sec in ('lift', 'bridge'):
                for k, f in enumerate(fs):
                    tl.put('pad', pad(f, beats * SPB, 0.5 if soft else 0.38), tl.at(bar, b0), 1.0, -0.4 + 0.27 * k)
        if sec == 'lift':
            for sb, beat, beats in STABS:
                if sb == bar - LIFT[0]:
                    ch = [c for c, b0, bt in chords_of(bar) if b0 <= beat < b0 + bt][0]
                    for k, x in enumerate(CH[ch][0]):
                        tl.put('brass', brass(nf(x) * 2, beats * SPB, 0.5), tl.at(bar, beat, 0.002), 1.0, -0.2 + 0.15 * k)
    # the lead
    for sec, mel in ((GROOVE, MEL_GROOVE), (LIFT, MEL_LIFT), (TAG, MEL_TAG)):
        for b, beat, nt, beats in mel:
            tl.put('lead', lead(nf(nt), beats * SPB * 0.92, 0.85), tl.at(sec[0] + b, beat, 0.006), 1.0, 0.08)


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


# the band's balance (#163's lesson: the lead about 3 dB over the rest of the band, where it plays)
BUS_GAIN = {'drums': 0.55, 'bass': 0.55, 'ep': 0.6, 'gtr': 0.75, 'brass': 0.3, 'pad': 0.16, 'lead': 0.27}


def mixdown(tl):
    b = tl.bus
    parts = {}
    parts['drums'] = b['drums']
    parts['bass'] = b['bass']
    parts['ep'] = plate(chorus(b['ep']), 1.4, 0.16)
    parts['gtr'] = plate(chorus(b['gtr'], 1.1, 0.0015, 0.008), 1.0, 0.1)
    parts['brass'] = plate(b['brass'], 1.4, 0.2)
    parts['pad'] = chorus(b['pad'], 0.4, 0.003, 0.014)
    parts['lead'] = plate(echo(b['lead'], 0.75 * SPB, 0.32, 0.25), 1.8, 0.2)
    return {k: v * BUS_GAIN[k] for k, v in parts.items()}


def shelf(x, f, db):
    """A high shelf (RBJ, S = 1): the 80s' exciter-bright top."""
    A_ = 10 ** (db / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / 2 * np.sqrt(2)
    c = np.cos(w)
    b = [A_ * ((A_ + 1) + (A_ - 1) * c + 2 * np.sqrt(A_) * al), -2 * A_ * ((A_ - 1) + (A_ + 1) * c),
         A_ * ((A_ + 1) + (A_ - 1) * c - 2 * np.sqrt(A_) * al)]
    a = [(A_ + 1) - (A_ - 1) * c + 2 * np.sqrt(A_) * al, 2 * ((A_ - 1) - (A_ + 1) * c), (A_ + 1) - (A_ - 1) * c - 2 * np.sqrt(A_) * al]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)


def master(y):
    """The tape: glue, a bright top (+4 dB from 3 kHz) rolled off over 11.5 kHz, a little saturation and wow (whole
    cycles per loop), a breath of hiss."""
    y = glue(y)
    y = shelf(y, 3000, 4.0)
    y = signal.sosfiltfilt(signal.butter(2, 11500 / (SR / 2), 'low', output='sos'), y, axis=0)
    n = len(y)
    t = np.arange(n) / SR
    r = max(1, round(LENGTH * 0.25)) / LENGTH
    d = (0.003 + 0.00035 * np.sin(2 * np.pi * r * t)) * SR
    idx = np.arange(n) - d
    y = np.stack([np.interp(idx, np.arange(n), y[:, c]) for c in (0, 1)], axis=1)
    pk = np.max(np.abs(y)) + 1e-9
    y = np.tanh(1.2 * y / pk) / np.tanh(1.2) * pk
    return y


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
