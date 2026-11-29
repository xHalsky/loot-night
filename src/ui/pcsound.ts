// The PC's own system sounds (#189): clean tones from its sound card, not Age of Judgment's console chain, so they are
// heard while Excel is in front (which mutes the game, #164) and the headset doesn't muffle them. Original sounds in the
// Windows 98 spirit (no Microsoft recording). For now: the game's loot hold calling you back (systems/lootcues.ts).
import { q4Out } from './audio';

type Tone = { f: number; dur: number; at?: number; vol: number; type?: OscillatorType; to?: number; atk?: number };
function tone(o: Tone) {
  const a = q4Out(); if (!a) return;
  const { ctx, dest } = a, t = ctx.currentTime + (o.at ?? 0), g = ctx.createGain(), os = ctx.createOscillator();
  os.type = o.type ?? 'sine'; os.frequency.setValueAtTime(o.f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + (o.atk ?? 0.006)); g.gain.exponentialRampToValueAtTime(0.0006, t + o.dur);
  os.connect(g); g.connect(dest); os.start(t); os.stop(t + o.dur + 0.02);
}
function click(vol: number, lp = 2600, at = 0) {
  const a = q4Out(); if (!a) return;
  const { ctx, dest } = a, t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * 0.02), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.003));
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(dest); s.start(t);
}
export const pcSound = {
  /** The tutorial's one chime (#194): two soft notes, a fourth up, clean and round, the same every time. Not the
   *  console chain (the game's), not a Windows-style bell (the PC's own wants, above): the game's own voice. */
  tutorial() {
    tone({ f: 659.3, dur: 0.34, vol: 0.045, atk: 0.02 }); tone({ f: 1318.5, dur: 0.18, vol: 0.006, atk: 0.02 });
    tone({ f: 880, dur: 0.5, at: 0.14, vol: 0.05, atk: 0.02 }); tone({ f: 1760, dur: 0.22, at: 0.14, vol: 0.006, atk: 0.02 });
  },
  /** A window wants you: two soft bell tones up, a little shimmer on the second. */
  want() {
    tone({ f: 880, dur: 0.16, vol: 0.05, type: 'triangle' }); tone({ f: 1760, dur: 0.1, vol: 0.012 });
    tone({ f: 1318.5, dur: 0.32, at: 0.11, vol: 0.055, type: 'triangle' }); tone({ f: 2637, dur: 0.18, at: 0.11, vol: 0.014 });
  },
  /** A soft clock tick; quiet when the game is in front. */
  tick(quiet: boolean) { const v = quiet ? 0.35 : 1; click(0.05 * v, 3200); tone({ f: 1950, dur: 0.025, vol: 0.022 * v }); },
  /** Lost: a dull drop, a low thump falling away under a muted tone. */
  drop() { tone({ f: 180, dur: 0.32, vol: 0.09, to: 70 }); tone({ f: 392, dur: 0.22, vol: 0.03, type: 'triangle', to: 300 }); click(0.06, 700); },
};
