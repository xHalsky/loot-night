"""Age of Judgment's music in play (#159): Ravenhold (the town), the Crypt (the dungeon), Judgment (a boss fight).
Registered into make.py:

    python3 tools/sfx/make.py mus_town mus_dungeon mus_boss

The flavour Paweł asked for: the King's Field revival (Lunacid, Queen's Domain), King's Field's lonely sampled
instruments in the dark mixed with lofi. So the console's own instruments from ps1.py (the launch theme's: strings,
choir, organ, brass, flute, harp, the bell, timpani, plus a round bass), sequenced on its 24 voices with its reverb;
under them a lofi beat (a dusty kick, a soft snare, swung hats) and on the whole a lofi master: tape wow and flutter,
a warm low-pass, a little saturation, vinyl crackle and hiss. Original music, in D like the launch's theme.

Each track is an exact loop: it is rendered twice and the second pass is kept, so the notes and the reverb ringing over
the loop's end are the ones that ring into its start; the tape's wow runs a whole number of cycles per loop. The file
carries LOOP_PAD of wrap-around on both sides like her loops; LOOP_SEC in src/data/sounds.ts holds the lengths below.
"""
import os
import subprocess
import tempfile

import numpy as np
from scipy import signal
from scipy.io import wavfile

import dsp as D
import ps1
from dsp import SR, tt
from ps1 import PSR, nf
import aoj_sfx as A

LENGTHS = {'mus_town': 80.0, 'mus_dungeon': 80.0, 'mus_boss': 60.0}   # = LOOP_SEC (bars x beats x 60 / BPM)


# ---------------------------------------------------------------- instruments
def bass_samples():
    """A round, warm bass (a sine with two soft harmonics), looped."""
    out = []
    for root in ('D1', 'D2'):
        f = nf(root)

        def fn(t, ff):
            return (np.sin(2 * np.pi * ff * t) + 0.35 * np.sin(4 * np.pi * ff * t) + 0.12 * np.sin(6 * np.pi * ff * t)) / 1.4
        data, loop, ft = ps1._periodic(f, max(1, int(round(f / 18))), fn)
        out.append(ps1.Sample(data, ft, loop))
    return out


_I = {}


def I(name):
    """The console's instruments, built once with their own seed."""
    if name not in _I:
        keep = D.rng
        D.seed(9300 + sum(map(ord, name)))
        mk = ps1.Instrument
        i = {
            'strings': lambda: mk(ps1.strings_samples(), adsr=(0.6, 0.8, 0.9, 1.4), pan=-0.3, gain=0.26),
            'ostinato': lambda: mk(ps1.strings_samples(), adsr=(0.01, 0.12, 0.7, 0.08), pan=-0.25, gain=0.3),
            'organ': lambda: mk(ps1.organ_samples(), adsr=(1.2, 1.0, 0.9, 2.0), pan=0.0, gain=0.36),
            'organ_pad': lambda: mk(ps1.organ_samples(), adsr=(0.25, 0.6, 0.85, 1.6), pan=-0.15, gain=0.26),
            'choir_o': lambda: mk(ps1.choir_samples('o'), adsr=(1.4, 1.0, 0.9, 1.8), pan=0.2, gain=0.26),
            'choir_a': lambda: mk(ps1.choir_samples('a'), adsr=(0.04, 0.4, 0.6, 0.6), pan=0.15, gain=0.3),
            'brass': lambda: mk(ps1.brass_samples(), adsr=(0.08, 1.2, 0.6, 0.6), pan=0.1, gain=0.42),
            'flute': lambda: mk(ps1.flute_samples(), adsr=(0.09, 0.4, 0.85, 0.7), pan=0.3, gain=0.36),
            'harp': lambda: mk(ps1.harp_samples(), adsr=(0.002, 2.0, 1.0, 0.6), pan=-0.35, gain=0.22),
            'box': lambda: mk(ps1.harp_samples(), adsr=(0.002, 2.0, 1.0, 0.9), pan=0.35, gain=0.3),   # a music box (the town's, the crypt's)
            'bell': lambda: mk([ps1.bell_sample('D3')], adsr=(0.002, 2.5, 1.0, 2.5), pan=0.05, gain=0.3),
            'bass': lambda: mk(bass_samples(), adsr=(0.01, 0.5, 0.75, 0.15), pan=0.0, gain=0.24),
        }[name]()
        D.rng = keep
        _I[name] = i
    return _I[name]


# ---------------------------------------------------------------- the drums (made at 44.1 kHz, then the console's)
def _ps(x):
    return ps1.adpcm(np.clip(ps1.to_psr(x), -1, 1))


def kick(f0=115, f1=48, d=0.5, tau=0.17):
    y = A.kick(f0, f1, d, tau, 1.8, 0.035)
    c = A.slap(0.006, 1500, 5000)
    y[:len(c)] += c * 0.15
    return _ps(D.lp(y, 3500) * 0.9)


def snare(tone=185, tau=0.13, bright=5500, d=0.45):
    t = tt(d)
    body = np.sin(2 * np.pi * tone * t) * np.exp(-t / 0.06)
    nz = D.bp(D.white(d), 900, bright) * np.exp(-t / tau)
    return _ps(D.lp(body * 0.55 + nz * 1.2, 6500) * 0.7)


def rim():
    t = tt(0.08)
    return _ps((D.bp(D.white(0.08), 1500, 4500) * np.exp(-t / 0.008) + 0.5 * np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.012)) * 0.6)


def hat(open_=False):
    d = 0.3 if open_ else 0.06
    t = tt(d)
    return _ps(D.hp(D.white(d), 6000) * np.exp(-t / (0.12 if open_ else 0.018)) * 0.45)


def shaker():
    t = tt(0.1)
    return _ps(D.bp(D.white(0.1), 3000, 9000) * np.clip(t / 0.012, 0, 1) * np.exp(-t / 0.035) * 0.35)


def brush():
    t = tt(0.25)
    return _ps(D.bp(D.white(0.25), 1500, 6000) * np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.07) * 0.5)


def crash(d=2.2):
    t = tt(d)
    return _ps(D.hp(D.white(d), 3500) * np.exp(-t / 0.55) * 0.45)


def drip(f):
    return _ps(D.bubble(f, 0.6))


# ---------------------------------------------------------------- a song: two passes, the second kept
class Song:
    def __init__(self, bpm, bars, seed, swing=0.06, route=None):
        self.route = route or {}   # instrument -> a bus of its own (the melody's, #163); the same 24 voices
        self.spb = 60.0 / bpm
        self.bars = bars
        self.L = bars * 4 * self.spb
        self.swing = swing
        self.mus = ps1.Sequencer(2 * self.L + 6)
        self.drm = ps1.Sequencer(2 * self.L + 6)
        D.seed(seed)

    def at(self, bar, beat, human=0.0):
        b = beat + (self.swing if abs(beat % 1 - 0.5) < 1e-6 else 0.0)   # the offbeat eighths lag: the swing
        return max(0.0, (bar * 4 + b) * self.spb + (D.rng.uniform(-human, human) if human else 0.0))

    def n(self, name, note, bar, beat, beats, vel=0.8, pan=None, human=0.008, bus=None, **kw):
        ins = I(name)
        bus = bus or self.route.get(name)
        if bus:
            kw['_bus'] = bus
        f = nf(note) if isinstance(note, str) else note
        dur = beats * self.spb
        s = ins.pick(f)
        if not s.loop:   # a one-shot sample lets go before it runs out
            dur = min(dur, len(s.data) / PSR / (f / s.root) * 0.85 - (kw.get('adsr') or ins.adsr)[3])
        t0 = self.at(bar, beat, human)
        v = vel * (1 + D.rng.uniform(-0.08, 0.08))
        for p in (0, 1):   # the same note in both passes
            self.mus.note(ins, f, t0 + p * self.L, max(0.05, dur), v, pan, **kw)

    def chord(self, name, notes, bar, beat, beats, vel=0.6, **kw):
        for k, nt in enumerate(notes):
            self.n(name, nt, bar, beat + 0.01 * k, beats, vel, **kw)

    def d(self, x, bar, beat, gain=1.0, pan=0.0, human=0.006):
        t0 = self.at(bar, beat, human)
        g = gain * (1 + D.rng.uniform(-0.1, 0.1))
        for p in (0, 1):
            self.drm.add(x, t0 + p * self.L, g, pan)

    def render(self, wet=0.32, decay=3.0, dwet=0.12, ddecay=1.0, drums=1.0, buses=None):
        """The mix: the band through the hall; each bus (buses: name -> gain, wet, decay, and an EQ: lp, a dip at
        dip_hz of dip_db) through its own; the drums through a short room."""
        parts = [ps1.hall(self.mus.mix(), decay=decay, wet=wet)]
        buses = buses or {}
        for b in sorted(set(buses) | set(self.mus.bufs)):   # a bus with no settings plays as the band
            o = buses.get(b, {})
            x = self.mus.mix(b)
            if o.get('dip_db'):
                x = peak(x, o['dip_hz'], o['dip_db'], o.get('q', 1.0))
            if o.get('lp'):
                x = _lp(x, o['lp'], 1)
            parts.append(ps1.hall(x, decay=o.get('decay', decay), wet=o.get('wet', wet)) * o.get('gain', 1.0))
        parts.append(ps1.hall(self.drm.mix(), decay=ddecay, wet=dwet) * drums)
        y = np.zeros((max(len(p) for p in parts), 2))
        for p in parts:
            y[:len(p)] += p
        return y


def _lp(x, f, order=2):
    return signal.sosfiltfilt(signal.butter(order, f / (PSR / 2), 'low', output='sos'), x, axis=0)


def peak(x, f, db, q=1.0):
    """A peaking EQ (RBJ) at f: db < 0 dips it (the melody's presence, so it sits in the band)."""
    A_ = 10 ** (db / 40)
    w = 2 * np.pi * f / PSR
    al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A_, -2 * np.cos(w), 1 - al * A_])
    a = np.array([1 + al / A_, -2 * np.cos(w), 1 - al / A_])
    return signal.lfilter(b / a[0], a / a[0], x, axis=0)


def lofi(y, L, wow=0.0013, flutter=0.00018, lp=6200, sat=1.25, crackle=0.5, hiss=0.0025, seed=0):
    """The lofi master on both passes, then the second pass cut out as the loop: tape wow and flutter (a whole number
    of cycles per loop, so it loops), a warm low-pass, a little saturation; vinyl crackle and hiss on top."""
    n = len(y)
    t = np.arange(n) / PSR
    r1 = max(1, round(L * 0.4)) / L
    r2 = max(1, round(L * 5.3)) / L
    dly = (0.004 + wow * np.sin(2 * np.pi * r1 * t) + flutter * np.sin(2 * np.pi * r2 * t)) * PSR
    idx = np.arange(n) - dly
    y = np.stack([np.interp(idx, np.arange(n), y[:, c]) for c in (0, 1)], axis=1)
    y = _lp(y, lp)
    pk = np.max(np.abs(y)) + 1e-9
    y = np.tanh(sat * y / pk) / np.tanh(sat) * pk
    a, b = int(round(L * PSR)), int(round(2 * L * PSR))
    seg = y[a:b].copy()
    # the record: crackle and hiss, made once for the loop's length
    keep = D.rng
    D.seed(seed)
    m = len(seg)
    nz = D.rng.standard_normal(m) * hiss
    pops = np.zeros(m)
    k = D.rng.random(m) < 7.0 / PSR
    pops[k] = D.rng.standard_normal(int(k.sum())) * D.rng.uniform(0.2, 1.0, int(k.sum()))
    pops = signal.lfilter([1, -0.6], [1], pops) * 0.02 * crackle
    rec = _lp(nz + pops, 4500, 1)
    D.rng = keep
    seg[:, 0] += rec
    seg[:, 1] += np.roll(rec, 37)
    return seg


def level(x2):
    """Like the theme: the loudest 300 ms at -18 dB RMS unless the peak would pass -1 dB."""
    m = x2.mean(axis=1)
    w = int(0.3 * PSR)
    st = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, mode='same'))) + 1e-9
    return x2 * min(10 ** (-18 / 20) / st, 10 ** (-1 / 20) / (np.max(np.abs(x2)) + 1e-9))


def write_loop(out_dir, name, x2, pad, br='48k'):
    """A stereo loop at the console's rate, LOOP_PAD of wrap-around on both sides (as make.py's loops)."""
    p = int(round(pad * PSR))
    x2 = np.concatenate([x2[-p:], x2, x2[:p]])
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, PSR, (np.clip(x2, -1, 1) * 32767).astype(np.int16))
        tmp = f.name
    dst = os.path.join(out_dir, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '2', '-ar', str(PSR), '-b:a', br,
                    '-map_metadata', '-1', '-write_xing', '1', dst], check=True)
    os.unlink(tmp)


# ---------------------------------------------------------------- the melody's place in the mix (#163)
# The melody on its own bus: about 4 dB over the rest of the band (A-weighted, where it plays), a little dip in its
# presence and a little more hall, so it sings inside the band, not on top of it (0.110.0 had it 14 dB over).
# The music box keeps its intro level (it was never over); at the end, under the flute, it only echoes.
TOWN_BUSES = {'lead': dict(gain=0.32, wet=0.4, dip_hz=2600, dip_db=-3),
              'box': dict(gain=0.92, wet=0.36, dip_hz=3000, dip_db=-1.5)}
CRYPT_BUSES = {'lead': dict(gain=0.31, wet=0.38, dip_hz=2600, dip_db=-3)}


# ---------------------------------------------------------------- Ravenhold: the town
def town():
    """Ravenhold after the sky's judgment: cozy and warm, sad, and still hoping, like a JRPG town where something bad
    has happened (#162). D major with its borrowed minor iv (the bittersweet turn), 72 BPM, 24 bars: a music box alone
    by the fire, then the flute sings over a harp and warm strings; the middle falls to B minor and lifts on C major
    (hope); a soft brushed beat, a bell far off, rain on the roofs."""
    s = Song(72, 24, 31000, swing=0.06, route={'flute': 'lead', 'box': 'box'})
    intro = [('D', ['D3', 'F#3', 'A3'], 'D2'), ('Bm', ['B2', 'D3', 'F#3'], 'B1'), ('G', ['G2', 'B2', 'D3'], 'G1'), ('A', ['A2', 'C#3', 'E3'], 'A1')]
    a_ = [('D', ['D3', 'F#3', 'A3', 'D4'], 'D2'), ('Bm', ['B2', 'D3', 'F#3', 'B3'], 'B1'), ('G', ['G2', 'B2', 'D3', 'G3'], 'G1'),
          ('Gm', ['G2', 'Bb2', 'D3', 'G3'], 'G1'), ('D/F#', ['F#2', 'A2', 'D3', 'F#3'], 'F#1'), ('Em7', ['E3', 'G3', 'B3', 'D4'], 'E2'),
          ('Gm6', ['G2', 'Bb2', 'D3', 'E3'], 'G1'), ('A7', ['A2', 'C#3', 'E3', 'G3'], 'A1')]
    b_ = [('Bm', ['B2', 'D3', 'F#3', 'B3'], 'B1'), ('F#m', ['F#2', 'A2', 'C#3', 'F#3'], 'F#1'), ('G', ['G2', 'B2', 'D3', 'G3'], 'G1'),
          ('D/F#', ['F#2', 'A2', 'D3', 'F#3'], 'F#1'), ('Em', ['E2', 'G2', 'B2', 'E3'], 'E1'), ('Bm/D', ['D3', 'F#3', 'B3'], 'D2'),
          ('Cmaj7', ['C3', 'E3', 'G3', 'B3'], 'C2'), ('A', ['A2', 'C#3', 'E3', 'A3'], 'A1')]
    a2 = [('D', ['D3', 'F#3', 'A3', 'D4'], 'D2'), ('Bm', ['B2', 'D3', 'F#3', 'B3'], 'B1'), ('Gm', ['G2', 'Bb2', 'D3', 'G3'], 'G1'),
          ('A7', ['A2', 'C#3', 'E3', 'G3'], 'A1')]
    prog = intro + a_ + b_ + a2
    for bar, (_, ch, root) in enumerate(prog):
        s.chord('strings', ch, bar, 0, 4.15, 0.42 if bar < 2 else 0.55 if bar < 12 or bar >= 20 else 0.62)
        if bar >= 2:   # the harp turns over the chord, eighths, softly
            tones = [nf(x) for x in ch] + [nf(x) * 2 for x in ch]
            order = [0, 2, 4, 3, 1, 3, 5, 2]
            for i in range(8):
                s.n('harp', tones[order[i] % len(tones)] * 2, bar, i * 0.5, 1.4, (0.48 if i % 4 == 0 else 0.34) * (0.7 if bar < 4 else 1))
            r = nf(root)
            s.n('bass', r, bar, 0, 1.8, 0.7)
            s.n('bass', r * 1.5, bar, 2, 1.4, 0.45)
        if 12 <= bar < 20:   # the sad middle: a choir hums under it
            s.chord('choir_o', ch[:3], bar, 0, 4.1, 0.45)
    # the music box by the fire (the intro, and again at the end)
    for bar, notes in ((0, ['A5', 'F#5', 'D5', 'F#5']), (1, ['F#5', 'D5', 'B4', 'D5']), (2, ['G5', 'D5', 'B4', 'D5']), (3, ['E5', 'C#5', 'A4', 'G5']),
                       (20, ['A5', 'F#5', 'D5', 'A5']), (21, ['F#5', 'D5', 'B4', 'F#5']), (22, ['G5', 'D5', 'Bb4', 'D5']), (23, ['E5', 'C#5', 'A4', 'E5'])):
        for i, nt in enumerate(notes):
            s.n('box', nf(nt), bar, i, 1.8, (1.3 - 0.1 * i) * (0.7 if bar >= 20 else 1), human=0.012)
    mel = [(4, 0, 'F#5', 2), (4, 2, 'E5', 1), (4, 3, 'D5', 1), (5, 0, 'B4', 3), (5, 3, 'A4', 0.5), (5, 3.5, 'B4', 0.5),
           (6, 0, 'D5', 1.5), (6, 1.5, 'E5', 0.5), (6, 2, 'D5', 1), (6, 3, 'B4', 1), (7, 0, 'Bb4', 3), (7, 3, 'A4', 1),
           (8, 0, 'A4', 1), (8, 1, 'D5', 1), (8, 2, 'F#5', 1.5), (8, 3.5, 'E5', 0.5), (9, 0, 'G5', 2), (9, 2, 'F#5', 1), (9, 3, 'E5', 1),
           (10, 0, 'D5', 1.5), (10, 1.5, 'Bb4', 0.5), (10, 2, 'E5', 2), (11, 0, 'C#5', 1), (11, 1, 'E5', 1), (11, 2, 'A4', 2),
           (12, 0, 'F#5', 3), (12, 3, 'E5', 1), (13, 0, 'C#5', 2), (13, 2, 'A4', 2), (14, 0, 'B4', 1.5), (14, 1.5, 'D5', 0.5), (14, 2, 'G5', 2),
           (15, 0, 'F#5', 3.5), (16, 0, 'G5', 1), (16, 1, 'F#5', 1), (16, 2, 'E5', 1), (16, 3, 'D5', 1), (17, 0, 'D5', 2), (17, 2, 'B4', 2),
           (18, 0, 'E5', 2), (18, 2, 'G5', 1), (18, 3, 'E5', 1), (19, 0, 'D5', 2), (19, 2, 'C#5', 2),
           (20, 0, 'F#5', 2), (20, 2, 'A5', 1), (20, 3, 'F#5', 1), (21, 0, 'E5', 2), (21, 2, 'D5', 1), (21, 3, 'B4', 1),
           (22, 0, 'D5', 2), (22, 2, 'Bb4', 2), (23, 0, 'A4', 2), (23, 2, 'C#5', 1), (23, 3, 'E5', 1)]
    for bar, beat, nt, beats in mel:
        s.n('flute', nt, bar, beat, beats * 0.95, 0.95, human=0.012)
    for bar in (12,):
        s.n('bell', 'D3', bar, 0, 6, 0.3, pan=-0.4)
    # the beat: soft and brushed, from bar 5
    K, S_, Rm, Sh, Br = kick(100, 55, 0.3, 0.1), snare(180, 0.08, 4000), rim(), shaker(), brush()
    for bar in range(4, 24):
        s.d(K, bar, 0, 0.7)
        s.d(K, bar, 2.5, 0.5)
        s.d(Br, bar, 1, 0.55, 0.05)
        s.d(S_, bar, 3, 0.3, 0.05)
        s.d(Br, bar, 3, 0.55, 0.05)
        for e in range(8):
            s.d(Sh, bar, e * 0.5, 0.45 if e % 2 else 0.28, 0.3)
        if bar % 4 == 3:
            s.d(Rm, bar, 3.5, 0.3, -0.2)
    y = s.render(wet=0.3, decay=2.8, dwet=0.12, ddecay=0.9, drums=0.5, buses=TOWN_BUSES)
    n = len(y)
    keep = D.rng
    D.seed(31001)
    rain = signal.sosfilt(signal.butter(2, [600 / (PSR / 2), 4000 / (PSR / 2)], 'band', output='sos'), D.rng.standard_normal(n)) * 0.01
    D.rng = keep
    y[:, 0] += rain
    y[:, 1] += np.roll(rain, 911)
    return lofi(y, s.L, wow=0.0014, lp=5600, crackle=0.6, seed=31002), s.L


# ---------------------------------------------------------------- the Crypt: the dungeon
def dungeon():
    """Down in the crypts, on the move (#162): a battle-ready theme that doesn't tire, since it is heard the most.
    D minor with a Dorian lift, 96 BPM, 32 bars: a driving bass and string ostinato, a lofi breakbeat, the organ and
    the choir in the dark; the flute carries the theme, the choir and strings answer, a harp sparkles in the third part;
    a bell and the timpani mark the sections. No crashes, no brass stabs."""
    s = Song(96, 32, 32000, swing=0.04, route={'flute': 'lead'})
    prog = [('D2', ['D3', 'F3', 'A3']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']),
            ('D2', ['D3', 'F3', 'A3']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('A1', ['A2', 'C#3', 'E3']),
            ('G1', ['G2', 'Bb2', 'D3']), ('D2', ['D3', 'F3', 'A3']), ('Eb2', ['Eb3', 'G3', 'Bb3']), ('C2', ['C3', 'E3', 'G3']),
            ('G1', ['G2', 'Bb2', 'D3']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('A1', ['A2', 'C#3', 'E3', 'G3']),
            ('D2', ['D3', 'F3', 'A3']), ('C2', ['C3', 'E3', 'G3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('A1', ['A2', 'C#3', 'E3']),
            ('D2', ['D3', 'F3', 'A3']), ('F1', ['F2', 'A2', 'C3']), ('G1', ['G2', 'B2', 'D3']), ('A1', ['A2', 'C#3', 'E3']),
            ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F3', 'A3']), ('D2', ['D3', 'F3', 'A3']),
            ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C#3', 'E3']), ('A1', ['A2', 'C#3', 'E3', 'G3'])]
    bass_pat = [0, 0, 12, 0, 7, 0, 12, 7]   # eighths over the root
    for bar, (root, ch) in enumerate(prog):
        r = nf(root)
        for e, st in enumerate(bass_pat):
            s.n('bass', r * 2 ** (st / 12), bar, e * 0.5, 0.42, 0.62 if e in (0, 4) else 0.45, human=0.004)
        # the strings ostinato: the chord broken in eighths, an octave up
        tones = [nf(x) * 2 for x in ch]
        for e in range(8):
            s.n('ostinato', tones[[0, 1, 2, 1][e % 4] % len(tones)], bar, e * 0.5, 0.4, 0.42 if e % 2 == 0 else 0.3, human=0.004)
        s.chord('organ_pad', ch, bar, 0, 4.1, 0.3)
        if 8 <= bar < 16 or bar >= 24:
            s.chord('choir_o', ch, bar, 0, 4.1, 0.45)
        if 16 <= bar < 24:   # the harp sparkles
            sp = [nf(x) * 4 for x in ch]
            for e in range(8):
                s.n('harp', sp[[0, 1, 2, 1, 2, 0, 1, 2][e] % len(sp)], bar, e * 0.5, 0.8, 0.3, human=0.006)
    lead = [(0, 0, 'D5', 1.5), (0, 1.5, 'E5', 0.5), (0, 2, 'F5', 1), (0, 3, 'A5', 1), (1, 0, 'G5', 1.5), (1, 1.5, 'F5', 0.5), (1, 2, 'E5', 2),
            (2, 0, 'D5', 1), (2, 1, 'F5', 1), (2, 2, 'G5', 1), (2, 3, 'F5', 1), (3, 0, 'E5', 3), (3, 3, 'C5', 1),
            (4, 0, 'D5', 1.5), (4, 1.5, 'E5', 0.5), (4, 2, 'F5', 1), (4, 3, 'A5', 1), (5, 0, 'G5', 1), (5, 1, 'A5', 1), (5, 2, 'C6', 1.5), (5, 3.5, 'A5', 0.5),
            (6, 0, 'Bb5', 2), (6, 2, 'A5', 1), (6, 3, 'G5', 1), (7, 0, 'A5', 2), (7, 2, 'G5', 0.5), (7, 2.5, 'F5', 0.5), (7, 3, 'E5', 1),
            (16, 0, 'A5', 2), (16, 2, 'F5', 1), (16, 3, 'D5', 1), (17, 0, 'E5', 1.5), (17, 1.5, 'G5', 0.5), (17, 2, 'C6', 2),
            (18, 0, 'Bb5', 1.5), (18, 1.5, 'A5', 0.5), (18, 2, 'G5', 1), (18, 3, 'F5', 1), (19, 0, 'E5', 2), (19, 2, 'C#5', 2),
            (20, 0, 'D5', 1), (20, 1, 'F5', 1), (20, 2, 'A5', 1), (20, 3, 'D6', 1), (21, 0, 'C6', 2), (21, 2, 'A5', 1), (21, 3, 'F5', 1),
            (22, 0, 'B5', 2), (22, 2, 'G5', 1), (22, 3, 'D5', 1), (23, 0, 'E5', 2), (23, 2, 'C#5', 1), (23, 3, 'A4', 1),
            (24, 0, 'F5', 0.5), (24, 0.5, 'G5', 0.5), (24, 1, 'A5', 1), (25, 0, 'G5', 0.5), (25, 0.5, 'A5', 0.5), (25, 1, 'C6', 1),
            (26, 0, 'A5', 3), (26, 3, 'G5', 0.5), (26, 3.5, 'F5', 0.5), (27, 0, 'D5', 4),
            (28, 0, 'F5', 0.5), (28, 0.5, 'G5', 0.5), (28, 1, 'A5', 1), (29, 0, 'G5', 1), (29, 1, 'E5', 1), (29, 2, 'C5', 1),
            (30, 0, 'E5', 2), (30, 2, 'D5', 1), (30, 3, 'C#5', 1), (31, 0, 'A4', 4)]
    for bar, beat, nt, beats in lead:
        s.n('flute', nt, bar, beat, beats * 0.93, 0.95, human=0.006)
        s.n('ostinato', nf(nt) / 2, bar, beat, beats * 0.9, 0.3, human=0.006)   # strings an octave under: body
    answer = [(8, 0, 'Bb4', 2), (8, 2, 'D5', 2), (9, 0, 'A4', 4), (10, 0, 'G4', 2), (10, 2, 'Bb4', 2), (11, 0, 'C5', 2), (11, 2, 'E5', 2),
              (12, 0, 'D5', 2), (12, 2, 'Bb4', 2), (13, 0, 'A4', 2), (13, 2, 'F4', 2), (14, 0, 'F4', 2), (14, 2, 'D5', 2), (15, 0, 'C#5', 2), (15, 2, 'E5', 2)]
    for bar, beat, nt, beats in answer:
        s.n('strings', nt, bar, beat, beats * 1.02, 0.75, human=0.006)
        s.n('choir_a', nt, bar, beat, beats * 0.95, 0.4, human=0.006, adsr=(0.12, 0.5, 0.75, 0.6))
    for bar in (0, 16):
        s.n('bell', 'A1', bar, 0, 5, 0.35, pan=0.3)
    for bar in (0, 8, 16, 24):
        s.d(timp_hit(prog[bar][0], 1.4, 0.7, 3400 + bar), bar, 0, 0.55)
    # the breakbeat: kick and hats from the top, the snare from bar 3
    K, S_, Rm, H, Ho = kick(118, 52, 0.38, 0.11), snare(195, 0.11, 5500), rim(), hat(), hat(True)
    for bar in range(32):
        s.d(K, bar, 0, 0.85)
        s.d(K, bar, 0.75, 0.45)
        s.d(K, bar, 2.5, 0.7)
        if bar >= 2:
            s.d(S_, bar, 1, 0.6, 0.05)
            s.d(S_, bar, 3, 0.65, 0.05)
            if bar % 2:
                s.d(S_, bar, 3.75, 0.2, 0.05)   # a ghost
        for e in range(8):
            s.d(H, bar, e * 0.5, 0.36 if e % 2 == 0 else 0.24, 0.3)
        if bar % 4 == 3:
            s.d(Ho, bar, 3.5, 0.3, 0.3)
        if bar % 8 == 7:
            s.d(Rm, bar, 3.25, 0.3, -0.2)
    y = s.render(wet=0.3, decay=2.6, dwet=0.12, ddecay=0.9, drums=0.62, buses=CRYPT_BUSES)
    return lofi(y, s.L, wow=0.0011, flutter=0.00016, lp=6000, crackle=0.5, seed=32002), s.L


# ---------------------------------------------------------------- Judgment: a boss fight
def boss():
    """The fight of the night. D minor and its Phrygian dominant, 96 BPM, 24 bars. A driving ostinato in the low
    strings and the bass, the choir stabbing on every change, the organ under it, dark horns carrying the theme,
    timpani, a bell tolling every eight bars, a harder lofi beat."""
    s = Song(96, 24, 33000, swing=0.03)
    prog = [('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('G1', ['G2', 'Bb2', 'D3']), ('A1', ['A2', 'C#3', 'E3']),
            ('D2', ['D3', 'F3', 'A3']), ('Eb2', ['Eb3', 'G3', 'Bb3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C#3', 'E3', 'G3']),
            ('Bb1', ['Bb2', 'D3', 'F3']), ('G1', ['G2', 'Bb2', 'D3']), ('Eb2', ['Eb3', 'G3', 'Bb3']), ('A1', ['A2', 'C#3', 'E3'])]
    pat = [0, 0, 12, 0, 3, 0, 10, 0]   # semitones over the root, eighths
    for k, (root, ch) in enumerate(prog):
        bar = 2 * k
        r = nf(root)
        for b2 in (0, 1):
            for e, st in enumerate(pat):
                acc = 1.0 if e in (0, 4) else 0.7
                s.n('ostinato', r * 2 ** (st / 12) * 2, bar + b2, e * 0.5, 0.45, 0.8 * acc, human=0.004)
                s.n('bass', r * 2 ** (st / 12), bar + b2, e * 0.5, 0.45, 0.5 * acc, human=0.004)
        s.chord('choir_a', ch, bar, 0, 1.4, 0.75)
        s.chord('organ_pad', ch, bar, 0, 8.0, 0.4)
        s.d(timp_hit(root), bar, 0, 0.8)
    mel = [(8, 0, 'D4', 1.5), (8, 1.5, 'F4', 0.5), (8, 2, 'A4', 2), (9, 0, 'G4', 1), (9, 1, 'F4', 1), (9, 2, 'E4', 2),
           (10, 0, 'Eb4', 1.5), (10, 1.5, 'G4', 0.5), (10, 2, 'Bb4', 2), (11, 0, 'A4', 3), (11, 3, 'G4', 1),
           (12, 0, 'G4', 1.5), (12, 1.5, 'E4', 0.5), (12, 2, 'C4', 2), (13, 0, 'E4', 2), (13, 2, 'G4', 2),
           (14, 0, 'A4', 2), (14, 2, 'C#5', 2), (15, 0, 'A4', 4),
           (16, 0, 'D5', 2), (16, 2, 'Bb4', 1), (16, 3, 'A4', 1), (17, 0, 'G4', 3), (17, 3, 'A4', 1),
           (18, 0, 'Bb4', 1.5), (18, 1.5, 'A4', 0.5), (18, 2, 'G4', 2), (19, 0, 'D4', 4),
           (20, 0, 'Eb4', 1), (20, 1, 'G4', 1), (20, 2, 'Bb4', 2), (21, 0, 'C5', 2), (21, 2, 'Bb4', 1), (21, 3, 'G4', 1),
           (22, 0, 'A4', 2), (22, 2, 'C#5', 2), (23, 0, 'E5', 1), (23, 1, 'D5', 1), (23, 2, 'C#5', 2)]
    for bar, beat, nt, beats in mel:
        s.n('brass', nt, bar, beat, beats * 0.92, 1.0, human=0.006)
        s.n('brass', nf(nt) / 2, bar, beat, beats * 0.92, 0.45, human=0.006)   # the octave under it
    for bar in (0, 8, 16):
        s.n('bell', 'A1', bar, 0, 5, 0.5, pan=-0.2)
    # timpani rolls into each section
    for bar in (7, 15, 23):
        for i in range(8):
            s.d(timp_hit('A1', 0.5, 0.3 + 0.08 * i, 3300 + i), bar, 2 + i * 0.25, 0.5)
    K, S_, H, Hc = kick(125, 55, 0.35, 0.1), snare(200, 0.12, 6000), hat(), crash()
    for bar in range(24):
        for b in (0, 0.75, 2, 2.5):
            s.d(K, bar, b, 0.9 if b in (0, 2) else 0.6)
        s.d(S_, bar, 1, 0.7, 0.05)
        s.d(S_, bar, 3, 0.75, 0.05)
        for e in range(16):
            s.d(H, bar, e * 0.25, 0.4 if e % 4 == 2 else 0.22, 0.3)
        if bar % 8 == 0:
            s.d(Hc, bar, 0, 0.6, -0.3)
    y = s.render(wet=0.26, decay=2.4, dwet=0.12, ddecay=0.8, drums=0.7)
    return lofi(y, s.L, wow=0.0009, flutter=0.00014, lp=6800, sat=1.5, crackle=0.35, seed=33002), s.L


def timp_hit(note, d=1.4, vel=0.9, seed=3200):
    return ps1.timpani_hit(nf(note), d, vel, seed=seed)



# ---------------------------------------------------------------- the Vault: the boss floor's build-up (#246)
# tools/sfx/vault_music.py (the design chat's generator, seed 1305, vendored byte for byte): three stems that loop
# together and a one-shot. 60 BPM, 16 bars, exactly 64.000 s. Baked to MP3 like the other tracks, so the encoder pads:
# each stem is written with LOOP_PAD of wrap-around on both sides, the same encoder gives the three the same delay, and
# ui/audio.ts starts all three at one loop point (the earliest of the three), so they stay sample-aligned and the
# loop is exactly VAULT_SEC. The stems are baked at 44,100 Hz -> 22,050 Hz (the generator's own rate; its master rolls
# off at 6.2 kHz) from a tripled periodic copy, so the resampler's edges never touch the seam.
VAULT_SEC = 64.0
VAULT_BR = '64k'


def _to_console(x2, periodic):
    """(2, n) at 44,100 Hz -> (n, 2) at the console's 22,050 Hz."""
    if periodic:
        n = x2.shape[-1]
        y = signal.resample_poly(np.concatenate([x2, x2, x2], axis=-1), 1, 2, axis=-1)
        y = y[:, y.shape[-1] // 3: 2 * y.shape[-1] // 3]
        assert y.shape[-1] == n // 2, (y.shape, n)
    else:
        y = signal.resample_poly(x2, 1, 2, axis=-1)
    return y.T


def bake_vault(out_dir, pad, br=VAULT_BR):
    import vault_music as V
    outs, rep = V.render()
    for k in 'abc':
        y = _to_console(outs[k], True)
        assert abs(len(y) / PSR - VAULT_SEC) < 1e-9, (k, len(y))
        write_loop(out_dir, 'aoj_vault_' + k, y, pad, br)
    y = _to_console(outs['drop'], False)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, PSR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
        tmp = f.name
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '2', '-ar', str(PSR), '-b:a', br,
                    '-map_metadata', '-1', '-write_xing', '1', os.path.join(out_dir, 'aoj_vault_drop.mp3')], check=True)
    os.unlink(tmp)
    return rep


def register(cue, out_dir, pad):
    cue('aoj_vault')(lambda: bake_vault(out_dir, pad))
    for name, fn in (('mus_town', town), ('mus_dungeon', dungeon), ('mus_boss', boss)):
        def bake(fn=fn, name=name):
            y, L = fn()
            assert abs(L - LENGTHS[name]) < 1e-6, (name, L)
            write_loop(out_dir, name, level(y), pad)
        cue(name)(bake)
