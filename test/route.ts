// Monday's route set-ups (O5, #461; claude/loot-night-onboarding-route.md section 6): the first drop is placed (an upgrade for Dutch, the first
// kill of the night, Monday only, once), the first lean's tell is a lesson (she turns back, never sees him), the step words are the spec's.
// npx tsx test/route.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type Enemy } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { dropFromKill, packHoldStart } from '../src/systems/loot';
import { upgradesHero } from '../src/systems/boys';
import { TUT } from '../src/data/tutorial';
import { stepKind } from '../src/systems/tutorial';
import { updateLean } from '../src/systems/lean';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const night = (day: number) => { S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; const n = N(); n.location = 'dungeon'; return n; };
const foe = (): Enemy => ({ slot: 0, boss: false, elite: false } as unknown as Enemy);

// the placed drop (P1, #525: the first pack holds it to its last kill; test/firstpack.ts plays the pack; here: who is eligible)
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const n = night(0); n.floorLoot = []; n.floor = 1;
  packHoldStart(1, false);
  ok(!!n.packHold, `Monday, the first pack (try ${seed}): it holds its drops`);
  const e = foe();
  dropFromKill(e, 'hold');   // the first kill of a pack with others still standing: the item is generated and held, nothing on the floor
  const dutch = S.g.heroes.find(h => h.id === 'knight')!, it = n.packHold!.item;
  ok(n.floorLoot.length === 0 && n.placed === true && !!it && upgradesHero(dutch, it), `the first kill (try ${seed}): an item that upgrades Dutch is held, nothing lands`);
  packHoldStart(1, false); ok(n.packHold!.item === it, `the placing happens once (try ${seed})`);
}
{ const n = night(1); packHoldStart(1, false); ok(!n.packHold, 'Tuesday: nothing is held'); }
{ const n = night(0); packHoldStart(5, false); ok(!n.packHold, 'Monday, floor 5 (past the first floors): nothing is held'); }
{ const n = night(0); packHoldStart(1, true); ok(!n.packHold, 'a boss fight never holds'); }

// the safe tell: the first lean's tell ends with her turning back, never seeing him; the next glance is real
{
  const n = night(0); S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'lean:first');
  const a = n.apt; a.activity = 'tv'; a.room = 'living'; a.moving = 0; a.asleep = false; n.visit.stage = 'idle';
  n.peeking = true; for (let i = 0; i < 60 && !n.lean; i++) updateLean(0.1);
  ok(!!n.lean && n.lean.scripted === true && n.lean.safe > 0, 'the first lean: scripted, with a safe stretch before her tell');
  const l = n.lean!; let seen: string[] = [];
  for (let i = 0; i < 4000 && n.lean; i++) { updateLean(0.05); const lk = n.lean?.look; if (lk && seen[seen.length - 1] !== lk) seen.push(lk); if (seen.length >= 3) break; }
  ok(seen[0] === 'busy' || seen[0] === 'tell', 'she looks away, then her tell comes');
  ok(seen.includes('tell') && !(seen.indexOf('tell') + 1 < seen.length && seen[seen.indexOf('tell') + 1] === 'sees'), `the first tell is never followed by her seeing him (${seen.join(' > ')})`);
  ok(!!n.lean && l.bar === 0 && l.scripted === false, 'the red bar never moved; the script is used up');
}
{
  const n = night(0); S.g.tipsSeen = S.g.tipsSeen.filter(k => k !== 'lean:first'); S.g.tipsSeen.push('lean:first');
  const a = n.apt; a.activity = 'tv'; a.room = 'living'; a.moving = 0; a.asleep = false; n.visit.stage = 'idle';
  n.peeking = true; for (let i = 0; i < 60 && !n.lean; i++) updateLean(0.1);
  ok(!!n.lean && !n.lean.scripted, 'a later lean is not scripted');
}

// the words: the spec's, with Paweł's text pass (0.369.0, claude/loot-night-text-pass-1220.md), the lengths its box takes
const words: Record<string, string> = {
  portal: 'Click the cathedral to enter the dungeon.',
  loot: 'Click the dropped loot, or press [Space], to pick the closest one.',
  path: 'Pick where the party goes next. Hover a card to read it.',
  home: 'Go home through the portal. What you bring home is banked: safe for good.',
  merchant: "Sell items you don't need. Click the Merchant.",
  cover: 'Type anything into the cell. Each cell filled pays you money.',
  back: 'Press [Tab] to switch back to the game. Press [Tab] again to switch back to Excel.',
  steps: 'Press [Tab] to switch to Excel. Quick!',
  clear: 'Press [Tab] to get back to the game.',
  lean1: 'Hold your door open to lean in.',
  lean2: 'Move the mouse to look around. Release the button to close the door.',
  lean3: "Quick, she's turning around. Let go of the button!",
  phone: 'Your phone buzzed. Click it to pick it up.',
};
for (const [id, w] of Object.entries(words)) ok(TUT[id].body === w, `${id}: the gold line is the spec's`);
ok(TUT.gear.variants![0].body === '{hero} can wear this. Right-click it to put it on.', 'gear: the spec\'s line');
ok(TUT.skills.body === "Press [1] to use Dutch's skill." && /The party fights on its own/.test(TUT.skills.thought!), 'skills: thought and gold line');
ok(TUT.steps.thought === "(She's coming!)" && TUT.home.thought === "(Got some good drops in the bag. I'd hate to lose it.)", 'steps and home: their thoughts');
ok(TUT.lean1.thought === "(She's on the couch. Let me just check the coast is clear.)", 'lean1: its thought');
ok(TUT.bed.body === "(She went to bed without me. I'm a terrible boyfriend.)" && TUT.selfie.body === "(She's way too cute. I should go to bed. Anyway, the dungeon won't clear itself.)", 'bed and selfie: the story pages');

// Monday's list: 20 steps, 4 of them stories
const monday = ['tonight', 'portal', 'skills', 'loot', 'gear', 'path', 'home', 'merchant', 'lie', 'cover', 'back', 'steps', 'clear', 'listen', 'lean1', 'lean2', 'lean3', 'bed', 'phone', 'selfie'];
ok(monday.every(id => stepKind(id) !== null), 'every Monday step is a live step');
ok(monday.length === 20 && monday.filter(id => stepKind(id) === 'story').length === 4, 'Monday in numbers: 20 steps, 4 of them story pages');
ok(stepKind('listen') === 'see' && ['portal', 'skills', 'loot', 'gear', 'path', 'home', 'merchant', 'cover', 'back', 'steps', 'clear', 'lean1', 'lean2', 'lean3', 'phone'].every(id => stepKind(id) === 'do'), 'one see step, fifteen do steps');
ok(stepKind('sleep') === 'see' && !!TUT.sleep, 'sleep is Tuesday\'s see step now (no Monday thought)');
console.log(fail ? `${fail} FAILED` : 'PASS'); process.exit(fail ? 1 : 0);
