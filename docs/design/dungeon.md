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
**They talk** (#248, #249; [party-voices.md](party-voices.md)): the three friends say lines in bubbles over their heroes,
one at a time (Dutch never), with name tags over every hero between fights (Dutch's since #374), and idle like players at a stop (cosmetic: Hudzor
hops, Hixx crouches over the fallen, Arkbishop sits, all hop after a boss).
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

**Floors** (#52, 1.3). Endless. **A floor is a corridor of rooms** (#453, 0.325.0; `claude/loot-night-floor-rooms.md` §1; Paweł
2026-12-14 13:50 and 14:34: floors get longer by act and have a shape; Darkest Dungeon's going deeper), walked left to right, then
the door. A fight room is one encounter; a stop is one thing on the walk after a fight (never before the first). Fights a floor by
act (`FLOOR_FIGHTS` [3, 4, 5]: the Shadow Crypt, the Ossuary, the Iron Saint), each floor `FLOOR_FIGHTS_SPREAD` 1 more or fewer at
random, never under 2. Room types, all existing content: **pack**; **elite** (the Elite Pack's harder pack, one at most, never
first, `ROOM_ELITE_CHANCE` 0.35); **curio** (the curio rule moved here: one at most, `CURIO_FLOOR_CHANCE` of floors); **chest** (the
locked chest, `ROOM_CHEST_CHANCE` 0.15); **goblin** (the loot goblin runs through, `ROOM_GOBLIN_CHANCE` 0.1). A path card's feature
(the Elite Pack, a curio, the Locked Chest) is one of its rooms; the Goblin Den's floor keeps a goblin after every fight. The save's
first floor is three packs and its locked chest after the first (as before). Every `CHECKPOINT_EVERY` (5th) floor is a boss floor:
pack, pack, the boss (`BATTLES_PER_FLOOR` 3; a curio may stand between, nothing else). The corner's second line shows the rooms as
pips (screen.md). Rejected (Paweł 14:34): the torch as a rule, side rooms, holding the party between rooms, scouting.
**The dark by depth** (#456, look only): toward each act's boss the room's background darkens (`DARK_STEPS`, `DARK_VIGNETTE` by
the floor's place in its act); the characters, the loot and every label stay at full light; the next act starts light.
**Flee** (#454, `claude/loot-night-floor-rooms.md` §3; `systems/flee.ts`, drawn by `render/page/flee.js`): the FLEE plate under the
corner (dimmed in a boss fight: "Not while the boss stands."; not on the floor map, where the portal does it) opens its window (the RPG
holds under it; nothing answers in its first `FLEE_GUARD_SEC`; a click outside and Esc are STAY): this floor's finds as bag cells in
their crimson ring and this floor's gold, what comes home, STAY and FLEE, and with a Halo Shard a third button. FLEE: the party runs off
the left edge (`FLEE_RUN_PACE`), the battle area dithers to dark (`FLEE_RUN_SEC`), then the town fades in (`FLEE_FADE_IN_SEC`) and the
run end card as on a bank. At the dark: what was picked up on this floor (items in the bag, and gold since the floor began) is left
behind (what the heroes wear comes home, as on a wipe, #504), the rest banked, Souls kept, a portal trip's time. In the grace period (before the Gaoler's first kill) nothing is lost. The
bag's unbanked ring is crimson on this floor's finds, bone on earlier floors'; the item card says "Found on this floor. Left behind if
you flee." The good bot flees after a fight with a hero under 30%, the next room an elite or two or more rooms left, and 2 or fewer of
this floor's finds; it crushes a shard instead when it has one (that rule has not fired since 0.358.0: #532).
**FLEE lights gold when a fight turns** (K4 #531, of #377; `claude/loot-night-knight-cliff.md` §R4, my call for Paweł's review): in a
normal fight (never a boss fight, where the plate is dimmed anyway), the first time a hero starts Hanging on or is downed, the plate's face
turns gold with a pale top line and the label in void (the PICK plate's look: gold is what you can tap now), with one blink as it lights
(`FLEE_LIT_BLINK`: gold, stone, gold), then steady until the fight ends (won, a wipe or a flee); the grace period included. No sound, no
new words, the tooltip unchanged, no step: the moment test holds, the hurt hero is on screen with the plate. Flee's rule, window and cost
are unchanged. The good bot flees then if the pack still holds more than half its total HP (`packHpLeft` in `test/sim.ts`; NOTURNFLEE=1 turns
it off); the greedy, no-skill and idle bots never. Why (§R, 2026-12-21): at the first fall the enemies still hold 88% of their HP; the first
fall is the first thing on screen that shows a fight already lost, so the answer is a readable moment and a way out, not a save.
Parked: a read before a fight that marks packs the party can't beat (only if the playtest's C6 fails).
**The Halo Shard** (#455, §4; `systems/shard.ts`): a bag entry of its own (the rare frame, a placeholder broken arc). From Tuesday a won
fight drops one `SHARD_DROP` of the time (`SHARD_DROP_BIG` times that after an elite or a boss), never a third held (`SHARD_MAX`,
the bag and the floor). Crushed from the Flee window (a right-click on it in the dungeon opens that window): the town portal's whole
sequence from mid-floor, everything banked. In town it does nothing. Its music is the Vault (#246, [screen.md](screen.md), Audio): it starts at the "boss waits below" map, a stem joins as each
fight is cleared, and the boss's pack waiting in the corridor brings the drop, then Judgment.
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
(`STEP_IN_SEC`, 0.6 s, running in from off the right edge). A pack member has `PACK_HP_MULT` (3.4) of a lone enemy's HP and
`PACK_ATK_MULT` (1.0) of its attack (tuned in 0.59, #52 1.9: the good bot's fights take 9 to 12 s against the 8 to 12 s
target, and its night-1 runs end on floors 5 to 10, the floor-5 boss now a real wall).
Enemies compound per floor (1.2); levels add `HERO_LEVEL_SCALE` (+4%) and the gear has to keep up
([loot.md](loot.md), #49). **Who they hit:** Taunt takes everything (everything hits the Knight, wherever he
stands), and while it's up he takes `TAUNT_DR` (20%) less from their normal hits (0.287.0, #377; Paweł's pick: a taunted SMASH or
EXECUTE keeps its own share, `BOSS_SLAM_TAUNT_PCT`; it stacks with Hold the Line's armour). Rejected: a reduction of
40% or more (it made floors 1 to 4 much easier for a player who uses Taunt). Otherwise melee hits the front living hero (70%) or the next, the Confessor hits positions 3 and 4, the flyers (Ironwings and Vigils) hit anyone
(positions: the marching order below). **They spread after a fall** (K1 #528, of #377; Paweł 2026-12-20, `claude/loot-night-knight-cliff.md` §1, §R1):
for `SPREAD_SEC` (4 s) after any hero is downed or starts Hanging on (below), a normal melee hit picks among all the living heroes with equal
weight instead of 70/30 on the front two; a second fall restarts the window, it never stacks. Taunt still wins (it is checked first);
the casters and the flyers keep their own picks; the five heavy moves (Smash, EXECUTE, the Abbot's hit, Shove, Hook) never spread.
The party sees nothing new: it just doesn't fall like dominoes. Kept as a switch: `SPREAD_FIRST_TWO` (the window picks 50/50 on the front
two only). Rejected: a chance per hit to miss the hurt hero; invulnerable time after a fall (both easing he can't see, and neither reads). Monday's dungeon is the Shadow Crypt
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
drives his spade for the last 0.5 s of Shove's wind-up.
**Heavy hits read** (#375, view only; spec `claude/loot-night-hits-and-knight.md`, Batch A): Smash, EXECUTE, Hook and Shove show
before the hit who they will hit, and on the hit who took it and how hard. **Before:** a crimson ring at each target's feet, a floor
decal drawn after the compose on floor pixels only (no character's tag), so every character stands over it; it pulses, faster as the
bar fills (`HEAVY.ringHz` 2 to 8 a second). Smash rings every hero, joined by a thin crimson line along the floor; EXECUTE the hero in
its named position (the rule's own fallback if he is down or out on a Backstab); Shove position 1; Hook the last position. The rings
are the rule's truth at the bar's end: Taunt slides Smash's and EXECUTE's onto Dutch only if Taunt will still be up then; they turn the
Ward's gold only if Ward will still be up then; Hook and Shove ignore both (so do their rings). **On the hit**, each hero hit: his
crimson flash held `HEAVY.flashSec` 0.12 s, a 2 px recoil away from the enemy over 0.25 s, his HP bar keeping the lost chunk pale for
0.4 s, then draining over 0.3 s (the crimson `-N!` floats were already there); the battle area shakes in whole grid px (3 for a
party-wide hit, 2 for one hero, decaying over 0.3 s) and holds the impact frame 0.07 s (the battle's own clock stops; the rules run on);
dust kicked along the floor at his feet. **Answered** (Taunt took it, Ward softened it): recoil and shake 1 px, no hit-stop, and the
answer flares (the Ward's gold ring, a steel glint round Dutch). Hook and Shove do no damage: the ring, the dust and a 2 px shake. **A
Bash that interrupts Smash:** see Bash's feel below. Sound: `rpg_heavy` (a deep thud, the AOJ
synth) under Smash's and EXECUTE's own landing cues, muted with the game in Excel. The browser's reduced-motion setting turns off the
shake and the hit-stop (the game has no motion setting of its own). The Abbot has no telegraphed move (his hits are normal hits), so
nothing marks him.
**Bash's feel (B2 #493, rebuilt #558; spec `claude/loot-night-bash-juice.md`; numbers `BASH_FX`).** Drawn only, from the press: the
rules hit at once, the picture lands `contactSec` 0.12 s later. One press must read as a shield driven into someone, from across the
room, and the shield reaches the target every time. Press: the slot's flash as every skill's (#192; no press hit-stop of its own).
**Wind-up** 0.05 s: Dutch 5 px back, coiled, the shield up. **Charge:** all the way to the target, whoever it is and wherever Dutch
stands in line (the shield's face ends 3 px inside its near edge), leaning 8 px into it, with two after-images and pale streaks from
where he stood; in front of the back lane, behind the front lane, in front of his friends; his HP bar and his shadow go with him. At a
flyer (Ironwing, Vigil, Cherubs) he leaps, so the shield meets it in the air, and is down again 0.16 s after the hold; the floor stays
whole. Until the contact the target keeps its HP, its wind-up bar and its tags, and its number and STAGGERED wait. So do those of the
others the same Bash strikes (Cleaving Bash, Shield Throw, Halo-Breaker): he charges the first, they flash at the contact. An enemy it
kills stands until the end of the freeze, then crumbles; its fall is heard from the contact. **Contact:** the battle's clock freezes
0.10 s (0.15 on a boss) and the room behind drops dark; a ragged burst in moon and pale steel with a void rim, 27 px (38 on a boss), at
the shield's face; the target flashes white for 0.03 s only, so the burst reads against it; the number is in the big face. **After:** a
bow of force through him, a dust ring on the floor, sparks with tails, chips of stone that bounce once, the flagstones cracked for
1.5 s, a skid; he is thrown 12 px back (9 on a boss), bent back, then sways while Staggered; the shake is 5 px over 0.32 s (7 px over
0.5 s on a boss), whole px; the bar keeps the lost chunk pale 0.4 s, then drains 0.3 s. Steel, moon and umber, never gold.
**Breaking a wind-up:** the skill shows its answer state as built; in the frozen frame the bar has a moon crack at its fill line and the
cast's name turns moon; then the bar breaks into 3 px shards that fly and fall, and the name's letters fall, both fading through the
dither over 0.6 s; the floor rings collapse over 0.12 s; the boss stumbles 9 px back (held 1.4 s, then eased); the Gaoler's ball flies
off the whirl, bounces once and lands just short of its resting place (umber dust), and he drags it back at 2.4 s. Sound (AOJ chain):
`rpg_bash` is built from recordings only (#563, Paweł 2026-12-22: the synthesised one "sounds fake"): his cloak as he goes in, then at 0.12 s an iron plate,
a slammed door, a struck wooden box, a hammer on iron stopped by the hand (never a ring), a drum with its bottom off, his leather and mail behind it, the
chips. The wood and his body lead and the iron sits back (#565, Paweł's pick over an even mix and an ironier one). Three takes, never the same twice running. CC0: Kenney and the Versilian Community Sample Library (`tools/sfx/vcsl/`). Most of it lies where every
speaker plays (#562: the deep version, 53% under 250 Hz, was barely heard). It lands past the game's glue compressor (`aojHit`, still inside the game's window, so Excel in front shuts it),
and from the press the fight and its music fall to `BASH_SND.gap` 0.3 until 0.14 s after the contact, then come back over 0.4 s. In the game's mix it
stands about 9 dB over a sword blow (`test/scripts/bashsound.py`, which fails under 7). A crit's crunch and a broken shield sound at the contact too;
`rpg_interrupt` a deep anvil clang and shard ticks at 0.12 s and the ball's thud about 0.9 s later; the wind-up's sound cuts off at the
contact. Reduced motion: no freeze, no shake, no dark. Placeholder icon: a heater shield driven up through the red arc on the knight's
steel tile. **Why rebuilt:** the first build copied the mock's pixel numbers, but the mock's Dutch was about 23 px tall and the game's is
about 65, so everything landed at a third of its size and the shield stopped 13 px short of a front enemy, 100 px short of a boss
(Paweł, 2026-12-22: "nothing is happening"). If it tires over a night, the shake and the burst's size are the first two to lower. **The words over
him** (#559, Paweł 2026-12-22): a mark's word (STAGGERED, and since #564 CHILLED, JUDGED and TAUNTED) is said once, by the tag that stays (the floating word only when two other tags keep it out). The number, and
SHIELD BROKEN! over it, fly above the tags; on a boss whose bar hangs too high for that, and on a flyer, they fly under the bar. Tags are drawn over
every bar, so a neighbour's bar never cuts one. Two struck enemies 40 px apart still overlap their tags by a few px.
Their lights: each Penitent's candle and the Bellringer's and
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
| Confessor | floor 2 | Heals the most hurt friend under `AUDITOR_HEAL_BELOW` (75%) for `AUDITOR_HEAL` (40%) of his own max HP instead of attacking | Frost goes for him first; the mage's auto Bolt picks the weakest, often him |
| Guardian | floor 3 | Shielded: takes `SHIELD_TAKEN` (25%) damage until a Bash breaks the shield | Bash (it goes for a shield before the front enemy), then burst |
| Cherubs | floor 4 | A swarm of 5 cherubs; each single hit takes one at most, and every cherub bites when it attacks | Fire and Cataclysm hit every cherub; Taunt soaks the bites |

| Penitent | floor `LINE_BREAK_FROM` (6) | Hook (marching order below) | Drag the hooked hero back, or kill it during the 1 s wind-up |
| Gravedigger | floor 6 | Shove (marching order below) | Drag the front hero back |

Skill targeting: the front enemy is the one standing nearest: the front row first, then the row behind it, then the place at the back (`frontToBack`, #545;
never the order the pack was rolled). Bash goes for a winding-up boss, then a shield, then the front enemy; Frost goes for a
healer, then the front enemy; Backstab goes for the most wounded Staggered enemy, else the most wounded (its HP share),
anywhere in the pack, a tie to the one furthest back (one still stepping in only if there's no other).

**Backstab** (#228): Hixx leaves the line and comes back. He keeps his place in the marching order (a Hook or a Shove
while he's out moves the place he comes back to); while he's out nobody can target him (blows, SMASH, EXECUTE) and he
doesn't auto-attack or autocast. The timeline from the cast (`BS_*`): the tell to 0.10 s (an ember bracket on the
target, his eyes flare, he sinks 1 px), the vanish (smoke, a dither-out, a plum afterimage fading 0.3 s, a shadow
streak along the walk line under everyone), he appears behind the target at 0.18, mirrored to face it, drawn over the
front layer and the target; the thrust at 0.22 and a reverse slash at 0.38, power 2 each, both always crits (x2 on a
Staggered target, which spends the mark); a normal enemy left under `BS_EXEC` (25%) of its HP dies (the execute: two
frames of a void silhouette on a crimson flash, then it crumbles; never an elite, a boss, the Abbot or a swarm); back
from 0.55, in the line at 0.70. A kill gives back half the cooldown, once a cast. If the target dies before he gets
there he goes for the next by the same rule; with nobody left he comes back and the whole cooldown is given back. A
fight isn't won until he's back. Cooldown 10 s. Autocast uses the same rules; between fights it stays dimmed (it needs
an enemy). Its name shows over where he appears, with no icon. Its sounds (vanish, appear, two stabs, the second
heavier, the execute) go through the AOJ chain 3 to 5 dB over the blows. `python3 test/backstab.py` (stills and the
rules in the page), `python3 test/scripts/backstabvideo.py` (a review video with sound).

**Bosses** rotate per checkpoint floor: floor 5 the Gaoler, 10 the Bellringer, 15 the Inquisitor, then around
again with floor scaling. Each has its own telegraphed move: a cast bar at the top centre and the skills
that answer it pulsing red. The floor map names the boss in the margin note of the boss floor's path.
A boss can carry its own HP and attack factor on top of the floor scaling (`BOSS_TUNE`, 0.361.0): the Bellringer is at 85% of both
(Paweł, 2026-12-20; measured in the 0.365.0 CHANGELOG entry).

| Boss (HP / attack at floor 1 scale) | Move | Answer |
|---|---|---|
| The Gaoler (fixed: HP = `GAOLER_REF_PARTY_DPS` x `GAOLER_KILL_SEC`, see SMASH below) | SMASH on a clock: first at `SMASH_FIRST_SEC` (8 s), then every `SMASH_GAP_SEC` (9 s); each costs every hero `SMASH_PCT` of a prepared hero's max HP, and from the third each is `CHAIN_STEP` heavier than the last | Bash interrupts (then he braces), Ward halves, Taunt pulls it onto the knight |
| The Bellringer (1700 / 28) | Every `LOAN_EVERY` (3rd) action, a 2 s SUMMON: a friend (a Confessor or Cherubs) joins; a friend still standing is EMPOWERed instead: full HP, x`LOAN_REFI` (1.3) attack | Kill the friend before the next summon: Fire, Cataclysm, Frost on the Confessor |
| The Inquisitor (1600 / 26) | Starts behind a shield. Every `EVICT_EVERY` (3rd) action, a 3 s EXECUTE on the position of the most hurt hero ("Execute · position 4"): whoever stands in that position when it lands loses `EVICT_PCT` (90%) of max HP. Afterwards the shield comes back | Taunt (the knight takes 55% instead), Ward halves, swap a sturdier hero into that position, Last Stand or Miracle after; Bash the shield off again |

Every boss but the Gaoler has `BOSS_HP_MULT` (14) times the floor formula's HP (C8, #279: a boss fight takes 40 to 70 s; the Gaoler's is fixed below). The pack's walk to a fight is `PACK_PLANT_SEC` 0.5 s plus the entry at `PACK_PACE` 150 (C2). A fight an encounter takes 8 to 12 s (C1); the edge is narrow: `PACK_HP_MULT` 3.7 sent the good bot into a wall of wipes at floor 6, 3.4 gives 7 to 8 s.

**Boss big attack: SMASH** (the Gaoler, a real first boss, #255). He is not the floor formula's enemy. His HP is fixed:
`GAOLER_REF_PARTY_DPS` (332, the sustained damage on him of the prepared bot, measured by `test/gaoler.ts MEASURE=1`) x
`GAOLER_KILL_SEC` (42), so a prepared party kills him in about 42 s, and a party with worse gear takes longer and meets
more Smashes. His Smash runs on a **clock**, not on his actions: the first cast `SMASH_FIRST_SEC` (8 s) into the fight, then
one every `SMASH_GAP_SEC` (9 s), cast to cast. Each is a boss cast bar at the top centre (MMO raid style, outside the camera)
that fills over `BOSS_WINDUP_SEC` (3 s) with a low rising sound you can hear from Excel, then every hero loses
`SMASH_PCT` (10%) of a *prepared* hero's max HP (`GAOLER_REF_HERO_HP`, one number per class, so a thin party takes a bigger
share of what it has). Smash never used armor and still does not. Smash #1 and #2 never kill a full-HP hero. From the third
Smash on, each one is `CHAIN_STEP` (0.35) heavier than the one before (x1, x1, x1.35, x1.7 ...), and the chain **never resets** in
the fight, answered or not: a long fight ends in a chain nobody survives. The boss shows a **CHAIN** tag and "Smash x3" on
its cast bar from the third on, so the player sees it growing. Three answers, one per hero:
- **Bash** (knight, skill slot 1, key 1) interrupts it, but then the boss is **braced**: his next SMASH cannot be interrupted;
- **Ward** (healer, skill slot 2) halves it (`BOSS_SLAM_WARD_MULT`);
- **Taunt** (knight, skill slot 2, the tree's unlock) pulls it onto the knight alone (`BOSS_SLAM_TAUNT_PCT` of his max HP).
So a boss fight is a rotation: Bash, then Ward or Taunt, then Bash again. On Excel during a wind-up, nobody answers. Slot 2
skills need the `s2` tree node (about 95 Souls), so a fresh save answers with Bash alone on its first try: every other Smash
(the braced one lands in full).
**Bash first (B1, #492; Paweł 2026-12-18/19).** Bash was skill 2 and Taunt skill 1 until 0.351.0. Paweł decided: Taunt is boring
as Dutch's first skill and on Monday it is the only one he has; Bash (a shield slam) takes slot 1 and key 1, Taunt becomes the
tree's unlock, in the unlock's place at its cost. The tree's rule pairs follow their skill (Bash's need nothing, Taunt's need the
unlock), and so do the autocast nodes (a1 Bash, a2 Taunt). The node ids stay positional, so a save from before keeps its ids:
its bought unlock now gives Taunt, and a rule or stat bought on a branch now reads that branch's new rule (Cleaving Bash on
r2a reads Hold the Line). Rejected: moving bought ids with their skill (a Taunt rule bought without the unlock would sit
under an unbought unlock). The Gaoler's meet line names only the answers the player owns ("Boss: The Gaoler. SMASH hits
everyone. Bash breaks it." on Monday; Ward and Taunt added once owned); the `windup` step's line the best one with its key.
The old rule (every 2nd boss action, 60% of max HP to all) stays for the Bellringer's and the Inquisitor's fights, which
are not rebuilt here (`BOSS_SLAM_EVERY`, `BOSS_SLAM_PCT` are theirs now). Tuned against the table in `test/gaoler.ts` (the
bot's win rate by how much of its gear is worn and whether it answers): decision and the rejected values are under
*Gaoler tuning* below.

**Gaoler tuning (#255).** `test/gaoler.ts` plays seeded nights with a bot that wears `equipRate` of the upgrades it finds
and either answers Smash or never does, and compares the share of runs that kill him with the target table (prepared 85 to
92%, three quarters of the gear 60 to 75%, half 30 to 45%, a quarter 8 to 15%, none at most 3%, prepared but never answering
40 to 55%, half the gear and never answering at most 10%). The old Gaoler (60% to all every 2nd action) won 99 / 91 / 80 / 50 / 24% across the five gear rows, 27% answers-off and 1% half gear
answers-off: a wall of gear changed almost nothing, and bare parties still won a quarter of the time. Chosen: `KILL_SEC` 42,
`SMASH_PCT` 0.10, `CHAIN_STEP` 0.35, first Smash at 8 s, which gives (200 runs a row, four heroes, a fresh save with no Souls)
93 / 73 / 28 / 3 / 0% and 36% / 1% answers-off. Rows still outside the table: prepared (93, table 85 to 92), half gear (28, table 30 to 45),
a quarter (3, table 8 to 15) and answers-off (36, table 40 to 55); each is within sampling noise (about 3 points) or 5 points of
the band, and the cause is shared: with no Souls only Taunt answers, and raising the answers-off row means making him easier
for the rows that are already at their top. With 95 Souls (slot-2 skills) the same fight gives 91 / 71 / 38 / 4 / 1%.
The party is always four heroes (Paweł, #255); the Gaoler is tuned for four.
Rejected: `KILL_SEC` 40 with chain 0.40 and the first Smash at 7 s (prepared 94 to 95%, over the table), `KILL_SEC` 38 with 0.11
(away 39% and half gear 41%, but prepared 94% and three quarters 80%), `SMASH_PCT` 0.22 (the handoff's first number, with the same chain and clock: 88 / 67 / 15% and 7% answers-off at 60 runs; the top
rows fit, but half gear and answers-off fall far under their bands).

**Gear supply (#255, 3).** Auto-salvage never eats an upgrade: with it on, a common or uncommon that is an upgrade for
someone in the party (the green ▲ rule) stays on the floor to pick up. On floors 1 to `EMPTY_SLOT_BIAS_UNTIL` (4) a drop
picks its slot with an empty slot in the party weighted `EMPTY_SLOT_BIAS` (30) against 1.0, so the first four floors fill
the gaps. Nothing equips for the player. Measured (four heroes, the prepared bot): 5 of 6 slots per hero in 63% of runs, short of
the 90% target, because about 27 items drop on those floors for 24 slots, so supply is the limit and no bias fixes it (72% at a
bias of 200). `EARLY_DROP_MULT` (x`DROP_CHANCE` on floors 1 to `EARLY_DROP_UNTIL`) is the knob for more early drops and is **off (1)**:
at 2 the target is met (97% of runs, 31 items) but each drop costs pickup time and the good bot reaches floor 3.7 in a night
instead of 6.1 (1.5: 4.9, 5 of 6 slots well short of 90%), which moves the whole first night. Paweł's call (#255): elites and the boss drop more instead. So on floors 1 to `EARLY_DROP_UNTIL` an elite pack's lieutenant drops `EARLY_ELITE_DROPS` (3) items, the first a rare or better (the Gaoler's own `BOSS_DROPS` come after the gate and are unchanged). Measured: 5 of 6 slots in 70% of runs (64% before), 28 items found against 27, because the bot meets few elites (an elite is a route card the player chooses; the away pick never takes one). The target is not reached by this alone; a guaranteed elite on the way to the Gaoler would, and is a design call. Good-bot depth in a night 5.7 against 6.1 (16 nights, within the noise of that measure plus the pickup time).

**Before the door.** The party **waits at a boss's door for the player**: the away map's timer (below) never chooses the
stair onto a boss floor; it says "The boss is below. We wait for you at the stair." once and waits. The boys say a
BOSS_NEXT line there ([party-voices.md](party-voices.md)). A boss wipe puts one line by the fight's state on the run
card (the boss above half his HP when the party fell, or at half and below) and then the answer. Never a readiness number.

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
| Knight (1, 2, 3) | Bash (a shield slam): 2x to the front enemy, 1.5 s stun, Stagger; interrupts SMASH (B1, #492) | Taunt: enemies hit the knight for 5 s, marks them Taunted | Last Stand: for `LAST_STAND_SEC` (6 s) no hero can drop below 1 HP |
| Rogue (Q, W, E) | Backstab (#228): behind the most wounded enemy, two stabs of 2x, both crits, x`MARK_STAGGER_BACKSTAB` (2) on Staggered (spends it); a normal enemy under 25% after them dies; a kill gives back half the cooldown; cd 10 | Smoke Bomb: enemies miss `SMOKE_MISS` (50%) of their attacks for `SMOKE_SEC` (4 s); big moves still land; cd 14 | Heist: for `HEIST_SEC` (8 s) every kill drops an item |
| Mage (A, S, D) | Fire: 1x to every enemy | Frost: 2.6x to the front enemy, Chill | Cataclysm: `CATACLYSM_POWER` (8x) to every enemy, double on Staggered or Chilled |
| Healer (Z, X, C) | Mend: heals the party | Ward: 40% less damage for 6 s | Miracle: revives every downed hero and fully heals the party |

Hixx's auto attack (Stab) hits the front enemy. His stats (*start*): HP 85, attack 12, armor 3, speed 13,
crit 12, luck 5. Pickpocket is not in the kit: Heist covers its ground (decisions 2026-11-20).

**Marching order** (#52, 1.6; grid doc §5d; rules `src/systems/positions.ts`). The party walks and fights in one line,
position 1 at the front (right in the picture, left in the skill bar); a hero's position is his place in the party. Defaults:
Knight, Rogue, Mage, Priest. An old save gets the default once (`orderSet`; and again when the rogue joins it);
after that the order is the player's and carries over from night to night.
- **Front and back** (#318, 0.223.0; spec `claude/loot-night-formation.md`, which replaced home positions, the x0.7 and the
  neighbour auras). **Front** is spots 1 and 2, **back** spots 3 and 4 (a three-hero party: spot 3). A hero's zone is read
  from his spot, live. Each hero has one bonus for each zone; the one for his zone is on while he is up, none while he is
  down. No spot is wrong. Order inside a zone still matters through the enemies' targeting (melee 70% spot 1, 30% spot 2;
  archers and casters the back; EXECUTE names a spot) and Hook and Shove, which now move heroes between zones (the bonuses
  follow in the same frame). Numbers in `tuning.ts` (`ZONE_*`, *start* values); rules `zoneOf`, `zoneTaken`, `zoneDmg`,
  `zoneSkill`, `zoneCrit`, `zoneCd`, `zoneRegen`, `martyr` in `positions.ts`; words in `ZONE_BONUS` (`data/heroes.ts`).

| Hero | Front (spots 1 and 2) | Back (spots 3 and 4) |
|---|---|---|
| Dutch, Knight | **Stand fast:** he takes `ZONE_KNIGHT_FRONT_TAKEN` (25%) less damage | **Rearguard:** heroes in spots 3 and 4 take `ZONE_KNIGHT_BACK_TAKEN` (20%) less damage (him too) |
| Hixx, Rogue | **Cutthroat:** his hits deal `ZONE_ROGUE_FRONT_DMG` (25%) more damage | **Lookout:** every hero +`ZONE_ROGUE_BACK_CRIT` (8) crit |
| Hudzor, Mage | **Point blank:** his skills deal `ZONE_MAGE_FRONT_SKILL` (40%) more; he takes `ZONE_MAGE_FRONT_TAKEN` (25%) more damage | **Clarity:** every hero's cooldowns `ZONE_MAGE_BACK_CD` (10%) shorter |
| Arkbishop, Priest | **Martyr:** each hit he takes heals the other living heroes for `ZONE_PRIEST_FRONT_HEAL` (30%) of it, split evenly (never him, never the downed) | **Haven:** every living hero regenerates `ZONE_PRIEST_BACK_REGEN` (0.5%) of max HP a second, in the dungeon |

  The party-wide bonuses made the default order much stronger than the auras did (they were worth almost nothing), so every
  enemy hits `ENEMY_ATK_MULT` (x1.15) harder and has `ENEMY_HP_MULT` (x1.1) more HP (the Gaoler's HP excepted; Pawel's call
  was "make enemies hit harder", the HP is the build chat's, for the fights' length).
  The damage-taken bonuses and Martyr act on an enemy's normal hit, as the auras did; a boss's Smash and EXECUTE (a share of
  max HP) are not changed by them. The tree's last stat toward each ultimate (Shield Brother, Sly, Mentor, Halo) makes both
  of that hero's bonuses `ZONE_TREE` (50%) stronger (Point blank's extra damage taken stays). **The skill bar:** each
  portrait has a zone mark in its top-left corner, a 7 x 7 void plate with a 5 x 5 bone chevron pointing right (toward the
  enemies) at the front and left at the back, grey while he is down; when he changes zone the plate flashes pale for
  `ZONE_FLASH_SEC` (0.3 s) and, in the dungeon, his new bonus's name floats over him in moss ("Lookout"). The mark is a
  placeholder look, for Pawel's approval. **Rejected** (in the spec): one bonus per spot (four zones), neighbour bonuses of
  any kind, an auto-reorder while away.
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
  ("Priest"), then his two bonuses with their real values (the tree's included): the active one with the moss + in bone
  ("+ At the front: each hit he takes heals the other heroes for 30% of it, split evenly."), the other with no bullet in a
  dimmer bone ("At the back: ..."), then "Spot 2 of 4. Drag him onto another hero to swap them." Downed: "Down: no bonus
  until he's back up." No line names another hero. The side panel's hero tooltip (a party card) says the same, with his
  role after the class.
- `npx tsx test/positions.ts` checks the default order, an old save getting the rogue, front and back (every front pair, the three-hero save, a downed hero, Sanctuary, Martyr, the cards), swaps, Hook and Shove,
  EXECUTE by position, Smoke Bomb, Heist, Backstab and when the breakers come; `python3 test/scripts/positions.py` shoots it.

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
Hollow's helm with two embers; the Goblin Den is as before. `python3 test/scripts/curio_stills.py` shoots every curio
waiting, at the choice's moment and after (`design-archive-0.158:design/v2/review/curios-w5-a.png`, `-b.png`).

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
**A slot that comes on a later night is an empty socket** (stage layouts #488, 0.346.0; Paweł 2026-12-18 19:14; spec
`claude/loot-night-stage-layouts.md` §4): the other heroes' six slots on Monday, and Dutch's 2 and 3 on Monday (the tree is Tuesday's,
so nothing could open his locks that night). The bar's layout never changes (four groups at x 6, 88, 170, 252, 76 px each). The socket
is the slot's 15 x 18 well in the leather, darker inside (0.09 with the grain), the broken halo pressed into it as a 9 x 9 ring broken at
the upper right in the leather's own tone (0.4) with a dark lip under it: no key tab, frame, hover, hit, tooltip or click, and its key
does nothing, not even a refusal (`slotSocket` in `systems/battle.ts`). A downed hero's socket stays a socket. A lock is only for what
can be opened tonight. Rejected: the packed, centred groups (19:14); O3's not drawing the slots (bare leather where they belong).
The desk keyboard keeps a key that does nothing tonight a plain key until its night (Dutch's 2 and 3 before the tree, the others' rows
before their keys, G before Goblin Fuel, H before the headset as before).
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
checkpoint comes in by the interior door. Between fights the whole way in: party skills work, the cooldowns run. Shrine floors still end at once (no corridor).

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
  The one exception is the stair onto a **boss floor**: the party never picks that for you. It says it waits and waits (#255).
- The card and margin texts are built in `routes.ts` from the tuning numbers (the renderer's own texts are only
  the mockup's). `npx tsx test/routes.ts` checks every feature and condition and the away rule;
  `python3 test/scripts/dmap.py` shoots the map (three paths with a map card, a condition, away, the boss floor).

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
floor until the town portal (the run is banked) or a wipe (it is lost). **The town portal opens only on the floor
map, between floors** (#258, Paweł: every floor end is a "one more floor" gamble): there is no way out in the middle of
a floor, in a fight or between fights (`canLeaveDungeon`: the map's phase, and not under the Pilgrim's oath). Items and
gold picked up in a run are **unbanked**: a dashed mark on their bag cell; down on the floor the corner's third line
says what a wipe would lose ("unbanked 3 items · 420 g", hovered: that the portal on the floor map banks it), and the
portal plate on the map says what it banks ("bank 3 items · 420 g"); with nothing to bank it says "4 min". Its tooltip
says what that means (#222): 4 minutes of tonight, what is unbanked now ("lost if the party dies") and that the portal
banks it, where the next run starts, the blessings ending, and that it opens only there. The map's away pick never
banks: look away at the map and the party takes the safest path down (one more floor), except before a boss, where
it waits. Rejected (#258): keeping the portal between fights (no gamble: you could always leave the moment a floor
turned bad); an emergency portal scroll (not before playtests show wipes feeling unfair). The bots banked only at the
map already, so the sims don't measure this; the cost is that Feathers and Revive are the only outs mid-floor. The gold counter's tooltip
splits banked from unbanked the same way ("Unbanked: 45 (lost if the party dies)"). The plate is as wide as that
line and drawn in two flat bands (the name on arcane, the line on deep dusk), so neither sits on a dither.
Floor bounty and the other RPG gold go to the run first. Each floor cleared gives `SOULS_PER_FLOOR_BASE` (15) + floor
Souls (B1: the careful bot earns about 290 a night, 2,000 by Sunday; the first value, 3, gave 142); Souls go straight to the pool and are never lost. **When the night ends mid-run,** your choice banks and a
forced end loses: Sleep (and "Coming, babe" when it lands, and Monday's 01:00 bedtime in the week, #56: both end
the night like Sleep) banks the run, what lies on the floor included; dawn, unplugged and any other forced end lose it
like a wipe, Souls kept, floor loot gone. The feed warns once of each while a run is going: `RUN_WARN_DAWN_MIN` (15) game
minutes before dawn, and when her Mood reaches red. The results say what the run banked or lost. A run end card
stays over the city until its gold OK is clicked (#225, Paweł: at 2.5 s it went too fast to read; a click anywhere on
it closes it, the next run clears it) (#206, the RPG's card in the middle of Ravenhold): "Run banked" in moss with a
moss moulding or "Party wipe" in crimson with a crimson one, the deepest floor, what was banked or lost as a bullet,
the Souls (kept), the run's blessings. **After a wipe the card always shows** (#256): "Party wipe", or "Thrown out" with
the grace line (`GRACE_LINE`, Paweł's: "Nothing lost until the Gaoler falls.", #501) while the Gaoler lives; after a boss wipe, the boss's two lines (4.4 of the handoff).
`npx tsx test/runend.ts` checks the three endings and the warnings.

**Downed and wipe.** At 0 HP a hero is downed and stops attacking. Downed heroes return at 30% when the floor ends,
or via a Phoenix Feather from the bag (50%), or Miracle. His zone bonus is off (his zone mark goes grey).

**Hanging on** (K2 #529, of #377; Paweł 2026-12-20 and 2026-12-21 17:25, `claude/loot-night-knight-cliff.md` §2, §R2; `hurtHero` in
`systems/battle.ts`). The first time in an encounter that a normal enemy hit would take a hero to 0 HP, he stays at `HANG_HP` (1) with
`HANG_HITS` (2) pips, whatever the overkill. While he hangs on a normal hit takes no HP: it breaks a pip; a hit with no pips left downs him.
He deals and heals `HANG_OUT_MULT` (30% less). Healed to `HANG_EXIT_FRAC` (25%) he is out: no pips, no penalty, the charge spent for the
encounter. The five heavy moves skip it: they down him outright and don't spend the charge. Revive and the Phoenix Feather work only on a
downed hero, as before. **One save a hero a fight** (§R2): Two Hands (the run card) and Hanging on never both save the same hero in one
encounter; whichever fires first spends both. **The charge comes back only at 25%** (§R2): a hero who starts an encounter under
`HANG_EXIT_FRAC` (or downed) has no fresh charge until a heal takes him to 25%, in that fight or a later one (without it, a hero who ends a
fight at 1 HP would start the next with a free save). Kept for its drama: the hero visibly hangs on before he falls. Look (placeholder,
Paweł redraws): one crimson pip per hit left on his portrait, a broken pip an empty socket with a moon crack, the rim pulsing crimson
(faster at none left); a crimson edge round his figure; "HANGING ON" over him; a low heartbeat as he enters it and a quieter one per pip
(`rpg_hang_on`, `rpg_hang_pip`, the AOJ chain). The portrait's tooltip: "Hanging on / He can take {n} more hits." (or "The next hit downs
him."), "He deals and heals 30% less until he's healed.", "A hit that would down him leaves him hanging on. Once a fight."
Measured (§R5): the no-skill bot (seeds 1 to 24, Monday to Wednesday) clears 9% after the first fall without it and 6% with it, wipes
2.69 and 2.54 a night: under the spec's real cost (5 points, or 10% more wipes), so it stays. The reading time (the first Hanging on or
fall to the second fall) goes from about 3 s to 6 to 9 s. **Cut** (§R3): help him up (K3, #530), a click lifting a kneeling hero, failed its
own free-save test. Rejected (2026-12-20): a chance per hit to finish him, seconds where he can't be downed.

**A downed hero is unmistakable** (#235, 0.158.0; Paweł's playtests: a downed group read as a skill on cooldown or
blocked, so he pressed dead Hixx's skills; he watches the cooldowns, not the battlefield, so he missed the death; and
every hero fell to one toll, muted in Excel). Times in `T.DOWN_FX`; `systems/downfx.ts`, drawn by
`render/page/downed.js`.
- **His group on the skill bar dies with him** and overrides every other state for its 76 px: no icons (void wells
  with their rims), DOWN in Tiny5 crimson across the two skill wells, the ultimate's frame black copper with its gem
  out, the HP tube empty with a 1 px crimson cap, the rail over the group dark. Nothing else shows on it: no cooldown
  sweep, combo or answer glow, queued tick, autocast loop or out-of-position tab; the bar's blocked state dithers the
  living only and puts its plate over the longest run of them. It is not the blocked style (which dithers and writes
  on a plate). The keys stay, dim. The portrait: the old void checker, or (Paweł's call, `DOWN_TOMB_LOOK`, off until he
  says so) greyscale in the desk's Graphite with a 7 × 8 tombstone dropping onto its lower right; the PARTY card the
  same, its XP line kept, never the "!".
- **His death** (`fall`, 1.2 s): the portrait flashes crimson (0.1 s, 3 frames at 30 fps), the icons break into 3 px
  chunks that drop to the wells' floors and heap (the enemies' crumble), then dither out; the frame and the rail go dark
  at 0.25, DOWN comes up at 0.6 (wine, then crimson). **His cry starts on the first frame** (below) and the taskbar
  blinks once, whatever is in front (Excel too). Deaths together are 0.3 s apart (`stagger`): the later ones wait
  their turn, cry and crumble. In a wipe the cries still waiting are dropped: the dirge takes over.
- **His cry:** four men, each his own (`rpg_cry_<hero>`, three takes each, `tools/sfx/aoj_sfx.py` `cry()`): the
  goblin's source-filter throat played straight, a breath drawn in, the glottis shut a beat, the cry (pressed, rough,
  climbing), the voice breaking, a ragged end into a rattle, then his body hits the floor with his kit and the old toll
  rings under it. Dutch the lowest-but-one, inside his great helm (the voice rings in the iron); Hixx short, cut off
  through his teeth and caught on a gasp; Hudzor the highest, flipping into falsetto and ending in a sob; Arkbishop the
  lowest, an old man's tremor, closing to a murmur. 0.8 to 1.6 s of cry. Through the RPG's console chain, like every
  cue. In Excel it is shut with the game's sound (#164) unless Paweł's call (`DOWN_CRY_IN_EXCEL`, off) lets it
  through, low and dull, as from the window behind.
- **A dead skill pressed** (a key or a click): never a cast; it always answers: the group shakes 1 px each way twice, a
  dull knock (`rpg_down_tick`, no blow in it), and by a key his card over the group ("Hixx · down", "Skills return on
  revive.") for 1.6 s; hovered, his skills' tooltip says the same. A held key answers once.
- **A revive** (the floor's end, a feather, Miracle, the shrine, Mom's call): a relight sweeps across his group from
  the left (0.6 s), a small chime (`rpg_relight`), and the group is as it was. All down = **a wipe** (below): the run's unbanked finds in the bag (locked
ones too) and its gold are lost; **every piece the heroes wear is kept** and banked (#504, below), its Souls stay, and the party wakes in the city at full
HP after the portal's 4 minutes. He still slams the desk (Noise, the dog comes to see).

**A downed hero kneels; a wiped party lies down** (D1, 0.176.0 and 0.177.0; Paweł: the darkened standing figure read as a
hero still standing, and a hero down can still be revived, so he does not lie down until the party is lost; spec: the
project doc `claude/loot-night-down-pose.md`). Art only: no rule reads any of it. `systems/downpose.ts` (the pose from the
death and wipe clocks), `render/page/prone.js` (the four bodies), the kneel and limp in `render/page/dungeon.js`, times and
tones in `T.DOWN_POSE`.
- **Down while the party lives:** he reels (a 3 px recoil) and sinks onto his knees (the standing drawing's body 9 px down)
  by 0.4 s, his light gone by 0.6 s. The dead tone is the figure's light times `DOWN_POSE.dark` (0.55; the old 0.3 lost him
  against the floor, Paweł chose 0.55). No checker, no dither. **On the walk he limps** along with the party, darkened:
  hunched 5 px, the bad leg's step short and dipping 2 px more (never kneeling still while the ground scrolls).
- **A revive** gets him up off his knees over 0.6 s (`DOWN_FX.rise`) under the relight sweep, which climbs him from his feet.
- **When the last hero dies, the bodies come out.** The last to die reels, sinks and goes over, landing on his cry's body-fall
  thump (`DOWN_POSE.contact`, measured from the baked cries: Hixx 1.03 s, Dutch 1.45, Hudzor 1.58, Arkbishop 1.65); those
  already kneeling go over in turn from 0.5 s, the front first, 0.15 s apart (`wipeAt`, `wipeStagger`). Each topple takes
  0.22 s, then 3 to 4 px of dust (untagged, so the dead tone leaves it) and the gear clatters to where it lies (0.2 s).
- **Each hero has his own prone body**, drawn from a spine that goes over (k 0 kneeling to 1 lying), shapes laid out in the
  spine's frame and rasterised every frame: never a rotated bitmap. About 40 x 16 px at his slot (neighbours can overlap a
  few px). **Dutch falls forward onto his shield** (Paweł), head right toward the enemy: face down on the kite shield, its
  rim under his chest, the helm on its cheek, the sword arm flung out ahead, the sword beside him, the cape over his back.
  Hixx on his back, curled, the hood over his face, the cloak spread under him, a dagger in his fist, the other skidded off.
  Hudzor face down, head left, one arm out, mantle and robe spread, his grimoire (he carries no staff) open on its slack
  chain. Arkbishop on his back, head left, the mitre askew, the robe in a fan, the icon pole along him, the censer rolled
  off. Draw order in each: far limbs first, worn and held things after what they sit on.
- **The hold shows them** (`render/page/fallen.js`): its vignette closes in on the party rather than the screen's centre, a
  cold light comes up on the bodies as the rest dims, and their tone rises from 0.55 to `wipeTone` (0.85) over the 2 s.
  Without these the bodies, low against the floor at the screen's left edge, were gone into the dark by about 1.5 s.
- **Unchanged:** portrait, skill bar, zone marks, cry, toll, DOWN text. The bodies lie through the wipe's hold; the Gaoler's
  turnkeys drag them from where they lie (below).
- **Rejected:** lying down at every death (a downed hero can be revived; Paweł); the body hauled along on the walk (Paweł:
  limp); all four falling back (Paweł: Dutch forward onto his shield); a rotated standing frame; contact at the spec's 0.5 s
  (the cries thump at 1.0 to 1.7 s); exempting the bodies from the hold's dim (they would glow in a dark scene); an
  invulnerable window while he rises (a rule change). The Spark glint waits for Paweł.

**Wipes** (#256, Paweł; the handoff `claude/loot-night-gaoler-gate.md` 5 and 6; replaces the Sextons' death screen of
0.157.0). **Every loss is applied and saved at the fall** (0 s: the run's bag items and gold, Souls kept; a reload never
comes back into it). Times in `T.FALLEN` (plain) and `T.THROWN` (the Gaoler's), seconds from the fall; `systems/fallen.ts`
runs the clock, `render/page/fallen.js` draws it.
- **The hold** opens both: the enemies stand (casts cancelled), the music fades, the dirge (0.3 s) and the desk slam (1.5 s),
  the light dims with a dithered vignette that closes in **on the party** (the bodies stay lit, D1), the HUD goes out, the
  run's items grey and crumble out of the bag one by one, the gold counts down. Never skippable.
- **A plain wipe: back to town** (Paweł: Age of Judgment is a mock MMO, and a wipe sends you back to town like any MMO; no
  lore). After the 2 s hold, a dither to black (2.7 s), then Age of Judgment's loading screen, short: "Ravenhold" in
  blackletter, "Returning to town", the bar (1.5 s); the town fades in at 4.2 s with the run end card. The feed: "Party
  wipe on floor N. Back to town."
- **Until the Gaoler's first kill, he throws you out** (`gaolerMercy` in `systems/run.ts`: `S.g.gaolerDown` unset, saved;
  a save with his checkpoint, floor 6, has killed him). Any wipe then **loses nothing** (the grace period, F3, #281: the tutorial's
  stretch): the run's items and gold are banked as on a portal, nothing crumbles in the hold, the card says the grace line (logged on `run_end` as
  `grace`). After his first kill a wipe costs the run's bag and gold, for good, and keeps what the party wears (**keep a share**, #504, Paweł
  2026-12-20, the Loop Hero way, for the greedy spiral #442: a wipe that also stripped the heroes left a weaker party that wiped again).
  This reopens what #256 had rejected ("keeping only what the party wears"): there it was the whole penalty, here it is the share
  kept. The wipe screen crumbles the bag's finds only; worn gear never shows the unbanked mark; a piece taken off a hero is unbanked
  again (#509), so taking it off can't bank it. He says why, and it plays instead of the loading
  screen:

| s | What happens |
|---|---|
| 0 to 1.0 | The hold, shorter, its vignette held back; worn gear does not crumble. |
| 1.0, then one after another | **His three bubbles** (the party bubble, his name in crimson): on floor 5 over him (his keys near), elsewhere hung at the battle area's right edge (he isn't there: his voice and keys far off, quieter and duller). Each holds `BUBBLE_READ_BASE_SEC` 2.5 s + `BUBBLE_READ_PER_CHAR_SEC` 0.06 s a character, 0.1 s apart (#300), so the beats below move with his lines (`thrownBeats`). The first script: 1.0, 4.14, 9.56 s. |
| 1.0 to 2.0 | The enemies still standing step back 36 px toward the right edge. |
| 0.4 s before the third bubble, less 1.2 s | **Two turnkeys walk in from the right** (the Gravediggers, not enemies here: no HP bars, lanterns lit, a lantern light each), boots on the stone. |
| 0.4 s before the third bubble | Each bends and takes two of the fallen by the ankles; the drag starts (0.8 s, 8 px left, the scrape and chains). |
| the third bubble read: "the dark", over 0.5 s | Dithered to black; in the dark the cathedral doors boom shut, then four bodies land in water. |
| + 0.6 s from the dark | **The still** (`gaoler_thrown_out`, below) fades in over 0.4 s; rain and far thunder under it. |
| + 2.6 s from the dark (16.4 s on the first script; 15.1 to 16.9 s on the pools) | **The card** rises into the still's bottom band: THROWN OUT / the grace line / "The Gaoler throws out the fallen. Until he falls." (crimson). **It waits to be read** (#300, below): the blinking gold ▼. |
| on a press, or 20 s on screen | A dithered fade (0.4 s); the town fades in, with the run end card ("Thrown out", the grace line, the boss lines after his own fight). |

- **His lines** (`data/gaoler.ts`): a fixed script (TURNKEYS! / While I hold the keys, nobody rots in my crypt. / Throw them
  out. Rags and all.) until one scene has been **watched to its end on screen**; then three pools, never the same line twice
  in a row (`S.g.thrownLast`). His voice is a growl through the iron muzzle, no words (`rpg_gaoler_say`, the goblin's throat,
  a big tract, low and slow).
- **Skip:** a click or Space from 2.7 s until his card comes up, never on the save's first wipe, and the Gaoler's scene
  **not until one has been watched through** (read on screen, and in front from its start to its card: one that left the
  screen for Excel, the monitor off or an alt-tab before the card doesn't count, and the next plays the script again,
  unskippable). Once the card is up a press reads it (below), it doesn't skip. Bots skip at 2.7.
- **Read panels wait** (#300, Paweł 2026-12-08; `systems/readwait.ts`, `claude/loot-night-read-panels.md`): a story or lore
  card in Age of Judgment (a still's, his Thrown out) waits for the player once it has risen. A **gold ▼** (7 x 4, 1-bit,
  gold = what you can tap now) 4 px in from the card's bottom right shows `READ_ARROW_DELAY_SEC` 0.5 s after the card is up
  and blinks 0.5 s on, 0.5 s off. **Press 1 finishes, press 2 goes on** (the opener's rule): a press while the card rises
  completes it; once the ▼ shows, the next one (click, Space, Enter) reads it; 0.35 s between presses (`READ_GUARD_SEC`).
  Esc passes to the pause (the layer stack's `read-card`, 'pass'), leaving the card up. Nobody presses: `READ_WAIT_SEC` 20 s
  after the ▼, counted only while the RPG is on screen, it goes on by itself; no countdown shows. With Excel up the card
  stays and its clock stops. The save's first waiting card shows a dim "click" left of the ▼ after 4 s with no press, once
  per save (`tipsSeen` `read:hint`). Seen is saved when it is read. Real life never pauses, and the night's end still cuts
  a waiting card off. Bots (every headless run: the sims, the rule tests) read it where the old timer ended (`setReadBot`),
  so the seeded sims don't move. Rejected: a visible countdown; a waiting bubble (the turnkeys would freeze mid-walk: his
  bubbles stay timed, held long enough to read); her scene frame's pink ▶ (that one is hers). The rest of Age of Judgment's
  panels were swept into read, status and choice on #300 for Paweł to approve; only the stills and his card wait so far.
- **Not in front:** it plays out unseen (the taskbar blinks). Real life never pauses; Esc pauses it; the night ending
  aborts it; a reload never returns to it. Curio fights and bosses fall the same way. A night's forced end (dawn,
  unplugged) is not a wipe: it still loses the run, but like a wipe it keeps the worn gear (#504; build call, flagged).
- **His first kill** (`systems/stills.ts` `gaolerFirstKill`): his last words over him ("Who... throws you out... now?"),
  his mercy off for good, the feed line once per save ("The Gaoler is dead. Nobody throws you out now. A wipe takes the
  unbanked loot."; was "what you wear" until #504), and the first-kill still waits for the floor's end: after his loot, before the floor map, which waits under
  it (no away pick). From then every wipe is plain.
- **Stills** (`data/stills.ts`, `render/page/stills.js`, `render/stillArt.ts`): a hand-drawn picture over the whole battle
  area with a three-line card in its bottom 16% (37 px: leather, a bronze moulding, the title in Cinzel 14 px, a line in
  moon, a line in crimson). Paweł's rule: **a still is for a promise the game made, a point of no return or a reveal, never
  routine** (not an ordinary wipe, a boss intro, loot or a curio), once per save, about six in the whole game, each drawn by
  him. One component plays them all: black (0.5 s), the still fades in (0.4 s), the card rises at 2.0 s and **waits to be
  read** (the ▼, above), a fade out (0.4 s) from the press; presses before 2.0 s do nothing; **held while the RPG is away**
  and played from the top when it is back (once its card is up, held there); seen is saved when it is read
  (`tipsSeen` `still:<id>`). A new still is a data entry and its picture, no code (`test/thrown.ts` plays a dummy one).
  Built (the stills handoff, `claude/loot-night-stills-handoff.md`, wins over the gate doc for the table):
  - `gaoler_thrown_out`: inside his scene, every time until his kill; the rain under it.
  - `gaoler_dead`: once, after his first kill (THE GAOLER FALLS / Nobody throws you out now. / A wipe takes the unbanked loot.; its third line changed with #504);
    his keys rattle once and stop.
  - `the_fall`, the premise (THE JUDGMENT / Iron angels fell burning and died where they landed. / Ravenhold was built on one of them.;
    the launch's far thunder under it, low and pitched down): **W7, plays at the first descent to floor 6** (Issue D, 0.218.0;
    `claude/loot-night-judgment-still-issue.md`). In the dark beat between the path pick and the floor fading in the descent is
    held at the foot of the stair until it is read (`fallAtStair`, `systems/stills.ts`, called by the descend and enter phases in
    `dungeon.ts`); a run that starts at floor 6 or deeper from the start picker holds at the door instead. Once per save (`tipsSeen`
    `still:the_fall`); held while the RPG is away like every still. It was parked from 2026-12-07 to 0.217.x (on the first cathedral
    click it was a lore card on the first real action, after an already front-loaded start; the first run still goes doors, then
    floor 1). Rejected: the first click, the prologue, the launch and the title (the first minute is long already). Bots (the sims)
    are never held (`botSkips`): a bot-played still would add game time, so the seeded sims stay byte for byte (a build decision, flagged
    for Paweł). Its placeholder is listed in `config/placeholders.ts` and asked for by the release build like any other.
  - `bellringer_dead`: once, after the Bellringer's first kill, before the floor map (THE BELL FALLS SILENT / Under the bones, iron. /
    Something inside it is awake.; no sound). The pictures (Gemini placeholders Paweł chose, 0.237.0, #336;
    direction only, he redraws both): the Bellringer's is the Ossuary's boss vault, the bell fallen on its side over him, the bone
    floor caved in on the angel's riveted iron with one crimson seam, his choir of cherubs smashed about it, the four heroes small at
    the left from behind; its picture is 334 x 195 with 37 rows of void under it (the source has no empty bottom band, so the
    ceiling is cut, not the floor). The Inquisitor's is the angel's inside, the great eye on the back wall (still lit, a dull crimson,
    where the brief had it dark: flagged, Paweł chose it), the moon and the other ribs through the tear, him kneeling under spread
    wings with the sword planted and the shield broken, the party small at the left; 334 x 232 with the bottom 37 rows void. Both
    through `tools/art/fakepass.py` (the parameters per still in its header; `--band`, `--void-band` and the guard's own floors are
    new), both AI placeholders in `AI_PLACEHOLDERS`. The code-drawn pictures (`tools/stills/boss_stills.py`) are retired. Size order,
    kept in every redraw: the Gaoler's still, the Bellringer's bigger, the Inquisitor's bigger again.
  - `inquisitor_dead`: once, after the Inquisitor's first kill (JUDGMENT PASSED / He kept the way down. / Other angels fell. Not all
    are dead.; no sound). Both queued at the kill (`bossFirstKill`), started at the floor's end like the Gaoler's; no still on
    entering act 3. Placeholders replaced by Paweł's own.
  - **No tutorial callout overlaps a still:** while one plays nothing starts, and one up
    steps aside (a Pointer read past half its time counts as shown) and comes back after. "Show tutorials again" never
    replays a still (stills are a story beat, saved in the save, not in the tutorial's bank).
  - The dev panel's Night tab, Stills: "Gaoler dies", "Bellringer dies" and "Inquisitor dies" force the boss's first kill (his still before the map); "The Fall" plays the premise.
- **Their pictures:** `src/assets/scenes/own/<id>.png` (Paweł's final art, at 334 x 232, in the palette) wins over
  `placeholder/<id>.png`, made by `tools/art/fakepass.py` from his retouched AI test images in `tools/art/src/`: crop by a
  share from the top (`--offset`), grade (`--gamma` 0.9, `--contrast` 1.15), box-filter to 334 x 232, Moonwell 32 read from
  the renderer's `engine.js` with its 4 x 4 Bayer (`dog.js`, spread 38, no error diffusion), and the crimson guard (#d23c5a
  only where the source is strongly crimson, never on orange fire); a contact sheet per still in `tools/art/out/`. Paweł's
  method: it reproduces his `gaoler_dead` and `the_fall` pixel for pixel. `gaoler_thrown_out` was made by its earlier version
  (OKLab, the 8 x 8 Bayer) and is kept as committed. **Placeholder art never
  ships publicly** (Paweł: AI art on Steam invites bad reviews): every placeholder is listed in `config/placeholders.ts`;
  `npm run build:release` fails naming each one without its `own/` file, and a release build loads every placeholder file as
  nothing, so none of its bytes ship even when an `own/` file is in; a playtest build's version line says "placeholder art".
  Never on the Steam page, in screenshots, a trailer, a demo or a festival build.
- **Rejected:** the Sextons' scene for every wipe (lore for something an MMO does without any); a still for every wipe (stills
  are for promises, reveals and points of no return); the first-kill still in place of the boss-down beat (it comes after the
  loot); the thrown scene skippable from the first time (it carries the rule the player must learn).
- `python3 test/fallen.py` checks both kinds in the real game (what is kept and lost, the script, the skip rules, the sounds,
  the run end card) and takes a still of every beat; `npx tsx test/thrown.ts` the rules (floors 3 and 5, his first kill, the
  still component, held when away); `npx tsx test/placeholder.ts` the release guard; `RETRY=1 npx tsx test/gaoler.ts` the
  retry check; `python3 test/scripts/gaoler_gifs.py` the review GIFs.

**Loot goblin.** `GOBLIN_CHANCE` after a fight; click him for 3 drops, one rare or better. **How he runs** (#245): a
straight line across the battle area, x 320 to x -10 (`GOBLIN_RUN_PX`), at `GOBLIN_SPEED` (55 px/s on floor 1) times
`min(GOBLIN_SPEED_MAX, 1 + GOBLIN_SPEED_PER_FLOOR x (floor - 1))`: on screen 6.0 s on floor 1, 5.0 on 5, 4.1 on 10 and
3.75 from floor 13 on (the cap: a deep goblin can still be caught after hearing his sound in Excel, alt-tabbing back
and clicking; never design under ~3.5 s). The state is `n.goblin = { t, dur, caught, x }`: `t` counts up to `dur`, fixed
at spawn from the floor (`systems/goblin.ts`: one spawn helper for a won battle, the Goblin Den and the debug button).
Steady speed, no zigzag. **Where he runs**: the back lane (y 190), drawn in the `behind` hook after the corpses and the
curio, so the party and the front layer draw over him where they overlap; dimmed like a back-lane enemy (V x 0.9, the
glow x 0.8), but his gold, eyes, the halo's spark and his candle are emissive and stay bright: you spot him by the glint
of gold. His hit box (44 x 52) sits on the new foot line and stays on top of the heroes and the loot (a press on a hero
that overlaps him catches him; a front pillar hiding him does not block the click): the goblin is the most time-critical
click. **The catch** (`GOBLIN_CATCH_SEC`, 2.9 s, matched to the 3.19 s `goblincatch` cue): the logic is instant, the
drops are rolled at the click (a floor's end, the portal or the night's end mid-animation nulls him and the drops lying
on the floor go through `leaveFloorLoot`, "Left behind"; nothing is lost silently). `n.goblin.caught` counts up from 0:
the escape timer stops, the hit box goes away (a second click does nothing), and his `x` scrolls with the floor like a
drop's. The drops spill from his sack: at his x + 6, 22, 38 (the Den uses two), clamped to 24..300, each with a delay
(`GOBLIN_SPILL_AT` 0.30, 0.55, 0.80) at which it leaves the tear in a `GOBLIN_SPILL_FLY` (0.35 s) arc in its rarity
colour; its pillar and click area appear when it lands (no click, Space or Light Fingers on a drop in the air; a rare+
drop's hold may start up to 1.15 s before its pillar shows). Beats (poses are parameters on the one rig, see aoj-world.md):
grabbed 0 to 0.2, the sack rips 0.2 to 1.2, the last coin 1.2 to 1.7, "awww..." 1.7 to 2.4, off he goes 2.4 to 2.9 (at
`GOBLIN_FLEE_MULT` x his run speed, dithering out over the last 0.3 s). Toast and sound as before ("Goblin caught!", the
Den's "(it squeals)", +Noise in the Den). **Rejected** (#245): a random speed per goblin or dodging and zigzag
(unreadable, and catching is about clicking, not precision, #190); a shorter window at the same speed (speed is what the
player can read); a pixel-mask hit box or the front layer blocking the click (a hidden goblin must still be
catchable); a death or explosion on the catch (he is a critter you rob, not an enemy you kill); rolling the drops at
the spill beats instead of at the click (a floor's end mid-animation would lose loot silently). The bots never catch
goblins, so `sim.ts` and `balance.py` do not move; `npx tsx test/goblin.ts` checks the rules, `python3
test/scripts/goblin.py` shoots the run and the beats. **Who he is** (#176, #177; [aoj-world.md](aoj-world.md) §4): a crypt goblin, a thief the Gaoler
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
light with the beam (taken by hand, flying to the bag, #189); the corner (where, Flow in yellow), the town portal plate, the status row (desk.md), the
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
- **Backstab** (#228): the strike itself is drawn (above, Skill targeting): the thrust a white point driven in, blood
  out of the enemy's front, ember sparks off the blade; the reverse slash a bigger crimson X burnt across it, more blood;
  the execute a crimson shock opening out as the enemy goes void.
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

**Acts 2 and 3 as built** (Issues D and E, 0.218.0 and 0.219.0; `render/page/biomes.js`, after `tilesets.js`; `actOf`, `tilesetOf` and
`placeOf` in `data/floorNames.ts`). The act is the floor's block of five: floors 1-5 the first biome, **6-10 the Ossuary** (the HUD says
"Ossuary"), **11+ the Iron Saint** (floors 16 and deeper keep the iron look until the Brood is built). Each act has a normal set and a
boss vault on its fifth floor (a Gaoler met at floor 20 stands in the iron vault). Both sets are code-drawn placeholders for Paweł's
own, layered like the crypt's (far 0.3, mid 0.7, fore 1.45; wrap seams; the repeat varies its features). The Ossuary: umber walls of
skulls and long bones, a jewelled saint, a chandelier; its vault a great bronze bell hanging over a bone hall. The Iron Saint: hull
plates, ribs, organ pipes with crimson vents, the great eye (the room's light, pulsing crimson) behind the mob, a tear in the hull
with the moon; its vault, the Inquisitor's hall, two eyes, two judgment seats under broken halos. **Hollows on 11+ are bare frames**
(no flesh, the heart-lens light; the Guardian keeps his shield; their corpses use the Revenant heap); stats unchanged. Colours:
umber family for act 2, stone darks and crimson for act 3; no new colours. Nothing here moves the balance: the seeded sims are
byte for byte the same.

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
tenth of the speed, each frame at the cast's own age); `python3 test/scripts/skillfxvideo.py` records them for review. **Melee hits swing the weapon** (#97, `SWING_SEC`): the Knight's Slash and Bash take
the sword off his shoulder, up behind the helm, over the top and down at the enemy, drawn over his shield; Hixx's
Stab uses both daggers (0.87.1, Paweł; Backstab has its own poses since #228: a thrust from the hip and a reverse
slash from shoulder height, the near dagger only, mirrored behind the target): the near hand cocks low and cuts up and forward, and a beat later
the far hand comes over the top from behind his hood and cuts down and forward, so the two cuts cross in an X. Each
cut leaves a bright crescent smear along the edge, Hixx's bigger than his daggers so they read from position 2 over the
Knight's back. Casts and the ranged heroes
keep the lunge (`python3 test/swing.py`). It redraws at 30 fps (about 22 ms a frame in headless Chrome, the dev panel shows it). The floor map is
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

**The boys text while you're away** (`src/systems/away.ts`, #251; party-voices.md 5b). A longer "RPG not in front" than the
autopilot's (Excel, mid alt-tab, the monitor off, a minigame or the cables, her on your lap, the lean-in view, in the
dungeon or on the steps in Ravenhold; a peek at the door is none of them) starts a clock. It is text only: no rule of the
fight or the walk reads it. Over `AWAY_GRACE_SEC` 12 s it is an absence and the party texts (The Boys' chat, over the
phone), and the moments that would have been bubbles are dropped or go out as event texts (a wipe, a boss pulled, a rare
held on the floor, a legendary, the party low, the goblin). Coming back, one bubble answers.

**Town portal.** The plate at the top right of the floor map, and only there (#258): back to the city, 4 min,
banking the run. It is a teleport (#309, [town-portal.md](town-portal.md)): the map fades, the run banks at the dark beat, the
town fades in with a portal in the square, the party steps out and later walks home to the steps.

**Floor bounty** (0.40): clearing a floor pays `FLOOR_GOLD_BASE` + `FLOOR_GOLD_PER` × floor gold (floor 1: 8,
floor 10: 35; about 180 a normal night), shown in the feed. Steady income besides selling drops
([city.md](city.md)).

## Decisions

- **A downed hero is unmistakable; each hero has his own death cry** (0.158.0, #235, Paweł's spec). Paweł's: the
  group overrides every state (void wells, DOWN, the ultimate gone black copper, the crimson cap, the rail dark); the
  death's beats (the crimson flash, the icons crumbling, 0.3 s between deaths); a dead press always answers (the
  shake, a dull tick, the card); the revive's relight and chime; no "!" on a dead hero's card; the zone mark grey (it was the aura glyph until #318);
  four cries in the goblin's throat through the console chain, the toll under them; one taskbar blink in every state.
  **Behind switches until he says so:** the greyscale portrait with its tombstone (`DOWN_TOMB_LOOK`) and the cry
  through Excel (`DOWN_CRY_IN_EXCEL`, which would override #164's "the RPG is silent in Excel" for this cue only).
  My calls: the keys stay under the void wells, dim; the out-of-position tab goes with the rest; the blocked plate
  moves over the longest run of the living; the card on a key press only (the mouse has the tooltip), its name alone
  with no class line (it has 1.6 s); a held key answers once; in a wipe the cries still waiting are dropped for the
  dirge; the choir left the toll (no music in a death); the Graphite greys are UI-only slots in the RPG's palette
  (40 to 45), apart from the ash greys of a skill that can't be used now. Rejected: the blocked style for the dead
  (it is what he mistook it for); hiding a dead hero's aura glyph (it was gone before; grey shows what is lost); one
  cry for all four (they must read as four people). The keys stay as built (0.142.0: Hixx Q W E, his ultimate E);
  the grid doc's C and the handoff's V are older.

- **Wipes: back to town, and the Gaoler throws you out until his first kill** (#256, Paweł, replacing 0.157.0's Sextons):
  see Wipes above. Paweł's: worn gear survives a wipe until the Gaoler's first kill and he says so; the scene half in game
  and half a still; the still a dev-only placeholder he redraws; every other wipe a plain return to town; the still rule.
  My calls: the turnkeys are Gravediggers; his voice off-screen on floors 1 to 4; the respawn as a short loading screen; the
  boss lines on the run end card after his wipe; the first-kill still after the loot and before the map; a still held while
  the RPG is away; worn gear a wipe keeps is banked (a later wipe can't take it). Since #504 every wipe and a forced night end keep worn gear.
- **Backstab goes behind them** (0.152.0, #228, Paweł's spec): out of the line to the most wounded enemy, two crits, an
  execute under 25% for normal enemies, half the cooldown back on a kill. It was a 3x hit on the front enemy, the same
  job as Bash's. My calls: one refund a cast (two kills with Widow's Kiss don't give the whole cooldown back); the
  first stab killing it means no second stab (no hop to another); an enemy still stepping in is a target only when
  there's no other; the win waits for him to come back; the bots' numbers (48 seeded Mondays): depth 5.81 to 5.94,
  floor-5 wipes 2 to 4, his share 30 to 28%, Backstab 1.27 to 1.57 casts a fight, 0.50 to 1.30 kills, 0.10 executes;
  its biggest number 385 to 303, still the biggest outside the ultimates (Fire 202). Not tuned (under half a floor).
