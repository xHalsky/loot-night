# Eye-candy moments

A cross-cutting theme: her, the reward the player trades loot for. The core joke is loot vs. her, so the
best moments make her attention the temptation rather than decoration.

**Tone rules.** Jessie is a fictional character, not anyone real. Openly sexy, never explicit: the rule is below
("How far it goes"). Flattering poses, bare feet, and she is the one who sets the pace. A Steam game gets streamed and shown around.

## Now (built)

| Moment | Where | Detail in |
|---|---|---|
| Her in the doorway with him in front (0.35; centred silhouette since 0.37): the key screenshot. He sits centred below the door line, a dark silhouette with shining glasses, and never covers her, the crack or her toes. His face answers hers: a sweat drop when she comes in, fogged glasses and a blush when she asks to cuddle or leans on the frame, a small exhale when she leaves | Webcam view | [screen.md](screen.md) |
| Barefoot at the door in every outfit, painted toenails | Door | [her.md](her.md) |
| Outfit by activity (0.84, #90): her work blouse home from work, a knit sweater on the couch, your hoodie and slippers in the kitchen, the cream tee, pajama shorts before bed, the towel; her feet (socks, slippers) change her footsteps and show in the light gap | Door, the crack, the lap | her.md |
| Lean in (0.85, V12 #77): from Tuesday, hold your door and the right screen is his view through the crack; her yoga, the couch, the bath through the door ajar (her leg over the rim, the wine, the candles), the kitchen (on tiptoe for a mug), the sheet mask; the closer framing; the hall mirror round the corner, fogged by her steam. She can see you: "Enjoying the view?" | Right screen, webcam | [her.md](her.md) |
| Her gifts (0.84, #91): fluffy socks, knee socks, the Fury tee, a satin pajama set, the cat-ear hoodie; she wears one per slot a night | Door, the lap, selfies | her.md |
| Selfies (0.84, #92): the mirror selfie in your jersey (or her gift), under the duvet; a crop in her chat, the whole photo beside the phone | Her chat, the photo window | her.md |
| Lean visit: leaning on the frame, one foot against her calf, blush and wink | Door | her.md |
| The tease (0.81, #85): weekends, she leans in your doorway because she wants you. Look at her (the pointer on the webcam, an eye cursor) and he turns to her, the skills read EYES BUSY, Goodwill rises and three hearts fill her pink window, then a blown kiss. Ignored: "Baaabe.", then a pout. She aims for boss wind-ups and legendary drops | Door, her window | [her.md](her.md) |
| The bath (0.82, #88): weekends, her music through the bathroom door, candlelight in the gap when it's ajar. "Babe, bring my wine?": bring it and she takes the glass, foam to her shoulders | Door crack, her window | [her.md](her.md) |
| "Babe, towel!" (0.82, #93): bring it and she opens the door in her towel, steam behind her; ignore it and she comes to your door in her towel, dripping | Her window, door | her.md |
| On your lap (0.83, #86): Saturday on, at Goodwill 70, she sits on your lap to watch you play: the back of her head and her shoulder over the battle's left third, backlit by the screen; in the webcam, her on his lap. "ooh, shiny" on rare drops; ignored, she takes your mouse | Battle area, webcam, her window | [her.md](her.md) |
| Come to bed (0.81, #89): from Friday after 01:00, half asleep in your hoodie; "Coming, babe" ends the night on the green morning | Door, her window | her.md |
| Bare toes in the light gap under the door | Door | her.md |
| Through the crack (0.34): her at the kitchen counter from behind (bare legs, the hoodie, the pink clip), her bare feet on the sofa armrest in the TV light, the frosted shape in the bathroom door's glass with steam leaking out | Door crack | her.md, Peeking |
| She leans into your face from the right, over the whole screen, three poses (shh, hair twirl, chin on fist) | Whole screen | her.md |
| Morning vignette by how the night ended (0.32): green, asleep in your shirt hugging your pillow; yellow, asleep on her front in the plum camisole beside her lit phone (0.451.2; the code-drawn one of a release: back turned); red, asleep on the couch in the TV light; unplugged, an empty bed and a note "Hope the loot was worth it." Bare soles toward you in the first three | Morning screen | `drawHerBed` in `src/ui/her.ts` |
| Shower daydream (0.32, a thought bubble since 0.35): while she showers and you can hear it (headset off, no visit, not peeking), a thought bubble rises from his head in the webcam view: the frosted glass cabin, her blurred silhouette swaying, water streaks, steam, drips. The fog thickens through the shower; at the hair dryer cue the water stops and the glass clears bottom-up; it pops when she moves. In playtest builds (0.243.0, #344) the bubble shows Paweł's placeholder picture (`daydream_shower`, 72 x 72, its own 24 colours, raw) with the cabin's fog dithered over it (`DAYDREAM_FOG` 0.12 at the start to 0.62 at the end, cleared as the water stops); a release shows the cabin. | Webcam view, over the door's left half | `drawShowerPanel`, `daydream` in door.ts |
| Hoodie walk-by (0.32): green Mood at bedtime, she stops at your door in your dark gaming hoodie (guild logo, sleeves over her hands), sleepy: "Night, babe." "Don't stay up too late." (since 0.369.0 the toast no longer describes the hoodie: no game text says what she wears) Mood −5, no check, once a night, then bed | Door | [her.md](her.md) visit table |

| The morning's star polaroids (0.86, #94; one per earned star since 0.224.0): Breakfast (Sweet), her at the stove in an oversized tee; Trust (Unseen), her at the bedroom door with a mug in pyjamas and a cardigan; Chest (Deep), no one. AI placeholders in their own colours; without one Sweet shows the code-drawn photo of her at the stove from behind in your shirt | Morning screen | `polaroidFrame9`, `breakfast9` in the page's morning.js |
| Her in the cuddle break (0.86, #87; a picture since 0.225.0): the two of them on the couch, her head leaning into him, the right screen behind her window; four faces (a smile, eyes closed on her breath, annoyed, sleepy on a pass). AI placeholders for the playtests; the release shows the window over the dimmed battle | Cuddle window | `cuddleFace9` in the page's cuddle.js |

## How far it goes, and the content survey (#59)

**The rule (Paweł, 2026-12-24, 14:22; it replaces the older "General Mature" bar of 2026-11-19).** Fan service is openly sexy, but never explicit.
- **Allowed:** lingerie and underwear, cleavage, bare back, stomach and legs, slipped straps, undressing down to underwear, teasing poses and touch.
- **Not allowed:** bare nipples, genitals or bottom, see-through clothes over them, sex acts.
- She always reads as an adult woman. **Target: no Adult Only label on Steam.**
- Inside this line, Paweł decides what is sexy enough. A chat says a concern once, in one line, then builds it. His playtesters decide what is too much.

Steam's content survey is answered for what is really in the game, probably "Some Nudity or Sexual Content" (the design chat, 2026-12-24); the RPG adds fantasy violence. Check the
answer against this table before the store page goes up:

| Moment | What is shown | Outfit, pose | How far |
|---|---|---|---|
| Her at your door, the lean visit, the tease, come to bed | Her head to toe in the doorway | The set by activity (blouse, knit sweater, your hoodie, the cream tee, pajama shorts, the towel wrap), her gifts; standing, leaning on the frame, blowing a kiss | Suggestive |
| Bare feet, socks, the light gap | Her feet, painted toenails | Barefoot or socks | Nothing |
| The towel (the shower, "Babe, towel!") | Wrapped from chest to thigh, the hair turban, droplets | Standing in the doorway | Covered, nothing below the towel |
| The shower daydream, the hall mirror fogged | A blurred silhouette behind frosted glass, steam | No detail by design | Suggestion only |
| The bath (lean in, door ajar) | The tub's foot end: her leg over the rim out of the foam, the wine, the candles; her head and shoulders | Foam to her shoulders | The foam covers, never thins below the shoulders |
| Lean in (yoga, the couch, the kitchen, the sheet mask) | Her through a slit, at the camera's size | Yoga set, knit sweater, your hoodie (the tee riding up when she reaches), pyjamas | Suggestive |
| "Enjoying the view?" | Her looking back, blushing | As above | Suggestive |
| The lap sit | The back of her head and her shoulder over the battle; her on his lap in the webcam | The cream tee | Suggestive, no contact beyond sitting |
| The cuddle break | Her head leaning into him on the couch, in a T-shirt | Medium shot | Nothing |
| Selfies | A mirror selfie in your jersey (or her gift), under the duvet | Your jersey to mid-thigh; the duvet to her nose | Suggestive |
| The mornings | Asleep under a thick duvet, her feet out; on the couch wrapped; the empty bed | Covered | Nothing |
| Breakfast | Her at the stove from behind | Your shirt to mid-thigh | Suggestive |
| Caught | Her portrait, head and shoulders | The cream tee | Nothing |
| The big teases: Monday's zip | Her back, the dress opening under his hand to below her hips, one strap slipped | A navy dress, black briefs with a lace waistband that cover her | The most open picture in the game: bare back, underwear |
| The big teases: the desk, come to bed | Her over his desk, close; her in the bedroom doorway | Her home clothes, pyjamas | Suggestive, teasing touch |
| Her photos (the eight, 0.427.0) | Her in bed, on the couch, at the mirror | A camisole, his shirt, shorts, bare legs | Suggestive |
| The RPG | Heroes and enemies in fantasy armour, combat | Fantasy | Violence (fantasy, not realistic), no gore |

**Holds everywhere:** fictional adults who read as adults; the rule above; nothing in the RPG plays on real life
(#44). New cloth sits on her panel's sixteen colours so nothing reads see-through after the dither (0.84).

**She is an adult woman in every picture, and it must show** (Paweł, 2026-11-30: a strict Steam requirement and a line
we never cross; #209). Every drawing of her, stand-in or final, is checked before it ships:
- **Proportions:** her head (crown to chin) is about one seventh of her height, at most one sixth: crown to mid-thigh
  about 4.5 heads, crown to knee about 5.5; shoulders and hips about 1.6 heads wide, a waist between them; long legs;
  her foot about as long as her head. Lying down under the duvet, her hip is the highest point of the mound.
- **Face:** an oval that tapers to a defined chin, the eyes at the middle of her head (not low under a big forehead),
  a nose and lips, a slender neck, long lashes; blush light. Never a round face with tiny features.
- **No age cues:** no number that could read as her age (13 to 19) on her clothes or anywhere near her, no school
  uniform, no childlike props or poses.
- **The check:** a still of the picture beside her full figure at the same scale; if her head reads as more than a
  sixth of her height, or the face reads young, it is redrawn before it ships.

**Store-facing** (the capsule, key art and trailer, #60): the key art is the doorway with him in front (her in the
light, him a silhouette at the PC, the RPG glowing on the monitor), the game's whole joke in one frame. Capsule
alternatives: lean in through the slit (her yoga or the couch), the lap sit over the battle. Trailer beats: the
footsteps and the Tab to Excel, the caught scream, "Enjoying the view?", the lap sit's "My turn!", "Coming, babe", the
morning's feet under the duvet. Never in store art: the towel or the bath (the survey holds, but a store thumbnail is
read without the game's context).

## Planned (#22)

| Moment | Summary | Needs |
|---|---|---|
| "Wanna join?" | Once, night 5, forced shower. 30 to 60 s in she calls out; 10 s choice, landing on a legendary drop or a boss at 10%. Accept: fade to steam and a pixel heart, 60 s away, Mood to 0, "Glow" buff (+loot luck for the night), and the loot is lost. Decline: "...ok. Enjoy your goblins." Mood +20. The punchline of the gift. | Campaign night 5 (#3), autopilot (#15) |
| "How do I look?" | New outfit; turn the chair away (the RPG goes out of focus) and pick the compliment that names a visible detail. Answering without turning: Mood +15. | Visit types (#12) |

## Decisions

- **Shower silhouette** (0.32): under the blur she wears the towel outfit, so the figure stays suggestive
  even where the blur thins (the clearing glass shows calves and feet first). Only the sway and a small bob
  move her; the planned "rinsing hair, arms up" poses need pose art (#26). The panel shows only when you
  could hear the water (headset off), since the water is what already gives her location away.
- **Hoodie walk-by at bedtime, not "after 23:00"** (0.32): she goes to bed at midnight; the walk-by is her
  way there, so it hangs on that moment instead of a clock rule. Not green: she goes straight to bed.
- **Couch scene reuses the bed composition** (0.32): seen from the foot end, so the four vignettes read as
  one series and the soles stay the constant.

- **Attention as temptation** beats a pretty panel with nothing to do: every planned moment either costs
  RPG time or lands on a loot beat.
- **Doorframe date-night visit cut** (2026-11-16): too close to the built lean visit. Can come back later
  as a night-4+ version of the lean visit.
- The shower panel gives away her location; accepted, because the shower sound already does.
