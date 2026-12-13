# Loot Night: Goblin Fuel rework (the energy break) and the Trick pour

**Status:** Paweł decided the asks in §0 (2026-12-11, 12:35 to 13:23). He asked for this handoff at 13:23; I took that as his OK on
everything shown in the mockups. Everything not in §0 is my call, for his review. Precedence as always:
`claude/loot-night-decisions.md` wins, then this doc. It replaces parts of the grid doc §7c (the Open, Drink and Toss scenes) and the
2026-11-19 drink rules (near-mouth pour).

Mockups (stills from the real renderer, patched locally; Paweł attaches them): `goblin-fuel-fix-mockups.png` (round 1),
`-2.png`, `-3.png`, `-4.png`, `goblin-fuel-trick-pour.png`. The mock patch `goblin-fuel-mock.patch` shows how each still was drawn;
it is a sketch behind flags, never applied as is.

## 0. Paweł decided

- **12:35, from play:** the can's tab is far too small (it reads as a zipper pull). Grab areas much wider in every step: press on the
  drawer or near it, not on the handle. It is not a skill game; doing the steps is the minigame. The throw is a 2D game in a room with
  depth, so one must change. Cans in the bin draw on top of it. In the drink he leans back more and tips his head back more.
- **12:52:** the can starts further from the bin; zoom out to fit. The drink: his mouth opens comically wide, no lips; the player pours
  into the open jaw and may aim from further away for fun; his head tips even further.
- **13:02:** the throw approved (a flat stage, the longer distance). The stream follows realistic physics and is wider.
- **13:06:** the stream widens with distance, so pours from the screen edge are hard but achievable; the parts that miss the mouth don't
  count and drip away. The distance gives a bonus.
- **13:15:** the bonus is a Trick pour, scored like a skating game's combo: a score building up in the hundreds and thousands, a
  vertical gauge in Goblin Fuel's branding with 4 parts, a tier and a bonus each, and 12 hidden notches (3 a tier), each popping a
  gamer-trash-talk callout. The bonuses are NOT the boost or the sugar crash (those are weak and get redone separately). The boys are
  not part of it.
- **13:21, 13:22:** the callouts as in §5c.

## 1. Grab zones (every step)

The rule: the zone is the whole object plus a wide margin, and a drag only has to go the right way, never to a spot.

| Step | Press | Then |
|---|---|---|
| 1 Drawer | anywhere below the desk's front edge | drag down (toward you); past 25% of the way, let go and it slides open by itself |
| 2 Grab | anywhere in the open drawer (picks the front can) | let go anywhere over the desk top: it snaps to its spot |
| 3 Open | anywhere on the can's top third, or up to 30 px above it | drag up about 20 px |
| 4 Drink | anywhere (as now) | see §3 |
| 5 Toss | anywhere in the room | the pull is measured from where you pressed, not from the can |

Today's zones for reference: the drawer's is 52 x 20 around the handle bar (narrower than the bar itself); the cans' 52 x 22 around
each can's middle; the tab's 20 x 20; the toss's 40 physics px round the hand. The hint texts change with it: "drag the drawer
open", "drag a can onto the desk", "pull the tab up", "pull back anywhere, let go". The open-hand cursor shows over a zone.

## 2. The tab

A real can's pull tab, at a real can's proportions: about 2.2 x 1.3 cm on a 5.4 cm lid, so about 14 px wide with an 8 px ring hole on
the 72 px can, hinged on the rivet at the lid's centre; the ring end points away from you, the nose over the mouth toward you. Lifting
turns it about the rivet (its screen height is 15 px x sin(14.5 deg + angle)); standing, it reads as a ring pull. At rest the low camera
squashes it to a sliver, so it gets a blinking gold rim (gold = tap me now). Code-drawn over the lid until Paweł redraws the can's top.

## 3. The drink

**Him.** Head tilt about 1.1 rad (63 deg) back from about 0.3 now, plus a lean back in the chair of about 0.2 rad (11 deg): the whole
body turns about the hips (about 40 cm below the neck pivot), then the head about the neck. He is framed so his head and the jaw stay in
the scene (the mock moved him about 40 px left and 45 px down). The face points almost straight up.

**The jaw.** No lips. The lower jaw (the profile's points under the mouth line) turns open about 0.75 rad (43 deg) about a hinge in
front of the ear. Inside: dark wine, a row of teeth along the upper edge and the jaw's edge (moon), a crimson tongue low in the jaw,
the skin's edge round the opening lit pale so it reads on his dark silhouette. Comic, wide. Closed between gulps is not needed: it
stays open while the can is up.

**The pour (gameplay change).** One click picks the can up and it follows the mouse (as now); holding Space tilts it (as now). The
liquid leaves the hole along the can's axis at a slow pour speed (set by the tilt and the level, as the particles already do), then
only gravity: a can pours slowly, so "far" means high above him, not across. The jet is about 5 px wide at the lip, thins as it
speeds up, then **spreads with the distance it has fallen** (about +3 px per 100 px of fall in the mock); from the screen's edge it
is about twice the jaw's width. The end breaks into drops; a splash in the jaw.

**What counts.** Only drops that land inside the jaw's opening (a catch shape the size of the drawn opening, in place of today's
`MOUTH` ellipse 8 x 7 and the lips distance). The rest hit his face and run off his chin and neck as drips, and fall away: spilled, with
today's spill rules (Noise). The near-mouth snap (`MONSTER_LIPS`) goes. Swallowing and the cough stay (`MONSTER_SWALLOW`,
`MONSTER_MOUTH_CAP`). The base boost is still the share drunk: 60% half, 85% full, as now.

## 4. The toss

**A flat stage.** The physics is already a flat side view at the bin's depth; the build draws last nights' misses at made-up depths
(`MISS_Z`), which is the mismatch. The camera drops to about bin height (eye about 45 cm, about 1 deg down) so the floor is a thin
strip and everything stands on one line. The misses lie where the physics puts them, as real bodies, and pile up by the bin.
`MISS_Z` and `floorAt`'s depths go.

**Further away.** The hand moves from physics x 272 to about 50 (about 1.5 m from the bin, twice now), the lens widens (f 486 to about
360, the eye about 30 cm left) so both fit. The cabinet stands between, so a flat throw hits it: you lob. A full pull must reach the
bin: raise `LAUNCH` or `PULL_MAX` until a full pull can reach the far wall; the number by hand-tested feel plus sims.

**The can at this lens** is about 12 x 29 px, not 15 x 36. Sprites are never scaled: keep the 15 x 36 placeholder and flag it; Paweł
draws the 12 x 29.

**Bug (its own Issue, first):** cans in the bin draw over the bin's front mesh. Below the front rim, a can shows only through the mesh's
holes at about half light; the wires and the rim stay in front. In flight it stays in front until it drops below the rim.

## 5. The Trick pour

### 5a. Scoring (all numbers in tuning.ts, start values)

- Each drop caught: 25 points x the height multiplier x the combo multiplier.
- Height: the fall from the hole to the jaw. Under 60 px x1, then x2, x3, and x4 from about 160 px. Its word under the combo: none,
  "HIGH POUR", "SKY POUR", "WATERFALL" (with "x2" to "x4").
- Combo: +1 for every 10 drops caught in a row, at most x8. The combo's points are live (shown under the score) until it lands.
- **Lands:** the stream leaves the jaw for 0.5 s, the can is let go, or the can is empty. Its points go into the score.
- **Bail:** a cough loses the live combo (its points are gone) and the multiplier restarts. Greed has a price.
- Tiers at **1,000 / 5,000 / 12,000 / 25,000**. My aim: a perfect close pour reaches GULP; CHUG needs height; GOBLIN needs a long,
  high, clean pour. A dev-panel slider for each threshold (dev only), so Paweł tunes it by hand; his numbers go into tuning.ts.

### 5b. The look

- **Score:** top left, the atlas's `headL`, gold with a void outline; the live combo under it (`tinyL`, acid, "+4,610 x6"); the
  height word under that (`tiny`). The IN YOU bar stays, moved under them (it still decides the base boost). (0.292.0, #411: the score is a
  rank with four pips, IN YOU is the glass on the right, and the height lines show while the can is held; desk.md, step 4.)
- **Gauge:** right side, 14 x 160 glass in a plum frame (void outside), the fill in the acid ramp, brighter by tier, a pale top line and a
  highlight; gold lines between tiers; tier names to its left (dim until reached, acid while filling, gold with a check when passed); the
  can's crown on top; "TRICK POUR" under it. The 12 notches show only as a void pixel at each glass edge.
- **Callout:** a notch passed pops its line in `headL`, acid on a void outline with a plum shadow, lower left of the scene, as a particle:
  it pops up, rises slowly, hangs (at most 3, stacked), then falls away dimming, so the old one is still seen as a new one comes
  (Paweł, 2026-12-12; built 0.291.0, #410). The tier's gold bonus line under it is gone (2026-12-12; it was 0.282.0's).
- Colours: the can's acid ramp, plum and gold only. No new colours. Text from the atlas only (check `!`, `?`, `%`, `,`, digits in
  `headL`).

### 5c. The callouts (Paweł's words; in order, 3 a tier)

| Tier | Notch 1 | Notch 2 | Notch 3 |
|---|---|---|---|
| 1 SIP | GG! | EZ! | NOT BAD, NOOB! |
| 2 GULP | QQ BITCHES! | SHEESH! | 360 NO SCOPE SIP! |
| 3 CHUG | HEADSHOT! | ABSOLUTE UNIT! | SHAKA BROOO! |
| 4 GOBLIN | GOBLIN GOD! | TOUCH GRASS? NEVER! | 100% GREED!!! |

Flagged to Paweł, kept as he asked: "QQ BITCHES!" is the game's one gendered insult, against the never-negative-about-women rule
(2026-12-09); he may switch it to "QQ NOOBS!".

### 5d. The tier bonuses (real life only; each tier keeps the ones below)

1. **SIP, Hush:** this break's spills, coughs and the toss's clanks make no Noise.
2. **GULP, Sharp ears:** her footsteps come louder and 2 s earlier, for 3 real minutes.
3. **CHUG, Wired:** no microsleep for the rest of the night.
4. **GOBLIN MODE, Lucky can:** a free can drops into the drawer (if there's room under `MONSTER_DRAWER`).

Never RPG loot or gold. Never the boost or the crash (those are being redone separately). The end card's line says what you got:
"TRICK POUR 18,240: CHUG. Hush, Sharp ears, Wired."

## 6. Open (Paweł's)

- The boost and the sugar crash are weak and too short; redone in a separate pass.
- The toss can at 12 x 29 and the can's top with the tab (his art).
- The exact tier thresholds, by feel, with the dev sliders.

## As built (build chat)

### #428, 0.306.0: the found sounds

Paweł's four recordings (the design chat's 2026-12-13 entry, 12:13 to 12:34): the can set on the desk, the can opening, the cough (the
pack's `sfx-D-cough` read as a thud) and his satisfied ahh at the end of a drink of HALF or more. Details and the calls in
[desk.md](desk.md), Goblin Fuel energy break, step 4's sounds. Source and licence to confirm before they ship (`tools/sfx/README.md`).

Issues #395 (the bin), #396 (zones and the tab), #397 (the toss), #398 (the drink), #399 (the Trick pour). Each section below says what
was built and where it differs from the spec above.

### #395, 0.278.0: the bin's front

Built as §4's last paragraph. The toss's bake marks each pixel of the bin's front (wire or rim, or a hole) and its inside seen through the
top; a can resting in the bin shows only through the holes at half light (`BIN_SEEN` 0.5 in `ebreak.js`), the wires and rim over it. The
thrown can is drawn in front of everything until it is below the rim inside the bin. The cause: the can's depth was the camera's forward
depth and the bake's a ray's length, so near the bin's edges the can always won.

### #396, 0.279.0: the zones and the tab

Built as §1 and §2. Divergences, flagged: the drawer's zone is "below the desk's front edge" anywhere in the scene (not only under the
drawer: the pedestal, the floor), and the open drawer's zone is the part of the drawer box seen below the desk's edge. The grab is also
placed by the old rule (dragged most of the way along its path), so a can let go over the spot's side of the drawer still lands. The
open-hand cursor already showed over the whole scene, so nothing changed there. The tab's numbers: `TAB_P0` 14.5 degrees at rest,
`TAB_TURN` 1.32 rad standing (in `ebreak.js`, view only).

### #397, 0.280.0: the toss

Built as §4 with these divergences, flagged: the hand is at (20, 112), not x 50 (x 50 is inside the cabinet, which spans x 32.5 to 209
in the throw's px); the cabinet became a body (it was only in the picture) and the old `DESK_T` ledge went; the room's left side and top
moved out of the picture; a pull is clamped to go back only. `MONSTER_TOSS_LAUNCH` 17 (was 13): 13 already reaches the far wall, but
keeps 2 bank shots in 1,537 pulls against the old 21; 17 keeps 23. The scored share of all pulls fell from 16.3% to 7.7%. The camera:
eye (-30, 45, 110) cm, 1 degree down, f 360, its centre row 175.

### #398, 0.281.0: the drink

Built as §3. Divergences and calls, flagged: the jet's exit speed is set (`MONSTER_POUR_SPEED`), not the fluid's own (that threw drops
at 40 to 560 px/s and no jet formed); the spread is a sideways acceleration per drop (`MONSTER_JET_SPREAD` 280), so the width grows with
the fall: from near the top it is about twice the mouth's width (about 70 px against about 35), close about 6 px. The drawn jet is the
path from the hole now, its width the drops' spread, with the drops themselves on top. The framing shift is (-46, 45), not (-40, 45):
at -40 the back of his head ran 1 px out of the picture. Holding Space the whole time close now reaches about 61% (was 50%).

### #418, 0.299.0: the title's music holds under the try-out

Built as the 12:33 entry: the title theme at level 0 (keeping its place) while the break's loop or jingle plays or the try-out is mid-break
(so AGAIN never lets it through), back when the jingle ends, at the card and after BACK. `test/fuelmusic.py` measures it from a real click on
the title's can. My call: "mid-break" counts as held even before the loop has decoded on a cold title, so the theme never plays over the
break.

### #417, 0.298.0: cut on the action, the jingle on contact

Built as the design chat's 12:33 entry: the holds 0.35 s (the can set down), 0.4 s (the pop), 0.35 s (the can empty); the drink's verdict at
the top of the throw step for its first 2 s (gone once the throw's own verdict shows); the throw ends on contact (the can drops in below the
bin's rim, or first lands outside it), the jingle on that frame, the window or the try-out's card 0.5 s later, the bin settled unseen. My
calls: the style is frozen as it drops in (a later touch of the inner wall was a "rim" in about 6% of entries); the cabinet's top counts as
landing (it already made a miss). `test/fuelpace.py`: 0.35 to 0.4 s from each last action, the jingle 0 ms from the contact. The rules and
the sims unchanged.

### #416, 0.297.0: he swallows faster

Built as the brief (2026-12-12 12:28, Issue 2): `MONSTER_SWALLOW` 8, everything else as 0.295.0 but the gulps: `MONSTER_GULP_MOUTHFUL` 6 (at 3 he
gulped 2.7 times a second, nearly the #404 cap of 3; at 6 at most one every 0.75 s). `test/pour.ts` has the skilled bot; the skilled target's
lower bound is 78% (the bot averages 79.7: 78, 80, 81). The step's line is unchanged (flagged: a skilled pour is now one go with easing off,
not bursts).

### #415, 0.296.0: the pool tops out at the brim

Built as the brief (2026-12-12 12:28, Issue 1): the brim is the lower on screen of the mouth cavity's first and last points (his upper lip's
front, his lower jaw's tip), rounded to a row; the pool counts and fills only gap pixels at or below it. `test/gfdrink.py` checks no pool pixel
stands above it (the renderer reports the pool's top row and the brim's in `mouthStats`). At his tilt the brim is row 174 of the scene.

### #414, 0.295.0: pour and pause

Built as the brief (Issue 5): `MONSTER_SWALLOW` 3.5, `MONSTER_MOUTH_CAP` 8, `MONSTER_GULP_MOUTHFUL` 3, the step's line. My calls, against the brief's
start values: `MONSTER_TILT_BACK` 2.0, not 2.5 (at 2.5 the pour-and-pause bot got 61, 76 and 85%, 74% on average, under the 75 to 90% target;
at 2.0 79 to 81% in 28 to 29 s, and a feathered tilt pours again); `TRICK_LAND_SEC` 5, not 3 (a pour-and-pause pause lasts 2.8 to 4.2 s
between catches, so at 3 most pauses banked the combo); "hold Space to tilt" shows only before the first sip. `test/pour.ts` has the
pause bot and the new targets; `test/scripts/gf_pause.py` records a real pour of each kind.

### #413, 0.294.0: the mouth as a cup

Built as the brief (2026-12-12 10:51, Issue 4) and desk.md step 4. The level is filled from the gap's lowest screen row (the hinge's corner is
the lowest point at his tilt); the film follows each column's floor of the gap toward the throat. The stills set the level with `__lnPool`
(view only), since at 0.293.0's numbers his mouth barely fills (#414 changes them). `test/scripts/gf_cup.py`.

### #411, 0.292.0: the drink's HUD

Built as the brief (2026-12-12 10:19): him 40 px left, IN YOU on the glass, the Trick pour as a rank, the height lines, the step's line,
CHOKED! COMBO LOST (details in desk.md, step 4). My calls: the can's right limit follows his mouth too (`POUR_BOX.x1`, 5 px past it, 480 at
-46: so the can moves with him on both sides); "hold Space to tilt" sits by his mouth (it was a fixed spot); the unpassed HALF and FULL lines
are plum, as in the mock. The height lines draw on the UI layer before the can, the rope and the drops, which clear it where they draw.

### #410, 0.291.0: the callouts as particles

Built as the brief (2026-12-12 10:19) and desk.md's Trick pour paragraph: `render/trickCalls.ts` places them (view only, no dice), the renderer
draws them back to front. The push eases over about a quarter second (`TRICK_CALL_PUSH_SEC` 0.08, at most about 4 px a frame); faster read
as a jump. Callouts still queued when the drink ends go with it (the stream belongs to the drink step). `test/trickCalls.ts`.

### #409, 0.290.0: the break's music

Paweł's 2026-12-12 music, built: Arena's loop, the four tier stingers, the jingle; the dips; the RPG's and Excel's music held silent under it.
Details in [desk.md](desk.md), Goblin Fuel energy break.

### #408, 0.289.0: into the throat, a see-through mouth

Paweł's 19:11 to 19:14, built: the open mouth shows the room; caught drops slide to the jaw's hinge and vanish; a rivulet while it pours
in; the splash where they land. View only. Details in [desk.md](desk.md), step 4.

### #404, 0.286.0: the drink's sounds

Paweł's 16:44 to 16:52 sounds, built: the fizz, the can's glug, his gulp, the cough, at the preview mix's levels; a gulp per mouthful
with a lump down his throat and the IN YOU bar stepping. Details in [desk.md](desk.md), step 4.

### #403, 0.285.0: the rope, the heavy can, about 10 s

The design chat's 16:29 entry, built: the jet's sideways push went (one rope), the can trails the mouse and swings, the hole lets so
much through a second by the tilt, glugs surge it; a careful pour lasts about 10 s. Details in [desk.md](desk.md), Goblin Fuel energy
break, step 4.

### #401, 0.284.0: the misses as a mess

The design chat's 15:41 entry, built: a miss leaves the 2D throw as it lands and rolls in 3D to rest in one of four ways, a ray-cast pile
baked once a visit; the camera up to 85 cm and 9 degrees. Details and the calls in [desk.md](desk.md), Goblin Fuel energy break, step 5.

### #400, 0.283.0: the try-out on the title

A can on the title (playtest builds) and `?fuel` open the break on its own: see [desk.md](desk.md), Goblin Fuel energy break, The try-out.

### #399, 0.282.0: the Trick pour

Built as §5. Calls, flagged: the notches and their callouts follow the score plus the live combo, the tier bonuses only banked points (a
feathered pour is usually one combo for the whole can, so the meter would otherwise sit still and every callout pop at the end); the live
combo shows on the gauge as a checker of the same acid over the banked fill (no new colour); a callout replaces the last no sooner than
0.3 s, so a run of notches is not lost; when several tiers bank at once, their gold lines stack. Hush starts when SIP is reached.
Sharp ears: 2 s earlier and 1.5x louder (`TRICK_EARS_*`); for her socks or fluffy socks the far stage stays silent as before. Headless
reach: close and careful about 8,000 (GULP), high and careful about 12,000 (CHUG), GOBLIN not reached by the bot.
