// The tutorial registry (#194; spec `claude/loot-night-tutorial-handoff.md`, with the audit's fixes on #194). One look
// for all of them: the coach mark's callout with the tutorial mark (an open book) and one chime. Three forms:
//   lesson  - do it now; the game crawls until you do (or close it). The visit's own Lesson may show over the visit.
//   pointer - a meter or a word shows up for the first time; it goes after 6 s, on a click, or when its target is hovered.
//   thought - (T7, docs/design/thoughts.md) his own thoughts say what and why, in his words, in parentheses: the opener's
//             dialogue window in Graphite. Two weights: stop (the frame dimmed, the game waits, a click, Space or Enter goes page
//             by page; were the Heads-ups) and pass (one page, no dim, goes by like a Pointer). No key, click or number in one.
// The words: a title of at most 3 words, a body of at most 90 characters (a thought: at most 3 pages of two rows each), line one
// what to do with its key or click, line two why; one thing per callout; plain, second person, the game's own voice.
// `test/tutorial.ts` checks every limit. Wording is *start*, tuned after the playtests.
import { T } from '../config/tuning';
import { HERO_NAME } from './heroes';
import { ROOM_NAME } from './apartment';
import { CONDITION_TEXT } from './routes';
import { SHOP_ITEMS } from './shop';

export type TutForm = 'lesson' | 'pointer' | 'thought';
/** A slot in a callout's words (T5, #270; `claude/loot-night-tutorial-moment.md` section 2), filled from the live state
 *  when it shows. A slot with no value never shows as a gap: its variant fails and the next one is tried. */
export type TutSlot = 'hero' | 'room' | 'condition' | 'item' | 'cause' | 'zone' | 'helper';
/** A variant: the first whose `when` holds (a test named in systems/tutwatch.ts; none: always) and whose slots all have
 *  values picks the words. None does: the entry's plain `body` (which has no slots). */
export interface TutVariant { when?: string; title?: string; body: string; thought?: string; banks?: string[]; also?: string[] }   // also: this variant's own extra targets (#475)   // banks: shown, these are banked silently (path's skulls)
/** The pause record's groups (How to play), in its order. */
export type TutGroup = 'night' | 'party' | 'hiding' | 'excel' | 'phone' | 'you';
export const TUT_GROUPS: [TutGroup, string][] = [['night', 'Your night'], ['party', 'Your party'], ['hiding', 'Hiding'], ['excel', 'Excel'], ['phone', 'Phone and home'], ['you', 'You']];

export interface TutDef {
  form: TutForm;
  weight?: 'stop' | 'pass';   // a thought (T7): stop waits page by page, the frame dimmed (they replace the Heads-ups); pass goes by like a Pointer
  rev: number;            // goes up when its mechanic changes: taught once more (old playtest saves get the new one only)
  group: TutGroup;
  title: string;
  body: string;           // a thought's pages are joined by ' / '; {floor} and the like are filled in when it shows. A do step's: the gold line (the how)
  thought?: string;       // O5 (§2): a do step's own thought in parentheses (the why), above the gold line; at most two rows
  variants?: TutVariant[];   // the moment's words (T5, #270): tried in order before `body`
  target?: string;        // what it rings (main.ts resolves it to a frame rectangle); none: it points at nothing
  also?: string[];        // #475 (dim means dead): what else its action needs, lit with the target (an item and the hero it is dragged onto); the arrow and the box go to `target`
  onOpen?: boolean;       // #476: names a choice on the screen that just opened (the floor map): no settle wait after that screen's scene,
                          // or the player can make the choice before the step names it
  urgent?: boolean;       // jumps the queue and the spacing: footsteps, her at your door, her tell, a wind-up, a hold, the phone
  visit?: boolean;        // the visit's own Lesson: may show over that visit
  excel?: boolean;        // about Excel: may show with Excel in front
  game?: boolean;         // may show over its own minigame or window (the phone in your hand, her on your lap)
  side?: 'right' | 'left' | 'above' | 'below' | 'over';   // where the callout and the arrow sit (T4, #268): the arrow points back at the target
  dir?: 'up' | 'down' | 'left' | 'right';   // the arrow's direction, when it isn't the one `side` gives (it then sets the side)
  anchor?: { x?: number; y?: number };       // where on the target's facing edge the arrow points (px from its top-left, negative
                                             // from the right or bottom; only the cross coordinate is used); default its middle
  key?: string;           // T5 (#284): the key its line names, drawn as a clickable keycap on a Lesson ('Tab', 'H', 'G', 'Space', '1'); '*': it depends on the moment (the first [key] of its words). A line names a key only if this is set
  allow?: string[];      // keys that also do the step's action, with no keycap drawn (the PICK plate's R, run-picks §3)
  keepOnClick?: boolean;  // #387: a click on its body doesn't close it (its X and Esc still do): closing it changes the game (the first drop's wait)
  noBank?: boolean;       // never banked (Let's go: a gate every night, not a lesson)
  now?: boolean;          // its moment is seconds long (the first fight on floor 1): it skips the spacing, not the queue
  record?: string;        // the pause record's line, when the callout's own line reads only in its moment
}

const pct = (v: number) => Math.round(v * 100);

export const TUT: Record<string, TutDef> = {
  // ---- before the night
  letsgo: { form: 'lesson', rev: 1, group: 'you', title: "Let's go", body: "Press Let's go on your phone to start the night.", target: 'letsgo', noBank: true },
  // ---- the first Monday: the core (each at the first time its trigger happens)
  tonight: { form: 'thought', weight: 'stop', rev: 3, group: 'night', title: 'Game night', body: "(I promised Jessie I'll be done in an hour.) / (Ok, I need to reach floor {floor} before nine. Let's gooo!)", record: "(I promised Jessie I'll be done in an hour.)" },   // T7: his thought (docs/design/thoughts.md §4.1); the hour is his promise
  lie: { form: 'thought', weight: 'stop', rev: 2, group: 'night', title: 'Your cover', now: true, body: "(Great. I just told Jessie I'm working. Not my proudest moment.) / (The boys are still down there, though. I'll keep playing and try to be quiet.) / (Okay, dungeon floor {floor} tonight. I've got this. Probably.)", excel: true, record: "(I told Jessie I'm working. Now I just hope she doesn't walk in on me.)" },   // T7: at the turn, Excel open; no arrow (Pawel, 18:48: the Tonight note is gone since 0.88.0)
  portal: { form: 'lesson', rev: 2, group: 'party', title: 'The dungeon', body: 'Click the cathedral to enter the dungeon.', target: 'portal', side: 'below', record: 'Click the cathedral to enter the dungeon. The night\'s clock only runs down there.' },   // O5 (§6): rev 3
  skills: { form: 'lesson', rev: 1, group: 'party', title: 'Skills', thought: "(The party fights on its own. The skills are up to me.)", body: "Press [1] to use Dutch's skill.", key: '1', target: 'skill1', side: 'above', now: true },   // O5 (§6): the first enemy in reach
  loot: { form: 'lesson', keepOnClick: true, rev: 2, group: 'party', title: 'Loot', body: 'Click the dropped loot, or press [Space], to pick the closest one.', key: 'Space', target: 'drop', side: 'right', anchor: { y: 6 } },   // O5 (§6): the placed drop, an upgrade for Dutch
  gear: { form: 'lesson', rev: 1, group: 'party', title: 'Gear', body: 'Right-click it to put it on.', variants: [{ when: 'selWears', body: '{hero} can wear this. Right-click it to put it on.' }, { body: '{hero} can wear this. Drag it onto {hero}.', also: ['wearer'] }], target: 'bagItem', side: 'left', record: 'Right-click an item to put it on. Certain equipment is class locked.' },   // O5: straight after `loot`; the hero named; right-click wears on the picked hero, so a drag when he isn't the one
  path: { form: 'lesson', onOpen: true, rev: 1, group: 'party', title: 'Next floor', body: 'Pick where the party goes next. Hover a card to read it.', target: 'paths', side: 'above' },   // O5 (§6): the first floor map
  home: { form: 'lesson', onOpen: true, rev: 1, group: 'party', title: 'Bank it', thought: "(Got some good drops in the bag. I'd hate to lose it.)", body: 'Go home through the portal. What you bring home is banked: safe for good.', target: 'toTown', side: 'below', record: 'The town portal on the floor map takes the run home. What you bring home is banked: safe for good.' },   // O5 (§6): was the Home app (week two); `bank` is renamed here
  merchant: { form: 'lesson', rev: 1, group: 'party', title: 'The Merchant', body: 'Sell items you don\'t need. Click the Merchant.', target: 'merchant', side: 'below', record: 'Sell items you don\'t need at the Merchant in town.' },   // O5 (§6): town, a sellable item in the bag
  bed: { form: 'thought', weight: 'stop', rev: 1, group: 'night', title: 'Bedtime', body: "(She went to bed without me. I'm a terrible boyfriend.)", excel: true, record: "(She went to bed without me. I'm a terrible boyfriend.)" },   // O5 (§6 chapter 4): midnight, she has gone to bed
  phone: { form: 'lesson', rev: 1, group: 'phone', title: 'Your phone', body: 'Your phone buzzed. Click it to pick it up.', variants: [{ when: 'monPhoto', thought: "(Jessie's on the couch with her show. She sent me a photo.)", body: 'Your phone buzzed. Click it to pick it up.' }], target: 'phoneDesk', side: 'right', excel: true, record: 'Your phone buzzes when you get a text. Click it to pick it up.' },   // O5 (§6 chapter 4): her goodnight text
  selfie: { form: 'thought', weight: 'stop', rev: 1, group: 'night', title: 'Her photo', body: "(She's way too cute. I should go to bed. Anyway, the dungeon won't clear itself.)", game: true, excel: true, record: "(She's way too cute. I should go to bed. Anyway, the dungeon won't clear itself.)" },   // O5 (§6 chapter 4): only with the photo, once he has opened it
  rpLoud: { form: 'thought', weight: 'pass', rev: 1, group: 'hiding', title: 'Too loud', body: '(She definitely heard that.)' },   // run picks: the first loud card taken (RP3)
  picks: { form: 'lesson', rev: 1, group: 'party', title: 'Run level', thought: "(The run bar is full. A free bonus.)", body: 'Pick one. It lasts until this run ends.', target: 'pickPlate', allow: ['R'], side: 'above', record: 'Kills fill the run bar. When it fills, click PICK: take one of three cards. It lasts until this run ends.' },   // O6 (§7): Thursday; the plate blinks gold first
  skulls: { form: 'pointer', rev: 1, group: 'party', title: 'Danger', body: 'Skulls mark a dangerous floor. More skulls, the harder it gets.', variants: [{ body: '{condition} on this floor. More skulls, the harder it gets.' }], target: 'skulls', side: 'above', record: 'Skulls on a path mark a dangerous floor. More skulls, the harder it gets.' },   // T5 (3.2): the first map with skulls, if path didn't name them
  steps: { form: 'lesson', rev: 1, group: 'hiding', title: 'Footsteps', thought: "(She's coming!)", body: 'Press [Tab] to switch to Excel. Quick!', key: 'Tab', target: 'taskExcel', side: 'above', urgent: true },   // O5 (§6): her walk at STEP_SLOW, no give-up timer
  cover: { form: 'lesson', rev: 1, group: 'excel', title: 'Your job', body: 'Type anything into the cell. Each cell filled pays you money.', target: 'report', side: 'right', excel: true, visit: true },   // O5 (§6): three cells
  back: { form: 'lesson', rev: 1, group: 'hiding', title: 'Back to the game', body: 'Press [Tab] to switch back to the game. Press [Tab] again to switch back to Excel.', key: 'Tab', target: 'taskRpg', side: 'above', excel: true },   // O5 (§6)
  clear: { form: 'lesson', rev: 1, group: 'hiding', title: "She's gone", body: 'Press [Tab] to get back to the game.', key: 'Tab', target: 'taskRpg', side: 'above', excel: true },   // O5 (§6): she has gone ("Working hard? Cute.")
  sleep: { form: 'thought', weight: 'pass', rev: 2, group: 'night', title: 'Sleep', body: "(Eleven already. I can hit Sleep and call it a night. Either way, I'm done at one. Work tomorrow.)", target: 'sleep', side: 'left', excel: true, record: '(From eleven I can call it a night with Sleep.)' },   // O6 (§7): a see step at 23:00; rings the Sleep button
  // ---- when it first matters (any night)
  listen: { form: 'thought', weight: 'pass', rev: 2, group: 'night', title: 'Listen', body: "(I can hear Jessie through the door. I can tell where she is by the sounds.)", variants: [{ when: 'near', body: "(Sounds like Jessie's in the {room}. Good to know. I'll keep an ear out.)" }, { when: 'far', body: "(Jessie's all the way in the {room}. I'll hear her coming long before she gets here.)" }, { body: "(Sounds like Jessie's in the {room}. I can hear her from here.)" }], target: 'heard', side: 'right', excel: true, record: "(Jessie's up and about. I can tell where she is from what I hear.)" },   // O5 (§6): a see step; its words are his thought, ringing the last-heard line
  windup: { form: 'lesson', rev: 1, group: 'party', title: 'Big attack incoming', body: '{windup}', key: '*', target: 'windupSkill', side: 'above', urgent: true, record: 'An enemy is charging an attack: Bash stops it. Taunt makes your character take the hit. Ward absorbs part of it.' },
  lift: { form: 'pointer', rev: 1, group: 'party', title: 'Help him up', body: 'Click a fallen hero and the one beside him lifts him. Once a fight.', variants: [{ body: `{hero} is down. Click him: {helper} lifts him in ${T.LIFT_SEC} seconds. Once a fight.` }], target: 'downedHero', side: 'above', record: 'A hero is down: click him and the nearest hero lifts him, once a fight. The helper does nothing else meanwhile.' },   // K3 (#377), knight-cliff §3
  hold: { form: 'lesson', rev: 1, group: 'party', title: "It won't wait", body: 'Pick up the item before the bar runs out. Your party won\'t wait forever.', target: 'drop', side: 'right', anchor: { y: 6 }, urgent: true, record: 'A rare item dropped! Click it before its bar runs out, or you lose it.' },
  bank: { form: 'pointer', rev: 2, group: 'party', title: 'Bank it', body: "A wipe loses this run's loot. The town portal keeps it.", variants: [{ body: "{hero} is hurt. A wipe loses this run's loot. The town portal keeps it." }], target: 'toTown', side: 'below', record: "A wipe loses this run's loot. The town portal keeps it; it opens on the floor map." },   // T5: a hero hurt, run loot in the bag
  town: { form: 'pointer', rev: 1, group: 'party', title: 'Ravenhold', body: 'Gold and Souls build the town. Click a plot.', target: 'plot', side: 'below' },
  souls: { form: 'pointer', rev: 1, group: 'party', title: 'Souls', body: 'Souls buy skills. You can afford one.', target: 'treeTab', side: 'left', record: 'Souls buy skills on the Skill Tree tab, and buildings in town.' },
  shop: { form: 'pointer', rev: 1, group: 'phone', title: 'Your phone', thought: "(Excel pay is real money. It buys her something nice.)", body: 'Pick up your phone and open Shop.', variants: [{ body: 'Your Excel pay covers {item}. Pick up your phone: Shop.' }], target: 'phone', side: 'right', excel: true },   // O6 (§7): a do step, after the snack run
  snack: { form: 'lesson', rev: 1, group: 'hiding', title: 'Snack run', thought: "(Snacks! She isn't checking my screen, just my desk.)", body: 'Click the plate to take it.', target: 'plate', side: 'right', visit: true, excel: true, urgent: true },
  mood: { form: 'pointer', rev: 1, group: 'hiding', title: 'Her mood', body: 'When the last heart goes, she pulls the plug.', variants: [{ body: "{cause} annoyed her. At 0 she's had enough and pulls the plug." }], target: 'hearts', side: 'right', excel: true },   // T7 (her guardrail 12): she has had enough, never a punishment. The spec's "At 100" is the internal value; the player sees Mood count down to 0 (moodShown): flagged for Pawel
  flow: { form: 'pointer', rev: 1, group: 'party', title: 'Flow', body: '(Flow! Watch the fight and the party hits harder. Look away and it falls.)', variants: [{ body: '({cause} built Flow. Look away and it falls.)' }], target: 'flow', side: 'below' },   // O6 (§7): a see step, his thought
  zone: { form: 'pointer', rev: 1, group: 'party', title: 'Front and back', thought: "(Spots 1 and 2 are the front. 3 and 4 are the back.)", body: 'A hero changed zone. His bonus changed. Drag him back.', variants: [{ body: '{hero} moved to the {zone}. His bonus changed. Drag him back.' }], target: 'partyBar', side: 'above', record: 'Spots 1 and 2 are the front, 3 and 4 the back. Each hero has one bonus for each: hover him to read them.' },   // O6 (§7): the first scripted line-breaker (Hook or Shove) in Wednesday's first fight; drag him back
  status: { form: 'pointer', rev: 1, group: 'you', title: 'Right now', body: "What's changing your game shows up here. Hover one to see what it does.", target: 'statusRl', side: 'below' },   // #430: the first time a real-life icon shows in the status row
  bagfull: { form: 'pointer', rev: 2, group: 'party', title: 'Bag full', body: 'Drag an item onto the fight, or hover it and press [T], to throw it away.', target: 'trash', side: 'left' },   // rev 2 (#257): the new ways out first (it was: salvage, sell in town, or drag it to the trash)
  // ---- later nights: New tonight at 20:00, then each thing at its first chance
  new_tue: { form: 'thought', weight: 'stop', rev: 3, group: 'night', title: 'Tuesday', body: "(Monday wiped me out. I'll get tired tonight. I can go to sleep from eleven, or push on till dawn.) / (And Jessie can hear me now. Every loud moment fills her Noise bar. Fill it, and she comes.) / (The whole party's keys are on tonight. And my Souls finally buy something in town.)", record: "(Jessie can hear me now. Every loud moment fills her Noise bar. Fill it, and she comes.)" },   // O6 (§7): Tuesday's idea is "she hears you": Noise, tiredness, the party's keys, the town's Forge, tree and Appraiser; tonight's goal follows as its own thought (target_tue: four pages would be too many)
  keys: { form: 'lesson', rev: 1, group: 'party', title: 'Their skills', thought: "(Hixx and the others have big moves too. Their keys are on tonight.)", body: '{keys}', key: '*', target: 'keysSkill', side: 'above', now: true, record: 'Each hero has his own keys: Dutch 1 2 3, Hixx Q W E, Hudzor A S D, Arkbishop Z X C.' },   // O6 (§7): Tuesday's first fight; any hero but Dutch
  heard: { form: 'thought', weight: 'pass', rev: 1, group: 'hiding', title: 'Noise', thought: "(That was loud. This bar is what she heard. Past the line, she comes.)", body: "(That was loud. This bar is what she heard. Past the line, she comes.)", target: 'noise', side: 'right', excel: true, record: "(The Noise bar is what she heard. Past the line, she comes. Quiet play drains it.)" },   // O6 (§7): a see step, Tuesday's first shout; `heard` stays the Noise teaching's one step (§9); the others became tooltips
  forge: { form: 'lesson', rev: 1, group: 'party', title: 'The Forge', thought: "(Spare gear is just weight. Souls are worth more.)", body: 'Break down what nobody wears. Click the Forge.', target: 'forge', side: 'below', record: 'The Forge breaks spare gear into Souls. Souls buy skills and buildings.' },   // O6 (§7): town, an item nobody needs in the bag
  tree: { form: 'lesson', rev: 1, group: 'party', title: 'Skill Tree', thought: "(I've got Souls to spend. That means new skills.)", body: 'Open the Skill Tree tab. Souls buy skills.', target: 'treeTab', side: 'left', record: 'Souls buy skills on the Skill Tree tab, and buildings in town.' },   // O6 (§7): was the `souls` Pointer (renamed); town, a skill you can buy
  appraiser: { form: 'lesson', rev: 1, group: 'party', title: 'The Appraiser', thought: "(This one's unidentified. I can't tell what it is.)", body: 'Find out what it is. Click the Appraiser.', target: 'appraiser', side: 'below', record: 'The Appraiser reveals an unidentified item. It costs gold.' },   // O6 (§7): town, an unidentified item in the bag
  target_tue: { form: 'thought', weight: 'stop', rev: 1, group: 'night', title: "Tonight's plan", body: '{target}', record: '(Each night: a floor to reach, no getting caught, and Jessie happy.)' },   // T7: Tuesday's goal, right after new_tue
  target_thu: { form: 'thought', weight: 'stop', rev: 1, group: 'night', title: "Tonight's plan", body: '{target}', record: '(Each night: a floor to reach, no getting caught, and Jessie happy.)' },   // T7 (my call): Thursday's three pages leave no room either
  lean1: { form: 'lesson', rev: 1, group: 'hiding', title: 'Lean in', thought: "(She's on the couch. Let me just check the coast is clear.)", body: 'Hold your door open to lean in.', target: 'door', side: 'right', record: 'Hold your door to peek outside. Scroll to open it wider, hold the right button to look closer.' },
  lean2: { form: 'lesson', rev: 1, group: 'hiding', title: 'Leaning in', body: 'Move the mouse to look around. Release the button to close the door.', target: 'slit', side: 'right', game: true },
  lean3: { form: 'lesson', rev: 1, group: 'hiding', title: "She's looking!", thought: "(If she catches me peeking, she'll come right over.)", body: "Quick, she's turning around. Let go of the button!", target: 'eye', side: 'right', urgent: true, game: true, record: "She's looking your way. Let go before the bar fills or she'll see you. The wider you open the door, the faster it fills." },
  headset: { form: 'lesson', rev: 1, group: 'hiding', title: 'Your headset', thought: "(The boys keep going on about the Zone.)", body: "Press [H] or click your head. In the Zone you loot more, but can't hear her.", key: 'H', target: 'head', side: 'right' },   // O6 (§7): Thursday, the start of the first run
  // T5 (3.3): talking to her is a sequence of only the steps this player needs right now, back to back, each banked on its own
  chatTab: { form: 'lesson', rev: 1, group: 'hiding', title: 'Talk to her', thought: "(She's coming to talk. She checks my screen first.)", body: "Press [Tab]: Excel first.", key: 'Tab', target: 'taskExcel', side: 'above', visit: true, urgent: true, record: 'When she comes to talk, Tab to Excel first.' },
  chatHs: { form: 'lesson', rev: 1, group: 'hiding', title: 'Headset off', thought: "(She can't talk to me with a headset on.)", body: 'Press [H] to take your headset off.', key: 'H', target: 'head', side: 'right', visit: true, excel: true, urgent: true },
  chat: { form: 'lesson', rev: 1, group: 'hiding', title: 'Answer her', thought: "(She's asking me things. How I answer matters.)", body: 'Pick a reply. How you answer moves her mood.', target: 'herChat', side: 'right', visit: true, excel: true, urgent: true },
  tired: { form: 'thought', weight: 'pass', rev: 2, group: 'night', title: 'Tired', body: "(I'm fading. Soon I'll start nodding off. Sleep is the only real fix.)", target: 'tired', side: 'left', excel: true, record: "(Tiredness climbs through the night. Past the line I nod off. Sleep is the fix.)" },   // O6 (§7): a see step at his first yawn; rings the Tiredness meter
  late: { form: 'thought', weight: 'pass', rev: 2, group: 'night', title: 'Past bedtime', body: "(Past one. Every hour I stay up now, I'll feel tomorrow. Dawn's at six.)", excel: true },
  new_wed: { form: 'thought', weight: 'stop', rev: 3, group: 'night', title: 'Wednesday', body: "(Jessie's coming to talk tonight, and to bring me snacks. I'll hide the game and answer her.) / (My phone's open now too. A sweet text goes a long way, and Excel pay buys her something nice.) / {target}", record: "(Jessie comes to talk and brings snacks. A sweet text goes a long way.)" },   // O6 (§7): "she comes for you": chat visits, snack runs, Goodwill, the Shop and Messages, front and back, the Auction House
  ring: { form: 'lesson', rev: 1, group: 'phone', title: 'Your phone', body: 'Someone wants you. Click the phone to answer.', target: 'phone', side: 'right', urgent: true, excel: true, record: 'The phone rings: click it to answer. Some calls pay.' },
  buzz: { form: 'pointer', rev: 1, group: 'phone', title: 'Your phone', body: 'Phone buzzed. Face down: silent.', target: 'phone', side: 'right', excel: true },
  text: { form: 'pointer', rev: 1, group: 'phone', title: 'Text her', thought: "(She just left. A text now keeps her away a while.)", body: 'Text her now. Her next visit waits longer, and her reply says where she is.', target: 'phone', side: 'right', excel: true },
  goodwill: { form: 'pointer', rev: 1, group: 'hiding', title: 'Goodwill', body: `(Goodwill! At ${T.GOODWILL_FORGIVE} it forgives one catch.)`, variants: [{ body: `({cause} pleased her. At ${T.GOODWILL_FORGIVE} Goodwill forgives one catch.)` }], target: 'goodwill', side: 'right', excel: true },   // O6 (§7): a see step, his thought
  raid: { form: 'pointer', rev: 1, group: 'phone', title: 'Raid night?', body: `${T.GOODWILL_RAID} Goodwill buys a quiet stretch: no visits for ${Math.round(T.RAID_CALM_SEC / 6) / 10} minutes.`, target: 'phone', side: 'right', excel: true },
  new_thu: { form: 'thought', weight: 'stop', rev: 3, group: 'night', title: 'Thursday', body: "(The boys want me in the Zone tonight. My headset helps, but I won't hear her coming.) / (The dog's figured out where I sit. He'll want me too.) / (And every run gets a little level of its own. A bonus till the run ends.)", record: "(My headset puts me in the Zone. The dog wants me too. Every run has a level of its own.)" },   // O6 (§7): "the Zone": the headset and Flow, the dog, run picks, the Halo Shard
  dog: { form: 'lesson', rev: 1, group: 'you', title: 'The dog', thought: "(He won't leave until I pet him.)", body: 'Stroke his head with the mouse. Gently.', target: 'dog', side: 'left', game: true, excel: true },
  fuel: { form: 'lesson', rev: 2, group: 'you', title: 'Goblin Fuel', thought: "(Goblin Fuel. A few rooms of going nuts. Then I pay for it.)", body: 'Press [G] to drink: a rush for the lit rooms. Then a crash.', key: 'G', target: 'drink', also: ['pips'], side: 'above', record: 'Press [G] to drink: a rush for a few rooms. Then a crash.' },   // F5 (#487, spec §6): early Tuesday in a fight, after the party's keys, before Tiredness rises (the first yawn as the fallback); the pips the rush covers are lit while it's up; its own window (the inspect window) opens as the step ends
  cans: { form: 'lesson', rev: 1, group: 'hiding', title: 'Hide cans', thought: "(She's bringing snacks. She worries when she sees the cans.)", body: 'Hide the cans: press [G].', key: 'G', target: 'drink', side: 'above', urgent: true, excel: true },
  battery: { form: 'pointer', rev: 1, group: 'phone', title: 'Battery', body: 'Calls and gadgets drain your phone. Charge it on its home screen.', target: 'phone', side: 'right', excel: true },
  call: { form: 'lesson', rev: 1, group: 'phone', title: 'The boys', body: 'Say no, nicely. A rude reply and they get louder.', target: 'phoneHand', side: 'right', game: true, excel: true },
  new_fri: { form: 'thought', weight: 'stop', rev: 3, group: 'night', title: 'Friday', body: "(Jessie goes to bed at midnight tonight. After that, every loud thing can wake her.) / {target}", record: "(Jessie goes to bed at midnight. After that, I keep it quiet.)" },   // O6 (§7): "the late night": her bed with the waking meter, selfies after midnight, Witching Hour (F5: Goblin Fuel and the cans moved to Tuesday and Wednesday)
  asleep: { form: 'thought', weight: 'stop', rev: 2, group: 'night', title: "She's asleep", body: "(She's out. Quiet now. If I get too loud, I'll wake her up.)" },   // T7: no arrow (the spec's → is on her waking bar, but the bar sits under the box itself, grid 8,292: flagged for Paweł, as `lie`'s)
  comebed: { form: 'pointer', rev: 3, group: 'hiding', title: 'Come to bed', body: "'Coming, babe' ends the night on her best morning.", target: 'coming', side: 'right', excel: true, visit: true },   // 0.261.0 (#368): a gold Pointer again, as before T7 (a passing thought never shows over a visit)
  witching: { form: 'thought', weight: 'pass', rev: 2, group: 'night', title: 'Witching Hour', body: "(The Witching Hour. The loot gets better now, but I'm burning through sleep fast.)", excel: true },
  grace: { form: 'thought', weight: 'pass', rev: 1, group: 'night', title: 'Nothing lost', body: "(We wiped. Nothing lost, though. We're still warming up.)" },   // T7 (new): a wipe before the Gaoler's first kill
  new_sat: { form: 'thought', weight: 'stop', rev: 3, group: 'night', title: 'Saturday', body: "(It's the weekend. Jessie's off work, and she wants some time with me.) / (Honestly? Me too. The raid can wait a minute when she comes by.) / {target}", record: "(The weekend. Jessie wants some time with me. Honestly? Me too.)" },   // O6 (§7): wording as built; rev 3 so a tester's old bank doesn't hide the new week's cuddle and lap
  target_sun: { form: 'thought', weight: 'stop', rev: 1, group: 'night', title: 'Sunday', body: "(Last night of the week. Floor {floor}, keep her happy, don't get caught. Let's finish strong!)", record: '(Last night of the week. Finish strong.)' },   // T7: Sunday's only page
  tease: { form: 'lesson', rev: 1, group: 'hiding', title: 'Look at her', thought: "(She's in the doorway. She wants me to look.)", body: `Point at her for ${T.TEASE_LOOK_SEC} s. It's never a catch.`, target: 'webcam', side: 'right', visit: true },
  quip: { form: 'pointer', rev: 1, group: 'hiding', title: 'She asked', body: 'Answer her. Under each reply: what it costs you.', target: 'herChat', side: 'right', visit: true, excel: true, record: 'When she asks, you can answer. Under each reply: what it costs you.' },   // her asides (0.228.0, her-asides §3): the first time one shows its pills
  lap: { form: 'lesson', rev: 1, group: 'hiding', title: 'On your lap', thought: "(She's on my lap. I can't stop looting.)", body: 'Keep playing and answer her, or she takes your mouse.', target: 'herChat', side: 'right', visit: true },
  cuddle: { form: 'lesson', rev: 1, group: 'hiding', title: 'A cuddle', thought: "(She wants a cuddle. The raid can wait a minute.)", body: 'Click Yes to go to her. The party fights alone.', target: 'herChat', side: 'right', visit: true, record: 'When she asks for a cuddle, say yes: you leave the desk and the party fights alone.' },   // O6 (§7): Saturday, the first cuddle visit
  auction: { form: 'lesson', rev: 1, group: 'party', title: 'Auction House', thought: "(Somebody out there will pay real money for this.)", body: 'List it for dollars. Click the Auction House.', target: 'auction', side: 'below', record: 'The Auction House lists an item for dollars. Dollars buy real things.' },   // O6 (§7): Wednesday, town, an identified item in the bag
  towel: { form: 'lesson', rev: 1, group: 'hiding', title: 'Bring it', thought: "(She's in the bath. She'd love her towel.)", body: `You leave the desk for ${T.TOWEL_AWAY_SEC} s. The party fights alone.`, target: 'ask', side: 'right', excel: true },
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
  helper: () => Object.values(HERO_NAME),   // K3 (#377): who lifts him
};

/** The night's stopping thought at 20:00 (week one), by the day's index (0 = Monday: `tonight`; Sunday: its goal alone). */
export const NEW_TONIGHT: Record<number, string> = { 1: 'new_tue', 2: 'new_wed', 3: 'new_thu', 4: 'new_fri', 5: 'new_sat', 6: 'target_sun' };
/** Tonight's goal, his words (T7, thoughts §4.1): the last page of the night's 20:00 thought, a deck that never repeats two nights
 *  in a row (by the day: Tue 1, Wed 2, Thu 0, Fri 1, Sat 2). */
export const TARGET_LINES = [
  "(Alright, floor {floor} tonight. If she doesn't catch me and she stays happy, that's a perfect night!)",
  "(Tonight's plan: dungeon floor {floor}. No getting caught, and keep Jessie smiling.)",
  "(Floor {floor}, a happy Jessie, and nobody the wiser. That's the dream.)",
];
/** The nights whose 20:00 thought already has three pages: tonight's goal follows as its own stopping thought. */
export const TARGET_AFTER: Record<number, string> = { 1: 'target_tue', 3: 'target_thu' };
export const targetLine = (day: number) => TARGET_LINES[((day % 7) % 3 + 3) % 3];
/** How to hide's picture tiles in the record (Hiding), each shown once its callout is banked. */
export const RECORD_TILES: [string, string][] = [['listen', 'listen'], ['steps', 'tab'], ['snack', 'answer'], ['headset', 'headset'], ['lean1', 'lean']];
