# Dungeon: party, battle, floors

## Now

**The RPG is called Age of Judgment** in the fiction (#102): the MMO he plays, on the taskbar, the desktop icon, the
feed's welcome and the boys' chat. The game itself keeps its own title on the title screen.

**Party.** Four heroes from night 1 (#96), persistent across nights (data: `src/data/heroes.ts`,
`HERO_NAME`, `HERO_CLASS`; the cast of 2026-11-27): **Dutch** (Knight, tank, in front, carries the torch: you),
**Hixx** (Rogue, #52 1.7), **Hudzor** (Mage) and **Arkbishop** (Priest), the characters of your friends Mike, Billy and
Lance. A save from before the rogue was in from night 1 gets him at the next night, second in line, at the party's
lowest level, with a feed line. Nobody picks up the loot: you do, by hand (#189; see Loot on the floor in
[loot.md](loot.md)), and Hixx learns to (Light Fingers, [trees.md](trees.md)).
Party and guild chat use the character names, as an MMO would; the friends' phone calls use their real names. The rogue's colour is ember (`#c16229`); Q, W and E light up ember on the desk keyboard.
**Every place that names a hero shows his class** (Knight, Rogue, Mage, Priest), from the one table in `heroes.ts`
that the renderer reads too (`PK.heroNames`): on a card or tooltip the name is line 1 and the class line 2 in the class
colour (knight steel, rogue ember, mage violet, priest gold); in a line of text "Hudzor (Mage)" (`heroLabel`); in a
strip "HUDZOR Mage". Where there is no room the name stands alone, never the class: the party cards under the
portraits, the feed's speaker tags (a tip from HUDZOR), Heist's and the EXECUTE warning's feed lines (two rows) and
"the log says DUTCH" in guild chat. The ids stay `knight`, `rogue`, `mage`, `healer` (saves and art key on them); a
save from before the cast loads with the new names.
Stats: HP, attack, armor, speed, crit, luck; level and XP; six gear slots (weapon, helm, armor, boots,
ring, trinket). Old saves are renamed on load.

**Floors** (#52, 1.3). Endless. A floor is walk, encounter, walk, encounter, walk, encounter, then the floor end
(`BATTLES_PER_FLOOR`, 3). Every `CHECKPOINT_EVERY` (5th) floor is a boss floor: two encounters, then the boss.
**An encounter is a pack:** `PACK_MIN` + floor / 2 enemies (5 on floor 1, at most `PACK_MAX` 12), six on screen
(`src/core/arena.ts`): fodder in two close lanes (front x 186, 226, 266; back x 205, 245, darker), a boss or a caster
(the Confessor) behind them on the party's lane. **The party walks up to it** (#118; `systems/dungeon.ts`, `PACK_*`): once
the walk has gone `PACK_PLANT_SEC` (1 s; the walk starts after the party's stop for the loot, `LOOT_LINGER_SEC`, #190,
[loot.md](loot.md)) the pack stands in the corridor just off the right edge (`PACK_ENTER_X`; after
a curio once the curio will be off the left edge by the time the pack is reached; loot on the floor does not move it,
#189). It stands still, idling, and the corridor brings it in at `PACK_PACE` (about 3 s).
When its front enemy is in view (`PACK_SPOT_X`) it has seen the party: a red **"!"** (crimson, a wine shade, the void
outline) pops over every head with a short rising chirp, hops up 3 px and settles, and is gone after `PACK_ALERT_SEC`
(0.5 s; #120). No HP bars while it comes up, and nothing
can be hit ("No enemies in reach"). In position, the fight starts. A walk with no loot lasts about 4.1 s (after the 0.5 s stop), as the old
`WALK_SEC` (4 s) one did. The rest of the pack waits off screen and steps into a free position as the front ones die
(`STEP_IN_SEC`, 0.6 s, running in from off the right edge). A pack member has `PACK_HP_MULT` (1.25) of a lone enemy's HP and
`PACK_ATK_MULT` (0.7) of its attack (tuned in 0.59, #52 1.9: the good bot's fights take 9 to 12 s against the 8 to 12 s
target, and its night-1 runs end on floors 5 to 10, the floor-5 boss now a real wall).
Enemies compound per floor (1.2); levels add `HERO_LEVEL_SCALE` (+4%) and the gear has to keep up
([loot.md](loot.md), #49). **Who they hit:** Taunt takes everything (everything hits the Knight, wherever he
stands); otherwise melee hits the front living hero (70%) or the next, the Confessor hits positions 3 and 4, the flyers (Ironwings and Vigils) hit anyone
(positions: the marching order below). Monday's dungeon is the Shadow Crypt
(`src/data/enemies.ts`). When a boss dies, the enemies still standing run. Enemy ids are older than their
names (`skeleton` = Hollow, `bat` = Ironwing or Vigil, `collector` = Revenant, `auditor` = Confessor, `shelter` =
Guardian, `junk` = Cherubs, `ghoul` = Penitent, `brute` = Gravedigger, `bailiff` = the Gaoler, `shark` = the
Bellringer, `landlord` = the Inquisitor, `troll` = the Abbot; boss moves `slam`, `loan`, `evict`); saves and tests key
on the ids.

**The roster's look** (#130, the v2 redesign, [aoj-world.md](aoj-world.md) §4; approved 2026-11-27): every enemy is
drawn as its Age of Judgment figure (`render/page/aoj.js` and `foes.js`, `drawFoe`; the view gives each its look and
pose, `render/rpgView.ts`). A reskin only: stats, roles, moves and timings are as before. The Hollow is a dead knight in
blackened armour; the Guardian a Hollow behind the halo kite shield (torn open, its crimson heart-lens showing, once
Bash breaks it); the Revenant a Hollow torn open, one arm bare to the iron frame; the Penitent a flagellant with a caged
candle on his head; the Confessor a hooded heretic priest with an iron grille for a face and a ring of candles; the
Cherubs iron-winged putti, one per body; **each bat is the Ironwing or the Vigil, rolled from its uid when it spawns
and kept for its life** (`battle.ts batLook`: no draw from the game's random numbers, so the sims are the same; a pack
can mix them), flying at head height; the Gravedigger a hulking hooded brute with an iron grave-spade. The bosses: the
Gaoler (a ball and chain), the Bellringer (a bell under a yoke), the Inquisitor (spread angel-iron wings, the tower
shield, the headsman's sword), and the troll's fight is the Abbot (a war-priest with a great mace). **The big attacks
move like the real thing** (aoj-world §2): the wind-up is the cast, the hit plays as it resolves, then recovery (the
view's `timeline`, the page's `strikeTimeline`): Smash whirls the ball overhead while the bar fills and brings it over
and down in its last 0.3 s, with a flash and dust where it lands, held 0.5 s, dragged back in 0.8 s; Execute is the
raise (the wings flare, the near pauldron lifts with the arm), a 0.25 s hold, the straight-arm cut in 0.15 s, the
follow-through and recovery; a Bash that interrupts Smash leaves no follow-through. The Abbot raises his mace 1.7 s
before each hit he lands and cuts as it lands; the Bellringer hauls his rope for Summon and Empower; the Gravedigger
drives his spade for the last 0.5 s of Shove's wind-up. Their lights: each Penitent's candle and the Bellringer's and
the Abbot's candles, the Confessor's two lights, the Gravedigger's cage lantern, a crimson light at each flyer's
heart or eye (stronger in the back lane, so they read where it is dimmed), the torn Hollows' heart-lens, the bell's
cold light while it tolls. HP bars sit clear of each figure (`LOOK_BAR`: the bosses' over their heads and wings, a
flyer's 27 px over its centre); the Gaoler, the Inquisitor and the Abbot stand a little left of the boss slot
(`LOOK_DX`) so the ball, the wings and the banner stay in the battle area.

**Enemies.** Three plain ones (Hollow, the flyers, Revenant) and three that each ask for a
different answer, joining from floors 2, 3 and 4. The first time you meet one, a line says what it is and does, never
what to do about it (#141; the tutorial teaches): "New: Penitent. Its Hook drags your last hero to the front."

| Enemy | From | Role | Answer |
|---|---|---|---|
| Confessor | floor 2 | Heals the most hurt friend under `AUDITOR_HEAL_BELOW` (75%) for `AUDITOR_HEAL` (60%) of his own max HP instead of attacking | Frost goes for him first; the mage's auto Bolt picks the weakest, often him |
| Guardian | floor 3 | Shielded: takes `SHIELD_TAKEN` (25%) damage until a Bash breaks the shield | Bash (it goes for a shield before the front enemy), then burst |
| Cherubs | floor 4 | A swarm of 5 cherubs; each single hit takes one at most, and every cherub bites when it attacks | Fire and Cataclysm hit every cherub; Taunt soaks the bites |

| Penitent | floor `LINE_BREAK_FROM` (6) | Hook (marching order below) | Drag the hooked hero back, or kill it during the 1 s wind-up |
| Gravedigger | floor 6 | Shove (marching order below) | Drag the front hero back |

Skill targeting: Bash goes for a winding-up boss, then a shield, then the front enemy; Frost goes for a
healer, then the front enemy; Backstab hits the front enemy.

**Bosses** rotate per checkpoint floor: floor 5 the Gaoler, 10 the Bellringer, 15 the Inquisitor, then around
again with floor scaling. Each has its own telegraphed move: a cast bar at the top centre and the skills
that answer it pulsing red. The floor map names the boss in the margin note of the boss floor's path.

| Boss (HP / attack at floor 1 scale) | Move | Answer |
|---|---|---|
| The Gaoler (1700 / 28) | SMASH, every 2nd action: everyone loses 60% | Bash interrupts (then he braces), Ward halves, Taunt pulls it onto the knight |
| The Bellringer (1700 / 28) | Every `LOAN_EVERY` (3rd) action, a 2 s SUMMON: a friend (a Confessor or Cherubs) joins; a friend still standing is EMPOWERed instead: full HP, x`LOAN_REFI` (1.3) attack | Kill the friend before the next summon: Fire, Cataclysm, Frost on the Confessor |
| The Inquisitor (1600 / 26) | Starts behind a shield. Every `EVICT_EVERY` (3rd) action, a 3 s EXECUTE on the position of the most hurt hero ("Execute · position 4"): whoever stands in that position when it lands loses `EVICT_PCT` (90%) of max HP. Afterwards the shield comes back | Taunt (the knight takes 55% instead), Ward halves, swap a sturdier hero into that position, Last Stand or Miracle after; Bash the shield off again |

**Boss big attack: SMASH** (the Gaoler). Every `BOSS_SLAM_EVERY` (2nd) boss action is a wind-up instead of a hit:
a boss cast bar at the top centre of the screen (MMO raid style, outside the camera) fills over
`BOSS_WINDUP_SEC` (3 s) with a low rising sound you can hear from Excel. Then every hero loses
`BOSS_SLAM_PCT` (60%) of max HP. Three answers, one per hero:
- **Bash** (knight) interrupts it, but then the boss is **braced**: his next SMASH cannot be interrupted;
- **Ward** (healer) halves it (`BOSS_SLAM_WARD_MULT`);
- **Taunt** (knight) pulls it onto the knight alone (`BOSS_SLAM_TAUNT_PCT` of his max HP).
So a boss fight is a rotation: Bash, then Ward or Taunt, then Bash again. On Excel during a wind-up,
nobody answers.

**Fury (Monday's mechanic, the red FURY +x% tag).** An enemy alive more than `FURY_AFTER_SEC` (10 s) deals
+`FURY_PER_SEC` (3%) per extra second. Rewards burst.

**Battle, in real time** (#52, 1.2). Side view, heroes left, up to 3 enemies right. Every unit attacks on its own
timer: attack interval = `BASE_ATTACK_SEC` (1.2) × 10 / speed, so speed 10 attacks every 1.2 s. Stuns are seconds
(Bash: `BASH_STUN_SEC`, 1.5 s). Auto attacks are not skills: Knight slashes the front enemy, Mage bolts the weakest,
Healer heals an ally under `HEALER_AUTO_HEAL_BELOW` (60%) HP or smites, Hixx stabs the front enemy. At max Flow the party attacks `FLOW_SPEED`
(25%) faster, linear from Flow x1. Numbers compound (#52): enemy HP x`ENEMY_HP_GROWTH` (1.15) and attack
x`ENEMY_ATK_GROWTH` (1.15) per floor, item attack, HP and armor x`ITEM_POWER_GROWTH` (1.12) per item level (speed,
crit and luck stay linear); big numbers show as 1.2K, 34.5K, 1.2M. Floating
numbers, crits in gold, every action has a visible effect (lunge, slash arc, bolt, beam, claw marks,
shockwaves, sparks).

**The fallen** (#154, Paweł; `systems/corpses.ts` keeps the list, `render/page/corpses.js` draws it). An enemy at 0
HP crumbles where it stood: its figure breaks into 3 px chunks that drop under gravity, a little apart and staggered
(the high ones first), its eye-lights going out, dust where they land; over `DEATH_SEC` (0.9 s) the chunks pile up and
**its own pile of iron bones** dithers in over them. The roster is iron under the cloth, so every pile is a heap of
iron bones and the pieces that make the figure: the Hollow's great helm, greatsword and kite shield; the Guardian
under his great halo shield, cracked; the Revenant's bare frame and skull round its heart-lens; the Penitent's robe,
head-cage and snuffed candle (a last thread of smoke) and scourge; the Confessor's grille (its glow going out),
crozier and censer (its last smoke); a Cherub's broken wing, porcelain head and little halo (a swarm leaves one wreck
per body it loses, where that body flew); the Ironwing's struts and torn leather, one wing broken upward; the Vigil's
fanned rotor, drum and eye; the Gravedigger's coffin-lid plate, lantern and pick, his spade driven into the floor. The
bosses and the Abbot have their own, bigger: the Gaoler's giant bones, ball and chain and muzzle; the Bellringer's
bell fallen on its side and cracked, the yoke and the rope; the Inquisitor's wings (one flat, one broken upward),
pauldrons, angel-masked helm and the headsman's sword its whole length; the Abbot's halo mace, cowl and fallen
banner. Embers in them (eyes, heart-lenses) go out over 3.2 s. A pile lies `CORPSE_SEC` (9 s), moving with the floor
as the party walks (they walk over it), then dithers out over `CORPSE_FADE_SEC` (1.2 s); a new floor, the town or a
wipe clears them. Those who run when their boss falls leave nothing. Visual only: no rule reads a corpse and nothing
in it is random (a hash of the enemy), so the sims are unchanged. Each pile is drawn once and kept (it moves with the
floor, its grain with it), so lying corpses cost nothing; a falling one costs about what a living enemy does.
**Each kind falls with its own sound** (#155, `DIE_CUE` in `data/sounds.ts`): its pieces landing as the chunks do
(the Hollow's helm rolling, the Guardian's shield face up, the Penitent's cage rolling off and his candle pinched out,
a Cherub's porcelain face per body, the Vigil's rotor winding down, the Gravedigger's coffin lids), its light going
out; the bosses and the Abbot their own, bigger (the Gaoler's ball and chain running out, the Bellringer's bell's last
cracked toll, the Inquisitor's blade-feathers and sword, the Abbot's mace and the tithe spilling), through the speakers.
Several at once follow each other a beat apart; the variant follows the corpse, so the sims are still unchanged
([screen.md](screen.md), Audio).

**Skills: three slots per hero, two skills and the ultimate** (#52; decisions 2026-11-20). Skill 1 from the start,
skill 2 and the ultimate from the skill tree ([trees.md](trees.md), #53). The third key is the ultimate: a charge that
fills over `ULT_CHARGE_SEC` (20) seconds of combat once it is bought, only during fights; cast it when full, never
automatically. 4, R and F stay dark.

| Hero | Skill 1 | Skill 2 (the tree) | Ultimate (the tree) |
|---|---|---|---|
| Knight (1, 2, 3) | Taunt: enemies hit the knight for 5 s, marks them Taunted | Bash: 2x to the front enemy, 1.5 s stun, Stagger; interrupts SMASH | Last Stand: for `LAST_STAND_SEC` (6 s) no hero can drop below 1 HP |
| Rogue (Q, W, E) | Backstab: 3x to the front enemy, x`MARK_STAGGER_BACKSTAB` (2) on Staggered (spends it); cd 8 | Smoke Bomb: enemies miss `SMOKE_MISS` (50%) of their attacks for `SMOKE_SEC` (4 s); big moves still land; cd 14 | Heist: for `HEIST_SEC` (8 s) every kill drops an item |
| Mage (A, S, D) | Fire: 1x to every enemy | Frost: 2.6x to the front enemy, Chill | Cataclysm: `CATACLYSM_POWER` (8x) to every enemy, double on Staggered or Chilled |
| Healer (Z, X, C) | Mend: heals the party | Ward: 40% less damage for 6 s | Miracle: revives every downed hero and fully heals the party |

Hixx's auto attack (Stab) hits the front enemy. His stats (*start*): HP 85, attack 12, armor 3, speed 13,
crit 12, luck 5. Pickpocket is not in the kit: Heist covers its ground (decisions 2026-11-20).

**Marching order** (#52, 1.6; grid doc §5d; rules `src/systems/positions.ts`). The party walks and fights in one line,
position 1 at the front (right in the picture, left in the skill bar); a hero's position is his place in the party. Defaults:
Knight, Rogue, Mage, Priest. An old save gets the default once (`orderSet`; and again when the rogue joins it);
after that the order is the player's and carries over from night to night.
- **Home positions** (`HOME_POSITIONS`, data per hero so tree nodes can change them): Knight 1 to 2, Hixx 1 to 3, Mage 3 to
  4, Healer 2 to 4. Outside them a hero deals and heals `OUT_OF_POSITION_MULT` (x0.7); a crimson "x0.7" tab sits on his
  portrait, and "out of position" floats over him when he lands there.
- **Auras** (a neighbour's buff; a downed hero gives none). Shown as glyphs on the skill bar's pilasters in the
  giver's class colour, and on the hero's card.

| Giver | Goes to | Gives |
|---|---|---|
| Knight (shield wall) | the hero behind him | takes `AURA_KNIGHT_TAKEN` (25%) less damage |
| Hixx, Rogue (keen eye) | the hero in front of him | +`AURA_ROGUE_CRIT` (10) crit |
| Hudzor, Mage (haste) | the hero in front of him | `AURA_MAGE_CD` (10%) shorter cooldowns |
| Arkbishop, Priest (blessing) | the heroes in front and behind | regenerate `AURA_PRIEST_REGEN` (1%) max HP a second in the dungeon |

- **Swap:** press on a hero's portrait or his sprite and drag onto another. The portrait lifts under the pointer,
  the target's portrait gets a marching gold frame, both heroes a gold ring on the floor. On the drop they walk past
  each other for `SWAP_SEC` (1 s) without acting (no attacks, no skills; their wells dither with "swap"). In town
  the order changes for free: drag one party card onto another in the side panel's Inventory tab (the cards work
  the same in the dungeon). A click without a drag selects the hero.
- **Enemies that break the line** (from floor `LINE_BREAK_FROM`, 6; `LINE_BREAK_CHANCE` 35% of encounters, never
  with a boss): a Penitent or a Gravedigger joins the pack. Its move comes on its 2nd action and then every 4th, after a
  `LINE_BREAK_WINDUP_SEC` (1 s) cast that names the position: **Hook · position 4** (a chain drags the last hero to the
  front, the others step back one) and **Shove · position 1** (the front hero is knocked back, swapping with position 2).
  Everyone who moved walks for `SWAP_SEC`. Away, the line stays broken: fixing it is a reason to look.
- **Hovering a hero** opens his card over his head: his name ("Arkbishop"), his class under it in the class colour
  ("Priest"), a crimson line for what is wrong ("Out of position: heals at 70%. His positions are 2 to 4."), a moss line
  for what his aura gives and to whom ("Dutch (Knight), behind him, regenerates 1% HP per second."), and a note with
  his position ("Position 1. Drag him back. Away, the line stays broken."). The side panel's hero tooltip (a portrait) says the
  same: name, class, role, position and home positions.
- `npx tsx test/positions.ts` checks the default order, an old save getting the rogue, home positions, the auras, swaps, Hook and Shove,
  EXECUTE by position, Smoke Bomb, Heist, Backstab and when the breakers come; `python3 test/positions.py` shoots it.

**Curios in the corridor** (#30, the RPG's third verb; content `src/data/curios.ts`, rules
`src/systems/curios.ts`, numbers `CURIO_*`). **Where they stand** (#170): a battle floor has one curio at most, on
`CURIO_FLOOR_CHANCE` (30%) of floors, and never as its first thing: it waits on the walk after the first fight, the
second, or the walk out after the last, at random (none on vault or shrine floors, no repeats among the last three). A
path card that promises one always has it, on one of those walks. A new game's first floor has the Locked chest after
its first fight, to show what is in store (and the timed action's rule below). It stands in the corridor (#99): it comes into
view off the right edge as the walk starts (`CURIO_ENTER_X`), the party walks up to it at `CURIO_PACE` and stops with
it at `CURIO_STOP_X` (the loot lies where it is while you choose, #189). A parchment card names it and offers two choices, each with
its real-life cost on the button, so the question is "can I afford this right now, given where she is?". The card's
description is the whole line (wrapped to two lines if it ever needs them; the choices move down with it) in the
darkest umber ink on a flat band of the paper's lightest tone (#125): on the grained, burnt paper the letters
flickered, and cut at 40 characters most curios lost their second sentence. A long name (the Abbot's) drops the
title's letter spacing so it clears the close box. The party
waits `CURIO_WAIT_SEC` (7 real seconds), then walks past; the ✕ or "walk past" leaves at once. Curio time is your
time: the night clock runs, the battle does not. After the choice the curio stays where it stands and the party
walks on past it at the hurry pace (`WALK_HURRY_PACE`); it goes by behind them (drawn on its row behind the party,
its glow dimmed) and the next fight starts once it is off the left edge (`CURIO_GONE_X`). The troll gets up into the
fight instead. `python3 test/walk.py` checks and shoots it.

**A curio's timed action needs your eyes** (#169). Picking the lock and sneaking past the Abbot run a bar on the card
("Eyes on it: 4 s"). Look away while it fills (Excel in front, mid alt-tab, or the monitor she switched off) and it
fails: nothing from it, its trap springs, and the taskbar blinks (#165). The Locked chest's lock jams and its alarm
rings: a pack of the floor's comes running, a fight that is not one of the floor's three and pays nothing extra; the
chest stays shut where it stands. The Abbot wakes roaring (Noise, the fight) and his tithe scatters into the dark:
beaten, he leaves only what any enemy might. The button says it in short ("8 s. Alt-tab: jams"), its tip in full.
`npx tsx test/curiorisk.ts` checks both and where curios stand.

**The curios' look** (#131, the v2 redesign, [aoj-world.md](aoj-world.md) §4b): every curio is drawn in code at the
characters' detail (`render/page/curios.js`, `drawCurio`), on the cart row with its feet on it, outlined as an actor.
Each has an idle (a flame, a sway, a drip, a rattle), a key light and its own lights (dimmed over 2 s once the party
walks on past it), and its states: waiting, the choice's moment, after. The state is visual only: the choice taken
and how it went are kept on the corridor's curio (`curioAt.done`, `.out`: the coffin's gold, rare or curse, the cart's
potion caught or broken), set where the choice resolves, with no extra random draw. Flames, smoke, sigils, sparks,
the bell's rings, the tap's drip and the Ritual Circle's ink are drawn after the outline pass (so they are not
outlined) and never over the party in front.

| Curio | Look | After the choice |
|---|---|---|
| Locked chest | The Church's tithe chest: dark planks under riveted iron bands, a domed lid with coins wedged in a split, broken wax seals, a chain staked to the floor, the padlock cast as the broken halo (its spark crimson); it hops now and then | Pick: a pick in the halo lock, pale sparks, then the lid stands open, the chest empty. Smash: a band springs, the lid splits (half on the floor), gold spills in a heap |
| Sealed coffin | A Hollow knight's iron coffin upright: the effigy in relief (great helm, hands on a sword), prayers cut round the rim, chains crossed with a padlock, candles on its shoulders, a crimson glow breathing at the seams | Open: the lid grinds aside on its chains; gold heaped in its foot, a relic sword glowing, or crimson smoke pouring out; then open and dark |
| Wayside Shrine | A fallen angel's iron feather driven point-down, a niche cut in it with a green flame on a small altar, a bell on a bracket, the halo painted above, votive candles at its foot | Pray: the bell swings and rings, the flame flares, then burns low |
| Pilgrim | An old pilgrim, stooped, hooded, a patched cloak, a halo staff with tokens and a lantern, a bundle, a penance chain, the vow's scroll held out | Swear: he seals the scroll and bows, the lantern flares; he walks on and dithers out |
| Supply Cart | The Church's cart: iron-rimmed wheels, the canvas drawn back (the halo stencilled on its flap), sacks, a cheese, loaves, a barrel with a dripping tap, a lantern pole, its traces on the floor | Eat: a loaf left, a crust and crumbs, the cheese cut, the tap left dripping into a puddle |
| Blood Altar | A slab of an angel's breastplate on a block of black stone: channels running to a basin, old blood down the front, a curved blade, black candles; the channels glow faintly | Bleed: drops run along the channels into the basin, the glow bright and pulsing |
| Moonwell | A fallen angel's great helm on its back, sunk in the floor: its eye-slit cross and breaths toward us, a torn crest-fin, still silver water with the moon in it, a chained dipper, moss; the moon's beam | Drink: rings spread, the reflection breaks up, the beam dims a little |
| Ritual Circle | The serpent cult's ring in crimson ink with the serpent biting its tail, sigils, skulls, black candles, a censer on a stand breathing violet smoke | Join: the candles flare violet, the ring glows, the sigils rise thick |
| The Abbot, asleep on the tithe | `abbotAsleep` (the roster) | Sneak: the heap smaller. Fight: he wakes (`abbot`) |
| Guild bank vault | A round vault door of angel iron in a broken wall, ajar, its wheel lock the broken halo; shelves of items in their rarity light; the lectern with the chained ledger; the iron plaque | Take: one glow goes out, the door swings wider. Close: it shuts, dark |
| Potion cart | The approved cart with iron rims, the "PAY HERE" plank with the halo burnt in, a coin box chained to it, herbs | Shake: it rattles, a bottle falls; a potion caught upright, or broken glass |

The floor map's feature icons follow these looks (`render/page/pathicons.js`): the feather's niche, the halo staff,
the cart, the breastplate altar, the sunk helm, the serpent circle, the tithe chest's halo lock; the Elite Pack is a
Hollow's helm with two embers; the Goblin Den is as before. `python3 test/curio_stills.py` shoots every curio
waiting, at the choice's moment and after (`design/v2/review/curios-w5-a.png`, `-b.png`).

| Curio | Choice A | Choice B |
|---|---|---|
| Locked chest | Pick the lock: 8 s with the game in front; alt-tab and it jams, its alarm brings a pack, nothing from the chest | Smash it: instant, Noise +25 |
| Sealed coffin | Open: Noise +5; 50% gold (20 x floor), 30% a rare, 20% a curse (party -15% damage until the next floor) | Leave it |
| The Abbot, asleep on the tithe | Sneak: 6 s on the RPG screen; alt-tab (or the monitor going off) wakes him, and his tithe is lost | Fight: a mini-boss (330 HP at floor 1 scale), Noise +15 (he wakes with a roar) |
| Guild bank vault | Take one item: a free rare; 40 to 90 s later Hudzor (Mage) reads the log in guild chat and sulks (-20% damage for 45 s) | Close it |


**Run blessings** (#52, 1.5b; `src/data/blessings.ts`, numbers `BLESS_*`). Curios are their only source. A
blessing lasts until the run ends (banked or wiped), stacks with itself, and every one has a cost that reaches real
life or the run. Each of these curios offers its bargain and "Leave it" (away, the party takes the bargain
`CURIO_AWAY_RECKLESS` of the time, cost included). In the buffs row a blessing is the curio's icon in a dashed frame
with "run" (x2 when stacked), right-most; hovering says what you got and what it cost; the run end card lists them.

| Curio | Bargain | Run blessing | Cost |
|---|---|---|---|
| Wayside Shrine | Pray | +20% damage | The bell rings: Noise +15 |
| Pilgrim | Swear his oath | Cooldowns -15% | No town portal until the next boss is dead |
| Supply Cart | Eat the rations | +25% item drops | Party max HP -10% |
| Potion cart | Shake it | 50/50: +30% healing, or broken glass (the party loses 10% HP now) | Noise +15 |
| Blood Altar | Bleed on it | +30 crit | Heroes lose 1% HP a second outside fights (never below 1) |
| Moonwell | Drink | Ultimates charge 40% faster | Flow drops to x1 |
| Ritual Circle | Join the chant | Souls +50% | Enemies +20% HP |

Strongbox and troll both pay 2 items (the first rare or better); the troll fight adds normal battle drops (woken by
your alt-tab, only those).
His fight is not one of the floor's three battles and never counts as the boss. Away when the party reaches
a curio: `CURIO_AWAY_RECKLESS` (50%) of the time they do the loud thing themselves (smash, open, pray,
fight, withdraw, kick, with a party line), otherwise they walk past.

**Ability marks** (`src/data/marks.ts`, numbers `MARK_*`). One skill marks an enemy, another cashes the mark
in, so the order you fire skills in matters:

| Mark | Put on by | Cashed in by | Payoff |
|---|---|---|---|
| Staggered | Bash | Fire | That enemy takes x`MARK_STAGGER_FIRE` (2) from Fire |
| Chilled | Frost | Bash | Shatter: x`MARK_CHILL_BASH` (2.5), then Bash staggers it |
| Judged | the healer's auto Smite | any skill hit (auto attacks don't) | Heals the most hurt hero for `MARK_JUDGED_HEAL` (30%) of the damage |
| Taunted | Taunt (all enemies, as long as the taunt) | Ward | With Ward up, its hits bounce `MARK_TAUNT_REFLECT` (50%) back |

Marks last `MARK_SEC` (6 s). So the long chain is Frost → Bash (shatter, stagger) → Fire (x2) → Cataclysm (double). On a boss
it collides with the wind-up: Bash spent on a shatter is not there for SMASH. A mark shows as a small
coloured tag above the enemy's HP bar, its line shrinking as it runs out; its name floats up when it lands
and the payoff floats up when it is cashed in. A skill that would cash in a mark right now glows gold on the
skill bar with a badge (x2, x2.5, ↩).

Skills **cast instantly** on click or key, with no global cooldown; only their own cooldown applies
(shortened by the Library). **Between fights the party's own skills still work** (#122, `PARTY_SKILLS` in
`systems/battle.ts`): Arkbishop's Mend, Ward and Miracle, Dutch's Last Stand and Hixx's Heist go off on the walk (the
next pack coming up included) and at a curio, so you heal up after a fight, raise the fallen, or put Ward or Last
Stand up as the pack comes in (their time runs in real time, so a Ward cast in the last seconds of the approach is
still on when the fight starts). The skills that need an enemy (Taunt, Bash, Backstab, Smoke Bomb, Fire, Frost,
Cataclysm) turn grey and dim on the bar between fights (see the bar's states below) and their key says
"No enemies in reach"; in town and on the floor map nothing goes off. **Cooldowns run between fights too** (on the
walk and at a curio, not in town or on the map); the ultimates still charge only in fights. Each cast adds
`NOISE_ABILITY` (3.5). A multi-hit skill (Fire, Cataclysm) is one noisy moment: its crits add Noise once. Skills are blocked while switching screens, while a minigame has your hands, and
during microsleeps.

**Teaching the skills.** Hovering a skill shows its name and hotkey and one line on what it does in this hero's
current numbers (`tip` in `src/data/heroes.ts`: damage, heal, duration and the one combo that matters); locked
skills add their unlock level. The cooldown shows on the button itself. **Colour means usable now** (#123; Paweł: in
play it was hard to see what could be used): a well shows its picture in colour only when the skill can go off.
Not bought yet, or between fights a skill that needs an enemy: the picture in true grayscale at half value, its key
dark, no glow or answer pulse, and a lock when not bought, at the same spot in every slot, the ultimate's included. On
cooldown: the picture in grayscale at full value under the dark sweep and its seconds. The ultimate's well is gilded
with its glow only when it is ready; charging, the frame, crest and tab are copper and the picture grey under the
sweep; locked (the tree's nodes still missing) or not usable between fights, the whole slot, crest and tab included,
is dim grey with the lock and the count of missing nodes, so at the start of the game it no longer stands out.
**Why real greys** (#126; Paweł: the knight's skills are blue-ish and the locked ones looked the same colour): the
first version used Moonwell's stone ramp, which is night blue like the knight's steel, so a knight skill read the same
usable or not. Moonwell has no neutral grey, so the skill bar has six of its own (`#1c1c1c` to `#aeaeae`), UI-only
slots after Flow's two: written by index, never part of the dither, used by nothing else. The icon's flat colours take
the nearest grey by lightness; the tile's grain is ordered-dithered between two, so it survives. Rejected: a darker
or more washed-out stone (still blue next to steel), the Graphite desk's greys (warm or mauve, and the desk's own). Hovering a portrait shows the hero's
name, class and role in one line. (Tooltips carry only crucial information: [screen.md](screen.md).)
During a boss wind-up, the skills that answer it pulse red (Taunt, Ward, and Bash unless the boss is braced),
so the game teaches the answer in the moment. Skill numbers (`power`, `flat`, `dur`) live in
`src/data/heroes.ts` and are read by both the battle code and the tooltip, so they cannot disagree.

**Skill bar** (dungeon screen only, Infinity Engine style): a stone-and-gold bar along the bottom of the battle
area with a framed portrait per hero (vertical HP gauge, the one HP readout outside the battle; no name, the party
cards carry it; click to select in the side panel), then that hero's skills with glyph, hotkey (10 px), cooldown
sweep and level lock. The auto attack has no button.

**The floor's door** (#178; `systems/dungeon.ts`, `DOOR_*`, `EXIT_*`; drawn by `floorDoor` in `render/page/live.js`). A
floor ends when its battles are done. After the last fight (and once any curio is behind) the walk goes on
`DOOR_PLANT_SEC` (0.4 s), then the corridor's end comes up from off the right edge (`DOOR_ENTER_X`; loot on the floor
does not hold it back, #189, though a rare+ coming up stops the walk in front of the party, and where the door stops a
rare+ still lying there gets its hold and the march out waits for it, [loot.md](loot.md)) at `DOOR_PACE`: a wall of ashlar blocks closing the corridor on the
curio row, its thickness showing at its left edge, a pointed arch in it with iron-bound oak double doors on a stone
sill, the broken halo gilt on the keystone, a candle on an iron bracket each side (warm lights). When the arch reaches
`DOOR_X` the scroll stops. The doors swing in over `DOOR_OPEN_SEC` onto darkness (#213), kept vague, since the way on
may go up or down, near or far: no stair, no shape, only a soft warm glow somewhere deep in it, dithered in from the
black and breathing like a far flame, its warmth spilling out across the sill; with their sound (the bolt, the hinges groaning, the leaves landing against the walls); the party marches
to the door on the stopped floor at `EXIT_PACE`, in marching order (a drop still lying there can be clicked till the
last is through; then it stays behind, #189), and each hero steps up onto the sill and into the dark (`EXIT_FADE_SEC`, his HP bar gone with him). When the last is
through, the floor is cleared (the bounty, the sound) and the route choice opens. **Taking a path** (#181,
`DESCEND_*`, `FLOOR_FADE_SEC`): the map fades to black (dithered, as the launch's fades) over `DESCEND_FADE_SEC` while
the party goes down the stair behind the door: three heavy steps in the stair's ring, "thump, thump. thump"
(`rpg_descend`). At `DESCEND_SEC` (1.62 s) the next floor's door creaks open and the floor starts, fading in from black
over `FLOOR_FADE_SEC` (the battle area and its bar alike). Nothing can be clicked while it is dark. About 1.5 s more per floor than the
old walk out (`WALK_SEC`); the front layer's pillars (each look lists its own, `DG.forePillars`) are eased aside while
the door comes up, so none stands in front of it. A shrine floor still ends at once (no walk); a vault floor's walk ends at its door.

**The way in** (#210, #211; `systems/dungeon.ts` `enterBy`, `enterPose`, `ENTRY_*`; drawn by `floorEntry` in
`render/page/live.js`). Every floor starts at a door on the left, the mirror of its exit: the corridor's start, a
wall of ashlar running off the left edge, its free edge turning toward the vanishing point, a pointed arch with
iron-bound oak doors, the broken halo on the keystone, a candle on its bracket. The floor stands still (`enter`):
the doors open over `ENTRY_OPEN_SEC` as the floor fades in (the creak is `rpg_descend`'s last part), the front hero
steps out of the dark at `ENTRY_FIRST_SEC`, the others `ENTRY_GAP_SEC` apart, each stepping down off the sill over
`ENTRY_STEP_SEC` (his HP bar back once he is out) and walking at `ENTRY_PACE` to his place (the last, at 21, stops in
the doorway). When all are in (about 2.2 s) the walk begins and the doors swing shut behind them (`rpg_doorshut`),
going away with the corridor; the front layer's pillars are eased off the way in, as off the exit. **Floor 1 from town**
is the cathedral's great door instead (`ENTRY_BIG_X`): taller and wider, a second order of voussoirs, the rainy night
of Ravenhold behind it (roofs with a lit window or two, the rain falling past, the wet steps shining), its cold
light spilling in; it is open already (the town opened it) and booms shut behind them (`rpg_greatshut`). A run from a
checkpoint comes in by the interior door. Between fights the whole way in: party skills work, the cooldowns run, the
town portal is there. Shrine floors still end at once (no corridor).

**Choosing the way down: the route choice** (#52, 1.5; grid doc §5b; `src/data/routes.ts`). When a floor ends,
the battle area shows the floor map on vellum: the run so far down the left (the last four floors as gilded roundels,
boss floors crimson, the last one "you are here" in a red-ink ring), and a fork from there to each candidate room,
pencilled with its icons until you hover its card. Under the map, 2 path cards (`PATHS_EARLY`, up to floor 5) or 3
(`PATHS_LATE` from floor `PATHS_LATE_FROM`), one before a boss floor. **Each card has the floor's name** (below) and
**only what it has** (#146, Paweł): its feature row, its condition row, both, or neither (no "no feature" or "no
condition" row; one row sits in the middle); in its top right corner the danger as 1 to 3 skulls (from its
condition) and the hourglass on the safest card. Hover a card: its road inks itself, the room gets the floor's
numeral, and the margin writes its full text: the name, "Floor N" under it, a + for what you get and a - for what
it costs, and at its foot **what the corner icons mean** (#146): the skulls with "Danger: N of 3.", the hourglass with
"The safest way down." **The margin is written in the darkest ink** (`NOTE_INK`, umber's darkest: the old map's brown,
not black; #146, the lighter brown was barely readable on the lit vellum). Click the card (or its room) to go down.
- **The floors' names** (#147, Paweł; `src/data/floorNames.ts`): from the world's lore and what is on the floor, so a
  card no longer reads "Floor 4". A condition gives the leading word (Hushed, Haunted, Drowned, Unlit, Teeming,
  Cursed), a feature the place (Chapel, Way, Camp, Altar, Well, Ring, Coffer, Keep, Warren): "Drowned Chapel",
  "Cursed Altar". A feature alone has its own name (Ash Chapel, Pilgrim's Way, Supply Camp, Red Altar, Moonlit Well,
  Chanting Ring, Sealed Coffer, Iron Keep, Goblin Warren); a condition alone leads the depth's place ("Haunted
  Nave"); a plain floor is a word of the judgment (Fallen, Ashen, Broken, Weeping, Judged, Sunken, Hollow, Iron) and
  the depth's place ("Weeping Crypt"). The depths' places: the Shadow Crypt's Nave, Crypt, Chancel, Narthex, Tombs;
  the Ossuary's Ossuary, Charnel, Barrow, Boneway, Cairn; the Iron Saint's Ribcage, Forge, Spine, Halo, Wings; the
  Brood's Nest, Hive, Brood, Roots, Hatch. A boss floor is its keeper's hall (Gaoler's Cells, Bell Tower, Judgment
  Seat); a map's floor its own (Sealed Vault, Iron Keep, Saint's Font, Accursed Deep, Goblin Warren). Fixed by the
  floor, the card and what is on it; at most 15 letters, and the place alone when the card's icons leave less room.
- **Features** (`NODE_FEATURE_CHANCE` a card): what stands on that floor. Six are curios with a run blessing
  (Wayside Shrine, Pilgrim, Supply Cart, Blood Altar, Moonwell, Ritual Circle), the Locked Chest is the strongbox;
  each is sure to stand on the floor (after a fight, never first; #170). Elite Pack and Goblin Den turn the floor
  into that map's floor.
- **Conditions** (`NODE_CONDITION_CHANCE` a card): change the whole floor, and every one pays.

| Condition | Danger | Pays | Costs |
|---|---|---|---|
| Silent Halls | 1 | crits and skills make no Noise | drops -`COND_SILENT_DROPS` |
| Haunted | 1 | ultimates charge +`COND_HAUNTED_ULT` faster | every kill +`COND_HAUNTED_NOISE` Noise |
| Flooded | 2 | drops +`COND_FLOODED_DROPS` | cooldowns +`COND_FLOODED_CD` |
| Pitch Dark | 2 | gold +`COND_DARK_GOLD` | enemies hit +`COND_DARK_ATK` harder |
| Swarming | 2 | Souls +`COND_SWARM_SOULS` | packs +`COND_SWARM_PACK` bigger |
| Cursed | 3 | the Cursed Floor (every drop one rarity better) | your heals do half |

- **Maps from loot** add their own card (the map's name in its rarity colour, "uses your map"); at most
  `PATHS_MAX` cards fit, so a map's card takes a generated one's place (one generated path always stays). A map
  card has no road on the map: hovered, it shows as a dashed red route.
- **Away.** The hourglass marks the safest card (no condition first, then the lowest danger, at random among
  equals, never a map). Off the game (`isAway()`: Excel, mid alt-tab, at the door, a minigame) for
  `MAP_AWAY_SEC` (5 s) in all, the party takes it and says so in the Feed. The time adds up and does not reset when
  you glance back; the footer counts it down. The clock keeps running at its slow map pace meanwhile.
- The card and margin texts are built in `routes.ts` from the tuning numbers (the renderer's own texts are only
  the mockup's). `npx tsx test/routes.ts` checks every feature and condition and the away rule;
  `python3 test/dmap.py` shoots the map (three paths with a map card, a condition, away, the boss floor).

Maps (dropped as loot, 8% per drop):

| Map | Effect |
|---|---|
| Elite Pack | Enemies ×`ELITE_MULT`, a guaranteed rare |
| Shrine | Full heal and revive, no battle, no loot |
| Treasure Vault | No battle, `VAULT_DROPS` items, +`NOISE_VAULT` Noise |
| Cursed Floor | Your heals do `CURSED_HEAL` (half); every drop is one rarity better; violet fog |
| Goblin Den | A loot goblin after every battle; each catch gives `GOBLIN_DEN_DROPS` items and +`GOBLIN_DEN_NOISE` Noise |


**Runs** (#52, 1.4; `src/systems/run.ts`). A run starts at the cathedral in the city (#210), at floor 1 or any
checkpoint you unlocked (the side panel's ◀ floor N ▶ by Enter the dungeon). Beating the boss of floor 5n unlocks
starting at 5n+1, for good (`S.g.checkpoints`), and gives `SOULS_PER_BOSS` (20) Souls. The run goes floor after
floor until the town portal (the run is banked) or a wipe (it is lost). Items and gold picked up in a run are
**unbanked**: a dashed mark on their bag cell, and the town portal plate says what it banks ("bank 7 · 420 g"),
in the battle corner and on the floor map; with nothing to bank it says "15 min". Its tooltip says what that means
(#222): 15 minutes of tonight, what is unbanked now ("lost if the party dies") and that the portal banks it, where the
next run starts, the blessings ending, what stays on the floor; in a fight, why it's shut. The gold counter's tooltip
splits banked from unbanked the same way ("Unbanked: 45 (lost if the party dies)"). The plate is as wide as that
line and drawn in two flat bands (the name on arcane, the line on deep dusk), so neither sits on a dither.
Floor bounty and the other RPG gold go to the run first. Each floor cleared gives `SOULS_PER_FLOOR_BASE` + floor
Souls; Souls go straight to the pool and are never lost. **When the night ends mid-run,** your choice banks and a
forced end loses: Sleep (and "Coming, babe" when it lands, and Monday's 01:00 bedtime in the week, #56: both end
the night like Sleep) banks the run, what lies on the floor included; dawn, unplugged and any other forced end lose it
like a wipe, Souls kept, floor loot gone. The feed warns once of each while a run is going: `RUN_WARN_DAWN_MIN` (15) game
minutes before dawn, and when her Mood reaches red. The results say what the run banked or lost. A run end card
stays over the city until its gold OK is clicked (#225, Paweł: at 2.5 s it went too fast to read; a click anywhere on
it closes it, the next run clears it) (#206, the RPG's card in the middle of Ravenhold): "Run banked" in moss with a
moss moulding or "Party wipe" in crimson with a crimson one, the deepest floor, what was banked or lost as a bullet,
the Souls (kept), the run's blessings.
`npx tsx test/runend.ts` checks the three endings and the warnings.

**Downed and wipe.** At 0 HP a hero is downed and stops attacking. Downed heroes return at 30% when the floor ends,
or via a Phoenix Feather from the bag (50%), or Miracle. All down = **PARTY WIPE**: the run's unbanked items (worn
ones and locked ones too) and gold are lost, its Souls stay, and the party wakes in the city at full HP after the
portal's 15 minutes. He still slams the desk (Noise, the dog comes to see).

**Loot goblin.** `GOBLIN_CHANCE` after a fight; runs across the battle area for 6 s; click it for 3 drops, one
rare or better. **Who he is** (#176, #177; [aoj-world.md](aoj-world.md) §4): a crypt goblin, a thief the Gaoler
couldn't keep, who robs the Church's tithe and strips the gilding off the fallen angels; he takes more than he can carry
and carries it anyway. **His look** (`lootGoblin` in `render/page/foes.js`, drawn in code like the roster and outlined
as an actor): bent double under a tithe sack bigger than he is, its weight sinking him on every step, his head thrust
out under its front edge, bowed legs taking short labouring steps, the load swaying him; one fist knotted in the
burlap over his shoulder, the Gaoler's broken manacle on that wrist, its chain swinging; one more coin bitten between
his teeth. Grey-green crypt skin, ribs, a pot belly, a rope belt and a rag; long torn ears swept up and back (a dark
contour keeps them off the burlap), a hooked nose, a greedy gold eye; a Penitent's candle stub stuck to his crown in its
own wax. The sack is the Church's burlap, the broken halo stamped on it in wine, two wax seals on its cord, a patch and a
new tear the coins dribble out of; stuffed past closing: gold heaped at its mouth, a saint's gilt halo and an angel's
iron feather sticking out. Sweat flies off his head. His light: the gold at the sack's mouth, a low warm glow from the
whole hoard, the coin in his teeth lighting his face from below, his candle. **His sound** (the AOJ chain; his voice
from `tools/sfx/throat.py`, a source-filter throat: glottal pulses with jitter, shimmer and rasp, breath riding them,
five moving formants, a small tract): appearing, he staggers in, bare feet slapping the stone, the hoard grinding in the
burlap on every step, puffing; he heaves it higher with a grunt, the relics clank, he snickers over his gold. Caught,
"ack!", the sack rips, the hoard pours out and bounces on the stone, the relics land, one coin spins down; and he is
crushed: a long whining "awww..." that sinks and breaks, a sniff, a whimper. Got away, he laughs at you (a snicker
through his nose, then a full cackle, breath drawn in with a squeak, one last "heh") as he runs off, his feet and his
gold fading down the corridor. The three cues bake at the console's 22,050 Hz like every RPG cue, at 64 kbit/s
(`gamehq`) where the rest use 40: a voice and a pour of coins swirl at 40.

**The battle area, in the redesign's look** (V2, #67; grid doc §3 to §5). The battle area is drawn by the
redesign's renderer (`src/render/page/live.js` from the view model in `src/render/rpgView.ts`) on the 334 × 232
grid: a 64 px band where the curio card opens, the 142 px picture, the 26 px skill bar. The dark baroque ossuary in
Moonwell 32, Bayer-dithered: a far hall, the arcade (the middle layer), a perspective floor, ground mist, a front
layer passing in front of the party, warm candles against the cold. Each of the first biome's three looks (below)
has its own of every layer. **The front layer in a fight** (#214, Paweł): it stays where it stands (it used to be
swapped for a fixed one with its pillar pinned to the left edge) and turns see-through, in a 16-bit way: an
ordered-dither mesh (every other pixel left out, the Genesis way; anchored to the layer, so it doesn't crawl) over a
real blend (what is left of it is 45% what is behind, `SEE_MESH`, `SEE_BLEND` in `render/page/dungeon.js`). It eases
in and out (`SEE_RATE`, 7 a second) and is see-through whenever the party stands: a fight, loot after one or held for a
rare+, a curio; heroes and foes behind it keep their flashes, their lights and their clicks.

**The first biome's three looks** (#215, Paweł, 2026-11-30; `render/page/tilesets.js`, `tilesetOf` and `placeOf` in
`data/floorNames.ts`). The party goes in by the cathedral, so the look follows the floor. **Floor 1: the Defiled
Cathedral's nave**, above ground (the HUD says Defiled Cathedral): clustered piers and pointed arches, a blind
triforium, the clerestory's lancets high up; through the arches the aisle's tall windows. The stained glass is dark
(always night, no light comes in): panes of colour in lead came, a little brighter than the nave as the night sky
behind is, medallions of the broken halo, some panes broken through to the sky and a star; rain runs down it outside,
and now and then lightning far off shows its colours for an instant (render only, `lightningAt`). Pews along the
arcade's foot (one tipped on its back, one with a shrouded dead on it, a hymnal, a page), candles on the piers and
iron stands; a side chapel walled off, its saint pulled down (only the robe stands, the head on the floor, half its
halo gone, claw marks down the wall); a banner of the Church torn half away. The floor: marble slabs, dark and pale,
veined, a worn crimson runner with gold edges down the middle, torn in places; pages, broken glass, a hymnal, a
candle knocked down. In front: pew ends, two clustered columns, an iron chandelier with its candles lit, a censer, a
torn banner, a candle stand knocked over, the lectern. **Every floor under it: the Shadow Crypt** (the cathedral's
basement), tombed up and three times as long as the old crypt so the walk doesn't keep passing the same things: twelve
bays (the arch, the ossuary with the iron angel, the arch with the portcullis and the niche wall with the sarcophagus,
as before; then burial shelves with shrouded dead and coffins, an arch hung with chains and a broken gate, a sealed
tomb door with candles at its foot, a charnel wall of stacked skulls under a bone chandelier, the wall caved in with
roots through it, an iron gate lit from below, a faded dance of the dead over a reliquary shelf, a skeleton chained
by the wrists beside a torch), cobwebs in the corners, roots and drips from the vault, some columns' candles burned
out; the far hall 990 px (niches, coffins, a stair down, the angel's ribs); the front layer 2,100 px (the twisted
pillar, the gibbet, the candelabra, the skull pile as before, plus chains and a hook, a cracked square pier hung with
webs, a coffin stood on its end, a curtain of web, a fallen iron angel, a lantern on its chain, rubble, roots, a second
twisted pillar). **A boss floor: the boss vault**, the same stone and the angel's iron, but it gets real: the stone runs
to rust and old blood, the iron stays iron; crimson glows up out of cracks in the walls and the floor and breathes
like a heart (a slow double beat); crimson lanterns on the riveted iron pillars, braziers of crimson fire; cages with
the dead in them, a judgment seat under the broken halo, the angel's iron hand breaking out through the wall, skulls on
pikes under crimson banners, chains with hooks; behind the arches the broken halo colossal on the far wall, its rim
catching the crimson. In front: iron pikes with skulls, two iron pillars, a chain sagging across the vault, a cage, a
brazier. Crimson mist, a redder ambient, light tinting harder. Each look is built the first time it is needed (a
hitch while its floor fades in from black). **The crypt's tells** (#129, the v2 redesign,
[aoj-world.md](aoj-world.md) §3: the crypt has iron under the stone): three colossal riveted iron ribs rise through the
far hall, seen through the arches, a dim crimson eye-light on one; the moonlit saint in the alcove is **an iron angel**,
one of the fallen set up as a saint (folded wings of riveted iron feathers rising above its head, the gilt broken halo
with its spark, a serene iron face with one ember eye weeping rust, its hands on a great sword point down, a robe of
iron folds with riveted bands, green patina low in the folds, the moon's rim down its right side, a carved plinth with
its name worn away and wax down its front); the banner carries the broken halo in umber instead of the sun. Drawn once
into the crypt's layers (`buildBasement` in `render/page/tilesets.js`; the old mockup page's still by `cryptTells` in
`render/page/aoj.js`; the statue `ironAngelStatue` in `render/page/foes.js`). The party walks in position, front on the right
(knight x 126, then 35 px apart); actors get the separation pass (fill light, rim, outline, halo). Enemies stand in
the front lane (x 186, 226, 266), a boss behind them on the party's lane. Every enemy and curio is drawn in code as its
Age of Judgment figure (the roster's look above, the curios' look), the loot goblin too. Over the scene: HP bars, mark tags, the cast's name with its bar, floating numbers, loot lying in its rarity
light with the beam (taken by hand, flying to the bag, #189); the corner (where, Flow in yellow), the town portal plate, the buffs, the
skill bar (portrait, HP tube, two skill wells and the ultimate's gilded well; cooldown sweeps, the answer pulse, the
combo glow, "L3" on a skill still locked). Every action shows: slashes, claws, bolts, Smite's shaft of light, sized to
read on the field (#192). **The skills' own effects** (#193, `render/page/skillfx.js`): each is layered (a flash, a
body, particles, what lingers, its light), seeded per effect and drawn on the palette's exact steps so it stays crisp
(fire gold and copper, not dithered between steps):
- **Fire** (Hellfire, and every blow of Cataclysm): a lance from Hudzor's hand, a fireball bursting on each enemy, then
  a fire on it for a second: nine tongues of flame (a pale heart, gold, copper, wine at the tips) swaying and
  flickering up its body, wisps tearing off the tips, embers rising, smoke rolling off over its head, coals glowing
  under it. The heart cools first as it dies down.
- **Frost:** a cold bolt and flash, nine ice spikes bursting up round its feet (a lit edge, a pale face, a shaded side)
  and holding it, then shattering into shards that fly and fall; snowflakes drift, a cold mist on the floor.
- **Bash:** a star of gold and copper rays that reads over the struck enemy's white flash, a ring of dust rolling over
  the floor, cracks running out, chips of stone thrown, dust, stun stars circling its head.
- **Backstab:** a shadow streaking from Hixx round to its back, two cuts crossing in a crimson X round a white edge,
  blood thrown and dripping to the floor.
- **Taunt:** three thick crimson rings rolling out from Dutch, streaks from his helm, a ring on every enemy as it turns
  on him. **Last Stand** the same rally in gold.
- **Smoke Bomb:** the vial bursting (a lilac flash, glass), a cloud thrown out solid, then puffs drifting over the
  enemy lanes for its duration, thin enough to see the enemies through.
- **Mend and every heal:** the healed hero flashes white for a split second (`juice('heal')`, 0.3 s), a rune ring lights
  under him with gold marks turning, a shaft of light comes down behind him, green and gold motes spiral up, crosses
  rise, twinkles wink round him.
- **Ward:** a gold dome over the whole party, its ring on the floor, a lattice shimmering up, runes lifting off.
- **The ultimates** add their own at the cast: Last Stand a gold blaze and gold fire at every hero's feet; Heist a
  fountain of spinning coins bouncing on the floor; Cataclysm the sky flashing and comets falling on every enemy;
  Miracle a shaft of light from above behind each hero (each flashes as healed), feathers drifting down.

**Who did what** (#193): a buff or a heal (Taunt, Last Stand, Smoke Bomb, Heist, Mend, Ward, Miracle) also shows its
skill-bar icon over the caster, over the skill's name, rising with it and fading out (dithered). It is the bar's own
picture at twice the size, redrawn rather than blown up: Scale2x rounds its diagonals, then every edge facing the light
(top left) is lit a step and every edge facing away shaded a step, with an outline and a glow in his colour behind it.
Damage skills keep the name alone: their effect lands on the enemy, so who did it already shows. **The hit feel** (#192; the rules log each moment in `n.juice`, seeded
by a count, never the game's RNG, so the sims don't move; drawn by `impactFx`, `castFx` in `render/page/live.js`):
a blow lands with the struck enemy white for an instant, then lit, knocked back 4 px (a boss 2), a flash where it
landed, rays bursting out and chips and sparks thrown and falling, in its material (steel, fire, frost, the arcane,
the light); a hero hit flashes crimson and is knocked back; a crit and a cast shake the screen (`SHAKE_PX`) and hold
the picture still for an instant (`HITSTOP_SEC`: the battle area's clock stops). **A skill pressed answers at
once:** the slot flashes white, pops and throws a ring, the hero flares in his class colour with a ring opening on
the floor and sparks rising, and the skill's name punches in over him ("BASH!") and rises; an ultimate adds its own
effect (above). Autocasts show the same, without the press's sound. `python3 test/juice.py` shoots every skill (at a
tenth of the speed, each frame at the cast's own age); `python3 test/skillfxvideo.py` records them for review. **Melee hits swing the weapon** (#97, `SWING_SEC`): the Knight's Slash and Bash take
the sword off his shoulder, up behind the helm, over the top and down at the enemy, drawn over his shield; Hixx's
Stab and Backstab use both daggers (0.87.1, Paweł): the near hand cocks low and cuts up and forward, and a beat later
the far hand comes over the top from behind his hood and cuts down and forward, so the two cuts cross in an X. Each
cut leaves a bright crescent smear along the edge, Hixx's bigger than his daggers so they read from position 2 over the
Knight's back. Casts and the ranged heroes
keep the lunge (`python3 test/swing.py`). It redraws at 30 fps (about 22 ms a frame in headless Chrome, F1 shows it). The floor map is
drawn by the same renderer; the town is still the old drawing (V2 continues).

**Away from the game** (`src/systems/autopilot.ts`, #52 1.2). When you *chose* to leave the game (Excel up,
mid-switch, a minigame window open, or cables out because you ignored the dog), nobody casts the skills or the
ultimates: the party fights on with its auto attacks (bought autocasts will fire in #53). Her desk visit and the
monitor she switched off are forced on you, so they don't count. Party chat complains in the Feed ("Hudzor (Mage): afk
again? pulling"), and the Age of Judgment taskbar button flashes navy like a Windows 98 app wanting attention when
party HP is under `AUTOPILOT_FLASH_HP` or a hero is down. When the game **chooses for you** while Excel is in front (the
safest path when nobody picked, a curio done the loud way or walked past, a boss pulled), the button blinks three times
and stops (#165, [screen.md](screen.md), Monitor chrome); in Excel the RPG is silent (#164), so that blink is all you
get. Measured by `test/autopilot.ts` with packs (0.53; 40 s on Excel,
30 runs): the boss on floor 10 wipes 30/30, floor 15 18/19 (watching, it is still 12/19: the Black Knight is the
wall); normal floors 3 and 8 wipe 0/30 and end at 71% and 64% party HP.

**Town portal.** The plate at the top left of the battle area, under the corner overlay (between fights): back to
the city, 15 min, banking the run.

**Floor bounty** (0.40): clearing a floor pays `FLOOR_GOLD_BASE` + `FLOOR_GOLD_PER` × floor gold (floor 1: 8,
floor 10: 35; about 180 a normal night), shown in the feed. Steady income besides selling drops
([city.md](city.md)).

## Decisions

- **The skill keys run down the keyboard in the starting order, and stay with the hero** (0.142.0, #218; Paweł,
  2026-12-01: Hixx is second in the order but had the lowest row, Z X C; keys by the starting order or by the slot?).
  Dutch 1 2 3, Hixx Q W E, Hudzor A S D, Arkbishop Z X C (the ultimates 3, E, D, C); the desk keyboard's backlight
  follows (Q W E ember, A S D arcane, Z X C gold). Keys belong to the hero, as decided for the marching order
  (2026-11-20): an enemy's Hook or Shove reorders the party mid-fight, so keys by slot would remap under the player's
  fingers (Mend's key firing Backstab), and the player learns "heal" as a place on the keyboard, not a slot. The cost:
  after a swap the bar's groups (which follow the order) read out of the keyboard's row order; each shows its own keys.
  Rejected: keys by slot; keeping Z X C on the rogue (he got the leftover row when he joined last).
- **The first biome has three looks: the cathedral's nave, its crypt, a boss's vault** (0.140.0, #215; Paweł,
  2026-11-30: the party comes into the cathedral, so floor 1 a cathedral floor above ground, the floors under it its
  basement, tombed up, with more in both layers "as this is the place where testers will spend the most time now", and a
  boss look that "has to change enough ... to suggest the shit gets real here, while still looking as it's in the same
  biome"; and a spooky in-lore name). The look follows the floor (floor 1, a boss floor, the rest), not the route
  cards: a map item's floor or a feature keeps the look of where it is. My calls, for Paweł's review: the name
  **Defiled Cathedral** (Hollow, Forsaken and Profaned were the others; defiled says something was done in it, and the
  town sign's line says what to do: "Purge what woke below"); above ground told by the glass (the night sky behind it,
  rain on it, far lightning showing its colours for an instant: light seen, not let in), not by moonlight; the
  defilement told by things (the saint pulled down, the tipped pew, the torn banner, claw marks, a dead on a pew), no
  blood; the crypt kept as approved and grown to twelve bays; the boss vault told by its palette (rust and old-blood
  stone, crimson breathing in the cracks) over the same bricks, iron and skulls. Rejected: one look for floors 1 to 5
  with props swapped (not enough of a change for the boss, and the nave above ground can't share the crypt's walls); the
  boss look on every 5th floor's whole walk only once the boss shows (the floor would change look mid-walk); a
  lightning flash lighting the nave (Paweł: no light comes in).
- **The front layer stays in a fight and turns see-through** (0.140.0, #214; Paweł, 2026-11-30: the battle swapped
  it for a fixed one "with the pillar set always in place on the far left. ... make it transparent ... a bit of 16 bit
  SEGA dithered transparency and real transparency"). A checkerboard mesh from the ordered dither (anchored to the
  layer) over a 45% blend: alone the mesh read as a screen door at this size, a blend alone as a modern alpha. My calls:
  see-through whenever the party stands (loot, a curio too), not only in a fight; eased over about a third of a
  second; its lights dimmed with it. Rejected: fading it out entirely (the place would jump); keeping the swap.
- **The floor's exit door opens onto vague darkness, a glow deep in it** (0.140.0 and 0.140.1, #213; Paweł,
  2026-11-30: "it shows the entrance to staircase going up and right now the idea is they are going DOWN ... show just
  darkness and light going out further in"; then, on 0.140.0's lit opening: "seems like a long corridor. The exit is
  always to the floor up or down, and have to be universal so the darkness needs to keep this vague"). A soft warm
  glow with no edge, at no telling height, breathing; its warmth out across the sill. Rejected: the stair going up;
  a small lit opening low in the dark with its gleam along a floor (0.140.0: it read as a long corridor). The way in
  keeps its stair (they came down it).
- **The party comes in by a door on every floor** (0.139.0, #211; Paweł, 2026-11-30: "we have the party going to the
  exit on each floor, but no entrance"; and #210: the first floor through the cathedral's big entrance). The floor
  stands still while they step out one by one, as the exit is a march on a stopped floor, then the walk. My calls, for
  Paweł's review: the door at the left edge with its wall running off it (a door in the back wall would put the party
  walking out toward you, against the side view), the front hero first, the timings (about 2.2 s a floor), the doors
  shutting as the walk begins, the great door already open on floor 1 (the town opened it). **Measured** (16 bot
  nights, `test/balance.py 16 good`, before -> after): see the CHANGELOG for 0.139.0. Rejected: a purely visual way in
  over the first second of the walk (the first pack is planted 1 s in and is in view a second later: no room), a camera
  that pans in from the door (it would move the party's places).

- **The skills' effects, remade; an icon for who did what** (0.127.0, #193; Paweł, 2026-11-29: "fire should be a bigger
  fire effect with particles, not just an orange circle; the heal should make the healed character flash for a split
  second and there should be more magic particles", and buffs and heals should show "the image of the skill icon, a
  bit bigger and more detailed than in the skill bar, going up and fading away, over the skill name"). Each effect is
  now layered and seeded (above). Two findings on the way: effect colours set between a ramp's steps (and the umber
  ramp, which tops out in beige, used for "orange") dithered into mush, so the effects now sit on exact palette
  steps; and a column of light drawn over a hero hid him, so shafts pass behind the heroes and the hero flashes.
  The icon is the bar's own (it has to read as the same skill), scaled twice with Scale2x and shaded rather than a new
  drawing: a first pass drew new medallion icons, which looked like other skills. Rejected: a 1.5x icon (pixel art
  does not scale by halves); icons for the damage skills too (the hit already says who); a tile behind the icon like
  the bar's (too heavy over the caster's head; a glow in his colour instead); covering the enemies in solid smoke for
  Smoke Bomb's whole duration (it would hide the fight: the burst is solid, the lingering puffs thin). The effects
  are drawn only, the rules' RNG untouched (the seeded sims are identical); headless Chrome draws a busy moment in
  about 23 ms a frame (20 before).

- **Taking a path: down the stair in the dark, the next floor fading in** (0.119.0, #181; Paweł, 2026-11-29). The
  sound went three rounds: 0.118.0 (#179: eight quick steps, a door, a harp: "too simple, lacks fidelity, the steps'
  weight, a medieval staircase's reverb"), 0.118.1 (#180: the same eight with weight and a stairwell: "too fast, all
  wrong; real steps, only 3 or 4: thump, thump. thump, door creak"), now: three heavy steps at a walking pace in the
  stair's ring (each a low-mid thump as the body lands, a real boot recording pitched down, the stone's knock, the
  heel's click, the sole scuffing a beat later, the knight's plate and mail), a pause before the third, then the latch
  and a real door's creak pitched down, opening in the same stair. And the next floor no longer appears the instant the
  card is clicked: the map fades to black, the screen stays dark while they go down, and the floor fades in as its door
  opens (a `descend` phase the sims run too: 1.62 s more per floor; 48 bot nights: depth 5.8 to 5.7, gold 231 to 222,
  stars 3.00). Rejected: the eight-step patter (it read as running, not walking down a stair); the harp on the door
  (not in Paweł's "thump, thump. thump, door creak"); the weight as sub-bass (it washed through the stair and small
  speakers lose it: it lives in the low mids); a dark beat with the dungeon still drawn under it (the fade is the beat).
- **A floor ends at its door** (0.117.0, #178; Paweł, 2026-11-29: the level scrolling stops, the party marches to the
  right end of the screen and through a visible door). The walk out used to just scroll on until the route map took
  over the battle area: nothing said the floor was over. Now the corridor ends in a wall with a door; the scroll stops
  and the party walks off the screen's right side through it, a beat that says "done, down we go". It is the game's
  logic (an `exit` phase the sims run), not only a picture: the route choice opens only once the last hero is through.
  Seeded bot nights (48, the good bot): depth 5.9 to 5.8, gold 225 to 231, stars 3.00, within the nights' spread (about
  1.5 s more per floor). Rejected: a door in the far back wall (the floor meets it at y 150, far behind the party's walk
  line at 196: they would have to walk into the picture; it would be tiny); a full side face down to the back wall
  (it reached x 292 when the door was placed: it would pop in); a walk-out cut short to pay for the march (the loot
  must still be walked over).

- **The loot goblin is a crypt goblin bent double under a sack too heavy for him, with a real voice** (0.116.0,
  #177; Paweł, 2026-11-29, on 0.115.0: visibly hunched under a bag way too heavy for him, because greed; lore-friendly;
  his sounds too low fidelity and simplistic, PS1-era, laughing when he escapes, disappointed when caught). The
  0.115.0 goblin ran upright with a sack beside him, a generic loot goblin (a crown, a gold tooth), and its voice was the
  old formant pad (sine harmonics under three peaks), so it sounded like a toy. Now the sack is bigger than he is and
  sits on his back, sinking him on every step, his head out under it; every lore tell is one the world already has (the
  tithe, the broken halo, wax seals, a saint's gilt halo, an angel's iron feather, the Gaoler's manacle, a Penitent's
  candle), none new. His voice is built like a real one (throat.py) and the three cues tell a story each (he staggers
  in; caught, he's crushed; free, he laughs). Rejected: a porter's strap across his forehead (at 40 px it read as a
  stick from his head to the sack); a candlestick in the sack (it read as a cross, which the world doesn't use); the
  sack in the Church's wine (a big dark red shape reads as danger); a recorded voice (none is in the project, and the
  bake stays code and CC0); 40 kbit/s for these three (it smears the coins).
- **The loot goblin joins the Age of Judgment** (0.115.0, #176; Paweł, 2026-11-29). Superseded in look and sound by
  0.116.0 above. It was the last prototype
  sprite in the crypt (a 12 px block figure) with the prototype's giggle. Now a tithe-thief of the crypts, drawn in
  code like everything else: a goblin under a sack of stolen gold bigger than itself, a shard of the broken halo for a
  crown, so it belongs to the world (gold, the tithe, the halo) and still reads at a glance as "the thing you click
  for loot". The sound goes through the same PS1 chain as every AOJ effect: feet on stone and a sack of coins say
  where it is before you look, a rough cackle says what it is. It keeps its job (a critter you catch, not an enemy)
  and its name. Rejected: keeping the old sprite until hand-made art (it was the one thing in the crypt that broke
  the look); a cute high giggle (too toy-like next to the crypt's sounds); making it an iron fallen like the enemies
  (it is not an enemy; it should look alive and greedy).

- **A curio's timed action needs your eyes; curios are rarer and never first** (0.113.0, #169, #170; Paweł,
  2026-11-28). Picking the lock had no risk: you could start it and hide in Excel and the chest still opened, so the
  slow quiet choice was free. Now looking away fails it, loses its reward and springs its trap (the chest's alarm
  brings a pack, a fight on autopilot while you are away; the Abbot keeps his tithe even when beaten), so the slow
  choice is a bet on her staying away for 8 s. And 1 or 2 curios on every battle floor made them furniture, often the
  first thing on a floor; now 30% of floors have one, after a fight, and a new game's first floor shows the chest.
  Seeded bot nights (8 seeds, the good bot): curio choices 11.5 to 3.75 a night, gold 271 to 229, rare or better in the
  bag 3.25 to 2.1 (curios were a loot source); depth, stars and wipes unchanged. Rejected:
  - Pausing the action while you are away (no risk, only slower) or only losing the reward (Paweł asked for another
    risk on top).
  - A trap that only costs HP for the chest: the alarm's pack is a fight you are not there for, the dread the blink is
    built on.
  - Counting a peek at her door as looking away: the game stays on the monitor; the rule is the game not in front.
  - A random curio on the first floor: the chest teaches the timed action's rule on the night it matters least.

- **Enemies crumble and leave a pile of iron bones** (0.106.0, #154; Paweł, 2026-11-28): an enemy at 0 HP just
  vanished. Now it breaks into chunks that fall and heap up, and its own pile (one per kind, the bosses and the Abbot
  their own, bigger) lies there and fades. Iron bones because the roster is iron (the angels' iron, the Church's
  smiths); each pile carries the figure's own pieces so it reads as who fell. Drawn behind the party, who walk over
  them. Rejected: a generic pile for all (Paweł asked for one per kind), the figure tipping over whole (they are
  constructs: they come apart), corpses that stay all floor (the corridor fills up; 9 s covers the fight and the walk
  on). Its sound came the same day (0.107.0, #155): each kind's own fall and each boss's own ([screen.md](screen.md),
  Audio; the first call, no sound because the RPG was chiptune, went with the chiptune).

- **The floor map reads like the world's** (0.103.0, #146, #147; Paweł, 2026-11-28): the cards show only what a floor
  has, named in the lore from it (a "Floor 4" told you nothing the subtitle didn't), the margin in the darkest ink,
  and its foot explains the corner's skulls and hourglass. The floor's number moved under the name in the margin (every
  card is the same floor). Rejected: random names (a card should keep its name while you look, and the name should
  say what is there), long names that push the icons off the card, black ink (the map's style is brown ink).
- **The curios drawn in code** (0.99, #131, the v2 redesign; aoj-world.md §4b): each curio is a figure in the world's
  lore (Church iron, the broken halo, crimson only for the angels' light, gold only for loot) at the characters'
  detail, with its states after each choice, instead of a prototype sprite that looked the same before and after. The
  look after a choice is kept on the corridor's curio (`done`, `out`), visual only, set where the outcome is already
  decided, so no random draw is added and the sims are unchanged. Effects (flames, smoke, sigils, the floor's ink) go
  after the outline pass, like the foes' candle flames: outlined, a flame or a wisp of smoke read as a black-ringed
  blob. The light dims over 2 s after the choice rather than at once, so the choice's moment shows lit. The cheese on
  the Supply Cart is umber's pale highs, not gold (gold is only for loot). Rejected: keeping the Px sprites with new
  colours (no states, no detail), and a separate sprite sheet per state (the curios are drawn the way the foes are).
- **The cast of 2026-11-27** (0.89, #107; decisions doc): the heroes are the friends' characters now, so they carry
  the friends' names for them: Dutch (the Knight, you; a nod to Paweł's film hero), Hixx (the Rogue, Mike's), Hudzor
  (the Mage, Billy's), Arkbishop (the Priest, Lance's). Every place a hero is named shows his class, so nobody has to
  learn four new names cold. Display names only: the ids, stats, skills, keys, colours and art are unchanged, and the
  old names are gone from the game. Rejected: renaming the ids (it would break saves and the art's keys), and a
  name-only party (the class is what tells you who tanks and who heals).

- **Pacing tuned to the 1.9 targets** (0.59, #52 1.9). Fights were a little long and the floors too safe: night-1 runs
  went to floor 6 to 9 and never wiped. Pack HP down (x1.25 from x1.4), pack attack up (x0.7 from x0.5), enemy
  attack growth up (1.15 a floor from 1.12). Measured with the good bot: fights 9 to 12 s, items every 3 to 5 s, the
  first legendary on night 1; night-1 runs now end on floors 5 to 10, often wiping (the floor-5 Ogre is a wall now,
  the floor-10 Warlock wipes a careful party 6 times in 30). The target of runs ending on floors 3 to 5 is not met:
  the bot reacts instantly and never looks away from a fight it can see, so a player should stop earlier; pushing
  enemies harder for the bot would make night 2 and later a wall. Rejected for now: a steeper curve (waits for the
  playtest, with longer floors as Paweł expects, #80).

- **A night's end and the run** (0.57, #52 1.4; Paweł, 2026-11-24): going further in the RPG always carries a risk;
  short runs give less, long risky ones more. So your choice banks (Sleep) and a forced end loses the unbanked run
  (dawn, unplugged, a night's scheduled end), with a warning before each. Unplugged keeps its old cost on top (the
  cheaper half of what is left in the bag, handoff 3.1). Rejected: everything banks (0.53 to 0.56: Sleep was a free
  portal, so the last run of the night carried no risk, just when real life is most dangerous); only the portal banks
  (every night would end "portal, then Sleep", a chore rather than a choice); the run waits for the next night (it
  clashes with each night opening in town and one dungeon a night, #3).
- **Positions, not ranks** (0.90.1, #110; Paweł: "rank" made no sense for the order in the formation): every
  tooltip, cast, feed line and the code say position (Position 1 is the front; "Hook · position 4", "Home positions 2
  to 4"). Rejected: "slot" (the gear and the skill wells already have slots). The Q4 job ladder keeps its own
  "rank" (a title, saved).
- **Marching order** (0.56, #52 1.6; Paweł approved the mockups on 2026-11-20). A hero's position is his place in the
  party list, so the picture, the skill bar and the rules read one order. Rejected: a position field per hero (two
  orders to keep in step). **EXECUTE names a position, not a hero:** whoever stands there when it lands takes it, so a
  swap is an answer, as in Darkest Dungeon (following the hero would make the swap pointless). **A swap costs 1 s
  without acting** for both heroes (and everyone a Hook or Shove moves), so fixing the line is a choice in a fight,
  not a free click. The breakers act on a schedule (2nd action, then every 4th) after a 1 s cast that names the position,
  so you can see it coming; rejected: a random chance per action (unreadable). Night 1 now starts Knight, Healer,
  Mage: the Mage's home positions are 3 to 4. Arkbishop's blessing works in the whole dungeon, walks included (between
  fights is where regeneration matters, and it eases the Blood pact for his neighbours).
- **The rogue from night 1** (0.87, #96; Paweł after the first playtest: three heroes on Monday read as one missing).
  He joined on Tuesday (0.56 to 0.86, #56) so each night added one thing; Tuesday still has chat visits, the headset,
  Tiredness, the night past 01:00 and lean in, so it lost little. Monday with four (12 nights each, good bot): depth
  5.7 to 6.0, wipes 0.25 to 0; the idle bot is still caught (2.4 a night). Rejected: keeping him for Tuesday with a
  bigger entrance. A save that lacks him gets him at the party's lowest level: at level 1 he would be dead weight on
  the deeper floors. Two skills and Heist (Pickpocket was dropped with the other second unlocks, decisions 2026-11-20).
  Since the v2 redesign (#130) the Penitent and the Gravedigger have their own figures.

- **The RPG plays it straight** (0.43, #44): plain fantasy names (WoW and D&D tropes) for the party, enemies,
  bosses, skills, items, curios, the town (Ravenhold) and the dungeon (Shadow Crypt), so the real-life half
  carries the jokes and the contrast does the work. The first roster was a debt joke (Debt Skeleton, the
  Auditor, Junk Mail, the Bailiff's FINAL NOTICE, the Landlord's EVICTION); it read as one more joke on a
  screen already full of them, and the long names cost reading time mid-fight. Names are one or two words;
  boss moves are one word in capitals (SMASH, SUMMON / EMPOWER, EXECUTE). Mechanics did not change.
  Rejected: keeping the jokes in flavour text only (the names are what you read); renaming the ids too
  (breaks saves and tests for no player gain). The party chat keeps its gamer banter: that is the friends
  talking, not the game.
- **Party skills between fights** (0.93, #122; Paweł: buffs and heals should work between battles). Only the skills
  that help the party: an attack between fights has nothing to hit, and Taunt or Smoke Bomb nothing to hold. Their
  cooldowns had only run in fights; that would have left Mend on cooldown at most fight ends (10 s against 9 s fights),
  so the feature would rarely work, and they now run on the walk too. Measured (32 good-bot nights; the bot now heals
  between fights, Mend under 70% HP and Miracle when someone is down): depth 6.0 / 6.0, wipes 0.22 / 0.16, Noise 67 /
  74 (more casts, more Noise: the price). Rejected: every skill between fights (nothing to hit), cooldowns frozen on
  the walk (the heal is rarely ready), the ultimates charging on the walk (they are the fight's reward), and casting on
  the floor map (the party isn't on screen).
- **Instant skills stay instant** (decided in the balance pass, 0.40, #2): with no global cooldown the bot
  reaches floor 9 to 10 by 01:00, which is the depth a normal night is tuned for; the noise from skill spam is
  already priced (`NOISE_ABILITY` 3.5, loud multi-hit skills once per cast) and wakes her 1 to 2 times a
  night. Rejected: longer cooldowns (the party would feel slow on the screen you are risking it all for) and
  more Noise per skill (the bed phase would end in a wake-up every time).

- **Run blessings replace the short curio buffs** (0.54, #52 1.5b). A buff that ran out in 30 to 60 s was decided by
  the clock, not by the run; a blessing that lasts the run and has a real cost makes the curio a bet on how far this
  run goes. The green flame's can offering and the potion cart's "Pay" are gone (the bargain and "Leave it" only).
- **Packs, runs and banking** (0.53, #52 1.3 and 1.4). Encounters are packs of six on screen with the rest waiting,
  so a fight reads as a mob; drops come per kill where the enemy fell, and the walk picks them up (the loot pause is
  gone). The corpse run is gone: a wipe now costs the run's unbanked loot, which makes the town portal a choice
  (bank now, or push for the next floor). The unbanked count sits on the town portal plate,
  not as a fourth corner line: on the grid there is no room under Flow above the plate, and the portal is what
  banks it (Paweł kept it there, 2026-11-24, with the plate widened: at 54 px "bank 12 · 1240 g" spilled over
  its edges and the gradient's dither ran under the second line; the trip's 15 min moves to the tooltip while
  the run holds something). Position targeting (melee on positions 1 and 2) came early with the packs: six attackers hitting at random wiped
  the back row.
- **Real-time combat, three slots, ultimates on charge** (0.51, #52 1.2). The ATB turns were already timers; now
  each unit attacks on `BASE_ATTACK_SEC` × 10 / speed, about 2.8x the old pace, and turn counts are seconds. The
  third skill (Rally, Storm, Revive) is gone: the skill bar has no room for four wells (decisions 2026-11-20), and
  each ultimate covers the dropped skill's ground (Last Stand Rally's, Cataclysm Storm's, Miracle Revive's). The
  reckless autopilot is gone too: away now simply means no skills, so watching is what pays. Rejected: keeping the
  autopilot penalties on top (with no skills away was already punishing; 40 s on Excel during a boss still wipes).
  Item growth compounds only for attack, HP and armor; speed, crit and luck stay linear (percentages would run
  away). Until the trees (#53) the ultimates need only their charge.
- **Instant skills, no GCD** (0.13). Waiting for the hero's turn felt unresponsive. Side effect: the bot
  reaches about floor 10 by bedtime (was 5 to 7) and skill spam can wake her. Open: #2.
- **Tooltips over a manual** (0.19): the RPG is half of a split-attention game, so skills are taught at the
  point of use (hover, and the pulsing answers during a wind-up) rather than in a help screen.
- **No auto-attack button.** It was always on, so the button was noise. Keys start at 1 / Q / A.
- **Knight in front with the torch**, so the light leads the party, and the front hero picks up the loot.
- **The front hero walks over the loot** (0.87, #95; Paweł after the first playtest; replaced in 0.123.0, #189: the
  loot is picked up by hand, see [loot.md](loot.md)). From 0.53 a looter (the rogue, or
  the Knight on night 1) ran ahead of his place to each drop and back; it read as the Knight breaking ranks after every
  fight. Now the drops scroll in with the floor and the first standing hero picks up what reaches his feet; after the
  floor's last fight the party still walks forward, out of the floor, over the drops. Rejected: a pickup pause, and
  the drops flying to the bag on their own (nobody walks over anything).
- **Packs stand in the corridor** (0.92, #118; Paweł): they used to pop into their positions the moment the walk
  ended, and newcomers popped in 50 px right of their slot. Now the party walks up to a pack that stands waiting, it
  shows a "!" when it comes into view (it has seen the party), and newcomers run in from off the right edge. The walk
  is as long as before (1 s, then about 3 s of approach), so the night's pace and the balance barely move. Rejected:
  the pack walking towards the party (they wait for you; the walk is yours), the "!" on each enemy as it comes into
  view (the pack sees the party at once), keeping the HP bars on the way in (full bars are noise next to the "!"), and
  a longer approach (it adds up over three fights a floor). **The "!" is red and gone in half a second** (0.92.2, #120;
  Paweł on 0.92.0): first it was gold and stayed until the fight, which shouted; it only has to say they noticed you.
- **Curios stand in the corridor** (0.87, #99; Paweł after the first playtest): they used to pop up halfway through
  the walk and vanish after the choice. Walking up to one and past it costs about 4 s a curio; the hurry pace on the
  way past keeps it short. Rejected: starting the next fight while it is still behind the party (it would stand
  frozen at the left edge for the whole fight).
- **Floor choice on a map** instead of a list in the right panel: the choice reads as a route.
- **The whole descent on parchment** (0.44, #48; replaced by the route choice in 0.55): the old node map showed only the next row, upward, so it
  never felt like going down and forgot where you had been. Rows of five ending in the boss match the
  checkpoint rhythm, and a serpentine fits four levels (20 floors) on the monitor. Map choices moved to cards
  under the map, so branches never collide with rooms. Rejected: one row per floor with scrolling (only six
  floors visible); keeping the choices as nodes on the map (they crossed the stairs).
- **Reckless, not just slower** (#15): leaving the game has to be dangerous, or Excel is free and the stealth
  layer has no teeth. Rejected: pausing loot or resetting Flow while away (no danger, the player just waits).
  Random targeting was chosen over flat damage boosts because it reads as "nobody is tanking".
- **Bosses should make you sweat, not wipe you** (0.18). Stat buffs alone turn into random wipes, so the
  pressure comes from a telegraphed attack you can answer. The brace rule exists because Bash's cooldown
  fits between wind-ups: without it one button answered everything. Measured with `test/autopilot.ts`
  (lowest party HP during the fight, which matters because a boss kill levels the party up and heals it):
  floor-10 boss, a player using skills on cooldown dips to ~49% with some close calls and no wipes;
  a player who saves Taunt and Ward only for the wind-up wipes about half the time; 40 s on Excel always wipes.
  The floor-5 boss is milder (~66 to 70%); RPG depth (#27) will give floors 5/10/15 their own bosses.
  Ogre history: 700/16 → 850/24 (0.15) → 1100/28 (0.18) → 1700/28 (0.23, the full kit halved kill times).
- **Curios cost real life, not RPG resources** (0.26): every choice spends Noise, standing still, a real can
  or gold, so the RPG's third verb is a stealth decision too. Out on purpose, so it does not become a pocket
  Darkest Dungeon: no hero stress, no torch meter, no provisions. Curios are a garnish on the walk, not a
  system to manage. Measured (10 good-bot nights each): taking the quiet choice, 4.6 visits, 1.1 wakes,
  average Noise 27 (before curios: 5.0, 2.2, 29; the quiet stops are quiet time); taking the loud choice every
  time, 5.8 visits, 3.1 wakes, Noise 44.
  - The away party acting on a curio (half the time) keeps the reckless autopilot a character, and makes
    "away" cost something even on a walk. Rejected: curios pausing until you come back (walking away from
    the keyboard would be free).
  - The sneak fails on alt-tab, so a troll and her steps at the same time is a real choice.
  - Rejected alternatives for the third verb: standing orders for the autopilot, a Loop Hero floor deck, a
    torch light meter, pull control, raid marks, loot council, playing only the knight.
- **Each new enemy asks one question** (0.24): heal (focus it), shield (Bash), swarm (area damage). Plain stat
  variants were rejected: they make fights longer without asking for a different button. The answers lean on
  skills, so a pack with a shield or a swarm is worse while you are away (floor 8, 40 s away: 4/12 wipes,
  was 2/15).
- **A boss per checkpoint, each with its own move** (0.24): the Ogre teaches "answer the cast bar", the
  Warlock "kill the adds first", the Black Knight "break the shield, then survive the targeted hit". Bash's
  roles change per boss (interrupt, add killer, shield breaker), so the same button is a new decision.
  - The Warlock's first version only called a friend into a free slot, so killing the friend caused the next
    summon and leaving it alive was better. Empowering a living friend fixed the incentive.
  - Measured with `test/autopilot.ts` (lowest party HP, careful / skill spam): floor 5 Ogre 69% / 67%;
    floor 10 Warlock 52% / 62% with 1 to 3 wipes in 12; floor 15 Black Knight 60% / 55%, about 60 s.
    40 s on Excel wipes on all three. Shark at attack 32 wiped 3 to 4 in 10 (too punishing); at 24, 67 to 72%.
- **The route choice** (0.55, #52 1.5; Paweł approved the mockups on 2026-11-20): a path is a floor with at most one
  feature and one condition, every condition pays, and the card shows only names and skulls, the full text in the
  margin on hover (the descriptions stayed hidden until hover since 0.24; at 2 to 3 cards the names fit).
  Away takes the **safest** path, not the riskiest: being away already costs the skills, a second punishment on the
  map made leaving feel like a trap. The away time adds up across glances, or a glance every 4 s would stall the
  party forever. A map card is never taken for you (it spends an item). A feature replaces a random curio instead
  of adding one, so floors don't get longer. The map draws only the run so far (four floors), since runs start at
  checkpoints. Rejected: the whole descent on parchment from 0.44 (#48: four levels in a serpentine; it read well
  but the run is now the unit, and the cards needed the space); a full Slay the Spire branching map several floors
  ahead (too much to read between alt-tabs); conditions that only cost (nobody would pick them).
- **Marks reward order, not speed** (0.23): two skills that are fine alone are better in sequence, so the
  player has a reason to look at the fight between alt-tabs. Judged pays off only on skill hits: when it
  also healed off auto attacks, the party healed itself while you sat on Excel and the reckless autopilot
  lost its teeth (floor 8, 40 s away: 0 wipes and 44% HP, back to 2/15 wipes and 22% after the change).
  Rejected: a combo meter (one more bar to watch), marks from auto attacks other than Smite (passive, no
  decision).
- **Noise per cast went from 4 to 3.5** with the third skill (0.23): a bot casting everything on cooldown
  drew 5.9 visits and 3.6 wakes a night at 4, against 4.5 and 2.0 before the kit; at 3.5 it is 3.8 and 1.3
  with the same average Noise (26). The design wants few visits and real dread, not more of them.
- **No permadeath.** Progress is never wiped (pillar 4); a wipe costs the run's unbanked loot and the walk back
  to town, never what was banked.
- Rejected: a 12-slot bag inside the battle UI and drag-to-equip mid-fight as the main loop. Equipping
  happens in the side panel, with the fight in view and at full speed (#49).

## Planned

- **Away-from-PC dangers** (ideas, #24): Need/Greed rolls on rare+ drops (away = auto-pass, "xX_Ninja_Xx
  won [Legendary]"), a ready check before
  bosses, a Party Patience meter that vote-kicks you at 100.

- Ultimates (slot 4) for later nights. Not scheduled.
- Combo floors: [synergy.md](synergy.md).
- One dungeon type and mechanic per night: [campaign.md](campaign.md), #3.
- Balance of instant skills: #2.
