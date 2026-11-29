# design/q4: Q4, the Excel clicker (handoff 2026-11-29)

Approved by Paweł on 2026-11-29. The spec and the Issues (Q1 to Q5) are `spec/loot-night-q4-handoff.md` (the same as the
project doc `claude/loot-night-q4-handoff.md`); the design record and why is `spec/loot-night-q4-juice.md`. The decisions
log wins over both.

## page/

The Game Frame reference page as it was approved: `index.html` loads `q4r.js` beside it. Open `index.html` in Chrome,
pick "Game screen only" or "Full frame", then the **Q4 redesign** row (Play it, Watch, the stills) or **Q4 stamps**.

`q4r.js` is the whole of Q4 in the reference, in this order:
- the constants (`Q4R_C`, `Q4R_AT`, `Q4R_ST`, `Q4R_MAC`, `Q4R_TOYS`) and the layout (`Q4R_SHEET`, `q4rY`, `q4rCell`,
  `q4rTot`, `q4rRev`, `q4rStep`, `q4rMacRow`, `q4rBuy`);
- `q4rRun(events, T, scenario)`: the deterministic run. A list of actions in, the state at time T out (cells, sums and
  stamps, the wallet, the ledger, titles, macros, buffs, golden cells, and the particles as data in `S.fx`);
- `q4rGold`: what Space presses;
- the drawing: `drawQ4r` (every pixel of the screen), `q4rFx` (particles), `q4rStamp`, `Q4R_BIG` and `q4rBigText`
  (the money numeral), `q4rPromo` and `q4rTrophy`, `q4rTool` (the toolbar icons);
- `q4rSounds`: the stand-in cues and their timing;
- input: `q4rHit` (every click's meaning), the keydown handler;
- the page wiring (rows, notes, the desk's tray and feed).

It uses the page's own helpers (`text`, `rectI`, `w98Window`, `smMarch`, the palettes); port the numbers and the
behaviour, not the helpers.

## stills/

`x1/` at the game's pixel (474 × 232 game screen; 640 × 360 for the full frames), `x3/` the same with nearest
scaling. Drawn by the reference itself at a set clip time (`tools/export_q4r.py`), so they are exact.

| Still | Clip, time | Shows |
|---|---|---|
| 01_open | open, 0.3 s | Monday's first open: B2 gold, step 1 gold, $0.00, the Intern at $15 |
| 02_typing_coin | Watch, 1.3 s | B4 typing in edit mode; a coin flying from B3 into the money |
| 03_month_full | Watch, 2.25 s | Oct full: its Total gold (Σ Space), AutoSum gold, step 2 gold |
| 04_sum_stamp_lands | Watch, 2.9 s | The total rolled, CHECKED landing in Review with its ink |
| 05_sum_bills_fly | Watch, 3.05 s | Bills flying from the Total to the money |
| 06_report_done | Watch, 7.75 s | All three summed (Dec TIDY), step 3 and the floppy gold |
| 07_save_paper | Watch, 8.3 s | The report clearing into paper, bills flying, FINAL_v4 |
| 08_first_hire | Watch, 9.55 s | "Hired an Intern -$15.00", coins into the Buy |
| 09_intern_typing | Watch, 11.55 s | The Intern typing in grey with his frame |
| 10_golden_cell | Golden cell, 0.9 s | A golden cell with its bar and twinkles |
| 11_crunch_time | Golden cell, 2.75 s | Crunch time: gold lines, the chip, embers, typing at x5 |
| 12_promotion_mail_opens | Promotion, 2.33 s | Windows' zoom: outlines growing from the status bar's end |
| 13_promotion_mail | Promotion, 2.8 s | HR's mail open: High importance, the header, the body, clip art; chads and stars |
| 14_promotion_approved | Promotion, 4.3 s | HR's APPROVED stamp; chads, clips and sticky notes drifting down |
| 15_mail_crumples | Promotion, 6.5 s | Closed: the outlines shrinking to its centre |
| 16_mail_into_the_bin | Promotion, 6.68 s | The paper ball dropping |
| 17_new_toys | Promotion, 8.6 s | Sort and Fill Down unlocked, saved as v5, the Intern typing |
| 18_later_fill_down | Later, 1.6 s | Analyst: Fill Down finishing Nov |
| 19_later_sort_flap | Later, 3.2 s | Sort's split-flap |
| 20_later_pivot_golden | Later, 4.4 s | Sort x2 chip, PivotTable turned, a golden cell |
| 21 to 24 | Q4 stamps | Each stamp in Dec's Review cell, just landed |
| 25 to 27 | full frame | The first open, the first hire, the promotion mail in the room |

## audio/

The promotion's two sounds, made sample by sample in `page/q4r.js` (`q4rSynMail`, `q4rSynCrunch`, seeded) and exported
by `tools/wav_q4r.py` at their relative levels: `promotion_mail` (the new-mail chime with a party horn, 1.4 s) and
`mail_deleted_empty_bin` (the crunchy empty-the-bin as the mail closes, 0.8 s, about 8 dB under the chime). WAV and MP3.
Every other Q4 cue is a stand-in blip in `q4rSounds`.

## videos/

Each clip drawn frame by frame at 30 fps from the reference (×3, nearest), the last frame held 1 s: the first ten
seconds (Watch), a golden cell into Crunch time, the promotion, Later (Analyst), BALANCED and AUDIT-PROOF landing.
Silent, except `promotion_with_sound.mp4`: the promotion with its two sounds where they play (the mail at 2.25 s, the
crunch at 6.4 s). On the page every clip plays its stand-in sounds (the Sound toggle mutes them).

## tools/

Python with Playwright and Chrome (`pip install playwright`, `playwright install chromium`):
- `sim_q4r.py`: the pace. A player who presses gold first and buys Interns, at 3, 4 and 6 actions a second, six seeds:
  the time to the first hire, Junior Analyst and Analyst.
- `play_q4r.py keys` or `play_q4r.py mouse`: plays the page with only the keyboard or only the mouse for 700 steps and
  saves frames next to itself (`out_*.png`); prints the state and any page error.
- `wav_q4r.py`: writes the two promotion sounds to `audio/`.
- `export_q4r.py`: redraws the stills and the video frames (into `frames/`; ffmpeg made the MP4s:
  `ffmpeg -framerate 30 -i frames/NAME/%04d.png -vf scale=iw*3:ih*3:flags=neighbor -c:v libx264 -pix_fmt yuv420p NAME.mp4`).
