import { RELEASE } from './build';
// Every tunable number lives here (docs/design/README.md, rules for builders).
// Times: night clock in minutes after midnight of the evening (20:00 = 1200, 01:00 = 1500).

/** One night of the week (NIGHT_SCHEDULE). */
export interface NightPlan { day: string; adds: string[]; hp?: number; visits: number; bed: number; end: number; dog: [number, number, number] | null; friends: number; friends1?: number; first?: string; teases?: [number, number]; eclipse?: boolean }   // eclipse: the Eclipse runs that night, week one only (#535)

export const T = {
  TEST_SKIP_INTRO: !RELEASE,     // testing only (#191): a small "Skip intro" button while the launch and the boys' chat hold the night; off in the release build (config/build.ts, #238)
  // --- Night clock ---
  NIGHT_START: 20 * 60,
  BEDTIME: 25 * 60,
  EARLIEST_SLEEP: 23 * 60,          // can't log off before 23:00 (closes the 'sleep at 20:00 for 3 stars' exploit)
  DAWN: 30 * 60,
  RUN_WARN_DAWN_MIN: 15,            // a run still going this close to dawn gets a warning: dawn loses it (#52, 1.4)
  SEC_PER_GAME_HOUR: 128,         // A1 (#277): the dungeon clock a third slower (was 96): 20:00 to 01:00 in about 8 real minutes. Everything on the game clock moves with it
  MENU_CLOCK_SPEED: 0.25,         // the night clock while you choose the next floor on the map (item windows do not slow anything, #49)
  COST_IDENTIFY_MIN: 10,
  COST_FURNITURE_MIN: 15,
  COST_LIST_MIN: 5,
  COST_TRAVEL_MIN: 4,               // A1, A2 (#277): was 15 (8 reached Monday only). A run pays it twice (there and back); the bot's five to nine runs a night ate more than half the clock. 4 puts a night at about 7.6 real minutes. Re-check after the loot is slower (#279): fewer trips will lengthen nights

  // --- The week (#56; docs/design/night.md, the week; claude/loot-night-week-one.md, approved for now 2026-11-24) ---
  // One entry a night, Monday first. adds: what comes in that night; everything from earlier nights stays on. The
  // numbers are that night's own: visits (how often she comes, x), bed (she goes to bed at this clock; 0 = she stays
  // up), end (the night ends at this clock: Monday, no Tiredness yet), dog ([first visit s, then every min, max s];
  // null = no dog), friends (the boys' calls tonight), teases (her tease visits tonight, min to max), first (in week one: her first visit is this type, early and safe:
  // a catch on it is let go, the night's new visit taught by happening; 2b in the week doc). After Sunday the week starts again with everything on (week
  // two is TBD: systems/week.ts). Ids not built yet sit in the list so they come in on their night once they are:
  // lean, mirror (#77, #59), mask, comeToBed, selfies, tease, lapSit, towelReq, bath, wine (#59). home: the Home app, the
  // devices and the battery (step 6, #57).
  // E1 (#280): visits Tue/Thu/Fri/Sat/Sun were 1.2/1.2/1.2/1.4/1.6: the seconds between demands were 112/41/26/34/32 against 81/34/38/27/24 (week one's row, within 20%)
  // O4 (#460; claude/loot-night-onboarding-route.md §5 and §10): the week as a route. Monday is the lie and the lean (holding the door IS the lean;
  // the quick glance is gone), her bed at 00:00 and her goodnight text; Noise is Tuesday's; chat visits, snack runs, the phone's Shop and Messages are
  // Wednesday's; the headset, run picks and the dog Thursday's; Goblin Fuel Friday's; cuddle visits Saturday's. friends1: the boys' calls in week one
  // (0: the boys' call is week two's, WEEK_TWO_ADDS), friends: the later weeks' value. O3 (#459) gates the rest by night: partyKeys (the other heroes' skills and their slots), curios, forge, appraiser and tree (the skill tree and
  // its tab) Tuesday; goodwill (its readout), zones (front and back) and auction Wednesday; flow (Flow and the Zone) and shard Thursday.
  NIGHT_SCHEDULE: [
    { day: 'Monday', adds: ['her', 'peek', 'lean', 'goodnight', 'q4'], hp: 0.27, visits: 1.25, bed: 24 * 60, end: 25 * 60, dog: null, friends: 0 },
    { day: 'Tuesday', adds: ['noise', 'tired', 'partyKeys', 'fuel', 'forge', 'appraiser', 'tree'], hp: 0.45, visits: 1.1, bed: 0, end: 0, dog: null, friends: 0 },
    { day: 'Wednesday', adds: ['chat', 'quip', 'onDesk', 'snack', 'shop', 'messages', 'goodwill', 'zones', 'auction', 'curios'], hp: 0.4, visits: 1.2, bed: 0, end: 0, dog: null, friends: 0, first: 'chat' },
    { day: 'Thursday', adds: ['headset', 'picks', 'dog', 'flow', 'shard'], visits: 1.0, bed: 0, end: 0, dog: [90, 120, 180], friends: 1, friends1: 0 },
    { day: 'Friday', adds: ['bed', 'witching', 'mask', 'comeToBed', 'selfies'], visits: 1.0, bed: 24 * 60, end: 0, dog: [90, 120, 180], friends: 1, friends1: 0 },
    { day: 'Saturday', adds: ['cuddle', 'tease', 'lapSit', 'towelReq', 'bath'], visits: 2.0, bed: 25 * 60, end: 0, dog: [90, 120, 180], friends: 1, friends1: 0, teases: [1, 2] },
    { day: 'Sunday', adds: [], visits: 3.6, bed: 25 * 60, end: 0, dog: [90, 120, 180], friends: 1, friends1: 0, teases: [2, 3], eclipse: true },
  ] as NightPlan[],
  WEEK_TWO_ADDS: ['phone', 'friends', 'home', 'wine'],   // the hall mirror is parked: the flat lean has no hall (2026-12-23). week two's first list (spec §5, parked): the phone ringing, the Home app, the hall mirror, the wine; on from the second Monday
  // --- The quiet easing (F2, #281; docs/design/balance-targets.md F2): a night unplugged twice in a row is eased from the third attempt, one step per attempt, at most EASE_STEPS_MAX,
  // gone when the night is passed; never visible. Enemy damage is NOT eased: it shows as a number on every hit (the hero's floating "-34"). ---
  EASE_FROM_FAILED: 2,            // the third attempt: after this many failed in a row
  EASE_STEPS_MAX: 2,              // the third and the fourth attempt
  EASE_ENEMY_HP: 0.1,             // per step: enemies' max HP x (1 - this); bars are proportional, a fight ends a little sooner
  EASE_VISIT_TIMER: 1.1,          // per step: her visit timer x this (fewer visits)
  EASE_TELL_SEC: 0.3,             // per step: her tell before a catch lasts this much longer
  WEEK_TWO_BED: 24 * 60,          // after the first week she goes to bed every night: this on weeknights, the weekend's own on Sat and Sun
  BEDTIME_WARN_MIN: 15,           // a night that ends at a set time (Monday) warns this long before

  // --- Her moments (the fan-service pass, #59) ---
  // The tease visit (step 1, #85): she wants you, not proof. No footsteps: her call, then the doorway.
  TEASE_CALL_SEC: 2,              // her soft "babe?" before she is in the doorway
  TEASE_SEC: 8, TEASE_ESCALATE_SEC: 6,   // she poses this long; ignored, once more ("Baaabe.")
  TEASE_LOOK_SEC: 3,              // looking at her this long in total: she's happy (a blown kiss) and goes
  TEASE_GOODWILL_PER_SEC: 4, TEASE_IGNORE_MOOD: 10,
  TEASE_FIRST_SEC: [50, 90] as [number, number],   // the first one this far into the night (play seconds)...
  TEASE_GAP_SEC: [70, 110] as [number, number],    // ...then one this long after the last, when real life is free
  TEASE_HOT_EARLY_SEC: 40,        // a boss wind-up or a legendary on the floor brings her up to this much early (the worst moments)
  // "Come to bed" (step 2, #89), Friday on: once a night after 01:00, half asleep in your hoodie
  BED_TEASE_AT: [25 * 60 + 10, 25 * 60 + 45] as [number, number],   // when she gets up for it (clock minutes)
  BED_TEASE_GOODWILL_MULT: 2, BED_TEASE_MOOD_MULT: 1.5,

  // --- Sleep debt ---
  SLEEP_DEBT_STEP_MIN: 15,
  SLEEP_DEBT_MAX: 20,
  // --- Tiredness: the live form of sleep debt ---
  TIRED_BASE: 10,                 // long day at work: everyone starts a bit tired
  TIRED_PER_DEBT: 3,              // starting tiredness = base + sleep debt x 3
  TIRED_FROM: 22 * 60,            // tiredness grows after 22:00...
  TIRED_PER_GAME_MIN: 0.25,       // ...+15 per in-game hour (dungeon clock only): fresh = microsleeps from about 00:30
  TIRED_YAWN: 30, TIRED_MICROSLEEP: 50, TIRED_SLUGGISH: 70, TIRED_WRECKED: 90,
  YAWN_EVERY_SEC: 60, YAWN_SEC: 2,
  MICROSLEEP_EVERY_SEC: [30, 50] as [number, number],
  WRECKED_MICRO_MULT: 2,          // F3 (#485, Paweł 12-18 15:54): at Tired 90+ (TIRED_WRECKED) microsleeps come this many times as often
  MICROSLEEP_CLOSE_SEC: 1.6,      // eyelids drift shut over this long; any click or key snaps them open
  SLUGGISH_TIMER_MULT: 0.85, SLUGGISH_FLOW_MULT: 0.75,

  // --- Monster ---
  MONSTER_PER_NIGHT: 3,           // topped up to this at night start once the Goblin Fuel is in (Tuesday on, F5); the Shop sells more
  MONSTER_DRAWER: 8,              // the drawer holds this many (the inspect window shows the slots; the Shop, #55, fills them)
  // Goblin Fuel as a rush with a bill (claude/loot-night-fuel-rush.md §2; F1 #483, F2 #484; systems/fuel.ts). Rooms are the floor's pips;
  // they tick in the dungeon only, when a room is left. The old boost (30% for 60 s, Tiredness -35) and sugar crash (15% slower 20 s) went.
  RUSH_ROOMS: 5, RUSH_ROOMS_HALF: 3,   // the rush's rooms, a full pour (85%+ in you) / a half (60%+)
  RUSH_ATTACK_MULT: 2,                 // the party's auto-attack speed in the rush (the dev panel's slider moves it live, §2c)
  RUSH_ATTACK_RANGE: [1.25, 2] as [number, number],
  RUSH_BOUNCE_HZ: 6,                   // F5 (#487): his leg's bounce in the rush (his shoulders bob, view only)
  CRASH_BLINK_EVERY: 3.2, CRASH_BLINK_SEC: 0.5,   // F5: the crash's slow blink (view only)
  TRICK_SIP_ROOMS: 1,                  // F4 (#486): the Trick pour's SIP, Extra fizz: this many more rooms of rush
  RUSH_ON_BOSSES: false,               // F2 (Paweł 12-19: a switch for the playtest): off, a boss fight pauses the rush and the crash
  RUSH_CD_MULT: 0.6,                   // skill cooldowns in the rush (they come back 1 / 0.6 as fast)
  CRASH_TIRED: 25, CRASH_ROOMS: 2,     // the bill when the rush ends: Tiredness and the crash's rooms, x the can's multiplier
  CRASH_MULT: 0.75,                    // the party's attack speed in the crash
  FUEL_BILL_MULT: [1, 2, 4] as number[],   // the bill's multiplier by cans drunk tonight (the 1st, 2nd, 3rd)
  FUEL_FAINT_AT: 4,                    // this can tonight knocks him out before the pour: the night ends as Sleep, dawn's sleep debt
  MONSTER_DRINK_FULL: 0.85, MONSTER_DRINK_HALF: 0.6,   // share drunk: the full rush / the half one / none (#61)
  MONSTER_FLUID_N: 80,            // drink particles in a can
  MONSTER_TILT_SPEED: 1.2, MONSTER_TILT_BACK: 2.0, MONSTER_TILT_MAX: 2.6,   // #414: back 2.0 (was 1.0), so letting go stops the flow; rad/s: hold Space to tilt, it eases back when you let go
  MONSTER_DRAWER_LETGO: 0.25,     // #396: let go of the drawer past this share of the way and it slides open by itself
  MONSTER_TAB_PULL_PX: 20,        // #396: scene px of drag up that lifts the tab all the way (the seal pops)
  MONSTER_TAB_ZONE_PX: 30,        // #396: the tab's zone is the can's top third and this many scene px above it
  // #398: the drink. He leans back in the chair (rad, about his hips) and tips his head back (rad, about the neck), his lower jaw
  // drops (rad, about its hinge); all of him moved [x, y] scene px so his head and the jaw stay in the picture. Each drop leaves the
  // hole along the can, then falls (#403: no sideways push any more, so the drops make one rope; MONSTER_LIPS, the near-mouth snap, went)
  MONSTER_HEAD_TILT: 1.1, MONSTER_LEAN: 0.2, MONSTER_JAW: 0.75, MONSTER_DRINK_SHIFT: [-86, 45] as [number, number],   // #411: 40 px left (was -46) so the IN YOU glass clears his head
  // #399: the Trick pour. Points a drop that goes down, x its height (fell under TRICK_HEIGHTS[0] px x1, then x2, x3, x4 from the
  // last), x the combo (+1 every TRICK_COMBO_STEP drops, at most TRICK_COMBO_MAX); a combo lands after TRICK_LAND_SEC off his mouth;
  // the four tiers (dev-only sliders, Paweł tunes them by hand); Sharp ears' length (real s), how much earlier and louder her steps come
  TRICK_DROP: 25, TRICK_HEIGHTS: [60, 110, 160] as [number, number, number], TRICK_COMBO_STEP: 10, TRICK_COMBO_MAX: 8, TRICK_LAND_SEC: 5,   /* #414: 5 s off his mouth (was 0.5), so a pause keeps the combo (a pour-and-pause pause lasts 2.8 to 4.2 s) */
  TRICK_TIERS: [1000, 5000, 12000, 25000] as [number, number, number, number],
  TRICK_LINE_PX: [120, 22] as [number, number],   // #411 the height lines, while the can is held: from this far left of his mouth to this far (scene px)
  // #410 the callouts as particles (render/trickCalls.ts, view only): the stack's base (scene px, the text's centre and top); the pop
  // (px below, s); the rise (px, s) and the drift to its side (px); at most TRICK_CALL_MAX hang, TRICK_CALL_GAP_PX apart, a push easing
  // over about 3 x TRICK_CALL_PUSH_SEC; it falls after TRICK_CALL_HANG_SEC (or when one more comes and the stack is full) under
  // TRICK_CALL_FALL_G px/s², drifting outward TRICK_CALL_FALL_VX px/s, gone after TRICK_CALL_FALL_SEC; one new at most every TRICK_CALL_NEXT_SEC
  TRICK_CALL_BASE: [112, 196] as [number, number], TRICK_CALL_POP_PX: 6, TRICK_CALL_POP_SEC: 0.12, TRICK_CALL_RISE_PX: 24, TRICK_CALL_RISE_SEC: 1,
  TRICK_CALL_DRIFT_PX: 3, TRICK_CALL_MAX: 3, TRICK_CALL_GAP_PX: 15, TRICK_CALL_PUSH_SEC: 0.08, TRICK_CALL_HANG_SEC: 1.3,
  TRICK_CALL_FALL_G: 90, TRICK_CALL_FALL_VX: 12, TRICK_CALL_FALL_SEC: 1.1, TRICK_CALL_NEXT_SEC: 0.35,
  TRICK_EARS_SEC: 180, TRICK_EARS_EARLY: 2, TRICK_EARS_VOL: 1.5,
  // the Goblin Fuel try-out (#400, playtest builds only): the can on the title, grid px (its base 6 px above the BUILD line),
  // its shake (a burst of whole-pixel jitter within 1 px at the end of every cycle, a new offset every JITTER s; view only),
  // the cans in the drawer each try, and where the break's right-screen picture sits so its window is in the frame's middle
  FUEL_CAN_XY: [12, 293] as [number, number], FUEL_CAN_SHAKE_EVERY: 3, FUEL_CAN_SHAKE_SEC: 0.4, FUEL_CAN_JITTER_SEC: 0.05,
  FUEL_TRY_CANS: 3, FUEL_TRY_EB_X: 74,
  MONSTER_POUR_SPEED: 90,         // px/s: a drop leaves the hole this fast along the can (a full can; 60% of it nearly empty). #403: no sideways push: one rope
  // #403, the heavy can and the rope. Out of the hole at most this many drops a second, from FLOW_MIN at FLOW_A0 rad of tilt to
  // FLOW_MAX at FLOW_A1 (on the tilt's square: gentle is slow and thin, steep is fast); a glug every GLUG_SLOW (gentle) to GLUG_FAST
  // (steep) s while it flows, for GLUG_SEC: the flow x GLUG_BOOST and out x GLUG_SPEED faster, so the arc jumps. The can follows the
  // mouse on a spring (rad/s, damping: about 0.2 s behind, a little overshoot) and swings SWAY_PX (2 px close to his mouth, 4 from
  // SWAY_HIGH px above it) every SWAY_SEC
  MONSTER_FLOW_MIN: 3, MONSTER_FLOW_MAX: 50, MONSTER_FLOW_A0: 0.5, MONSTER_FLOW_A1: 2.4,
  MONSTER_GLUG_SLOW: 0.75, MONSTER_GLUG_FAST: 0.45, MONSTER_GLUG_SEC: 0.15, MONSTER_GLUG_BOOST: 2.2, MONSTER_GLUG_SPEED: 1.35,
  MONSTER_CAN_SPRING: 11, MONSTER_CAN_DAMP: 0.55, MONSTER_SWAY_PX: [2, 4] as [number, number], MONSTER_SWAY_HIGH: 160, MONSTER_SWAY_SEC: 1.15,
  // #414 pour and pause (2026-12-12): he swallows slowly and his mouth is small, so the drink is poured in bursts: was 30 and 14
  // #416 (2026-12-12 12:22): he swallows faster (3.5 -> 8), so a skilled hand pours the whole can in one go, easing off now and then
  MONSTER_SWALLOW: 8, MONSTER_MOUTH_CAP: 8,   // particles per second he can swallow; what fits in his mouth before it spills
  // #404 a gulp per mouthful: he swallows this many drops a gulp (at MONSTER_SWALLOW a second, at most 3 gulps a second), or what is
  // left in his mouth once nothing has come in for MONSTER_GULP_FLUSH_SEC. The IN YOU bar steps on each gulp.
  MONSTER_GULP_MOUTHFUL: 6, MONSTER_GULP_FLUSH_SEC: 0.4,   // #416: 6 (3 at 0.295.0's slower swallow, 10 before), a gulp about every 0.75 s
  // #413 the mouth as a cup (view only): the level in his mouth eases over about MONSTER_POOL_EASE_SEC; while a drop was caught within
  // MONSTER_INFLOW_SEC the stream runs on from the rope's end into the pool (a MONSTER_FILM_PX film along the jaw if it lands there first);
  // the tongue shows only while the jaw is open MONSTER_TONGUE_OPEN or more; the scene keeps at most MONSTER_CATCH_VIEW_CAP catches
  MONSTER_POOL_EASE_SEC: 0.08, MONSTER_INFLOW_SEC: 0.12, MONSTER_FILM_PX: 2, MONSTER_TONGUE_OPEN: 0.4, MONSTER_CATCH_VIEW_CAP: 24,
  // #404 the fizz: how it follows the drops coming out (a smoothed rate; FUEL_FIZZ_RATE drops a second is the preview's level, 0.6,
  // its square root above and below); the first loop full at FUEL_FIZZ_FULL, the second (denser) from DENSE[0] to DENSE[1] of the
  // first's level at 1; the second loop a touch faster, so the two never line up.
  // #409 Goblin Fuel's music: the loop under the break dips FUEL_MUS_STING_DB under a stinger (for FUEL_MUS_STING_HOLD of its length,
  // back over FUEL_MUS_STING_BACK_SEC), FUEL_MUS_HER_DB under any sound of hers, held FUEL_MUS_HER_HOLD_SEC past its end (her steps come 0.45 to 0.8 s apart: a walk is one
  // dip), then back over FUEL_MUS_HER_BACK_SEC and
  // FUEL_MUS_JINGLE_DB under the jingle; it stops at the jingle's silent beat (FUEL_MUS_SILENT_SEC into it: 8 beats at 140 bpm) over
  // FUEL_MUS_STOP_SEC; AGAIN, BACK, Esc or closing cut everything over FUEL_MUS_CUT_SEC. Two stingers within FUEL_MUS_SAME_SEC: only the
  // higher. The RPG's and Excel's music hold silent under it (their own fade, MUSIC_FADE).
  FUEL_MUS_STING_DB: 6, FUEL_MUS_STING_HOLD: 0.6, FUEL_MUS_STING_BACK_SEC: 0.4, FUEL_MUS_HER_DB: 12, FUEL_MUS_HER_HOLD_SEC: 0.6, FUEL_MUS_HER_BACK_SEC: 0.5,
  FUEL_MUS_JINGLE_DB: 12, FUEL_MUS_SILENT_SEC: 8 * 60 / 140, FUEL_MUS_STOP_SEC: 0.02, FUEL_MUS_CUT_SEC: 0.2, FUEL_MUS_SAME_SEC: 0.15,
  // #417 the break's pace (Paweł, 2026-12-12: each step cuts to the next almost the moment its last action is done): the hold after
  // the can is set down (its settle bounce plays out), after the tab's pop (the pop and the first hiss), after the can is empty; the
  // drink's verdict shows at the top of the throw step for its first FUEL_DRINK_VERDICT_SEC; the throw ends on contact (the can drops
  // in below the bin's rim, or first lands outside it): the jingle then, the window or the try-out's card FUEL_TOSS_CLOSE_SEC later.
  // Run picks (docs/design/run-picks.md, Paweł 2026-12-11; start values): kills fill the run bar (a normal kill RP_KILL, an elite RP_ELITE,
  // the Abbot RP_MINI, a boss RP_BOSS); fill n needs RP_BASE x RP_GROW^(n-1); at most RP_MAX picks a run; RP_REROLLS a run; a skip
  // starts the bar RP_SKIP_FILL full; a run from a checkpoint starts with RP_CHECKPOINT_PICKS[floor] waiting.
  RP_KILL: 1, RP_ELITE: 5, RP_MINI: 10, RP_BOSS: 25, RP_BASE: 14, RP_GROW: 1.25, RP_MAX: 10, RP_REROLLS: 1, RP_SKIP_FILL: 0.25,
  RP_LOUD_CAP: 3,                 // RP9 (Paweł 2026-12-13 19:10): after a night's 3rd loud card the loud slot draws a normal card until morning
  RP_CHECKPOINT_PICKS: { 6: 2, 11: 4 } as Record<number, number>,
  // RP11 (0.314.0) tuned Sunder's cap, Cold Bolt, Chain Fire, Pyre, Hollow Bones, The Great Bell and Jackpot on the paired bench's
  // fair, frontier and boss modes (docs/design/run-picks.md, As built RP11: the per-card table).
  // the cards' own numbers (RP10, spec §5c): Marked for Death's crits (seconds), Overflow's shield cap (a share of max HP), Dawnbreak's
  // stun, Tally's count
  RP_MARKED_SEC: 6, RP_TALLY_EVERY: 20,
  // the loud cards' (RP3): Blood Frenzy's stack (a kill's attack speed, for so long, at most so many)
  RP_FRENZY_PER: 0.3, RP_FRENZY_SEC: 3, RP_FRENZY_MAX: 5,
  // RP7 and RP10 (spec §5b, §5c; RP8 and RP11 tune them into the band): Measured Blows (Slash's hit on the second enemy, a share of the
  // first), Sunder (a Stab's share of extra damage on its target, at most), Cold Bolt (Bolt's multiplier on an enemy under this share of
  // its health), Kindling (extra damage taken after a Fire hit, so long), Quickening (seconds off each healed hero's skills), Deep Pockets
  // (items a cleared floor leaves), Gilded Floors (gold piles' size), To the Last (the health a downed hero comes back with), Chain Fire
  // (the share of Fire's hit the enemies beside its target take), Brand (the next skill hit's multiplier on Frost's target), Pyre (a share
  // of max health burned over so long), Jackpot (epics an elite drops)
  RP_MEASURED_SHARE: 1, RP_SUNDER_PER: 0.1, RP_SUNDER_MAX: 0.6, RP_COLDBOLT_MULT: 3, RP_COLDBOLT_BELOW: 0.7,
  RP_TOLL_SEC: 1, RP_CONFESSION: 0.7, RP_PYRE_PCT: 0.6, RP_PYRE_SEC: 3, RP_PYRE_BOSS: 0, RP_CHAIN_FIRE: 1.25, RP_GREAT_BELL: 3, RP_ELITE_BLOOD: 3,    // the relics' and older cards' numbers
  RP_SET_HUNTER: 2, RP_JACKPOT_EPICS: 4,
  RP_KINDLING_PCT: 0.5, RP_KINDLING_SEC: 4, RP_QUICKEN_SEC: 3, RP_DEEP_POCKETS: 1, RP_GILDED_MULT: 1.15,
  // #428 his satisfied ahh: once a drink, when the share drunk is MONSTER_DRINK_HALF or more, as his jaw starts closing; a cough this recent
  // makes it wait until the cough has finished. The cough plays at a random pitch of plus or minus FUEL_COUGH_JITTER (audio only).
  FUEL_AHH_COUGH_SEC: 0.6, FUEL_COUGH_JITTER: 0.03,
  FUEL_HOLD_GRAB_SEC: 0.35, FUEL_HOLD_OPEN_SEC: 0.4, FUEL_HOLD_DRINK_SEC: 0.35, FUEL_DRINK_VERDICT_SEC: 2, FUEL_TOSS_CLOSE_SEC: 0.5,
  FUEL_FIZZ_RATE: 8, FUEL_FIZZ_FULL: 0.6, FUEL_FIZZ_DENSE: [0.6, 0.9] as [number, number], FUEL_FIZZ_RATE2: 1.07, FUEL_FIZZ_SMOOTH: 0.15,
  MONSTER_TOSS_PULL: 62,          // the slingshot's reach, throw px (#397: was PULL_MAX in fuelPhysics.ts)
  MONSTER_TOSS_LAUNCH: 17,        // its strength: px/s per px pulled (#397: was LAUNCH 13. At 13 a full pull already reaches the far wall from the new hand, but bank shots almost vanish (2 of 1,537 pulls); 17 brings them back to the old count, test/toss.ts)
  MONSTER_FLOOR_CANS_MAX: 40,     // missed throws kept on the floor
  // #401, the misses as a mess (systems/pile.ts): a miss rolls in 3D to its own spot in a band round the bin (cm in front of (+) and
  // behind (-) the bin's centre), how far it rolls (cm), how long (s: a base plus its distance at this speed, within the range), the
  // rock at its end, the rise to upright and the tip onto what it leans on; how often it ends standing, leaning on the bin, on a
  // standing can or across a lying one (each tried when it can), and how often a sticky stain lies under it (its radius, cm)
  PILE_BAND: [-30, 55] as [number, number], PILE_ROLL_CM: [15, 65] as [number, number],
  PILE_ROLL_SEC: [0.5, 1.5] as [number, number], PILE_ROLL_CM_PER_SEC: 90, PILE_ROCK_SEC: 0.3, PILE_RISE_SEC: 0.22, PILE_TIP_SEC: 0.2,
  PILE_ODDS: { stand: 0.14, leanBin: 0.3, leanCan: 0.35, cross: 0.35 },
  PILE_STAIN_CHANCE: 0.3, PILE_STAIN_CM: [4, 8] as [number, number],
  MONSTER_SWISH_FLOW: 0.15,       // clean bin shot: a little Flow
  // Phone declines: costs less than ignoring, more than answering
  MOM_DECLINE_MOOD: 3, MOM_CALLBACK_SEC: [40, 60] as [number, number],
  // Door peek (hold the door)
  // Peeking: hold the door. It opens to a narrow crack in PEEK_OPEN_SEC, then creeps wider to PEEK_CRACK_MAX over
  // PEEK_CREEP_SEC (fractions of the door's width). Narrow shows the kitchen, medium the bathroom, wide the far end.
  PEEK_OPEN_SEC: 0.5, PEEK_CRACK_MIN: 0.15, PEEK_CRACK_MAX: 0.66, PEEK_CREEP_SEC: 7,
  PEEK_SEEN: { hallway: 1.4, living: 0.45, tv: 0.18 } as Record<string, number>,
  PEEK_SEEN_SPARE_SEC: 0.3,   // seen while she is in the hallway already (#593): at least the alt-tab's lag and this much before she looks
  // Lean in (fan-service 7 and 12, V12 #77; grid doc 7l), from Monday (O4): hold the door open past LEAN_DELAY and the
  // right screen is his view through the crack. Eyes busy the whole time; she can see you
  LEAN_DELAY: 0.6,
  // Holding the door is his turn (LEAN_DELAY, view only; #381); the slit opens; the flat scrolls (claude/loot-night-lean-rooms.md)
  LEAN_OUT_SEC: 0.3,              // letting go: back to the desk about twice as fast as the turn in (view only)
  LEAN_OPEN_SEC: 0.3,             // the slit opens from shut to its full width (view only)
  LEAN_SPEED: 360,                // the scroll's top speed, grid px a second: the whole flat (3679) in about 10 s (the dev slider sets it live)
  LEAN_SPEED_RANGE: [160, 800],   // the dev slider's range
  LEAN_PUSH_PX: 80, LEAN_PUSH_DEAD: 10, LEAN_PUSH_EASE: 0.08,   // CSS px of mouse for the top speed; under DEAD it stands still; seconds to answer
  LEAN_STOP_PX: 8, LEAN_REST_PX: 45,   // a nudge back this big stops the scroll; this much more that way is still a stop, then it pushes the other way
  LEAN_ON_HER: 0.35,              // x the speed while she is in the slit
  LEAN_NEAR: [60, 200] as [number, number],   // this near her (grid px) the view slides up or down to her picture
  LEAN_FIRST_AWAY: 420,           // the first lean ever opens this far to her right
  LEAN_SEE_PX: 40,                // her pixels in the slit before he sees her: only then can she notice him
  LEAN_HINT_MOVE: 0.04,           // this much of the flat scrolled counts as "moved": the move hint goes, banked
  LEAN_SLIT: 160,                 // px: the door always opens to its full width (Paweł, 2026-12-23, #585; it was 24 to 160 on the wheel)
  // Her glances toward your door, in seconds of him watching her (Paweł, 2026-12-23, #586: it was 5 to 12 each time, and a new lean started it over):
  LEAN_LOOK_GAP: [2, 4.5] as [number, number],    // the first glance
  LEAN_LOOK_AGAIN: [1.2, 2.5] as [number, number],   // every one after it: she has felt it now
  LEAN_MEMORY_SEC: 15,            // letting go and leaning back in within this long, or while the bar holds anything: she goes on from where she was
  SPOT_TELL_SEC: 0.5,             // her tell: she pauses, her head turns (let go now)
  LEAN_LOOK_SEC: 1.6,             // then she looks this long
  LEAN_TELL_BAR: 0.3,             // every glance leaves this much on the red bar, dodged or not: the 4th or 5th in a row spots him
  LEAN_SPOT_RATE: 0.7,            // ...and this much a second while she looks: one full look spots him, 1.5 s after her tell begins
  LEAN_SPOT_DECAY: 0.05,          // the bar drains this fast while he isn't watching her
  LEAN_FIRST_SAFE_SEC: 4,         // the first lean ever: no tell this soon
  // spotted (watching her H4, #481): "Enjoying the view?", then she comes to check, a peek from the room she's in (near or far);
  // the reward is gone (it was Goodwill +10 at 40+, else Mood +5). The slit opening creaks into her Noise bar, from Tuesday:
  LEAN_OPEN_NOISE: 5,             // x her hearing now (next door x2: +10; far x0.5: +2.5); a chip at your door
  MASK_BEFORE_BED_MIN: 45,        // the sheet mask: once, in the last this-many minutes before she goes to bed
  LEAN_CHANCE: 0.25, LEAN_MOOD: -2,      // a visit where she only leans on the frame and looks
  // The dog: pops up for attention; ignored 1-3 times -> bumps the desk, cables out
  // when he comes is the week's (NIGHT_SCHEDULE dog: first at 90 s, then every 120 to 180 s; the build's 50 and 70 to 120 before #56)
  DOG_AGAIN_SEC: [25, 40] as [number, number], DOG_WAIT_SEC: 12, DOG_WHINE_NOISE: 0.6,
  DOG_PET_RATE: 0.0064, DOG_SWEET_MULT: 3, DOG_FAST: 1100,  // per grid px stroked across his head; faster than this (grid px/s) and he flinches (V6: was 0.0032 / 2200 in 2x desk px)
  // She leans into your face (only when she is happy): sweet-talk her away
  // The lap sit (fan-service 10, #86): from Saturday, with this much Goodwill a chat visit becomes her on your lap
  LAP_GOODWILL: 70,
  // What she wears (fan-service 3, #90): home from work, getting ready for bed; her feet change her footsteps
  WORK_CLOTHES_UNTIL: 21 * 60,    // weekdays: her work blouse till then
  BED_CLOTHES_FROM: 23 * 60 + 30, // on her phone in the bedroom after this: her pajama shorts
  SLIPPERS_EARLY_SEC: 2, SLIPPERS_STEP_VOL: 1.4,   // slippers: her steps start this much earlier, louder
  SOCKS_STEP_VOL: 0.6,            // socks: quieter, and heard only from the hallway (the far stage's 2 s are silent)
  // Her gifts (fan-service 4, #91; trade-offs Paweł 2026-11-26)
  GIFT_GOODWILL: 20,              // the first time she wears one
  // Selfies (fan-service 5, #92): her texts after midnight (the waking meter's) carry a photo this often
  SELFIE_CHANCE: 1 / 3,
  SELFIE_SEC: 60,                 // not opened in this long: "Jessie unsent a photo."
  SELFIE_GOODWILL: 5,             // opening one, the first time
  GIFT_FURY_CATCH_MOOD: 0.5,      // the Goblin Fury tee: a catch costs half the Mood...
  GIFT_FURY_PEEK: 2,              // ...but peeks weigh this much more in her visits
  GIFT_PJ_BED_MIN: 30,            // the pajama set: on nights she goes to bed, this much earlier...
  GIFT_PJ_WAKE: 1.25,             // ...and the waking meter fills this much faster
  GIFT_CAT_TEASES: 1,             // the cat-ear hoodie: one more tease a night (any night)...
  GIFT_CAT_GOODWILL: 1.5,         // ...and looking at her pays this much more
  LAP_SIT_SEC: 20,                // she stays this long at most (or till the chat's three are asked)
  LAP_SIT_ASK_SEC: 10,            // each question waits this long; ignored, she takes your mouse...
  LAP_MOUSE_SEC: 3,               // ...for this long (skills blocked: SHE HAS THE MOUSE), unless you answer her
  LAP_SAY_SEC: 2,                 // "ooh, shiny" by her head on a rare or better drop
  LAP_CHANCE: 0.4, LAP_MIN_GAP_SEC: 180, LAP_ASK_SEC: 8, LAP_QUESTIONS: 3, LAP_CALM_SEC: 60,

  // --- Flow ---
  FLOW_MIN: 1, FLOW_MAX: 3, FLOW_BUILD_SEC: 60, FLOW_DECAY_MULT: 2,
  FLOW_GLOW_STEP: 0.5, FLOW_GLOW_SEC: 1,   // the corner's Flow text glows each time the multiplier passes a step of 0.5 (#49)

  // --- Dungeon ---
  BATTLES_PER_FLOOR: 3,           // a boss floor's fights (pack, pack, the boss) and the save's first floor's (floors of rooms, #453)
  FLOOR_FIGHTS: [3, 3, 5],        // floors of rooms (#453): fights a floor by act (the Shadow Crypt, the Ossuary, the Iron Saint)...
  // O8 (#464; route §11.2): one placed loot highlight a night, Thursday to Saturday (week one only; the day index from Monday 0)
  LOOT_HIGHLIGHT: { 3: 'goblin', 4: 'set', 5: 'legend' } as Record<number, 'goblin' | 'set' | 'legend'>,   // Thursday the goblin room, Friday the first set piece, Saturday a legendary
  FLOOR_FIGHTS_SPREAD: 1,         // ...each floor this many more or fewer at random, never under 2
  ROOM_ELITE_CHANCE: 0.35,        // a floor has one elite room this often (never the first, never the save's first floor)
  ROOM_CHEST_CHANCE: 0.15,        // ...a locked chest room
  ROOM_GOBLIN_CHANCE: 0.1,
  FLEE_GUARD_SEC: 0.35,           // Flee (#454): its window answers nothing this soon
  FLEE_RUN_SEC: 1.2,              // ...the party runs off the left edge and the battle area dithers to dark over this
  FLEE_RUN_PACE: 240,             // ...grid px a second
  FLEE_FADE_IN_SEC: 0.8,          // ...then the town fades in
  FLEE_LIT_BLINK: [0.12, 0.24] as [number, number],   // K4 (#531): FLEE lit gold when a fight turns, its one blink's dark beat (s after it lights)
  SHARD_DROP: 0.05,               // the Halo Shard (#455): a won fight drops one this often (from Tuesday)...
  SHARD_DROP_BIG: 3,              // ...this many times as often when an elite or a boss was in it
  SHARD_MAX: 2,                   // ...never a third held
  DARK_STEPS: [0, 0.07, 0.14, 0.22, 0.30],   // the dark by depth (#456, look only): the room's light, by the floor's place in its act (the boss floor last)
  DARK_VIGNETTE: [0, 0.1, 0.2, 0.4, 0.6],    // ...and its Bayer vignette toward the edges        // ...a room the loot goblin runs through
  CHECKPOINT_EVERY: 5,
  WALK_SEC: 2,                    // C2 (#279): was 4, the walk to a fight is now this long; after a curio's fight the walk goes on as if half of this had passed (the pack plants at PACK_PLANT_SEC)
  // the floor's door (#178; systems/dungeon.ts): after the last fight (and any curio behind) the walk goes on DOOR_PLANT_SEC,
  // then the door is placed in the corridor just off the right edge (or beyond the loot still lying ahead: he picks it all
  // up on the way) and comes up at DOOR_PACE. At DOOR_X the scroll stops; the doors swing open over DOOR_OPEN_SEC and the
  // party marches to it at EXIT_PACE on the stopped floor, each hero stepping in through it over EXIT_FADE_SEC. The route
  // choice opens when the last is through.
  DOOR_PLANT_SEC: 0.4, DOOR_PACE: 110,
  DOOR_ENTER_X: 378, DOOR_X: 294,  // grid px (core/arena.ts), the door's centre: placed here (its wall just off the 334 px area), stops here
  DOOR_OPEN_SEC: 0.7, EXIT_PACE: 84, EXIT_FADE_SEC: 0.4,
  // a path taken (#181): the map fades to black over DESCEND_FADE_SEC while the party goes down the stair (the
  // rpg_descend sound: three steps, the next door's latch at about 1.56 s); at DESCEND_SEC the next floor starts and
  // fades in over FLOOR_FADE_SEC, with the door creaking open
  DESCEND_SEC: 1.62, DESCEND_FADE_SEC: 0.35, FLOOR_FADE_SEC: 0.9,
  // the way in (#210, #211): every floor starts at a door on the left, the mirror of its exit. It opens over
  // ENTRY_OPEN_SEC as the floor fades in; the front hero steps out of the dark at ENTRY_FIRST_SEC, the others
  // ENTRY_GAP_SEC apart, each taking ENTRY_STEP_SEC to step down off the sill and walking at ENTRY_PACE to his place;
  // once all are there the walk begins and the door swings shut over ENTRY_SHUT_SEC, going away with the corridor.
  // Floor 1 from town is the cathedral's great door (ENTRY_BIG_X), a run from a checkpoint the interior one.
  ENTRY_X: 30, ENTRY_BIG_X: 36,   // grid px (core/arena.ts): the door's centre, its wall running off the left edge (the last hero, at 21, stops in its doorway)
  ENTRY_OPEN_SEC: 0.7, ENTRY_FIRST_SEC: 0.45, ENTRY_GAP_SEC: 0.28, ENTRY_STEP_SEC: 0.25, ENTRY_PACE: 84,
  ENTRY_SHUT_SEC: 0.55, ENTRY_SHUT_SMALL_SEC: 0.3,   // the great door's leaves meet on rpg_greatshut's boom (0.42 s in), the interior door's on rpg_doorshut's (0.22 s)
  ENTRY_GONE_X: -90,              // the door is forgotten once the corridor has taken it this far off the left edge
  // the cathedral in town (#210; ui, not rules: the bots go straight in): its great doors swing open over
  // GATE_OPEN_SEC with the rpg_cathedral sound, the town fades to black over GATE_FADE_SEC from GATE_FADE_AT, and the
  // run starts at GATE_SEC (the first floor then fades in, FLOOR_FADE_SEC)
  GATE_OPEN_SEC: 0.95, GATE_FADE_AT: 0.75, GATE_FADE_SEC: 0.45, GATE_SEC: 1.45,
  // The town portal's teleport home (#309; docs/design/town-portal.md): seconds from the click. The map fades out
  // (TP_FADE_DELAY, then TP_FADE_OUT), a dark beat of TP_DARK in which the run is banked, Ravenhold fades in over TP_FADE_IN
  // with the portal opening (TP_OPEN); TP_OUT_AT after the fade in starts the party steps out one by one, TP_OUT_GAP apart
  // (each dithers in at the mouth for TP_OUT_IN, then steps forward; TP_OUT in all), the portal closes TP_CLOSE after
  // TP_CLOSE_AFTER past the last one, the run card follows TP_CARD_AFTER later, and TP_WAIT after the last one is out they
  // walk home TP_WALK_GAP apart, each taking TP_WALK_SEC for the way (the pace follows the path's length).
  // The battle area and the side panel ignore clicks until the fade in ends.
  TP_FADE_DELAY: 0.2, TP_FADE_OUT: 0.5, TP_DARK: 0.4, TP_FADE_IN: 0.8, TP_OPEN: 0.4,
  TP_OUT_AT: 0.4, TP_OUT_GAP: 0.3, TP_OUT_IN: 0.35, TP_OUT: 0.8, TP_CLOSE: 0.35, TP_CLOSE_AFTER: 0.05, TP_CARD_AFTER: 0.1,
  TP_WAIT: 2.5, TP_WALK_GAP: 0.3, TP_WALK_SEC: 8,
  TP_MUSIC_OUT_SEC: 1,   // the crypt's music fades out over this from the click
  SWING_FIT: 0.9,                 // F2: a swing never lasts longer than this share of the gap to the next attack (only a rush reaches it)
  SWING_SEC: 0.42,                // a melee hit's weapon swing (the Knight, the Rogue; #97): wind-up, the cut, back to the guard
  // the boys' chat between the calls (#109; systems/boys.ts): text pacing only, no effect on play
  BOYS_GAP_SEC: 40,               // at least this long (night seconds) between two posts
  BOYS_SAME_GAP_SEC: 240,         // ...and between two posts for the same moment
  BOYS_RANDOM_SEC: [150, 240] as [number, number],   // a line with no moment of its own, now and then in the dungeon
  BOYS_THREAD_MAX: 30,            // The Boys' chat keeps this many lines
  // the party's voices (#248; docs/design/party-voices.md): text pacing only, no effect on play
  PARTY_BUBBLE_GAP_SEC: 8,        // the bubbles (#249): at most one triggered line this often
  PARTY_AMBIENT_SEC: [25, 45] as [number, number],   // ...and a line with no moment of its own, now and then in the dungeon
  PARTY_HOLD_SEC: 4,              // a moment that can't be shown yet (a cast bar, a curio's window) waits this long, then it's gone
  PARTY_TEXT_GAP_SEC: 40,         // the Boys' chat (the real-life lines only since #249): between two posts
  PARTY_SAME_GAP_SEC: 240,        // two lines for the same moment
  PARTY_REPEAT_SEC: 900,          // a line is not said again within 15 min (night seconds, counted across the nights)
  PARTY_THREAD_ONE_IN: 4,         // about one turn in four is a thread (a 2 to 4 line exchange)
  PARTY_SHOW_BASE_SEC: 2.2, PARTY_SHOW_PER_CHAR: 0.08, PARTY_SHOW_MAX_SEC: 6,   // how long a line is on show: its reading time
  PARTY_FOLLOW_SEC: 0.3,          // a thread's next turn is picked this long after the line before it ends
  // away texts and coming back (#251; party-voices 5b): text pacing only, no effect on play
  AWAY_GRACE_SEC: 12,             // out of the RPG's front this long before the first text (and before it counts as an absence)
  AWAY_TEXT_SEC: [7, 12] as [number, number],   // ...then a text this often (a thread counts as one)
  AWAY_NAG_SEC: 30, AWAY_MUTINY_SEC: 70,        // the tiers: they notice from the grace, nag from here, give up from here
  AWAY_MAX_TEXTS: 10,             // an absence's texts; after these only the events
  AWAY_THREAD_TURN_SEC: 2.5,      // the next turn of a thread over the phone
  AWAY_DOING_CHANCE: 0.25,        // a text about what the party is doing without him (a fight, a walk) instead of the tier's
  AWAY_HOLD_CHANCE: 0.5,          // ...and, with a rare on the floor holding, one with its real timer
  AWAY_AGAIN_COUNT: 3, AWAY_AGAIN_WINDOW_SEC: 300,   // the third absence in five minutes opens on the "again?" lines
  AWAY_EVENT_MAX: 2,              // events during the grace wait for it (the newest two)
  AWAY_BACK_MIN_SEC: 12,          // the welcome back, after an absence this long...
  AWAY_BACK_WITHIN_SEC: 1,        // ...within this long of the game coming back to the front
  // Ravenhold's chat (#252; docs/design/town-chat.md): the bubbles' own timings are the 0.154.0 town's (a bubble 2.2 s + 0.08 s a
  // character, clamped 2.6 to 4.4; then 1.2 to 3.4 s of nothing); the new numbers are the threads, the repeat floor and the cast.
  TOWNCHAT_FIRST_SEC: 1.5,        // the first bubble, this long after the town is first drawn
  TOWNCHAT_SHOW_SEC: [2.6, 4.4], TOWNCHAT_SHOW_BASE_SEC: 2.2, TOWNCHAT_SHOW_PER_CHAR: 0.08,
  TOWNCHAT_GAP_SEC: [1.2, 3.4],   // between two turns (a turn is a single line or a whole thread)
  TOWNCHAT_REPEAT_SEC: 900,       // a line (a thread is one line) is not said again within 15 min of town time, counted across visits and nights
  TOWNCHAT_THREAD_P: 0.25,        // about 1 turn in 4 is a thread
  TOWNCHAT_REPLY_SEC: [0.5, 1.0], // the answer comes this long after the bubble before it ends
  TOWNCHAT_REPLY_PX: 220,         // ...from the nearest player in sight within this many px of the one who spoke; none, the thread just stops
  TOWNCHAT_THREAD_WAIT_SEC: 2.5,  // an answer that cannot be shown yet (no room, nobody ready) is waited for this long
  TOWNCHAT_ECL_P: 0.35, TOWNCHAT_ECL_REPEAT_SEC: 180,   // the Eclipse's Sunday (E5, #538): this share of the turns is one of its own lines, each at most once in this long (a start value, 45 before #550); none free: the usual chat
  TOWNCHAT_TEASE_P: [0.125, 0.125, 0.25, 0.25, 0.25, 0.25, 0.5],   // week one before the Eclipse (E6, #547), Monday to Sunday: this share of the turns is about it
  TOWNCHAT_THREAD_REST_SEC: 0.8,  // a thread's extra lines rest the chat this long after it (so threads do not make the bubbles busier)
  TOWNCHAT_ROTATE: 4,             // a third of the twelve seats gets a new name each night
  CHAT_FIRST_SEC: 0.4, CHAT_TYPE_SEC: 0.25, CHAT_TYPE_PER_CHAR: 0.012, CHAT_TYPE_MAX: 0.8, CHAT_GAP_SEC: 0.2,   // the other 20:00 chats (#102): typing dots, then the bubble
  // The launch on the first Monday (#127, the v2 redesign; aoj-world §7): Age of Judgment launches on the PC for 40 s while
  // the boys' first chat comes in, its bubbles arriving at these launch seconds, each after the typing dots. Nothing
  // starts the night before the launch ends; then the town fades in from black, dithered. Since #151 the developer's
  // logo holds 2 s longer (10.6 to 17; #153), so everything from the title on is 2 s later than it was (38 then).
  LAUNCH_SEC: 40, LAUNCH_FADE_SEC: 0.9, LAUNCH_SOUND_END: 42,
  // The launch by stage (claude/loot-night-launch-skip.md, 0.220.0): the clock runs at a rate per stage, so the first boot
  // is about 21 s from the click on Age of Judgment and every night's load is LAUNCH_FAST_SEC. Stage bounds in launch seconds (they match render/page/aoj.js
  // LAUNCH, with its login split at the Log in press) and how fast T runs in each (T seconds a real second).
  LAUNCH_STAGES: [['desktop', 0, 1.2], ['start', 1.2, 3.2], ['developer', 10.6, 17], ['title', 17, 25], ['login', 25, 30.4], ['load', 30.4, 40]] as [string, number, number][],
  // since 0.434.0 (#618) the DOS start-up lines and Halsky Labs (3.2 to 10.6) are out: from the desktop the clock steps to Procrastination
  // Studios, and the theme comes in there at its offset, as after a skip. The rest keeps its numbers: the theme, the cues and the scenes hang on them
  // since 0.435.0 (#619) the first Monday's desktop waits: its clock stops at the end of 'desktop' till the player opens Age of Judgment ('start': the double click, the hourglass, the display mode)
  DESK_BLINK_AFTER_SEC: 4,         // nothing opened for this long: the icon blinks gold, and Space opens it too
  LAUNCH_RATE: { desktop: 0.6, start: 1.6, developer: 1, title: 1, login: 1.5 } as Record<string, number>,   // the load: LAUNCH_FAST_FROM to LAUNCH_SEC in LAUNCH_FAST_SEC
  // a click or Space: a new player skips the two logos and the title to the next stage, a player who has seen the launch
  // (the settings' `launch`, set when T first reaches the login) skips anything before the login to it. None in a stage's
  // first LAUNCH_SKIP_GUARD_SEC (real); it lands with a LAUNCH_SKIP_DISSOLVE_SEC 8 x 8 Bayer dissolve and the music fades in
  LAUNCH_SKIPPABLE: ['developer', 'title'], LAUNCH_SKIP_GUARD_SEC: 0.35, LAUNCH_SKIP_DISSOLVE_SEC: 0.2, LAUNCH_SKIP_MUSIC_FADE_SEC: 0.5,
  // the first Monday's chat by stage: [stage, its dots start this many real s into the stage]; each lands CHAT_LAUNCH_TYPING
  // real s later, but the last ('load', 0) lands with the town. A skip drops every bubble of the stages it jumps over not
  // yet landed. Later nights: the dots start as the login fades in, bubbles land at CHAT_LOGIN_LAND real s (a fourth
  // and more, CHAT_LOGIN_GAP after the one before)
  CHAT_LAUNCH_STAGE: [['desktop', 0.2], ['start', 0], ['developer', 0.4], ['developer', 2.1], ['login', 0], ['login', 1.6], ['load', 0]] as [string, number][],
  CHAT_LAUNCH_TYPING: 1.6, CHAT_LOGIN_LAND: [1.6, 3.6, 5.6], CHAT_LOGIN_GAP: 2.0,
  // Every night after the first Monday starts from the login (#127, Paweł 2026-11-27): T starts at 25, a dithered fade in
  // from black over it, the sound from T 25 (the theme at its offset and the rain faded in)
  LAUNCH_LOGIN_AT: 25, LAUNCH_LOGIN_FADE_SEC: 0.6, LAUNCH_LOGIN_SOUND_FADE_SEC: 1.5,
  // from the Log in press (every night since 0.220.0; later nights since #149) the connecting, verified and the loading
  // bar run fast, LAUNCH_FAST_FROM to LAUNCH_SEC in LAUNCH_FAST_SEC real seconds; the theme plays on and fades out
  LAUNCH_FAST_FROM: 30.4, LAUNCH_FAST_SEC: 2.0,
  // the fallen (#154): an enemy at 0 HP crumbles to the ground over DEATH_SEC (its iron pieces drop and pile up, then
  // its own pile of iron bones dithers in), lies there CORPSE_SEC, then dithers out over CORPSE_FADE_SEC
  DEATH_SEC: 0.9, CORPSE_SEC: 9, CORPSE_FADE_SEC: 1.2,
  WALK_PACE: 40, WALK_HURRY_PACE: 75,   // the walk's pace (render/rpgView.ts cam units/s; the grid moves at 0.7 of it): hurry while loot lies ahead or a curio is behind
  // Packs (#52, 1.3): an encounter is a pack; six on screen, the rest wait off screen and step in as the front ones die
  PACK_MIN: 5, PACK_MAX: 12,      // pack size = min(PACK_MAX, PACK_MIN + floor(floor / 2))
  PACK_HP_MULT: 3.4,                 // a pack member's HP and attack against a lone enemy's (*start*, tuned to 8 to 12 s fights). C1 (#279): was 1.25 (encounters 4.4 s against 8 to 12); 2.5 gave 9 s then 7.4 s (Tuesday to Sunday 6 to 7); 3 next
  PACK_ATK_MULT: 1.0,             // C11, C5 (#279): was 0.7 (the party ended every floor at 100% HP; target 50 to 80%); 1.4 gave 99% and careful 0.4 wipes a night, 2.8 careful 2.4: the party is untouched or dead
  STEP_IN_SEC: 0.6,               // a waiting enemy takes this long to step into a free position (it doesn't attack meanwhile); it comes in from off the right edge
  // the pack stands in the corridor and the party walks up to it (#118; systems/dungeon.ts): it is placed off the right
  // edge once the walk has gone PACK_PLANT_SEC (and any loot is behind it), comes in at PACK_PACE, and the fight starts
  // when it is in position. Its front enemy in view (x at most PACK_SPOT_X): a red "!" pops over every head for
  // PACK_ALERT_SEC and is gone (#120).
  PACK_PLANT_SEC: 0.5, PACK_PACE: 150,   // C2 (#279): were 1 and 75, the walk to a fight took 4.1 s and a floor has three
  PACK_ENTER_X: 350, PACK_SPOT_X: 326,   // grid px (core/arena.ts): the front enemy starts here, just off the 334 px area; spotted here
  PACK_ALERT_SEC: 0.5,            // the "!" when the pack sees the party: it hops up, then is gone (#120; was until the fight)
  // Drops per kill (#52, 1.3): they fall where the enemy died
  // loot by hand (#189; claude/loot-night-manual-pickup.md): a click on a drop's pillar or Space takes it; *start* values
  LOOT_EDGE_X: 24,                // grid px: at the battle area's left edge a common or uncommon is lost
  LOOT_HOLD_X: 162,               // grid px: a rare+ stops here, just in front of the front hero (POS_X[0] 126; his shield reaches 150) and holds the walk (#190; was the left edge)
  LOOT_LINGER_SEC: 2,             // after a fight the party stays this long while loot lies on the floor (#190; C2 #279: was 4, floors took 59 s against 40)...
  LOOT_LINGER_EMPTY_SEC: 0.5,     // ...and goes on this long after the floor is clear (no loot, all taken, or nothing that fits in the bag)
  LOOT_GRAB_HALF: 18,             // grid px: a drop's click area reaches this far each side (to the midpoint with a neighbour), its pillar's top to the skill bar
  LOOT_HOLD_SEC: { rare: 8, epic: 12, legendary: 20 } as Record<string, number>,   // how long a rare+ holds the walk (a map or a feather: as a rare)
  LOOT_HOLD_BREAK_SEC: 3,         // its last seconds: the pillar breaks up, the taskbar flashes, the tick doubles
  LOOT_LIFT_SEC: 0.12, LOOT_FLIGHT_SEC: 0.55,   // a taken drop lifts off the stone, then flies into the bag (a legendary 30% longer)
  LOOT_SPACE_REPEAT_SEC: 0.15,    // Space held: the next drop this long after
  LOOT_GUTTER_SEC: 0.5, LOOT_SINK_SEC: 0.9,   // a lost drop's pillar guttering out; a held one sinking into the stone
  LOOT_NOPE_SEC: 0.5,             // a full bag's "nuh-uh" on the bag count
  LOOT_NOPE_FLY_SEC: 0.9,         // "Bag full" flying up over the drop that was refused (view only, #477)
  LOOT_LF_DELAY_SEC: 0.35,        // Light Fingers takes a drop this long after it lands (you see it land first)
  BOT_PICK_SEC: [0.6, 1.5],       // the bots take a drop after a reaction this long while watching (test/sim.ts)
  BOT_CARD_SEC: 3,                // run picks (RP5): the good bot reads the three cards this long before it takes one (the RPG holds, real life runs on)
  DROP_CHANCE: 0.26,              // each kill drops an item; elites always; bosses BOSS_DROPS. D1, D2 (#279): was 0.35 (an item every 1.3 s of combat; target every 3 to 5 s); 0.175 with encounters at 9 s gave every 4.2 s, with 10.7 s every 6.1 s
  // Gold on the floor (#219; Paweł: Diablo 1's gold): kills leave piles of coins, taken by hand like loot (a click,
  // Space, Light Fingers); they fly into the gold counter. A pile left drifts to the edge and is gone.
  GOLD_DROP_CHANCE: 0.4,          // a kill leaves gold this often; an elite or a boss always
  GOLD_BASE: 1, GOLD_PER_FLOOR: 0.45,  // a pile: (BASE + PER x floor) x the enemy's toughness x GOLD_SPREAD
  GOLD_SPREAD: [0.7, 1.3],
  GOLD_HP_REF: 80, GOLD_HP_EXP: 0.6,   // toughness: (its kind's HP / REF)^EXP: a Guardian more than an Ironwing, a boss far more
  GOLD_ELITE_MULT: 2.5, GOLD_BOSS_MULT: 2,
  GOLD_PILE_MID: 5, GOLD_PILE_BIG: 18,  // the pile's look: a few coins under MID, a heap from MID, a hoard from BIG
  GOLD_LIFT_SEC: 0.1, GOLD_FLIGHT_SEC: 0.5,   // taken: the coins jump off the stone, then fly into the gold counter
  GOLD_BUMP_SEC: 0.35,            // the counter swells and shines this long as a pile lands in it
  LEGEND_FIRST_DROPS: [6, 12] as [number, number],   // D3 (#279, decided): the first legendary is one random drop between the 6th and the 12th of night 2 (a night's drops run 12 to 43 with an item every 4 s of combat (D1), and a 10 to 30 window missed night 2 for one of six bots); odds 0 on night 1 from every source; replaces LEGENDARY_FIRST_BY (40)
  // Runs (#52, 1.4): from the town portal until the town portal (banked) or a wipe (lost)
  SOULS_PER_FLOOR_BASE: 18,       // each floor cleared gives 18 + floor Souls (#279: 15 gave 238 a night once fights ran 8 to 12 s and boss fights 40 s). B1 (#278): was 3 (83 to 167 a night); 24 gave 385, 17 gave 296 with Sunday at 372; 15 gave 294 with 1,946 by Sunday, 16 gave Fri 352 and Sun 353 (over); 15 stays, aims at 200 to 350 every night, about 2,050 by Sunday
  SOULS_PER_BOSS: 20,
  // The route choice (#52, 1.5): path cards on the floor map
  PATHS_EARLY: 2, PATHS_LATE: 3, PATHS_LATE_FROM: 6,   // cards for the next floor: 2 up to floor 5, 3 after (a map item adds one)
  PATHS_MAX: 3,                   // what fits on the map; a map item's card takes a generated one's place
  NODE_FEATURE_CHANCE: 0.5, NODE_CONDITION_CHANCE: 0.35,
  MAP_AWAY_SEC: 5,                // the map off screen this long in all while the choice is open: the safest path is taken
  COND_SILENT_DROPS: 0.2,         // Silent Halls: drops -20%; crits and skills make no Noise
  COND_HAUNTED_NOISE: 1, COND_HAUNTED_ULT: 0.5,   // Haunted: every kill Noise +1; ultimates charge 50% faster
  COND_FLOODED_CD: 0.2, COND_FLOODED_DROPS: 0.3,  // Flooded: cooldowns +20%; drops +30%
  COND_DARK_ATK: 0.15, COND_DARK_GOLD: 0.5,       // Pitch Dark: enemies hit 15% harder; gold +50%
  COND_SWARM_PACK: 0.5, COND_SWARM_SOULS: 0.5,    // Swarming: packs 50% bigger; Souls +50%
  // Real-time combat (#52, 1.2): every unit attacks on its own timer, attack interval = BASE_ATTACK_SEC x 10 / speed
  BASE_ATTACK_SEC: 1.2,           // speed 10: an attack every 1.2 s
  FLOW_SPEED: 0.25,               // at max Flow the party attacks this much faster, linear from Flow x1
  // Big numbers (#52, 1.2): compounding per floor and per item level; numbers show as 1.2K, 34.5K, 1.2M
  ENEMY_HP_GROWTH: 1.15,          // enemy HP x this per floor
  ENEMY_ATK_GROWTH: 1.15,         // enemy attack x this per floor
  ITEM_POWER_GROWTH: 1.12,        // item stats x this per item level
  FURY_AFTER_SEC: 10,             // Fury: an enemy alive longer than this hits harder every second (was "Interest")
  FURY_PER_SEC: 0.03,
  BASH_STUN_SEC: 1.5,             // Bash stuns for this long (was "a turn")
  BASH_CD: 8,                     // Bash's cooldown, s (B1, #492: the one lever for Bash as skill 1 on Monday)
  // Ultimates (#52, 1.2): the third slot, a charge that fills only during fights; always manual, never autocast
  ULT_CHARGE_SEC: 20,
  LAST_STAND_SEC: 6,              // Knight: for this long no hero can drop below 1 HP
  CATACLYSM_POWER: 8,             // Mage: hits every enemy for this x attack...
  CATACLYSM_MARK_MULT: 2,         // ...and Staggered or Chilled ones take this much more
  HEALER_AUTO_HEAL_BELOW: 0.6,    // Smite heals an ally under this share of max HP instead of smiting
  HERO_LEVEL_SCALE: 0.04,         // levels unlock skills; strength comes from gear (#49)
  XP_PER_KILL: 5, XP_PER_BOSS: 40, XP_PER_LEVEL: 40, XP_LEVEL_EXP: 1.7,
  // Skill trees (#53; grid doc §6c): skills come only from the tree. Costs set 2026-11-20 against the Souls income
  TREE_COST: { stat: 10, unlock: 30, rule: 30, auto: 70, ult: 30 } as Record<string, number>,   // B3/B4 (#278): x0.75 (was 20/40/40/60/120) gave 13.6 nights but the first ultimate on night 5; ult 90 to 45 gave 3 of 6 bots all four but still night 5; stat 15 to 10 (the first nodes) pulls the first to nights 3 to 4 but the trees fell to 10.5 nights; autocast 45 to 70 (bought after the ultimate) lifts them back to about 12; ult 45 to 30 so the slowest bot has all four by Sunday
  CITY_GOLD_MULT: 2.5,              // #279: was 3.5, fewer floors banked a night after the fight pass left 0.4 to 1 builds Tuesday to Friday; B7 (#278): x the base gold of every city building (250/600/1300 ...); aims at one build a night through Thursday; x1 gave 3.3 builds on Tuesday, x2 2.7, x4 0.7 on Tuesday and 1.8 on Wednesday; x3 1.2, 1.8, 1.3, 1.3 (Tue to Fri: Wednesday over); x3.5 next
  TREE_COST_STEP: 0.15,           // each node x (1 + this x nodes already bought in that tree)
  TREE_COST_NODE: { lf1: 45, lf2: 780 } as Record<string, number>,   // Light Fingers I and II (#189; target: I around Tuesday or Wednesday, II around Thursday or Friday for a player who saves for it; #508: II 68 -> 780 flat for the 170 to 300 Souls a night bots earn now: with the step, 450 gave Wed twice, 520 Wed once, 600 (780 as a saver's third node) Thu 5 and Fri 3 of 8)
  TREE_COST_FLAT: ['lf2'] as string[],   // #508: no +15% a node: bought last in Hixx's tree it would cost 1,950
  TREE_ULT_NEEDS: 6,              // the ultimate needs this many nodes bought in his tree
  // #377 (Pawel, 2026-12-11): while Taunt is up the knight takes this much less from enemies' normal hits (before armour; stacks with
  // Hold the Line's armour). A taunted SMASH or EXECUTE keeps its own share (BOSS_SLAM_TAUNT_PCT).
  TAUNT_DR: 0.2,
  // the Knight's cliff (#377, claude/loot-night-knight-cliff.md): K1, enemies spread their hits for SPREAD_SEC after a hero is downed or
  // starts hanging on: every normal melee hit picks among the living heroes with equal weight (SPREAD_FIRST_TWO: the first two only)
  SPREAD_SEC: 4, SPREAD_FIRST_TWO: false,
  // K2, Hanging on: the first normal hit in an encounter that would down a hero leaves him at HANG_HP with HANG_HITS pips; each normal
  // hit then breaks a pip instead of taking HP, one with none left downs him; he deals and heals HANG_OUT_MULT; healed to HANG_EXIT_FRAC of
  // his max HP he's out (no pips back, the charge stays spent). The heavy moves (Smash, EXECUTE, the Abbot) skip it and ignore pips.
  HANG_ON: true, HANG_HP: 1, HANG_HITS: 2, HANG_OUT_MULT: 0.7, HANG_EXIT_FRAC: 0.25,   // HANG_ON: false only to measure K1 alone
  RULE_HOLD_ARMOR: 0.3, RULE_THORNS: 0.3, RULE_CONCUSSION: 2,
  RULE_SHIV: 0.3, RULE_CHOKE_DPS: 0.25,
  RULE_WILDFIRE: 0.3, RULE_WILDFIRE_SEC: 3, RULE_INFERNO_DMG: 0.4, RULE_INFERNO_CD: 3, RULE_LINGER: 2, RULE_SHATTER: 4,
  RULE_SANCTUARY_ARMOR: 0.2, RULE_SANCTUARY_SEC: 5, RULE_GREATER_MEND: 0.3, RULE_AEGIS_SEC: 3, RULE_RETRIBUTION: 0.25,
  // Ability marks (docs/design/dungeon.md): a skill marks an enemy, another skill cashes the mark in.
  MARK_SEC: 6,                    // how long a mark stays on an enemy (Taunted lasts as long as the taunt)
  MARK_STAGGER_FIRE: 2,           // Fire on a Staggered enemy (Bash marks it)
  MARK_STAGGER_BACKSTAB: 2,       // Backstab on a Staggered enemy
  // Backstab (#228): he vanishes, appears behind the most hurt enemy, two stabs that always crit; a normal enemy under
  // BS_EXEC of its HP after them dies (never an elite, a boss, the Abbot or a swarm). Seconds from the cast.
  BS_VANISH: 0.10,                // the tell, then he's gone (smoke, dither-out)
  BS_APPEAR: 0.18,                // he appears behind the target
  BS_STAB1: 0.04,                 // the thrust, after he appears
  BS_STAB2: 0.20,                 // the reverse slash, after he appears
  BS_LEAVE: 0.37,                 // he leaves the target, after he appears (0.55 from the cast)
  BS_BACK: 0.15,                  // the way back (in the line at 0.70)
  BS_STEP: 0.08,                  // Widow's Kiss: the step on to the second enemy
  BS_EXEC: 0.25,                  // the kill line, a share of max HP
  RULE_AMBUSH_EXEC: 0.40,         // Ambush (the tree): the kill line rises to this
  BS_KILL_REFUND: 0.5,            // a kill gives back this share of the cooldown (once a cast)
  // the rogue (Hixx), the fourth hero (#52, 1.7): in the party from night 1 (#96)
  SMOKE_SEC: 4, SMOKE_MISS: 0.5,  // Smoke Bomb: enemies miss this share of their attacks
  HEIST_SEC: 8,                   // Heist (ultimate): every kill drops an item for this long
  // Marching order (#52, 1.6; docs/design/dungeon.md): position 1 is the front
  SWAP_SEC: 1,                    // a swap: both heroes stop acting while they pass each other (Hook and Shove too)
  // Front and back (#318; claude/loot-night-formation.md): spots 1 and 2 are the front, 3 and 4 the back (a 3-hero party: spot 3).
  // Each hero has one bonus per zone, the one for his zone on while he is up. A tree node (Shield Brother, Sly, Mentor, Halo) makes
  // both of his bonuses ZONE_TREE stronger (the upside only: Point blank's extra damage taken stays). Normal enemy hits only, as the
  // auras were: a boss's Smash and EXECUTE (a share of max HP) are not changed by them.
  ZONE_KNIGHT_FRONT_TAKEN: 0.25,  // Stand fast: he takes this much less damage
  ZONE_KNIGHT_BACK_TAKEN: 0.2,    // Rearguard: heroes in spots 3 and 4 take this much less damage (him too)
  ZONE_ROGUE_FRONT_DMG: 0.25,     // Cutthroat: his hits (autos and skills) deal this much more
  ZONE_ROGUE_BACK_CRIT: 8,        // Lookout: every hero gets this much crit (points)
  ZONE_MAGE_FRONT_SKILL: 0.4,     // Point blank: his skills deal this much more
  ZONE_MAGE_FRONT_TAKEN: 0.25,    //   ...and he takes this much more damage
  ZONE_MAGE_BACK_CD: 0.1,         // Clarity: every hero's cooldowns this much shorter
  ZONE_PRIEST_FRONT_HEAL: 0.3,    // Martyr: each hit he takes heals the other living heroes for this share of it, split evenly
  ZONE_PRIEST_BACK_REGEN: 0.005,  // Haven: every hero regenerates this share of max HP a second (in the dungeon)
  ZONE_TREE: 0.5,                 // the tree node: both of his bonuses this much stronger (x1.5)
  ZONE_FLASH_SEC: 0.3,
  ENEMY_ATK_MULT: 1.15,           // #318: every enemy's attack (packs, lone enemies, bosses' normal hits; not Smash or EXECUTE, a share of max HP)
  ENEMY_HP_MULT: 1.1,             // #318: every enemy's HP but the Gaoler's (his comes from his kill time)            // a hero changed zone: his mark on the bar flashes pale this long
  LINE_BREAK_FROM: 6,             // from this floor an encounter may bring a Ghoul (Hook) or a Brute (Shove)
  LINE_BREAK_CHANCE: 0.35,        // per encounter, not on boss fights
  ZONE_SETUP_FIGHTS: 3,           // O6 (§7): Wednesday's first fights bring a Ghoul (its Hook moves a hero) until he has, at most this many fights
  LINE_BREAK_FIRST: 2, LINE_BREAK_EVERY: 4,   // its first move on its 2nd action, then every 4th
  LINE_BREAK_WINDUP_SEC: 1,
  MARK_CHILL_BASH: 2.5,           // Bash on a Chilled enemy shatters it (Frost marks it)
  MARK_JUDGED_HEAL: 0.3,          // every skill hit (not auto attacks) on a Judged enemy heals the most hurt hero for this share (Smite marks it)
  MARK_TAUNT_REFLECT: 0.5,        // with Ward up, a Taunted enemy takes back this share of the damage it deals
  DOWNED_REVIVE_PCT: 0.3,
  FEATHER_REVIVE_PCT: 0.5,
  ELITE_MULT: 1.5,
  // Boss big attack (the Ogre's SMASH): telegraphed, answerable with Bash (interrupt), Ward (halve) or Taunt (knight only)
  BOSS_SLAM_EVERY: 2,             // every Nth boss action is a wind-up instead of a hit
  BOSS_WINDUP_SEC: 3,             // red bar over the boss; you can hear it from Excel
  BOSS_SLAM_PCT: 0.6,            // unanswered: every hero loses this share of max HP
  BOSS_SLAM_TAUNT_PCT: 0.55,      // taunted: only the knight is hit, for this share of his max HP
  BOSS_SLAM_WARD_MULT: 0.5,
  // The Gaoler as a real first boss (#255; docs/design/dungeon.md, Bosses). Start values, tuned with test/gaoler.ts.
  // His HP is not the floor formula's: HP = GAOLER_REF_PARTY_DPS x GAOLER_KILL_SEC, a fixed fight a prepared party wins in
  // about GAOLER_KILL_SEC. His Smash runs on a clock (first cast at SMASH_FIRST_SEC, then every SMASH_GAP_SEC, cast to cast),
  // hits for SMASH_PCT of a PREPARED hero's max HP (GAOLER_REF_HERO_HP, before armor, which Smash never used), and from the
  // CHAIN_FROM-th Smash each one is CHAIN_STEP heavier than the last (never resets in the fight).
  BOSS_TUNE: { shark: { hp: 0.85, atk: 0.85 } } as Record<string, { hp: number; atk: number }>,   // one boss's own HP and attack on top of the rest (Paweł 2026-12-20: the Bellringer easier, 85% HP and attack)
  BOSS_HP_MULT: 14,                // C8 (#279): the HP of every boss but the Gaoler (his is GAOLER_KILL_SEC): the Warlock and the Black Knight fell in 8 to 26 s against 40 to 70; x2 gave 10 to 16 s at floor 10 (the party's damage grows with its gear), x6 median 37 s, x7 next
  GAOLER_KILL_SEC: 42,
  GAOLER_REF_PARTY_DPS: 332,       // sustained damage on him (armor applied) of the prepared bot, median of the seeded runs (test/gaoler.ts MEASURE=1)
  GAOLER_REF_HERO_HP: { knight: 189, rogue: 128, mage: 118, healer: 132 } as Record<string, number>,   // the prepared party's max HP at his door, median (MEASURE=1)
  SMASH_FIRST_SEC: 8, SMASH_GAP_SEC: 9, SMASH_PCT: 0.10,
  CHAIN_FROM: 3, CHAIN_STEP: 0.35,
  EMPTY_SLOT_BIAS: 30,           // floors 1 to 4: an empty gear slot in the party weighs this against 1.0 when a drop picks its slot (#255, 3)
  EMPTY_SLOT_BIAS_UNTIL: 4,
  EARLY_ELITE_DROPS: 3,          // floors 1 to EARLY_DROP_UNTIL: an elite pack's lieutenant drops this many (the first a rare or better); 1 = as before (#255, 3; Paweł: elites and the boss drop more)
  EARLY_DROP_MULT: 1, EARLY_DROP_UNTIL: 4,   // floors 1 to 4: DROP_CHANCE x this. 1 = off: 2 fills the slots (97% of runs have 5 of 6) but the good bot reaches floor 3.7 instead of 6.1 (#255, 3)
  // The Warlock (floor 10): every LOAN_EVERY-th action SUMMONs a friend (Shaman or Imps); a friend still
  // standing is EMPOWERed instead: full HP and x LOAN_REFI attack. Kill friends before the next summon.
  LOAN_EVERY: 3, LOAN_WINDUP_SEC: 2, LOAN_REFI: 1.3,
  // The Black Knight (floor 15): a shield Bash breaks; every EVICT_EVERY-th action, EXECUTE on the most hurt hero.
  EVICT_EVERY: 3, EVICT_WINDUP_SEC: 3, EVICT_PCT: 0.9,   // taunted: the knight takes BOSS_SLAM_TAUNT_PCT; Ward halves
  // Enemy roles (docs/design/dungeon.md).
  SHIELD_TAKEN: 0.25,             // a shielded enemy takes this share of damage until a Bash breaks the shield
  AUDITOR_HEAL: 0.4,              // the Shaman heals a friend for this share of his own max HP (0.392.0: was 0.6; he lives longer since Bash hits the front, #545)
  AUDITOR_HEAL_BELOW: 0.75,       // ...when that friend is under this share of their max HP; else he attacks
  // Away from the game (Excel, switching, minigames, cables out): no manual skills, auto attacks only (#52, 1.2)
  AUTOPILOT_CHAT_GAP_SEC: 12,     // party chat lines about you being away, at most this often
  AUTOPILOT_FLASH_HP: 0.5,        // the Loot Night taskbar button flashes when party HP is under this (or someone is down)

  // --- Loot ---
  BAG_SIZE: 18,
  TREASURY_ROW: 6,                // the bag's last row: the Treasury opens 2 slots per level; the rest show a lock (#49)
  BAG_NEW_SEC: 1.5,               // a fresh item's bag slot gets a yellow outline this long
  WRONG_CLASS_SHAKE_SEC: 0.2,     // class gear on the wrong hero (#113, gentler in #114): the item shakes in its square (or in hand) this long
  WRONG_CLASS_SHAKE_PX: 1,        // this far either way, in grid px (x2 on the stage)
  CLASS_DIM_PATTERN: ['#.', '.#'] as string[],   // the bag's class dim (#435): a misfit cell's floor, icon and power under this void
                                  // pattern ('#' = void), tiled from the cell's top left. The town services' 50% checker; a sparser one to try: ['#.', '..']
  WRONG_CLASS_SHAKE_HOPS: 4,      // in this many hops (right, left, right, left), then still
  RIGHT_CLASS_GLOW_SEC: 1.2,      // refused (right-click, or let go on his slot): the portrait of the class it is for glows this long (#121); in hand, as long as you hold it
  PICKUP_HOLD_SEC: 0.12,          // held this long on a bag item (or dragged), it is picked up: its gear slot lights (#114)
  GHOST_RETURN_SEC: 0.16,         // an item let go where it can't go flies back to its square in this long
  TRASH_GHOST_SCALE: 0.6,         // the item in hand shrinks to this over the trash can, so the bin and its glow show round it (#148)
  TRASH_DROP_W: 90,               // the trash takes a dragged item anywhere this wide along the panel's footer, from its right edge (#227; the bin is 17)
  DISCARD_CONFIRM_FROM: 3,        // discard by drag or T (#257): an item of this rarity index (RARITIES: 3 = epic) or above, or an unidentified one, asks first; the rest go at once
  TRASH_CLAP_SEC: 0.35,           // the bag's trash can (#148): its lid claps shut over this long after an item goes in
  POWER_PER_ILVL: 10,             // item power = 10 x item level x rarity multiplier; hero Power = average of 6 slots
  DROP_WAIT_SEC: 8,
  BOSS_DROPS: 3, VAULT_DROPS: 5,
  RARITY_WEIGHTS: [68, 28, 3.3, 0.55, 0.018],   // 1.9: a rare or better about every 30 s of combat (was 60/25/10/4/1: every 12 to 16 s). D5 (#279): legendary 0.15 to 0.04 (about 3 a week by chance; 1 or 2 with the night-2 one)
  RARITY_SHIFT_PER_FLOOR: [-0.6, 0.4, 0.13, 0.05, 0.005],   // D5: legendary 0.02 to 0.005
  PITY_EPIC: 40,
  GOBLIN_CHANCE: 0.03, GOBLIN_DROPS: 3,
  // the loot goblin (#245): his speed grows with the floor, so a deep one is on screen for less time (never under ~3.5 s)
  GOBLIN_SPEED: 55,               // px/s on floor 1 (330 px in 6 s)
  GOBLIN_SPEED_PER_FLOOR: 0.05,   // +5% per floor past the first...
  GOBLIN_SPEED_MAX: 1.6,          // ...up to x1.6 (reached on floor 13)
  GOBLIN_RUN_PX: 330,             // x 320 to x -10
  GOBLIN_CATCH_SEC: 2.9,          // the catch animation, matched to the goblincatch sound (3.19 s)
  GOBLIN_SPILL_AT: [0.3, 0.55, 0.8],   // the drops leave his sack at these times (they are rolled at the click)
  GOBLIN_SPILL_FLY: 0.35,         // a drop's arc from the tear to its spot
  GOBLIN_FLEE_MULT: 3,            // he scuttles off at this times his run speed
  GOBLIN_SPILL_DX: [6, 22, 38],   // each drop lands this far right of him (toward the party), clamped to GOBLIN_SPILL_CLAMP
  GOBLIN_SPILL_CLAMP: [24, 300],
  // Special affixes (docs/design/loot.md): chance per rarity to roll one; life ones only from epic up.
  AFFIX_CROSS_CHANCE: { rare: 0.3, epic: 0.45, legendary: 0.35 } as Record<string, number>,
  AFFIX_LIFE_CHANCE: { epic: 0.35, legendary: 0.65 } as Record<string, number>,
  AFFIX_QUICK: 0.3, AFFIX_TIRED: 0.2, AFFIX_OWL: 0.3, AFFIX_EXCUSE_MOOD: 10,
  // Loot rules (#52, 1.8): affix lines beyond the main stat (a downside and a special affix each count as one)
  AFFIX_LINES: { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 3 } as Record<string, number>,
  SET_CHANCE: 0.3,                // an epic is a set piece (for a hero in the party)
  LEGEND_TITHE_GOLD: 2,           // The Tithe: gold x floor per hit a Taunted enemy lands on the Knight
  LEGEND_VIGIL_WARD_SEC: 4,       // Vigil Censer: Miracle raises Ward this long
  SET_IRONWAKE_ARMOR: 0.15, SET_IRONWAKE_HEAL: 0.1,
  SET_EMBERVOW_SKILL: 0.1, SET_EMBERVOW_KILLS: 3,
  SET_DAWNWARD_HEAL: 0.15, SET_DAWNWARD_REGEN: 0.03,
  SET_NIGHTGLASS_CRIT: 10,
  AFFIX_CROSS_PCT: 0.6,           // a cross-system stat bonus = this share of a main stat line at the item's level and rarity
  AFFIX_SPREADSHEET_GOLD: 3,      // per kill while Excel is up, per item
  AFFIX_QUIET_NOISE: 30, AFFIX_DOG_SEC: 60,
  // Curios in the corridor (docs/design/dungeon.md, #30). Content: data/curios.ts.
  CURIO_FLOOR_CHANCE: 0.3,        // a battle floor has one curio this often (none on vault or shrine floors; a path card's always), after a fight, never first (#170)
  CURIO_WAIT_SEC: 7,              // real seconds the party waits at a curio before walking past
  CURIO_ENTER_X: 355, CURIO_STOP_X: 210, CURIO_GONE_X: -24,   // grid px (core/arena.ts): it comes in off the right edge, the party stops with it here, walks on until it is off the left edge (#99)
  CURIO_PACE: 55,                 // the walk's pace while a curio comes up
  CURIO_AWAY_RECKLESS: 0.5,       // away when the party reaches one: this often they do the loud thing, else walk past
  CURIO_PICK_SEC: 8, CURIO_SMASH_NOISE: 25, CURIO_BOX_DROPS: 2,
  CURIO_GROAN_NOISE: 5, CURIO_MAIL_GOLD: 20, CURIO_MAIL_ODDS: [0.5, 0.3] as [number, number],   // coffin: gold, rare; the rest a curse
  CURIO_FEE_DMG: 0.15,            // coffin curse: party damage down until the next floor
  CURIO_SNEAK_SEC: 6, CURIO_ROAR_NOISE: 15, CURIO_TROLL_DROPS: 2,
  CURIO_BANK_NOTICE_SEC: [40, 90] as [number, number], CURIO_SULK_DMG: 0.2, CURIO_SULK_SEC: 45,   // the mage sulks: his damage down
  CURIO_KICK_NOISE: 15,           // shaking the potion cart
  // Run blessings (#52, 1.5b): each lasts the run and stacks (multiplies) with itself
  BLESS_SHRINE_DMG: 0.2, BLESS_SHRINE_NOISE: 15,
  BLESS_PILGRIM_CD: 0.15,
  BLESS_SUPPLY_DROPS: 0.25, BLESS_SUPPLY_HP: 0.1,
  BLESS_POTION_HEAL: 0.3, BLESS_POTION_GLASS: 0.1,   // the other half: broken glass, the party loses 10% HP now
  BLESS_ALTAR_CRIT: 30, BLESS_ALTAR_DRAIN: 0.01,      // crit points; HP share a second outside fights
  BLESS_MOON_ULT: 0.4,
  BLESS_RITUAL_SOULS: 0.5, BLESS_RITUAL_HP: 0.2,
  // Pre-emptive actions (docs/design/preemptive.md, #19). Content: data/preemptive.ts.
  PRE_SECOND_MULT: 0.5,           // the 2nd use of the same action in a night has this much effect
  PRE_SUSPICIOUS_AT: 3,           // ...from this use on she gets suspicious: no effect, the next visit is a Peek
  PRE_SUSPICIOUS_MOOD: 5,
  PRE_TEXT_SEC: 3, PRE_TEXT_CALM: 40, PRE_TEXT_MOOD: -5, PRE_TEXT_SOON: 10, PRE_TEXT_WAKE: 25,
  PRE_REPLY_SEC: [2, 4] as [number, number], PRE_REPLY_SHOW: 7,   // her reply lights the phone (the tell)
  // --- The smart home and the battery (step 6, #57; grid doc 7j; docs/design/desk.md, the Home app). Thursday on ---
  BATTERY_ANSWER: 2,              // % for each call or text you answer (doubled 2026-11-20, like the devices)
  CHARGE_SEC: 15, CHARGE_ADD: 40, // Charge: this long away from the PC (the empty chair), then +this %
  NEW_PHONE_DRAIN: 0.6,           // the New phone (Shop): everything drains at this rate
  BATTERY_LOW: [20, 10] as number[], LOW_SHOW_SEC: 3,   // the desk phone wakes with a crimson block at these %
  HOME_BATT: { vacuum: 20, speaker: 10, tv: 8, seal: 4, tea: 6 } as Record<string, number>,   // % a use (a seal toggle, a tea order)
  VACUUM_RUN_SEC: 20,             // it runs this long in the picked room (she stops it sooner if she goes)
  VACUUM_CALM: 45, VACUUM_REST: 180,   // she is in that room or next door: she goes to stop it, her next visit 45 s later
  SPEAKER_CALM: 30, SPEAKER_REST: 60,  // a timer rings: she goes to check it, next visit 30 s later (the rest is ours: start)
  SPEAKER_MOOD_FROM: 3, SPEAKER_MOOD: 5,   // from the 3rd timer in a night, Mood +5 each time
  TV_MAX: 2, TV_NOTICE_MOOD: 10, TV_REST: 90,   // Next episode twice a night; the 3rd she notices (Mood, your door)
  TEA_DELAY_SEC: 120, TEA_CALM: 120, TEA_MAX: 2, TEA_WAKE: 30,   // bubble tea: the doorbell later; asleep, it wakes her a bit
  CHECK_SEC: 6,                   // she spends this long at a device she went to (then back to her own things)
  SEAL_NOISE: 0.4, SEAL_SLOW: 0.3, SEAL_STEPS: 0.5, SEAL_SEEN_MOOD: 5,   // the door seal: the towel's effect and downside
  // Cross-layer echoes and payouts (docs/design/synergy.md, #29).
  ECHO_YELL_NOISE: 15, ECHO_YELL_HEADSET: 5,   // a legendary drop: he yells (into the mic with the headset on)
  ECHO_SLAM_NOISE: 10,                          // a wipe: he slams the desk, the dog comes over
  ECHO_ENRAGE_HP: 0.25, ECHO_ENRAGE_FLOW: 1.5,  // a boss below this HP enrages: Flow builds faster; alt-tab resets Flow
  ECHO_LOVED_DMG: 0.15, ECHO_LOVED_CRIT: 10,    // after a good cuddle, for the next fight
  ECHO_DROWSY_MISS: 0.1,                        // hero hits miss this often at Tired TIRED_SLUGGISH+
  GOOD_BOY_SEC: 60, GOOD_BOY_GOBLIN: 2, GOOD_BOY_SWEET_SHARE: 0.5,   // petted mostly on his favourite spot
  CABLE_FAST_SEC: 6,                            // cables back in this fast: Flow comes back too
  CABLE_SHOW_SEC: 1.3,                          // the dog's slam plays before the cables show; the fast fix counts from then (V6)
  // Goodwill (docs/design/synergy.md, #29): earned from good moments with her, spent on the Raid pass and Forgiveness.
  GOODWILL_FULL_SEC: 0.6,         // looking at her fills the bar: the tag keeps what it really took ("+3") this long, then says "full" (#540)
  GOODWILL_MAX: 100, GOODWILL_CARRY: 0.5,   // B12 (#278): GOODWILL_CHAT 8 to 10 (the chats are Tuesday's and Wednesday's Goodwill; the peak by Wednesday ran 36 to 64 against the forgiveness's 60)
  GOODWILL_CUDDLE: 20, GOODWILL_LAP: 20, GOODWILL_CHAT: 10, GOODWILL_TEXT: 5, GOODWILL_LEAN: 3, GOODWILL_CATCH: -15,
  GOODWILL_FORGIVE: 60,           // automatic, once a night: the next catch does not count (spends this much)
  GOODWILL_RAID: 40, RAID_CALM_SEC: 150,   // the Raid pass: no visits for 2.5 real minutes, even if you get loud
  // Witching Hour (docs/design/synergy.md, #29): from WITCHING_FROM to dawn, staying up pays.
  WITCHING_FROM: 25 * 60, WITCHING_UPGRADE: 0.35,   // each drop: chance to shift up one rarity
  WITCHING_INSOMNIAC: 0.5,        // a cross-system affix rolled in the Witching Hour is insomniac this often
  DAWN_CHASER_FROM: 27 * 60,      // Dawn Chaser counts from 03:00
  // Eye-candy (docs/design/eye-candy.md, #22).
  WALKBY_MOOD: -5, WALKBY_SEC: 3,   // green Mood at bedtime: she says good night in your hoodie (no check, once a night)
  CURSED_HEAL: 0.5,               // Cursed Floor: your heals do half; every drop is one rarity better
  GOBLIN_DEN_DROPS: 2, GOBLIN_DEN_NOISE: 8,   // Goblin Den: a goblin after every battle; catching one is loud
  MAP_DROP_CHANCE: 0.08,
  FEATHER_DROP_CHANCE: 0.04,
  FLOW_LUCK: 0.15,                // per point of flow above 1
  GREEN_MOOD_LUCK: 0.10,

  // --- Real life meters ---
  // Stars that reward greed (#54, 3.1): Deep (tonight's floor), Unseen (never caught), Sweet (Mood under red).
  STAR_DEEP_MIN: 3, STAR_DEEP_OFFSET: 0,   // tonight's floor = max(min, record + offset), fixed at the start of the night
  STAR_UNSEEN_GOODWILL: 20,               // Unseen's reward, Trust: the next night starts with this much more Goodwill
  STAR_SWEET_DEBT: 1,                     // Sweet's reward, Breakfast: sleep debt down this much
  MOOD_START: 15,
  MOOD_DRIFT_EVERY_SEC: 30,
  MOOD_GREEN: 40, MOOD_RED: 75, MOOD_MAX: 100,
  // Noise she heard (the Noise rework N1, #445; claude/loot-night-noise.md §2): each event x her hearing right now into the bar
  NOISE_DRAIN: 1,                 // the bar drains this a second (was 2)
  NOISE_SOON: 50,                 // past this mark she comes at her next end sound (no coin, never a fake-out), hurrying
  NOISE_NOW: 100,                 // full: she drops what she is doing and comes now
  SLEEP_HEAR: 0.8,                // asleep, each event x this (x the seal, of Slumber, the pyjamas) fills her waking bar
  NOISE_CHIP_MIN: 3,              // an event this loud or more (before her hearing) shows a chip at its source (N3)
  NOISE_CHIP_MERGE_SEC: 0.5,      // chips at one place within this add up into one (N3)
  NOISE_CHIP_SEC: 1.2,            // a chip rises NOISE_CHIP_RISE px over this, then goes (N3, view only)
  NOISE_CHIP_RISE: 6,
  SHOUT_SEC: 1.6,                 // his shout over his head holds this long (N3, view only)
  NOISE_ACTION: 0.1,              // every hero action (keyboard clacking); was 0.3
  NOISE_CRIT: 0.3, NOISE_ABILITY: 0.6, NOISE_BOSS_KILL: 20, NOISE_VAULT: 30, NOISE_LEVEL: 6,   // crit was 3, a skill 3.5: steady play is quiet, moments are loud

  // --- Visits (night 1: Peek only) ---
  VISIT_FIRST_DELAY_SEC: 35,
  TELEGRAPH_SEC: { far: 5, hall: 3, handle: 0.9 },   // handle stage < the shortest alt-tab lag: too late to switch
  // Near and far (watching her H2, #479): from a room next to yours (ROOM_DISTANCE next: the living room, the kitchen, the hallway)
  // her walk skips the far stage (her end sound, then the hall and the handle). The dev panel's Real life tab flips it.
  NEAR_SKIPS_FAR: true as boolean,
  COCOA_CLOCK: 23 * 60,   // her kettle's end (H3): tea before 23:00, cocoa after (a longer stir); sound only
  VISIT_IN_SEC: 2.5,
  FAKEOUT_CHANCE: 0.2,
  PEEK_PASS_MOOD: -5,
  // Visit types (Monday set). Weights when she comes to your door; Cuddle only while she is happy (green).
  // The type depends on what she was doing (VISIT_BIAS, docs/design/her.md); VISIT_RANDOM of the time it ignores that
  // and draws from VISIT_FLAT instead, so the cue is a good bet and never a promise. Cuddle only while she is green.
  VISIT_RANDOM: 0.25,
  VISIT_FLAT: { peek: 2, snack: 1, chat: 1, cuddle: 1 } as Record<string, number>,
  VISIT_BIAS: {
    tv:     { chat: 1, cuddle: 1 },
    tea:    { snack: 1 },
    toilet: { peek: 1 },
    phone:  { peek: 1 },
    shower: { cuddle: 2, peek: 1 },
    bath:   { cuddle: 2, peek: 1 },
    yoga:   { chat: 1, cuddle: 1 },
    mask:   { peek: 1, cuddle: 1 },
  } as Record<string, Record<string, number>>,
  END_CUE_SEC: 3.5,               // her activity ends with a sound this long before she moves
  SNACK_GLANCE_SEC: 1.4,
  HER_PEEK_POSE_SEC: 1.0,
  // the lap sit lit by the monitor (0.256.0; view and render only, never a rule): her webcam picture at one of 4 baked light levels (0 darkest)
  LAP_LIGHT_IDLE: [0, 1] as const,        // idle: she flips between these two at random...
  LAP_LIGHT_HOLD_SEC: [0.15, 0.4] as const,   // ...holding each this long (uniform)
  LAP_LIGHT_FLASH: [[3, 0.12], [2, 0.15]] as const,   // a big battle moment: level 3 this long, then 2, then idle; a new one restarts it
  LAP_LIGHT_BIG_HIT: 1.6,                 // a hit with at least this juice power is big (a skill's hit, a crit); casts, ults, Backstab, EXECUTE and drops always are
  LAP_LIGHT_STILL: 1,                     // with the browser's reduced motion on, she stays at this level: no flicker, no flash
  HER_LEAVE_POSE_SEC: 0.9,      // view only (0.255.0, #359; V2 0.375.0): after a visit she walks away in the doorway this long, then the door shuts with its sound
  DAYDREAM_FOG: [0.12, 0.62] as [number, number],   // the daydream picture's fog (0.243.0, view only): the dither's share at the shower's start and its end; cleared as the water stops         // her doorway sprite (0.238.0, view only): a peek shows her peeking round the frame this long as she checks, then standing          // T5: from Thursday she looks up at your desk this long as she comes in on a snack run (the cans check)
  SNACK_TAKE_SEC: 3, SNACK_HEAL: 0.2, SNACK_PASS_MOOD: -5, SNACK_IGNORE_MOOD: 3, SNACK_FAIL_MOOD: 8,   // fail = cans in sight: she takes one
  CHAT_QUESTIONS: 3, CHAT_ASK_SEC: 8,
  // One rule for every answer to her (claude/loot-night-her-asides.md §2, 0.226.0): asides, chat visits, the lap sit and the lean-in.
  // Code sign (+ is worse; the player reads it the other way). *start* values: tuned after the playtests.
  ANSWER_SWEET_MOOD: -3, ANSWER_MEH_MOOD: -1, ANSWER_RUDE_MOOD: 4, ANSWER_SILENT_MOOD: 4,
  ANSWER_STAY_SEC: 3,             // sweet: she stays a bit, her reaction holds this long before she goes or asks the next thing
  ANSWER_NEXT_SEC: 0.6,           // meh, rude, silence: her reaction this long, then the next question (or she goes)
  RUDE_DELAY_SEC: 30,
  // Her asides (§3, 0.228.0, *start*): after a believed peek, idle in Excel, at the sealed door (each a roll), and always on her good night
  QUIP_CHANCE: 0.2, QUIP_MAX_PER_NIGHT: 2, QUIP_SEC: 8,
  // Promises (§4, 0.229.0, *start*): some sweet answers are a debt she comes back to collect
  PROMISE_BED_MIN: 10,            // "Ten minutes, promise": she checks this many game minutes later
  PROMISE_BROKEN_MOOD: 8,         // ...and you're still up: Mood -8 for the player
  // Her evening before the night (J3, 0.233.0; evenings.md §2, *start*): warm costs time and pleases her, quick is nothing,
  // rude is a rude answer (ANSWER_RUDE_MOOD, counted in her memory)
  EVENING_WARM_GOODWILL: 5,       // half of GOODWILL_CHAT
  EVENING_WARM_DELAY_MIN: 15,
  // Her life texts (J5, 0.235.0; evenings.md §4, *start*): 1 or 2 a night, Tuesday to Sunday, matched to what she's doing
  LIFE_TEXT_TWO_CHANCE: 0.5,      // the chance tonight has two
  MONDAY_PHOTO_BY: 1250,          // Monday's photo (weekday-selfies §6): only before 20:50 (game minutes), well clear of her question at 21:00
  LIFE_TEXT_FIRST_SEC: [60, 200] as [number, number],   // the first, this many real seconds into the night (then when she's free)
  LIFE_TEXT_NEXT_SEC: [120, 260] as [number, number],   // the second, this long after the first
  LIFE_TEXT_GAP_MIN: 3,           // never within this many game minutes of another text of hers
  NOTE_ZOOM_SEC: 0.2,             // her sticky note (J4): the card grows from the note in this long, in 4 steps     // the night's clock starts this many game minutes after 20:00 (her routine keeps its own times)
  TEA_TIRED: 3,                   // a promised tea, taken: Tiredness down this much (one point of sleep debt's worth, TIRED_PER_DEBT)             // rude: her next visit comes this much later (the knob if rude becomes the default in fights)
  CUDDLE_ASK_SEC: 8, CUDDLE_SEC: 12, CUDDLE_PASS: 0.6, CUDDLE_RADIUS: 34, CUDDLE_JERK: 900,   // px/s of mouse speed that counts as rushing
  CUDDLE_FACE_HOLD_SEC: 0.3, CUDDLE_OUTRO_SEC: 1.6,   // the picture (0.225.0, view only): each face held at least this long; after the end, how long the last face stays (her visit's own 1.6 s)
  CUDDLE_PASS_MOOD: -20, CUDDLE_FAIL_MOOD: 5, CUDDLE_REFUSE_MOOD: 12,
  CATCH_MOOD: [15, 10, 25],
  GUILT_SEC: 30, GUILT_DMG: 0.10,
  MONITOR_OFF_SEC: 8,

  // --- Apartment / FNAF layer (night 1 = Netflix mode) ---
  ZONE_FILL_SEC: 30,              // headset on this long without a break = full Zone
  ZONE_FLOW_MULT: 1.25,           // full Zone: Flow builds 25% faster...
  ZONE_LUCK: 0.10,                // ...and +10% loot luck. Headset off empties Zone instantly.
  HEADSET_APT_VOLUME: 0.15,       // ...but apartment sounds are muffled and the map stops updating
  HEADSET_APT_LOWPASS: 500,       // Hz: what is left of her through the headset
  // First-night onboarding (#28): tips pinned at the top of the feed, two timed ones on a fresh save
  TIP_HER_AT: 4,   // her opening line on a fresh save, said through the door (#139); the pinned tips went with #141
  COACH_SLOW: 0.25, COACH_MAX_SEC: 14,   // coach marks (#42): the game runs at a quarter speed until you act; real-second cap
  // the tutorial system (#194, spec section 2; *start*): one callout at a time, in real seconds
  RESULTS_KEY_GUARD_SEC: 0.8,      // the night's results (#205): Enter, Space or Esc go on to the morning only after this (a key held as the night ended)
  // The title screen (#198 to #200, the buttons #426: docs/design/title-buttons.md): no blink, no fade, the next screen on the press
  TITLE_BOX_GUARD_SEC: 0.35,       // the New game box (#426) takes no press this soon after it opens (a held key or a double click can't say YES)
  TITLE_THEME_IN_SEC: 0.6,         // where the browser blocked sound: the first gesture fades the theme in over this...
  TITLE_THEME_OUT_SEC: 1.4,        // ...and leaving the title fades it out over this
  TITLE_THEME_START_SEC: 1.0,      // where sound runs, the theme from the first frame, fading in with the room (#201)
  TITLE_LOGO_LATE_SEC: 0.6,        // the logo's build (0.270.0): it starts in step with the intro (at its clock) only this far into it; later, it never plays. The cue is silent until 0.7 s, so nothing is lost; it decodes about 0.2 s in on a cold load
  TITLE_DUCK_DB: 6,                // the logo's cue over the music (Issue 4, 0.275.0): the title theme dips this many dB under the cue...
  TITLE_DUCK_FROM_SEC: 0.7,        // ...from where the cue starts to sound (it is silent until 0.7 s)...
  TITLE_DUCK_RAMP_SEC: 0.3,        // ...down and back up over this...
  TITLE_DUCK_BACK_SEC: 0.1,        // ...and back to full over this where the cue is cut short (a press, the speaker)
  TITLE_LOGO_LEAD_SEC: 0,          // ...skipping this much of the file first (the MP3's encoder delay, measured)
  TITLE_TWIST: true,               // the twist hint (her reflection's eyes in the framed mirror, crimson for 0.22 s every 17 s; #198, #254): Paweł's switch, not the player's
  TUT_ARROW_GAP: 3,               // the tutorial's arrow (T4, #268): its tip this many px from the target at the bob's nearest
  TUT_ARROW_AMP: 3,               // ...and it bobs this many px toward the target and back...
  TUT_ARROW_BOB_SEC: 1.2,         // ...once in this many seconds, in whole pixels
  // Hint first, text second (#302, claude/loot-night-hint-first.md §1): before these four first-run Lessons show their text,
  // the thing itself blinks gold this long (*start*); done during the blink, the Lesson is banked and its text never shows.
  // skills counts battle time only, with the game on screen, carried into the next fight; the rest count from their trigger.
  HINT_SEC: { skills: 8, loot: 5, gear: 12, path: 6, picks: 6 } as Record<string, number>,
  HINT_BLINK_SEC: 0.5,            // the gold outline: this long on, this long off
  // The ghost hand (#304, §2): at this many seconds into gear's hint, the open gauntlet drags a checkered copy of the item to
  // the right hero's slot, holds, fades. Once per Lesson showing (*start*).
  GHOST_AT_SEC: 6,
  GHOST_DRAG_SEC: 1.2,
  GHOST_HOLD_SEC: 0.3,
  GHOST_FADE_SEC: 0.3,
  STEP_SLOW: 0.3,                 // the onboarding route (O2, #458): her first footsteps run at this speed under their step
  // The step's look (#473; claude/loot-night-step-look.md, Paweł 2026-12-18): no frame round a target, a 1 px gold outline that follows its
  // own shape, STEP_PAD px out from it; outside it the frame is shaded down (each pixel to the nearest slot of its own palette to
  // STEP_SHADE times its colour), then the 50% checker, both coming in over STEP_RAMP px from the outline by the 4 x 4 Bayer threshold.
  STEP_PAD: 2,
  STEP_SHADE: 0.4,
  STEP_RAMP: 6,
  STEP_BOX_W: 300,                // the box beside its target: its longest line + 28 px, at most this wide
  STEP_DUE_SEC: 5,                // ...a step's moment that can't open yet is held this long of clear screen, then let go unbanked
  TUT_SPACING_SEC: 20,            // between two that aren't urgent (callouts in town don't count); was TUT_GAP_SEC until 0.247.0
  // One gate for callouts (A1, 0.247.0; claude/loot-night-ui-fixes-1210.md): nothing shows while a scene owns the screen
  // (tutorialBlocked()); once it is gone the screen must be clear this long before the first callout (fades count as the scene)...
  TUT_AFTER_SCENE_SEC: 1.5,
  TUT_TARGET_GRACE_SEC: 1,        // a callout whose target isn't on screen at its turn waits this long for it, then is skipped (not banked)
  STEP_GAP_SEC: 2.0,              // P1 (#525): no step opens sooner than this after the previous one ended, every route step, urgent ones too (was TUT_GAP_SEC, dead since the O2 engine)
  FIRST_DROP_BEAT_SEC: 1.0,       // P1: `loot` opens this long after the first drop lands (not before the gap): the kill and the pillar are seen before the dim
  GEAR_STEP_DELAY_SEC: 5.0,       // P1: `gear` opens this much game time after the pickup, at the first calm moment; equipped (or the item gone) before then: banked, never shown
  // A wait is shown (A2, 0.248.0): the waiting thing's frame blinks gold WAIT_BLINKS times, each WAIT_BLINK_SEC lit then as
  // long off (the first lit at once, so within 0.3 s); a wait not on screen this long is a new one when it is back (view only)
  WAIT_BLINKS: 2, WAIT_BLINK_SEC: 0.15, WAIT_FORGET_SEC: 0.5,
  THOUGHT_CPS: 30,                // T7: his thought types in at the opener's speed (PROLOGUE_CPS)
  THOUGHT_GUARD_SEC: 0.35,
  THOUGHT_VOICE: 0.72,
  THOUGHT_VOL: 0.6,               // T7: ...and this loud against hers            // T7: his blip, her dlg_blip pitched down to this (a lower, softer cousin; placeholder until Pawel's sound)        // T7: no press within this long of a thought opening counts (every window's input guard)
  TUT_POINTER_GAP_SEC: 60,        // Pointers at most one a minute while the night's clock runs
  TUT_POINTER_WAIT_SEC: 10,       // a Pointer that can't show this soon after its trigger is dropped (it waits for the next time)
  TUT_POINTER_BASE_SEC: 5,        // a Pointer goes by itself after this, plus...
  TUT_POINTER_PER_CHAR: 0.12,     // ...this per character of its title and body (#197: 6 s flat was too fast to read;
                                  // 9.3 s for the shortest, 13.5 s for the longest)
  TUT_POINTER_FILL_CHARS: 45,     // a {placeholder} counts as this many characters (filled in when it shows)
  TUT_SHOWS_MAX: 2,               // closed without doing it: shown once more, then banked
  TUT_GUIDED_AFTER_SEC: 40,       // the guided first visit (#195): she comes once the party has been down this long...
  TUT_GUIDED_HOLD_SEC: 90,        // ...and she waits this long at most for a clear screen (a wipe's scene, a step, Excel in front), so `steps` can show (#363)
  TUT_GUIDED_MAX_SEC: 120,        // ...or this long after Let's go, whichever is first (within 2 minutes, safe). The first Monday has the turn instead: TURN_FIRST_VISIT_SEC after it (#272)
  // --- T5 (#284: no dead controls on tutorial windows) and T6 (#285: Esc closes the top window first) ---
  TUT_STEPS_WAIT_SEC: 12,         // the guided visit never waits forever (T5 5.1, *start*): `steps` is up this many real seconds, then it closes unbanked, her visit runs at full speed, and it shows once more next visit
  TUT_CLICK_GUARD_SEC: 0.35,      // a click on a callout's body (a Lesson's, a Pointer's, a passing thought's; #387) does nothing this soon after it opened: a click meant for the game never closes it
  TUT_NUDGE_SEC: 0.2,             // a wrong input moves the keycap 2 px down and back over this long, at most once a second...
  TUT_NUDGE_MIN_GAP_SEC: 1,
  TUT_NUDGE_HELP_N: 3, TUT_NUDGE_HELP_SEC: 10,   // ...and three wrong inputs inside this many seconds swap line two to "Or click the key above." until the Lesson ends
  TUT_FLASH_SEC: 0.15,            // the keycap flashes gold to pale this long when the action lands, then the callout goes
  ESC_GUARD_SEC: 0.35,            // T6: Esc this soon after a window opened skips that window (the same number as the turn's guard): a panic pause never declines a call
  // --- The opener (#271; claude/loot-night-prologue.md section 1) ---
  PROLOGUE_CPS: 30,               // her line types in at this many characters a second; a click, Space or Enter finishes it
  PROLOGUE_GUARD_SEC: 0.35,       // a press this soon after a line is done does nothing (a held key or a double click doesn't skip the next line)
  PROLOGUE_FADE_SEC: 0.7,         // after the last line the picture fades to void (8 x 8 Bayer), then the launch starts
  PROLOGUE_DISSOLVE_SEC: 0.3,     // the swap between the two pictures (the smirk on line 4b and back): the 8 x 8 Bayer dissolve, this long (0.200.0)
  DIALOG_BLIP_GAP_SEC: 0.03,      // the typing blip (0.202.0): at least this long between two (a slow frame never stacks them)
  DIALOG_BLIP_DETUNE: 0.04,       // each blip's pitch is off by up to this much (a fraction), so no two are alike
  DIALOG_BLIP_JUMP_CHARS: 3,      // more than this many characters in one frame is a press finishing the line: no blips
  // --- Her voice on the desk (claude/loot-night-her-voice.md, 0.264.0): her lines type in with the blip, her questions murmur ---
  HER_ASK_CPS: 30,                // a question of hers types into her window at this many characters a second; her reply timer starts when the last letter is in
  HER_SAY_CPS: 30,                // a bubble of hers (at the door, behind the door) types in at this many characters a second
  HER_SAY_HOLD_BASE_SEC: 2.5,     // a bubble holds its typing time + this + HER_SAY_HOLD_PER_CHAR_SEC a character, at most HER_SAY_HOLD_MAX_SEC (a line with its own hold, the turn's, keeps it)
  HER_SAY_HOLD_PER_CHAR_SEC: 0.06,
  HER_SAY_HOLD_MAX_SEC: 8,
  // --- Her lines get time to be read (V1, claude/loot-night-visit-length.md §2): readSec = the typing + BASE + PER_CHAR a character ---
  HER_READ_BASE_SEC: 1.5,         // a line of hers is on screen at least its typing + this + HER_READ_PER_CHAR_SEC a character (the dev panel has the three)
  HER_READ_PER_CHAR_SEC: 0.04,
  VISIT_STAY_MAX_SEC: 5.5,        // a pass or caught visit stays at least readSec(her opening line + her verdict), VISIT_IN_SEC to this
  // She comes home, before the zip (claude/loot-night-intro.md, #615): start values, tune by ear and eye
  INTRO_HOME: 0,                  // which of the three black beats a new game plays (0, 1, 2; tools/sfx/intro.py): A, Paweł's pick (2026-12-24)
  INTRO_HOME_SEC: [4.3, 4.3, 4.7],   // the hallway fades in this long after the first key, just after the heel
  INTRO_LINE_AT: [2.45, 2.6, 1.75],  // "Babe? I'm home." once the door has shut
  INTRO_HUSH_SEC: 0.8, INTRO_QUIET_SEC: 1,   // the title's theme fades out over the first number, and the first key turns after the second: nothing plays under her
  INTRO_WAIT_SEC: 2.5,            // the black waits this long at most for its sound to be loaded and allowed
  INTRO_FADE_SEC: 0.45,           // a picture out of the dark, and into it
  INTRO_DIP_SEC: 0.8,             // the dark from the last click in the first hallway picture to the second one (its fade in it): the heel falls
  INTRO_WALK_SEC: 2.0,            // the dark on the way to the bedroom (the same): her bare feet
  // The den, between the couch and the desk (claude/loot-night-intro.md §3b, #617); its light's own numbers are the approved mock's (render/page/den.js)
  DEN_GUARD_SEC: 0.35,            // a press sooner than this does nothing
  DEN_OUT_SEC: 0.6, DEN_HUSH_SEC: 0.3,   // on a press: into the dark over the first, the harp and the choir out over the second
  DEN_TV: 1,                      // her TV through the wall, as at the desk
  DEN_FAN_OUT_SEC: 2,             // the PC's fan goes on at the desk, and fades out over this once the game's own sound starts
  // The bed ladder (claude/loot-night-bed-ladder.md §3, #625): the approved page's numbers, in the grid's pixels
  BED_BRUSH_PX: 105,                      // brushing until her hair is off her face
  BED_CORNER_PX: 31, BED_TUG_PX: 60, BED_TUG_SEC: 2.4,   // the corner follows this far, then she fights back; her cloth follows at most this; pulling this long in all wins
  BED_LETS: 3,                            // letting go this often: she gives up
  BED_IDLE_SEC: 12, BED_CLICK_SEC: 2,     // doing nothing this long: she goes on by herself; a click that does nothing counts as this much of it
  BED_BLOW_SEC: 0.5,                      // she blows the lock away
  BED_HINT_SEC: 1.6, BED_HINT_AGAIN_SEC: 4,   // the gold label: the first time in a save; later
  BED_SLEEP_SEC: 4.2, BED_MORNING_SEC: 6, BED_OUT_SEC: 0.45,   // her asleep; the morning's picture alone; the dark at the end
  // ...and what coming to bed pays (§2, #626)
  BED_PAYS: true,                         // off: the night ends as before 0.441.0 (NOBED=1 test/sim.ts)
  BED_HOURS: { week: 24 * 60, weekend: 25 * 60, late: 27 * 60 }, BED_WITH_HER_MIN: 30,   // her bedtime; this much later still counts as with her; late till 03:00
  BED_LATE_DEBT: 0.5,                     // late: this much of the night's sleep debt stays, rounded up (at 0 a bot in bed at 02:00 every night had none all week: nobody paid for 01:00 to 03:00)
  BED_QUIET_TO: 21 * 60,                  // with her: the next night no visit before this
  // The clasp (claude/loot-night-clasp.md, #631), Friday's desk tease: the approved page's numbers, in the grid's pixels
  CLASP_PUSH_PX: 23, CLASP_LIFT_PX: 26, CLASP_SLIP_PX: 7,   // push it in this far and it is slack; lift it this far and a hook is out; let go past this and it snaps
  CLASP_FAKE_SEC: 0.75,                   // the first hook is out this long, then it catches again (once, always)
  CLASP_HELP_AFTER: 3, CLASP_HELP: 0.55,  // after this many slips the way is this much of it. Never shown
  CLASP_IDLE_SEC: 11, CLASP_SELF_SEC: 24, CLASP_CLICK_SEC: 2,   // he does nothing: she offers a tutorial, then does it herself; a click counts as this much of that wait
  CLASP_PULL_PX: 115, CLASP_LACE_SEC: 9,  // the lace: pulled this far it is off; it falls off by itself
  CLASP_ASK_SEC: 3.4, CLASP_LAST_SEC: 2.4,   // her second line; her last one stays
  // The towel (claude/loot-night-towel.md §2, #629): the approved page's numbers, in the grid's pixels
  TOWEL_GIVE_PX: 75, TOWEL_AWAY_PX: 67.5, TOWEL_SWING_PX: 47.5,   // its corner this far toward her hand: she has it; this far away: pulled away; its end swings out at most this far
  TOWEL_GRAB_SEC: 0.5, TOWEL_GUARD_SEC: 0.8, TOWEL_NAG_SEC: 9, TOWEL_IDLE_SEC: 20, TOWEL_CLICK_SEC: 2,   // after a cut: he can take hold; it counts; left alone she says so, then has it herself; a click counts as this much of that wait
  TOWEL_FIST_SEC: 1.5, TOWEL_UNDER_SEC: 1.05, TOWEL_WET_SEC: 7,   // in her fist until she yanks; under water; the water runs off his eyes
  TOWEL_TILT_SEC: 2.7, TOWEL_LAST_SEC: 2.2,   // the camera, from her legs to her face; her last line stays
  TOWEL_BATH_SEC: 30, TOWEL_BACK_SEC: 40, TOWEL_DRIP_SEC: 45,   // the week (#630): her bath before the Eclipse; back in the bath after she had to get out; he drips in the webcam after the splash
  // The foot massage (claude/loot-night-massage.md §2, #621): the approved prototype's numbers, in the grid's pixels
  RUB_SPOT_PX: 16, RUB_WARM_PX: 55,       // a sore spot's reach; how far off she starts to feel it
  RUB_SEC: 3.1,                           // rubbing until one lets go
  RUB_HOLD_PX: 4, RUB_HOLD_SEC: 0.25,     // holding (#646): his pointer hasn't got further than this from where it was, for this long: he is pressing, not rubbing
  RUB_OW_SEC: 0.8,                        // held in one place this long: "Ow!", half of an unfinished spot is lost (Paweł, 2026-12-25; it was 1.7)
  RUB_STILL_PX: 7, RUB_FAST_PX: 450, RUB_BRUSH_PX: 130,   // a second: a press slower than this hasn't begun to rub; faster is scrubbing; over the skin without the button, this fast tickles
  RUB_TICKLE_SEC: 1, RUB_KICKS: 3,        // tickled this long: she kicks; this many times: the cushion (the foam in the bath)
  RUB_HINT_SEC: 4.5,                      // cold rubbing until she says where
  RUB_PUSH: { sole: 0.35, toe: 0.6, soleR: 44, toeR: 30, ease: 14 },   // the skin under his thumb (#647, Paweł): how much of the first build's drag and pinch, how far round him, how fast it goes from one toe to the next (a second)
  RUB_RING_PX: 12.5,                      // his pointer: a ring
  RUB_IN_SEC: 1.7, RUB_ASK_GUARD_SEC: 0.4, RUB_IDLE_SEC: 12, RUB_LET_SEC: 1.8, RUB_END_SEC: 3, RUB_OUT_SEC: 0.45,   // the way in; a press sooner does nothing; no touch for this long: she lets him go; her last word; the end stays; the dark back to the desk
  // in the week (§4, #623; the design chat's calls)
  RUB_BED_FROM: 21 * 60 + 45, RUB_BED_TO: 23 * 60, RUB_AFTER_MOUSE_MIN: 20,   // Tuesday: between these, this long after the stolen mouse
  RUB_WINE_SEC: 8, RUB_BATH_HOLD_SEC: 25,   // Saturday: this long after she gets in; her bath keeps this much time left till she has asked
  RUB_AGAIN: { ignored: 2, left: 2, fell: 1, missed: 1 } as Record<'ignored' | 'left' | 'fell' | 'missed', number>,   // not finished: this many nights later she asks again (#624)
  RUB_AGAIN_LATER: 1,                     // ...from the second time on: the next night, so she still gets there within the week
  RUB_AGAIN_BATH: 1,                      // ...the bath: the next night, whatever the reason (week one has only two bath nights)
  RUB_BED_LATE: 23 * 60 + 40,             // a night she asks again: till here
  RUB_BATH_SURE: 23 * 60,                 // her wine is due and no bath yet: from here her next thing is the bath
  RUB_ECL_FROM: 20 * 60 + 15, RUB_ECL_TO: 21 * 60 + 5, RUB_ECL_HOLD_MIN: 8, RUB_ECL_WRAP_SEC: 4,   // the Eclipse's Sunday: before it, between these; a bath waits this much longer; she wraps up what she is doing
  RUB_MOOD: 10, RUB_QUIET_MIN: 60,        // finished: her Mood, this much better; no visit for this long on the night's clock
  // Monday's zip, before the couch (claude/loot-night-big-teases.md §4): start values, the feel is Paweł's to judge
  ZIP_PX_SEC: 170,                // the pull follows the hand at most this fast (grid px a second; all the way is 155)
  ZIP_LAST: 1,                    // how far she lets him: 1 past her waist, to the end of the zip; 0 her waist is the end (if it is too much)
  ZIP_CATCH_SEC: 0.7,             // it catches at her waist and holds this long
  ZIP_SLIP_SEC: 0.28,             // the next pull: her strap slips off first, this long, then it follows the hand again
  ZIP_NOTCH: 0.125,               // a click on the pull, Space or Enter: this much of the way
  ZIP_CLICK_PX: 3, ZIP_CLICK_SEC: 0.35,   // a press that moved less than this and was shorter than this is a click
  ZIP_HIT_PX: 9,                  // the pull can be grabbed this far around it
  ZIP_CUT_SEC: 0.9,               // from the open zip to the tee: out to the dark and in again (she changes)
  ZIP_STEPS: 32,                  // steps of the pull, each one a clack (a notch is four; at full speed about 35 a second)
  ZIP_GAP_SEC: 0.024,             // two clacks are never closer than this (a late frame would bunch them)
  ZIP_WHOLE_SEC: 0.12, ZIP_TICK_SEC: 0.046,   // Paweł's clack is a tick, then the clack this much later: whole when the last one is longer ago than the first number, else the clack alone
  ZIP_PITCH: 0.8,                   // octaves the clack climbs from the first step to the stop (below 0: it falls)
  // the desk teases, Tuesday to Thursday (systems/desktease.ts, #602; start values)
  TEASE_DESK_FROM: 20 * 60 + 20,  // from 20:20 the first moment that fits (meant to land by 21:30)
  TEASE_DESK_HP: 0.35,            // the middle of a fight: at least this much of the pack's HP is left
  TEASE_DESK_MOOD: 10,            // all the way: her Mood, this much better
  TEASE_PULLS: 3, TEASE_PULL_PX: 45,       // Tuesday: this many pulls, each this far down (grid px)
  TEASE_PULL_BACK_PX: 10, TEASE_PULL_REST_SEC: 0.18,   // the next pull counts once the hand went back up this far, or rested this long
  TEASE_LEAVE_SEC: 8,             // Tuesday and Thursday: his hand does nothing this long and she goes
  TEASE_HOLD_SEC: 5,              // Wednesday: hold still this long; Thursday: hold her knee this long
  TEASE_STILL_PX: 14, TEASE_STILL_GRACE_SEC: 1.2,   // Wednesday: a nudge up to this far is still (it wears off in a second); time to stop after her words are there
  TEASE_NEXT_LINE_SEC: 0.7,       // between her two lines on Tuesday
  TEASE_WON_SEC: 1.6,             // her last word stays this long, then the raid
  TEASE_STEP_SEC: 0.35, TEASE_KISS_DARK_SEC: 0.5,   // she comes up out of the dark; into the dark for the kiss
  BED_PIC_AT: 1.5, BED_PIC_SEC: 5,         // Friday's come to bed (#603): her big picture after this long of looking; the look waits under it this long
  TEASE_AOJ_VOL: 0.4,             // the raid under her: heard, lower
  PROLOGUE_PAD_IN_SEC: 2.5, PROLOGUE_PAD_OUT_SEC: 1.2,   // the FM pad under it fades in at the start and out into the launch
  // --- The prologue: the allowance and the turn (#272; claude/loot-night-prologue.md) ---
  TURN_AT: 21 * 60,               // the first Monday: until this she lets you play (her TV, no visits, requests or Mood changes); then the turn
  TURN_ASK_SEC: 14,               // the turn's question waits this long in game seconds (it crawls, so about four times that in real ones); unanswered it answers "done" for you: it can't cost anything
  TURN_CRAWL: 0.25,               // the game's speed while her question is up (a Lesson's)
  TURN_REPLY_SEC: 3.6,            // from the answer to Excel opening by itself (it was her "Mhm." window; P4 keeps the total, so the seeded sims' Monday doesn't move). Her window closes inside it, after TURN_TYPE + TURN_REPLY_HOLD
  TURN_TYPE_CPS: 30,              // P4 (#283, 1.2): her reply types into her window at this many characters a second, like the opener's lines
  TURN_REPLY_HOLD: 1.6,           // ...and stays this long after it has finished typing (*start*); a click, Enter or Space hurries it
  TURN_SHUT_SEC: 0.5,             // a hurried reply: her window is gone this long (the readouts show) before Excel opens
  TURN_GUARD_SEC: 0.35,           // a key or click this soon after her question (or her reply) came up does nothing: a held Space or a double click doesn't answer for him
  TURN_EXCEL_MAX_SEC: 45,         // Excel up and the player still in it this long after the turn: the night goes on (her routine starts) with or without his Tab back
  TURN_FIRST_VISIT_SEC: 30,       // the first visit comes this long after the allowance ends, when no tutorial scripts it (the sims)
  NUDGE_SEC: 15,                  // the boys' nudge ("hello?? cathedral."): this long after the town is in with the party still in it
  PORTAL_AFTER_SEC: 6,            // the `portal` Lesson: this long after Let's go if the cathedral hasn't been clicked
  TUT_DOG_SEC: 1,                 // the dog Lesson waits this long after he jumps up (#196: his jump, then the ring round his head)
  // His face in the webcam view (#37, #38): reactions and status, no gameplay effect (yet: #39 poker face)
  HIS_GRIN_RARITY: 3,             // an epic or better drop makes him grin...
  HIS_GRIN_SEC: 2.5,              // ...for this long
  HIS_FLICK_SEC: 0.9,             // his eyes flick toward a new sound for this long (not with the headset on)
  HIS_RELIEF_SEC: 2,              // after she leaves happy, relief lingers
  // Her sounds through your door (#158): shut, they come through low and dull; a peek (its first crack), leaning in or
  // her in the doorway opens them up. No room makes her quieter or duller: you find her by what you hear (was
  // APT_ROOM_GAIN and APT_ROOM_LOWPASS by distance). Her hearing you still goes by distance (HEAR_DISTANCE).
  DOOR_SHUT_LOWPASS: 550,         // Hz
  DOOR_SHUT_GAIN: 0.38,
  DOOR_SOUND_SEC: 0.06,           // how fast it follows the door (a time constant)
  AMB_FADE_SEC: 0.6,              // her TV, kettle and shower fade in and out this fast
  MUSIC_FADE_SEC: 1.6,            // the RPG's music (#159): one track crossfades into the next this fast
  // the boss floor's music, the Vault (#246; tools/sfx/vault_music.py): three stems that loop together, 60 BPM, 16 bars
  VAULT_BEAT_SEC: 1, VAULT_BAR_SEC: 4, VAULT_LOOP_SEC: 64,   // the grid, counted from the loop's own start
  VAULT_MAP_A: 0.5,               // stem A at the "boss waits below" map: -6 dB; the stairs bring it to full
  VAULT_IN_SEC: 2,                // the Crypt (or the Abbot's Judgment) fades out and the Vault fades in over this
  VAULT_STEM_SEC: 4,              // a stem fades in over one bar, from the next bar line
  VAULT_CUT_SEC: 0.12,            // the boss's pack waits: on the next beat the stems fade out this fast, the drop plays...
  VAULT_JUDGMENT_AFTER_SEC: 1.5,  // ...and Judgment starts this long after the drop...
  VAULT_JUDGMENT_FADE_SEC: 0.08,  // ...coming in this fast (the drop's swell peaks as it starts, so no slow crossfade)
  VAULT_LEAD_SEC: 0.02,           // a start is scheduled this far ahead of the frame that asks for it
  // Age of Judgment as one machine playing (#161): its music and its effects through one output (the console's top end,
  // a gentle glue compressor); the effects trimmed under the music
  AOJ_SFX_GAIN: 0.7,              // about -3 dB (#192: was 0.45, the blows 15 dB under the music, no hit feel); the mix per cue in data/sounds.ts
  MUSIC_FIGHT_LEVEL: 0.75,        // in a fight the music steps back 2.5 dB so the blows read (#192)
  MUSIC_DUCK: { skill: 0.6, crit: 0.75, ult: 0.4 } as Record<string, number>,   // the music dips under a skill, a crit, an ultimate (#192)...
  MUSIC_DUCK_SEC: 0.35,           // ...and comes back over this
  // the hit feel (#192), drawn only (render/liveRpg.ts): how long each moment shows, the screen's shake (grid px) and the
  // hit-stop (the picture holds still for an instant) by kind
  JUICE_SEC: { heavy: 0.8, hit: 0.32, crit: 0.45, hurt: 0.32, cast: 1.1, ult: 1.6, heal: 0.3, stab: 0.4, exec: 0.6, pip: 0.35 } as Record<string, number>,   // cast: its name and (buffs, heals) its icon rising (#193)
  VFX_SEC: { slash: 0.35, bolt: 0.35, smite: 0.45, bash: 0.75, backstab: 0.55, stab1: 0.4, stab2: 0.5, exec: 0.6, fire: 1.0, frost: 0.95, heal: 1.0 } as Record<string, number>,   // a skill's effect, drawn only (#193)
  SHAKE_PX: { hit: 0, crit: 1.5, hurt: 0.7, cast: 2, ult: 4, stab: 2, exec: 3 } as Record<string, number>,
  SHAKE_SEC: 0.22,
  // Heavy hits read (#375, view only): Smash, EXECUTE, Hook and Shove landing on the party. Before: a crimson ring at each target's feet
  // pulsing faster as the cast bar fills (from RING_HZ[0] to [1] a second). On the hit: his flash held FLASH_SEC, a RECOIL_PX recoil over
  // RECOIL_SEC, his HP bar keeps the lost chunk pale DRAIN_HOLD_SEC then drains over DRAIN_SEC; the battle area shakes (whole grid px,
  // decaying over SHAKE_SEC) and holds the impact frame STOP_SEC. An answered hit (Taunt took it, Ward softened it): ANSWERED_PX shake and recoil.
  HEAVY: { ringHz: [2, 8], flashSec: 0.12, recoilPx: 2, recoilSec: 0.25, drainHoldSec: 0.4, drainSec: 0.3, shakeWide: 3, shakeOne: 2, answeredPx: 1, shakeSec: 0.3, stopSec: 0.07, dustSec: 0.45, dur: 0.8 },
  // Bash's feel (B2, #493; the approved mock, claude/loot-night-bash-first.md): drawn only, from the press. The wind-up and the lunge
  // play before the contact; the freeze, the flash, the star, the sparks, the shake, the knock-back and a broken wind-up's shards after.
  BASH_FX: { contactSec: 0.12, windSec: 0.05, pullPx: 5, pullLean: -5, chargeLean: 8, reachPx: 29, bitePx: 3, edgePx: 10, edgeBossPx: 18, shieldAheadPx: 4, shieldUpPx: 31, landSec: 0.16, holdSec: 0.1, backSec: 0.34, stopSec: 0.1, stopBossSec: 0.15,
    flashSec: 0.03, starPx: 27, starBossPx: 38, starSec: 0.07, ringSec: 0.24, shakePx: 5, shakeSec: 0.32, shakeBossPx: 7, shakeBossSec: 0.5,
    knockPx: 12, knockSec: 0.14, knockHoldSec: 1.0, knockBackSec: 0.5, stumblePx: 9, stumbleSec: 0.25, stumbleHoldSec: 1.4, stumbleBackSec: 0.5,
    foeLean: 11, foeLeanBoss: 6, foeSway: 3, dimBg: 0.45, drainHoldSec: 0.4, drainSec: 0.3, sparks: 26, sparksBoss: 40, chips: 12, chipsBoss: 20, dust: 14, dustBoss: 22, breakSec: 0.6, ringsSec: 0.12, dropSec: 2.4, endSec: 2.6 },
  // Bash's sound (#562): the fight and its music fall to `gap` of their level by the contact, stay there holdSec after it, come back over backSec
  BASH_SND: { gap: 0.3, holdSec: 0.14, backSec: 0.4 },
  HITSTOP_SEC: { hit: 0, crit: 0.06, hurt: 0, cast: 0.05, ult: 0.11, stab: 0.06, exec: 0.08 } as Record<string, number>,
  PC_AWAY_SEC: 0.5,               // he leaves the room (#648): his PC goes silent over this, and comes back over it with the desk's picture
  AOJ_MUTE_SEC: 0.25,             // Excel in front: Age of Judgment's sound shuts over this (#164)
  DESK_MUSIC_FADE_IN_SEC: 0.8,    // Excel's music comes up as Excel is in front (#164)...
  DESK_MUSIC_FADE_OUT_SEC: 0.3,   // ...and goes as you switch back
  TASK_BLINK_FLASHES: 3,          // the game chose for you while Excel was in front: its taskbar button blinks this often (#165)
  TASK_BLINK_ON_SEC: 0.4,
  LETSGO_HINT_SEC: 6, LETSGO_SHOT_SEC: 15,             // Let's go waited this long: the ring and the callout point at it (#173)
  LETSGO_NUDGE_SEC: 4,            // ...and for this long after a click the hold refused         // each blink on (and off) this long, like a Windows app asking for you
  AOJ_TOP_HZ: 9500,               // the console's output rolls off above this
  AOJ_GLUE_DB: -22,               // the glue's threshold (ratio 2.5, soft knee): the loud moments lean on the music a little
  TV_LAUGH_CHANCE: 0.35,          // at each TV sound tick (2.5 s): the laugh track
  SLEEP_BREATH_CHANCE: 0.25,      // at each sleep tick (3 s): you hear her breathe (bedroom, very quiet)
  APT_MOVE_SEC: 2,
  APT_STALE_SEC: 15,              // map shows "last heard" as stale after this
  DOOR_MIN_GAP_SEC: 40,           // no visit sooner than this after the last one
  DOOR_MAX_GAP_SEC: 100,          // a visit is guaranteed after this long
  DOOR_BASE_CHANCE: 0.35,         // chance her next move is to your door, at each activity end
  DOOR_RED_CHANCE: 0.2,
  SHOWER_FROM: 21 * 60 + 30, SHOWER_CHANCE: 0.25,
  // The bath (#88): on the weekend her shower is a bath, from SHOWER_FROM, likelier (most weekend nights have one)
  BATH_CHANCE: 0.5,               // at each of her activity ends after 21:30, until she has had it
  BATH_DOOR_AJAR: 0.5,            // of her baths she leaves the door ajar for her music (you hear it better, lean in sees in, #77)
  // "Babe, towel!" (#93) and "Babe, bring my wine?" (#88): her requests from the bathroom, worth taking either way
  TOWEL_CHANCE: 0.5,              // of her showers and baths (from the night towelReq comes in): at the end, she forgot her towel
  WINE_CHANCE: 0.5,               // of her baths: the wine, partway in...
  WINE_AT_SEC: [25, 60] as [number, number],   // ...this long after she gets in
  ASK_SEC: 15,                    // her window waits this long
  TOWEL_AWAY_SEC: 10, WINE_AWAY_SEC: 12,   // away from the PC to bring it (the empty chair)
  ASK_GOODWILL: 15,               // brought it
  ASK_THANKS_SEC: 4,              // her thank-you in her window
  ASK_IGNORE_MOOD: 10,            // ignored: she gets it herself, in a towel, dripping, by way of your door (a normal visit)
  // Noise by distance and masking: how much of your Noise reaches her. Never shown to the player.
  HEAR_DISTANCE: { next: 2, middle: 1, far: 0.5 } as Record<string, number>,
  HEAR_MASK: { tv: 0.5, shower: 0, bath: 0.35, yoga: 0.7 } as Record<string, number>,   // her activity covers your noise (her bath music some of it)
  EAR_LEVELS: [0.6, 1.5],         // the ear on her Noise row (#452, noise.md §3b): her hearing m: 0 waves at m 0, 1 under the first, 2 under the second, else 3
  EAR_COLOR: 'lilac' as 'beige' | 'plum' | 'lilac',   // the ear's own colour: her 16 only; Paweł picked lilac (2026-12-18; plum vanishes on the stats' plum, beige was the alternative)
  BATH_AJAR_HEAR: 2,              // the bath's door ajar: she hears you this much better (and you her music)
  SCARE_SEC: 0.8,
  CAUGHT_HOLD_SEC: 20,            // her picture waits for a click or a key (the night holds under it); left alone, it goes after this long
  EYE: { open: 0.18, fly: 1.15, land: 1.55, end: 2.05, letoff: 1.6, safe: 1.3 },   // the eye after a visit, seconds: caught, it opens, flies to its slot and lands; let off and safe, how long they show
  DARK_EYE_AT: 0.8,               // the monitor off (3rd catch): this long in the dark before the eye opens
  DARK_BOX_AT: 2.9,               // ...and the monitor's No signal box comes up
  PLUG_DARK_SEC: 3.6,             // she pulled the plug: this long in the dark before the night's end

  // --- She goes to bed (when: NIGHT_SCHEDULE bed, Friday on) ---
  WAKE_DECAY: 0.5,
  WAKE_TEXT: 60,                  // "are you coming to bed?" text
  WAKE_UP: 100,                   // she gets up and comes to your door
  WAKE_AFTER_VISIT: 30,
  TEXT_REPLY_WAKE: -35, TEXT_REPLY_MOOD: -3, TEXT_IGNORE_WAKE: 25, TEXT_IGNORE_MOOD: 5,

  // --- The phone (#54, 3.2): fewer events, each worth taking ---
  // A night script instead of a random timer: each kind's window in clock minutes (a time is picked in it at 20:00).
  // The boys call during the floor before a boss floor (how often: NIGHT_SCHEDULE friends). The first event waits PHONE_FIRST_SEC.
  PHONE_SCRIPT: { courier: [20 * 60 + 30, 21 * 60 + 30], mom: [20 * 60 + 45, 21 * 60 + 15], boss: [21 * 60 + 45, 22 * 60 + 15] } as Record<string, [number, number]>,
  PHONE_FIRST_SEC: 45,
  // One demand at a time from real life (phone, dog): this far apart, and never while she is coming, at the door, in
  // the room or in the shower, during a boss wind-up or a calm you earned. Scripted events slide later, never drop.
  REAL_LIFE_GAP_SEC: 15,
  TEXT_DEADLINE_SEC: 60,          // texts arrive silently on the lock screen and wait this long (only calls buzz)
  PHONE_BUZZ_NOISE: 4,            // a text's buzz on the desk, face up (#250): about 2 s of typing. Once per burst, face down: none
  PHONE_BURST_GAP_SEC: 3,         // texts less than this apart are one burst: one buzz
  TEXTBUB_MAX: 3, TEXTBUB_SEC: 3.5, TEXTBUB_PER_CHAR: 0.06, TEXTBUB_FADE: 0.3, TEXTBUB_LIT_AFTER_SEC: 1.5,   // the bubbles over the lying phone (#250): how many, how long (+ per character), the fade, and how long its screen stays lit after the last one
  SPEAKER_NOISE: 4,               // per second on speaker, headset off: your hands stay free, she may hear
  // Courier (#23): pick the right reply twice; your new gaming mouse: skill cooldowns down until dawn.
  COURIER_TIMER: 8, COURIER_TALK_SEC: 8, COURIER_MOUSE_CD: 0.1,
  // The boys' group call (#23): decline them politely twice for a raid buff until that boss fight ends. Ignored or
  // rude twice: Discord rings at full volume. Declined: chat spam.
  FRIENDS_TIMER: 8, FRIENDS_TALK_SEC: 8, FRIENDS_RUDE_NOISE: 8, FRIENDS_MAX_MISSES: 2,
  FRIENDS_FAIL_NOISE: 30, FRIENDS_DECLINE_NOISE: 15, FRIENDS_BUFF_DMG: 0.2, FRIENDS_BUFF_SPD: 0.1,
  MOM_TIMER: 8, MOM_FAIL_MOOD: 10, MOM_BEATS: 2, MOM_MAX_MISSES: 3, MOM_SWEEP_SEC: 2.4, MOM_ZONE: 0.3,   // she talks first (marker waits), then you reply
  BOSS_WINDOW_SEC: 10, BOSS_ROWS: 1,
  BOSS_CASH: 50,                    // answering the boss: overtime pay in dollars (not gold: money rule). Ignoring him costs nothing
  TEXT_CHAT_SEC: 8,
  FACE_UNLOCK_SEC: 1.2,           // hold the phone to your face

  // --- Q4, the Excel clicker (#182 to #186; claude/loot-night-q4-handoff.md 2.10, design-archive-0.158:design/q4): *start* values, to be
  // tuned in the playtests. Type the sales, Sum each month, Save the report; each pays, times the title, Crunch time,
  // Sort and Hustle (what you do) or Power Query (what the macros do). Dollars, in the wallet (S.g.cash).
  Q4_CELL: 0.1,                   // $ a typed cell. B8 to B10 (#278): Sum and Save x2.5 (was 0.05 / 0.60 / 1.20), the cell x2; x2 all round left Monday at $22 to $59 (Flowers costs $49), x3 and x4 snowballed (Tuesday +$1,000 to +$1,500), the lever the Q4 handoff names (tune Q4's pay, not the Shop)
  Q4_SUM: 1.5,                    // $ a Sum, times its stamp
  Q4_SAVE: 3.0,                   // $ a Save, plus each stamp's extra (x - 1) times Q4_SUM again
  Q4_SORT_PAY: 10, Q4_PIVOT_PAY: 2, Q4_BONUS_PAY: 20,   // in cells' pay: Sort, a PivotTable click, a golden cell's Bonus
  Q4_BONUS_MACRO_SEC: 30,         // ...or this many seconds of the macros' pay, if more
  Q4_TITLE_AT: [0, 8, 500, 1500, 3000, 4000, 4800],   // lifetime $ for each title (data/q4.ts names them). B8/B9 (#278): was 75/600/3000/12000/50000/200000; the first after about 30 s of clicking (the cells alone: 30 x $0.1 with Hustle; 5 gave 19 actions), then about one a night (6 in the week; 20/150/600/1300/2000/3000 made them all by Thursday; 5/500/1500/3500/6000/7800 gave 0.68 a night)
  Q4_TITLE_MULT: 1.25,            // each title: all of Q4 x1.25 (stacking)
  Q4_CRUNCH_MULT: 5, Q4_CRUNCH_SEC: 8,   // a golden cell's Crunch time: everything x5 for 8 s
  Q4_SORT_MULT: 2, Q4_SORT_SEC: 5,       // Sort: everything x2 for 5 s, from the flaps' end...
  Q4_SORT_FLAP_SEC: 0.6,          // ...the split-flap clatter
  Q4_SORT_CHARGE: 0.1,            // Sort charges this much a cell you type
  Q4_FILL_REST_SEC: 6,            // Fill Down rests this long
  Q4_FILL_TICK_SEC: 0.04,         // Fill Down and Copy-paste type a cell every 40 ms
  Q4_GOLD_LIFE_SEC: 4,            // a golden cell lasts this long
  Q4_GOLD_FIRST_SEC: [9, 13],     // the first golden cell after a tab-in
  Q4_GOLD_GAP_SEC: [15, 25],      // then one every 15 to 25 s...
  Q4_GOLD_HER: 3,                 // ...three times as often while she is in the room
  Q4_GOLD_ODDS: [0.6, 0.3, 0.1],  // Bonus, Crunch time, Copy-paste
  Q4_DIGIT_SEC: 0.045,            // a cell typed at once (the Intern, Fill Down) rolls its digits in this far apart
  Q4_ROLL_SEC: 0.4,               // a Total counts up this long, then its stamp's freeze
  Q4_FULL_SEC: 0.2,               // a full month's Total turns gold this long after its last cell
  Q4_SAVE_GOLD_SEC: 0.35,         // Save turns gold this long after the last stamp lands
  Q4_CLEAR_SEC: 0.35,             // the report clears this long after a Save
  Q4_PROMO_DELAY_SEC: 0.3,        // HR's mail opens this long after the payment that earned it lands...
  Q4_PROMO_SEC: 6,                // ...and closes by itself after this
  // the stamps a Sum rolls: odds, pay, the freeze before it lands
  Q4_STAMPS: { none: { p: 0.70, x: 1, hit: 0.04 }, CHECKED: { p: 0.20, x: 2, hit: 0.06 }, TIDY: { p: 0.07, x: 4, hit: 0.07 },
    BALANCED: { p: 0.027, x: 10, hit: 0.09 }, 'AUDIT-PROOF': { p: 0.003, x: 50, hit: 0.14 } } as Record<string, { p: number; x: number; hit: number }>,
  Q4_MACRO_GROWTH: 1.2,           // a macro costs base x 1.2 per one owned. B13 (#278, decided): was 1.5
  // the macros: base cost, the title that unlocks them (index), what each does
  Q4_MACRO_BASE: { intern: 15, vlookup: 300, autosum: 1500, condfmt: 2000, pivotm: 4000, pq: 20000 } as Record<string, number>,
  Q4_MACRO_AT: { intern: 1, vlookup: 2, autosum: 3, condfmt: 3, pivotm: 3, pq: 5 } as Record<string, number>,
  Q4_TOY_AT: { sum: 0, sort: 1, fill: 1, pivot: 2 } as Record<string, number>,   // the toolbar's toys unlock at these titles
  Q4_INTERN_SEC: 2,               // the Intern types a cell this often (divided by how many you hired)
  Q4_VLOOKUP: 0.25,               // +25% a cell, each
  Q4_AUTOSUM_SEC: 1,              // the AutoSum macro presses a gold Total or Save after this (divided by how many)
  Q4_COND: 0.02, Q4_COND_MAX: 0.40,   // Conditional Formatting: each moves 2% of the stamps a rung up the ladder, 40% at most
  Q4_PIVOTM_TURNS: 0.3,           // the Pivot macro turns PivotTable this often a second, each
  Q4_PQ: 1,                       // Power Query: +100% of what the macros earn, each (added, not multiplied)
  Q4_HUSTLE_MAX: 3,               // what you do pays up to x3 right after you switch to Excel...
  HUSTLE_DECAY_SEC: 15,           // ...down to x1 over this...
  HUSTLE_RECHARGE_SEC: 30,        // ...and it charges back up while the RPG is on screen
  Q4_NOISE: 0.2,                  // Noise each of your Q4 actions makes (the Silent keys halve it)
  Q4_BUSY_SEC: 2, Q4_IDLE_SEC: 3, Q4_BUSY_MULT: 1.5,   // looking busy while she is in: acted in the last 2 s, her visit runs x1.5; idle 3 s, it waits
  MASTER_GAIN: 0.35,              // everything's output level (ui/audio.ts)
  Q4_SFX_GAIN: 1 / 0.35,          // Q4's sounds (ui/q4sound.ts) at the reference page's level: this undoes MASTER_GAIN
  Q4_MAIL_VOL: 0.32, Q4_BIN_VOL: 0.09,   // HR's mail chime, and the bin's crunch about 8 dB (RMS) under it (the page's)

  // --- The Shop app (step 4.6, #55; prices from grid doc 7i, to be tuned in playtests) ---
  SHOP_PRICE: { fuel: 29, chew: 29, keys: 249, fridge: 599, chair: 899, phone: 2999, flowers: 49, fluffy: 79, knee: 99, fury: 129, pjset: 149, cathoodie: 199, mirror: 199, vacuum: 899, speaker: 199, tv: 149, seal: 39, tea: 25,
    rug: 149, brew: 19, candle: 39, lav: 249, curtain: 249, cocoa: 29, bomb: 49, blanket: 349 } as Record<string, number>,   // O8 (#464): the placeholder stock, Wednesday to Saturday, priced against that night's pay (the good bot earns about 300, 670, 420, 620 dollars Wed to Sat)
  // O8 (#464): what the placeholder stock does (real life only; never RPG loot or gold)
  SHOP_RUG_DRAIN: 1.4,            // the desk rug: the Noise bar drains this much faster
  SHOP_BREW_TIRED: 20,            // cold brew: Tiredness down this much at once, once a night
  SHOP_CANDLE_MOOD: 10,           // the candle: her Mood eases this much at once, once a night
  SHOP_LAV_VISITS: 0.9,           // the lavender diffuser: her own visits come at this rate (a tenth fewer)
  SHOP_CURTAIN_WAKE: 0.8,         // the blackout curtain: what she hears asleep fills her waking bar this much
  SHOP_COCOA_MOOD: 6, SHOP_COCOA_TIRED: 12,   // cocoa: Mood eases and Tiredness drops by these, once a night
  SHOP_BOMB_GOODWILL: 15,         // the bath bomb: Goodwill at once, once a night
  SHOP_BLANKET_CUDDLE: 6,         // the throw blanket: a cuddle break lasts this many seconds longer
  SHOP_FUEL_CANS: 4,              // Goblin Fuel: a pack of four for the drawer (MONSTER_DRAWER holds 8)
  SHOP_CHEW_SEC: 120,             // the dog chew: his next visit comes this much later
  SHOP_CHAIR_TIRED: 0.85,         // the ergo chair: Tiredness builds at this rate
  SHOP_FLOWERS_GOODWILL: 20,      // flowers for her: Goodwill at once

  // --- Economy --- (real money is dollars: S.g.cash and the *_CASH / SHOP_PRICE keys; until 0.161 they were zl, from
  // when it was złoty, #105, and an old save's `zl` loads as cash: systems/save.ts)
  START_GOLD: 100, START_CASH: 50,
  FLOOR_GOLD_BASE: 5, FLOOR_GOLD_PER: 3,   // a cleared floor pays BASE + PER x floor: steady income besides selling drops (#2)
  // Alt-tab lag: every switch between the game and Excel blacks out the screen like a fullscreen game. Fixed, both ways (H1, #478;
  // was a random 1.0 to 2.5 s): with short warnings a random lag made a catch feel like dice.
  ALT_TAB_LAG_SEC: 1.5,
  IDENTIFY_COST: { epic: 40, legendary: 100 },
  UNIDENTIFIED_VENDOR_MULT: 0.5,
  // The Eclipse (E2, #535; claude/loot-night-eclipse.md): the server event of week one's Sunday (NIGHT_SCHEDULE's eclipse), on the night's clock
  ECL_FROM: 21 * 60 + 30, ECL_TOTAL: 24 * 60, ECL_TO: 25 * 60,   // it starts, totality, it ends (she calls him to bed)
  ECL_MOON: [0.16, 0.3, 0.44, 0.58, 0.72, 0.87],   // week one's town moon before it (E6, #547): how much is eaten, Monday to Saturday; Sunday is the whole eclipse
  ECL_SHOT_FLOOR: 10,             // the floor the boys' screenshots' weapons are from
  ECL_RARE: 1.5,                  // a drop's chance to be rare during it, x this (taken from the commons: every other rarity's chance stays)
  ECL_SWAP: { tease: 1, cuddle: 1, chat: 1 } as Record<string, number>,   // her visits during it never check the screen: a peek becomes one of these (a cuddle only while she's happy)
  // Totality (E3, #536): the Eclipsed. Not a boss (Flee works), one champion; HP and attack as on floor 1, before the floor's growth
  ECL_HP: 20000, ECL_ATK: 40, ECL_ARMOR: 4, ECL_SPEED: 8,
  ECL_SECOND: false,              // a wipe took the Reliquary: a second Eclipsed that night (off, my call)
  RELIC_X: 292,                   // where the Reliquary lands (battle area px)
  // The drop beat, "Baby, wait." (E4, #537), in real seconds (the game crawls meanwhile)
  BEAT_AFTER_SEC: 0.6,            // from his fall to her call
  BEAT_STAY_SEC: 5,               // she stands there this long: grabbing first (3 s) leaves too little to look
  BEAT_HOLD_SEC: 3, BEAT_LOOK_SEC: 3,   // Space held (the claim), the pointer on her (the look): each ring's time, never drained
  BEAT_SMILE_AT: 1.5,             // this much of the look: her picture steps to the smile
  BEAT_WARM_SEC: 2.2, BEAT_POUT_SEC: 1.6,   // looked at: the toast, then she goes; not: the pout
  BEAT_CRAWL: 0.25,               // the game's speed while she stands there (a Lesson's)
  BEAT_CHIMES: 8,                 // the look's rising notes, one each 1/8 of the ring
  BEAT_DUCK: 0.22, BEAT_SWELL_SEC: 0.35,   // the two stems: the one he isn't on sinks to this, over this long
  BEAT_STAMP_SEC: 3.2,            // the Sweet star's slip over her panel
  // The Ascendant tier (E1, #534): power and stats 1.5x a legendary's of the same floor (RARITY_MULT); every line a top roll, no downside
  ASC_ROLL: 1.15,                 // each line at the top of a legendary's roll, so 1.5x holds against the best legendary, not the average
  ASC_BURN: 0.5, ASC_BURN_SEC: 4, // Corona: Fire leaves every enemy burning: this share of its hit over these seconds (on top of Wildfire)
  ASC_CHOIR_WARD_SEC: 3,          // The Choir: Mend also raises Ward
  SALVAGE_YIELD: [1, 2, 4, 8, 16],
  CASH_PER_VALUE: 1 / 6,
  MARKET_RANGE: [0.8, 1.3] as [number, number],
  // Gold sinks after the city (#221; docs/design/city.md): they never run out.
  // The Merchant gambles (Diablo 2's way): gold for an item of a slot you pick, at your record depth, rarity unknown
  // until bought. Its sell-back is about 40% of the price on average (the sink); 17% of gambles are epic or better.
  GAMBLE_PRICE_BASE: 50, GAMBLE_PRICE_PER_ILVL: 35,   // a gamble at item level L costs BASE + PER x L (floor 10: 400 g)
  GAMBLE_ODDS: [0, 0.5, 0.33, 0.13, 0.04],            // common, uncommon, rare, epic, legendary (drops at floor 10: 1.3% epic+)
  GAMBLE_MIN: 5,                                      // minutes of the night a gamble takes
  // The Salvage Forge rerolls one affix line (Diablo 3's Mystic): pay, then keep the old line or one of two new ones.
  REROLL_BASE: [0, 25, 50, 100, 160],                 // gold at item level 1, by rarity
  REROLL_PER_ILVL: 0.12,                              // x (1 + this x item level): a floor-10 rare costs 110 g
  REROLL_STEP: 1.5,                                   // each reroll of the same item costs this much more than the last
  REROLL_MIN: 5,                                      // minutes of the night a reroll takes
  // A wipe (#256, docs/design/dungeon.md "Wipes"): seconds from the last hero's fall. Every wipe opens on the hold; a plain one
  // then goes back to town the way an MMO does (a short loading screen); while the Gaoler lives it is his scene (THROWN).
  FALLEN: {
    hold: 2.0,        // the view holds (never skipped): enemies idle, the music fades, the light dims, the HUD goes out
    dim: 0.35,        // the light dims this much over the hold, a dithered vignette closing in
    vig: 0.75,        // ... the vignette's reach at the hold's end (0 none)
    bag: 0.4,         // the bag's unbanked items crumble from here, one every bagGap (the gold's dashed part counts down)
    bagGap: 0.12,
    goldSec: 1.2,     // the gold counting down
    dirge: 0.3,       // the wipe's dirge starts (it ends by 2.6; the desk slam on its last chord)
    slam: 1.5,
    blackFrom: 2.0,   // dithering to black from here ...
    black: 2.7,       // ... to here: the party is moved to town (the losses were in at 0)
    load: 2.7,        // the respawn: the loading screen (Ravenhold, Returning to town, the bar) from here ...
    loadSec: 1.5,     // ... this long
    town: 4.2,        // the town fades in (to end)
    end: 4.8,
    skipAt: 2.7,      // a click or Space skips from here (never on a save's first wipe), fading to town over skipSec
    skipSec: 0.4,
  },
  // The Gaoler throws you out (#256, 6.2): until his first kill a wipe on any floor keeps worn gear, and this plays instead of
  // the respawn. The first one of a save can't be skipped until one has been watched to its end (in front, start to finish).
  THROWN: {
    hold: 1.0, dim: 0.3, vig: 0.3,   // the hold, shorter and with the vignette held back (the turnkeys come in from the edge)
    bag: 0.3, bagGap: 0.1, goldSec: 0.6,   // worn gear does not crumble; the bag's run items and the gold go
    dirge: 0.3, slam: 1.5,
    say: [1.0, 2.6, 4.6],             // his three bubbles (as drawn up; since 0.209.0 the scene's real beats come from his lines:
    sayFor: 1.5,                      // ... thrownBeats in systems/fallen.ts holds each BUBBLE_READ_* long and shifts the rest)
    sayGap: 0.1,                      // between one bubble and the next
    retreat: 1.0, retreatSec: 1.0, retreatPx: 36,   // the enemies still standing step back toward the right edge
    walk: 3.0, walkSec: 1.2,          // the two turnkeys walk in from the right
    grab: 4.2, dragSec: 0.8, dragPx: 8,   // each grabs two by the ankles; the drag starts, a few px left
    blackFrom: 5.0, black: 5.5,       // dithered to black; the party is moved to town in the dark
    doors: 5.15, splash: 5.3, splashGap: 0.1,   // in the dark: the cathedral doors' boom, then the bodies in the water
    still: 5.6, stillIn: 0.4,         // the still fades in over the battle area
    card: 7.6, cardSec: 0.4,          // the Thrown out card rises into its bottom band
    out: 9.6, outSec: 0.4,            // a dithered fade out ...
    town: 10.0, end: 10.6,            // ... and the town fades in
    skipAt: 2.7, skipSec: 0.4,
  },
  // A still (#256, 6.6; data/stills.ts): a hand-drawn picture with a three-line card, for a promise, a point of no return or a
  // reveal, once per save. Seconds from its start; held while the RPG is not on screen, then played from the top.
  // Since 0.209.0 (#300, claude/loot-night-read-panels.md) its card waits for the player: out and end are where a bot (the
  // sims) proceeds, which is where the old timer ended; a player proceeds by clicking or by READ_WAIT_SEC on screen, and
  // the fade out (outSec) starts there. skipAt: presses before it do nothing (it is the card's time).
  STILL: { black: 0.5, in: 0.4, card: 2.0, cardSec: 0.4, out: 4.6, outSec: 0.4, end: 5.0, skipAt: 2.0 },
  // The equip payoff (#303, claude/loot-night-hint-first.md §3): an upgrade put on shows itself. Effects only (*start*).
  EQUIP_FLASH_SEC: 2 / 30,        // his sprite in the fight flashes gold this long: 2 frames of the battle area's 30
  EQUIP_CARD_FLASH_SEC: 0.2,      // in town (no sprite): his card's portrait gets a gold frame this long
  EQUIP_COUNT_SEC: 0.5,           // his ◆ (the party card, the hero strip) counts up from the old power to the new, a green ▲ beside it
  EQUIP_PLUS_SEC: 1.0,            // the save's first upgrade: "+N" rises over him and fades, this long
  EQUIP_PLUS_RISE: 12,            // ... this many grid px
  // A read panel in Age of Judgment (#300): a story or lore card waits for a click, shown by a blinking gold down triangle
  // in its lower right. Press 1 finishes the card's rise, press 2 (once the triangle shows) goes on.
  READ_ARROW_DELAY_SEC: 0.5,      // the triangle shows this long after the card has fully risen
  READ_BLINK_SEC: 0.5,            // ... blinking this long on, this long off
  READ_GUARD_SEC: 0.35,           // a press this soon after the last one does nothing (the opener's guard: a double click doesn't read for you)
  READ_WAIT_SEC: 20,              // nobody clicks: it goes on by itself this long after the triangle shows, counted only while the RPG is on screen
  READ_HINT_SEC: 4,               // the save's first waiting card: a dim "click" left of the triangle after this long with no press (once per save)
  // The Gaoler's bubbles in his scene stay timed, but each is up long enough to read: base + this much a character.
  BUBBLE_READ_BASE_SEC: 2.5,
  BUBBLE_READ_PER_CHAR_SEC: 0.06,
  STILL_CARD_H: 37,
  // The week-one cliffhanger (#312): the map is a still (STILL above); then the boys' three bubbles over the morning, each after its typing dots; then the end card.
  CLIFF: { chatFirst: 1.8, chatGap: 2.8, chatTyping: 1.4, chatHold: 3.0, endIn: 0.5, time: '07:50', date: 'Today 07:50' },
  BOSS_SAY_SEC: 3.0,  // a boss's bubble (the Gaoler's last words) stays up this long   // the card's band: the bottom 16% of the battle area (232 px), which every still keeps empty

  // A hero down (#235, docs/design/dungeon.md, "Downed and wipe"): his group on the skill bar dies with him (seconds).
  DOWN_FX: {
    fall: 1.2,        // the death: the portrait's crimson flash, the icons crumbling, the group going dark
    stagger: 0.3,     // deaths together are this far apart (their cries and their crumbles)
    flash: 0.1,       // the portrait crimson (3 frames at 30 fps)
    tombIn: 0.15,     // the tombstone drops onto the portrait from here ...
    tombSec: 0.2,     // ... over this long
    dark: 0.25,       // the ultimate's frame and the rail over the group go dark, the gem out
    word: 0.6,        // DOWN comes up across the two skill wells (wine, then crimson at word + 0.15)
    shake: 0.06,      // a dead skill pressed: the group shakes 1 px each way twice, a step each this long
    tip: 1.6,         // ... and a key press shows the down card over the group this long
    rise: 0.6,        // a revive: the relight sweeps across the group this long
    riseGap: 0.12,    // revives together: their chimes this far apart
  },
  // A downed hero kneels, a wiped party lies down (D1, claude/loot-night-down-pose.md; art only, nothing here is read by a
  // rule). Down while the party lives, he reels and sinks to his knees, dark, and limps along on the walk (he can still
  // be revived). When the last one dies the bodies come out: his fall is timed to his cry's body-fall thump (measured in
  // the baked takes: knight 1.42 to 1.46 s, rogue 0.99 to 1.06, mage 1.55 to 1.64, priest 1.61 to 1.68), and the ones
  // already kneeling go over in turn. A revive gets him up off his knees under the relight sweep (DOWN_FX.rise).
  DOWN_POSE: {
    contact: { knight: 1.45, rogue: 1.03, mage: 1.58, priest: 1.65 } as Record<string, number>,   // the wipe's last death: seconds from it to the ground (the cry's thump)
    topple: 0.22,     // the spine going over, onto the ground (only in a wipe)
    reel: 0.12,       // a hit-recoil shift (the spec's stagger)
    kneel: 0.4,       // sunk onto his knees by here (from the reel)
    darkSec: 0.6,     // his light gone by here (kneeling, before the wipe)
    sink: 9,          // kneeling: this many px down (the standing drawing's own body shift)
    recoil: 3,        // ... and this many px back
    limp: 5,          // limping on the walk: hunched this many px, plus the bad leg's dip
    limpDip: 2,       // ... the dip
    wipeAt: 0.5,      // a wipe: those already kneeling go over from this long after it, the front first ...
    wipeStagger: 0.15,   // ... each this much after the one in front
    dust: 0.35,       // the puff at contact lasts this long
    clatter: 0.2,     // dropped gear flies to where it lies in this long
    wipeTone: 0.85,   // in a wipe the bodies come up to this tone over the hold, under the light on them (else lost against the floor)
    dark: 0.55,       // the dead tone: the figure's light times this (today's 0.3 lifted: a body this low against the floor was lost at 0.3; 0.45 still murky, Paweł: 0.55)
  },
  // Paweł's two calls on #235, off until he says so: the dead hero's portrait greyscale with a tombstone (b), and his
  // cry heard through Excel at a low level (a; it overrides "the game's sounds don't reach you in Excel" for it only)
  DOWN_TOMB_LOOK: false,
  DOWN_CRY_IN_EXCEL: false,
  DOWN_CRY_EXCEL_VOL: 0.35,       // the cry through Excel: this loud, and dull (a lowpass), as from the window behind
  DOWN_CRY_EXCEL_LOWPASS: 2400,
  DEBUG_LIVE_SEC: 0.25,           // The dev panel's live lines (timers, frame ms) refresh this often, not every frame: a rebuild each frame flickered
};

/** The scenes of his hands that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636; src/hands): start values from the approved page, in the grid's pixels. A table of its own, so a release build drops it with them. */
export const HANDS = {
  OUT_SEC: 0.45, LAST_SEC: 3.2, LAST_GUARD_SEC: 0.7,   // the dark on the way back; her last word stays this long; a click sooner does nothing
  // Take my picture (#634)
  PHOTO_FACE: 0.96, PHOTO_HAIR_PX: 22, PHOTO_HALF: 0.12,   // a good one has this much of her face, and at most this much of her hair cut off; less face than the last and there is none
  PHOTO_CHEST: 0.7, PHOTO_LEGS: 0.35, PHOTO_THING_PX: 375,   // this much of her chest, of her legs; this many pixels of a thing in the room
  PHOTO_BAD: 4, PHOTO_NEXT_SEC: 2.4, PHOTO_NAG_SEC: 11,   // this many bad ones move on too; her answer before the next pose; nothing done: a reminder, at the second she takes it herself
  PHOTO_POLA_SEC: 0.32,   // between two polaroids
  // The tights (#635)
  TIGHTS_GRAB_PX: 60, TIGHTS_PEEL_PX: 45, TIGHTS_SNAP_PX: 65,   // this near her toes he can take hold; pulled further than this they come off; let go further than this and they snap back
  TIGHTS_STICK: [0.3, 0.62], TIGHTS_HARD_PX: 132.5, TIGHTS_HARD_SEC: 0.75,   // where they stick (0 her hips, 1 her toes), until he pulls this far for this long
  TIGHTS_NAG_SEC: 9, TIGHTS_SPREAD_SEC: 0.7, TIGHTS_WIGGLE_SEC: 0.15,   // nothing done: a reminder, at the third she does it herself; her free toes: one big stretch, then a step of the wiggle
  // The lotion (#636)
  LOTION_TANK_PX: 425, LOTION_ENOUGH_PX: 75, LOTION_QUIET_SEC: 1.25,   // the whole bottle, in pixels of line: one drawing or a short word; after this much, this long without a squeeze starts the rubbing
  LOTION_RUB_PX: 22, LOTION_DONE: 0.8, LOTION_IDLE_SEC: 10,   // his hand's reach; this much of her back and the rest goes by itself; nothing rubbed for this long: a reminder
  LOTION_WAIT_SEC: 14, LOTION_GIVE_UP_SEC: 40, LOTION_SLIP_SEC: 22,   // nothing drawn: the bottle draws a line itself; the rubbing gives up; she stops waiting for him to hit the button
  LOTION_MISS_PX: 8,   // the button's reach grows by this a miss. Never shown
};
