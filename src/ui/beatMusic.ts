// The drop beat's music (E4, #537; tools/sfx/eclipse_music.py): two stems of one length, the Eclipse's choir and her slow song, started on
// one audio time and looped at one point, so they can never drift. The one he is on swells, the other sinks. Your own files
// (src/assets/sfx/own/ecl_choir.mp3, ecl_song.mp3) replace them: the same length each.
import { T } from '../config/tuning';
import { MIX } from '../data/sounds';
import { audioKit, cueBuffer, cueLoopAt } from './audio';

const CUES = ['ecl_choir', 'ecl_song'] as const;
let run: { srcs: AudioBufferSourceNode[]; g: GainNode[]; out: GainNode; t0: number; to: number[] } | null = null;
export const beatMusicOn = () => !!run;
/** For the tests: the start, each stem's gain now and its aim, its loop. */
export const beatMusicNow = () => run && { t0: run.t0, gains: run.g.map(g => g.gain.value), to: run.to, loops: run.srcs.map(s => [s.loopStart, s.loopEnd, s.buffer!.sampleRate]) };

/** Every frame. want: null (none), 'game' (his eyes on the game), 'her', 'both' (the event picture). level 0 while paused or muted. */
export function beatMusic(want: 'game' | 'her' | 'both' | null, level: number) {
  const kit = audioKit(); if (!kit) return;
  const { ctx, dest } = kit, now = ctx.currentTime;
  if (!want) {
    if (run) { const r = run; run = null; r.out.gain.cancelScheduledValues(now); r.out.gain.setTargetAtTime(0, now, 0.4); r.srcs.forEach(s => s.stop(now + 2)); }
    return;
  }
  if (!run) {
    if (!CUES.every(c => cueBuffer(c) && cueLoopAt(c))) return;   // not decoded yet: the next frame tries again
    const t0 = now + 0.03, ls = Math.min(...CUES.map(c => cueLoopAt(c)![0])), len = Math.min(...CUES.map(c => cueLoopAt(c)![1] - cueLoopAt(c)![0]));   // one loop point for both
    const out = ctx.createGain(); out.gain.value = 0; out.connect(dest);
    const g = CUES.map(() => { const x = ctx.createGain(); x.gain.value = T.BEAT_DUCK; x.connect(out); return x; });
    const srcs = CUES.map((c, i) => { const s = ctx.createBufferSource(); s.buffer = cueBuffer(c)!; s.loop = true; s.loopStart = ls; s.loopEnd = ls + len; s.connect(g[i]); s.start(t0, ls); return s; });
    run = { srcs, g, out, t0, to: [T.BEAT_DUCK, T.BEAT_DUCK] };
  }
  const to = [want === 'her' ? T.BEAT_DUCK : 1, want === 'game' ? T.BEAT_DUCK : 1], tc = T.BEAT_SWELL_SEC / 3;
  to.forEach((v, i) => { if (run!.to[i] !== v) { run!.to[i] = v; run!.g[i].gain.setTargetAtTime(v, now, tc); } });
  run.out.gain.setTargetAtTime(level * (MIX.ecl_beat ?? 0.4), now, 0.12);
}
