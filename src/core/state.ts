import type { LegendId, SetId } from '../data/legendaries';
import { T } from '../config/tuning';
import { HERO_NAME, HERO_CLASS } from '../data/heroes';
import type { PathCard, FeatureId, ConditionId } from '../data/routes';
import type { ReadWait } from '../systems/readwait';
import type { PileCan } from '../systems/pile';

/** 'ascendant' (E1, #534): the tier above legendary, never rolled: the Eclipse's one weapon (data/ascendant.ts). */
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'ascendant';
export const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];   // what the dice can roll
/** How high a rarity stands (0 common to 4 legendary, 5 ascendant). */
export const rarityIdx = (r: Rarity) => (r === 'ascendant' ? 5 : RARITIES.indexOf(r));
export type Slot = 'weapon' | 'helm' | 'armor' | 'boots' | 'ring' | 'trinket';
export const SLOTS: Slot[] = ['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'];
export type Stat = 'atk' | 'hp' | 'armor' | 'speed' | 'crit' | 'luck';
export type MapKind = 'elite' | 'shrine' | 'vault' | 'cursed' | 'goblin';

export interface Affix { stat: Stat; amount: number }
/** The town's services, opened in the side panel's Town tab (grid doc §6b). */
export type ServiceSpot = 'forge' | 'merchant' | 'appraiser' | 'auction';
export interface Item {
  id: string; name: string; slot: Slot; rarity: Rarity; ilvl: number;
  affixes: Affix[]; value: number; identified: boolean;
  locked?: boolean;              // locked items can't be sold, salvaged, listed or dropped
  special?: string; specialAmt?: number;   // a special affix id (src/data/affixes.ts) and its stat or gold amount
  witched?: boolean;             // the Witching Hour shifted it up a rarity
  run?: boolean;                 // picked up this run, not banked yet (#52, 1.4): lost on a wipe unless a hero wears it (#504)
  fl?: number;                   // the floor it was picked up on (Flee, #454: this floor's finds stay behind)
  rerolls?: number;              // times the Forge rerolled a line on it (#221): each costs REROLL_STEP more
  legend?: LegendId;             // a legendary: its rule (src/data/legendaries.ts, #52 1.8)
  set?: SetId;                   // a set piece
  asc?: HeroId;                  // an Ascendant weapon: whose (data/ascendant.ts, E1 #534)
  cls?: HeroId;                  // class gear (#113): a weapon, helm or armor only this hero can wear; boots, rings and trinkets have none
}
export type BagEntry = (
  | { kind: 'item'; id: string; item: Item }
  | { kind: 'map'; id: string; map: MapKind }
  | { kind: 'feather'; id: string } | { kind: 'shard'; id: string }) & { run?: boolean; fl?: number };   // shard: the Halo Shard (#455)   // run: picked up this run, not banked yet (#52, 1.4)

export type HeroId = 'knight' | 'rogue' | 'mage' | 'healer';
export interface Hero {
  id: HeroId; name: string; role: string; level: number; xp: number;
  hp: number; downed: boolean; atb: number;   // atb: progress to the next auto attack, 0..100 (real time, #52)
  hang?: { pips: number; at: number } | null; hangUsed?: boolean; hangLow?: boolean;   // K2 (#377): Hanging on (pips left, the night's threat clock at entry); hangUsed: a save spent on him this encounter (Hanging on or Two Hands, R2); hangLow: the charge spent till he's healed to HANG_EXIT_FRAC
  gear: Partial<Record<Slot, Item>>;
  cd: number[];          // seconds left per ability slot (auto, skill 1, skill 2, the ultimate)
  ult: number;           // the ultimate's charge, 0..1 (fills during fights, #52)
  queued: number | null; // ability slot queued for next turn
  lunge?: number;        // attack animation timer
  swing?: number;        // a melee attack's weapon swing, seconds left (#97)
  swingLen?: number;     // that swing's whole length (SWING_SEC, or shorter when attacks come faster: F2)
  rate?: number;         // atb gained a second at the last tick (the swing's length reads it; not saved state that matters)
  moving?: number;       // seconds left changing position (a swap, a Hook, a Shove): he doesn't act (#52, 1.6)
  from?: number;         // the position he is moving from (0-based), for the walk between positions
  zflash?: number;       // seconds left of his zone mark's flash on the bar: he just changed zone (#318)
  nextCrit?: boolean;    // Nightglass (3 pieces): Smoke Bomb makes his next hit a crit (#52, 1.8)
  shield?: number;       // run picks' Overflow: Mend's healing past full, soaking hits (gone when the fight ends)
  strike?: Strike;       // Backstab (#228): he is out of the line, behind an enemy; untargetable, no auto attacks
  dfx?: DownFx;          // his group on the skill bar dying and coming back (#235); the view's only, never saved
}
/** A hero's death and revive as the skill bar shows them (#235; systems/downfx.ts), in seconds of the night's clock.
 *  fell: since his death began (negative while it waits its turn behind another's); rise: since he came back; deny:
 *  since a dead skill of his was pressed (key: by a key, so its card shows over the group). */
export interface DownFx { fell: number | null; begun: boolean; rise: number | null; deny: number | null; key: boolean }
/** Backstab under way (#228), timed from the cast (seconds). He vanishes, appears behind the target (appear), stabs
 *  twice, maybe executes it, (Widow's Kiss on a Chilled one) steps on to a second, then comes back (leave .. leave +
 *  BS_BACK). uid: the target now; slot: where he appeared (the view stands him there); stab: stabs landed on it (-1
 *  on the way); seg: which target (0, 1); kills: this cast's kills; exec: when the last execute landed; tell: the
 *  target at the cast (the bracket mark); widow: a second target is owed; raw: a stab's damage before the mark. */
export interface Strike {
  t: number; uid: number; slot: number; stab: number; seg: number; appear: number; leave?: number; from: number;
  kills: number; exec?: number; tell: number; widow: boolean; twice?: boolean /* Last Feather (E1): the whole strike once more */; raw: number; m: number; trail?: number; retarget?: boolean;
  cd: number; first?: number;   // the cooldown it was cast on (the kill refund's share); Widow's first target
}

export interface Enemy {
  uid: number; defId: string; name: string; hp: number; maxHp: number;
  atk: number; armor: number; speed: number; atb: number;
  aliveSec: number; stunned: number; boss: boolean; flash: number; lunge?: number;   // stunned: seconds left
  slot: number; elite?: boolean; enter?: number;   // where it stands (core/arena.ts); seconds left stepping into its position
  marks?: Partial<Record<MarkId, number>>;          // seconds left per ability mark (docs/design/dungeon.md)
  shield?: boolean;                                  // takes SHIELD_TAKEN damage until a Bash breaks it
  smashNext?: number; smashN?: number;               // the Gaoler's clock (#255): aliveSec of his next Smash cast, how many he has cast (the chain)
  burn?: number; burnDps?: number;                   // Wildfire (a tree rule, #53): seconds left burning, damage a second
  sunder?: number; kindle?: number;                  // run picks' Sunder (its extra damage taken, a share) and Kindling (seconds left)
  per?: number;                                      // swarm: HP of one body (stacks = ceil(hp / per))
  bodiesSeen?: number;                               // swarm: bodies last frame (each one lost leaves its own wreck, #154)
  windMax?: number; evict?: number;                  // boss: length of the current wind-up; EXECUTE's target hero
  look?: 'ironwing' | 'vigil';                       // a bat's figure and name (#130), rolled from its uid when it spawns, kept for its life
  wind?: number; acts?: number; braced?: boolean; enraged?: boolean;   // braced: the next big attack cannot be interrupted          // boss: seconds left of a telegraphed big attack; actions taken
}

/** A fallen enemy (#154): it crumbles where it stood, leaves a pile of iron bones of its own kind, and the pile fades
 *  after CORPSE_SEC. Visual only. slot and lane where it stood; dx how far the walk has carried it since (grid px); t its
 *  age in seconds; body: one cherub of a swarm (its index in the swarm), else undefined. */
export interface Corpse { uid: number; defId: string; look?: 'ironwing' | 'vigil'; slot: number; boss: boolean; dx: number; t: number; body?: number }
export type MarkId = 'stagger' | 'chill' | 'judged' | 'taunted' | 'marked';   // marked: run picks' Marked for Death
export interface FloatFx { x: number; y: number; text: string; color: string; t: number }
export interface Toast { text: string; color: string; t: number }
export type VfxKind = 'slash' | 'claw' | 'bolt' | 'fire' | 'frost' | 'heal' | 'taunt' | 'bash' | 'smite' | 'ward' | 'chain' | 'smoke' | 'backstab' | 'laststand' | 'stab1' | 'stab2' | 'exec';   // backstab: a hit's sparks only (#192)
export interface Vfx { kind: VfxKind; x: number; y: number; x2: number; y2: number; t: number; dur: number; seed: number }
/** A moment the screen answers (#192): a blow landing (its flash, knock, sparks), a hero hit, a skill cast (the slot,
 *  the hero's flare, its name over him), an ultimate. Drawn only: the shake and the hit-stop are the renderer's.
 *  power: 1 a blow, 1.6 a skill's, 2 a crit, 3 an ultimate. Seeded without the game's RNG (sims stay the same). */
export interface Juice { noIcon?: boolean; kind: 'hit' | 'crit' | 'hurt' | 'cast' | 'ult' | 'heal' | 'stab' | 'exec' | 'heavy' | 'pip';
  /** 'pip' (#377, K2): a hero starts hanging on (enter) or a pip breaks; the pips left. View only. */
  pips?: number; enter?: boolean;
  /** 'heavy' (#375): a heavy move landed on this hero: his id (Hook and Shove reorder), his HP share before it, a party-wide hit, the answer that softened it, no damage (Hook, Shove). View only. */
  hid?: string; hp0?: number; wide?: boolean; answered?: 'taunt' | 'ward'; nodmg?: boolean; x: number; y: number; t: number; dur: number; power: number; seed: number; fx?: VfxKind; hero?: number; slot?: number; label?: string; color?: string }

export type VisitStage = 'idle' | 'far' | 'hall' | 'handle' | 'in' | 'passing';
/** What she comes for (docs/design/her.md, visit types). Each asks for a different answer. */
export type VisitKind = 'peek' | 'snack' | 'chat' | 'cuddle' | 'night' | 'tease';   // night: the hoodie walk-by on her way to bed; tease: she wants you (#85)
/** The first Monday's prologue after the opener (#272): `allow` (her TV, no visits until 21:00), `ask` (her question, the two
 *  lies), `reply` (her "Mhm."), `excel` (Excel opened by itself, her routine still held), `done` (her routine runs). */
export interface TurnState {
  stage: 'allow' | 'ask' | 'reply' | 'excel' | 'done';
  t: number;                 // the stage's seconds: ask and reply count down, excel counts the seconds in Excel
  max: number;               // ask's full seconds (the bar)
  pick?: number;             // the pill chosen (0, 1)
  excelOn: boolean;          // Excel's taskbar button and Tab work (from the lie)
  seenExcel: boolean;        // he has been in Excel since it opened
  re?: number;               // P4 (#283): seconds since the answer (the reply types, holds, her window closes at `shut`)
  shut?: number;             // ...when her window closes (its typing and hold; a hurry brings it forward)
  lie?: boolean;             // his `lie` thought has been asked for: only once Excel is up and nothing else is modal
  townT: number;             // seconds in town before the first run (the boys' nudge)
  nudged: boolean;
  ran?: boolean;             // the party has been down once (the town's other buildings open)
  doneAt?: number;           // n.threat when the allowance ended (her routine starts)
  peeked?: boolean;          // her first visit's line has been said
  guide?: boolean;           // that visit is on: she doesn't wait for him to look busy (it can't catch him and she goes back to her show)
}
export interface ChatState { order: number[]; asked: number; good: number; bad: number; t: number; line: string; last: number; mouse?: boolean; react?: { line: string; t: number; end: boolean } | null }   // react (0.226.0): her reaction to his last answer, held per the answer table; end: then she goes   // mouse: the lap sit's "My turn!" (#86)   // last: his last answer (0 good, 1 meh, 2 rude, -1 none)
/** A room on a floor (#453): a fight (pack, elite, the boss) or a stop on the walk after fight `gap` (curio, chest, goblin). */
export type RoomType = 'pack' | 'elite' | 'boss' | 'curio' | 'chest' | 'goblin';
export interface FloorRoom { t: RoomType; gap?: number; done?: boolean }
export interface VisitState {
  stage: VisitStage; t: number; nextAt: number; fake: boolean; checked: boolean; result: string; from?: string; lean?: boolean;
  safe?: boolean;   // the night's first chance (the week, #56): a catch on it is let go
  inAge?: number; minStay?: number; heard?: string;   // V1: real seconds since the door opened, the stay her lines need (from the door's opening), what she said this visit
  ecl?: boolean;    // she set out during the Eclipse (#535): no check, no catch
  letoff?: boolean; // she saw the game and bought his excuse (the eye has said so already)
  woke?: boolean;   // she got up because you woke her (her wake-up keeps its own opening, N4)
  cause?: 'soon' | 'full' | 'own' | 'spotted';   // why she came (the Noise rework, #445): past the mark, full, or her own visit (a peek's first line names it, N4); spotted: she saw you peeking (H4)
  pic?: number; picOff?: boolean;   // come to bed's big picture (#603): seconds it has been up; he put it away
  bed?: boolean; looked?: number; gw?: number; gwFull?: number; esc?: boolean; fakeout?: 'peek' | 'jump'; beat?: 'call' | 'smile' | 'warm';   // the tease (#85): come to bed (#89), seconds you looked, Goodwill the bar really took, the second of looking it got full (#540), escalated; fakeout: the fakeout D's pose (#527)
  ask?: 'towel' | 'wine';   // she came to get it herself (#93, #88)
  feet?: string;            // what's on her feet on this walk (#90): her footsteps
  room?: Room;              // the room she set out from (watching her, H2): near or far
  near?: boolean;           // she set out from a room next to yours (ROOM_DISTANCE next): her walk skips the far stage (H2)
  lapSit?: boolean;         // this chat visit is a lap sit (#86): Saturday on, Goodwill 70+
  kind: VisitKind;
  chat?: ChatState | null;        // Chat: the questions she asks while you sit on Excel
  quip?: QuipState | null;        // her aside (0.228.0): a question during the visit, answered by the answer table
  quipTried?: string[];           // the aside contexts already rolled this visit (peek, idle, seal)
  tea?: boolean;                  // a promised tea run (0.229.0): the snack run's shape with a cup
  sealAsk?: boolean;              // the seal's roll hit: she asks it as an aside once she has believed the screen
}
/** Her aside (claude/loot-night-her-asides.md §3): the question (HER_ASKS index), when she asked it, the answers' order on screen
 *  [kind at slot 0..2], her bar, and her reaction once he answered (k: the answer kind, 3 silence). */
export interface QuipState { ask: number; ctx: 'peek' | 'idle' | 'seal' | 'walkby'; order: number[]; t: number; react: { line: string; t: number; k: number } | null }

export type Room = 'living' | 'kitchen' | 'bathroom' | 'bedroom' | 'hallway';
export type ActivityId = 'tv' | 'tea' | 'toilet' | 'shower' | 'bath' | 'phone' | 'sleep' | 'yoga' | 'mask';   // bath: the weekend's shower (#88); yoga (Tuesday on) and the sheet mask before bed (Friday on): her timers for lean in (#77)
export interface Apartment {
  room: Room; activity: ActivityId; t: number; moving: number; soundT: number;
  heard: Room | null; heardWhat: string; heardAt: number;
  showerUsed: boolean; lastVisitEnd: number; forceDoor: boolean; passed?: boolean;   // passed: a fake-out walked past, its line waits till she is in her room (#551)
  asleep: boolean; wake: number; textSent: boolean; cued: boolean;   // cued: the end-of-activity sound has played
  calm: number; forceKind: VisitKind | null;
  doorCause?: 'soon' | 'full' | 'own';   // why her next door decision was made (#445): the visit takes it
  doorFrom?: Room;   // the room she was in when she decided to come (H2): the visit takes it
  promise?: 'later' | 'tea' | null;   // a promise waiting for her next visit (0.229.0): a chat, or a tea run; a new one replaces it   // pre-emptive: seconds with no visit roll; the next visit's type
  quietTo?: number; nap?: boolean; rubWine?: boolean;   // after a massage (#623): no visit till this clock; she sleeps through it; this bath's wine comes with his hands
  calmHard?: boolean;   // the Raid pass: she knows you are raiding, Noise does not end this calm
  ajar?: boolean; wineAt?: number; towelAsk?: boolean; towelScene?: boolean; readyDue?: boolean; dressing?: boolean; dur?: number; maskUsed?: boolean;   // dur: how long this activity was set to run (her timers' stages, #77)   // the bath (#88): the door ajar for her music; when (her a.t) she asks for her wine; she asks for a towel at the end (#93)   // readyDue, dressing (#633): on the Eclipse's Sunday she will get ready at the mirror, and is there now
}

// Everything that reaches you through the phone (one device on the desk).
export type InterruptKind = 'mom' | 'boss' | 'text' | 'courier' | 'friends';
/** Calls ring and can be declined; the rest are messages (lock-screen banners). */
export const isCall = (k: InterruptKind) => k === 'mom' || k === 'courier' || k === 'friends';
export interface Interrupt {
  kind: InterruptKind; t: number; max: number;
  msgs: string[];      // messages that already arrived (each one buzzed and popped on the lock screen)
  pend: number[];      // seconds since arrival at which the next messages come in
  pingAt: number;      // elapsed time of the latest buzz
}

export interface PhoneGame {
  kind: 'phone'; app: InterruptKind; speaker?: boolean; log?: ['l' | 'r', string][];   // log: the boys' exchange for their chat   // speaker: answered on speaker, hands free, Noise while it lasts (#54, 3.2)
  stage: 'ringing' | 'locked' | 'call' | 'chat' | 'talk';   // talk: courier / friends dialogue
  t: number; max: number;            // time left in the current stage (0 = untimed)
  unlock: number; holding: boolean; drag: number;
  beat: number; misses: number; sweep: number; zone: number; need: 0 | 1 | 2; line: string; read: number;   // Mom
  row: number; rows: { a: number; b: number; options: number[] }[];                          // Boss
  opts?: string[]; talk?: number;    // courier / friends: the replies shown (shuffled) and which talk script
  feedback: string;
  msgs: string[];                    // chat history shown above the question
}
export interface MonsterGame {
  kind: 'monster'; stage: 'drawer' | 'grab' | 'open' | 'drink' | 'toss';
  opened: boolean; feedback: string;
  drunk: number;                         // share of the can that went down (set when it is empty)
  result: 'full' | 'half' | 'none' | null;
  clean?: boolean; fizz?: number;        // the Trick pour (F4): Clean burn skips this can's bill; Extra fizz adds rooms to its rush
  trick?: { score: number; tier: number; line: string };   // #399: the Trick pour's end (the end card's line)
}
/** An empty can lying in the toss view (scene px): centre and angle. In the bin (tonight) or on the floor (for good). */
export interface CanPose { x: number; y: number; a: number }
/** Cuddle: follow her slow breathing (a dot moving along a path) without rushing. */
export interface CuddleGame { kind: 'cuddle'; t: number; max: number; warmth: number; mx: number; my: number; lastMx: number; lastMy: number; jerk: number }
export type MiniGame = PhoneGame | MonsterGame | CuddleGame;

/** The dog (docs/design/desk.md): pops up at the desk for attention. */
export interface DogState { stage: 'away' | 'up' | 'happy'; t: number; next: number; ignores: number; limit: number; pet: number; sweet: number; flinch: number; sweetPet?: number }   // sweetPet: petting done on his favourite spot
/** She leans into your face from the right, asking three things (docs/design/her.md, #65). */
export interface LapState { stage: 'arrive' | 'ask' | 'react' | 'leave'; t: number; q: number; asked: number; order: number[]; sweet: number; rude: number; face: 'smile' | 'neutral' | 'pout' | 'blush' | 'wink'; line: string; outfit: string }

// Q4, Excel: the clicker that pays dollars (#182 to #186, systems/q4.ts; claude/loot-night-q4-handoff.md).
export type Q4StampName = 'none' | 'CHECKED' | 'TIDY' | 'BALANCED' | 'AUDIT-PROOF';
/** A typed cell: its figure, when it was typed (its last digit; Q4's clock, -50 from an earlier night), by whom, and
 *  for yours the digits typed so far (a key a digit; done at all three). */
export interface Q4Cell { v: number; t: number; by: 'you' | 'intern'; d?: number }
/** A summed month: when, when its stamp lands, the total, the stamp, what it paid. */
export interface Q4Sum { c: number; t: number; land: number; total: number; st: Q4StampName; amt: number }
/** Q4 for the whole save: the title (and the titles HR has mailed), lifetime dollars, the macros owned, and the
 *  sheet itself (cells, Totals and stamps, the file's version, Sort's charge). */
export interface Q4Save {
  life: number; title: number; mailed: number; own: Record<string, number>;
  sheet: number; saves: number; cells: (Q4Cell | null)[]; sums: (Q4Sum | null)[]; sortCharge: number; firstSum: boolean;
}
/** A particle effect, as data (drawn by page/q4.js's q4rFx): a flight of coins or bills, or a burst of pieces. */
export interface Q4Fx {
  k: 'fly' | 'burst'; t: number; x: number; y: number; n: number; seed: number;
  item?: 'coin' | 'bill'; dur?: number; stag?: number; to?: [number, number] | null;
  shape?: string; cols?: string[]; sp?: number; life?: number; g?: number; cone?: [number, number]; area?: [number, number]; big?: boolean; top?: boolean;
}
/** Q4 tonight: its clock, what it paid, Hustle, looking busy, and everything with a time on it. */
export interface Q4Night {
  t: number;                       // Q4's clock (s): every time below is on it
  tonight: number;                 // $ Q4 paid tonight (the morning shows it)
  charge: number; hustle: number; tin: number;   // Hustle: charged in the RPG (0..1); what it was at the tab-in, and when (x3 falling to x1)
  lastAct: number;                 // the night's clock (threat) of your last Q4 action: looking busy
  asked: boolean;                  // she is in and you sat idle: "What are you working on?"
  lastIn: number | null;           // your last Q4 action tonight (none yet: "Type anything.")
  prev: { cells: (Q4Cell | null)[]; sums: (Q4Sum | null)[]; sheet: number } | null;   // the sheet just saved, as it clears
  clearT: number; saveT: number;
  pay: [number, number][];         // payments counting into the money as their coin or bill lands: [lands at, $]
  log: { t: number; s: string; amt: number; st?: string; busy?: boolean }[];   // the ledger (newest last)
  status: [number, string, boolean][];   // the status bar's messages: [at, text, a not-yet ding]
  keys: [number, string][]; press: [number, string][];   // the last keys (the status bar's well); buttons pressed
  fx: Q4Fx[]; fxSeed: number;
  gold: { t: number; i: number; out: 'bonus' | 'crunch' | 'copy'; taken?: number } | null; goldNext: number;
  plan?: { t: number; i: number; out: 'bonus' | 'crunch' | 'copy' }[];   // tests and stills: golden cells on a script
  noPromo?: boolean;               // tests and stills: no promotions (the reference's clips that show something else)
  crunchFrom: number; crunchUntil: number; x2From: number; x2Until: number;
  sortT: number; fillReady: number; fillT: number; pivotT: number[]; unlockT: number;
  buyT: number; buyK: number; focus: boolean; focusK: number;
  internNext: number; internLast: number; internCell: number;
  autoAt: number; pivotNext: number;   // the AutoSum and Pivot macros' next press
  promo: { title: number; at: number; end: number; sent: string; gone?: boolean; mailed?: boolean } | null;   // HR's mail
  cues: [number, string, number, number][];   // sounds due: [at, cue, rate, volume]
  rng: number;                     // Q4's own seeded randomness (stamps, golden cells): the RPG's stream stays its own
}

/** A pre-emptive action in progress. stage: doing it; ask = her "stay for one episode?"; episode = staying.
 *  away: you are not at the desk. withHer: her apartment routine pauses (she is with you). */
/** Lean in (V12, #77): u the lean (0 the kitchen .. 1 past the mirror), stick, back, rest and v the mouse's push, top the view's row, her look cycle (busy, her tell, she sees you), the red bar 0..1, how long it's on. */
export interface LeanState { u: number; stick: number; back: number; rest: number; v: number; top: number; spotX: number | null; moved: number; look: 'busy' | 'tell' | 'sees'; lookT: number; seen: boolean; bar: number; t: number; safe: number; scripted?: boolean; looks: number }   // looks: her glances so far
/** What she keeps of a lean he let go of (#586): her look cycle and the bar, so letting go never starts her over. */
export interface LeanMem { act: string; t: number; look: 'busy' | 'tell' | 'sees'; lookT: number; bar: number; looks: number }
export interface PreState { id: string; stage: 'doing'; t: number; max: number; away: boolean; withHer: boolean; mult: number; outcome: string }
/** The party has fallen (#234): the wipe's sequence. Its losses are in from t 0; this is only what plays. */
export interface FallenState {
  kind: 'plain' | 'thrown';   // plain: back to town (an MMO's respawn); thrown: the Gaoler throws you out (#256, until his first kill)
  t: number;              // seconds since the last hero fell
  floor: number; items: number; gold: number; souls: number;   // the wipe's numbers
  first: boolean;         // the save's first wipe: it can't be skipped
  skip: number | null;    // skipped at this t (fading to town)
  town: boolean;          // the party is in town (from t black)
  fired: string[];        // the beats whose sounds have played
  bag: BagEntry[];        // the bag before the losses (its unbanked items crumble during the hold)
  gear: Partial<Record<Slot, Item>>[];   // each hero's gear before the losses
  unseen?: boolean;       // thrown: the RPG left the screen while it played (it doesn't count as watched through)
  lines?: [string, string, string];   // thrown: his three bubbles
  boss?: boolean;         // thrown: the Gaoler himself stands there (floor 5): the bubbles are over him, the keys near
  B?: ThrownBeats;        // thrown: this scene's beats (T.THROWN, his bubbles held long enough to read and the rest shifted: #300)
  go?: number | null;     // thrown: the Thrown out card was read (clicked or timed out) at this t: the fade to town starts there (#300)
  rd?: ReadWait;          // thrown: the card's wait (#300)
}
/** The Gaoler's scene's beats for one scene (T.THROWN, with say and sayFor per bubble from his lines: #300). */
export type ThrownBeats = Omit<typeof T.THROWN, 'say' | 'sayFor'> & { say: number[]; sayFor: number[] };
/** A still playing (#256, 6.6; data/stills.ts): t from its start; held while the RPG is away (t stays 0). */
export interface StillPlay { id: string; t: number; skip: number | null; rd?: ReadWait }   // skip: proceeded (the card read) at this t, the fade out from there (#300)
/** A boss speaking (#256: the Gaoler's last words): a bubble over him for a while, as the party's are. */
export interface BossSay { text: string; x: number; t: number }
export type DungeonPhase = 'walk' | 'battle' | 'loot' | 'mapChoice' | 'curio' | 'exit' | 'descend' | 'enter' | 'fallen';   // fallen: the wipe's hold (#234)   // exit: the scroll stopped, the party marches out through the floor's door (#178); descend: a path taken, the screen dark, down the stair (#181); enter: the floor stands still while the party comes in by its door on the left (#210, #211)
/** A curio the party stopped at (systems/curios.ts). stage: ask = waiting for your choice; pick, sneak = in progress. */
export interface CurioState { id: string; stage: 'ask' | 'pick' | 'sneak'; t: number; max: number }
/** The curio standing in the corridor (#99): coming up (the party stops at it), or passed and going by behind them. x: grid px. */
export interface CurioAt { id: string; x: number; passed: boolean; done?: string; out?: string }   // done: the choice taken; out: how it went (the coffin: gold, rare, curse; the cart: caught, glass), for its look after (#131)
/** The next pack in the corridor (#118): it stands still; the walk brings it in. at: grid px the party still has to
 *  walk before it is in position (every enemy is drawn that far right of its slot); front: the x of its front slot;
 *  spot: seconds since it saw the party (the "!"), -1 until its front enemy is in view. */
export interface PackAhead { at: number; front: number; spot: number }
/** A timed party buff or debuff (curios, the friends' raid buff). floor: lasts until the next floor instead of t. */
/** A line in a phone chat: hers or theirs (l), yours (r), a grey note (sys); when it was sent. */
export interface ChatLine { s: 'l' | 'r' | 'sys' | 'photo'; text: string; night: number; clock: number; day?: number; at?: number; seen?: boolean; keep?: boolean; stay?: boolean }   // photo (#92): text = the photo's key; at: when she sent it (n.threat); seen: you opened it   // night: the sitting (nightsPlayed); day: the week's day (#56)
export interface PartyBuff { name: string; dmg: number; speed: number; t: number; max: number; icon: string; floor?: boolean; crit?: number; fights?: number; cd?: number; night?: boolean; untilBoss?: boolean }   // fights: lasts this many battles instead of t; night: until dawn; untilBoss: until a boss fight ends; cd: cooldowns down

export interface Night {
  ecl?: { fight?: boolean; killed?: boolean; lost?: boolean; tries?: number; at?: number };   // totality tonight (E3, #536): his fight is on, he fell, the Reliquary lost to a wipe
  relic?: { on: 'floor' | 'carried'; x: number; fl: number; t: number; hold?: number; held?: boolean };         // the Ascendant Reliquary tonight, not banked yet (t: seconds as it is)
  rub?: import('../systems/massage').Rub | null;   // he is with her, rubbing her feet (#621)
  wetTo?: number;   // she pulled him in: he drips till this second of the night (#630)
  towel?: import('../systems/towel').Towel | null;   // he brings her the towel, or doesn't (#629)
  hand?: import('../hands/shell').Hand | null;   // a scene of his hands, from the dev panel (#634 to #636)
  rubEnd?: number; rubAsked?: true; bedQuiet?: 'due' | 'told'; teaseEnd?: number;   // the clock when tonight's massage, and tonight's desk tease, ended; she has asked for a massage tonight
  deskTease?: import('../systems/desktease').TeaseNow | null;   // a desk tease is on (#602)
  beat?: { s: 'due' | 'on' | 'cg' | 'done'; t: number; look: number; asleep?: boolean; took?: boolean; stamp?: number; out?: string };   // the drop beat (E4, #537): its stage, its clock, seconds looked at her (real)
  holding?: boolean;                                                             // Space is down on the Reliquary
  sweetLock?: boolean;                                                           // the Sweet star is locked in (E4): a full look in the beat
  relicOpen?: boolean;                                                           // its window is up over the town
  dbgAsc?: number;   // the dev panel's Ascendant button: whose weapon came last
  clock: number; threat: number; stood?: number;   // stood: seconds the night stood still while he looked at the town (#644); threat doesn't count them
  location: 'town' | 'dungeon';
  phase: DungeonPhase; phaseT: number;
  floor: number; battleIdx: number; floorMap: MapKind | 'plain'; checkpoint: number; deepest: number; deepTarget: number;   // deepTarget: tonight's floor for the Deep star (#54)
  enemies: Enemy[];
  mood: number; noise: number; catches: number; flow: number;
  phoneScript: { kind: InterruptKind; at: number; done: boolean }[];   // tonight's phone events, by clock minute (#54, 3.2)
  friendsLeft: number; friendsFloor: number;   // the boys' calls still to come tonight, the floor they last called on
  lastDemand: number;                          // threat time real life last asked for you (phone, dog, her): the gap starts here
  monitor: 'rpg' | 'excel';
  action: 'none' | 'miniGame' | 'pre';   // pre: busy with a pre-emptive action (systems/preemptive.ts)
  dropQueue: BagEntry[];
  floorLoot: { entry: BagEntry; x: number; t: number; spill?: number; hold?: { left: number; max: number; tick: number } }[];   // drops on the dungeon floor (grid x); hold: a rare+ at the left edge holding the walk (#189)
  lootFlights: { entry: BagEntry; x0: number; slot: number; t: number; dur: number }[];
  floorGold: { id: number; x: number; amount: number; t: number }[];   // gold piles on the floor (#219): grid x, how long it has lain
  goldFlights: { x0: number; amount: number; t: number; dur: number }[];   // piles taken, flying into the gold counter (#219)
  goldBump: number;                // seconds left of the counter's swell as gold lands (#219)   // drops taken (#189): flying into the bag's slot (or the Souls counter, slot -1)
  lootGone: { x: number; r: string; t: number; kind: 'gutter' | 'sink' }[];   // drops lost (#189): a common guttering out at the edge, a held rare+ sinking into the stone
  lootSpace: number | null;        // Space held in the RPG: the next drop in this long (#189)
  bagNopeFly: { id: string; x: number; t: number } | null;   // #477: the drop that was refused by a full bag: "Bag full" flies up over it
  bagNope: number;                 // a drop that didn't fit: the bag's "nuh-uh" shows this long (#189)
  linger: number;                  // after a fight the party still stays this long, the loot lying there (#190)
  corpses?: Corpse[];                                        // the fallen (#154): crumbling, then a pile of iron bones that fades
  fresh: { id: string; t: number }[];                       // bag slots that just received loot (blink)
  reject: { id: string; t: number; glow?: number } | null;  // a bag item that wouldn't go on (#113): it shakes in its square for t s; its class's portrait glows for glow s (#121)
  dropPopup: { entry: BagEntry; t: number } | null;
  discardAsk?: string | null;      // the confirm card for an epic, a legendary or an unidentified item dragged to the fight or hit with T (#257): its id, in the bag or worn; it stays until Discard or Keep
  reserve: { defId: string; elite: boolean }[];   // the pack waiting off screen (#52, 1.3)
  run: RunState | null;                           // the run since the town portal (#52, 1.4)
  moodWhy?: string; moodWhyAt?: number; gwWhy?: string; gwWhyAt?: number;   // what last annoyed or pleased her, and when (T5: the tutorial's {cause})
  paths: PathCard[] | null; safest: number; mapAway: number; bossWait?: boolean;   // the route choice at a floor's end (#52, 1.5); bossWait: the party has said it waits at a boss's door (#255)
  feature: FeatureId | null; cond: ConditionId | null; featureMet?: boolean;   // this floor's feature and condition; the feature's curio has stood
  runCard: (RunState & { banked: boolean; bossLines?: string[]; thrown?: boolean }) | null;   // the run end card, over the town until clicked away (#225)
  turn?: TurnState;           // the first Monday's allowance and turn (#272): none on any other night
  still?: StillPlay | null;   // a still playing (#256, 6.6)
  stillQueue?: string[];      // stills waiting for their moment (the first-kill one waits for the floor's end)
  bossSay?: BossSay | null;   // the Gaoler's last words (#256, 6.5)
  fallen: FallenState | null;   // a wipe (#234, #256): the hold, then the respawn or the Gaoler's scene
  firstSafe?: string;   // the week (#56): tonight's first visit of this type is early and safe
  looking: boolean;     // the pointer is over the webcam view (the UI sets it): during a tease, you look at her (#85)
  tease: { left: number; next: number; bedAt: number; bedDone: boolean };   // tonight's tease visits left, when the next is due (play s); when she gets up to say come to bed (#89)
  runWarned?: { dawn?: boolean; plug?: boolean; bed?: boolean };                // the warnings before a forced end loses the run
  visit: VisitState;
  apt: Apartment;
  headset: boolean;
  scare: number;
  tutHu?: { at20: number; during: number };   // his stopping thoughts tonight (#194, rule 7; T7)
  zone: number;                  // 0..1, fills while the headset is on
  tired: number;                 // 0..100, live sleepiness (starts from sleep debt)
  blink: { state: 'open' | 'closing' | 'closed'; lid: number; nextIn: number };
  fuel?: { rush: number; crash: number; cans: number; billTired: number; billCrash: number };   // Goblin Fuel (F2, systems/fuel.ts): rooms left of the rush and the crash, cans tonight, the unpaid bill
  fainted?: boolean;             // the 4th can (F2): he fainted; the night ended as Sleep with dawn's debt
  sharpEars?: number;            // #399, the Trick pour's GULP: real s left of her footsteps coming earlier and louder
  cans: number;                  // empty cans in the bin
  bin: CanPose[];                // where they lie in the bin (tonight)
  log: { text: string; color: string; time: string; tag?: string }[];   // the feed (tag: YOU, LOOT, HER, PHONE, GAME, or a name)
  peeking: boolean; peek: number; peekSus: number;   // peek: how open the door is, 0 shut .. 1 = PEEK_CRACK_MAX   // door peek
  peekCaught?: boolean;   // view only (0.241.0, #342): she saw you peeking ("What are you doing?!"), until she comes in; her hallway sprite reads it, no rule does
  phoneDown: number; flipFx: number;       // phone face-down timer, flip animation
  momCallback: number;                     // threat time Mom calls again (0 = none)
  switching: { to: 'rpg' | 'excel'; t: number; max: number } | null;   // alt-tab blackout in progress
  dog: DogState;
  unplugged: { kinds: number[]; colors: number[]; sockets: number[]; plugged: boolean[]; t0?: number; flow?: number } | null;   // cable minigame: per cable plug type + colour; sockets[slot] = cable index
  lap: LapState | null;
  cansHidden: boolean;
  interrupts: Interrupt[];
  game: MiniGame | null;
  q4: Q4Night;
  shopTonight: string[]; dogChew?: boolean;   // the Shop's one-use things bought tonight; a chew waiting for the dog's next visit (#55)
  pre: PreState | null; preUses: Record<string, number>; preMenu: 'door' | 'phone' | null;
  herAsk: { kind: 'towel' | 'wine' | 'feet'; t: number; max: number; rub?: boolean; line?: string; scene?: boolean } | null;   // "Babe, towel!" (#93), "Babe, bring my wine?" (#88): her window, waiting for you
  herThanks: { kind: 'towel' | 'wine'; t: number } | null;
  lapMouse: number; lapSay: { text: string; t: number } | null;
  rudeDelay?: number;
  herTextAt?: number;   // the clock minute of her last text (J5): her life texts keep LIFE_TEXT_GAP_MIN from any of hers
  life?: { left: number; at: number; sent: string[]; photo?: boolean } | null;   // photo: tonight's weekday selfie is sent (0.368.0, one a night)
  photoRng?: number;   // her weekday selfies' own dice (0.368.0), never the game's
  monMerchant?: boolean;   // Monday's photo (weekday-selfies §6, 0.374.0): the route's `merchant` moment has passed (set by the step watch, browser only)
  monPhoto?: boolean;      // Monday's photo: true sent, false its window passed
   // her life texts tonight (J5): how many still to come, not before this second, what she sent
  lifeRng?: number;   // their own dice, seeded by the night (never the game's stream)
  quips?: number; quipRng?: number; lastVisitKind?: string;
  herTy?: { line: string; t: number } | null;   // her voice on the desk (0.264.0): the question being typed into her window (the whole line, the seconds typed so far)
  murmur?: { last: number; rng: number };       // ...and which murmur she made last, on its own dice
  note?: { text: string; state: 'stuck' | 'open' | 'gone'; readAt?: number } | null;   // her sticky note on the bezel (J4, 0.234.0): stuck, read (the card), gone for the night
  bedPromise?: { at: number; done: boolean; kept?: boolean } | null;   // "Ten minutes, promise" (0.229.0): she checks at this clock minute; one a night   // her asides tonight (the walk-by not counted), their own dice, the last visit's kind (no aside right after a chat)   // a rude answer (0.226.0): her next visit comes this many seconds later (spent where the visit ends)
  wear: { top: string | null; feet: string | null }; giftFirst?: string[];
  photo: { key: string; first: boolean; clock: number; t: number; boys?: boolean } | null;   // boys: a screenshot of theirs (E6, #547), no Goodwill in it

  lean: LeanState | null; leanMem?: LeanMem | null; leanHold: number; leanSpotted: { t: number; good: boolean } | null;   // lean in (#77): his view through the crack; holding the door; "Enjoying the view?"   // her photo open beside the phone (#92): hands busy   // her gifts tonight (#91), one per slot; worn for the first time   // the lap sit (#86): seconds she has your mouse; her line by her head          // you brought it: her line for a moment   // pre-emptive actions (#19)
  phApp?: 'home' | 'messages' | 'babe' | 'boys' | 'shop' | 'homeapp'; shopTab?: 'you' | 'her' | 'home' | 'extra'; shopPage?: number; shopSeen?: boolean; hi?: boolean; phUp?: number;   // the idle phone in your hand: which app; her chat scrolled back; when it came up (performance ms)
  seal: boolean;   // the door seal is on (the Home app, #57; it was the towel)
  home: import('../systems/home').HomeNight;   // the battery and the devices tonight (#57)
  herReply: { msg: string; t: number; wait: number } | null;
  curio: CurioState | null; curioPlan: number[]; partyBuffs: PartyBuff[];   // curios (#30)
  rooms?: FloorRoom[];
  floorGold0?: number;   // Flee (#454): the run's gold when this floor began (what's above it was found here)
  flee?: { t: number; shard: boolean } | null;   // Flee (#454): the window up (t: seconds), or the run-off playing (shard: the portal's way)
  fleeing?: number;      // Flee's run-off: seconds into it (the party runs off left, the dark, the town)   // floors of rooms (#453): this floor's rooms in order (fights and the stops between them), then the door
  curioFight: false | 'abbot' | 'woken' | 'alarm';   // a fight a curio brought: the Abbot (woken by your alt-tab: his tithe lost), the chest's alarm (#169)
  curioAt?: CurioAt | null;      // the curio in the corridor, before and after the stop (#99)
  pack?: PackAhead | null;       // the next pack, standing in the corridor ahead until the party walks up to it (#118)
  door?: { x: number; x0: number } | null;   // the floor's door (#178): its centre (grid px), coming up the corridor after the last fight from x0
  descend?: { k: number; kind: MapKind | 'plain' } | null;   // the path taken (#181): card k, the floor it leads to, while the party goes down the stair
  fadeIn?: number;               // seconds left of the new floor's fade in from black (#181)
  gate?: number | null;          // seconds since the cathedral's doors began to open in town (#210; systems/gate.ts)
  tp?: { t: number; banked: boolean; said: Record<string, number>; shard?: boolean } | null;   // shard: crushed mid-floor (#455), the portal's way home from anywhere   // the town portal's teleport home (#309; systems/townportal.ts): seconds from the click, the run banked, the sound cues fired
  entry?: { x: number; x0: number; big: boolean; shut: number; cam0: number } | null;   // the door the party came in by (#210, #211): its centre (grid px), from x0; big: the cathedral's great door (floor 1 from town); shut: seconds since it began to swing shut (-1: not yet); cam0: the walk's scroll when the floor began (the view keeps the foreground's pillar off the door)
  sulk: number; bankNotice: number; bankItem: string;
  goodBoy: number; excused: boolean; goodDog: number; forgiven: boolean; witchingSaid: boolean; walkby: boolean; goodnight?: boolean; placed?: boolean; fake?: 'A' | 'B' | 'D'; spread?: number; turned?: number; packHold?: { item: Item | null; dx: number; why: string; done?: boolean } | null; zoned?: number; leveled?: boolean;   // forgiven: tonight's Forgiveness is used   // goodDog: Good Boy (petted on his favourite spot), goblins x2   // goodBoy: seconds the petted dog still counts; excused: tonight's excuse is used
  smoke: number; heist: number;   // seconds left of the rogue's Smoke Bomb and Heist (#52, 1.7)
  frenzy?: number[];              // run picks' Blood Frenzy: each kill's stack, seconds left
  rpLoud?: number;                // run picks' loud cards taken this night (RP9: at RP_LOUD_CAP the loud slot draws a normal card)
  rpChecks?: ('peek' | 'chat')[];   // run picks' loud cards: she heard; each one a check of hers, coming once she can (systems/picks.ts)
  fightKills?: number;            // kills this fight (Gaol Bell)
  saved?: boolean;                // run picks' Two Hands: this fight's save is used
  rallyBy?: number[];             // run picks' Rally Cry: the enemies that hit Dutch during this Taunt
  relicUp?: string | null;        // run picks' boss relics (RP4): the boss whose relic choice is up (on the floor map)
  rpCkpt?: number[];              // run picks: checkpoints whose waiting picks tonight's first run from them took
  relicLater?: number;            // the floor whose map the relic choice was put off on (Esc): it comes again at the next map
  sanctuary?: number;             // seconds left of Sanctuary's armor (a tree rule, #53)
  taunt: number; ward: number; lastStand: number; guilt: number; monitorOff: number; yawn: number; nextYawn: number;
  grin: number;   // seconds left of his grin after a big drop (the webcam view, #37)
  say?: { text: string; t: number; max: number }[];   // what she says, waiting for the door's speech bubble (#139): the head shows, t counts down
  goldStart: number;   // gold when the night began: the dev panel line shows tonight's income (#2)
  moodDrift: number;
  selected: string | null; heroTab: number;
  townTab?: 'town' | 'inventory' | 'tree'; treeHero?: HeroId; treeSel?: string;   // the town side panel's tab; the skill tree shown (#53)
  svc?: ServiceSpot | null; svcPick?: string[]; plotHot?: string | null;           // a service open in the Town tab, the items picked; the plot clicked on the map
  svcMode?: 'sell' | 'gamble' | 'salvage' | 'reroll';                            // the Merchant's and the Forge's two pages (#221)
  gambleCls?: HeroId; gambled?: { id: string; t: number } | null;                // whose class gear the Merchant gambles; the last gamble's reveal
  reroll?: { id: string; line: number; options: Affix[] } | null;                  // a paid reroll waiting for its pick: the old line, then two new ones
  appraised?: { id: string; t: number } | null;                                     // the Appraiser's reveal in the panel
  everCaught: boolean; unidentifiedFound: number;
  shot?: import('../systems/caughtShot').CaughtShot;   // the last catch: her picture, her line, what it cost
  verdict?: import('../systems/caughtShot').VisitVerdict;   // a visit that checked and was no catch, for the eye (taken by the view)
  goblin: { t: number; dur: number; caught: number | null; x: number } | null;   // #245: t counts up to dur (his run); caught: seconds since the click (null: running); x: where he stands once caught (it scrolls with the floor)
  fx: FloatFx[]; vfx: Vfx[]; juice: Juice[]; beams: { x: number; color: string; t: number }[];
  toasts: Toast[];
  walkScroll: number;
  market: number;
  reveal: { name: string; t: number } | null;
}

/** A run (#52, 1.4): from the town portal until the town portal (banked) or a wipe (lost). */
export interface RunState { startFloor: number; deepest: number; gold: number; items: number; souls: number; blessings: string[]; oath: boolean; rp?: RunPicks }
/** Run picks (docs/design/run-picks.md): the run bar and its cards. fill: kill points toward the next pick; earned: picks the bar has
 *  given (waiting ones included, at most RP_MAX); waiting: picks not taken yet; taken: the cards, in order; offer: the three cards up
 *  (kept until one is taken or skipped, so closing never rerolls); open: the cards are up (the RPG holds); dice: the offers' own
 *  generator (never the game's Math.random); kills: since Tally was taken. */
export interface RunPicks { fill: number; earned: number; waiting: number; taken: string[]; rerolls: number; offer: string[] | null; open: boolean; dice: number; kills: number; skips: number; offers: number; olog?: { k: number; cards: string; out: string; card?: string }[] }   // olog: the run's offers for the playtest log (RP14)   // blessings: run blessings (data/blessings.ts), stacking; oath: the Pilgrim's, no portal till the boss

export interface Results {
  ending: 'sleep' | 'dawn' | 'unplugged';
  coming?: boolean;                // Coming, babe (#89): the night ended in bed with her
  bedtime?: boolean;               // the night ended at its set time (Monday, 01:00), as a Sleep
  day: number;                     // the day just played (#56); unplugged: it is played again
  endClock: number; stars: number; depth: number; prevRecord: number;
  bed?: import('../data/bedLadder').BedRung;   // he came to bed (#626): with her, late, very late
  debtBefore: number; debtAfter: number; mood: number; caught: boolean; catches?: number;   // catches: how many times she caught you (J6, her morning line)
  cans?: number;                   // the cans he drank that night (#551, her dawn line)
  q4?: number;                     // $ Q4 paid that night (#55)
  unidentified: number; nearMisses: string[];
  run?: { items: number; gold: number; banked: boolean };   // the run still going as the night ended (#643): what it held
  out?: true;                      // out cold at the desk: the 4th can (#643)
  goals: { deep: boolean; unseen: boolean; sweet: boolean; target: number; locked?: boolean };   // the three stars (#54, 3.1)
  hard?: number; again?: 'yes' | 'no';   // the playtest's two taps (#275; G1 and G2)
}

export type Screen = 'title' | 'night' | 'results' | 'morning' | 'cliff';
/** The week-one cliffhanger (#312; claude/loot-night-biomes.md 1; systems/cliff.ts): where it is, on its own clock (not saved: a reload starts it again from the map). */
export interface Cliff { stage: 'map' | 'chat' | 'end'; t: number; skip: number | null; rd: import('../systems/readwait').ReadWait; clock: number }   // t: seconds in this stage; skip: the map's card was read at this t; clock: the night's clock the log writes

export interface GameState {
  heroes: Hero[];
  bag: BagEntry[]; bagSize: number;
  autoSalvage: boolean;          // common + uncommon pickups turn straight into scraps
  gold: number; mats: number; cash: number;   // real money, in dollars (the save's old `zl`: systems/save.ts)
  furniture: Record<'training' | 'inn' | 'library' | 'treasury', number>;   // city building levels
  sleepDebt: number;
  monsters: number;
  q4: Q4Save;           // Q4: the title, lifetime dollars, the macros, the sheet (#182)
  owned: string[];      // the Shop's lasting things you bought (#55, 4.6)
  giftNew?: string[]; giftWorn?: string[];   // her gifts (#91): bought and not worn yet (she wears the newest next); worn at least once (the Goodwill)
  bestStars: number; record: number; nightsPlayed: number;
  weekStars?: { week: number; stars: number[] };   // the scene frame's week strip (#539): the stars each night of this week got, Monday first; a new week starts it again
  day: number;          // the week (#56): the night being played, 0 = the first Monday; an unplugged night is played again
  mapPath: (string | null)[];    // the dungeon map (#48): what each floor was the last time you entered it, by floor number
  tipsSeen: string[];   // first-time tips already shown (#28)
  howto: boolean;       // the night waits before it starts: the boys' message, then How to hide, then tonight's stars (#28, #56, #101)
  voice?: { date: string; chat: [string, string, string?][]; launch?: 'full' | 'login'; opened?: boolean } | null;   // the boys' chat at 20:00 while it is up (#102, #108; not saved); launch: Age of Judgment launching on the PC with it, the whole launch on the first Monday, from the login every night after (#127)
  seen: string[];                // enemy ids met before: the first meeting shows what they want
  curiosSeen: string[];          // the last few curios, so they don't repeat back to back
  goodwill: number;              // her Goodwill bank, 0-100 (systems/goodwill.ts); half carries over
  floorCans: PileCan[];          // missed throws: they stay on the floor for good (#61); #401 each at rest in 3D (systems/pile.ts)
  pendingListings: { name: string; cash: number }[];
  pity: number; uid: number;
  checkpoints: number[];         // floors a run can start at: 1 and each 5n+1 whose boss you beat (#52, 1.4)
  relics?: string[];             // run picks' boss relics won (data/cards.ts): in the pool for good
  relicWait?: string[];          // bosses killed whose relic choice is still to come (data/cards.ts RelicBoss ids)
  bossTries?: Record<number, number>;   // how many times each boss floor has been fought (the playtest log, C7: attempts to the first kill)
  failedNights?: number;         // F2 (#281): unplugged endings in a row on the same night; 0 once a night is passed. Drives the quiet easing (systems/ease.ts)
  gaolerDown?: boolean;          // the Gaoler has been killed on this save (#256): from now on a wipe takes what the run found, worn or not
  thrownLast?: number[];         // the Gaoler's pool lines said last, one per bubble, so none comes twice in a row (#256, 6.4)
  startFloor: number;            // the floor the town's picker is on
  drops: number; legendaryFound: boolean;
  orderSet?: boolean;   // the marching order has been set once (#52, 1.6): from then on it is the player's
  trees?: Partial<Record<HeroId, string[]>>;   // skill tree nodes bought, per hero (#53)
  autocast?: Record<string, boolean>;          // autocast switches, 'hero:slot' (#53)   // the first legendary: night 2 (T.LEGEND_FIRST_DROPS), D3 #279
  night: Night | null;
  screen: Screen; paused: boolean; debug: boolean; timeScale: number;
  realLifeOff: boolean;   // debug (#52, 1.1): nobody is home; the RPG runs alone (not saved)
  results: Results | null;
  morning: { paid: number; listings: number; chest: Item | null; chestWaits: boolean; trust: boolean; breakfast: boolean; talk?: [string, string] } | null;   // a reward per star (#54)
  herWeek?: { week: number; rude: number; bedKept: number; bedBroken: number; work?: number; catches?: number; dawns?: number; dawnRun?: number; unplugs?: number;
    last?: { day: number; end: string; caught: number; kept: boolean; broken: boolean } | null };   // her memory of this week (0.229.0, her-asides §4 and §4b): rude answers, bed promises kept and broken (saved; a new week starts it again). Her evening lines read it (next batch)
  evening?: { used: string[]; arc: Partial<Record<'tue' | 'thu' | 'sat', 'warm' | 'quick' | 'rude'>>; seed: number; n: number };   // her evenings (J3, 0.233.0; evenings.md §2): the scenes shown (never again in this save), the arc's answers, the save's own dice, evenings played (saved)
  relic?: { s: 'banked' | 'taken'; fl: number; hero?: HeroId };   // the Eclipse's Reliquary (E3, #536): banked and closed, or opened (whose weapon); its floor is the weapon's level (saved)
  weekOne?: 'due' | 'ended';     // the cliffhanger (#312): 'due' once the first Sunday is passed, 'ended' when its end card is read (saved; the title stops there in a playtest build)
  cliff?: Cliff | null;          // the cliffhanger playing (not saved)
  carry?: { goodwill: number; drops: BagEntry[] };
  herThread?: ChatLine[]; boysThread?: ChatLine[]; herSeen?: number; boysSeen?: number;
  photosSent?: string[];   // her weekday selfies sent this save (0.368.0): each once a save
  bedMem?: import('../systems/bedLadder').BedMem;   // what she remembers of their nights (#625): lines, labels, the mornings' pairs
  bedEvening?: boolean;   // he came to bed in time last night (#626): tonight starts quiet
  rubs?: Partial<Record<import('../data/massage').RubScene, { done?: true; day: number; why?: import('../data/massage').RubWhy; n?: number }>>;   // the foot massages (#623, #624): finished, or the night he last failed her and why
  towelDone?: true;   // the towel scene (#630), once a save
  teased?: import('../data/teases').DeskTease[];   // the desk teases (#602) spent this save: each once a save
  fakes?: ('A' | 'B' | 'D')[];   // the fakeouts (#527) spent this save: each once a save
   // the phone's chats (V8, #73): hers kept for good, The Boys' last exchange   // the morning's rewards for the next night: Trust's Goodwill, a chest that found the bag full
}

export function newHero(id: HeroId, name: string, role: string, hp: number): Hero {
  return { id, name, role, level: 1, xp: 0, hp, downed: false, atb: Math.random() * 50, gear: {}, cd: [0, 0, 0, 0], ult: 0, queued: null };
}

/** A new save's Q4: an Intern with an empty report. */
export function newQ4Save(): Q4Save {
  return { life: 0, title: 0, mailed: 0, own: {}, sheet: 0, saves: 0, cells: Array(15).fill(null), sums: [null, null, null], sortCharge: 0, firstSum: true };
}
export function initialState(): GameState {
  return {
    heroes: [newHero('knight', HERO_NAME.knight, HERO_CLASS.knight, 130), newHero('rogue', HERO_NAME.rogue, HERO_CLASS.rogue, 85), newHero('mage', HERO_NAME.mage, HERO_CLASS.mage, 75), newHero('healer', HERO_NAME.healer, HERO_CLASS.healer, 90)],   // the marching order (#52, 1.6); the rogue from night 1 (#96)
    orderSet: true,
    bag: [], bagSize: T.BAG_SIZE, autoSalvage: false,
    gold: T.START_GOLD, mats: 0, cash: T.START_CASH,
    furniture: { training: 0, inn: 0, library: 0, treasury: 0 },
    sleepDebt: 0, monsters: 0, q4: newQ4Save(), owned: [], bestStars: 0, record: 0, nightsPlayed: 0, day: 0, mapPath: [], tipsSeen: [], howto: false, seen: [], curiosSeen: [], goodwill: 0, floorCans: [],
    pendingListings: [], pity: 0, uid: 1, checkpoints: [1], startFloor: 1, drops: 0, legendaryFound: false, bossTries: {},
    night: null, screen: 'title', paused: false, debug: false, timeScale: 1, realLifeOff: false,
    results: null, morning: null,
  };
}

// The one game state object (docs/design/tech.md).
export const S: { g: GameState } = { g: initialState() };
export const N = (): Night => S.g.night as Night;
export const uid = () => 'e' + (S.g.uid++);
