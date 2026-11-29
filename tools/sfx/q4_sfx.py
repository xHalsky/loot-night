"""Q4's sounds (#185; claude/loot-night-q4-handoff.md 2.8): Excel's own, the PC's sound card in a 90s office, so none
of the console's chain. Registered into make.py:

    python3 tools/sfx/make.py 'q4_*'

Stand-ins with the reference's timing and shape (design/q4/page/q4r.js, q4rSounds): a 90s sound card's soft square
and triangle blips, a touch of the room. Paweł's own files in src/assets/sfx/own/ replace any of them.
  q4_cell            one note (C5); audio.ts plays it at the cell's pitch: a pentatonic step per cell, each month two
                     semitones higher, a fifth up in Crunch time; the Intern's quieter
  q4_sum             a four-note chord, rolled (pitched per month too)
  q4_stamp_*         the stamp landing: a paper tap (none), a thunk (checked), plus a bell (tidy), two bells
                     (balanced), a low boom and four bells (audit)
  q4_kaching         bills landing: two high notes
  q4_save            a four-note fanfare
  q4_buy             two notes up
  q4_goldup          a golden cell: three high twinkles
  q4_goldgrab        grabbed: a five-note run
  q4_sort            the split-flap: ten ticks, then a rising tone
  q4_fill            Fill Down: a sweep up
  q4_pivot           PivotTable: a ratchet click
  q4_busy            busywork: a paper tick
  q4_ding            not yet: a two-tone ding
The promotion's two are made, not blips (Paweł, 2026-11-29), sample by sample and seeded, ported from the reference
(q4rSynMail, q4rSynCrunch: the same generator, so the same sound as design/q4/audio/):
  q4_mail            new mail with a celebratory twist: a two-tone chime down, a confetti pop, a party horn's toot
                     bending up, a sparkle (1.4 s)
  q4_bin             the mail deleted: paper crumpling into a ball, a crunchy squeeze, its thump into a plastic bin
                     and the bin's rattle (0.8 s); quiet, about 8 dB under the chime (MIX), and paper and plastic,
                     unlike the RPG's trash can (#104)
"""
import math

import numpy as np

import dsp as D
from dsp import SR, secs, place

C5 = 523.25


def _blip(f, dur, wave='square', to=None, vol=1.0):
    """The reference's q4rBlip: 5 ms up, an exponential fall to nothing over dur; a square softened like a sound card."""
    n = secs(dur + 0.02)
    t = np.arange(n) / SR
    fr = f if to is None else f * (to / f) ** np.clip(t / dur, 0, 1)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    if wave == 'square':
        x = np.tanh(3.0 * np.sin(ph))
        x = D.lp(x, min(9000, f * 9))
    elif wave == 'triangle':
        x = 2 / np.pi * np.arcsin(np.sin(ph))
    else:
        x = np.sin(ph)
    env = np.minimum(1, t / 0.005) * np.exp(np.log(0.02) * np.clip(t / dur, 0, 1.2))
    return x * env * vol


def _noise(dur, lp, vol=1.0, seed=1):
    D.seed(seed)
    x = D.lp(D.white(dur + 0.01), lp)
    t = np.arange(len(x)) / SR
    return x / (np.max(np.abs(x)) + 1e-9) * np.minimum(1, t / 0.002) * np.exp(np.log(0.02) * np.clip(t / dur, 0, 1.2)) * vol


def _room(x, wet=0.12):
    """The office: a small, bright room."""
    return D.reverb(x, decay=0.25, wet=wet, bright=7000)


def _seq(parts, d):
    x = np.zeros(secs(d))
    for at, y in parts:
        place(x, y, at)
    return x


def _thunk(vol=1.0):
    return _seq([(0, _noise(0.08, 700, 0.9 * vol, 41)), (0, _blip(110, 0.09, 'square', 70, 0.55 * vol))], 0.2)


def _rng(seed):
    """The reference's q4rRng: a linear congruential generator, so the promotion's two sounds are the reference's."""
    v = [(seed & 0xffffffff) or 1]

    def r():
        v[0] = (v[0] * 1664525 + 1013904223) & 0xffffffff
        return v[0] / 4294967296
    return r


def syn_mail(sr=SR):
    """q4rSynMail: a new-mail chime (two bell tones down), then the twist: a confetti pop, a party horn's toot bending
    up, a sparkle."""
    n = math.ceil(sr * 1.4)
    d = np.zeros(n)
    rnd = _rng(7)
    TAU = 2 * math.pi

    def bell(t0, f, amp, dec):
        i0 = int(t0 * sr)
        t = np.arange(n - i0) / sr
        e = np.exp(-t * dec) * np.minimum(1, t / 0.002)
        keep = ~((t > 0.05) & (e < 1e-4))
        if not keep.all():
            k = int(np.argmin(keep)); t = t[:k]; e = e[:k]
        d[i0:i0 + len(t)] += amp * e * (np.sin(TAU * f * t) + 0.4 * np.sin(TAU * f * 2.76 * t) * np.exp(-t * 8) + 0.18 * np.sin(TAU * f * 5.4 * t) * np.exp(-t * 16))
    bell(0, 1318.5, 0.5, 5)
    bell(0.17, 1046.5, 0.5, 4.5)
    i0 = int(0.4 * sr); prev = 0.0
    for i in range(int(0.05 * sr)):
        x = rnd() * 2 - 1
        d[i0 + i] += 0.3 * (x - prev) * math.exp(-i / sr * 60); prev = x
    i0 = int(0.42 * sr); dur = 0.32; ph = 0.0; lp = 0.0
    for i in range(int(dur * sr)):
        t = i / sr
        f = 480 + 360 * min(1, t / 0.09) + 14 * math.sin(TAU * 11 * t)
        ph += f / sr
        lp += 0.25 * (2 * (ph % 1) - 1 - lp)
        d[i0 + i] += 0.22 * min(1, t / 0.012) * ((dur - t) / 0.08 if t > dur - 0.08 else 1) * lp
    for k, f in enumerate([2093, 2637, 3136, 4186]):
        bell(0.5 + k * 0.055, f, 0.14, 14)
    return d


def syn_crunch(sr=SR):
    """q4rSynCrunch: emptying the bin: paper crumpling (crackles that swell and thin), a crunchy squeeze, the ball's
    soft thump, the plastic bin's rattle."""
    n = math.ceil(sr * 0.8)
    d = np.zeros(n)
    rnd = _rng(11)
    TAU = 2 * math.pi

    def reso(i0, length, f, r, amp, burst):
        w = TAU * f / sr
        a1, a2 = 2 * r * math.cos(w), -r * r
        y1 = y2 = 0.0
        for i in range(length):
            if i0 + i >= n:
                break
            x = rnd() * 2 - 1 if i < burst else ((rnd() * 2 - 1) * 0.2 if i < burst * 2 else 0)
            y = x * (1 - r) + a1 * y1 + a2 * y2
            y2 = y1; y1 = y
            d[i0 + i] += amp * y
    for _ in range(85):   # crisp crackles, a few big
        t0 = 0.38 * rnd(); a = rnd(); amp = (0.15 + 0.85 * a * a) * math.sin(math.pi * t0 / 0.38) ** 0.6
        reso(int(t0 * sr), int(0.015 * sr), 900 + rnd() * 6000, 0.9, amp * 3, int((0.001 + rnd() * 0.005) * sr))
    for c in range(9):    # the crunches: the ball folding in on itself, body and bite
        t0 = 0.04 + c * 0.037 + rnd() * 0.012; amp = 0.7 + 0.3 * rnd()
        reso(int(t0 * sr), int(0.03 * sr), 450 + rnd() * 700, 0.95, amp * 2.2, int(0.004 * sr))
        reso(int(t0 * sr), int(0.02 * sr), 2500 + rnd() * 2500, 0.9, amp * 2.6, int(0.003 * sr))
    i0 = int(0.3 * sr)
    for i in range(int(0.06 * sr)):
        d[i0 + i] += 0.35 * (rnd() * 2 - 1) * math.exp(-i / sr * 30) * (1 if rnd() < 0.35 else 0.2)
    i0 = int(0.46 * sr); ph = 0.0; lp = 0.0
    for i in range(int(0.22 * sr)):
        if i0 + i >= n:
            break
        t = i / sr
        ph += (130 * math.exp(-t * 14) + 55) / sr
        lp += 0.06 * (rnd() * 2 - 1 - lp)
        d[i0 + i] += 0.55 * math.sin(TAU * ph) * math.exp(-t * 22) + 0.5 * lp * math.exp(-t * 30)
    for k, t0 in enumerate([0.5, 0.535, 0.575]):
        reso(int(t0 * sr), int(0.03 * sr), 900 - k * 120, 0.96, (0.35 - k * 0.08) * 4, 30)
    return np.tanh(d * 1.4)   # a little saturation: crunchier


def register(cue, write, kenney):
    def out(name, x, room=True):
        write(name, _room(x) if room else x, 'desk')

    @cue('q4_cell')
    def _cell():
        out('q4_cell', _blip(C5, 0.09, 'square'))

    @cue('q4_sum')
    def _sum():
        out('q4_sum', _seq([(k * 0.05, _blip(C5 * m, 0.12, 'square')) for k, m in enumerate([1, 1.26, 1.5, 2])], 0.4))

    @cue('q4_stamp_none')
    def _none():
        out('q4_stamp_none', _noise(0.05, 1400, 1, 31))

    @cue('q4_stamp_checked')
    def _checked():
        out('q4_stamp_checked', _thunk())

    @cue('q4_stamp_tidy')
    def _tidy():
        out('q4_stamp_tidy', _seq([(0, _thunk()), (0.03, _blip(988, 0.18, 'triangle', vol=0.5))], 0.4))

    @cue('q4_stamp_balanced')
    def _balanced():
        out('q4_stamp_balanced', _seq([(0, _thunk()), *[(0.03 + k * 0.06, _blip(f, 0.3, 'triangle', vol=0.45)) for k, f in enumerate([1318, 1568])]], 0.6))

    @cue('q4_stamp_audit')
    def _audit():
        out('q4_stamp_audit', _seq([(0, _thunk()), (0, _blip(55, 0.4, 'square', 40, 0.8)), *[(0.05 + k * 0.07, _blip(f, 0.45, 'triangle', vol=0.4)) for k, f in enumerate([1046, 1318, 1568, 2093])]], 1.0))

    @cue('q4_kaching')
    def _kaching():
        out('q4_kaching', _seq([(k * 0.06, _blip(f, 0.09, 'triangle')) for k, f in enumerate([2637, 3136])], 0.3))

    @cue('q4_save')
    def _save():
        out('q4_save', _seq([(k * 0.07, _blip(f, 0.1, 'square')) for k, f in enumerate([784, 1046, 1318, 1568])], 0.5))

    @cue('q4_buy')
    def _buy():
        out('q4_buy', _seq([(0, _blip(1568, 0.06, 'square')), (0.06, _blip(2093, 0.16, 'square'))], 0.35))

    @cue('q4_goldup')
    def _goldup():
        out('q4_goldup', _seq([(k * 0.05, _blip(f, 0.08, 'triangle')) for k, f in enumerate([2093, 2637, 3136])], 0.3))

    @cue('q4_goldgrab')
    def _goldgrab():
        out('q4_goldgrab', _seq([(k * 0.04, _blip(f, 0.1, 'square')) for k, f in enumerate([1046, 1318, 1568, 2093, 2637])], 0.4))

    @cue('q4_sort')
    def _sort():
        out('q4_sort', _seq([*[(k * 0.055, _noise(0.03, 3000, 1, 50 + k)) for k in range(10)], (0.6, _blip(784, 0.25, 'square', 1568, 0.8))], 1.0))

    @cue('q4_fill')
    def _fill():
        out('q4_fill', _blip(659, 0.2, 'square', 1318))

    @cue('q4_pivot')
    def _pivot():
        out('q4_pivot', _seq([(0, _noise(0.04, 2200, 1, 61)), (0.03, _blip(392, 0.08, 'square', vol=0.6))], 0.2))

    @cue('q4_busy')
    def _busy():
        out('q4_busy', _noise(0.03, 2500, 1, 71))

    @cue('q4_ding')
    def _ding():
        out('q4_ding', _seq([(0, _blip(880, 0.08, 'sine')), (0.08, _blip(660, 0.14, 'sine'))], 0.35))

    @cue('q4_mail')
    def _mail():
        out('q4_mail', syn_mail(), room=False)

    @cue('q4_bin')
    def _bin():
        out('q4_bin', syn_crunch(), room=False)
