# Loot Night: Q4, the Excel clicker, handoff for the build chat (2026-11-29)

**Paweł approved it on 2026-11-29** ("Approved. Give me the handoff to builder chat") after four rounds on the Game
Frame page: https://claude.ai/artifact/9xDaK6XXC4VYYgivRajnwU, rows **Q4 redesign** and **Q4 stamps** under Q4
(Excel), and the **Q4 stamps** card under the frame. The design record, every round and why: `claude/loot-night-q4-juice.md`.
The package: `loot-night-q4-handoff-2026-11-29.zip`, for the repo at `design/q4/` (its README maps every file): the
reference code that runs the page (`page/q4r.js`), 27 stills at ×1 and ×3, seven clip videos, the promotion's two
sounds (`audio/`), and the scripts that played it and measured the pace.

**Tweaked after the approval** (Paweł, 12:08): the promotion is an old office mail from HR, not a system notice, with
a spoof new-mail sound with a celebratory twist, light office-life particles, and the crunchy sound of emptying the
bin when it's closed (not the RPG trash can's). Section 2.5, 2.7 and 2.8 have it; the package is re-cut with it.

Precedence as always: `claude/loot-night-decisions.md` wins, then this doc, then `claude/loot-night-q4-juice.md`.
**This replaces handoff step 4.1 to 4.4 and grid doc 7i's Q4** for the build; the Shop (4.6) is untouched.

## 1. For the decisions log

**The build chat adds this entry at its top** when it files the Issues below (newest first, as the log runs):

> ## 2026-11-29 (redesign chat, Q4 redesigned)
>
> - **Q4 is redesigned and approved** (Paweł, after four rounds: "Approved"). Spec and Issues:
>   `claude/loot-night-q4-handoff.md`. One Excel 97 sheet laid out as tables in cells: the report and **YOUR JOB**
>   (the three steps in order, how to do each, what each pays; the step you're on is gold) on the left; **Q4 TONIGHT**
>   (the money, a ledger line that says what just paid and why, the next title) and **MACROS** (all six, always) on
>   the right; the toys on the toolbar with their names (AutoSum, Sort, Fill Down, PivotTable).
> - **The loop:** type the sales (any key, or a click anywhere on the report), Sum each month (its Total turns gold),
>   Save the report (Ctrl+S); each pays more than the last. Every Sum rolls a stamp in the RPG's rarity colours, played
>   straight (CHECKED, TIDY, BALANCED, AUDIT-PROOF); golden cells; titles unlock the toys; six macros.
> - **A promotion arrives as mail from HR** (Paweł): an old office mail client's message window (High importance, clip
>   art, HR's APPROVED stamp), a spoof new-mail chime with a party horn, hole-punch chads, paper clips and sticky notes
>   drifting down; closed, it crumples into the bin with a crunchy empty-the-bin sound, not the RPG trash can's.
> - **Rules Paweł set on the way:** every element keeps the resolution rule (bigger text gets a font built with more
>   pixels, never a scaled one); everything has its own space, nothing hidden to scroll or slide to; busy is fine (it's
>   Excel), messy is not; **particles** carry cause and effect (coins and bills fly from what paid into the money),
>   drawn at the grid's own pixel; Q4 plays with the keyboard OR the mouse alone; a full sheet stops the Intern until
>   AutoSum.
> - **It replaces:** the big Σ button, the fill flick, the Pivot spinner object, the Macros pane, the crimson 10%
>   BALANCED stamp, the toy pay numbers and title thresholds of 2026-11-20, and Excel's part of 0.91.4's dimmed dead
>   buttons (nothing on the sheet is dead now; the taskbar keeps its dimming).
> - **My calls in it, for Paweł's review:** the big number is the wallet (the tray's number); the titles at $75, $600,
>   $3,000 and on (raised from 50 and 300 so the first two come at the handoff's 30 s and 1 to 3 min); a click on the
>   report always does the next step; a golden cell lands on a filled cell; the stand-in sounds; desk keepsakes are not
>   built (the approved spec recommended dropping them).

## 2. What the build makes

Coordinates are the game screen's (474 × 232; at 157, 8 in the full frame). The reference draws every pixel of it:
`page/q4r.js`, function `drawQ4r`, with the layout constants at its top. Port the numbers, not the page's helpers.

### 2.1 The screen

| Part | Where | What |
|---|---|---|
| Title bar | y 1 | "Microsoft Excel - Q4_report_FINAL_v3.xls"; the version goes up with each Save (v4, v5...; later names like FINAL_FINAL, FINAL_USE_THIS are fine) |
| Menu | y 13 to 22 | File, Edit, View, Insert, Format, Tools, Data, Window, Help (from x 6, 9 px apart); busywork |
| Toolbar | y 25 to 38 | New 4, Open 19, Save 34 · Cut 54, Copy 69, Paste 84 (14 × 13 each; separators at 50, 100, 290) · **AutoSum** x 104 w 46, **Sort** 151 w 32, **Fill Down** 184 w 48, **PivotTable** 233 w 52 (icon at x + 3, y 28; label at x + 13, y 29) · zoom box 294, 26, 30 × 11, "100%" |
| Formula bar | y 41 | name box 2, 41, 40 × 11; "=" at 46; formula box from 56 |
| Column letters | y 54 | A 14 w 46 · B 60 w 52 · C 112 · D 164 · E 216 w 6 (a gutter) · F 222 w 88 · G 310 w 78 · H 388 w 18 · I 406 w 66 |
| Rows | y 64 to 208 | 12 rows of 12 px; row r's top is 64 + 12 (r − 1); row numbers in raised 14 × 12 boxes |
| **The report** | x 14 to 216, rows 1 to 8 | Row 1 navy (Region, Oct, Nov, Dec in Silkscreen Bold, months right-aligned); rows 2 to 6 North, South, East, West, Online; row 7 **Total** (a dark line above it); row 8 **Review** (the stamps). Inner lines light grey (gold in Crunch time); a 1 px frame round it |
| **YOUR JOB** | x 14 to 216, rows 9 to 12 | Row 9 navy "Your job" (from Junior Analyst its right end says "Fill Down: Ctrl+D"); rows 10 to 12 the steps: number at x + 5 (Silkscreen Bold), text at x + 14, count right-aligned at x + 126, pay right-aligned at the row's end |
| **Q4 TONIGHT** | x 222 to 472, rows 1 to 5 | Row 1 navy with the multiplier chips (right to left: Hustle copper, then Sort x2 and Crunch x5 gold with their seconds); rows 2 and 3 the money numeral at 228, 81 and the rate at 388 ("A cell pays $0.15", or "Macros pay $0.03 a second" once you own a macro); row 4 the **ledger**; row 5 the **title**: current title, a bar (286, 114, 92 × 8), "Jr. Analyst at $75" |
| **MACROS** | x 222 to 472, rows 6 to 12 | Row 6 navy "Macros", right "They work while you play.  Alt+M"; rows 7 to 12 one macro each: name at 226, what it does at 314, owned "x3" at 397 (copper), the Buy button at 407, y + 1, 64 × 10 |
| Sheet tabs | y 209 | Q4 (selected), Q3_old, Sheet3, 42 wide from x 30 |
| Status bar | y 221 | what to do now, or why a click didn't work (crimson); the right well shows the last key pressed for 0.3 s, else NUM |

No scroll bars, no gridlines (Excel's own options). Nothing that stays on screen overlaps anything; only the
promotion dialog covers the sheet, and particles cross it for a moment.

### 2.2 Type and colour

- **Tiny5 8 px** for all text; **Silkscreen Bold 8 px** for the navy headers, the Total label and values, and the step
  numbers; **Micro 5** for the stamps; **one numeral built at the grid's pixel** for the money only (9 × 13, 2 px
  stems, 1 px shaping, 2 px apart: `Q4R_BIG` in the reference, digits, $ . and ,). Nothing is scaled.
- **Colours keep their meaning:** gold is what to do now (the current step, the next cell's marching frame, a full
  Total, Save, an affordable Buy, a charged toy, a golden cell); moss is money (the numeral, pay amounts, a paid cell's
  flash, Buy progress); crimson is money spent (the ledger's "-$15.00", Excel's negative red) and "not yet" in the
  status bar; navy is a table's header; grey is the Intern's typing and locked things (etched: the text with a 1 px
  light shadow); the stamps take their rarity colours. All palette-exact, the desk's set.

### 2.3 The loop and the input

| Step | Mouse | Keys | What happens |
|---|---|---|---|
| 1 Type the sales | A click anywhere on the report (no aiming), or step 1's row | Any key | The next empty cell (B2, B3... down each month) types its number: digits one by one, 30 ms each, left-aligned with a caret, the formula bar showing them and the status bar "Enter"; then it snaps right. The cell flashes pale (0.1 s), then moss (to 0.25 s) as it pays |
| 2 Sum each month | The month's gold Total, step 2, AutoSum, or the report | Space | The month's Total turns gold 0.2 s after its last cell (Σ and "Space" in it). The total counts up over 0.4 s; the stamp lands in Review after its freeze; the ledger says "Oct summed, CHECKED x2" in the stamp's colour |
| 3 Save the report | Step 3, the floppy, or the report | Ctrl+S, or Space once it's gold | Save turns gold 0.35 s after the last stamp lands. It pays a bonus plus each stamp's extra again; the report clears 0.35 s later; the file name goes up a version; YOUR JOB starts over |

- **Space presses whatever is gold,** in this order: a golden cell, a full month's Total, Save, a charged Sort, the
  first hire; otherwise it types. The "Space" hint shows only on the thing Space will press.
- **A click on the report always does the next step** (type, then sum, then save), so a panicked mouse player can't
  miss. Clicks elsewhere: section 2.6.
- **Keys:** holding a key types once (no auto-repeat). Ctrl+S saves; Ctrl+D is Fill Down (from Junior Analyst); Alt+M
  picks the macros (a dotted focus on a row; Up and Down move it, Enter buys, Esc leaves). The globals stay the build's
  (Tab, G, H, the F-keys, Esc when nothing is picked).
- **The first open (Monday, new save):** an empty report, B2 marching gold with its caret, step 1 gold ("Type the
  sales: any key · 0/15 · $0.15 a cell"), $0.00, the ledger "Typing pays. So does everything else.", the Intern's Buy at
  $15, "Type anything." in the status bar. No coach mark: YOUR JOB is the instructions.
- **The status bar** always says what to do now: "Type anything.", "Month full. Click its Total, or Space.", "Report
  done. Save it: Ctrl+S, or Space.", "You can hire an Intern: Space, or click Buy.", "A golden cell! Click it, or
  Space.", "New on the toolbar: Sort and Fill Down.", "Sheet full. The Intern waits for you.", "The Intern is typing.",
  "Saved as Q4_report_FINAL_v4.xls.", "Promoted! Enter or OK."

### 2.4 The money, the ledger, the title

- **The big number is the wallet** (the tray's number: Q4, the Auction House, the Shop all use it). It counts up as
  each payment's coin or bill lands (0.3 s) and bumps up 1 px.
- **The ledger** (row 4) names every payment and spend, newest only: "B4 typed +$0.15", "The Intern typed C2 +$0.05",
  "Oct summed, CHECKED x2 +$3.22", "Saved FINAL_v4, stamps paid again +$7.03", "Golden cell: Bonus, 20 cells' pay",
  "Sorted, x2 for 5 s", "Filled down Nov, 3 cells", "Pivoted the report", "Hired an Intern -$15.00" (crimson), and
  the busywork jokes (2.6). It flashes moss (grey for a spend) for 0.15 s on each.
- **The title** row: the current title, a bar from this title's threshold to the next, "Analyst at $600".

### 2.5 Macros, toys, golden cells, promotions, stamps

**Macros** (base × 1.5 ^ owned; all six always on screen):

| Macro | Does (per level) | Base | Unlocks at |
|---|---|---|---|
| Intern | Types a cell every 2 s (2 s ÷ levels), grey, his own dotted frame; stops at a full sheet | $15 | start |
| VLOOKUP | Every cell pays +25% | $300 | Analyst |
| AutoSum | Sums full months and saves full reports by itself (stamps roll as yours; no Hustle); lifts the full-sheet cap | $1,500 | Senior Analyst |
| Conditional Formatting | 2% of the stamp odds move up the ladder | $2,000 | Senior Analyst |
| Pivot macro | Turns PivotTable 0.3 times a second (it pays as a click) | $4,000 | Senior Analyst |
| Power Query | Macros earn +100% (added, not doubling) | $20,000 | Manager |

A Buy button fills moss as you save up for it (its width × wallet ÷ cost), turns gold with "Buy $15.00" when you can
afford it, and pulses until you own one. Locked rows are etched, "at Analyst". Buying sends 4 coins out of the money
into the button.

**The toys** (on the toolbar; locked ones etched, a click dings "Unlocks at Junior Analyst."; when a title unlocks
them they blink gold for 2.5 s after the dialog closes):

| Toy | Unlocks | How |
|---|---|---|
| AutoSum | start | Gold when a month is full; the same as clicking its Total |
| Sort | Junior Analyst | A navy bar along its foot fills 10% per cell you type. Full, the button turns gold: click or Space. The cells clatter like a split-flap board (0.6 s: dark cells with random numbers), it pays 10 cells, then everything is x2 for 5 s |
| Fill Down | Junior Analyst | Click or Ctrl+D: the rest of the current month types itself, 40 ms a cell (each pays as yours). Then it rests 6 s (its bar refills) |
| PivotTable | Analyst | Each click turns its little table icon a quarter and pays 2 cells |

**Golden cells** (only while Excel is in front): the first about 10 s after tab-in, then every 15 to 25 s, three
times as often while she's in the room. It lands on a filled cell (the nearest filled one; none filled, it skips):
gold, a $, its number, a copper bar along its foot that runs out in 4 s, three twinkles taking turns round it. Click
it or Space: **Bonus** 60% (20 cells' pay, or 30 s of macro income if more), **Crunch time** 30% (x5 for 8 s: the
report's lines gold, a chip, the notes up a fifth, embers rising), **Copy-paste** 10% (every empty cell types itself).

**Promotions** at lifetime Q4 earnings: Junior Analyst $75, Analyst $600, Senior Analyst $3,000, Team Lead $12,000,
Manager $50,000, Director $200,000; each x1.25 on all Q4 pay. **It arrives as mail from HR** (Paweł, 12:08), in the
style of a 90s office mail client's read note (original: no real product's logo or name), `q4rPromo` in the reference:
- **The window** (270 × 162 at 102, 44, over the sheet): the title "Congratulations on your promotion! - Message" with
  an envelope icon; the menus File, Edit, View, Insert, Format, Tools, Compose, Help; a toolbar of Reply, Reply All,
  Forward, Print, **Delete**, previous and next; a pale-yellow bar "! This message was sent with High importance."; the
  header (From: Human Resources, To: you, Sent: the night's day and clock, Subject: Congratulations on your
  promotion!); the white body: "Hi, / Congratulations! Effective immediately you are a Junior Analyst. Your Q4 pay is up
  25%. / New on your toolbar: Sort and Fill Down (Ctrl+D). / Keep up the great work! / HR" (Analyst: "New on your
  toolbar: PivotTable. New macro: VLOOKUP."; Senior Analyst: "New macros: AutoSum, Conditional Formatting and the
  Pivot macro."; Team Lead: "Your team is proud of you."; Manager: "New macro: Power Query."; Director: "The corner
  office is yours."), wrapped at 196 px; the trophy pasted in as clip art at the body's top right; and **HR's APPROVED
  stamp** (Micro 5, moss, a 2 px ring with ink dropouts) thunking onto its bottom right 0.75 s in, with its ink.
- **It opens** 0.3 s after the payment that crosses the line lands, with Windows' zoom: three dotted outlines growing
  over 0.2 s from the status bar's right end (where the tray's new-mail envelope would be) to the window. The new
  things appear with it. Status bar: "New mail from HR. Enter, or click to close it." The desk's feed: "EXCEL Mail from
  HR: you are a Junior Analyst."
- **It closes** on any click (Delete and the caption's x included), any key, or by itself after 6 s: the outlines
  shrink to its centre over 0.2 s (crumpling), then a 7 × 7 paper ball (`Q4R_BALL`) drops to the screen's foot over
  0.26 s, landing with the sound's thump. The new toys then blink gold.
- It opens only with Excel in front; one earned while you're in the RPG waits for your next tab-in.

**Stamps** (each Sum rolls one; the first Sum of each sheet is always CHECKED):

| Roll | Stamp | Ring | Pays | Freeze before it lands |
|---|---|---|---|---|
| 70% | none (a grey dash) | | x1 | 0.04 s |
| 20% | CHECKED, moss, with a tick | 1 px | x2 | 0.06 s |
| 7% | TIDY, stone | 1 px | x4 | 0.07 s |
| 2.7% | BALANCED, arcane | 2 px; shakes 1 px for 0.18 s | x10 | 0.09 s |
| 0.3% | AUDIT-PROOF, copper | 2 px with corner dots | x50 | 0.14 s |

Micro 5 in its colour, 11 px tall, centred in the 52 × 12 Review cell, with 8% of the ink pixels dropped out (seeded).
AUDIT-PROOF shakes the window 3 px for 0.3 s and flashes the sheet's light pixels copper in a checker for 0.15 s, so
the desk's light sampling lights the room. A stamp stays until Save, which pays each stamp's extra (x − 1) again.

### 2.6 Nothing is silent

- **Busywork** pays like a cell (with Hustle), throws a few grey sparks and a coin, and its joke is the ledger line:
  New "New sheet? Finish this one.", Open "Q3_old.xls can wait.", Cut "Cut. Nobody noticed.", Copy "Copied. Nobody
  checks.", Paste "Pasted. Looks busy.", the zoom "100%. Looks busy.", the menus (File "File. Busy, busy.", Edit
  "Edited. Very busy.", View "Viewed. Nice view.", Insert "Inserted nothing.", Format "Formatted. Looks pro.", Tools
  "Tools. Very pro.", Data "So much data.", Window "One window is enough.", Help "No help is coming."), the tabs ("This
  one.", "Last quarter. Don't look.", "Empty, like Sheet2."), the money "Counted the money again.", the title "Read
  the job title again.", a macro's name "Read about Intern.", YOUR JOB's header "Read the job again.", anything else
  "Clicked a cell. Looks busy."
- **Not yet** dings (a two-tone ding) and says why in the status bar, in crimson, for 1.6 s: "Unlocks at Junior
  Analyst.", "Not enough money yet: $23.00.", "Fill Oct first.", "Oct is summed.", "Sum all three months first.",
  "Fill Down is resting.", "Sort charges as you type.", "Month full. Sum it: Space.", and the caption buttons "Tab goes
  back to the game."
- **Hover:** toolbar buttons rise (Office 97); the report cell under the pointer gets a faint dotted gold outline. The
  pointer is Excel's fat white cross over the report, the arrow elsewhere.

### 2.7 Particles (the reference's `q4rFx`)

All at the grid's own pixel, palette-exact, seeded (the reference keeps them as data in the run, so a replay draws
them the same). A burst is n pieces with a direction (a cone or all round), a speed, a lifetime (each piece 60 to 100%
of it), gravity and a 35% drag; a flight is n items on a quadratic arc (the control point 18 to 40 px above the higher
end), smoothstep-eased, 0.05 s apart.

| When | What |
|---|---|
| A cell is typed | 7 sparks off its digits (gold, moss, copper; 4 grey for the Intern's), 60 px/s, 0.38 s, gravity 90, upward cone; a **coin** (5 × 5: copper rim, gold, a pale glint) flies from the cell into the money in 0.42 s; a gold glint (a plus, then bigger) where it lands. The payment counts in as it lands |
| A Sum | 12 gold, copper and pale sparks off the Total; on the stamp's landing its ink (5, 14, 18, 26 or 44 drops by rarity, 80 px/s, gravity 150), stars for CHECKED and up (2, 4, 6, 10; 7 × 7 for BALANCED and AUDIT-PROOF), 20 arcane sparks for BALANCED, 50 copper sparks for AUDIT-PROOF; then **bills** (8 × 5, moss, flipping to a 3 px edge as they turn) fly from the Total: 2, 3, 4, 6 or 10 by rarity, 0.5 s, 0.06 s apart |
| Save | 16 sparks off step 3; the report's numbers lift off as 26 little sheets of paper (3 × 2 with a grey edge) floating up over 0.75 s as it clears; 6 bills to the money |
| A buy | 4 coins out of the money into the Buy button (0.35 s), then stars and sparks off the button |
| A golden cell | Three twinkles take turns round it; grabbed, 16 stars; Bonus sends 8 coins; Crunch time bursts 40 sparks, then embers rise off the report for the 8 s (one every 35 ms, about 1 s each, gold, ember and pale over a copper tail) |
| Sort, Fill Down, PivotTable | Sort: 10 stars off the button, 3 coins, dust off the report as the flaps settle. Fill Down: 10 navy and gold sparks off its button (and each cell's own). PivotTable: 12 blue sparks and a coin |
| Busywork | 3 grey sparks where you clicked and a coin from there |
| A promotion (light, office-approved; drawn over the mail) | From 0.25 s, 34 hole-punch chads (2 × 2 in white, pale yellow, pale blue and pale green paper, a grey shadow pixel, edge-on now and then), 5 paper clips (4 × 7, grey, turning) and 4 sticky notes (5 × 5, a gold glue strip, a shadow, flipping) drift down from above the window over about 3.5 s, swaying (gravity 30 to 42); 6 stars by the subject line; 12 moss ink drops round the APPROVED stamp |

### 2.8 Sound (stand-ins; the build's `tools/sfx`)

The reference's cues (`q4rSounds`) are blips to show timing and shape, under Excel's sound rules (Excel in front
shuts Age of Judgment's sound; Excel's mall-wave music plays). The build makes each in Excel's world, through its sfx
pipeline and `MIX`, replaceable by Paweł's own files:
- a cell: one note of a pentatonic scale from C5, the next note per cell, each month two semitones higher, a fifth up
  in Crunch time; the Intern's quieter;
- a Sum: a four-note chord; the stamp's landing: a paper tap (none), a thunk (CHECKED), plus a bell (TIDY), two bells
  (BALANCED), a low boom and four bells (AUDIT-PROOF);
- bills landing: a ka-ching (two high notes); Save: a four-note fanfare; a buy: two notes up; a golden cell appearing: three high twinkles, grabbed: a five-note run; Sort: a clatter of ten ticks, then a
  rising tone; Fill Down: a sweep up; PivotTable: a ratchet click; busywork: a paper tick; not yet: a two-tone ding.

**The promotion's two sounds are made, not stand-in blips** (Paweł, 12:08): sample by sample and seeded in the
reference (`q4rSynMail`, `q4rSynCrunch`), exported as `audio/promotion_mail.wav` and `audio/mail_deleted_empty_bin.wav`
(and MP3s), and heard in `videos/promotion_with_sound.mp4`. Both are original (a spoof of the era's sounds, no
recording or copy of any OS's):
- **New mail, with a celebratory twist** (1.4 s): a two-tone bell chime down (E6 then C6, bell partials), then the
  twist from 0.4 s: a confetti pop, a party horn's buzzy toot bending up (480 to 840 Hz, a little vibrato), and a
  sparkle of four bells up. Plays as the mail opens. HR's stamp thunks at 0.75 s (the stamps' thunk).
- **Deleted: emptying the bin** (0.8 s): paper crumpling (crisp crackles swelling and thinning, with nine crunches
  of the ball folding in), a crunchy squeeze at 0.3 s, then the ball's soft thump into a plastic bin and its rattle
  (0.46 to 0.6 s), lightly saturated. Plays as the mail closes; the ball lands on the thump. It is paper and plastic,
  unlike the RPG trash can's (0.104.0), so the two never sound alike. **Keep it quiet** (Paweł, 12:18: the first was
  "way way too loud"): about 8 dB under the mail chime (RMS), 13 dB down from the first try. The two WAVs are
  exported at those relative levels (the chime peaks at 0.85, the crunch at 0.24).

### 2.9 How it connects

- **Hustle** stays the build's rule (x3 at tab-in falling to x1 over `HUSTLE_DECAY_SEC` 15, recharging in the RPG over
  `HUSTLE_RECHARGE_SEC` 30) and multiplies everything you do in Q4 (cells, Sums, Save, Sort, PivotTable, a golden
  cell's Bonus, busywork); never the macros.
- **Noise:** each of your Q4 actions adds `Q4_NOISE` as a typed cell (the Silent keyboard halves it). Any Q4 action
  counts as looking busy (handoff 4.5).
- **Macros keep running** in the RPG and in town, pause with the game and between nights. With every month full and
  unsummed the Intern stops, and **the Excel taskbar button flashes gold ("Excel · Sheet full")** until you collect,
  until AutoSum is owned.
- **Saved across nights:** the title, lifetime earnings, the macros owned, the sheet (cells, Totals, stamps, the file
  version), Sort's charge. Not Hustle, not a golden cell, not a buff.
- **The "Your job" How-to card** (0.94.0, #124) gets its pay lines from this loop: type the sales, sum each month,
  save the report; the Intern; titles unlock tools.

### 2.10 Numbers (*start*; one place, tuned in the playtests)

| Constant | Value |
|---|---|
| Cell, Sum, Save | $0.05, $0.60 × the stamp, $1.20 + each stamp's (x − 1) × $0.60 |
| Sort, PivotTable, Bonus | 10 cells, 2 cells, 20 cells (or 30 s of macro income) |
| Titles | x1.25 each; at $75, $600, $3,000, $12,000, $50,000, $200,000 lifetime |
| Crunch, Sort's buff | x5 for 8 s, x2 for 5 s (from the flaps' end, 0.6 s) |
| Golden cells | life 4 s; first 9 to 13 s after tab-in, then 15 to 25 s apart; x3 while she's in the room; 60 / 30 / 10 |
| Fill Down rest, Sort charge | 6 s, 10% a cell |
| Timing | digits 30 ms; Total roll 0.4 s; full month gold after 0.2 s; Save gold 0.35 s after the last stamp; clear 0.35 s after Save; promotion 0.3 s after the crossing lands, 3 s max |
| Macros | as 2.5; cost × 1.5 per owned |

**The pace** (the reference's sim, `tools/sim_q4r.py`: gold first, Interns bought, six seeds, nonstop):

| Actions a second | First hire | Junior Analyst | Analyst |
|---|---|---|---|
| 3 | 7 to 11 s | 21 to 63 s | 1:56 to 2:47 |
| 4 | 5 to 8 s | 18 to 47 s | 1:37 to 2:07 |
| 6 | 4 to 5 s | 14 to 32 s | 1:07 to 1:27 |

That meets handoff 4.4's target (the first promotion after about 30 s of clicking, then one every 1 to 3 minutes).
The night model is the build's: these pay less per action than 2026-11-20's numbers (AutoSum 0.4 a click), so the
Shop's pace (Flowers a Monday buy for a 1-click-a-second player) needs checking in `test/balance.py` (Q5).

## 3. Issues (drafts; the build chat files them)

### Q1. Q4's screen: the sheet, the tables, the type

Labels: `ui`, `art`, `p1`

Package: stills `01` to `27` (×1 and ×3), `page/q4r.js` (`drawQ4r`, `Q4R_SHEET`, `q4rY`, `q4rCell`, `Q4R_TOYS`,
`Q4R_BIG`), the page itself (`page/index.html`, rows Q4 redesign and Q4 stamps).

- [ ] Excel's content replaced by §2.1's layout: the report, YOUR JOB, Q4 TONIGHT, MACROS, the toolbar with the four
      named toys, the formula bar, the tabs, the status bar. No scroll bars, no gridlines.
- [ ] §2.2's type: Tiny5, Silkscreen Bold, Micro 5, and the money numeral's glyphs as drawn; nothing scaled.
- [ ] §2.2's colours, palette-exact; locked things etched; the Intern's grey.
- [ ] Excel's part of 0.91.4's dimming goes; the taskbar's stays.
- [ ] The title bar's file version from the save count.

Done when: each still matches the build's frame at ×1 in the same state (open, typing, a full month, a stamp, Save,
the first hire, a golden cell, Crunch time, the promotion, the new toys, Analyst, each stamp, the full frame).

### Q2. Q4's loop and input: type, sum, save, with the keys or the mouse

Labels: `feature`, `p1`

Package: `videos/watch_first_10s.mp4`; `page/q4r.js` (`q4rRun`, `q4rGold`, `q4rHit`, the keydown handler);
`tools/play_q4r.py` (plays it keys-only or mouse-only).

- [ ] §2.3: the three steps, their gold, Space's order, a click on the report doing the next step, the typing's
      edit mode, the Total's roll, Save's clear and the file version.
- [ ] Every key and click in §2.3 and §2.6, including Alt+M's macro focus; no auto-repeat.
- [ ] §2.4: the wallet in the big numeral, the ledger, the title row.
- [ ] §2.6: busywork pays and jokes in the ledger; not-yet dings and says why in the status bar; the hover outline.
- [ ] §2.9: Hustle on what you do, `Q4_NOISE` per action, busy, saved across nights.

Done when: a new save plays from the first open to Junior Analyst with only the keyboard, and again with only the
mouse; every click on the screen answers; seeded tests unchanged outside Q4.

### Q3. Macros, toys, golden cells, promotions and stamps

Labels: `feature`, `p1`

Package: `videos/golden_crunch.mp4`, `promotion_with_sound.mp4`, `later_analyst.mp4`, `stamp_*.mp4`; stills `08` to
`24` (the mail: `12` to `17`, and `27` in the full frame).

- [ ] The six macros of §2.5, all on screen, with their effects (AutoSum sums and saves by itself; Conditional
      Formatting moves the odds; the Pivot macro turns PivotTable), Buy's progress fill and gold, locked rows.
- [ ] The full-sheet cap: the Intern stops, the Excel taskbar button flashes gold "Excel · Sheet full", until AutoSum.
- [ ] Sort's charge and split-flap, Fill Down and its rest, PivotTable's quarter turns; locked dings; the unlock blink.
- [ ] Golden cells: when, where, how long, the three outcomes, x3 while she's in the room.
- [ ] Promotions at §2.10's thresholds, x1.25 each, what each unlocks, delivered as HR's mail (§2.5): the window,
      its text per title, the APPROVED stamp, the zoom open, the crumple and drop on close, any click or key or 6 s,
      waiting for Excel in front.
- [ ] Stamps: the odds, the first-Sum CHECKED, the freezes, the Review row, Save's repeat pay, AUDIT-PROOF's shake and
      copper flash (the room catches it).

Done when: the clips' moments happen in the build as in the videos, a promotion plays as `promotion_with_sound.mp4`,
and a seeded run of 1,000 Sums lands each stamp within its odds.

### Q4. Q4's juice: particles and sound

Labels: `art`, `audio`, `p2`

Package: `page/q4r.js` (`q4rFx`, the `fly` and `burst` calls in `q4rRun`, `q4rSounds`); every video.

- [ ] §2.7's particles, seeded, drawn last (confetti over the dialog), the payment counting in as its coin or bill
      lands, the glint, the money's 1 px bump.
- [ ] §2.8's cues through `tools/sfx`, loudness-matched under Excel's music; replaceable from `src/assets/sfx/own/`.
- [ ] The promotion's two cues from `audio/` (or the same synthesis ported into `tools/sfx`, seeded), the mail chime
      a little over Excel's music, the empty-bin crunch about 8 dB under the chime (quiet); distinct from the RPG trash
      can's sound.

Done when: the build's clips match the videos frame for frame in what flies where, and a frame with the promotion's
particles costs no more than a battle frame.

### Q5. Q4's numbers, the pace and the docs

Labels: `balance`, `docs`, `p2`

Package: `tools/sim_q4r.py`; `claude/loot-night-q4-juice.md` §10.

- [ ] §2.10's constants in one place, marked *start*.
- [ ] The build's balance sim with Q4's new pay: Flowers still a Monday buy for a 1-click-a-second player, the fridge
      and chair on nights 3 and 4; if not, tune Q4's pay (not the Shop), and say what moved.
- [ ] The "Your job" How-to card's lines follow the new loop.
- [ ] `docs/design/handoff-redesign.md` step 4.1 to 4.4 point to this doc; the decisions entry (§1) added.

Done when: the balance sim's Monday buys hold and the docs agree.

## 4. Open, for Paweł

- The big number is the wallet, under a header that says Q4 TONIGHT (the panel is Q4's; the money is everyone's).
  Say if it should read only tonight's Q4 earnings instead.
- The pace once it's in the build's night model (the titles' thresholds are the knob).
- The stand-in sounds, until the build's own and his music.
