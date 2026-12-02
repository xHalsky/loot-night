"""The title screen's sound (#200; claude/loot-night-title-handoff.md §2, Sound): its theme and the press.

    python3 tools/sfx/make.py title_theme press_start

The music is the handoff's own script, tools/sfx/title_sfx.py (design-archive-0.158:design/title/audio/, unchanged): PC-98 dating-sim FM
over King's Field's somber ground, D minor, 70 bpm, 20 bars, synthesised and seeded. Here it is levelled and written
in the build's formats: the theme as a seamless loop (68.571 s, the hall's tail folded onto its start by the script,
LOOP_PAD of wrap-around on both sides as every baked loop; src/data/sounds.ts LOOP_SEC), the press as a stereo
one-shot (4 s). Both at the loudness the other cues are made to (the loudest 300 ms at -18 dB RMS unless the peak
would pass -1 dB), so their MIX gains set them: the theme a little under the launch's theme, the press as a UI confirm.
"""
import os, subprocess, tempfile
import numpy as np
from scipy.io import wavfile

import title_sfx as TS

OUT_SR, OUT_BR = 32000, '48k'   # the PC's sound (the desk's rate), in stereo, as Excel's music
LOOP_SEC = 20 * TS.BAR          # 68.571 s: the script's 20 bars
PRESS_FADE_FROM = 2.2           # the press's tail fades out from here to its end (4 s)


def level(x2):
    m = x2.mean(axis=0)
    w = int(0.3 * TS.SR)
    st = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, mode='same'))) + 1e-9
    return x2 * min(10 ** (-18 / 20) / st, 10 ** (-1 / 20) / (np.max(np.abs(x2)) + 1e-9))


def write2(out_dir, name, x2, pad=0.0):
    """x2: (2, n) at the script's 44.1 kHz. pad: seconds of wrap-around on both sides (a loop)."""
    if pad:
        p = int(round(pad * TS.SR))
        x2 = np.concatenate([x2[:, -p:], x2, x2[:, :p]], axis=1)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, TS.SR, (np.clip(x2, -1, 1) * 32767).astype(np.int16).T.copy())
        tmp = f.name
    dst = os.path.join(out_dir, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '2', '-ar', str(OUT_SR), '-b:a', OUT_BR,
                    '-map_metadata', '-1', '-write_xing', '1', dst], check=True)
    os.unlink(tmp)


def register(cue, out_dir, pad):
    @cue('title_theme')
    def _theme():
        TS.rng = np.random.default_rng(7)   # the script's own seed, as when it renders the theme first
        x2 = TS.master(TS.render_theme(), -1.0)
        assert x2.shape[1] == int(round(LOOP_SEC * TS.SR)), x2.shape
        write2(out_dir, 'title_theme', level(x2), pad)

    @cue('press_start')
    def _press():
        TS.rng = np.random.default_rng(8)   # its breath of air, seeded on its own (the script drew it after the theme)
        x2 = TS.master(TS.render_press(), -1.0)
        # its tail (#200): the script stops it at 4 s mid-ring (-31 dBFS, an audible cut) and it lies under the next
        # screen's opening from 1.35 s (the first Monday's double-click at 2.6 s, the login's theme and rain fading in):
        # a raised-cosine fade from FADE_FROM to the end, so the bell dies away under them instead
        n = x2.shape[1]; a = int(PRESS_FADE_FROM * TS.SR)
        x2[:, a:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n - a))
        write2(out_dir, 'press_start', level(x2))
