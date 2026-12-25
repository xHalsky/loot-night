// The clasp on the screen (claude/loot-night-clasp.md, #631): v for PK.clasp. The rules are systems/clasp.ts and, for when she comes and what ends it, systems/desktease.ts.
import { T } from '../config/tuning';
import { CLASP_AT, CLASP_BAND, CLASP_GOLD } from '../data/clasp';
import { claspNow } from '../systems/clasp';
import { teaseNow } from '../systems/desktease';
import { stillImage } from './stillArt';
export function claspView() {
  const c = claspNow(); if (!c) return null; const free = c.mode === 'play' && !c.grab && c.fake <= 0 && c.t > 0.7;
  return { c, art: (k: string) => stillImage('clasp_' + k), band: CLASP_BAND, at: CLASP_AT, gold: free && (c.idle > 0.8 || c.fails < 2) ? CLASP_GOLD.play : c.mode === 'lace' && c.t > 1.1 && !c.grab ? CLASP_GOLD.lace : '', hint: free && c.idle > 0.8, typed: Math.floor(c.ls * T.PROLOGUE_CPS),
    fadeIn: Math.max(0, 1 - (teaseNow()?.t ?? 9) / T.TEASE_STEP_SEC), ring: T.RUB_RING_PX };
}
