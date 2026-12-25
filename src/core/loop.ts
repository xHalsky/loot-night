import { bedOn } from '../systems/bedLadder';
import { updateLifeTexts } from '../systems/lifetexts';
import { updateDownFx } from '../systems/downfx';
import { updateStills } from '../systems/stills';
import { updateCliff } from '../systems/cliff';
import { updateFallen } from '../systems/fallen';
import { updatePeek } from '../systems/peek';
import { updateLean } from '../systems/lean';
import { updateSwitch } from '../systems/excel';
import { updateLap } from '../systems/lap';
import { updateDog } from '../systems/pets';
import { S } from './state';
import { updateMeters } from '../systems/meters';
import { updateVisits } from '../systems/visits';
import { updatePre } from '../systems/preemptive';
import { updateCurioTimers } from '../systems/curios';
import { updateInterrupts } from '../systems/interrupts';
import { updateHome } from '../systems/home';
import { updateRealLife } from '../systems/reallife';
import { updateCuddle } from '../systems/cuddle';
import { updateQ4 } from '../systems/q4';
import { updateDungeon } from '../systems/dungeon';
import { picksHold, updatePicks, updateLoudChecks } from '../systems/picks';
import { updateGate } from '../systems/gate';
import { updateTownPortal } from '../systems/townportal';
import { updateDrops } from '../systems/loot';
import { updateGold } from '../systems/gold';
import { checkNightEnd } from '../systems/night';
import { updateHim } from '../systems/him';
import { updateTips } from '../systems/tips';
import { updateTutorial, tutScale, tutHolds } from '../systems/tutorial';
import { updatePacing } from '../systems/pacing';
import { updateLogWatch } from '../systems/plogwatch';
import { plogTick } from '../systems/plog';
import { updateBoys } from '../systems/boys';
import { updateBubbles } from '../ui/partyBubbles';
import '../systems/away';   // the away texts hook themselves into the party engine (#251)
import { updateTexts } from '../systems/texts';
import { updateLaunch } from '../systems/launch';
import { updateTurn, turnScale } from '../systems/turn';
import { updateBeat, beatScale } from '../systems/beat';
import { updateDeskTease, teaseOn } from '../systems/desktease';
import { updateRub } from '../systems/massage';
import { updateTowel, withHer } from '../systems/towel';
import { hands } from '../hands/index';
import { updateRubWeek } from '../systems/massageweek';
import { updateTowelWeek } from '../systems/towelweek';
import { updateBedNight } from '../systems/bedNight';
import { updateAutosave } from '../systems/save';
import { caughtHolds } from '../systems/caughtShot';
import { updateFlee, fleeHold } from '../systems/flee';
import { timeStands } from '../systems/standstill';

const STEP = 1 / 60;

/** One fixed step of the game, systems see docs/design/tech.md. */
export function step(dt: number) {
  const g = S.g;
  if (g.screen === 'cliff') { updateCliff(dt); return; }   // the week-one cliffhanger (#312), on its own clock
  if (g.screen !== 'night' || g.paused || g.howto || !g.night || tutHolds() || caughtHolds()) return;   // a stopping thought holds the night (#194, T7), and so do her caught picture and the plug's scene
  if (!g.realLifeOff && !withHer() && !timeStands()) updateDeskTease(dt);   // she is at his desk (#602)
  updateRub(dt);   // he is with her (#621)
  updateTowel(dt);   // ...or brings her the towel (#629)
  hands?.update(dt);   // ...or whatever the dev panel started (#634)
  const home = !g.realLifeOff, life = home && !teaseOn() && !withHer();   // debug (#52, 1.1): real life off, nobody is home; while she is at his desk the rest of the flat holds
  updateMeters(dt);      // clocks, flow, mood, noise, busy, buffs
  updatePre(dt);
  updateFlee(dt);   // Flee (#454): its window's clock, the run-off
  if (!picksHold() && !fleeHold()) updateCurioTimers(dt);   // party buffs, the mage's sulk (held with the RPG under the run picks' cards)
  updateBoys(dt);   // the boys' chat between the calls (#109)
  updateBubbles(dt);   // the party's bubbles in the dungeon (#249)
  updateTexts(dt);     // the texts over the lying phone (#250)
  updateBeat(dt);   // the Eclipse's drop beat (E4, #537)
  const runs = life && !timeStands();   // while he looks at the town nothing of real life starts (#644)
  if (runs) updateBedNight();   // her text after a night in time (#626)
  if (runs) updateTowelWeek();   // the towel's bath before the Eclipse (#630)
  if (runs) updateRubWeek();   // Tuesday, she calls him to the bedroom (#623)
  if (life) { updateVisits(dt); updatePeek(dt); updateLean(dt); }   // lean in (#77)
  if (runs) updateLifeTexts();   // her life texts (J5)
  if (runs) updateLoudChecks();   // run picks' loud cards (RP3): her check once she can
  updateHim(dt);
  updateTips(dt);
  if (life) updateLap(dt);
  if (life && !timeStands()) updateDog(dt);
  const busyWithHer = !!g.night.lap || g.night.game?.kind === 'cuddle';
  if (home) updateRealLife();   // one demand at a time (#54, 3.2): the gap restarts while anything asks for you
  if (life && !busyWithHer && !timeStands()) updateInterrupts(dt);   // her time (or nobody home): the phone waits
  if (life) updateHome(dt);   // the battery, the devices, the bubble tea doorbell (#57)
  updateCuddle(dt);
  updateSwitch(dt);
  updateQ4(dt);        // Q4: the toys' animations, Hustle, the macros all night (#55)
  updateTownPortal(dt); // the town portal's teleport home (#309)
  updateGate(dt);       // the cathedral's doors opening in town (#210)
  updatePicks();   // run picks: the cards close if the battle area goes
  const rpg = !picksHold() && !fleeHold();   // Flee (#454): its window and the run-off hold the RPG too   // run picks: while the cards are up the RPG holds; real life runs on
  if (rpg) updateDungeon(dt);     // walking, battle, loot
  if (rpg) updateFallen(dt);     // a wipe (#234, #256): the hold, then back to town or the Gaoler's scene
  if (rpg) updateStills(dt);     // a still (#256, 6.6), the Gaoler's last words
  updateTurn(dt);       // the first Monday's allowance and turn (#272)
  if (rpg) updateDownFx(dt);     // a hero's death and return on the skill bar, his cry (#235)
  if (rpg && !teaseOn()) updateDrops(dt);   // under a desk tease the drops wait on the floor: he can't see them (#602)
  if (rpg) updateGold(dt);   // #219
  updatePacing(dt);
  updateLogWatch(dt);   // the playtest log (#275)
  checkNightEnd();
}

export function startLoop(render: () => void) {
  let last = performance.now();
  let acc = 0;
  const frame = (now: number) => {
    const real = Math.min(0.25, (now - last) / 1000);
    updateTutorial(real);   // the tutorial (#194): real seconds
    updateLaunch(real);   // the first Monday's launch (#127): its own clock, real seconds
    updateAutosave(real); plogTick(real);   // the town's changes, saved as they happen (#244)
    acc += real * S.g.timeScale * Math.min(tutScale(), turnScale(), beatScale());   // a Lesson makes the game crawl (#194)
    last = now;
    if (bedOn()) acc = 0;   // in bed with her (#625): whatever is under it waits
    while (acc >= STEP) { step(STEP); acc -= STEP; }
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
