"""Goblin Fuel's music (0.290.0, #409; the design chat's claude/loot-night-fuel-music.md, Pawel approved 2026-12-12 01:38): variant A,
Arena (140 bpm, D minor), with the 8-bit stingers and the jingle. Synthesised placeholders until Pawel's own music (own/ wins, same
cue names); not AI.

    fuel_mus_loop        the loop under the whole break (6.86 s, 4 bars, seamless)
    fuel_mus_sip / _gulp / _chug / _goblin   a Trick pour tier's stinger, when its bonus is banked
    fuel_mus_jingle      once, with the break's result (its silent beat at 3.43 s, the last chord at 3.86 s)

The WAVs in tools/sfx/fuel/music/ are used as given (no level match, no edit): encoded as they are, the loop with make.py's
wrap-around pad. They come from the two scripts kept beside this one, which reproduce them byte for byte:
    python3 tools/sfx/fuel_music_synth.py <dir>                       # every variant's loop; Arena's is <dir>/A_arena_loop.wav
    python3 tools/sfx/fuel_music_chip.py <dir2> <dir>/A_arena_loop.wav    # the 8-bit stingers, the jingle and the demo
"""
import os
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'fuel', 'music')
OUT_SR, OUT_BR = 44100, '96k'   # pulse waves: their edges need the full band and the bits (at 32 kHz / 48k they swirl)
FILES = {'fuel_mus_loop': 'A_arena_loop.wav', 'fuel_mus_sip': 'A_arena_8bit_stinger_sip.wav', 'fuel_mus_gulp': 'A_arena_8bit_stinger_gulp.wav',
         'fuel_mus_chug': 'A_arena_8bit_stinger_chug.wav', 'fuel_mus_goblin': 'A_arena_8bit_stinger_goblin.wav', 'fuel_mus_jingle': 'A_arena_8bit_jingle.wav'}


def encode(out_dir, name, x, sr):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, sr, x); tmp = f.name
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '1', '-ar', str(OUT_SR), '-b:a', OUT_BR, '-map_metadata', '-1',
                    '-write_xing', '1', os.path.join(out_dir, name + '.mp3')], check=True)
    os.unlink(tmp)


def register(cue, out_dir, pad):
    def make(name):
        def _():
            os.makedirs(out_dir, exist_ok=True)
            sr, x = wavfile.read(os.path.join(SRC, FILES[name]))
            if name == 'fuel_mus_loop':   # the loop: wrap-around on both sides, the game loops the middle (LOOP_SEC in sounds.ts)
                p = int(round(pad * sr)); x = np.concatenate([x[-p:], x, x[:p]])
            encode(out_dir, name, x, sr)
        return _
    for name in FILES: cue(name)(make(name))
