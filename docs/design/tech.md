# Tech

## Now

**Stack.** Vite + TypeScript (strict), no framework, no engine. `vite-plugin-singlefile` builds one
self-contained `dist/index.html` that runs from any static host or as a claude.ai artifact.

**Structure** (file map in `CLAUDE.md`):
- One game state `S.g`; the current night is `N()` (`src/core/state.ts`).
- A fixed 60 Hz loop (`src/core/loop.ts`) runs the systems in order; systems in `src/systems/` hold rules
  and never draw.
- `src/ui/` renders from state: canvas for the monitor, door, desk effects and Goblin Fuel scene; DOM for
  panels and windows via HTML strings with a diff cache (`setHtml`), plus `updateWindowDynamics` for
  per-frame tweaks.
- Numbers in `src/config/tuning.ts`, content in `src/data/`.
- `src/render/`: the redesign's renderer (V1, #66). The mockup page's modules (`src/render/page/`, copied from
  `design-archive-0.158:design/redesign/page/` and edited from here on) share one scope as they did on the page: the `pagekit` plugin in
  `vite.config.ts` concatenates them in the order of `page/ORDER` with `facade.js` at the end into one module,
  `virtual:pagekit`. The game reaches it only through `PK` (types in `pagekit.d.ts`). It draws into palette-index
  buffers on the CPU (Moonwell 32, Graphite, PC-98; Bayer 8 × 8 dither; UI palette-exact) and hands back canvases
  at grid size. `grid.ts` holds the 640 × 360 grid and its whole-number scale; `src/ui/present.ts` (#229) copies every
  visible canvas, in paint order, into the one device-resolution canvas that is the picture on screen (screen.md). `rpgView.ts` reads the game into a view
  model (no rules), `liveRpg.ts` draws it into `#rpgArea` at 30 fps and turns clicks and hovers into the game's
  actions through the hit regions the renderer returns (grid px). The panel goes the same way into `#spArea`, the phone in your hand
  (`phoneView.ts`) into `#phHand`, her panel (`herView.ts`; the webcam canvas `#doorCanvas` stays drawn, hidden, and is
  dithered onto the grid at 15 fps) into `#herArea`, and the right screen round the game screen (`deskView.ts`) into
  `#rsArea` under them all: 15 fps, built on one frame and lit on the next, both on frames the battle area and the panel
  skip (`liveDrewAt`), because a whole desk costs about 7 ms on the CPU. The energy break (`ui/monsterScene.ts` gives
  the view, the renderer's `PK.ebMap` the cameras) goes into `#ebArea` over the whole right screen at 30 fps, its
  scenes baked ahead in `requestIdleCallback` time; under it the battle area and the desk draw four times a second.
  The dog (`dogView.ts`) is part of the desk's view; the part of him that rises over the screen's edge comes back as
  a second canvas drawn into `#dogOv` above the game screen. The cable fix uses `#ebArea` the same way as the break.
  Caught (`caughtView.ts`) goes into `#caughtArea` over everything, 640 × 360; while it is up nothing under it draws.
  The cuddle break (`herWinView.ts`) uses `#ebArea` like the break; the plan goes into `#planArea` over the whole frame,
  from her panel's and the right screen's canvases (`ui/plan.ts` holds the layout as data). The morning
  (`morningView.ts`) goes into `#morningArea`, drawn again only when it changes. The small pieces (`drawSmallPieces`
  in `main.ts`): pause and its record (How to play, #194) into `#modalArea`, the microsleep's lids into `#microArea` (no input of its
  own), away from the PC and the inspect window into `#rsSmall` over the right screen. Coach marks go into
  `#coachArea` and the real-life tooltips into `#tipArea` (both let the pointer through); the RPG's tooltip card is
  part of the battle area's or the panel's view (`setRpgTip` in `liveRpg.ts`). Q4 (`q4View.ts`) is drawn into the
  monitor canvas (`ui/monitor.ts`) at 30 fps when Excel is up; a click asks the page what it means (`PK.q4Hit`, the
  reference's `q4rHit`) in game-screen px, and `systems/q4.ts` does it (#183).

**Input.** One action at a time (`n.action`); `n.switching` blocks input during alt-tab via a capture
listener; microsleeps swallow the first input.

**Save.** `localStorage` key `lootnight.save.v3` (since 0.80; the game removes the v1 and v2 keys when it loads):
progress only (heroes, bag, gold, scraps, dollars (`cash`; a save from before 0.161 has `zl`, loaded as `cash`), buildings, sleep debt, cans, stars, record, pending listings,
auto-salvage). Saved at night end, morning, at a wipe, at the Merchant's and the Forge's sinks and at the town portal (#243: the run it banks is kept for good). **Leaving mid-night is warned** (#499, Paweł 2026-12-20): a night in progress is never saved, so `beforeunload` asks first while `screen` is `night` (not on the title, in her evening or the morning; the browser's own words); quiet under automation (`navigator.webdriver`) unless a check sets `__lnUnloadCheck` (`test/leavewarn.py`). Resuming a night is #82. **The town autosaves** (#244, `autosave` in `systems/save.ts`): about once a second of real time (`updateAutosave`, from the frame) and on `pagehide` and `visibilitychange`, only in town between runs, it writes the town's fields (`TOWN_FIELDS`: heroes' gear, bag, bag size, gold, Souls, buildings, trees, autocast, pending listings, pity, uid, auto-salvage, seen, tips) into the save when they differ from what the save holds; the night's own fields are left as the last full save wrote them. A night in progress is not saved. **During the friends'
playtest the key and the URL stay as they are** (#100): a new key, a save-format change that needs a new key, or a
new address resets every friend's progress, so none of them happens without telling Paweł first. `localStorage`
belongs to the origin, `https://xhalsky.github.io`, which every Pages site of the account shares: the key's
`lootnight.` prefix keeps it apart.

**Hosting** (#100). The playtest build is on GitHub Pages: https://xhalsky.github.io/loot-night/.
`.github/workflows/pages.yml` runs on a push to the `playtest` branch (and by hand, workflow_dispatch): checkout,
Node 22, `npm ci`, `npx tsc`, `npm run build`, then it uploads `dist/` and deploys it. Main never deploys. **To
release a build**, fast-forward `playtest` to main and push it (`git push origin main:playtest`, which refuses
anything that is not a fast-forward). The repo's Pages setting must be Source = **GitHub Actions**: "Deploy from a
branch" publishes the raw repo root instead (the dev `index.html`, which does not run) on every push to that branch.

**The release build** (#238): `npm run build:release` (`vite build --mode release`) defines `__RELEASE__`, and
`src/config/build.ts`'s `RELEASE` turns the testers' tools off (today `TEST_SKIP_INTRO`, the Skip intro button, and the version string everywhere but the title and the pause, #389). Every
other build (`npm run build`, the dev server, the playtest build on Pages) is a playtest build; the tests and sims
(tsx) run as one. Every font is bundled (`src/assets/fonts/`): the build needs no network.
The `github-pages` environment (Settings, Environments) must let `playtest` deploy: GitHub creates it allowing
only main, and a deploy from `playtest` is then refused.
The claude.ai artifact stays the in-session preview.

**Debug overlay** (the backtick key): live state, time scale, Real life on/off (#52: nobody home, no Tiredness, Noise, Mood or night
clock), live pacing numbers (`systems/pacing.ts`), spawn buttons for visits, interrupts and drops, meter setters,
the scale and Show grid, and the sound board.
**Real life tab** (#543, `systems/devher.ts`): every visit of hers by outcome, every activity at every stage (she stays there until Let her go), every photo, text, note, evening
and morning, on a button. Each plays the real moment through the game's own functions, on any night, its chance and her walk skipped, and takes over whatever of hers is on. It uses up
nothing for the save (no photo marked sent, no fakeout spent); Mood, Goodwill and catches count. Rejected: a viewer of her pictures alone (it would show the art, not the moment).

**The playtest log** (#275; `systems/plog.ts`, `systems/plogwatch.ts`; the events are `docs/design/balance-targets.md` section 3). Local
only, nothing is sent: `localStorage` key `lootnight.log`, one JSON object per line, each with `n` (the night), `c` (the
night clock, minutes), `f` (the dungeon floor, 0 elsewhere), `s` (real seconds into the night) and `e` (the event). Kept across
sessions (flushed every few real seconds, the oldest lines go first when it grows) until the tester sends it back: **Export
log** in the pause card downloads `loot-night-log-<date>.jsonl`. The events: `newgame`, `night`, `night_end` (also `fullSec`: seconds in the dungeon with a full bag; `leftFull`: drops lost or left on the floor while it was full; `refused`: manual takes the full bag refused, #477; `townSec`: seconds with the party in town; `townXl`: of those, with Excel in front, #644), `bal` (the balances),
`unplug`, `run`, `run_end` (banked or wiped, items and gold lost or kept), the run picks' `rp_ready`, `rp_offer`, `rp_pick`, `rp_skip`,
`rp_reroll`, `rp_end` (the cards taken, picks left waiting), `rp_check` (a loud card's check), `rp_relic_offer`, `rp_relic`, `boss`, `boss_end` (attempt number, win or wipe, length),
`wipe` (cause, the last move, heroes down in order, away or not and how long), `down`, `away` (Excel, phone, door; its length),
`visit`, `visit_end`, `catch` (the tell before it), `drop`, `equip` (up or not), `set`, `legend`, `equip_legend`, `earn` and
`spend` (Souls, gold, dollars, Goodwill; what, how much), `screen`, `answer` (her answers: where, which), `evening` (her evening:
the scene, the answer, a replay or not; J3), `note` and `note_read` (her sticky note shown, and read at which minute; J4), `life_text` (her life text: her activity, the line; J5), and `tap` (the
results' two questions: `hard` 1 to 5, `next` yes or no).
The sims write the same events with the same names (`PLOG_OUT=file npx tsx test/sim.ts good`). `test/plog.py` checks the log, the
export and the taps in Chrome.

**Buy and equip rates** (#278; `python3 test/scripts/usage.py [logs]`): from the playtest log's `spend`, `equip_legend` and `legend` events, for every skill-tree node, Shop item and legendary, the runs that bought or equipped it and the median first night, with `never` and `ALWAYS` flagged (balance-targets rule 3: each should be a choice someone makes). It reads the scoreboard's good bots by default and the testers' exported logs the same way; the last sim table is `test/baselines/usage-0.189.0.md`.

**The balance scoreboard** (#276; `test/targets.py`; the targets are `docs/design/balance-targets.md` section 2). `python3 test/targets.py`
runs the headless bots (`test/sim.ts`: the careful `good` bot, a `distracted` one tabbed out to Excel about 30% of the time
(`DISTRACT`), a `greedy` one that never banks (`GREEDY`), the `idle` one, a Tuesday stay to dawn, a Q4 bot with 80 s of Excel a night,
and the probe nights `PROBES=alone:k,dmg:M|N|A` for C9 and C10), reads their sim summaries and playtest logs, and prints each
target with its value, the target and PASS / FAIL (about 11 min on two cores; `--quick` for a rough one in a few minutes). `--save`
keeps the result as JSON (`test/baselines/`), `--vs` prints the earlier value under each row. A target the bots can't measure is
marked n/a with the reason (the playtest log or a person does). Rules of the pass: tune one value, run, read what moved.

**Tests.** `test/` holds checks that can fail; `test/scripts/` the screenshot, video and report scripts with no
pass/fail (stills for review, balance reports). Screenshots and videos go to `test/shots/` (not in git).
- `npm test`: every `test/*.ts` (the rules, no browser), a few at a time (`test/run.mjs`); it fails on a nonzero exit or
  any FAIL line, and CI runs it before every playtest build (`.github/workflows/pages.yml`). `npm test -- loot`
  runs the matching ones.
- `python3 test/monkey.py` (after a build): a random player through every night of two weeks in Chrome, every debug
  event fired; fails on a page error, a console error or broken state (NaN, negative money, a bag over size).
- `npx tsx test/sim.ts good` / `idle`: a headless bot plays one night and prints a JSON summary
  (depth, stars, catches, wakes). Run both on every balance change and note before/after in the changelog.
- `SEED=3 npx tsx --import ./test/seed.mjs test/sim.ts good` (any test): seeds `Math.random`, so a night or a test
  replays exactly. Run it in an older checkout too to prove a change moved no number (the v2 redesign, #132: the
  seeded bot nights and every `test/*.ts` came out identical before W1 and after W5).
- `npx tsx test/alttab.ts`: the alt-tab timing acceptance test.
- `npx tsx test/noise.ts`: Noise by distance and masking (shower vs. next door).
- `npx tsx test/autopilot.ts [trials]`: three players at the same fight (smart: answers the boss wind-up;
  spam: skills on cooldown; away: 40 s on Excel). Reports wipes, the lowest party HP during the fight, close
  calls (survived under 25%) and fight length.
- `python3 test/scripts/boss.py`: screenshot of the boss cast bar.
- `python3 test/skipintro.py`: the testers' Skip intro (#191) on the first Monday and a later night.
- `npx tsx test/tutorial.ts`: the tutorial (#194): every callout's word limits, and the scheduler's rules with a
  stepped clock; `python3 test/tutorial.py`: a Lesson in the browser, the bank across a reload and a new game, the
  record. Under automation the tutorial is off unless a test sets `window.__lnTutorials` (the bots play without).
- `python3 test/juice.py`: the hit feel (#192) and the skills' effects (#193), frames at 40, 150, 320 and 650 ms after
  every skill pressed (the game at a tenth of its speed so each frame lands at the cast's own age); `python3
  test/scripts/juicevideo.py`: a review video with the game's sound (a fight, every skill clicked, the ultimates, the realm's
  clicks); `python3 test/scripts/skillfxvideo.py`: the battle area cropped and scaled up, every skill and ultimate at full
  speed, then at a quarter speed.
- Loot by hand (#189): the bots take each drop after a 0.6 to 1.5 s reaction while they watch (`BOT_PICK_SEC`, their
  own RNG so the game's stream stays the game's), nothing while away; at a full bag a rare+ worth more than the bag's
  cheapest unlocked item takes its place. `NOPICK=1` never takes anything, `NOSKILL=1` never presses a skill,
  `LF=one|first` saves Souls for Light Fingers. `python3 test/scripts/loot48.py [nights] [day]`: 48 seeded nights, the loot
  numbers (`SIMDIR=` runs another checkout's sim, for a before); `python3 test/scripts/early.py [curios|skills|lf]`: the
  early-night report (curio choices per run by curio rate, Monday's floors 1 to 5 with and without skills, the night
  Light Fingers is bought); `python3 test/pickup.py`: the pickup in the browser (click, Space, full bag, the edge, a
  hold, a legendary lost in Excel, Light Fingers), shots `test/pickup_*.png`.
- Playwright scripts reach game state through `window.__lootnight.S` (a test hook in `main.ts`).
- `python3 test/*.py`: Playwright checks in the browser (Chrome at `/usr/bin/google-chrome`); `test/scripts/*.py`
  the scripts without checks.
- `node test/pkcheck/dups.mjs`: names declared twice at the top level of the page modules (a module can't redeclare
  them; the page's later one won).
- `python3 test/scripts/her_native.py`, `test/scripts/her_redesign.py`: her art at game pixels, and the scenes being redrawn.

## Decisions

- **No engine.** A browser gift that opens from one file; DOM is fine for menus, canvas for scenes.
- **Rules never draw, UI never owns rules**, so the headless bot can play the real game code.
- **One self-contained HTML file** so the build can be shared as an artifact link, and Pages needs no Vite base path.
- **Pages deploys from `playtest`, not main** (#100): main holds a round in the middle of its work, and friends must
  never get a half-done build. Releasing is a fast-forward, so the deployed build is always a commit that was on main.
  Rejected: deploying every push to main; a separate public repo that only holds `dist/` (the repo goes public
  instead, Paweł 2026-11-26; its full history was scanned for secrets before that: clean).
- **The redesign's renderer is the mockup's own code** (V1, 0.50): the page was approved state by state, so its
  drawing code is the spec. It comes in nearly verbatim and is wired to game state through the facade, area by area
  (V2 onward). Rejected: redrawing every screen in TypeScript (weeks of work to reach what the page already draws);
  turning the 13,000 lines into ES modules with imports (they share mutable globals such as `W`, `MAT`, `CLIP`, so
  every write would need a setter). The three names the page declared twice (`skull`, `flame`, `wrapTiny`) keep the
  page's behaviour: the later one wins, the earlier is renamed `*_shadowed`.

## Known debt

- Some content still lives outside `src/data/` (cable colours and count in `systems/pets.ts`); move to
  `src/data/` and `tuning.ts` when touched.
- Tag pushes blocked from Claude sessions: #11.
- The renderer draws on the CPU: in headless Chrome (2 cores) the full frame takes 50 to 70 ms and the RPG screen
  about 22 ms. Before it drives the game every frame (V2), static parts need caching or a lower redraw rate.
- The page modules are plain JS (no type checks); the facade's types are hand-written.
