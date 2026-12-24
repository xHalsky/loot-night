# Sound baking

`python3 tools/sfx/make.py` writes every file in `src/assets/sfx/` (needs ffmpeg, numpy, scipy).
`python3 tools/sfx/make.py tv laugh` re-bakes just those cues. The output is deterministic (seeded).

- `kenney/`: the CC0 recordings used (Kenney "RPG Audio" and "Impact Sounds", public domain, see
  `LICENSE-CC0.txt`). Credit is not required; Kenney (kenney.nl) is thanked in the CHANGELOG anyway.
- `vcsl/`: struck iron, wood and drums from the Versilian Community Sample Library (CC0, see `LICENSE-CC0.txt` there;
  github.com/sgossner/VCSL at c1ea7bc: Cajon_hit1, slapstick, BrakeDrum1 and 2 Hammer, BDrumNew_hit_v7), cut to 1.8 s, 6 dB down, FLAC.
  For her bursting in (`caught_sfx.py`): wood_click_ff, bdrum_fff_rr1, LogDrumLo_MedM_v3, tenor_fff_rr1, trimmed, 3 dB down.
  `rec()` in `aoj_sfx.py` plays them; Bash (`rpg_bash`, #563) is made of recordings only and exports at 32 kHz / 96 kbps (`real`).
- `dsp.py`: filters, noise, envelopes and a small formant voice (additive harmonics shaped by vowel formants).
- `throat.py`: a source-filter voice for the RPG's creatures (#177): glottal pulses with jitter, shimmer and rasp,
  breath riding them, five moving formants, [h], [k] and the nose; `laugh()` builds a laugh call by call. The loot
  goblin speaks with it (`aoj_sfx.py`).
- `make.py`: one function per cue. Through-wall sounds export at 24 kHz / 32 kbps, the rest at 32 kHz / 48 kbps;
  one-shots are loudness-matched (loudest 300 ms at -18 dB RMS, peaks under -1 dB) so the mix lives in
  `src/data/sounds.ts`. The RPG's cues (`aoj_sfx.py`, through the console chain) export at 22,050 Hz / 40 kbps, the
  loot goblin's at 64 kbps (`gamehq`). Loops (`tv`, `kettle`, `shower`) are cyclic and carry 0.25 s of wrap-around on each side.

`aoj_vault` (the boss floor's music, #246) bakes four files from `vault_music.py` (seed 1305, vendored from the design
chat's package: it writes the same samples as the package's WAVs, byte for byte): `aoj_vault_a/b/c.mp3` (64 s loops, each
with `LOOP_PAD` of wrap-around, the same length) and `aoj_vault_drop.mp3`. It needs numpy, scipy and pyloudnorm
(`pip install pyloudnorm`; numba is optional, the run takes about 30 s without it). `python3 vault_music.py outdir` alone
writes the WAVs and `vault_report.json`.

`fuel_*` (Goblin Fuel's drink, #404) comes from `fuel_pour.py`: the design chat's sound3.py (`python3 fuel_pour.py outdir`
writes its pack's gulp, fizz and preview mix byte for byte); the fizz loop and the gulps from its recipe, the glug and the cough
sliced from the pack's own files in `fuel/` (an earlier round's, whose recipe is not in the pack); the cough no longer (see below).

`fuel_can_desk`, `fuel_can_open`, `fuel_cough` and `fuel_ahh` (Goblin Fuel's found sounds, #428) come from `fuel_found.py`: Paweł's
recordings in `fuel/found/`, copied as given (MP3, 44.1 kHz, 128 kbps; their levels are MIX entries). **Not shippable yet:**
- `fuel_can_desk` (the can set on the desk, 0.24 s, stereo): source and licence: from Paweł, to confirm.
- `fuel_can_open` (the can opening, the pop and the hiss, 0.39 s, stereo): source and licence: from Paweł, to confirm.
- `fuel_cough` (he chokes, 0.50 s, mono; replaces the pack's `sfx-D-cough`): source and licence: from Paweł, to confirm.
- `fuel_ahh` (his satisfied ahh, 1.07 s, stereo): source and licence: from Paweł, to confirm.

`zip_*` (her dress zip, #606) comes from `zip.py`: all of it from Paweł's `zip/clack.mp3` (0.34 s, stereo, 128 kbps). Source: "Clicking and Clacking" by imnotdubMass,
freesound.org/people/imnotdubMass/sounds/679982 (Paweł's link, 2026-12-24). Licence: CC0, read on that page.

`intro_*` (she comes home, #615) comes from `intro.py`: real CC0 recordings only, each with its source and licence in `intro/SOURCES.md`; cut, placed, filtered and panned, nothing synthesised.
`python3 tools/sfx/intro.py` bakes the three black beats, the second heel, the coat and the bare feet.

`den_*` (the den, #617) comes from `den.py`: Paweł's harp and choir, **licences unconfirmed** (`den/SOURCES.md`; a release refuses them), and a real computer fan (CC0).

`fuel_mus_*` (Goblin Fuel's music, #409) comes from `fuel_music.py`: the design chat's WAVs in `fuel/music/`, encoded as given (no level
match); `fuel_music_synth.py` and `fuel_music_chip.py` are the scripts that made them (they reproduce them byte for byte).

Your own recordings never go through here: put them in `src/assets/sfx/own/` (see the README there).
Design notes: `docs/design/screen.md`, Audio.
