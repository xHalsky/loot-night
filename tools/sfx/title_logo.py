"""The title logo's sounds (12-11): one cue, played once as the intro starts, every event at its intro time (TI in
render/page/title.js). D minor, so it sits with the title theme (title_music.py: D minor, 70 bpm), in one dark hall.

  Baby, wait...   a dating sim: a soft FM electric piano sweeps up a D minor 9 under the brush, a breath of brushed air,
                  then three glassy FM bell pops for the hearts (A5, C6, E6).
  I'M TRYING TO   a knight's oath: two horns swell on D and A, a heraldic call (A3 up to D4), a low drum roll building
                  under the banner's cloth, into the letters.
  LOOT            hard cash: each letter lands with a heavy metal thud (iron on stone, the T the heaviest), a low choir under
                  the glow, then the coins: the heap's pour, the stack's coins clinking down one by one, the tossed ones
                  spinning down; the glint ends it on a bright bell chord over the low bell.
Nothing comic, nothing sampled. Usage: python3 title_logo.py out.wav
"""
import sys, wave
import numpy as np
import dsp
from dsp import SR, secs, tt, place, lp, hp, bp, env_exp, pink, white, reverb

dsp.seed(1211)
R = np.random.default_rng(1211)
LEN = 6.2


def mtof(m): return 440.0 * 2 ** ((m - 69) / 12.0)


def N(s):
    n = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[s[0]]; i = 1
    while s[i] in '#b': n += 1 if s[i] == '#' else -1; i += 1
    return n + 12 * (int(s[i:]) + 1)


def fm(f, d, ratio=1.0, index=1.5, itau=0.25, tau=0.6, attack=0.004):
    """2-operator FM, the title theme's chip: the modulator's index decays (bright attack, mellow tail)."""
    t = tt(d); I = index * np.exp(-t / itau)
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * ratio * t))
    return y * env_exp(d, tau, attack)


def horn(f, d, swell=0.35):
    """A brass horn: a saw's odd and even partials through a lowpass that opens as it swells, a slow vibrato."""
    t = tt(d); vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 12))
    a = np.clip(t / swell, 0, 1) ** 1.6; r = np.clip((d - t) / 0.18, 0, 1)
    y = y * a * r
    # the bell of the horn opens with the swell: a lowpass that rises, applied in blocks
    out = np.zeros_like(y); blk = secs(0.02)
    for i in range(0, len(y), blk):
        cut = 500 + 2600 * a[min(i, len(a) - 1)]
        out[i:i + blk] = lp(y[max(0, i - 400):i + blk], cut)[-len(y[i:i + blk]):]
    return out


def thud(f0=50, d=0.9):
    """The weight: a sub sine falling a little in pitch, a felt-hit click on top."""
    t = tt(d); f = f0 * (1 + 0.6 * np.exp(-t / 0.03))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.22, 0.001)
    y += lp(white(d), 900) * env_exp(d, 0.02, 0.0005) * 0.5
    return y


def metal(f0, d=1.4, tau=0.5, bright=1.0):
    """A struck heavy metal body (an iron-bound chest, an ingot): inharmonic modes, the high ones die first."""
    t = tt(d); y = np.zeros(len(t))
    for k, (r, a) in enumerate([(1.0, 1.0), (2.32, 0.6), (3.86, 0.45), (5.41, 0.32), (6.9, 0.22), (8.93, 0.15)]):
        y += a * np.sin(2 * np.pi * f0 * r * t + R.uniform(0, 6.28)) * np.exp(-t / (tau / (1 + k * 0.6 * bright)))
    return y * np.clip(t / 0.0015, 0, 1)


def coin(f0=None, d=0.7, gain=1.0):
    """A gold coin landing: a bright inharmonic ring (two close modes beat), a tick of contact."""
    f0 = f0 or R.uniform(2900, 3700); t = tt(d)
    y = np.zeros(len(t))
    for r, a, tau in [(1.0, 1.0, 0.22), (1.013, 0.8, 0.2), (2.71, 0.45, 0.09), (4.13, 0.3, 0.05), (5.6, 0.18, 0.03)]:
        y += a * np.sin(2 * np.pi * f0 * r * t + R.uniform(0, 6.28)) * np.exp(-t / tau)
    y += hp(white(d), 3000) * env_exp(d, 0.004, 0.0003) * 0.6
    return y * gain


def slam(f0=440, big=False):
    """HEAVY: an iron-bound chest dropped on a stone floor, a sledge on a big anvil. The weight is in the low end:
    a boom on 55 Hz (A1; the T on D1 at 36.7 Hz plus its octave) driven into its own harmonics so small speakers still
    hear it, a low-mid punch (the chest's mass, 80 to 250 Hz) that hits first, the strike's crack, the chest's crunch and
    rattling fittings, and the anvil's ring under all of it, not on top. Its own big stone room."""
    d = 3.4 if big else 2.6; t = tt(d)
    fb = 36.7 if big else 55.0
    boom = (np.sin(2 * np.pi * fb * t) + (0.8 * np.sin(4 * np.pi * fb * t) if big else 0)) * (1 - np.exp(-t / 0.003)) * np.exp(-t / (0.9 if big else 0.6))
    boom = np.tanh(boom * 3.0) * 0.9                     # driven: its harmonics carry the weight on small speakers
    punch = bp(white(d), 70, 260, 4) * env_exp(d, 0.05 if big else 0.04, 0.0005) * 5.0
    punch += np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.07) * 1.2
    strike = hp(white(d), 900) * env_exp(d, 0.004, 0.0002) * 1.4
    anvil = np.zeros(len(t))
    for r, a, tau in [(0.5, 0.8, 1.2), (1.0, 1.0, 1.0), (1.006, 0.6, 0.9), (2.71, 0.4, 0.5), (5.18, 0.2, 0.25), (8.4, 0.1, 0.12)]:
        anvil += a * np.sin(2 * np.pi * f0 * r * t + R.uniform(0, 6.28)) * np.exp(-t / (tau * (1.3 if big else 1.0)))
    anvil *= np.clip(t / 0.001, 0, 1)
    body = bp(white(d), 150, 700) * env_exp(d, 0.09 if big else 0.07, 0.001) * 1.4
    rattle = np.zeros(len(t))
    for k in range(5 if big else 3):
        at = 0.04 + k * R.uniform(0.03, 0.05); g = 0.18 * 0.7 ** k
        place(rattle, metal(R.uniform(700, 1300), 0.25, 0.05) * g, at)
    dry = boom * 1.0 + punch + strike + body + rattle + anvil * 0.28
    dry = np.tanh(dry * 1.2) / 1.2
    room = reverb(lp(dry, 3000), 2.8 if big else 2.2, 1.0, 3000)
    return dry + room * 0.35


def coin2(f=None, d=0.35, bounce=True, rattle=0):
    """A coin: a thin metal disc. A click, then a cluster of high, short partials (no bell ring); maybe a bounce, and a
    few quick rattles as it settles (a disc spinning down, each tap closer and quieter)."""
    f = f or R.uniform(4200, 6200); t = tt(d)
    def hit(g=1.0, ff=f):
        y = np.zeros(len(t))
        for r, a, tau in [(1.0, 1.0, 0.045), (1.58, 0.7, 0.035), (2.27, 0.55, 0.025), (2.91, 0.4, 0.018), (3.74, 0.3, 0.012)]:
            y += a * np.sin(2 * np.pi * ff * r * t + R.uniform(0, 6.28)) * np.exp(-t / tau)
        y += hp(white(d), 5000) * env_exp(d, 0.0025, 0.0002) * 0.9
        return y * g
    y = hit()
    if bounce: place(y, hit(0.35, f * 1.02)[:secs(d) - secs(0.05)], R.uniform(0.03, 0.06))
    at = 0.09
    for k in range(rattle):
        g = 0.3 * (0.75 ** k); place(y, hit(g, f * R.uniform(0.98, 1.03)), at); at += 0.05 * (0.72 ** k)
    return y


def timpani(f, d=1.6):
    t = tt(d); fr = f * (1 + 0.04 * np.exp(-t / 0.08))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.5 * np.sin(1.5 * ph) + 0.3 * np.sin(1.99 * ph)) * env_exp(d, 0.55, 0.002)
    return y + lp(white(d), 400) * env_exp(d, 0.05, 0.001) * 0.4


def choir(notes, d, rise=0.35):
    """A low choir pad, the theme's ground: detuned voices through a soft vowel."""
    t = tt(d); y = np.zeros(len(t))
    for n in notes:
        for det in (-0.08, 0.0, 0.07):
            f = mtof(n + det); ph = 2 * np.pi * f * t + R.uniform(0, 6.28)
            y += sum(np.sin(k * ph) / k ** 1.6 for k in range(1, 7))
    y = bp(y, 220, 1600)
    a = np.clip(t / rise, 0, 1) ** 1.5; r = np.clip((d - t) / 0.9, 0, 1)
    return y * a * r


def render():
    L = np.zeros(secs(LEN)); Rr = np.zeros(secs(LEN))
    def put(x, at, g=1.0, pan=0.0):   # pan -1 left .. 1 right, equal power
        a = (pan + 1) * np.pi / 4
        place(L, x, at, g * np.cos(a)); place(Rr, x, at, g * np.sin(a))

    # ---- Baby, wait... (the brush 0.8 to 1.5, its hearts at 1.45, 1.60, 1.75) ----
    for i, n in enumerate(['D4', 'F4', 'A4', 'C5', 'E5', 'A5']):
        put(fm(mtof(N(n)), 1.6, ratio=1.0, index=1.2, itau=0.18, tau=0.7), 0.8 + i * 0.11, 0.16, -0.5 + i * 0.12)
    sw = pink(0.75); sw = bp(sw, 1200, 5200) * np.sin(np.linspace(0, np.pi, len(sw))) ** 1.5
    put(sw, 0.78, 0.05, -0.2)
    for i, n in enumerate(['A5', 'C6', 'E6']):
        put(fm(mtof(N(n)), 1.4, ratio=3.5, index=2.2, itau=0.05, tau=0.35, attack=0.002), 1.45 + i * 0.15, 0.13, 0.35 + i * 0.1)

    # ---- I'M TRYING TO (the banner unfurls 1.7 to 2.55, ripples to 3.1) ----
    put(horn(mtof(N('D3')), 1.25, 0.5), 1.68, 0.11, -0.25)
    put(horn(mtof(N('A3')), 0.55, 0.12), 1.95, 0.10, 0.2)
    put(horn(mtof(N('D4')), 0.75, 0.08), 2.18, 0.10, 0.2)
    put(horn(mtof(N('A2')), 1.0, 0.5), 1.68, 0.07, 0.0)
    cloth = bp(pink(0.9), 300, 2400) * np.sin(np.linspace(0, np.pi, secs(0.9))) ** 2
    put(cloth, 1.7, 0.05, -0.4)
    roll = np.zeros(secs(0.62))                  # a low drum roll, building into the first letter
    for k in range(14):
        at = k * 0.044; g = 0.25 + 0.75 * (k / 13) ** 1.5
        place(roll, timpani(mtof(N('D2')), 0.25), at, g * 0.5)
    put(roll, 1.98, 0.16)

    # ---- LOOT (the letters land at 2.60, 2.75, 2.90, 3.05): a heavy metal thud each, the T the heaviest; the hall's low
    # choir under the glow; then the coins: the heap's pour, the stack's coins one by one, the tossed ones settling ----
    lands = [2.60, 2.75, 2.90, 3.05]
    put(choir([N('D3'), N('F3'), N('A3'), N('D4')], 3.0, 0.45), 2.95, 0.045)
    pour = np.zeros(secs(0.75))                  # the heap: a pour of coins, dense then thinning
    for k in range(110):
        at = R.beta(1.6, 3.2) * 0.6
        place(pour, coin2(R.uniform(3600, 6800), 0.3, R.random() < 0.4, 0), at, R.uniform(0.12, 0.45))
    pour += bp(white(0.75), 3000, 9000) * np.sin(np.linspace(0, np.pi, secs(0.75))) ** 2 * 0.05
    put(pour, 3.12, 0.18, 0.1)
    for i in range(6):                           # the coins onto the stack, one by one, each a clink on gold
        put(coin2(5200 - i * 120, 0.45, True, 1 if i < 5 else 4), 3.27 + i * 0.09, 0.2, 0.45)
    for i in range(4):                           # the tossed ones land and spin down
        put(coin2(R.uniform(4600, 6000), 0.6, True, 5), 3.7 + i * 0.08, 0.16, -0.6 if i < 2 else 0.6)

    # ---- the glint (4.25): a bright bell chord over the low bell ----
    for i, n in enumerate(['D6', 'A6', 'D7']):
        put(fm(mtof(N(n)), 2.2, ratio=3.5, index=1.8, itau=0.08, tau=0.9, attack=0.003), 4.25 + i * 0.05, 0.07, -0.3 + i * 0.3)
    put(metal(mtof(N('D3')), 2.0, 1.1, 0.4), 4.25, 0.05)

    # one dark hall for all of it (the slams carry their own), the rest ducked under each landing, then one level
    duck = np.ones(len(L)); tt_ = np.arange(len(L)) / SR
    for i, at in enumerate(lands):
        k = (tt_ >= at); duck -= k * (0.55 if i == 3 else 0.4) * np.exp(-np.clip(tt_ - at, 0, None) / 0.35)
    duck = np.clip(duck, 0.3, 1)
    SL = np.zeros(secs(LEN)); SRr = np.zeros(secs(LEN))
    for i, (at, f0) in enumerate(zip(lands, [mtof(N("A4")), mtof(N("A4")) * 0.995, mtof(N("F4")), mtof(N("D4"))])):
        big = i == 3; y = slam(f0, big); pa = (-0.15 + i * 0.1 + 1) * np.pi / 4
        place(SL, y, at, (1.0 if big else 0.8) * np.cos(pa)); place(SRr, y, at, (1.0 if big else 0.8) * np.sin(pa))
    x = np.stack([reverb(L, 1.6, 0.28, 5000) * duck + SL, reverb(Rr, 1.6, 0.28, 5200) * duck + SRr])
    x = x / (np.max(np.abs(x)) + 1e-9) * 2.0; x = np.tanh(x) / np.tanh(2.0)   # +6 dB into a soft limiter: denser, heavier
    x = hp(x, 28)
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (-1.5 / 20)
    n = x.shape[1]; f = secs(0.4); x[:, -f:] *= np.linspace(1, 0, f)
    return x


def brown(d): return dsp.brown(d)


if __name__ == '__main__':
    x = render(); out = sys.argv[1] if len(sys.argv) > 1 else 'title_logo.wav'
    w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x.T, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    print('wrote', out, x.shape[1] / SR, 's')


def register(cue, out_dir):
    """make.py: the cue 'title_logo' (0.270.0), levelled and written as the title's other stereo cues (title_music.py's level and
    write2: the loudest 300 ms at -18 dB RMS unless the peak would pass -1 dB, a stereo MP3 at the PC's rate). Seeded here, so a
    bake gives the same file whatever ran before it."""
    import title_music as TM

    @cue('title_logo')
    def _logo():
        global R
        dsp.seed(1211); R = np.random.default_rng(1211)
        TM.write2(out_dir, 'title_logo', TM.level(render()))
