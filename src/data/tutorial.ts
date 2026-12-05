// The tutorial registry (#194; spec `claude/loot-night-tutorial-handoff.md`, with the audit's fixes on #194). One look
// for all of them: the coach mark's callout with the tutorial mark (an open book) and one chime. Three forms:
//   lesson  - do it now; the game crawls until you do (or close it). The visit's own Lesson may show over the visit.
//   pointer - a meter or a word shows up for the first time; it goes after 6 s, on a click, or when its target is hovered.
//   headsup - something is about to change: centred, 220 wide, the frame dimmed, the game waits for Got it.
// The words: a title of at most 3 words, a body of at most 90 characters (a Heads-up: at most 3 lines of 60), line one
// what to do with its key or click, line two why; one thing per callout; plain, second person, the game's own voice.
// `test/tutorial.ts` checks every limit. Wording is *start*, tuned after the playtests.
import { T } from '../config/tuning';

export type TutForm = 'lesson' | 'pointer' | 'headsup';
/** The pause record's groups (How to play), in its order. */
export type TutGroup = 'party' | 'hiding' | 'excel' | 'phone' | 'you';
export const TUT_GROUPS: [TutGroup, string][] = [['party', 'Your party'], ['hiding', 'Hiding'], ['excel', 'Excel'], ['phone', 'Phone and home'], ['you', 'You']];

export interface TutDef {
  form: TutForm;
  rev: number;            // goes up when its mechanic changes: taught once more (old playtest saves get the new one only)
  group: TutGroup;
  title: string;
  body: string;           // a Heads-up's lines are joined by ' / '; {floor} and the like are filled in when it shows
  target?: string;        // what it rings (main.ts resolves it to a frame rectangle); none: a Heads-up rings nothing
  urgent?: boolean;       // jumps the queue and the spacing: footsteps, her at your door, her tell, a wind-up, a hold, the phone
  visit?: boolean;        // the visit's own Lesson: may show over that visit
  excel?: boolean;        // about Excel: may show with Excel in front
  game?: boolean;         // may show over its own minigame or window (the phone in your hand, her on your lap)
  side?: 'right' | 'left' | 'above' | 'below' | 'over';   // where the callout and the arrow sit (T4, #268): the arrow points back at the target
  dir?: 'up' | 'down' | 'left' | 'right';   // the arrow's direction, when it isn't the one `side` gives (it then sets the side)
  anchor?: { x?: number; y?: number };       // where on the target's facing edge the arrow points (px from its top-left, negative
                                             // from the right or bottom; only the cross coordinate is used); default its middle
  noBank?: boolean;       // never banked (Let's go: a gate every night, not a lesson)
  now?: boolean;          // its moment is seconds long (the first fight on floor 1): it skips the spacing, not the queue
  record?: string;        // the pause record's line, when the callout's own line reads only in its moment
}

const pct = (v: number) => Math.round(v * 100);

export const TUT: Record<string, TutDef> = {
  // ---- before the night
  letsgo: { form: 'lesson', rev: 1, group: 'you', title: "Let's go", body: "Press Let's go on your phone to start the night.", target: 'letsgo', noBank: true },
  // ---- the first Monday: the core (each at the first time its trigger happens)
  tonight: { form: 'headsup', rev: 1, group: 'you', title: 'Raid night', body: "The boys are online. She thinks you're working. / Loot deep. Don't get caught playing. / Three stars: floor {floor}, stay unseen, keep her happy.", record: 'Three stars: go deep, stay unseen, keep her happy.' },
  portal: { form: 'lesson', rev: 1, group: 'party', title: 'The dungeon', body: "Click the cathedral. The night's clock only runs down there.", target: 'portal', side: 'below' },
  skills: { form: 'lesson', rev: 1, group: 'party', title: 'Skills', body: 'They fight on their own. Skills are yours: press 1, or click.', target: 'skill1', side: 'above', now: true },
  loot: { form: 'lesson', rev: 2, group: 'party', title: 'Loot', body: 'Click it, or press Space. Leave it and the party walks past.', target: 'drop', side: 'right', anchor: { y: 6 } },   // rev 2: manual pickup (0.123.0)
  gear: { form: 'lesson', rev: 1, group: 'party', title: 'Gear', body: 'Right-click to wear it. Each class wears its own.', target: 'bagItem', side: 'left' },
  path: { form: 'lesson', rev: 1, group: 'party', title: 'Next floor', body: 'Pick a path. Skulls mean danger.', target: 'paths', side: 'above' },
  steps: { form: 'lesson', rev: 1, group: 'hiding', title: 'Footsteps', body: "She's coming. Press Tab: Excel hides the game.", target: 'taskExcel', side: 'above', urgent: true },
  cover: { form: 'lesson', rev: 1, group: 'excel', title: 'Your job', body: 'The Q4 sales report. Type anything: it pays real money.', target: 'report', side: 'right', excel: true, visit: true },
  clear: { form: 'lesson', rev: 1, group: 'hiding', title: "She's gone", body: 'Press Tab to get back to the raid.', target: 'taskRpg', side: 'above', excel: true },
  sleep: { form: 'pointer', rev: 1, group: 'you', title: 'Sleep', body: '{sleep}', target: 'sleep', side: 'above', excel: true, record: 'Ends the night and banks the run. Opens at 23:00.' },
  // ---- when it first matters (any night)
  listen: { form: 'pointer', rev: 1, group: 'hiding', title: 'Listen', body: 'You hear her through the door. Each sound is a room.', target: 'heard', side: 'right', excel: true },
  peek: { form: 'lesson', rev: 1, group: 'hiding', title: 'Your door', body: "Hold it for a quick look at what she's doing.", target: 'door', side: 'right' },
  windup: { form: 'lesson', rev: 1, group: 'party', title: 'Big attack incoming', body: '{windup}', target: 'windupSkill', side: 'above', urgent: true, record: 'A boss winds up a big blow: Bash stops it, Taunt draws it to Dutch, Ward softens it.' },
  hold: { form: 'lesson', rev: 1, group: 'party', title: "It won't wait", body: 'Click it before the bar runs out.', target: 'drop', side: 'right', anchor: { y: 6 }, urgent: true, record: 'Rare loot holds the walk: click it before its bar runs out.' },
  bank: { form: 'pointer', rev: 2, group: 'party', title: 'Bank it', body: "A wipe loses this run's loot. The portal keeps it. It opens only here.", target: 'toTown', side: 'below' },
  town: { form: 'pointer', rev: 1, group: 'party', title: 'Ravenhold', body: 'Gold and Souls build the town. Click a plot.', target: 'plot', side: 'below' },
  souls: { form: 'pointer', rev: 1, group: 'party', title: 'Souls', body: 'Souls buy skills. You can afford one.', target: 'treeTab', side: 'left', record: 'Souls buy skills on the Skill Tree tab, and buildings in town.' },
  shop: { form: 'pointer', rev: 1, group: 'phone', title: 'Your phone', body: 'Excel money buys real things. Pick it up: Shop.', target: 'phone', side: 'right', excel: true },
  snack: { form: 'lesson', rev: 1, group: 'hiding', title: 'Snack run', body: 'She only checks the desk. Take the plate.', target: 'plate', side: 'right', visit: true, excel: true, urgent: true },
  mood: { form: 'pointer', rev: 1, group: 'hiding', title: 'Her mood', body: 'When the last heart goes, she pulls the plug.', target: 'hearts', side: 'right', excel: true },
  flow: { form: 'pointer', rev: 1, group: 'party', title: 'Flow', body: 'Watch the fight and the party hits harder. Look away and it falls.', target: 'flow', side: 'below' },
  outpos: { form: 'lesson', rev: 1, group: 'party', title: 'Out of position', body: `He fights at ${pct(T.OUT_OF_POSITION_MULT)}%. Drag him onto a hero to swap back.`, target: 'outHero', side: 'above' },
  bagfull: { form: 'pointer', rev: 2, group: 'party', title: 'Bag full', body: 'Drag an item onto the fight, or hover it and press T, to throw it away.', target: 'trash', side: 'left' },   // rev 2 (#257): the new ways out first (it was: salvage, sell in town, or drag it to the trash)
  // ---- later nights: New tonight at 20:00, then each thing at its first chance
  new_tue: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'You get tired now. Sleep from 23:00, or push on to dawn. / Your headset is in (H), and your door shows more. / She may come in to talk now. Keep Excel up.' },
  lean1: { form: 'lesson', rev: 1, group: 'hiding', title: 'Lean in', body: "She's busy. Hold your door open to lean in and watch.", target: 'leanDoor', side: 'right', record: 'Hold your door open to lean in and watch. The wheel opens it wider; the right button looks closer.' },
  lean2: { form: 'lesson', rev: 1, group: 'hiding', title: 'Leaning in', body: 'The mouse looks around. Let go to play.', target: 'slit', side: 'right', game: true },
  lean3: { form: 'lesson', rev: 1, group: 'hiding', title: "She's turning", body: 'Let go now, or she sees you.', target: 'eye', side: 'right', urgent: true, game: true, record: 'Her head turns toward your door: let go, or she sees you. The wider the door, the faster.' },
  headset: { form: 'lesson', rev: 1, group: 'hiding', title: 'Your headset', body: "Press H, or click your head. In the Zone you loot more, but can't hear her.", target: 'head', side: 'right' },
  chat: { form: 'lesson', rev: 1, group: 'hiding', title: 'Talk to her', body: 'Excel up, headset off, then answer her.', target: 'chatPrep', side: 'right', visit: true, excel: true, urgent: true },
  tired: { form: 'pointer', rev: 1, group: 'you', title: 'Tired', body: 'Next come microsleeps. Sleep is the cure.', target: 'tired', side: 'above', excel: true },
  late: { form: 'pointer', rev: 1, group: 'you', title: 'Past bedtime', body: 'Every hour up makes tomorrow start tired. Dawn is 06:00.', target: 'clock', side: 'above', excel: true },
  new_wed: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'Your phone rings now. Answering can pay. / Messages: a text can buy you time with her.' },
  ring: { form: 'lesson', rev: 1, group: 'phone', title: 'Your phone', body: 'Someone wants you. Click the phone to answer.', target: 'phone', side: 'right', urgent: true, excel: true, record: 'The phone rings: click it to answer. Some calls pay.' },
  buzz: { form: 'pointer', rev: 1, group: 'phone', title: 'Your phone', body: 'Phone buzzed. Face down: silent.', target: 'phone', side: 'right', excel: true },
  text: { form: 'pointer', rev: 1, group: 'phone', title: 'Text her', body: 'Her next visit waits longer, and her reply says where she is.', target: 'phone', side: 'right', excel: true },
  goodwill: { form: 'pointer', rev: 1, group: 'hiding', title: 'Goodwill', body: `At ${T.GOODWILL_FORGIVE} it forgives one catch.`, target: 'goodwill', side: 'right', excel: true },
  raid: { form: 'pointer', rev: 1, group: 'phone', title: 'Raid night?', body: `${T.GOODWILL_RAID} Goodwill buys a quiet stretch: no visits for ${Math.round(T.RAID_CALM_SEC / 6) / 10} minutes.`, target: 'phone', side: 'right', excel: true },
  new_thu: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'The dog wants you too. / Goblin Fuel fights tiredness. She looks for the cans. / The Home app: gadgets that keep her busy.' },
  dog: { form: 'lesson', rev: 1, group: 'you', title: 'The dog', body: 'Stroke his head with the mouse. Gently.', target: 'dog', side: 'left', game: true, excel: true },
  fuel: { form: 'lesson', rev: 1, group: 'you', title: 'Goblin Fuel', body: 'Drink (G): the party speeds up and Tiredness drops. Then a crash.', record: 'Drink (G): the party speeds up and Tiredness drops. Then a sugar crash.' },   // its own window (the inspect window); banked here
  cans: { form: 'lesson', rev: 1, group: 'hiding', title: 'Hide cans', body: 'A snack run finds them. Press G.', target: 'drink', side: 'above', urgent: true, excel: true },
  home: { form: 'pointer', rev: 1, group: 'phone', title: 'Home app', body: 'Gadgets that keep her busy. Pick up your phone: Home.', target: 'phone', side: 'right', excel: true },
  battery: { form: 'pointer', rev: 1, group: 'phone', title: 'Battery', body: 'Gadgets and calls drain it. Charge it on the home screen.', target: 'phone', side: 'right', excel: true },
  call: { form: 'lesson', rev: 1, group: 'phone', title: 'The boys', body: 'Say no, nicely. A rude reply and they get louder.', target: 'phoneHand', side: 'right', game: true, excel: true },
  new_fri: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'She goes to bed at midnight. Then your Noise can wake her.' },
  asleep: { form: 'headsup', rev: 1, group: 'hiding', title: "She's asleep", body: 'Keep your Noise under the mark.', target: 'wake' },
  comebed: { form: 'pointer', rev: 1, group: 'hiding', title: 'Come to bed', body: "'Coming, babe' ends the night on her best morning.", target: 'coming', side: 'right', excel: true, visit: true },
  witching: { form: 'pointer', rev: 1, group: 'you', title: 'Witching Hour', body: 'Drops can roll a rarity higher. Sleep debt grows faster.', target: 'clock', side: 'above', excel: true },
  new_sat: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: "The weekend. She's off, and she wants your attention." },
  tease: { form: 'lesson', rev: 1, group: 'hiding', title: 'Look at her', body: `Point at her for ${T.TEASE_LOOK_SEC} s. It's never a catch.`, target: 'webcam', side: 'right', visit: true },
  lap: { form: 'lesson', rev: 1, group: 'hiding', title: 'On your lap', body: 'Keep playing and answer her, or she takes your mouse.', target: 'herChat', side: 'right', visit: true },
  towel: { form: 'lesson', rev: 1, group: 'hiding', title: 'Bring it', body: `You leave the desk for ${T.TOWEL_AWAY_SEC} s. The party fights alone.`, target: 'ask', side: 'right', excel: true },
};

/** The night's New tonight Heads-up (week one), by the day's index (0 = Monday: the `tonight` Heads-up instead). */
export const NEW_TONIGHT: Record<number, string> = { 1: 'new_tue', 2: 'new_wed', 3: 'new_thu', 4: 'new_fri', 5: 'new_sat' };
/** How to hide's picture tiles in the record (Hiding), each shown once its callout is banked. */
export const RECORD_TILES: [string, string][] = [['listen', 'listen'], ['steps', 'tab'], ['peek', 'peek'], ['snack', 'answer'], ['headset', 'headset'], ['lean1', 'lean']];
