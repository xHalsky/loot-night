"""Goblin Fuel's found sounds (0.306.0, #428): Paweł's real recordings, copied into the bank as given (no re-encode, no level match;
their levels are MIX entries in src/data/sounds.ts, set by RMS against the fizz: `python3 fuel_found.py levels`). The old cough's
loudness (0.0751, the 0.286.0 file at MIX 0.79) is kept as a number: its file is gone from the bank.

    fuel_can_desk   the can set on the desk
    fuel_can_open   the can opening (the pop and the hiss in one)
    fuel_cough      he chokes on it (the overflow); replaces the pack's sfx-D-cough (it read as a thud)
    fuel_ahh        his satisfied "ahh" as his mouth closes after a drink of HALF or more

Source and licence: from Paweł, to confirm (tools/sfx/README.md). Not shippable until he gives the source.
"""
import os, shutil, glob, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'fuel', 'found')
FILES = ('fuel_can_desk', 'fuel_can_open', 'fuel_cough', 'fuel_ahh')


def register(cue, out_dir):
    def make(name):
        def _():
            os.makedirs(out_dir, exist_ok=True)
            shutil.copyfile(os.path.join(SRC, name + '.mp3'), os.path.join(out_dir, name + '.mp3'))
        return _
    for name in FILES: cue(name)(make(name))


# ---- the levels (`python3 fuel_found.py levels`; needs numpy and ffmpeg): each file's RMS over its own samples, as #404's levels(), on
# the decoded MP3s the game plays. The desk and the opening at the old cues' loudness (the tin tick with the 140 Hz tone; the `can` hiss
# with the synthesised pop), the cough at the old cough's, the ahh AHH_OVER_FIZZ_DB over the fizz. Prints the MIX numbers.
AHH_OVER_FIZZ_DB = 2.0
OLD_MIX = dict(tin=0.45, can=0.6, fuel_cough=0.79, fuel_fizz=0.79)   # the MIX before 0.306.0
OLD_COUGH = 0.0751   # the 0.286.0 cough's RMS at MIX 0.79 (measured on its baked file before it was replaced)


def levels():
    import numpy as np
    SR = 44100
    BANK = os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx')

    def dec(p):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
        return np.frombuffer(raw, np.float32).astype(np.float64)

    def rms(x): return float(np.sqrt(np.mean(x[np.abs(x) > 1e-6] ** 2)))

    def tone(f0, dur, vol, f1=None, delay=0.0, square=False):   # audio.ts tone(): exponential decay to 0.001 over dur
        n = int(dur * SR); t = np.arange(n) / SR
        f = f0 * (f1 / f0) ** (t / dur) if f1 else np.full(n, f0)
        w = np.sin(2 * np.pi * np.cumsum(f) / SR)
        return np.concatenate([np.zeros(int(delay * SR)), (np.sign(w) if square else w) * vol * (0.001 / vol) ** (t / dur)])

    def add(*xs):
        o = np.zeros(max(len(x) for x in xs))
        for x in xs: o[:len(x)] += x
        return o

    tins = [dec(p) for p in sorted(glob.glob(os.path.join(BANK, 'tin_*.mp3')))]
    old_desk = np.mean([rms(add(t * 0.25 * OLD_MIX['tin'], tone(140, 0.06, 0.2, 90))) for t in tins])
    n = int(0.04 * SR); nz = (np.random.default_rng(1).random(n) * 2 - 1) * (1 - np.arange(n) / n) * 0.18 * 0.5   # the pop's noise, highpassed at 4.5 kHz: about half
    old_open = rms(add(dec(os.path.join(BANK, 'can.mp3')) * OLD_MIX['can'], tone(1500, 0.02, 0.14, square=True), tone(220, 0.07, 0.35, 70, 0.005), nz))
    old_cough = OLD_COUGH   # its file is gone from the bank
    fizz = rms(dec(os.path.join(BANK, 'fuel_fizz.mp3'))) * OLD_MIX['fuel_fizz']
    new = {c: rms(dec(os.path.join(SRC, c + '.mp3'))) for c in FILES}
    mix = {'fuel_can_desk': old_desk / new['fuel_can_desk'], 'fuel_can_open': old_open / new['fuel_can_open'],
           'fuel_cough': old_cough / new['fuel_cough'], 'fuel_ahh': fizz * 10 ** (AHH_OVER_FIZZ_DB / 20) / new['fuel_ahh']}
    for k, v in mix.items(): print(f'{k}: {v:.2f} ({20 * np.log10(new[k] * v / fizz):+.1f} dB against the fizz)')
    return mix


if __name__ == '__main__' and sys.argv[1:] == ['levels']:
    levels()
