// Sound mix (docs/design/screen.md, Audio). Files live in src/assets/sfx/: baked by tools/sfx/make.py from Kenney CC0
// recordings and synthesis. Drop your own file in src/assets/sfx/own/ with a cue's name (step.mp3, or step_0.mp3,
// step_1.mp3 for variants) and it replaces that cue. Every baked file is loudness-matched, so these gains are the mix.

/** Volume per cue (1 = full). */
export const MIX: Record<string, number> = {
  // her (apartment bus, also scaled by room distance)
  cg_burst: 0.8, cg_turn: 1, cg_caught: 0.8, cg_letoff: 0.55, cg_safe: 0.4, cg_monoff: 0.85, cg_monon: 0.6, cg_plug: 0.95,   // after her caught picture (2026-12-24)
  den_fan: 0.16, den_harp: 1, den_choir: 1,   // the den (tools/sfx/den.py, #617): the two at the approved mock's balance, the fan as quiet under them
  bed_rustle: 0.35, bed_hair: 0.3, bed_ha: 0.8, bed_mine: 0.9, bed_strain: 0.6, bed_lamp: 0.5, bed_kiss: 0.7, bed_thump: 0.9, bed_blow: 0.5, bed_sleep: 0.35, bed_mumble: 0.7,   // the bed ladder (tools/sfx/bed.py, #625): placeholders, tune by ear
  clasp_slack: 0.5, clasp_snap: 0.9, clasp_pop: 0.6, clasp_twang: 0.9, clasp_whoosh: 0.6, clasp_pat: 0.7, clasp_pull: 0.6, clasp_ooh: 0.8,   // the clasp (tools/sfx/clasp.py, #631): placeholders, tune by ear
  towel_cloth: 0.35, towel_clothup: 0.5, towel_rise: 0.9, towel_splash: 1.3, towel_up: 0.8, towel_drip: 0.3, towel_what: 0.8, towel_got: 0.85, towel_laugh: 0.8,   // the towel (tools/sfx/towel.py, #629): placeholders, tune by ear
  rub_stroke: 0.5, rub_gasp: 0.4, rub_ahh: 0.9, rub_giggle: 0.8, rub_ow: 0.9, rub_peak: 1, rub_sleep: 0.35, rub_cushion: 1.1, rub_foam: 0.8, rub_glass: 0.6,   // the foot massage and the wine (tools/sfx/massage.py, #621, #622): placeholders, tune by ear
  intro_home: 1.5, intro_heel: 1.6, intro_coat: 1.6, intro_bare: 0.8,   // she comes home (tools/sfx/intro.py, #615): CC0 recordings; tune by ear
  zip_step: 1.5, zip_hit: 1.5, zip_snag: 1.1, zip_end: 1.4,   // her dress zip (tools/sfx/zip.py): tune by ear
  step: 0.75, stepsoft: 0.55, latch: 0.55, door: 0.5, doorclose: 0.45, plate: 0.35, hum: 0.4,
  tv: 0.3, laugh: 0.26, credits: 0.34,   // through the set's speaker (#158)
  kettle: 0.5, kettleoff: 0.5, shower: 0.5, dryer: 0.45,   // kettle: the full boil, a step over kettle_boil2 (at 0.4 it was quieter; #595)
  flush: 0.55, tap: 0.5, bye: 0.65, breath: 0.25, creak: 0.4, bath: 0.5, drain: 0.55, babe: 0.7,
  // her activities in stages (watching her H3, #480; tools/sfx/her_stages.py, synthesised placeholders): tune by ear
  kettle_fill: 0.4, kettle_base: 0.5, kettle_boil1: 0.35, kettle_boil2: 0.4, kettle_pour: 0.45, stir_tea: 0.4, stir_cocoa: 0.4,
  lock: 0.5, ring: 0.45, her_hey: 0.65, her_murmur: 0.45, her_laugh: 0.6, her_okay: 0.65, pipes: 0.5, curtain: 0.45,
  bath_fill: 0.45, bath_b: 0.5, bath_c: 0.5, packet: 0.45, peel: 0.4, scroll: 0.3, page: 0.5, bookshut: 0.6, brush: 0.35, jar: 0.45, hairtie: 0.45, tv_tense: 0.3,
  // the desk
  buzz: 0.55, buzzmsg: 0.55, can: 0.6, fridge: 0.45, tin: 0.45, bin: 0.4, key: 0.35,
  // Goblin Fuel's drink (#404, tools/sfx/fuel_pour.py): the preview mix's levels on the baked files (the glug as loud as the fizz,
  // the gulp 1.6 times, the cough 2 times; fuel_pour.levels() prints them). Tune by ear.
  fuel_fizz: 0.79, fuel_glug: 0.25, fuel_gulp: 0.5,
  // Goblin Fuel's found sounds (#428, Paweł's recordings, tools/sfx/fuel_found.py levels: RMS over each file against the fizz): the can on
  // the desk and the can opening at the old cues' loudness, the cough at the old cough's (+7.4 dB over the fizz), his ahh 2 dB over it
  fuel_can_desk: 0.09, fuel_can_open: 0.36, fuel_cough: 0.37, fuel_ahh: 0.27,
  // Goblin Fuel's music (#409, tools/sfx/fuel_music.py; synthesised placeholders, not AI): the loop 6 dB under the fizz, the stingers and the
  // jingle at the fizz's level (RMS over each file's own sound, measured on the baked files). Tune by ear.
  fuel_mus_loop: 0.12, fuel_mus_sip: 0.21, fuel_mus_gulp: 0.26, fuel_mus_chug: 0.16, fuel_mus_goblin: 0.24, fuel_mus_jingle: 0.21,
  bark: 0.6, whine: 0.35,
  // the RPG (#155): Age of Judgment's own, through the console chain (tools/sfx/aoj_sfx.py). Audio-first, what you must
  // hear while Excel covers the screen (synergy.md): legendary, bagfull, goblin, goblincatch, goblinlost, down, enrage,
  // wipe, and the SMASH wind-up. The big moves, the bosses' falls and the audio-first cues the loudest.
  // the audio-first ones a step over the rest, since every effect is trimmed under the music (AOJ_SFX_GAIN, #161)
  legendary: 1.4, bagfull: 1.0, goblin: 1.35, goblincatch: 1.09, goblinlost: 1.08, down: 1.0, enrage: 1.32,
  wipe: 1.07, slam: 0.75, coins: 0.5,
  rpg_slash: 0.5, rpg_stab: 0.5, rpg_bolt: 0.53, rpg_smite: 0.5, rpg_bash: 2.85, rpg_backstab: 0.9, rpg_fire: 1.0,   // Bash (#562) lands past the glue, about 9 dB over a sword blow in the game (test/scripts/bashsound.py)
  rpg_bs_vanish: 0.75, rpg_bs_appear: 0.75, rpg_bs_stab1: 0.8, rpg_bs_stab2: 0.9, rpg_bs_execute: 1.0,   // Backstab (#228): 3 to 5 dB over the blows
  rpg_frost: 0.95, rpg_crit: 0.91, rpg_combo: 0.84, rpg_shieldbreak: 0.9, rpg_whiff: 0.25,
  rpg_hurt: 0.45, rpg_bite: 0.52, rpg_hex: 0.64, rpg_darkmend: 0.3,
  rpg_taunt: 1.12, rpg_smoke: 0.83, rpg_mend: 0.88, rpg_ward: 0.97, rpg_heal: 0.3,
  rpg_laststand: 1.4, rpg_heist: 2.2, rpg_cataclysm: 1.3, rpg_miracle: 1.8,
  rpg_levelup: 0.5, rpg_revive: 0.45, rpg_refuse: 0.35, rpg_swap: 0.35,
  // #192: the blows at about the music's level, the crits and skills over it, the ultimates the loudest (the music steps
  // back in a fight and dips under the big ones, MUSIC_DUCK); the realm's UI, each kind of click its own and crunchy
  rpg_press: 1.13, rpg_tab: 0.89, rpg_select: 0.72, rpg_hover: 0.65, rpg_stamp: 0.83, rpg_close: 0.68, rpg_toggle: 0.76, rpg_tick: 0.72,
  rpg_wind_smash: 1.5, rpg_smash: 0.85, rpg_wind_toll: 0.6, rpg_toll: 0.7, rpg_wind_execute: 0.7, rpg_execute: 0.85,
  rpg_wind_hook: 0.4, rpg_hook: 0.5, rpg_wind_shove: 0.45, rpg_shove: 0.55, rpg_interrupt: 1.3,
  die_hollow: 0.45, die_guardian: 0.48, die_revenant: 0.45, die_penitent: 0.42, die_confessor: 0.42, die_cherub: 0.3,
  die_ironwing: 0.4, die_vigil: 0.4, die_gravedigger: 0.5, die_gaoler: 0.8, die_bellringer: 0.8, die_inquisitor: 0.8,
  die_abbot: 0.7,
  rpg_spotted: 0.45, rpg_portal: 0.45, rpg_victory: 0.6, rpg_floor: 0.45, rpg_door: 0.5, rpg_descend: 0.42, rpg_cathedral: 0.55, rpg_greatshut: 0.5, rpg_doorshut: 0.4,
  // a wipe (#234, #256): the Gaoler's scene (the dirge is `wipe`)
  rpg_cry_knight: 1.0, rpg_cry_rogue: 1.0, rpg_cry_mage: 1.0, rpg_cry_priest: 1.0, rpg_down_tick: 0.55, rpg_relight: 0.45, rpg_hang_on: 0.7, rpg_hang_pip: 0.45,   // a hero's death and return (#235)
  rpg_fallen_step: 0.42, rpg_fallen_body: 0.5, rpg_fallen_shut: 0.6, rpg_fallen_rain: 0.3,
  rpg_gaoler_say: 0.75, rpg_gaoler_keys: 0.5, rpg_turnkey_drag: 0.45, rpg_thrown_thunder: 0.45,
  rpg_floordrop: 0.3, rpg_glint: 0.3, rpg_lost: 0.55, rpg_pickup: 0.3, rpg_loot: 0.5, rpg_identify: 0.4,
  rpg_gold: 0.45, rpg_goldpick: 0.45, rpg_golddrop: 0.28, rpg_goldhoard: 0.4, rpg_sell: 0.45,   // gold on the floor (#219)
  rpg_souls: 0.4, rpg_list: 0.4, rpg_build: 0.5, rpg_tree: 0.45, rpg_respec: 0.4,
  rpg_equip: 0.45, rpg_unequip: 0.4, rpg_drop: 0.4, rpg_lock: 0.45,
  rpg_heavy: 0.8,   // #375: the weight under a heavy hit on the party, under Smash's and EXECUTE's own cues
  rpg_curio: 0.4, rpg_pick: 0.4, rpg_chest: 0.5, rpg_crash: 0.7, rpg_kick: 0.6, rpg_glass: 0.6, rpg_groan: 0.5,
  rpg_curse: 0.45, rpg_bless: 0.45, rpg_sneak: 0.35, rpg_withdraw: 0.4,
  // the launch on the first Monday (#127, aoj-world §7b): the real PC clean and quiet; the game's own through the console
  // chain: Halsky Labs, Procrastination Studios light, the title the heavy part (the strike the loudest), the theme
  // under the title's sounds
  mouse: 0.35, kb_clack: 0.32, crt: 0.4,
  ps_drop: 0.26, ps_mod: 0.5,   // Procrastination Studios (#133): the cracktro's drop and its tracker jingle
  thunder_near: 0.8, thunder_far: 0.45, rain: 0.32,
  aoj_ring: 0.8, aoj_spark: 0.6, aoj_word: 0.75, aoj_strike: 1.0, aoj_quench: 0.4, aoj_ageof: 0.65, aoj_glint: 0.3,
  ui_panel: 0.45, ui_login: 0.55, ui_verified: 0.5,
  dlg_blip: 0.35,   // the dialogue's typing pop (0.202.0, retuned 0.203.0): thirty a second, so soft; lower tones sound quieter
  her_ask: 0.7,     // her question murmur (0.264.0; tools/sfx/her_ask.py): the blip's mix + 6 dB, so it comes through a fight; Pawel tunes it by ear
  aoj_theme: 0.6,
  // the RPG's music in play (#159): each as loud as 0.110.0's by LUFS (the files differ; #163 moved the melody into
  // the band); 0.109.0's 0.22 to 0.26 left it unheard (#160); the effects sit under it (AOJ_SFX_GAIN, #161)
  mus_town: 0.58, mus_dungeon: 0.5, mus_boss: 0.68,
  aoj_vault: 0.24,   // the boss floor's Vault (#246): ONE gain on all three stems and the drop. The full stack (A+B+C, -16.4 LUFS as baked) as loud as the Crypt as played (-22.8 LUFS x 0.5 = -28.8): 0.241. A alone plays 6 dB under that, the map's A 12 dB.
  // Excel's music, the corporate job (#164, #168, #204, #216): quietly in the back, about 9 dB under the RPG's music
  // (LUFS, as played; #204's file is 0.7 LU louder than the mall wave's, so 0.14 -> 0.13 plays it at the same level)
  mus_excel: 0.14,   // #216: the corporate lounge is 0.8 LU quieter in its file than the hold music was; as loud as played
  // the title screen (#200; tools/sfx/title_music.py): its theme a little under the launch's (aoj_theme), the press as
  // a UI confirm (ui_verified's level); both made at the same loudness as every cue
  title_theme: 0.5, press_start: 0.5, title_logo: 1.6,   // the logo's build (0.270.0, 0.8, a first guess); 0.275.0: +6 dB with the theme dipping 6 dB under it (T.TITLE_DUCK_*), Paweł tunes it by ear
  // the opener's pad (#271; tools/sfx/prologue_music.py): soft, under her TV (tv: 0.3), a little under the title's theme
  prologue_pad: 0.34,
  ecl_beat: 0.42,   // the drop beat's two stems (E4, #537): one gain on both. Tune by ear.
};

/** Seamless loops: their loop length in seconds (the baked files carry LOOP_PAD of wrap-around on both sides). */
export const LOOP_SEC: Record<string, number> = { den_fan: 8, tv: 9, kettle: 4, shower: 4, bath: 8, rain: 6,
  kettle_fill: 3, kettle_boil1: 4, kettle_boil2: 4, her_murmur: 6, bath_fill: 4, bath_b: 8, bath_c: 8, brush: 3, tv_tense: 6,   // her stages (H3, tools/sfx/her_stages.py)
  fuel_mus_loop: 302400 / 44100,   // Goblin Fuel's loop (#409): A_arena_loop.wav, 4 bars at 140 bpm
  fuel_fizz: 144955 / 44100,   // the drink's fizz (#404): tools/sfx/fuel_pour.py's fizz_loop(), its samples at 44.1 kHz
  mus_town: 80, mus_dungeon: 80, mus_boss: 60,   // the music (#159): tools/sfx/aoj_music.py's LENGTHS
  aoj_vault_a: 64, aoj_vault_b: 64, aoj_vault_c: 64,   // the Vault's stems (#246): 16 bars at 60 BPM, the same length each
  mus_excel: 24 * 4 * 60 / 84,
  title_theme: 20 * 4 * 60 / 70,
  ecl_choir: 16, ecl_song: 16,   // the drop beat's stems (E4): tools/sfx/eclipse_music.py, 4 bars at 60 BPM
  prologue_pad: 16 * 4 * 60 / 60,   // the opener's pad (#271): tools/sfx/prologue_music.py, 16 bars at 60 BPM (64 s)
};   // the title's theme (#200): tools/sfx/title_music.py, 20 bars at 70 BPM (68.571 s)   // Excel's (#164, #168, #204, #216): tools/sfx/excel_music.py's LENGTH (24 bars at 84 BPM, 68.571 s)
export const LOOP_PAD = 0.25;

/** Her activity -> its continuous sound while she is at it. */
export const AMBIENCE: Record<string, string> = { tv: 'tv', tea: 'kettle', shower: 'shower', bath: 'bath', yoga: 'tv' };   // yoga: the video on the TV
/** Her activity -> the cue that it is ending (END_CUE_SEC before she moves). */
export const END_CUE: Record<string, string> = { tv: 'credits', tea: 'kettleoff', toilet: 'tap', shower: 'dryer', bath: 'drain', phone: 'bye', read: 'bookshut', yoga: 'credits', mask: 'tap' };

/** The fallen (#154, #155): each kind's own crumble, by enemy id (the bat by its look: Ironwing or Vigil). */
export const DIE_CUE: Record<string, string> = {
  skeleton: 'die_hollow', shelter: 'die_guardian', collector: 'die_revenant', ghoul: 'die_penitent', auditor: 'die_confessor',
  junk: 'die_cherub', brute: 'die_gravedigger', bailiff: 'die_gaoler', shark: 'die_bellringer', landlord: 'die_inquisitor',
  troll: 'die_abbot',
};
/** Each boss's own roar when ENRAGED (the enrage cue's variants); the Abbot's when he wakes. */
export const ENRAGE_OF: Record<string, number> = { bailiff: 0, shark: 1, landlord: 2, troll: 3 };
