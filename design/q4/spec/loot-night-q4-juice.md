# Loot Night: Q4 redesign (spec)

**Status:** approved by Paweł and handed off to the build chat, 2026-11-29 12:01 ("Approved. Give me the handoff to
builder chat"): `claude/loot-night-q4-handoff.md` and `loot-night-q4-handoff-2026-11-29.zip`. This doc stays the design
record. Third pass, 2026-11-29. Mocked and playable on the Game Frame page
(https://claude.ai/artifact/9xDaK6XXC4VYYgivRajnwU): rows **Q4 redesign** and **Q4 stamps** under Q4 (Excel), and
the **Q4 stamps** card under the frame. Once he approves it, handoff step 4 (4.1 to 4.5), grid doc 7i and the
decisions log change to match (section 12). Money is in dollars (decided 2026-11-27); the other docs still say zł.

**How we got here:**
- 2026-11-27: the juice pass (research and proposal; what carries over is section 9, the research the appendix).
- 2026-11-29 morning: Paweł answered its questions, saw the first mock and **approved the changes**, then asked for a
  redesign of the look ("looks very much like our Q4 version 1, which wasn't very inviting and intuitive").
- 2026-11-29 10:30: the second pass (work on the left at 200%, a dashboard with a chart and a shop toolbar on the
  right). Paweł's verdict: **a jumbled design**, mixed font sizes and fidelity that break the resolution rule; busy is
  fine (it's Excel) but messy is not; the flow, what causes what and why to click, doesn't come across.
- 2026-11-29 11:40: this third pass. 11:49: Paweł asked for the particle effects back ("the number one thing that
  excited me in this rework"), where they make sense: added at 12:10 (section 8).

**Decided by Paweł (2026-11-29):**
- **Stamps take the RPG's rarity colours, played straight:** office words only, so only RPG players see the joke.
- **Every key types, and Q4 plays with the keyboard OR the mouse, each alone.** Every action has a click and a key.
- **Macros stop at a full sheet** until AutoSum is bought.
- **The juice pass and the first mock's calls are approved** (where a later pass doesn't replace them, section 11).
- **The resolution rule holds for every element.** If text needs to be bigger, it gets a font built with more
  pixels, never a scaled-up font. (The second pass's Tiny5 at 2 x 2 blocks broke it.)
- **Everything has its own space:** nothing hidden to scroll or slide to (so all six macros are on screen at once).
- **Slow the pace:** the first two promotions came too fast (section 10).

---

## 1. What the second pass got wrong, and the fix

| Problem | Fix |
|---|---|
| **Four text sizes and two pixel sizes:** Tiny5, Tiny5 at 2 x 2 blocks, big 2 px digits, keycaps | **One type system on the one grid:** Tiny5 8 px for all text, Silkscreen Bold 8 px for headers and the Totals, Micro 5 for the stamps, and one numeral built at the grid's own pixel (9 × 13) for the money only |
| **Mixed fidelity:** a dithered 3-D chart, a glass coach mark, floating pops, keycaps beside things | All of it is gone. Everything is drawn the way Excel 97 draws it: flat cells, 1 px borders, Win98 buttons. The particles are back (section 8), drawn at the grid's own pixel and only ever in motion |
| **Things overlapped:** pops over cells and the counter, stamps over bars, the coach mark over the sheet, keycaps over neighbours | **Every element has its own space.** Feedback appears where it belongs: in the cell that paid, in the ledger line, in the step, in the status bar. Only the promotion dialog is modal |
| **The flow didn't read:** cells, a chart, a counter and a shop, with nothing saying how they connect | **YOUR JOB** lists the three steps in order, how to do each and what each pays; the step you're on is gold. The **ledger** under the money says what just paid and why ("Oct summed, CHECKED x2 +$3.22"). The **next title** and **every macro** show what the money is for |
| **Six macros, four slots** (my » chevron proposal) | All six macros have their own row; locked ones say when they unlock |

---

## 2. The screen (474 × 232, the game's pixels)

One Excel 97 window, one sheet (Q4), laid out as tables in cells, as people build a report with a dashboard.
Gridlines are off (Excel's own option); the tables carry borders. No scroll bars: everything is on screen.

| Part | Where | What it is |
|---|---|---|
| Title bar | top | "Microsoft Excel - Q4_report_FINAL_v3.xls"; the version goes up with each Save |
| Menu bar | y 13 to 22 | File to Help: busywork (section 7) |
| Toolbar | y 25 to 38 | New, Open, Save · Cut, Copy, Paste · **the toys with their names: Σ AutoSum, Sort, Fill Down, PivotTable** (locked ones etched) · the zoom box 100% |
| Formula bar | y 41 to 52 | the cell's address and what is being typed, or `=SUM(B2:B6)` |
| Columns, rows | y 54 to 208 | A 46, B to D 52 each, E 6 (a gutter), F 88, G 78, H 18, I 66; 12 rows of 12 px |
| **The report** | A to D, rows 1 to 8 | Navy header row (Region, Oct, Nov, Dec); North, South, East, West, Online; **Total**; **Review**, where each month's stamp lands |
| **YOUR JOB** | A to D, rows 9 to 12 | Navy header; three steps, each a row: number, what to do and its key, the count (7/15, 1/3, 0/1), what it pays right now |
| **Q4 TONIGHT** | F to I, rows 1 to 5 | Navy header with the multipliers in their own chips (Hustle x3.0, Sort x2 4s, Crunch x5 7s); the money in the big numeral with what a cell pays (or what the macros pay a second) beside it; **the ledger line**; the **title bar**: current title, a bar, "Jr. Analyst at $75" |
| **MACROS** | F to I, rows 6 to 12 | Navy header ("They work while you play. Alt+M"); six rows: name, what it does, how many you own, and its Buy button (or "at Sr. Analyst") |
| Sheet tabs | y 209 | Q4, Q3_old, Sheet3 (busywork) |
| Status bar | bottom | what to do now, or why a click didn't work (in red); the last key pressed |

**Colours keep their meaning:** gold is what to do now (the step, the next cell, a full Total, Save, an affordable
Buy, a charged toy); moss is money (the counter, pay amounts, a paid cell's flash); crimson is money spent and "not
yet"; navy is a table's header; the stamps take their rarity colours.

---

## 3. What you do

| Step (YOUR JOB) | You | It answers |
|---|---|---|
| **1 Type the sales: any key** | Any key, or a click anywhere on the report | The next empty cell types a number (digits one by one with a caret, Excel's edit mode, then it snaps right), flashes moss as it pays, the count goes 7/15, the ledger says "B4 typed +$0.15", the money counts up |
| **2 Sum each month: Space** | Once a month is full its Total turns gold (Σ, Space). Click it, click the step, click AutoSum, press Space, or keep clicking the report | The Total counts up (0.4 s), a beat's freeze, the stamp lands in that month's Review cell, the ledger says "Oct summed, CHECKED x2 +$3.22" in the stamp's colour |
| **3 Save the report: Ctrl+S** | Once all three months are summed: Ctrl+S, Space, the step, the floppy, or a click on the report | Pays a bonus plus each stamp again, the report clears, the file name goes up a version, YOUR JOB starts over |

- **One thing is always gold:** the step you're on, and where to do it (the next cell, the full Total, Save). **Space
  presses whatever is gold:** a golden cell, a full month's Total, Save, a charged Sort, the first hire; otherwise it
  types.
- **A click on the report always does the next step** (type, sum or save), so a panicked mouse player can't miss.
- **The first open (Monday):** an empty report, B2 marching gold with a caret, step 1 gold ("Type the sales: any key,
  0/15, $0.15 a cell"), $0.00, "Typing pays. So does everything else." in the ledger, the Intern's Buy at $15, and
  "Type anything." in the status bar. No coach mark: YOUR JOB is the instructions.
- **Keys:** any key types, except Tab, Esc, G, H, the F-keys and modifiers; holding a key types once. Ctrl+S saves;
  Ctrl+D is Fill Down; Alt+M picks the macros (Up, Down, Enter buys, Esc leaves).

---

## 4. The money and the macros

**Q4 TONIGHT** is the reason to click, always in view. The money counts up as payouts land and bumps 1 px; beside
it, what one cell pays right now (with Hustle) until you hire, then what the macros pay a second. The **ledger**
names every payment and every spend ("Hired an Intern -$15.00" in red). The **title bar** shows the current title
and how far it is to the next.

**MACROS** lists all six, always:

| Macro | Does | Base cost (*start*, x 1.5 a level) | Unlocks at |
|---|---|---|---|
| Intern | Types a cell every 2 s (more with each level) | $15 | start |
| VLOOKUP | Cells pay +25% | $300 | Analyst |
| AutoSum | Sums full months and saves full reports for you | $1,500 | Senior Analyst |
| Conditional Formatting | Better stamps (2% of the odds move up the ladder) | $2,000 | Senior Analyst |
| Pivot macro | Spins the Pivot by itself | $4,000 | Senior Analyst |
| Power Query | Macros earn x2 | $20,000 | Manager |

A Buy button fills moss as you save up for it, turns gold when you can afford it ("Buy $15.00"), and shows how many
you own in copper. Locked rows are etched and say "at Analyst". The Intern types in grey with his own dotted frame,
also while you're in the RPG, and stops at a full sheet.

---

## 5. Stamps

| Roll (*start*) | Stamp | Colour | Pays |
|---|---|---|---|
| 70% | none (a dash) | | x1 |
| 20% | CHECKED | moss (uncommon) | x2 |
| 7% | TIDY | stone (rare) | x4 |
| 2.7% | BALANCED | arcane (epic) | x10 |
| 0.3% | AUDIT-PROOF | copper (legendary) | x50 |

- Each lands in its month's **Review** cell (row 8): Micro 5, a 1 px ring with ink dropouts, 2 px for BALANCED and
  AUDIT-PROOF; it fits the 52 × 12 cell. It stays until Save, which pays each once more.
- The freeze before it lands grows with the stamp (0.04 to 0.14 s). BALANCED shakes. AUDIT-PROOF shakes the window
  for 0.3 s and flashes the whole sheet copper for 0.15 s, which lights the room.
- The first Sum of a save is always CHECKED. Conditional Formatting shifts the odds up.

---

## 6. The toys

They live on the toolbar with their names, so each has its own space and says what it is.

| Toy | Unlocks | How it works |
|---|---|---|
| **Σ AutoSum** | start | Gold when a month is full: the same as clicking its Total |
| **Sort** | Junior Analyst | A navy bar along its foot fills as you type (10% a cell). Full, the button turns gold: click or Space. The numbers clatter like a split-flap board (0.6 s), it pays 10 cells, and everything is x2 for 5 s (a chip on Q4 TONIGHT) |
| **Fill Down** | Junior Analyst | Click, or Ctrl+D: the rest of the month types itself in a cascade. It rests 6 s (its bar refills) |
| **PivotTable** | Analyst | Each click turns its little table a quarter and pays 2 cells (the Pivot spinner, made a button) |
| **Golden cell** | start | About 10 s after tab-in, then every 15 to 25 s (three times as often while she's in the room; not in the mock), a filled cell turns gold with a $, and a copper bar along its foot runs out in 4 s. Click it or Space: **Bonus** 60% (20 cells' pay), **Crunch time** 30% (x5 for 8 s: the report's lines turn gold, a chip on Q4 TONIGHT, the notes go up a fifth), **Copy-paste** 10% (the sheet fills itself) |

**The promotion arrives as mail from HR** (Paweł, 12:08, after the approval): a 90s office mail client's read note
(original), with High importance, the header, a body that says what you are now and what's new, the trophy pasted
in as clip art and HR's APPROVED stamp thunking on; a spoof new-mail chime with a party horn; light office-approved
particles (hole-punch chads, paper clips, sticky notes drifting down). Any click or key closes it (or 6 s): it crumples
into a ball that drops into the bin, with a crunchy empty-the-bin sound, kept quiet (Paweł, 12:18: the first was way
too loud). Spec: `claude/loot-night-q4-handoff.md` §2.5, §2.7, §2.8.

---

## 7. Nothing is silent, nothing overlaps

- **Busywork** (Cut, Copy, Paste, New, Open, the zoom, the menus, the tabs, the money, the job title, the macros'
  names) pays like a cell, and its joke is the ledger line: "Copied. Nobody checks. +$0.15", "Q3_old.xls can wait.",
  "No help is coming.", "Last quarter. Don't look.", "Counted the money again."
- **Not yet** dings, and the status bar says why, in red: "Unlocks at Junior Analyst.", "Not enough money yet:
  $23.00.", "Fill Oct first.", "Sum all three months first.", "Fill Down is resting." The title bar's buttons: "Tab
  goes back to the game."
- **Hover:** toolbar buttons rise (Office 97), the report cell under the pointer shows a faint gold outline.
- **The status bar always says what to do now:** "Type anything.", "Month full. Click its Total, or Space.", "Report
  done. Save it: Ctrl+S, or Space.", "You can hire an Intern: Space, or click Buy.", "A golden cell! Click it, or
  Space.", "Sheet full. The Intern waits for you."
- No tooltips, pops or keycaps over other things: the ledger and the status bar carry the words. Only particles
  cross other things, and only for a moment (section 8).

## 8. Juice on every action, and the particles

**The particles** (back on Paweł's ask, 11:49) show what causes what. All of them are drawn at the grid's own pixel,
palette-exact, and gone within a second (Crunch time's embers and a golden cell's twinkles last as long as they do).
Nothing that stays on screen overlaps anything.

| When | Particles |
|---|---|
| A cell is typed | 7 sparks off its digits (gold, moss, copper; grey for the Intern's), and a **coin** (5 × 5, gold with a copper rim) arcs from the cell into the money. The money counts up as it lands, with a gold glint where it lands |
| A Sum | 12 gold sparks off the pressed Total; then the stamp's ink splashes round the Review cell (5 to 44 drops in its colour), stars for CHECKED and up (bigger for BALANCED and AUDIT-PROOF), a ring of sparks for BALANCED and a 50-spark copper burst for AUDIT-PROOF; then **bills** (8 × 5, moss, they flip as they fly) arc from the Total into the money: 2, 3, 4, 6 or 10 by the stamp, with a ka-ching as they land |
| Save | Gold sparks off step 3; the report's numbers lift off as little sheets of paper and float away as it clears; 6 bills fly into the money |
| A buy | 4 coins fly out of the money into the Buy button, which bursts into stars and sparks |
| A golden cell | Three twinkles take turns round it while it lasts; grabbed, it bursts into stars. Bonus: 8 coins fly to the money. Crunch time: a 40-spark burst, then embers rise off the report for the 8 s |
| Sort, Fill Down, PivotTable | Stars off Sort and coins to the money (and dust off the report as the split-flap settles); sparks off Fill Down's button and off each cell it fills; blue sparks off PivotTable and a coin |
| Busywork | A few grey sparks where you clicked, and a coin from there to the money |
| A promotion | Hole-punch chads, paper clips and sticky notes drift down over HR's mail for about 3.5 s; stars by the subject; the APPROVED stamp's ink; closed, the mail crumples into a ball that drops into the bin |

**And the rest:**
- Numbers count up, never appear (the Totals, the money); the money bumps 1 px as payments land.
- A typed cell flashes pale, then moss as it pays; the ledger line flashes moss on each payment.
- Pitch climbs: a note per cell, a chord per Sum, each month a step higher; Save plays a short fanfare; Crunch time
  moves it all up a fifth; bills land with a ka-ching.
- Hit-pause before each stamp, a thunk on landing, bigger for rarer ones; AUDIT-PROOF shakes the window and flashes
  the sheet copper, which lights the room.
- Pressed buttons sink 1 px (Win98); the key you pressed shows in the status bar's right well.

---

## 9. Carried over from the juice pass (approved)

- **Mashing is loud:** each typed cell adds `Q4_NOISE`, so the Silent keyboard (halves it) is the obvious first big
  buy. Typing counts as looking busy (handoff 4.5).
- **Her visits are the bonus round:** golden cells come three times as often while she's in the room; never while
  Excel is down.
- **A full sheet waits for you** (decided): the Intern stops and the Excel taskbar button flashes gold ("Excel · Sheet
  full"). AutoSum removes the cap.
- (Could) **The desk keyboard shows your keys** (each key you press sinks 1 px on the desk and flashes Excel green);
  (Could) **the boss's overtime text** adds a gold "rush" month that pays double; (Should) **menus** open a real Win98
  menu listing the verbs with their keys (in the mock a menu click is busywork).
- **Rules:** readable in half a second after tab-in; one gold thing at a time; toys arrive one title at a time;
  clicking pays best early and in bursts (Hustle, Crunch time, golden cells), macros carry the long run.
- AutoSum comes at Senior Analyst on purpose: until then collecting is your job, and a reason to tab in.

## 10. Numbers (*start*)

- A cell $0.05, a Sum $0.60 × its stamp, Save $1.20 plus each stamp's extra again, Sort 10 cells, PivotTable 2
  cells; all × Hustle (x3 falling to x1 over 15 s after tab-in) × 1.25 a title × Crunch (x5) × Sort (x2).
- Titles by lifetime earnings: Junior Analyst $75, Analyst $600, Senior Analyst $3,000, Team Lead $12,000, Manager
  $50,000, Director $200,000 (the handoff had 50, 300, 1,500...; raised so the first two come at the handoff's pace).
- **The pace, simulated** (a player who presses gold first and buys Interns, six runs each, nonstop):

| Actions a second | First hire | Junior Analyst | Analyst |
|---|---|---|---|
| 3 | 7 to 11 s | 21 to 63 s | 1:56 to 2:47 |
| 4 | 5 to 8 s | 18 to 47 s | 1:37 to 2:07 |
| 6 | 4 to 5 s | 14 to 32 s | 1:07 to 1:27 |

  The handoff's target is the first promotion after about 30 s of clicking, then one every 1 to 3 minutes. Real play
  comes in bursts with Hustle recharging, so active time to each title is a bit shorter, and the Interns keep
  earning while you raid.
- Two bots played the mock to Analyst with no errors: keyboard only (Junior Analyst by 0:49, Analyst by 1:54) and
  mouse only (by 0:42 and 3:10; the mouse bot clicks more slowly).

## 11. What changes from v1 and the earlier passes

| Was | Now |
|---|---|
| v1: the sheet, four toys and a six-row Macros pane all at once; the job title over B and C | The report, YOUR JOB, Q4 TONIGHT and MACROS, each a table in its own place |
| v1 and pass 1: the big Σ button under the sheet | Each month's Total turns gold; AutoSum on the toolbar; step 2 |
| Pass 2: the report at 200% (Tiny5 at 2 x 2 blocks) | Tiny5 8 px; Silkscreen Bold for headers; one numeral built at the grid's pixel, for the money only |
| Pass 2: the 3-D chart, stamps on its bars | No chart; stamps in the Review row |
| Pass 2: the coach mark | YOUR JOB is the instructions |
| Pass 1 and 2: pops, keycaps beside things, tooltips | The ledger line, the cell's own flash, the status bar; the particles stay (section 8) |
| The Macros pane sliding in; then a four-slot toolbar | All six macros, always on screen |
| The fill handle in the selection's corner; the Pivot spinner object | Fill Down and PivotTable as labelled toolbar buttons |
| The build's dimmed dead buttons (0.91.4) | Nothing is dead (section 7), so the dimming goes |

## 12. What changes in the other docs (once approved)

- **Handoff 4.1:** the screen is section 2. **4.2:** the toys are sections 3 and 6. **4.3:** the macro table in
  section 4. **4.4:** the titles and pace in section 10; each promotion unlocks its toys. **4.5:** golden cells x3
  while she's in the room; typing counts as busy.
- **Grid 7i:** section 2's layout, the type system in section 1, the big numeral, the stamps in Micro 5.
- **Grid 8 (meanings):** stamps take rarity colours; crimson also means "not yet" in the status bar and money spent
  in the ledger (Excel's negative red).
- **The decisions log:** the 2026-11-29 answers and rules (top of this doc).

## 13. Open (Paweł's call)

1. ~~This pass~~: **approved** (2026-11-29 12:01).
2. **Desk keepsakes,** explained: when you're promoted, or land an AUDIT-PROOF, a small object appears on the
   real-life desk under the monitor and stays for the rest of the game: a mug for Junior Analyst, a stress ball, a
   little plant, a framed "Employee of the Month". It's a trophy you can see while you raid, like Bongo Cat's hats;
   purely cosmetic, one small desk sprite each. My take: nice, not needed; drop it unless it makes you smile.

## 14. The mock

The code is the artifact's `q4r.js` (one deterministic run turns a list of actions into the state at any time, so the
clips, Watch and Play it draw the same way). The approved Q4 (Excel) rows are untouched.

- **Play it (mouse or keys):** the whole loop from the Monday first open, with golden cells from about 10 s in,
  stamps at the real odds, all six macros (Intern and VLOOKUP work), three titles, the toys, busywork and dings.
  Stand-in sounds, with a Sound toggle.
- **Watch: first 10 s** and its stills (0 s Open, 1 s Typing, 2 s Month full, 3 s Sum + stamp, 7 s Save, 9 s First
  hire): Oct with the mouse, Nov and Dec with keys (Dec rolls TIDY), Save with Ctrl+S, the hire with the mouse.
- **Golden cell** (Crunch time, then typing at x5), **Promotion** (the dialog, then Sort and Fill Down), **Later:
  Analyst** (three Interns and a VLOOKUP; Fill Down, Sum, Sort, PivotTable, a golden cell).
- **Q4 stamps:** each stamp landing in Dec's Review cell; the card shows all four.
- Not in the mock: golden cells x3 while she's in the room, the full-sheet flash on the taskbar, the effects of
  AutoSum, Conditional Formatting, the Pivot macro and Power Query.

---

## Appendix: the research (2026-11-27)

| Game | Reception | What Q4 takes from it |
|---|---|---|
| Cookie Clicker (2013; Steam 2021) | Overwhelmingly Positive on Steam, about 85,000 reviews | One huge, obvious thing to click. The first buy comes after 15 clicks. Golden cookies: random, short-lived, huge |
| Universal Paperclips (2017) | ~450,000 players in its first 11 days | Starts with a single button; the interface grows as you go |
| A Dark Room (2013) | iOS hit | At first you can only light the fire; everything else appears later |
| Bongo Cat (2025) | Overwhelmingly Positive, ~110,000 reviews; peaked around 150,000 players at once | Every key press and click counts; rewards in rarity tiers |
| Balatro (2024) | Game-of-the-year lists everywhere | Numbers tick up instead of appearing; each scoring step pitches up a note |
| (the) Gnorp Apologue (2023) | Overwhelmingly Positive | Visuals that match the numbers |
| Nodebuster (2024) | 97% positive | Short, active, no precise clicking |
| Clicker Heroes (2015) | Very Positive | "Clickables": random items on screen worth 10x |
| Rusty's Retirement (2024) | 550,000+ sold | Runs while you do something else, as Q4's macros run while you raid |
| Papers, Please (2013) | 5M+ sold | The stamp's ka-thunk: desk work made tactile |

**From the design talks:** Juice it or Lose it (Jonasson and Purho) and The Art of Screenshake (Nijman): layer sound,
particles, squash, hit-pause, screenshake and permanence on a dull action. Anthony Pecorella (Kongregate): costs grow
exponentially, production linearly; if serious players need an auto-clicker, that's a design error. So clicking matters
early and in bursts, and automation carries the long run.

**The neighbours:** Office Leveling (a stealth clicker at work) is Loot Night's frame with the roles swapped, and
spreadsheet incrementals are multiplying (Totally NOT a Game, Corporate Simulator, Spreadsheet Survivor, Just One More
Sheet). The Excel joke alone won't stand out; how it feels will.

## Sources

- Cookie Clicker on Steam: https://store.steampowered.com/app/1454400/
- Cookie Clicker, cookies per click (first cursor at 15 clicks): https://cookieclicker.fandom.com/wiki/Cookies_per_Click
- Golden cookie effects: https://cookieclicker.wiki.gg/wiki/Dragonflight and https://www.vidaextra.com/guias-y-trucos/cookie-clicker-como-conseguir-galletas-doradas-que-efectos-tienen
- Universal Paperclips: https://en.wikipedia.org/wiki/Universal_Paperclips
- A Dark Room: https://www.Wikipedia.org/wiki/A_Dark_Room
- Bongo Cat: https://www.pcgamer.com/games/life-sim/one-of-the-biggest-games-on-steam-right-now-is-bongo-cat-a-cat-with-a-hat-who-smacks-your-windows-taskbar-like-a-bongo-drum-when-you-type and https://gamingbible.com/news/platform/steam/steam-new-free-game-huge-player-count-389956-20250414 and https://discord.com/game/bongo-cat-1348052742240735252
- Balatro's scoring sound: https://www.avclub.com/balatro-hones-the-art-of-making-numbers-go-up and https://www.techradar.com/gaming/balatro-review
- (the) Gnorp Apologue: https://store.steampowered.com/sub/518839 and https://pcgamer.com/my-new-favorite-idler-is-about-these-little-guys-who-hit-their-heads-against-a-rock
- Nodebuster: https://steamdb.info/app/3107330/graphs and https://blog.lauramichet.com/played-nodebuster/
- Clicker Heroes clickables: https://axebps-redlib.hf.space/r/ClickerHeroes/wiki/faqrubies and https://store.steampowered.com/app/363970/STEAM
- Rusty's Retirement: https://www.gamesradar.com/games/simulation/the-farming-sim-responsible-for-steams-latest-obsession-was-so-heavily-inspired-by-stardew-valley-that-its-internal-file-name-is-idle-valley-literally-stardew-valley-at-the-bottom-of-your-screen
- Papers, Please: https://www.gamedeveloper.com/design/designing-the-bleak-genius-of-i-papers-please-i- and https://Www.wikipedia.org/wiki/Obristan
- Juice it or Lose it: https://gdcvault.com/play/1016789/Juice-It-or-Lose ; The Art of Screenshake: https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
- Pecorella, Quest for Progress: https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507 ; Idle Chatter: https://pt.slideshare.net/AnthonyPecorella/idle-chatter-gdc-2016-59734260
- Dead clicks: https://contentsquare.com/glossary/dead-click and https://userpilot.com/blog/click-maps/
- Office Leveling: https://store.steampowered.com/app/4434650 and https://dicenook.itch.io/office-leveling
- Spreadsheet incrementals: https://store.steampowered.com/app/4461430 , https://store.steampowered.com/app/5277350 , https://store.steampowered.com/app/4764640/ , https://store.steampowered.com/app/4776120/
