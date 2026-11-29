"""Title theme and the press sound for Baby, Wait. I'm Trying To Loot.

PC-98 dating-sim sound (an OPNA-style FM chip: 2-operator FM voices, SSG square arpeggios, a small rhythm section)
over King's Field's somber ground (a low choir pad, a church bell, a long dark hall). D minor, 70 bpm, 20 bars,
a seamless loop. Every voice is synthesised here; nothing is sampled.
"""
import numpy as np
from scipy.signal import lfilter, butter
import wave, sys

SR = 44100
BPM = 70.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def N(name):  # 'D3', 'Bb4', 'C#5'
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    n = names[name[0]]
    i = 1
    while name[i] in '#b':
        n += 1 if name[i] == '#' else -1
        i += 1
    return n + 12 * (int(name[i:]) + 1)


def env_adsr(n, a, d, s, r, hold):
    """attack, decay (s), sustain level, release (s); hold = seconds before release."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip((t - hold) / max(r, 1e-4), 0, 1)
    return e * np.where(t > hold, np.exp(-5 * rel) * (1 - rel), 1)


# ---------------- voices ----------------
def fm_epiano(f, dur, vel=1.0):
    n = int((dur + 2.2) * SR)
    t = np.arange(n) / SR
    hi = min(1.0, 700.0 / f)
    idx = (0.3 + 3.2 * np.exp(-t / 0.35)) * (0.5 + 0.5 * hi)
    tine = 1.1 * np.exp(-t / 0.025) * (1.0 if f * 14 < 9000 else 0.0)
    mod = idx * np.sin(2 * np.pi * f * t) + tine * np.sin(2 * np.pi * 14 * f * t)
    y = np.sin(2 * np.pi * f * t + mod)
    amp = np.exp(-t / 1.6) * np.minimum(1, t / 0.002)
    rel = np.clip((t - dur) / 0.35, 0, 1)
    return y * amp * (1 - rel) * vel


def fm_lead(f, dur, vel=1.0):
    n = int((dur + 0.6) * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.0045 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - 0.22) / 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    idx = 1.4 + 0.9 * np.exp(-t / 0.08)
    y = np.sin(ph + idx * np.sin(2 * ph))
    y += 0.25 * np.sin(2 * ph + 0.6 * np.sin(ph))  # a little second operator brightness
    return y * env_adsr(n, 0.018, 0.25, 0.78, 0.28, dur) * vel


def fm_bass(f, dur, vel=1.0):
    n = int((dur + 0.4) * SR)
    t = np.arange(n) / SR
    idx = 1.3 + 3.0 * np.exp(-t / 0.12)
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    return y * env_adsr(n, 0.004, 0.5, 0.55, 0.12, dur) * vel


def ssg_square(f, dur, vel=1.0):
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 40, 2):  # the SSG's square, band-limited
        if f * k > 12000:
            break
        y += np.sin(2 * np.pi * f * k * t) / k * 4 / np.pi
    return y * np.exp(-t / 0.11) * np.minimum(1, t / 0.001) * vel


def choir_pad(freqs, dur, vel=1.0):
    """a low 'oo' choir / string pad: detuned saws, a dark low-pass and two vowel formants, slow attack."""
    n = int((dur + 2.0) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f in freqs:
        for det in (-0.006, 0.0, 0.0055):
            ff = f * (1 + det) * (1 + 0.002 * np.sin(2 * np.pi * (0.3 + det * 40) * t))
            ph = 2 * np.pi * np.cumsum(ff) / SR
            for k in range(1, 14):  # a band-limited saw: no aliasing to fold into the pad
                if f * k > 6000:
                    break
                y += np.sin(k * ph) / k * 1.2
    b, a = butter(2, 1100 / (SR / 2))
    base = lfilter(b, a, y)
    out = 0.6 * base
    for fc, bw, g in ((320, 120, 1.0), (800, 200, 0.55)):
        bb, aa = butter(2, [(fc - bw / 2) / (SR / 2), (fc + bw / 2) / (SR / 2)], btype='band')
        out += g * lfilter(bb, aa, y)
    return out * env_adsr(n, 0.9, 2.0, 0.85, 1.6, dur) * vel / max(1, len(freqs) * 3) * 1.4


def bell(f, vel=1.0, length=6.0):
    n = int(length * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for r, a, d in ((0.5, 1.0, 3.5), (1.0, 0.8, 2.6), (1.183, 0.45, 2.0), (1.506, 0.5, 1.6), (2.0, 0.35, 1.3),
                    (2.514, 0.25, 0.9), (2.662, 0.2, 0.8), (3.011, 0.15, 0.6), (4.166, 0.1, 0.4)):
        y += a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.28)) * np.exp(-t / d)
    return y * np.minimum(1, t / 0.003) * vel * 0.3


def kick(vel=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = 45 + 80 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) * vel


def snare(vel=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    b, a = butter(2, [1200 / (SR / 2), 7000 / (SR / 2)], btype='band')
    return (lfilter(b, a, noise) * np.exp(-t / 0.07) * 0.9 + np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) * 0.5) * vel


def hat(vel=1.0, open_=False):
    n = int((0.25 if open_ else 0.05) * SR)
    t = np.arange(n) / SR
    noise = np.sign(rng.standard_normal(n))  # the SSG's noise is a 1-bit noise
    b, a = butter(2, 7000 / (SR / 2), btype='high')
    return lfilter(b, a, noise) * np.exp(-t / (0.08 if open_ else 0.012)) * vel


# ---------------- the hall ----------------
def _comb(x, dl, g, damp):
    y = np.zeros(len(x))
    for st in range(0, len(x), dl):
        en = min(st + dl, len(x))
        seg = x[st:en].copy()
        if st >= dl:
            p = y[st - dl:en - dl]
            p1 = y[max(0, st - dl - 1):en - dl - 1] if st - dl - 1 >= 0 else np.r_[0.0, y[:en - dl - 1]]
            seg += g * ((1 - damp) * p + damp * p1)
        y[st:en] = seg
    return y


def _allpass(x, dl, g=0.5):
    y = np.zeros(len(x))
    xd = np.r_[np.zeros(dl), x[:-dl]]
    for st in range(0, len(x), dl):
        en = min(st + dl, len(x))
        seg = -g * x[st:en] + xd[st:en]
        if st >= dl:
            seg += g * y[st - dl:en - dl]
        y[st:en] = seg
    return y


def hall(x, seconds=3.2, damp=0.35, side=0):
    """A long dark hall: eight parallel damped combs and four all-passes (Freeverb's shape)."""
    combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116]
    allp = [556, 441, 341, 225]
    sp = 23 * side
    out = np.zeros_like(x)
    for c in combs:
        dl = int((c + sp) * SR / 44100)
        g = 10 ** (-3 * dl / SR / seconds)
        out += _comb(x, dl, g, damp)
    out /= len(combs)
    for ap in allp:
        out = _allpass(out, int((ap + sp) * SR / 44100))
    lb, la = butter(1, 4200 / (SR / 2))
    return lfilter(lb, la, out)


# ---------------- the score ----------------
CH = {  # bass, chord tones
    'Dm9': ('D2', ['F3', 'A3', 'C4', 'E4']), 'Bbmaj7': ('Bb1', ['D4', 'F4', 'A4', 'Bb3']), 'Gm9': ('G1', ['Bb3', 'D4', 'F4', 'A4']),
    'A7sus': ('A1', ['D4', 'E4', 'G4', 'A3']), 'A7': ('A1', ['C#4', 'E4', 'G4', 'A3']), 'F/C': ('C2', ['F3', 'A3', 'C4', 'E4']),
    'Ebmaj7': ('Eb2', ['G3', 'Bb3', 'D4', 'Eb4']), 'Fmaj7': ('F1', ['A3', 'C4', 'E4', 'F4']), 'C/E': ('E2', ['G3', 'C4', 'E4', 'G4']),
    'Dm7': ('D2', ['F3', 'A3', 'C4', 'D4']), 'Am7': ('A1', ['C4', 'E4', 'G4', 'A3']), 'Gm7': ('G1', ['Bb3', 'D4', 'F4', 'G3']),
}
# 20 bars; a bar may split in two halves
PROG = [['Dm9'], ['Bbmaj7'], ['Ebmaj7'], ['A7sus', 'A7'],
        ['Dm9'], ['Bbmaj7'], ['Gm9'], ['A7sus', 'A7'], ['Dm9'], ['F/C'], ['Bbmaj7'], ['Ebmaj7'],
        ['Fmaj7'], ['C/E'], ['Dm7'], ['Am7'], ['Bbmaj7'], ['Gm7'], ['Ebmaj7'], ['A7sus', 'A7']]
# the melody: (bar, beat, beats, note); bars counted from 0
MEL = [
    (4, 1, .5, 'A4'), (4, 1.5, .5, 'C5'), (4, 2, 1.5, 'D5'), (4, 3.5, .5, 'E5'),
    (5, 0, 2, 'F5'), (5, 2, .5, 'E5'), (5, 2.5, .5, 'D5'), (5, 3, 1, 'C5'),
    (6, 0, 1.5, 'D5'), (6, 1.5, .5, 'Bb4'), (6, 2, 1, 'A4'), (6, 3, 1, 'G4'),
    (7, 0, 2, 'A4'), (7, 2, 1, 'C#5'), (7, 3, 1, 'E5'),
    (8, 0, 1.5, 'F5'), (8, 1.5, .5, 'E5'), (8, 2, 1, 'D5'), (8, 3, 1, 'A4'),
    (9, 0, 1.5, 'C5'), (9, 1.5, .5, 'D5'), (9, 2, 1, 'E5'), (9, 3, 1, 'F5'),
    (10, 0, 2, 'G5'), (10, 2, .5, 'F5'), (10, 2.5, .5, 'E5'), (10, 3, 1, 'D5'),
    (11, 0, 2, 'Eb5'), (11, 2, 1, 'D5'), (11, 3, 1, 'Bb4'),
    (12, 0, 1.5, 'A5'), (12, 1.5, .5, 'G5'), (12, 2, 1, 'F5'), (12, 3, 1, 'E5'),
    (13, 0, 2, 'E5'), (13, 2, 1, 'G5'), (13, 3, 1, 'C6'),
    (14, 0, 2, 'A5'), (14, 2, .5, 'G5'), (14, 2.5, .5, 'F5'), (14, 3, 1, 'E5'),
    (15, 0, 2, 'E5'), (15, 2, 1, 'C5'), (15, 3, 1, 'A4'),
    (16, 0, 1, 'D5'), (16, 1, 1, 'F5'), (16, 2, 1.5, 'A5'), (16, 3.5, .5, 'G5'),
    (17, 0, 1, 'F5'), (17, 1, 1, 'D5'), (17, 2, 1, 'Bb4'), (17, 3, 1, 'G4'),
    (18, 0, 1, 'G4'), (18, 1, 1, 'Bb4'), (18, 2, 1, 'Eb5'), (18, 3, 1, 'D5'),
    (19, 0, 2, 'E5'), (19, 2, 1, 'C#5'), (19, 3, 1, 'A4'),
]


def render_theme():
    bars = len(PROG)
    L = int(bars * BAR * SR)
    pad_len = L + int(8 * SR)
    dry = {k: np.zeros((2, pad_len)) for k in ('ep', 'lead', 'bass', 'ssg', 'pad', 'bell', 'drums')}

    def add(bus, sig, t0, pan=0.0, gain=1.0):
        i = int(t0 * SR)
        n = min(len(sig), pad_len - i)
        if n <= 0:
            return
        lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        dry[bus][0, i:i + n] += sig[:n] * lg * gain * 1.414
        dry[bus][1, i:i + n] += sig[:n] * rg * gain * 1.414

    for b, chords in enumerate(PROG):
        t_bar = b * BAR
        intro = b < 4
        section_b = b >= 12
        for h, name in enumerate(chords):
            half = len(chords) == 2
            t0 = t_bar + (2 * BEAT if half and h == 1 else 0)
            span = BAR / len(chords)
            bass, tones = CH[name]
            notes = [N(x) for x in tones]
            # the choir pad holds the chord
            add('pad', choir_pad([mtof(n - 12) for n in sorted(notes)[:3]] + [mtof(N(bass) + 12)], span - 0.05, 0.9), t0, 0.0, 1.0)
            # FM e-piano: broken chord in eighths
            seq = sorted(notes) + sorted(notes)[1:3][::-1]
            for k in range(int(span / (BEAT / 2))):
                n = seq[k % len(seq)] + (12 if (k % 8) in (3, 4) else 0)
                vel = (0.75 if k % 2 == 0 else 0.5) * (0.85 if intro else 1.0)
                add('ep', fm_epiano(mtof(n), BEAT / 2 * 0.9, vel), t0 + k * BEAT / 2, -0.35, 0.26)
            if not intro:
                # FM bass: the root, a push on the "and" of 2, the fifth on 3
                r = N(bass)
                pat = [(0, 1.4, r, 1.0), (1.5, 0.45, r + 12, 0.6), (2, 1.4, r + 7, 0.85), (3.5, 0.4, r + 12, 0.55)]
                for (bt, du, nn, v) in pat:
                    if bt * BEAT < span - 1e-6:
                        add('bass', fm_bass(mtof(nn), du * BEAT, v), t0 + bt * BEAT, 0.0, 0.5)
                # SSG square arpeggio in sixteenths, an octave up, quieter in A
                arp = sorted(notes)
                for k in range(int(span / (BEAT / 4))):
                    n = arp[[0, 1, 2, 3, 2, 1][k % 6]] + 12
                    add('ssg', ssg_square(mtof(n), BEAT / 4 * 0.8, 0.5 if k % 4 == 0 else 0.32), t0 + k * BEAT / 4, 0.45,
                        0.045 if not section_b else 0.06)
        # the church bell: the first bar of every section, and every other bar of the intro
        if b in (0, 2, 4, 12):
            add('bell', bell(mtof(N('D3')), 0.9), t_bar, -0.1, 0.8)
        if b == 19:
            add('bell', bell(mtof(N('A2')), 0.7), t_bar + 2 * BEAT, 0.1, 0.7)
        # the rhythm: soft, only once the melody is in; fuller in B
        if not intro:
            for bt in range(8):
                add('drums', hat(0.5 if bt % 2 == 0 else 0.3), t_bar + bt * BEAT / 2, 0.3, 0.08)
            add('drums', kick(0.9), t_bar, 0, 0.55)
            add('drums', snare(0.7), t_bar + 2 * BEAT, -0.05, 0.28)
            if section_b:
                add('drums', kick(0.6), t_bar + 2.5 * BEAT, 0, 0.45)
                if b % 2 == 1:
                    add('drums', hat(0.4, True), t_bar + 3.5 * BEAT, 0.3, 0.1)
    for (b, bt, du, nn) in MEL:
        add('lead', fm_lead(mtof(N(nn)), du * BEAT * 0.95, 0.9), b * BAR + bt * BEAT, 0.05, 0.5)
        # a quiet FM bell doubling an octave up, the dating-sim sparkle, on the long notes of B
        if b >= 12 and du >= 1.5:
            add('lead', fm_epiano(mtof(N(nn) + 12), du * BEAT, 0.35), b * BAR + bt * BEAT, -0.2, 0.25)

    sends = {'ep': 0.3, 'lead': 0.32, 'bass': 0.05, 'ssg': 0.25, 'pad': 0.6, 'bell': 0.7, 'drums': 0.07}
    mix = np.zeros((2, pad_len))
    wet_in = np.zeros((2, pad_len))
    for k, v in dry.items():
        mix += v
        wet_in += v * sends[k]
    wet = np.stack([hall(wet_in[0], 3.4, side=0), hall(wet_in[1], 3.4, side=1)])
    out = mix + 0.55 * wet
    # the loop: fold the tail past the last bar back onto the start
    loop = out[:, :L].copy()
    tail = out[:, L:]
    loop[:, :tail.shape[1]] += tail[:, :min(tail.shape[1], L)]
    return loop


def render_press():
    """Entering the game: a rising FM bell arpeggio (D minor, then the octave), a coin's chink, a low toll, a breath of air."""
    L = int(4.0 * SR)
    out = np.zeros(L)

    def put(sig, t0, g):
        i = int(t0 * SR); n = min(len(sig), L - i); out[i:i + n] += sig[:n] * g

    for k, nm in enumerate(['D5', 'F5', 'A5', 'D6', 'A6']):
        put(fm_epiano(mtof(N(nm)), 0.5, 1.0), k * 0.055, 0.5 - k * 0.04)
    n = int(0.6 * SR); t = np.arange(n) / SR
    for f, d in ((5200, 0.18), (7300, 0.12), (8900, 0.08)):  # the chink
        put(np.sin(2 * np.pi * f * t) * np.exp(-t / d), 0.3, 0.1)
    put(bell(mtof(N('D2')), 1.0, 4.0), 0.0, 0.9)
    noise = rng.standard_normal(int(0.9 * SR)); t = np.arange(len(noise)) / SR
    b, a = butter(2, [600 / (SR / 2), 3000 / (SR / 2)], btype='band')
    put(lfilter(b, a, noise) * np.sin(np.pi * t / 0.9) ** 2, 0.0, 0.12)
    wet = hall(out, 2.6)
    return np.stack([out + 0.5 * wet, out + 0.5 * hall(out, 2.6, side=1)])


def master(x, peak_db=-1.0):
    x = x - x.mean(axis=1, keepdims=True)
    x = np.tanh(x / np.abs(x).max() * 1.15) / np.tanh(1.15)  # a gentle soft clip
    return x * 10 ** (peak_db / 20)


def write_wav(path, x):
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16).T.copy()
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())


if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if which in ('all', 'theme'):
        th = master(render_theme(), -1.0)
        write_wav('title_theme.wav', th)
        print('theme', th.shape[1] / SR, 's')
    if which in ('all', 'press'):
        pr = master(render_press(), -1.0)
        write_wav('press_start.wav', pr)
        print('press', pr.shape[1] / SR, 's')
