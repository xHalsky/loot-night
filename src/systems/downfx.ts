// A hero down, made unmistakable (#235; docs/design/dungeon.md, "Downed and wipe"). Paweł's playtests: a downed
// hero's group on the skill bar read as a skill on cooldown or blocked, so he pressed dead Hixx's skills; he watches the
// cooldowns, not the battlefield, so he missed the death; and every hero fell to the same toll, which Excel muted.
// Now each death is an event: his own cry, his group on the bar breaking (render/page/downed.js), the taskbar blinking
// once. A dead skill pressed answers (a shake, a dull knock, his card); a revive lights the group again with a chime.
// Nothing here touches the fight: it reads the heroes' state and writes only their dfx (the view's), so sims don't move.
import { T } from '../config/tuning';
import { S, type Hero } from '../core/state';
import { sfx } from '../ui/audio';
import { blinkOnce } from '../ui/attention';

const F = () => T.DOWN_FX;
const REST = 99;   // a death's age that is long past: the fall done, the body lying (D1)
/** Paweł's two calls (#235), off until he says so: the tombstone look (b) and the cry through Excel (a). The tests
 *  and the review stills turn them on through __lnDown. */
export const DOWN_LOOK = { tomb: T.DOWN_TOMB_LOOK, excel: T.DOWN_CRY_IN_EXCEL };

const fx = (h: Hero) => (h.dfx ??= { fell: null, begun: false, rise: null, deny: null, key: false });

/** He went down (battle.ts hurtHero). Deaths together are DOWN_FX.stagger apart: his waits its turn behind the last. */
export function heroFell(h: Hero) {
  const others = S.g.heroes.filter(x => x !== h && x.dfx?.fell != null && x.dfx.fell < F().stagger);
  const latest = others.length ? Math.min(...others.map(x => x.dfx!.fell!)) : null;   // the one that began last
  const d = fx(h);
  d.fell = latest == null ? 0 : Math.min(0, latest - F().stagger); d.begun = false; d.rise = null; d.deny = null;
  if (d.fell >= 0) begin(h);
}
function begin(h: Hero) {
  h.dfx!.begun = true;
  sfx.cry(h.id, DOWN_LOOK.excel);   // his cry, from the death's first frame
  blinkOnce();                      // the taskbar, once, wherever you are looking (Excel too)
}
/** A dead skill of his pressed (battle.ts queueAbility): no cast; the group shakes, a dull knock, by a key his card. */
export function deadPressed(h: Hero, byKey: boolean) {
  const d = fx(h); d.deny = 0; d.key = byKey;
  sfx.downTick();
}

/** Every step of the night (the night's clock: Esc holds it). */
export function updateDownFx(dt: number) {
  let lit = 0;
  for (const h of S.g.heroes) {
    const d = h.dfx ?? (h.downed ? fx(h) : null); if (!d) continue;
    if (d.deny != null) { d.deny += dt; if (d.deny > Math.max(F().tip, 4 * F().shake)) d.deny = null; }
    if (d.fell != null) {
      if (!h.downed) { d.fell = null; d.begun = false; d.rise = 0; d.deny = null; sfx.relight(lit++); continue; }   // back on his feet: the group lights again
      d.fell += dt;
      if (!d.begun && d.fell >= 0) { if (S.g.night?.fallen) d.begun = true; else begin(h); }   // a wipe: the dirge takes over from the cries still waiting
    } else if (h.downed) { d.fell = REST; d.begun = true; }   // down without a death we saw (a reload, a test): at rest (lying: past every fall)
    if (d.rise != null) { d.rise += dt; if (d.rise >= F().rise) d.rise = null; }
  }
}
