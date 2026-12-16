// The Vault, the boss floor's music (#246; tools/sfx/vault_music.py; docs/design/screen.md, Audio): what it plays and when.
// Rules only, no sound: the game state says which stems the party has earned (vaultWant), and the director turns that
// into timed commands on the audio clock (VaultDirector), which ui/vault.ts plays. Both run in the tests without a
// browser (test/vault.ts).
//
// A boss floor is a walk, a fight, a walk, a fight, a walk, then the boss. Three stems loop together, sample-aligned, from
// one start time (60 BPM, a bar is 4 s, 16 bars): A at the "boss waits below" map (at -6 dB), full at the stairs; B joins
// when the first fight is cleared, C when the second is. A stem that is not playing sits at gain 0 and keeps running, so
// a fade-in lands on the bar. When the boss's pack waits in the corridor (Judgment's own trigger, unchanged) the stems
// fade out on the next beat and the drop plays; Judgment starts 1.5 s after the drop.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { floorFights } from './curios';

export type Gains = [number, number, number];
/** off: no Vault. on: the stems in `gains` play. troll: the Abbot stands (Judgment as now): the Vault runs on silently.
 *  boss: the boss's pack waits (or he stands). */
export type VaultKind = 'off' | 'on' | 'troll' | 'boss';
export interface VaultWant { kind: VaultKind; gains: Gains }
const NONE: VaultWant = { kind: 'off', gains: [0, 0, 0] };

/** The stems the party has earned right now (null: no Vault): A at the map before a boss floor, A at the stairs, then
 *  one more stem for each fight cleared on the boss floor. Once the boss is down (battleIdx 3) the Crypt is back. */
export function vaultGains(): Gains | null {
  const n = S.g.night;
  if (!n || n.location !== 'dungeon' || n.phase === 'fallen' || n.fallen) return null;
  const nextBoss = (n.floor + 1) % T.CHECKPOINT_EVERY === 0;
  if (n.phase === 'mapChoice' && nextBoss) return [T.VAULT_MAP_A, 0, 0];   // "the boss waits below"
  if (n.phase === 'descend' && nextBoss) return [1, 0, 0];                 // the stairs down to him
  if (n.floor % T.CHECKPOINT_EVERY === 0 && n.battleIdx < floorFights() && n.phase !== 'mapChoice' && n.phase !== 'descend' && !n.enemies.some(e => e.boss))   // the boss floor itself (a Treasure Vault's battleIdx is already 3); the boss's pack in the corridor, standing or fallen, ends the Vault
    return [1, n.battleIdx >= 1 ? 1 : 0, n.battleIdx >= 2 ? 1 : 0];
  return null;
}

/** What the Vault should be doing now. A boss or the Abbot standing is Judgment's, as before (#159). */
export function vaultWant(): VaultWant {
  const g = S.g, n = g.night;
  if (g.screen !== 'night' || !n || n.location !== 'dungeon') return NONE;
  if (n.enemies.some(e => e.hp > 0 && e.boss)) return { kind: 'boss', gains: [1, 1, 1] };
  const gains = vaultGains();
  if (n.enemies.some(e => e.hp > 0 && e.defId === 'troll')) return { kind: 'troll', gains: gains ?? [0, 0, 0] };
  return gains ? { kind: 'on', gains } : NONE;
}

/** A command for ui/vault.ts, in seconds on the audio clock. */
export type VaultCmd =
  | { op: 'start'; at: number; gains: Gains; sec: number }                       // all stems start together at loop position 0, fading in over sec
  | { op: 'stem'; i: number; at: number; from: number; to: number; sec: number }   // stem i ramps from..to over sec, from `at`
  | { op: 'group'; at: number; to: 0 | 1; sec: number }                          // the whole Vault fades (the Abbot), the stems running on
  | { op: 'cut'; at: number; sec: number }                                       // the stems fade out (and are done)
  | { op: 'drop'; at: number }                                                   // the one-shot starts
  | { op: 'stop'; at: number; sec: number };                                     // the Vault fades out and is done

const EPS = 0.004;   // a line we are within this of counts as passed: nothing is scheduled into the past

export class VaultDirector {
  phase: 'off' | 'on' | 'dropped' = 'off';
  t0 = 0;                                  // audio-clock time of loop position 0
  gains: Gains = [0, 0, 0];                // where each stem is going (a ramp may still be on its way)
  silent = false;                          // the Abbot: the group is faded out, the stems run on
  dropAt = -1; judgmentAt = -1;

  /** The loop position (seconds, 0 to 64) at audio time `t`. */
  pos(t: number) { const L = T.VAULT_LOOP_SEC; return (((t - this.t0) % L) + L) % L; }
  /** The next beat (unit 1) or bar (unit 4) line after `now`, in audio time. */
  next(now: number, unit: number) { return this.t0 + Math.max(0, Math.ceil((now - this.t0 + EPS) / unit)) * unit; }
  /** Judgment's start while the drop is on its way (-1: not waiting for one). */
  judgment() { return this.phase === 'dropped' ? this.judgmentAt : -1; }

  private reset() { this.phase = 'off'; this.gains = [0, 0, 0]; this.silent = false; this.dropAt = -1; this.judgmentAt = -1; }

  update(now: number, w: VaultWant): VaultCmd[] {
    const out: VaultCmd[] = [];
    if (this.phase === 'off') {
      if (w.kind !== 'on') return out;
      const at = now + T.VAULT_LEAD_SEC;
      this.t0 = at; this.gains = [...w.gains]; this.silent = false; this.phase = 'on';
      out.push({ op: 'start', at, gains: [...w.gains], sec: T.VAULT_IN_SEC });
      return out;
    }
    if (this.phase === 'dropped') { if (w.kind !== 'boss') this.reset(); return out; }   // the boss is down (or the party gone): the drop rings out on its own
    // on
    if (w.kind === 'off') { out.push({ op: 'stop', at: now, sec: T.MUSIC_FADE_SEC }); this.reset(); return out; }
    if (w.kind === 'boss') {
      const at = this.next(now, T.VAULT_BEAT_SEC);   // on the Vault's next beat
      out.push({ op: 'cut', at, sec: T.VAULT_CUT_SEC }, { op: 'drop', at });
      this.dropAt = at; this.judgmentAt = at + T.VAULT_JUDGMENT_AFTER_SEC; this.phase = 'dropped';
      return out;
    }
    if (w.kind === 'troll') { if (!this.silent) { this.silent = true; out.push({ op: 'group', at: now, to: 0, sec: T.VAULT_IN_SEC }); } return out; }
    if (this.silent) { this.silent = false; out.push({ op: 'group', at: now, to: 1, sec: T.VAULT_IN_SEC }); }   // the Abbot is down: the Vault resumes at its current stems
    for (let i = 0; i < 3; i++) if (w.gains[i] > this.gains[i] + 1e-9) {   // a stem earned: one bar, from the next bar line
      out.push({ op: 'stem', i, at: this.next(now, T.VAULT_BAR_SEC), from: this.gains[i], to: w.gains[i], sec: T.VAULT_STEM_SEC });
      this.gains[i] = w.gains[i];
    }
    return out;
  }
}
