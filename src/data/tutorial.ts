// The tutorial registry (#194; spec `claude/loot-night-tutorial-handoff.md`, with the audit's fixes on #194). One look
// for all of them: the coach mark's callout with the tutorial mark (an open book) and one chime. Three forms:
//   lesson  - do it now; the game crawls until you do (or close it). The visit's own Lesson may show over the visit.
//   pointer - a meter or a word shows up for the first time; it goes after 6 s, on a click, or when its target is hovered.
//   headsup - something is about to change: centred, 220 wide, the frame dimmed, the game waits for Got it.
// The words: a title of at most 3 words, a body of at most 90 characters (a Heads-up: at most 3 lines of 60), line one
// what to do with its key or click, line two why; one thing per callout; plain, second person, the game's own voice.
// `test/tutorial.ts` checks every limit. Wording is *start*, tuned after the playtests.
import { T } from '../config/tuning';
import { HERO_NAME } from './heroes';
import { ROOM_NAME } from './apartment';
import { CONDITION_TEXT } from './routes';
import { SHOP_ITEMS } from './shop';

export type TutForm = 'lesson' | 'pointer' | 'headsup';
/** A slot in a callout's words (T5, #270; `claude/loot-night-tutorial-moment.md` section 2), filled from the live state
 *  when it shows. A slot with no value never shows as a gap: its variant fails and the next one is tried. */
export type TutSlot = 'hero' | 'room' | 'condition' | 'item' | 'cause' | 'zone';
/** A variant: the first whose `when` holds (a test named in systems/tutwatch.ts; none: always) and whose slots all have
 *  values picks the words. None does: the entry's plain `body` (which has no slots). */
export interface TutVariant { when?: string; title?: string; body: string; banks?: string[] }   // banks: shown, these are banked silently (path's skulls)
/** The pause record's groups (How to play), in its order. */
export type TutGroup = 'party' | 'hiding' | 'excel' | 'phone' | 'you';
export const TUT_GROUPS: [TutGroup, string][] = [['party', 'Your party'], ['hiding', 'Hiding'], ['excel', 'Excel'], ['phone', 'Phone and home'], ['you', 'You']];

export interface TutDef {
  form: TutForm;
  rev: number;            // goes up when its mechanic changes: taught once more (old playtest saves get the new one only)
  group: TutGroup;
  title: string;
  body: string;           // a Heads-up's lines are joined by ' / '; {floor} and the like are filled in when it shows
  variants?: TutVariant[];   // the moment's words (T5, #270): tried in order before `body`
  target?: string;        // what it rings (main.ts resolves it to a frame rectangle); none: a Heads-up rings nothing
  urgent?: boolean;       // jumps the queue and the spacing: footsteps, her at your door, her tell, a wind-up, a hold, the phone
  visit?: boolean;        // the visit's own Lesson: may show over that visit
  excel?: boolean;        // about Excel: may show with Excel in front
  game?: boolean;         // may show over its own minigame or window (the phone in your hand, her on your lap)
  side?: 'right' | 'left' | 'above' | 'below' | 'over';   // where the callout and the arrow sit (T4, #268): the arrow points back at the target
  dir?: 'up' | 'down' | 'left' | 'right';   // the arrow's direction, when it isn't the one `side` gives (it then sets the side)
  anchor?: { x?: number; y?: number };       // where on the target's facing edge the arrow points (px from its top-left, negative
                                             // from the right or bottom; only the cross coordinate is used); default its middle
  key?: string;           // T5 (#284): the key its line names, drawn as a clickable keycap on a Lesson ('Tab', 'H', 'G', 'Space', '1'); '*': it depends on the moment (the first [key] of its words). A line names a key only if this is set
  noBank?: boolean;       // never banked (Let's go: a gate every night, not a lesson)
  now?: boolean;          // its moment is seconds long (the first fight on floor 1): it skips the spacing, not the queue
  record?: string;        // the pause record's line, when the callout's own line reads only in its moment
}

const pct = (v: number) => Math.round(v * 100);

export const TUT: Record<string, TutDef> = {
  // ---- before the night
  letsgo: { form: 'lesson', rev: 1, group: 'you', title: "Let's go", body: "Press Let's go on your phone to start the night.", target: 'letsgo', noBank: true },
  // ---- the first Monday: the core (each at the first time its trigger happens)
  tonight: { form: 'headsup', rev: 2, group: 'you', title: 'Raid night', body: 'Get the party to floor {floor}. / She gave you one hour. Make it count.', record: 'She gave you one hour. Get the party deep before it is up.' },   // rev 2 (#272, copy *start*): the allowance; "She thinks you're working" and the three stars moved to `lie`
  lie: { form: 'headsup', rev: 1, group: 'you', title: 'Your cover', now: true, body: "She thinks you're working now. / Keep raiding. Don't get caught playing. / Three stars: floor {floor}, stay unseen, keep her happy.", excel: true, record: 'Three stars: go deep, stay unseen, keep her happy.' },   // #272 (copy *start*): at the turn, with Excel open; the old `tonight` lines, now true
  portal: { form: 'lesson', rev: 2, group: 'party', title: 'The dungeon', body: 'Click the cathedral to join the raid.', target: 'portal', side: 'below', record: 'Click the cathedral to join the raid. The night\'s clock only runs down there.' },   // rev 2 (#272): the boys wait there
  skills: { form: 'lesson', rev: 1, group: 'party', title: 'Skills', body: 'They fight on their own. Skills are yours: press [1] or click.', key: '1', target: 'skill1', side: 'above', now: true },
  loot: { form: 'lesson', rev: 2, group: 'party', title: 'Loot', body: 'Click it, or press [Space].', key: 'Space', target: 'drop', side: 'right', anchor: { y: 6 } },   // rev 2: manual pickup (0.123.0)
  gear: { form: 'lesson', rev: 1, group: 'party', title: 'Gear', body: 'Right-click it to put it on.', variants: [{ when: 'selWears', body: '{hero} can wear this. Right-click it to put it on.' }, { body: '{hero} can wear this. Drag it onto {hero}.' }], target: 'bagItem', side: 'left', record: 'Right-click an item to put it on. Each class wears its own.' },   // T5: the hero named; right-click wears on the picked hero, so a drag when he isn't the one
  path: { form: 'lesson', rev: 1, group: 'party', title: 'Next floor', body: 'Pick where the party goes. Hover a path to read it.', variants: [{ when: 'skulls', body: 'Pick where the party goes. Skulls mark a dangerous floor.', banks: ['skulls'] }], target: 'paths', side: 'above' },   // T5 (3.2): skulls named only when a card has them
  skulls: { form: 'pointer', rev: 1, group: 'party', title: 'Danger', body: 'Skulls mark a dangerous floor. More skulls, the harder it gets.', variants: [{ body: '{condition} on this floor. More skulls, the harder it gets.' }], target: 'skulls', side: 'above', record: 'Skulls on a path mark a dangerous floor. More skulls, the harder it gets.' },   // T5 (3.2): the first map with skulls, if path didn't name them
  steps: { form: 'lesson', rev: 1, group: 'hiding', title: 'Footsteps', body: "She's coming. Press [Tab]: Excel hides the game.", key: 'Tab', target: 'taskExcel', side: 'above', urgent: true },
  cover: { form: 'lesson', rev: 1, group: 'excel', title: 'Your job', body: 'Your sales report. Type anything: it pays real money.', target: 'report', side: 'right', excel: true, visit: true },
  back: { form: 'lesson', rev: 1, group: 'hiding', title: 'Back to the raid:', body: 'Excel is your cover. Press [Tab] to go back to the raid.', key: 'Tab', target: 'taskRpg', side: 'above', excel: true },   // #272: after the lie, the way back (`clear` is the same for a visit)
  clear: { form: 'lesson', rev: 1, group: 'hiding', title: "She's gone", body: 'Press [Tab] to get back to the raid.', key: 'Tab', target: 'taskRpg', side: 'above', excel: true },
  sleep: { form: 'pointer', rev: 1, group: 'you', title: 'Sleep', body: '{sleep}', target: 'sleep', side: 'above', excel: true, record: 'Ends the night and banks the run. Opens at 23:00.' },
  // ---- when it first matters (any night)
  listen: { form: 'pointer', rev: 1, group: 'hiding', title: 'Listen', body: 'You hear her through the door. Each sound tells you where she is.', variants: [{ body: "That's her in the {room}. Each sound tells you where she is." }], target: 'heard', side: 'right', excel: true },
  peek: { form: 'lesson', rev: 1, group: 'hiding', title: 'Your door', body: "Hold it for a quick look at what she's doing.", target: 'door', side: 'right' },
  windup: { form: 'lesson', rev: 1, group: 'party', title: 'Big attack incoming', body: '{windup}', key: '*', target: 'windupSkill', side: 'above', urgent: true, record: 'A boss winds up a big blow: Bash stops it, Taunt draws it to Dutch, Ward softens it.' },
  hold: { form: 'lesson', rev: 1, group: 'party', title: "It won't wait", body: 'Click it before the bar runs out.', target: 'drop', side: 'right', anchor: { y: 6 }, urgent: true, record: 'Rare loot holds the walk: click it before its bar runs out.' },
  bank: { form: 'pointer', rev: 2, group: 'party', title: 'Bank it', body: "A wipe loses this run's loot. The town portal keeps it.", variants: [{ body: "{hero} is hurt. A wipe loses this run's loot. The town portal keeps it." }], target: 'toTown', side: 'below', record: "A wipe loses this run's loot. The town portal keeps it; it opens on the floor map." },   // T5: a hero hurt, run loot in the bag
  town: { form: 'pointer', rev: 1, group: 'party', title: 'Ravenhold', body: 'Gold and Souls build the town. Click a plot.', target: 'plot', side: 'below' },
  souls: { form: 'pointer', rev: 1, group: 'party', title: 'Souls', body: 'Souls buy skills. You can afford one.', target: 'treeTab', side: 'left', record: 'Souls buy skills on the Skill Tree tab, and buildings in town.' },
  shop: { form: 'pointer', rev: 1, group: 'phone', title: 'Your phone', body: 'Excel pay buys real things. Pick up your phone: Shop.', variants: [{ body: 'Your Excel pay covers {item}. Pick up your phone: Shop.' }], target: 'phone', side: 'right', excel: true },
  snack: { form: 'lesson', rev: 1, group: 'hiding', title: 'Snack run', body: "She's texting, not looking at your screen. Take the plate.", target: 'plate', side: 'right', visit: true, excel: true, urgent: true },
  mood: { form: 'pointer', rev: 1, group: 'hiding', title: 'Her mood', body: 'When the last heart goes, she pulls the plug.', variants: [{ body: '{cause} annoyed her. When the last heart goes, she pulls the plug.' }], target: 'hearts', side: 'right', excel: true },
  flow: { form: 'pointer', rev: 1, group: 'party', title: 'Flow', body: 'Watch the fight and the party hits harder. Look away and it falls.', variants: [{ body: '{cause} built Flow. Look away and it falls.' }], target: 'flow', side: 'below' },
  zone: { form: 'pointer', rev: 1, group: 'party', title: 'Front and back', body: 'A hero changed zone. His bonus changed. Hover him to read it.', variants: [{ body: '{hero} moved to the {zone}. His bonus changed. Hover him to read it.' }], target: 'zoneMark', side: 'above', record: 'Spots 1 and 2 are the front, 3 and 4 the back. Each hero has one bonus for each: hover him to read them.' },   // #318: the first time a hero changes zone (it replaces outpos)
  bagfull: { form: 'pointer', rev: 2, group: 'party', title: 'Bag full', body: 'Drag an item onto the fight, or hover it and press [T], to throw it away.', target: 'trash', side: 'left' },   // rev 2 (#257): the new ways out first (it was: salvage, sell in town, or drag it to the trash)
  // ---- later nights: New tonight at 20:00, then each thing at its first chance
  new_tue: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: "You get tired now. Sleep from 23:00, or push on to dawn. / When she's busy, hold your door open to watch her. / Headset on: Zone for the party, but you can't hear her." },   // T5 (3.3): what each new thing does
  lean1: { form: 'lesson', rev: 1, group: 'hiding', title: 'Lean in', body: "She's busy. Hold your door open to lean in and watch.", target: 'leanDoor', side: 'right', record: 'Hold your door open to lean in and watch. The wheel opens it wider; the right button looks closer.' },
  lean2: { form: 'lesson', rev: 1, group: 'hiding', title: 'Leaning in', body: 'The mouse looks around. Let go to play.', target: 'slit', side: 'right', game: true },
  lean3: { form: 'lesson', rev: 1, group: 'hiding', title: "She's turning", body: 'Let go now, or she sees you.', target: 'eye', side: 'right', urgent: true, game: true, record: 'Her head turns toward your door: let go, or she sees you. The wider the door, the faster.' },
  headset: { form: 'lesson', rev: 1, group: 'hiding', title: 'Your headset', body: "Press [H] or click your head. In the Zone you loot more, but can't hear her.", key: 'H', target: 'head', side: 'right' },
  // T5 (3.3): talking to her is a sequence of only the steps this player needs right now, back to back, each banked on its own
  chatTab: { form: 'lesson', rev: 1, group: 'hiding', title: 'Talk to her', body: "She's coming to talk. Press [Tab]: Excel first.", key: 'Tab', target: 'taskExcel', side: 'above', visit: true, urgent: true, record: 'When she comes to talk, Tab to Excel first.' },
  chatHs: { form: 'lesson', rev: 1, group: 'hiding', title: 'Headset off', body: 'She wants to talk. Press [H] to take your headset off.', key: 'H', target: 'head', side: 'right', visit: true, excel: true, urgent: true },
  chat: { form: 'lesson', rev: 1, group: 'hiding', title: 'Answer her', body: 'Pick a reply. How you answer moves her mood.', target: 'herChat', side: 'right', visit: true, excel: true, urgent: true },
  tired: { form: 'pointer', rev: 1, group: 'you', title: 'Tired', body: 'Next come microsleeps. Sleep is the cure.', target: 'tired', side: 'above', excel: true },
  late: { form: 'pointer', rev: 1, group: 'you', title: 'Past bedtime', body: 'Every hour up makes tomorrow start tired. Dawn is 06:00.', target: 'clock', side: 'above', excel: true },
  new_wed: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'Your phone rings now. Answering can pay. / Messages: a text can buy you time with her.' },
  ring: { form: 'lesson', rev: 1, group: 'phone', title: 'Your phone', body: 'Someone wants you. Click the phone to answer.', target: 'phone', side: 'right', urgent: true, excel: true, record: 'The phone rings: click it to answer. Some calls pay.' },
  buzz: { form: 'pointer', rev: 1, group: 'phone', title: 'Your phone', body: 'Phone buzzed. Face down: silent.', target: 'phone', side: 'right', excel: true },
  text: { form: 'pointer', rev: 1, group: 'phone', title: 'Text her', body: 'Text her now. Her next visit waits longer, and her reply says where she is.', target: 'phone', side: 'right', excel: true },
  goodwill: { form: 'pointer', rev: 1, group: 'hiding', title: 'Goodwill', body: `At ${T.GOODWILL_FORGIVE} it forgives one catch.`, variants: [{ body: `{cause} pleased her. At ${T.GOODWILL_FORGIVE} it forgives one catch.` }], target: 'goodwill', side: 'right', excel: true },
  raid: { form: 'pointer', rev: 1, group: 'phone', title: 'Raid night?', body: `${T.GOODWILL_RAID} Goodwill buys a quiet stretch: no visits for ${Math.round(T.RAID_CALM_SEC / 6) / 10} minutes.`, target: 'phone', side: 'right', excel: true },
  new_thu: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'The dog wants you too. / Goblin Fuel fights tiredness. / On snack runs she now checks your desk for cans.' },   // T5 (3.1): the Home app keeps its own Pointer
  dog: { form: 'lesson', rev: 1, group: 'you', title: 'The dog', body: 'Stroke his head with the mouse. Gently.', target: 'dog', side: 'left', game: true, excel: true },
  fuel: { form: 'lesson', rev: 1, group: 'you', title: 'Goblin Fuel', body: 'Press [G] to drink: the party speeds up and Tiredness drops. Then a crash.', key: 'G', record: 'Press [G] to drink: the party speeds up and Tiredness drops. Then a sugar crash.' },   // its own window (the inspect window); banked here
  cans: { form: 'lesson', rev: 1, group: 'hiding', title: 'Hide cans', body: "She's looking at the desk now. Hide the cans: press [G].", key: 'G', target: 'drink', side: 'above', urgent: true, excel: true },
  home: { form: 'pointer', rev: 1, group: 'phone', title: 'Home app', body: 'Gadgets that keep her busy. Pick up your phone: Home.', target: 'phone', side: 'right', excel: true },
  battery: { form: 'pointer', rev: 1, group: 'phone', title: 'Battery', body: 'Calls and gadgets drain your phone. Charge it on its home screen.', target: 'phone', side: 'right', excel: true },
  call: { form: 'lesson', rev: 1, group: 'phone', title: 'The boys', body: 'Say no, nicely. A rude reply and they get louder.', target: 'phoneHand', side: 'right', game: true, excel: true },
  new_fri: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: 'She goes to bed at midnight. Then your Noise can wake her.' },
  asleep: { form: 'headsup', rev: 1, group: 'hiding', title: "She's asleep", body: 'Keep your Noise under the mark.', target: 'wake' },
  comebed: { form: 'pointer', rev: 1, group: 'hiding', title: 'Come to bed', body: "'Coming, babe' ends the night on her best morning.", target: 'coming', side: 'right', excel: true, visit: true },
  witching: { form: 'pointer', rev: 1, group: 'you', title: 'Witching Hour', body: 'Drops can roll a rarity higher. Sleep debt grows faster.', target: 'clock', side: 'above', excel: true },
  new_sat: { form: 'headsup', rev: 1, group: 'you', title: 'New tonight', body: "The weekend. She's off, and she wants your attention." },
  tease: { form: 'lesson', rev: 1, group: 'hiding', title: 'Look at her', body: `Point at her for ${T.TEASE_LOOK_SEC} s. It's never a catch.`, target: 'webcam', side: 'right', visit: true },
  quip: { form: 'pointer', rev: 1, group: 'hiding', title: 'She asked', body: 'Answer her. Under each reply: what it costs you.', target: 'herChat', side: 'right', visit: true, excel: true, record: 'When she asks, you can answer. Under each reply: what it costs you.' },   // her asides (0.228.0, her-asides §3): the first time one shows its pills
  lap: { form: 'lesson', rev: 1, group: 'hiding', title: 'On your lap', body: 'Keep playing and answer her, or she takes your mouse.', target: 'herChat', side: 'right', visit: true },
  towel: { form: 'lesson', rev: 1, group: 'hiding', title: 'Bring it', body: `You leave the desk for ${T.TOWEL_AWAY_SEC} s. The party fights alone.`, target: 'ask', side: 'right', excel: true },
};

/** {cause} for `mood` (T5, #270): what just annoyed her, in the player's words, by the key its system passes to addMood.
 *  A rise with no key (her mood drifting up over the night) names no cause: the plain line shows. */
export const MOOD_CAUSE: Record<string, string> = {
  mom: 'Missing Mom\'s call', momHangUp: 'Hanging up on Mom', staring: 'Getting caught staring', answers: 'Your answers',
  rude: 'A rude answer', timers: 'The timers', tvCast: 'The TV cast', peekSeen: 'Getting caught peeking', seal: 'The sealed door',
  plate: 'Ignoring her plate', cans: 'The cans on your desk', teaseIgnored: 'Ignoring her', headset: 'Your headset',
  pulledAway: 'Pulling away', restless: 'Fidgeting', excuse: 'Your excuse', caught: 'Getting caught', suspicious: 'Your excuses',
  ignored: 'Ignoring her', textIgnored: 'Ignoring her text', promise: 'A broken promise',
};
/** {cause} for `goodwill`: what just pleased her, by the reason its system gives addGoodwill (and the tease's look). */
export const GOODWILL_CAUSE: Record<string, string> = {
  'answered her text': 'Answering her text', 'her towel': 'Bringing her towel', 'her wine': 'Bringing her wine',
  'her photo': 'Opening her photo', flowers: 'The flowers', cuddle: 'The cuddle', 'good chat': 'A good chat',
  'on your lap': 'Your answers', 'the evening': 'Your evening with her', 'sweet answers': 'Your sweet answers', 'she loves it': 'Your gift',
  'she caught you looking': 'Getting caught looking', 'she just wanted to look at you': 'Letting her look at you', look: 'Looking at her',
};
/** {cause} for `flow`: what built it (systems/meters.ts: watching the fight, faster in the Zone and against an enraged boss). */
export const FLOW_CAUSE = { watch: 'Watching the fight', zone: 'Watching in the Zone', boss: 'Watching the boss fight' } as const;
/** Every value each slot can take, for the length lint (test/tutorial.ts): a body must fit with the longest. */
export const TUT_SLOT_VALUES: Record<TutSlot, () => string[]> = {
  hero: () => Object.values(HERO_NAME),
  room: () => Object.values(ROOM_NAME).map(r => r.toLowerCase()),
  condition: () => Object.values(CONDITION_TEXT).map(c => c.name),
  item: () => SHOP_ITEMS.map(i => 'the ' + i.name.toLowerCase()),
  cause: () => [...Object.values(MOOD_CAUSE), ...Object.values(GOODWILL_CAUSE), ...Object.values(FLOW_CAUSE)],
  zone: () => ['front', 'back'],   // #318
};

/** The night's New tonight Heads-up (week one), by the day's index (0 = Monday: the `tonight` Heads-up instead). */
export const NEW_TONIGHT: Record<number, string> = { 1: 'new_tue', 2: 'new_wed', 3: 'new_thu', 4: 'new_fri', 5: 'new_sat' };
/** How to hide's picture tiles in the record (Hiding), each shown once its callout is banked. */
export const RECORD_TILES: [string, string][] = [['listen', 'listen'], ['steps', 'tab'], ['peek', 'peek'], ['snack', 'answer'], ['headset', 'headset'], ['lean1', 'lean']];
