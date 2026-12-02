// The Vault's sound (#246): plays what systems/vaultmusic.ts's director commands. Three stems start together from one
// time and loop together; a stem that is not playing sits at gain 0 and keeps running, so a fade-in lands on the bar.
// The drop is a one-shot through the same output, level and mute as the stems (the tray's speaker, Excel in front and
// the pause silence both). Your own files in src/assets/sfx/own/ replace the baked ones: three stems (aoj_vault_a,
// _b, _c) layer as baked; one file (aoj_vault.mp3) plays whole from the stairs, no layering; aoj_vault_drop.mp3 is the drop.
import { T } from '../config/tuning';
import { MIX } from '../data/sounds';
import { VaultDirector, type VaultCmd, type VaultWant, type Gains } from '../systems/vaultmusic';
import { audioKit, cueBuffer, cueLoopAt, cueOnset, hasOwn } from './audio';

const STEMS = ['aoj_vault_a', 'aoj_vault_b', 'aoj_vault_c'];
const dir = new VaultDirector();

interface Run {
  cues: string[]; srcs: AudioBufferSourceNode[]; stemG: GainNode[]; group: GainNode; out: GainNode;
  t0: number; level: number; endAt: number;   // endAt: when the drop has rung out (the run's output is needed until then)
}
let runs: Run[] = [];
let cur: Run | null = null;
/** For the tests: every command that was played, with its audio time and the loop position it landed on. */
export const vaultLog: { op: string; at: number; pos: number; i?: number; from?: number; to?: number; sec?: number }[] = [];

/** One file of yours in own/ named aoj_vault, and none of the stems: it plays whole, from the stairs (no map, no layers). */
export const vaultSingle = () => hasOwn('aoj_vault') && !STEMS.some(hasOwn);
const stemCues = () => (vaultSingle() ? ['aoj_vault'] : STEMS);

/** What the game's wish becomes with these files: a single file of yours starts at the stairs, not the map; and nothing
 *  starts before the stems have decoded (the Crypt plays on, the next frame tries again). */
export function vaultAdjust(w: VaultWant): VaultWant {
  const off: VaultWant = { kind: 'off', gains: [0, 0, 0] };
  if (w.kind === 'on' && vaultSingle() && w.gains[0] < 1) return off;
  if (w.kind === 'on' && dir.phase === 'off' && !stemCues().every(c => cueBuffer(c) && cueLoopAt(c))) return off;
  return w;
}

/** Every frame. `want`: the game's wish (systems/vaultmusic.ts); `level`: 0 (paused, muted) to 1 (a fight steps it back).
 *  Returns when Judgment is to start (audio time) while the drop is on its way, else -1. */
export function updateVault(w: VaultWant, level: number): number {
  const kit = audioKit();
  if (!kit) return -1;
  const { ctx } = kit, now = ctx.currentTime;
  const cues = stemCues();
  for (const c of dir.update(now, w)) play(kit, c, cues, level);
  runs = runs.filter(r => r.endAt > now || r === cur);
  const v = MIX.aoj_vault * level;
  for (const r of runs) if (Math.abs(r.level - level) > 0.01) { r.level = level; r.out.gain.setTargetAtTime(v, now, 0.15); }
  return dir.judgment();
}

function play(kit: { ctx: AudioContext; dest: AudioNode }, c: VaultCmd, cues: string[], level: number) {
  const { ctx, dest } = kit;
  vaultLog.push({ op: c.op, at: c.at, pos: dir.pos(c.at), ...('i' in c ? { i: c.i, from: c.from, to: c.to } : {}), ...('sec' in c ? { sec: c.sec } : {}) });
  if (vaultLog.length > 200) vaultLog.shift();
  if (c.op === 'start') {
    const out = ctx.createGain(); out.gain.value = MIX.aoj_vault * level; out.connect(dest);
    const group = ctx.createGain(); group.gain.setValueAtTime(0, ctx.currentTime); group.gain.setValueAtTime(0, c.at); group.gain.linearRampToValueAtTime(1, c.at + c.sec); group.connect(out);
    const srcs: AudioBufferSourceNode[] = [], stemG: GainNode[] = [];
    cues.forEach((cue, i) => {
      const b = cueBuffer(cue)!, [ls, le] = cueLoopAt(cue)!;
      const g = ctx.createGain(); g.gain.value = c.gains[i]; g.connect(group);
      const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = ls; s.loopEnd = le; s.connect(g);
      s.start(c.at, ls);   // one start time for all of them: they never drift
      srcs.push(s); stemG.push(g);
    });
    cur = { cues, srcs, stemG, group, out, t0: c.at, level, endAt: 0 };
    runs.push(cur);
    return;
  }
  const r = cur; if (!r) return;
  if (c.op === 'stem') {
    const g = r.stemG[c.i]; if (!g) return;
    g.gain.cancelScheduledValues(c.at); g.gain.setValueAtTime(c.from, c.at); g.gain.linearRampToValueAtTime(c.to, c.at + c.sec);
  } else if (c.op === 'group') {
    const now = ctx.currentTime, g = r.group.gain;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(c.to, now + c.sec);
  } else if (c.op === 'cut' || c.op === 'stop') {
    const g = r.group.gain, from = Math.max(c.at, ctx.currentTime);
    g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(g.value, ctx.currentTime); g.setValueAtTime(g.value, from); g.linearRampToValueAtTime(0, from + c.sec);
    r.srcs.forEach(s => s.stop(from + c.sec + 0.05));
    if (c.op === 'stop') r.endAt = from + c.sec + 0.1;
    if (c.op === 'stop') cur = null;
  } else if (c.op === 'drop') {
    const b = cueBuffer('aoj_vault_drop');
    if (b) {
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(r.out);
      s.start(c.at, cueOnset('aoj_vault_drop'));   // skip the encoder's silence: the first sound lands on the beat
      r.endAt = c.at + b.duration + 0.1;
    }
    cur = null;   // this run is done with the stems; the output stays until the drop has rung out
  }
}

/** For the tests: the Vault's state. */
export const vaultNow = () => ({ now: audioKit()?.ctx.currentTime ?? -1, outGain: runs.length ? runs[runs.length - 1].out.gain.value : -1, groupGain: cur ? cur.group.gain.value : -1, phase: dir.phase, t0: dir.t0, gains: [...dir.gains] as Gains, silent: dir.silent, dropAt: dir.dropAt, judgmentAt: dir.judgmentAt, runs: runs.length, running: !!cur });
export const vaultPos = () => { const k = audioKit(); return k ? dir.pos(k.ctx.currentTime) : -1; };
