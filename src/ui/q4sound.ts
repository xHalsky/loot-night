// Q4's sounds (#187): the Excel Clicker chat's own, made the way its reference page made them (design-archive-0.158:design/q4/page/q4r.js:
// q4rBlip, q4rSynMail, q4rSynCrunch, q4rSounds), at the page's levels: Paweł heard them there and called them excellent.
// Generated tones like the RPG's own blips, not files; a file of yours in src/assets/sfx/own/ named after a cue
// (q4_cell, q4_sum, q4_stamp_checked, q4_mail, q4_bin...) replaces that cue. Excel's sound: only with Excel in front.
import { T } from '../config/tuning';
import { q4Out, hasOwn, play } from './audio';

type BlipOpts = { at?: number; vol?: number; type?: OscillatorType; to?: number; noise?: boolean; lp?: number };
type Out = { ctx: BaseAudioContext; dest: AudioNode; t0?: number };
/** Where the cues go: the game's output now, or (test/scripts/q4video.py) an offline context at a time. */
let OUT: Out | null = null;
const out = (): Out | null => OUT ?? q4Out();

/** The reference's q4rBlip: 5 ms up, an exponential fall to nothing over dur; a square (or triangle, sine), or noise
 *  through a lowpass. */
function blip(f: number, dur: number, o: BlipOpts = {}) {
  const a = out(); if (!a) return;
  const { ctx, dest } = a, t = (a.t0 ?? ctx.currentTime) + (o.at || 0), g = ctx.createGain(), vol = o.vol ?? 0.045;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); g.connect(dest);
  if (o.noise) {
    const n = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp || 900;
    s.buffer = n; s.connect(fl); fl.connect(g); s.start(t); return;
  }
  const os = ctx.createOscillator(); os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t);
  if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  os.connect(g); os.start(t); os.stop(t + dur + 0.02);
}

// ---------------------------------------------------------------- the promotion's two, sample by sample (seeded)
function rng(seed: number) { let v = seed >>> 0 || 1; return () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296; }
/** A new-mail chime (two bell tones down), then the twist: a confetti pop, a party horn's toot bending up, a sparkle. */
function synMail(sr: number): Float32Array {
  const n = Math.ceil(sr * 1.4), d = new Float32Array(n), rnd = rng(7), TAU = Math.PI * 2;
  const bell = (t0: number, f: number, amp: number, dec: number) => { const i0 = Math.floor(t0 * sr); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t * dec) * Math.min(1, t / 0.002); if (t > 0.05 && e < 1e-4) break;
    d[i] += amp * e * (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 8) + 0.18 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 16)); } };
  bell(0, 1318.5, 0.5, 5); bell(0.17, 1046.5, 0.5, 4.5);
  { const i0 = Math.floor(0.4 * sr); let prev = 0; for (let i = 0; i < 0.05 * sr; i++) { const x = rnd() * 2 - 1; d[i0 + i] += 0.3 * (x - prev) * Math.exp(-i / sr * 60); prev = x; } }
  { const i0 = Math.floor(0.42 * sr), dur = 0.32; let ph = 0, lp = 0; for (let i = 0; i < dur * sr; i++) { const t = i / sr, f = 480 + 360 * Math.min(1, t / 0.09) + 14 * Math.sin(TAU * 11 * t); ph += f / sr;
    lp += 0.25 * (2 * (ph % 1) - 1 - lp); d[i0 + i] += 0.22 * Math.min(1, t / 0.012) * (t > dur - 0.08 ? (dur - t) / 0.08 : 1) * lp; } }
  [2093, 2637, 3136, 4186].forEach((f, k) => bell(0.5 + k * 0.055, f, 0.14, 14));
  return d;
}
/** Emptying the bin: paper crumpling (crackles that swell and thin), a crunchy squeeze, the ball's soft thump, the
 *  plastic bin's rattle. */
function synCrunch(sr: number): Float32Array {
  const n = Math.ceil(sr * 0.8), d = new Float32Array(n), rnd = rng(11), TAU = Math.PI * 2;
  const reso = (i0: number, len: number, f: number, r: number, amp: number, burst: number) => { const w = TAU * f / sr, a1 = 2 * r * Math.cos(w), a2 = -r * r; let y1 = 0, y2 = 0;
    for (let i = 0; i < len && i0 + i < n; i++) { const x = i < burst ? rnd() * 2 - 1 : (i < burst * 2 ? (rnd() * 2 - 1) * 0.2 : 0), y = x * (1 - r) + a1 * y1 + a2 * y2; y2 = y1; y1 = y; d[i0 + i] += amp * y; } };
  for (let c = 0; c < 85; c++) { const t0 = 0.38 * rnd(), a = rnd(), amp = (0.15 + 0.85 * a * a) * Math.pow(Math.sin(Math.PI * t0 / 0.38), 0.6);
    reso(Math.floor(t0 * sr), Math.floor(0.015 * sr), 900 + rnd() * 6000, 0.9, amp * 3, Math.floor((0.001 + rnd() * 0.005) * sr)); }
  for (let c = 0; c < 9; c++) { const t0 = 0.04 + c * 0.037 + rnd() * 0.012, amp = 0.7 + 0.3 * rnd();
    reso(Math.floor(t0 * sr), Math.floor(0.03 * sr), 450 + rnd() * 700, 0.95, amp * 2.2, Math.floor(0.004 * sr)); reso(Math.floor(t0 * sr), Math.floor(0.02 * sr), 2500 + rnd() * 2500, 0.9, amp * 2.6, Math.floor(0.003 * sr)); }
  { const i0 = Math.floor(0.3 * sr); for (let i = 0; i < 0.06 * sr; i++) d[i0 + i] += 0.35 * (rnd() * 2 - 1) * Math.exp(-i / sr * 30) * (rnd() < 0.35 ? 1 : 0.2); }
  { const i0 = Math.floor(0.46 * sr); let ph = 0, lp = 0; for (let i = 0; i < 0.22 * sr && i0 + i < n; i++) { const t = i / sr; ph += (130 * Math.exp(-t * 14) + 55) / sr; lp += 0.06 * (rnd() * 2 - 1 - lp);
    d[i0 + i] += 0.55 * Math.sin(TAU * ph) * Math.exp(-t * 22) + 0.5 * lp * Math.exp(-t * 30); } }
  [0.5, 0.535, 0.575].forEach((t0, k) => reso(Math.floor(t0 * sr), Math.floor(0.03 * sr), 900 - k * 120, 0.96, (0.35 - k * 0.08) * 4, 30));
  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * 1.4);   // a little saturation: crunchier
  return d;
}
const SYN: Record<string, AudioBuffer> = {};
function playSyn(kind: 'mail' | 'crunch', vol: number) {
  const a = out(); if (!a) return;
  const { ctx, dest } = a, key = kind + ctx.sampleRate;
  if (!SYN[key]) {
    const d = kind === 'mail' ? synMail(ctx.sampleRate) : synCrunch(ctx.sampleRate); let pk = 0;
    for (const v of d) pk = Math.max(pk, Math.abs(v));
    for (let i = 0; i < d.length; i++) d[i] *= 0.85 / pk;
    const b = ctx.createBuffer(1, d.length, ctx.sampleRate); b.copyToChannel(d as Float32Array<ArrayBuffer>, 0); SYN[key] = b;
  }
  const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol; s.buffer = SYN[key]; s.connect(g); g.connect(dest); s.start(a.t0 ?? 0);
}

const C5 = 523.25;
/** A key going down under your finger: a short bright tick and a soft thock (the keyboard, not Excel). */
const click = () => { blip(0, 0.012, { noise: true, lp: 6000, vol: 0.035 }); blip(150 + Math.random() * 20, 0.03, { type: 'sine', vol: 0.05, to: 95 }); };
const thunk = (v1 = 0.09, v2 = 0.05) => { blip(0, 0.08, { noise: true, lp: 700, vol: v1 }); blip(110, 0.09, { vol: v2, to: 70 }); };
/** Each cue as the reference played it (q4rSounds). rate: a cell's or a Sum's pitch; vol: the Intern's quieter cells. */
const CUES: Record<string, (rate: number, vol: number) => void> = {
  // a cell: your three keys climb to its note (an octave under, a fourth under, the note: q4_digit, then q4_cell), each
  // with the key's click; the Intern's cell is its note alone, quieter
  q4_digit: (r) => { click(); blip(C5 * r, 0.06, { type: 'triangle', vol: 0.03 }); },
  q4_cell: (r, v) => { if (v >= 1) click(); blip(C5 * r, 0.09, { vol: 0.04 * (v < 1 ? 0.45 : 1) }); },
  q4_sum: (r) => [1, 1.26, 1.5, 2].forEach((m, k) => blip(C5 * r * m, 0.12, { at: k * 0.05, vol: 0.03 })),
  q4_stamp_none: () => blip(0, 0.05, { noise: true, lp: 1400, vol: 0.05 }),
  q4_stamp_checked: (_r, v) => thunk(0.09 * v, 0.05 * v),
  q4_stamp_tidy: () => { thunk(); blip(988, 0.18, { type: 'triangle', vol: 0.04, at: 0.03 }); },
  q4_stamp_balanced: () => { thunk(); [1318, 1568].forEach((f, k) => blip(f, 0.3, { type: 'triangle', vol: 0.04, at: 0.03 + k * 0.06 })); },
  q4_stamp_audit: () => { thunk(); blip(55, 0.4, { vol: 0.07, to: 40 }); [1046, 1318, 1568, 2093].forEach((f, k) => blip(f, 0.45, { type: 'triangle', vol: 0.045, at: 0.05 + k * 0.07 })); },
  q4_kaching: () => [2637, 3136].forEach((hz, n) => blip(hz, 0.09, { type: 'triangle', at: n * 0.06, vol: 0.03 })),
  q4_save: () => [784, 1046, 1318, 1568].forEach((f, k) => blip(f, 0.1, { at: k * 0.07, vol: 0.035 })),
  q4_buy: () => { blip(1568, 0.06, { vol: 0.035 }); blip(2093, 0.16, { at: 0.06, vol: 0.035 }); },
  q4_goldup: () => [2093, 2637, 3136].forEach((f, n) => blip(f, 0.08, { type: 'triangle', at: n * 0.05, vol: 0.03 })),
  q4_goldgrab: () => [1046, 1318, 1568, 2093, 2637].forEach((f, n) => blip(f, 0.1, { at: n * 0.04, vol: 0.035 })),
  q4_sort: () => { for (let n = 0; n < 10; n++) blip(0, 0.03, { noise: true, lp: 3000, vol: 0.04, at: n * 0.055 }); blip(784, 0.25, { at: 0.6, vol: 0.035, to: 1568 }); },
  q4_fill: () => blip(659, 0.2, { vol: 0.03, to: 1318 }),
  q4_pivot: (_r, v) => { blip(0, 0.04, { noise: true, lp: 2200, vol: 0.05 * v }); blip(392, 0.08, { vol: 0.03 * v, at: 0.03 }); },
  q4_busy: () => blip(0, 0.03, { noise: true, lp: 2500, vol: 0.04 }),
  q4_ding: () => { blip(880, 0.08, { type: 'sine', vol: 0.05 }); blip(660, 0.14, { type: 'sine', vol: 0.05, at: 0.08 }); },
  q4_mail: () => playSyn('mail', T.Q4_MAIL_VOL),
  q4_bin: () => playSyn('crunch', T.Q4_BIN_VOL),
};
/** The cues Q4 played ([at, cue, rate, vol], Q4's clock), rendered offline at the game's level (master included):
 *  the videos' sound (test/scripts/q4video.py). Your own files are not in it. */
export async function q4RenderCues(cues: [number, string, number, number][], from: number, dur: number, sr = 44100): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.ceil(dur * sr), sr), g = ctx.createGain();
  g.gain.value = T.Q4_SFX_GAIN * T.MASTER_GAIN; g.connect(ctx.destination);
  for (const [at, cue, rate, vol] of cues) { if (at < from || at > from + dur) continue; OUT = { ctx, dest: g, t0: at - from }; CUES[cue]?.(rate, vol); }
  OUT = null;
  return (await ctx.startRendering()).getChannelData(0);
}
/** Plays a Q4 cue: your own file if there is one, else the reference's sound. */
export function q4Sound(cue: string, rate = 1, vol = 1) {
  if (hasOwn(cue)) { play(cue, { rate, vol }); return; }
  CUES[cue]?.(rate, vol);
}
