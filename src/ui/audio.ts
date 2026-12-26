// Sound (docs/design/screen.md, Audio). Her and the desk play real samples (src/assets/sfx/, inlined into the build);
// the RPG's own blips stay generated tones, like the game on the monitor they come from.
// Buses: game (the RPG and the desk), apt (her, beyond your door: muffled while it is shut, #158, and by the headset),
// room (in your room: the dog, your own door; the headset only) and loud (through the speakers, never muffled).
import { T } from '../config/tuning';
import { MIX, LOOP_SEC, LOOP_PAD, AMBIENCE, END_CUE } from '../data/sounds';
import type { Room } from '../core/state';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let aptBus: GainNode | null = null;     // her side of the door
let doorLP: BiquadFilterNode | null = null, doorGain: GainNode | null = null;   // the door: shut, it muffles her
let roomBus: GainNode | null = null;    // your side of the door
let hsIn: GainNode | null = null, hsFilter: BiquadFilterNode | null = null;   // the headset over both
let gameBus: GainNode | null = null, pcOut: GainNode | null = null;   // pcOut: everything from the PC, on its way out (#648)
let aojIn: GainNode | null = null, aojSfx: GainNode | null = null;   // Age of Judgment: one machine playing (#161)
let aojGap: GainNode | null = null, aojHit: GainNode | null = null;   // Bash's blow (#562): the fight and its music drop out round it, and it lands past the glue
let aojOut: GainNode | null = null;   // its window's sound: shut while Excel is in front (#164)
let musDuck: GainNode | null = null;   // the RPG's music dips under a skill, a crit, an ultimate (#192)
let doorNow = -1;

// ---------- the sample bank ----------

// Vite inlines these at build time; the headless sims (tsx, no Vite) get an empty bank and stay silent.
let baked: Record<string, string> = {};
let own: Record<string, string> = {};
try {
  baked = import.meta.glob('../assets/sfx/*.mp3', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
  own = import.meta.glob('../assets/sfx/own/*.{mp3,ogg,wav,m4a}', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
} catch { /* not under Vite */ }

/** cue -> data URLs (variants are name_0, name_1, ...). Your files in own/ replace a cue completely. */
function collect(): Record<string, { urls: string[]; own: boolean }> {
  const out: Record<string, { urls: string[]; own: boolean }> = {};
  const add = (files: Record<string, string>, isOwn: boolean) => {
    const seen = new Set<string>();
    for (const path of Object.keys(files).sort()) {
      const name = path.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '');
      const cue = name.replace(/_\d+$/, '');
      if (isOwn && !seen.has(cue)) { out[cue] = { urls: [], own: true }; seen.add(cue); }
      (out[cue] ??= { urls: [], own: isOwn }).urls.push(files[path]);
    }
  };
  add(baked, false);
  add(own, true);
  return out;
}
const BANK = collect();
/** More cues (src/hands/sounds.ts, #634), before the first click loads them. */
export function addCues(files: Record<string, string>) { for (const p of Object.keys(files).sort()) { const cue = p.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').replace(/_\d+$/, ''); (BANK[cue] ??= { urls: [], own: false }).urls.push(files[p]); } }
const buffers: Record<string, AudioBuffer[]> = {};
const loopAt: Record<string, [number, number]> = {};
const lastPick: Record<string, number> = {};
let loaded = 0;
let failed = 0;
/** A cue that has a file of yours in own/ (it replaces the generated one: Q4's, ui/q4sound.ts). */
export const hasOwn = (cue: string) => !!BANK[cue]?.own;
/** For the debug board and tests. */
export const soundCues = () => Object.keys(BANK).sort();
export const soundStatus = () => ({ cues: Object.keys(BANK).length, files: Object.values(BANK).reduce((a, b) => a + b.urls.length, 0), loaded, failed });

function dataToBuffer(url: string): ArrayBuffer {
  const b64 = url.slice(url.indexOf(',') + 1);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

function decode(c: AudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((ok, bad) => { const p = c.decodeAudioData(data, ok, bad); if (p && typeof p.catch === 'function') p.catch(bad); });
}

/** Where the loop sits inside a baked loop file: after the encoder's silence and our wrap-around pad. */
function findLoop(cue: string, b: AudioBuffer, isOwn: boolean): [number, number] {
  if (isOwn || !LOOP_SEC[cue]) return [0, b.duration];
  const d = b.getChannelData(0);
  let i = 0;
  while (i < d.length && Math.abs(d[i]) < 0.002) i++;
  const start = i / b.sampleRate + LOOP_PAD;
  return [start, Math.min(b.duration, start + LOOP_SEC[cue])];
}

/** The title's own (#200) decode first: the title opens the context on its first frame and plays them at once. */
const FIRST = new Set(['title_logo', 'title_theme', 'press_start']);
async function loadBank(c: AudioContext) {
  const all = Object.entries(BANK), first = all.filter(([cue]) => FIRST.has(cue));
  if (BANK.title_logo) await loadCue(c, 'title_logo', BANK.title_logo);   // the logo's build first of all (0.270.0): it must start with the intro
  await Promise.all(first.filter(([cue]) => cue !== 'title_logo').map(([cue, e]) => loadCue(c, cue, e)));   // #394: the logo is loaded above (it stays in FIRST, which keeps it out of the last pass)
  await Promise.all(all.filter(([cue]) => !FIRST.has(cue)).map(([cue, e]) => loadCue(c, cue, e)));
  alignVault();
}
async function loadCue(c: AudioContext, cue: string, e: { urls: string[]; own: boolean }) {
  const list: AudioBuffer[] = [];
  for (const u of e.urls) {
    try { list.push(await decode(c, dataToBuffer(u))); loaded++; } catch { failed++; }
  }
  if (list.length) { buffers[cue] = list; loopAt[cue] = findLoop(cue, list[0], e.own); if (ONSET.has(cue)) onsetAt[cue] = findOnset(list[0]); }
}

/** One-shots that must land on a beat (the Vault's drop, #246): the encoder's silence in front of the sound, in seconds,
 *  so a start can skip it. */
const ONSET = new Set(['aoj_vault_drop', 'zip_step', 'zip_hit', 'zip_snag', 'zip_end']);
const onsetAt: Record<string, number> = {};
function findOnset(b: AudioBuffer): number {
  const d = b.getChannelData(0); let i = 0;
  while (i < d.length && Math.abs(d[i]) < 0.002) i++;
  return i / b.sampleRate;
}
/** The Vault's three stems (#246) are one piece: they decode apart, so the encoder's silence and our wrap-around pad could
 *  be found a few samples apart. They start and loop together at one point, the earliest of the three. Your own stems in
 *  own/ loop their whole files, so those are left as they are. */
const VAULT_STEMS = ['aoj_vault_a', 'aoj_vault_b', 'aoj_vault_c'];
function alignVault() {
  if (VAULT_STEMS.some(c => !loopAt[c] || BANK[c]?.own)) return;
  const ls = Math.min(...VAULT_STEMS.map(c => loopAt[c][0]));
  for (const c of VAULT_STEMS) loopAt[c] = [ls, Math.min(buffers[c][0].duration, ls + LOOP_SEC[c])];
}

/** Test hook (#189, test/scripts/pickupvideo.py): everything the game plays, as a stream to record. */
export function audioTap(): MediaStream | null {
  if (!ctx || !master) return null;
  const d = ctx.createMediaStreamDestination(); master.connect(d); return d.stream;
}
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  try {
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = T.MASTER_GAIN; master.connect(ctx.destination);
    hsIn = ctx.createGain(); hsIn.gain.value = 1;
    hsFilter = ctx.createBiquadFilter(); hsFilter.type = 'lowpass'; hsFilter.frequency.value = 20000;
    hsIn.connect(hsFilter); hsFilter.connect(master);
    doorLP = ctx.createBiquadFilter(); doorLP.type = 'lowpass'; doorLP.frequency.value = T.DOOR_SHUT_LOWPASS; doorLP.Q.value = 0.5;
    doorGain = ctx.createGain(); doorGain.gain.value = T.DOOR_SHUT_GAIN;
    aptBus = ctx.createGain(); aptBus.gain.value = 1;
    aptBus.connect(doorLP); doorLP.connect(doorGain); doorGain.connect(hsIn);
    roomBus = ctx.createGain(); roomBus.gain.value = 1; roomBus.connect(hsIn);
    doorNow = 0; doorTo = { lowpass: T.DOOR_SHUT_LOWPASS, gain: T.DOOR_SHUT_GAIN };
    gameBus = ctx.createGain(); gameBus.gain.value = 1; pcOut = ctx.createGain(); pcOut.gain.value = 1; gameBus.connect(pcOut); pcOut.connect(master); titleDuck = null;
    // Age of Judgment's own (#161): its music and its effects through one output, the console's top end and a gentle
    // glue, so they sound like one machine playing; the effects trimmed under the music
    aojIn = ctx.createGain(); aojIn.gain.value = 1;
    const dac = ctx.createBiquadFilter(); dac.type = 'lowpass'; dac.frequency.value = T.AOJ_TOP_HZ; dac.Q.value = 0.6;
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = T.AOJ_GLUE_DB; glue.knee.value = 12; glue.ratio.value = 2.5; glue.attack.value = 0.01; glue.release.value = 0.25;
    aojOut = ctx.createGain(); aojOut.gain.value = 1;
    aojGap = ctx.createGain(); aojGap.gain.value = 1;
    aojIn.connect(aojGap); aojGap.connect(dac); dac.connect(glue); glue.connect(aojOut); aojOut.connect(gameBus);
    aojHit = ctx.createGain(); aojHit.gain.value = 1; aojHit.connect(aojOut);   // through the game's window still: Excel in front shuts it too
    aojSfx = ctx.createGain(); aojSfx.gain.value = T.AOJ_SFX_GAIN; aojSfx.connect(aojIn);
    musDuck = ctx.createGain(); musDuck.gain.value = 1; musDuck.connect(aojIn);
    void loadBank(ctx);
  } catch { ctx = null; }
}

export function setHeadset(on: boolean) {
  if (!ctx || !hsIn || !hsFilter) return;
  hsIn.gain.setTargetAtTime(on ? T.HEADSET_APT_VOLUME : 1, ctx.currentTime, 0.05);
  hsFilter.frequency.setTargetAtTime(on ? T.HEADSET_APT_LOWPASS : 20000, ctx.currentTime, 0.05);
}

/** How open your door is, 0 shut .. 1 open (a peek's crack opens it all the way for sound; leaning in; her in the
 *  doorway). Shut, her side comes through low and dull (#158): a peek hears what she is doing, clear. Every frame. */
export function setDoorOpen(open: number) {
  if (!ctx || !doorLP || !doorGain) return;
  const o = Math.max(0, Math.min(1, open));
  if (Math.abs(o - doorNow) < 0.01) return;
  doorNow = o;
  const t = ctx.currentTime;
  doorTo = { lowpass: T.DOOR_SHUT_LOWPASS * (20000 / T.DOOR_SHUT_LOWPASS) ** o, gain: T.DOOR_SHUT_GAIN + (1 - T.DOOR_SHUT_GAIN) * o };
  doorLP.frequency.setTargetAtTime(doorTo.lowpass, t, T.DOOR_SOUND_SEC);
  doorGain.gain.setTargetAtTime(doorTo.gain, t, T.DOOR_SOUND_SEC);
}
let doorTo = { lowpass: 0, gain: 0 };
/** For the tests: where the door's sound is going (its low-pass and gain glide there over DOOR_SOUND_SEC). */
export const doorSound = () => (doorLP && doorGain ? { ...doorTo, open: doorNow } : null);

type Bus = 'game' | 'apt' | 'room' | 'loud';
const out = (bus: Bus) => (bus === 'apt' ? aptBus : bus === 'room' ? roomBus : bus === 'loud' ? master : gameBus);
/** Age of Judgment's own effects (#161): they go through its output with its music, never the room's. */
const AOJ_FX = new Set(['legendary', 'bagfull', 'goblin', 'goblincatch', 'goblinlost', 'down', 'enrage', 'wipe']);
const isAoj = (cue: string) => cue.startsWith('rpg_') || cue.startsWith('die_') || AOJ_FX.has(cue);

interface PlayOpts { vol?: number; bus?: Bus; when?: number; lowpass?: number; jitter?: number; variant?: number; pan?: number; rate?: number; direct?: boolean; hit?: boolean; offset?: number }   // direct: past the game's window (#235); hit: past the game's glue, inside its window (Bash, #562)

/** The cues started lately, newest last (for the tests: test/aojsound.py). */
const heard: string[] = [];
export const soundLog = (clear = false) => { const out = heard.slice(); if (clear) heard.length = 0; return out; };
/** The same with each cue's time on the audio clock (#404: the drink's sounds over a pour). */
const heardAt: [string, number][] = [];
export const soundLogT = (clear = false) => { const out = heardAt.slice(); if (clear) heardAt.length = 0; return out; };

/** The zip's pitch at `at` (0..1) of the way: T.ZIP_PITCH octaves from the first step to the stop, as recorded in the middle. */
let zipLast = -1;
export const zipRate = (at: number) => 2 ** (T.ZIP_PITCH * (at - 0.5));
/** Starts a sample cue; returns its source and gain (to stop it), or null when it is not loaded (yet). */
function start(cue: string, o: PlayOpts = {}): { src: AudioBufferSourceNode; g: GainNode } | null {
  const list = buffers[cue];
  const bus = o.bus ?? 'game';
  const dest = !o.direct && bus !== 'apt' && bus !== 'room' && isAoj(cue) ? (o.hit ? aojHit : aojSfx) : out(bus);   // the game's own, through the game (#161)
  if (!ctx || !dest || !list?.length) return null;
  let k = o.variant != null ? o.variant % list.length : Math.floor(Math.random() * list.length);
  if (o.variant == null && list.length > 1 && k === lastPick[cue]) k = (k + 1) % list.length;   // never the same step twice
  lastPick[cue] = k;
  const t0 = ctx.currentTime + (o.when ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = list[k];
  if (o.jitter) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * o.jitter;
  if (o.rate) src.playbackRate.value = o.rate;   // a note's pitch (Q4's cells, #185)
  const g = ctx.createGain();
  const vol = (o.vol ?? 1) * (MIX[cue] ?? 0.5);   // no room makes her quieter or duller (#158): the door does, and you find her by what you hear
  const lowpass = o.lowpass;
  g.gain.value = vol;
  let node: AudioNode = src;
  if (lowpass && lowpass < 16000) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass; src.connect(f); node = f; }
  node.connect(g);
  if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(dest); }   // the RPG: the party left, the enemies right
  else g.connect(dest);
  src.start(t0, o.offset ?? 0);
  if (fuelOn && HER_CUES.has(cue)) fuelHer((o.when ?? 0) + list[k].duration / (src.playbackRate.value || 1));   // #409
  heard.push(cue); if (heard.length > 300) heard.shift();
  heardAt.push([cue, t0]); if (heardAt.length > 300) heardAt.shift();
  return { src, g };
}

/** Q4's output (ui/q4sound.ts): the PC's sound, at the reference page's level (Q4_SFX_GAIN undoes the master). */
let q4Bus: GainNode | null = null;
export function q4Out(): { ctx: AudioContext; dest: AudioNode } | null {
  if (!ctx || !gameBus) return null;
  if (!q4Bus) { q4Bus = ctx.createGain(); q4Bus.gain.value = T.Q4_SFX_GAIN; q4Bus.connect(gameBus); }
  return { ctx, dest: q4Bus };
}
/** Plays a sample cue. Returns false when it is not loaded (yet), so callers can fall back to a tone. */
export function play(cue: string, o: PlayOpts = {}): boolean { return !!start(cue, o); }

// ---------- timeline-locked sources (the launch, #127) ----------

/** A source started at an offset into its cue, for sounds locked to a timeline (the launch's cue sheet, its theme and
 *  its rain): the launch stops them on pause and restarts them where its clock says. */
export interface TimedSrc { ended?: boolean; cue: string; started: number; offset: number; gain: GainNode; src: AudioBufferSourceNode; stop(fade?: number): void }
/** How many files a cue has (0 = not loaded yet). */
export const cueVariants = (cue: string) => buffers[cue]?.length ?? 0;
/** A cue's length in seconds (a loop's: its loop), or -1 when it is not loaded. */
export function cueLen(cue: string, k = 0): number { const b = buffers[cue]?.[k]; if (!b) return -1; if (LOOP_SEC[cue]) { const [a, e] = loopAt[cue]; return e - a; } return b.duration; }
export const audioTime = () => (ctx ? ctx.currentTime : 0);
export function startAt(cue: string, k: number, offset: number, vol = 1): TimedSrc | null {
  const b = buffers[cue]?.[k], dest = out('game');
  if (!ctx || !dest || !b) return null;
  const src = ctx.createBufferSource(); src.buffer = b;
  let off = Math.max(0, offset);
  if (LOOP_SEC[cue]) { const [ls, le] = loopAt[cue]; src.loop = true; src.loopStart = ls; src.loopEnd = le; off = ls + (off % (le - ls)); }
  else if (off >= b.duration) return null;
  const g = ctx.createGain(); g.gain.value = vol * (MIX[cue] ?? 0.5);
  src.connect(g); g.connect(dest);
  const now = ctx.currentTime; src.start(now, off);
  const c = ctx;
  const h: TimedSrc = { cue, started: now, offset: off, gain: g, src, stop(fade = 0.03) { try { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); src.stop(t + fade + 0.02); } catch { /* already stopped */ } } };
  src.onended = () => { h.ended = true; };
  return h;
}
/** Sets a timed source's level (a loop's fade in and out), smoothed a little. */
export function setTimedVol(h: TimedSrc, vol: number) { if (ctx) h.gain.gain.setTargetAtTime(vol * (MIX[h.cue] ?? 0.5), ctx.currentTime, 0.03); }

// ---------- the drink's fizz (#404) ----------

/** Two copies of the fizz loop, the second offset and a touch faster: a steeper flow brings the second in, so the pops grow denser,
 *  not only louder. */
let fizzV: { src: AudioBufferSourceNode; g: GainNode }[] | null = null;
let fizzLog = -1;
/** Call every frame of the drink with the flow (0 = nothing comes out; 1 a steep pour; a glug's surge above it). It fades out on its own
 *  within 0.25 s when the calls stop (the break closed, paused or left), so nothing has to remember to stop it. */
export function fuelFizz(flow: number) {
  const b = buffers.fuel_fizz?.[0], dest = out('game');
  if (!ctx || !b || !dest) return;
  if (!fizzV) {
    const [ls, le] = loopAt.fuel_fizz ?? [0, b.duration];
    fizzV = [0, 1].map(k => {
      const src = ctx!.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = ls; src.loopEnd = le;
      if (k) src.playbackRate.value = T.FUEL_FIZZ_RATE2;
      const g = ctx!.createGain(); g.gain.value = 0; src.connect(g); g.connect(dest);
      src.start(ctx!.currentTime, ls + k * (le - ls) * 0.5);
      return { src, g };
    });
  }
  const m = MIX.fuel_fizz ?? 0.5, f = Math.max(0, flow);
  const lv = [Math.min(1, f / T.FUEL_FIZZ_FULL), Math.min(T.FUEL_FIZZ_DENSE[1], Math.max(0, (f - T.FUEL_FIZZ_DENSE[0]) / (1 - T.FUEL_FIZZ_DENSE[0])) * T.FUEL_FIZZ_DENSE[1])];
  const t = ctx.currentTime;
  fizzV.forEach((v, k) => { const gg = v.g.gain, to = lv[k] * m; gg.cancelScheduledValues(t); gg.setValueAtTime(gg.value, t); gg.linearRampToValueAtTime(to, t + 0.05); gg.setValueAtTime(to, t + 0.12); gg.linearRampToValueAtTime(0, t + 0.25); });
  if (f > 0 && (fizzLog < 0 || t - fizzLog > 0.5)) { heard.push('fuel_fizz'); heardAt.push(['fuel_fizz', t]); fizzLog = t; }
  if (f <= 0) fizzLog = -1;
}

// ---------- Goblin Fuel's music (#409) ----------

/** The loop under the break, the tier stingers and the jingle: the PC's own (straight to the game bus, past Age of Judgment's console
 *  chain, like the title). The loop runs through its own dip (fuelDuck): a stinger, her sounds and the jingle push it down. */
interface FuelSrc { cue: string; src: AudioBufferSourceNode; g: GainNode; t0: number; end: number }
let fuelDuckG: GainNode | null = null, fuelLoopS: FuelSrc | null = null, fuelCues: FuelSrc[] = [], fuelOn = false;
const fuelDips: { until: number; db: number; back: number; from?: number }[] = [];
let fuelSting: { k: number; at: number; s: FuelSrc } | null = null;
function fuelSrc(cue: string, dest: AudioNode, loop = false): FuelSrc | null {
  const b = buffers[cue]?.[0]; if (!ctx || !b) return null;
  const src = ctx.createBufferSource(); src.buffer = b;
  let off = 0, end = Infinity;
  if (loop && loopAt[cue]) { const [ls, le] = loopAt[cue]; src.loop = true; src.loopStart = ls; src.loopEnd = le; off = ls; } else end = ctx.currentTime + b.duration;
  const g = ctx.createGain(); g.gain.value = MIX[cue] ?? 0.3; src.connect(g); g.connect(dest);
  const t0 = ctx.currentTime; src.start(t0, off);
  heard.push(cue); heardAt.push([cue, t0]);
  return { cue, src, g, t0, end };
}
function fuelFade(s: FuelSrc, sec: number, at?: number) {
  if (!ctx) return; const t = Math.max(ctx.currentTime, at ?? 0), gg = s.g.gain;
  try { if (at == null) { gg.cancelScheduledValues(t); gg.setValueAtTime(gg.value, t); } else gg.setValueAtTime(MIX[s.cue] ?? 0.3, t); gg.linearRampToValueAtTime(0, t + sec); s.src.stop(t + sec + 0.02); } catch { /* stopped */ }
  s.end = Math.min(s.end, t + sec);
}
/** The break opened (or AGAIN dealt a new can): the loop from its top (the caller checks the music is on). */
export function fuelMusicStart() {
  if (!ctx || !gameBus) return;
  if (!fuelDuckG) { fuelDuckG = ctx.createGain(); fuelDuckG.connect(gameBus); }
  if (fuelLoopS) fuelFade(fuelLoopS, T.FUEL_MUS_CUT_SEC);
  fuelDips.length = 0; fuelDuckG.gain.cancelScheduledValues(ctx.currentTime); fuelDuckG.gain.setValueAtTime(1, ctx.currentTime);
  fuelLoopS = fuelSrc('fuel_mus_loop', fuelDuckG, true); fuelOn = true;
}
/** A Trick pour tier's bonus was banked (0 SIP .. 3 GOBLIN): its stinger; two together, only the higher. The loop dips under it. */
export function fuelMusicSting(k: number) {
  if (!ctx || !fuelOn || !gameBus) return;
  const cue = ['fuel_mus_sip', 'fuel_mus_gulp', 'fuel_mus_chug', 'fuel_mus_goblin'][k]; if (!cue) return;
  const now = ctx.currentTime;
  if (fuelSting && now - fuelSting.at < T.FUEL_MUS_SAME_SEC) { if (k <= fuelSting.k) return; fuelFade(fuelSting.s, 0.03); }
  const s = fuelSrc(cue, gameBus); if (!s) return;
  fuelCues.push(s); fuelSting = { k, at: now, s };
  fuelDips.push({ until: now + (s.end - now) * T.FUEL_MUS_STING_HOLD, db: T.FUEL_MUS_STING_DB, back: T.FUEL_MUS_STING_BACK_SEC });
}
/** The break's result (the can came to rest): the jingle; the loop dips under it and stops at its silent beat. */
export function fuelMusicJingle() {
  if (!ctx || !fuelOn || !gameBus) return;
  const s = fuelSrc('fuel_mus_jingle', gameBus); if (!s) return;
  fuelCues.push(s);
  const silent = s.t0 + T.FUEL_MUS_SILENT_SEC;
  fuelDips.push({ until: silent, db: T.FUEL_MUS_JINGLE_DB, back: 0 });
  if (fuelLoopS) { fuelFade(fuelLoopS, T.FUEL_MUS_STOP_SEC, silent - T.FUEL_MUS_STOP_SEC); fuelLoopS = null; }
}
/** AGAIN, BACK, Esc or closing the break: everything out over FUEL_MUS_CUT_SEC. */
export function fuelMusicCut() {
  if (!ctx) return;
  if (fuelLoopS) fuelFade(fuelLoopS, T.FUEL_MUS_CUT_SEC);
  for (const s of fuelCues) if (s.end > ctx.currentTime) fuelFade(s, T.FUEL_MUS_CUT_SEC);
  fuelLoopS = null; fuelCues = []; fuelOn = false; fuelSting = null; fuelDips.length = 0;
}
/** Every frame: the loop's dip, the deepest one now (her footsteps are the warning: never hidden); paused or the music off, all of it
 *  silent (the music off cuts it). */
export function fuelMusicTick(paused: boolean, musicOn: boolean) {
  if (!ctx || !fuelDuckG) return;
  if (fuelOn && !musicOn) { fuelMusicCut(); return; }
  const now = ctx.currentTime;
  while (fuelDips.length && fuelDips[0].until + fuelDips[0].back < now - 1) fuelDips.shift();
  let to = 1, back = 0.1;
  for (const d of fuelDips) { if (d.from != null && d.from > now) continue; if (d.until > now) to = Math.min(to, Math.pow(10, -d.db / 20)); else back = Math.max(back, d.back); }
  if (paused) to = 0;
  fuelDuckG.gain.setTargetAtTime(to, now, to < fuelDuckG.gain.value ? 0.012 : back / 3);
  fuelCues = fuelCues.filter(s => s.end > now);
  if (!fuelLoopS && !fuelCues.length) fuelOn = false;
}
/** A sound of hers started (her steps, her voice): the loop dips under it, held a moment past its end (a walk is one dip), then back. */
function fuelHer(dur: number) { if (ctx && fuelOn) fuelDips.push({ until: ctx.currentTime + dur + T.FUEL_MUS_HER_HOLD_SEC, db: T.FUEL_MUS_HER_DB, back: T.FUEL_MUS_HER_BACK_SEC }); }
/** #428 a sound over the break that the loop dips under (his ahh), from `from` to `until` on the audio clock. */
function fuelMusicDip(from: number, until: number, db: number, back: number) { if (fuelOn) fuelDips.push({ from, until, db, back }); }
let coughAt = -9, coughEnd = -9, ahhLog: { t0: number; ended: number } | null = null;
/** For the tests (#428): the last ahh's start and end on the audio clock (ended -1 while it plays). */
export const ahhNow = () => (ahhLog ? { ...ahhLog } : null);
/** While the loop or the jingle plays, the RPG's and Excel's music hold silent (Paweł, 2026-12-12). */
export const fuelMusicHolds = () => fuelOn;
/** For the tests: the loop's dip now (1 = none), whether the loop plays, and the cues sounding. */
export const fuelMusicNow = () => ({ on: fuelOn, loop: !!fuelLoopS, dip: fuelDuckG ? fuelDuckG.gain.value : 1, cues: ctx ? fuelCues.filter(s => s.end > ctx!.currentTime).map(s => s.cue) : [] });
const HER_CUES = new Set(['step', 'stepsoft', 'her_ask', 'babe', 'hum']);   // her steps and her voice (not her TV's laughs, a plate, the tap)

// ---------- her continuous sounds (TV, kettle, shower) ----------

let amb: { cue: string; room: Room; level: number; src: AudioBufferSourceNode; gain: GainNode } | null = null;

/** Keeps exactly one of her loops running. Call every frame with what should play (null = silence). */
export function ambience(cue: string | null, room: Room = 'living', level = 1) {
  if (!ctx || !aptBus) return;
  const now = ctx.currentTime;
  if (amb && amb.cue === cue && amb.room === room) {
    if (Math.abs(amb.level - level) > 0.02) { amb.level = level; amb.gain.gain.setTargetAtTime(ambVol(cue!, level), now, 0.3); }
    return;
  }
  if (amb) {
    const old = amb;
    old.gain.gain.cancelScheduledValues(now);
    old.gain.gain.setValueAtTime(old.gain.gain.value, now);
    old.gain.gain.linearRampToValueAtTime(0, now + T.AMB_FADE_SEC);
    old.src.stop(now + T.AMB_FADE_SEC + 0.05);
    amb = null;
  }
  const b = cue ? buffers[cue]?.[0] : undefined;
  if (!cue || !b) return;                         // not decoded yet: the next frame tries again
  const [ls, le] = loopAt[cue] ?? [0, b.duration];
  const src = ctx.createBufferSource();
  src.buffer = b; src.loop = true; src.loopStart = ls; src.loopEnd = le;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(ambVol(cue, level), now + T.AMB_FADE_SEC);
  src.connect(g); g.connect(aptBus);   // through the door, like the rest of her (#158)
  src.start(now, ls + Math.random() * (le - ls));   // never starts the TV show at the same line
  amb = { cue, room, level, src, gain: g };
}
const ambVol = (cue: string, level: number) => (MIX[cue] ?? 0.5) * level;   // the same in every room (#158)

// ---------- the RPG's music (#159) ----------

type Slot = { cue: string; level: number; src: AudioBufferSourceNode; gain: GainNode; t0: number; off0: number; ls: number; le: number };
let mus: Slot | null = null;     // the RPG's (#159)
let desk: Slot | null = null;    // the PC's own: Excel's mall wave (#164, #168)
const resumeAt: Record<string, number> = {};   // where a track that resumes was left

function slotPos(m: Slot, now: number) { return m.ls + ((m.off0 - m.ls + (now - m.t0)) % (m.le - m.ls) + (m.le - m.ls)) % (m.le - m.ls); }

/** One music slot: keep `cue` playing at `level` (0 keeps its place silently), crossfade to another, or fade out.
 *  `resume`: a track that comes back picks up where it was left, not at its loop's start. */
function playSlot(cur: Slot | null, cue: string | null, level: number, dest: AudioNode, fadeIn: number, fadeOut: number, resume: boolean, when = 0): Slot | null {
  if (!ctx) return cur;
  const now = ctx.currentTime;
  if (cur && cur.cue === cue) {
    if (Math.abs(cur.level - level) > 0.01) { cur.level = level; cur.gain.gain.setTargetAtTime((MIX[cue!] ?? 0.3) * level, now, 0.15); }
    return cur;
  }
  if (cur) {
    if (resume) resumeAt[cur.cue] = slotPos(cur, now + fadeOut);
    cur.gain.gain.cancelScheduledValues(now);
    cur.gain.gain.setValueAtTime(cur.gain.gain.value, now);
    cur.gain.gain.linearRampToValueAtTime(0, now + fadeOut);
    cur.src.stop(now + fadeOut + 0.05);
  }
  const b = cue ? buffers[cue]?.[0] : undefined;
  if (!cue || !b) return null;                    // not decoded yet: the next frame tries again
  const [ls, le] = loopAt[cue] ?? [0, b.duration];
  const src = ctx.createBufferSource();
  src.buffer = b; src.loop = true; src.loopStart = ls; src.loopEnd = le;
  const g = ctx.createGain();
  const at = Math.max(now, when);   // a start in the future (Judgment, 1.5 s after the Vault's drop, #246) sits at gain 0 until then
  g.gain.setValueAtTime(0, now);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime((MIX[cue] ?? 0.3) * level, at + fadeIn);
  src.connect(g); g.connect(dest);
  const off = resume && resumeAt[cue] != null ? resumeAt[cue] : ls;
  src.start(at, off);
  return { cue, level, src, gain: g, t0: at, off0: off, ls, le };
}

/** Keeps the RPG's music going: call every frame with the track that fits (null: none). level 0..1: 0 while paused
 *  (it keeps its place). A new track crossfades in from its loop's start. */
export function music(cue: string | null, level = 1, o: { fadeIn?: number; fadeOut?: number; when?: number } = {}) {
  if (!ctx || !gameBus) return;
  mus = playSlot(mus, cue, level, musDuck ?? aojIn ?? gameBus, o.fadeIn ?? T.MUSIC_FADE_SEC, o.fadeOut ?? T.MUSIC_FADE_SEC, false, o.when);   // the game's own output (#161)
}
/** For the Vault (ui/vault.ts, #246): the audio clock, the music's output, a decoded cue and where its loop sits. */
export const audioKit = () => (ctx && gameBus ? { ctx, dest: (musDuck ?? aojIn ?? gameBus) as AudioNode } : null);
export const cueBuffer = (cue: string): AudioBuffer | null => buffers[cue]?.[0] ?? null;
export const cueLoopAt = (cue: string): [number, number] | null => loopAt[cue] ?? null;
export const cueOnset = (cue: string): number => onsetAt[cue] ?? 0;
/** For the tests (#246): a decoded cue's length in samples and its loop, as the browser decoded it. */
export const bufferInfo = (cue: string) => { const b = buffers[cue]?.[0]; return b ? { length: b.length, rate: b.sampleRate, channels: b.numberOfChannels, loop: loopAt[cue], onset: onsetAt[cue] ?? 0 } : null; };
/** The music dips under a big moment (#192: a skill, a crit, an ultimate) and comes back: the hit gets the room. */
function duck(kind: string) {
  if (!ctx || !musDuck) return;
  const to = T.MUSIC_DUCK[kind] ?? 1, now = ctx.currentTime, g = musDuck.gain;
  if (to >= g.value) return;   // already under a deeper dip
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + 0.012);
  g.setTargetAtTime(1, now + 0.06, T.MUSIC_DUCK_SEC / 3);
}
/** Bash (#562): from the press the fight and its music fall away, so the blow lands in a gap `after` s later; they come back once it has been heard. */
function hitGap(after: number) {
  if (!ctx || !aojGap) return;
  const B = T.BASH_SND, now = ctx.currentTime, g = aojGap.gain;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(B.gap, now + after * 0.6);
  g.setValueAtTime(B.gap, now + after + B.holdSec); g.setTargetAtTime(1, now + after + B.holdSec, B.backSec / 3);
}
let titleSlot: Slot | null = null;   // the title's theme (#200)
let titleDuck: GainNode | null = null;   // #392 (Issue 4): the theme's own dip under the logo's cue; the cue itself does not pass through it
const titleDest = (): AudioNode | null => { if (!titleDuck && ctx && gameBus) { titleDuck = ctx.createGain(); titleDuck.connect(gameBus); } return titleDuck ?? gameBus; };
/** The logo's cue is heard over the theme (Paweł, 12-11): the theme dips T.TITLE_DUCK_DB while the cue plays, from where it
 *  starts to sound (T.TITLE_DUCK_FROM_SEC into the file) to its end, on T.TITLE_DUCK_RAMP_SEC ramps. `h` is the cue's started source. */
/** For the tests: the theme's dip now (1 = none). */
export const titleDuckNow = () => (titleDuck ? titleDuck.gain.value : 1);
export function titleDuckUnder(h: TimedSrc) {
  const d = titleDest() as GainNode | null; if (!ctx || !d || !('gain' in d) || !h.src.buffer) return;
  const now = ctx.currentTime, t0 = h.started - h.offset, a = Math.max(t0 + T.TITLE_DUCK_FROM_SEC, now), r = T.TITLE_DUCK_RAMP_SEC;
  const b = Math.max(t0 + h.src.buffer.duration, a + r), lvl = Math.pow(10, -T.TITLE_DUCK_DB / 20);
  d.gain.cancelScheduledValues(now); d.gain.setValueAtTime(d.gain.value, now); d.gain.setValueAtTime(d.gain.value, a);   // a ramp starts at the event before it: hold until the cue sounds
  d.gain.linearRampToValueAtTime(lvl, a + r); d.gain.setValueAtTime(lvl, b); d.gain.linearRampToValueAtTime(1, b + r);
}
/** The cue stopped early (a press skipped the intro, the speaker went off, the title closed): the theme is back at full at once. */
export function titleDuckRelease() {
  if (!ctx || !titleDuck) return;
  const now = ctx.currentTime, g = titleDuck.gain;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(1, now + T.TITLE_DUCK_BACK_SEC);
}
/** The title's theme (#200): keep it looping (fading in over fadeIn when it starts), or fade it out (null). Straight to
 *  the PC's own output, outside Age of Judgment's console chain: the title is the real game's, not the MMO's. */
export function titleMusic(cue: string | null, fadeIn: number, fadeOut: number, level = 1) {
  if (!ctx || !gameBus) return;
  titleSlot = playSlot(titleSlot, cue, level, titleDest() ?? gameBus, fadeIn, fadeOut, false);   // #418: level 0 holds it silent, keeping its place
}
export const titleMusicNow = () => (titleSlot ? titleSlot.cue : null);
/** For the tests (#418): the theme's level asked for and its gain now, as a share of its mix (1 = full), and where it is in its loop. */
export const titleMusicLevel = () => (titleSlot && ctx ? { level: titleSlot.level, gain: titleSlot.gain.gain.value / (MIX[titleSlot.cue] ?? 0.3), pos: slotPos(titleSlot, ctx.currentTime) } : null);
/** The sound's state (#199): 'none' before the title opens it; 'suspended' where the browser blocks sound until a
 *  gesture; 'running'. */
export const audioState = (): string => (ctx ? ctx.state : 'none');
/** For the tests (#200): a loop's seam, as it plays. [the biggest sample step across the seam, the loop's own 99.9th
 *  percentile step]: a click shows as a seam step well over the loop's own. */
export function loopSeam(cue: string): [number, number] | null {
  const b = buffers[cue]?.[0], lp = loopAt[cue]; if (!b || !lp) return null;
  let seam = 0; const steps: number[] = [];
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c), a = Math.round(lp[0] * b.sampleRate), e = Math.round(lp[1] * b.sampleRate);
    for (let k = -64; k < 64; k++) { const i = k < 0 ? e + k : a + k, j = k + 1 < 0 ? e + k + 1 : a + k + 1; seam = Math.max(seam, Math.abs(d[j] - d[i])); }
    for (let i = a; i < e - 1; i += 7) steps.push(Math.abs(d[i + 1] - d[i]));
  }
  steps.sort((x, y) => x - y);
  return [seam, steps[Math.floor(steps.length * 0.999)]];
}
/** For the tests (#246): the step exactly across a loop's seam (its last sample to its first, the biggest over the channels)
 *  and the loop's own 99.9th percentile step. A seam in the right place steps no more than the loop does anywhere. */
export function loopSeamStep(cue: string): [number, number] | null {
  const b = buffers[cue]?.[0], lp = loopAt[cue]; if (!b || !lp) return null;
  let seam = 0; const steps: number[] = [];
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c), a = Math.round(lp[0] * b.sampleRate), e = Math.round(lp[1] * b.sampleRate);
    seam = Math.max(seam, Math.abs(d[a] - d[e - 1]));
    for (let i = a; i < e - 1; i += 3) steps.push(Math.abs(d[i + 1] - d[i]));
  }
  steps.sort((x, y) => x - y);
  return [seam, steps[Math.floor(steps.length * 0.999)]];
}
/** Whether a cue has decoded (the title's press falls back to the click until its own has). */
export const cueReady = (cue: string) => !!buffers[cue]?.length;
/** The PC's own music (#164): Excel's mall wave while Excel is in front, picking up where it was left. */
export function deskMusic(cue: string | null, level = 1) {
  if (!ctx || !gameBus) return;
  desk = playSlot(desk, cue, level, gameBus, T.DESK_MUSIC_FADE_IN_SEC, T.DESK_MUSIC_FADE_OUT_SEC, true);
}
let aojOpen = 1;
/** Age of Judgment's window sound (#164): shut (0) while Excel is in front, music and effects alike; it plays on. */
export function setAojSound(open: number) {
  if (!ctx || !aojOut || Math.abs(open - aojOpen) < 0.01) return;
  aojOpen = open;
  aojOut.gain.setTargetAtTime(open, ctx.currentTime, T.AOJ_MUTE_SEC / 3);
}
let pcOpen = true;
/** He is out of the room (#648): nothing from his PC is heard, Age of Judgment, its chimes, the desk's music and his fist on the desk alike. It all plays on, silent. */
export function setPcSound(open: boolean) {
  if (!ctx || !pcOut || open === pcOpen) return;
  const g = pcOut.gain, t = ctx.currentTime; pcOpen = open; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(open ? 1 : 0, t + T.PC_AWAY_SEC);
}
export const pcSoundNow = () => pcOpen;
/** For tests: how loud the PC alone comes out (dB full scale; -120 silent). */
let pcMeter: AnalyserNode | null = null;
export function pcLevel(): number { if (!ctx || !pcOut) return -120; if (!pcMeter) { pcMeter = ctx.createAnalyser(); pcMeter.fftSize = 8192; pcOut.connect(pcMeter); } const d = new Float32Array(8192); pcMeter.getFloatTimeDomainData(d); let e = 0; for (const v of d) e += v * v; return 10 * Math.log10(e / d.length + 1e-12); }
/** For tests: how loud the game comes out right now (RMS of the master, dB full scale; -120 silent). */
let meterNode: AnalyserNode | null = null;
export function outputLevel(): number {
  if (!ctx || !master) return -120;
  if (!meterNode) { meterNode = ctx.createAnalyser(); meterNode.fftSize = 8192; master.connect(meterNode); }
  const d = new Float32Array(meterNode.fftSize); meterNode.getFloatTimeDomainData(d);
  let e = 0; for (const v of d) e += v * v;
  return 10 * Math.log10(e / d.length + 1e-12);
}
/** For tests: the track playing and its level. */
export const musicNow = () => (mus ? { cue: mus.cue, level: mus.level, t0: mus.t0 } : null);   // t0: the audio time it starts (Judgment after the Vault's drop, #246)
export const deskMusicNow = () => (desk ? { cue: desk.cue, level: desk.level } : null);
export const aojSoundNow = () => aojOpen;
export const stopAmbience = () => ambience(null);
/** For tests: what is looping now. */
export const ambienceNow = () => (amb ? { cue: amb.cue, room: amb.room, level: amb.level } : null);
export const loopPoints = () => ({ ...loopAt });
/** Which loop an activity has (for apartment.ts). */
export const ambienceFor = (activity: string) => AMBIENCE[activity] ?? null;

// ---------- generated tones (the RPG, phone UI, fallbacks) ----------

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.3, when = 0, slideTo?: number, bus: Bus = 'game') {
  const dest = out(bus);
  if (!ctx || !dest) return;
  const t0 = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(dest);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur: number, vol: number, cutoff: number, when = 0, bus: Bus = 'game', type: BiquadFilterType = 'lowpass') {
  const dest = out(bus);
  if (!ctx || !dest) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = cutoff;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(dest);
  src.start(t0);
}


// ---------- the town portal's synthesised cues (#309; placeholders like the mockup's, the stock SFX plan replaces them) ----------
let tpNoiseBuf: AudioBuffer | null = null;
const tpEnv = (g: GainNode, t: number, a: number, peak: number, dur: number) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
/** Filtered noise: a sweep from f0 to f1 over dur, rising over a to peak, then gone. */
function tpNoise(when: number, dur: number, f0: number, f1: number, q: number, peak: number, type: BiquadFilterType = 'bandpass', a = dur * 0.3) {
  const dest = out('game'); if (!ctx || !dest) return;
  if (!tpNoiseBuf) { tpNoiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = tpNoiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + when, s = ctx.createBufferSource(); s.buffer = tpNoiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain(); tpEnv(g, t, a, peak, dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.05);
}
/** A tone sliding f0 to f1 over dur, rising over a to peak, then gone. */
function tpTone(when: number, f0: number, f1: number, dur: number, peak: number, type: OscillatorType = 'sine', a = 0.01) {
  const dest = out('game'); if (!ctx || !dest) return;
  const t = ctx.currentTime + when, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain(); tpEnv(g, t, a, peak, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}

/** Bell-ish loot pings: more notes and more shimmer per rarity. Legendary gets its own fanfare. */
function lootTone(r: number) {
  const base = [330, 392, 494, 587][r];
  for (let i = 0; i <= r; i++) {
    const f = base * (1 + i * 0.25);
    tone(f, 0.16 + r * 0.03, 'triangle', 0.13 + r * 0.03, i * 0.07);
    tone(f * 2.76, 0.08, 'sine', 0.03 + r * 0.015, i * 0.07);
  }
  if (r >= 3) { tone(base / 2, 0.3, 'triangle', 0.12); noise(0.25, 0.06, 6000, 0.05, 'game', 'highpass'); }
}

let fallenRainH: { src: AudioBufferSourceNode; g: GainNode } | null = null;   // the rain under a still (#234, #256)
let downAt = -1;

// ---------- the RPG's helpers (#155) ----------
const PAN_FOE = 0.22, PAN_PARTY = -0.22;
const BOSS_MOVE = new Set(['smash', 'toll', 'execute']);   // the bosses' moves come through the speakers
const lastAt: Record<string, number> = {};
const dieNext: Record<string, number> = {};
/** An RPG cue heard at most once per `gap` s (a Fire hitting five, a swarm biting five times). True when it played or
 *  was just heard; false when it is not loaded (the caller's tone then). */
function rpg(cue: string, o: PlayOpts = {}, gap = 0.05): boolean {
  if (!ctx || !buffers[cue]?.length) return false;
  const now = ctx.currentTime;
  if (now - (lastAt[cue] ?? -9) < gap) return true;
  lastAt[cue] = now;
  return play(cue, o);
}
/** The wind-ups playing, by who makes them. */
const winds = new Map<number, { src: AudioBufferSourceNode; g: GainNode }>();
function windStop(uid: number, fade = 0.05, after = 0) {   // after: seconds the wind-up still plays (B2, #493: to Bash's contact)
  const w = winds.get(uid);
  if (!w || !ctx) return;
  winds.delete(uid);
  const t = ctx.currentTime + after;
  w.g.gain.cancelScheduledValues(t); w.g.gain.setValueAtTime(w.g.gain.value, t); w.g.gain.linearRampToValueAtTime(0, t + fade);
  try { w.src.stop(t + fade + 0.02); } catch { /* already stopped */ }
}

let doorShutAsked = -1;
/** The door's shut asked for in the last second (V2): taken once by ui/door.ts. */
export function takeDoorShut(): boolean {
  const asked = doorShutAsked >= 0 && performance.now() - doorShutAsked < 1000; doorShutAsked = -1; return asked;
}
export const sfx = {
  // ----- her (apartment bus) -----
  /** Her footsteps. loud 0..1 (quiet room-to-room moves use the soft ones). */
  step(loud: number) {
    if (!play(loud < 0.3 ? 'stepsoft' : 'step', { bus: 'apt', vol: 0.35 + loud, lowpass: 700 + loud * 3200, jitter: 0.05 }))
      noise(0.09, 0.25 + loud * 0.6, 300 + loud * 300, 0, 'apt');
  },
  /** A step that the headset does not muffle (Earplugs of Peace). */
  stepClear(loud: number) { if (!play('step', { bus: 'game', vol: 0.25 + loud * 0.6, lowpass: 900 + loud * 2000, jitter: 0.05 })) noise(0.09, 0.15 + loud * 0.4, 300 + loud * 300, 0, 'game'); },
  handle() { if (!play('latch', { bus: 'room' })) { tone(900, 0.05, 'square', 0.15, 0, undefined, 'room'); tone(500, 0.08, 'square', 0.15, 0.06, undefined, 'room'); } },   // your door's own handle: in your room
  door() { if (!play('door', { bus: 'room' })) tone(180, 0.5, 'sawtooth', 0.08, 0, 120, 'room'); },
  /** The rules end a visit (systems/visits.ts endVisit): the door's shut is asked for, and the doorway's view plays it when the door
   *  visibly shuts (V2: after her leave beat, ui/door.ts), or at once when there is no beat. */
  doorClose() { doorShutAsked = typeof performance !== 'undefined' ? performance.now() : 0; },
  doorCloseNow() { play('doorclose', { bus: 'room' }); },
  /** She arrives at an activity. */
  aptStart(_id: string, _room: Room) {},   // her arrival's sound is her first stage's now (H3: the toilet's lock, the bath's tap filling it)
  /** Her stage's one-shot or tick (H3, data/herStages.ts), through the door like the rest of her. */
  herCue(cue: string, _room: Room) { play(cue, { bus: 'apt' }); },
  /** Every few seconds while she is at it (on top of the loop). */
  aptTick(id: string, _room: Room) {
    if (id === 'tv' && Math.random() < T.TV_LAUGH_CHANCE) play('laugh', { bus: 'apt', vol: 0.7 + Math.random() * 0.5 });
    if (id === 'sleep' && Math.random() < T.SLEEP_BREATH_CHANCE) play('breath', { bus: 'apt' });
  },
  /** The sound that ends each activity: credits, the kettle clicks off, the tap, the hair dryer, a goodbye. */
  endCue(id: string, _room: Room, late = false) {
    if (id === 'tea') { play('kettleoff', { bus: 'apt' }); play('kettle_pour', { bus: 'apt', when: 1.3 }); play(late ? 'stir_cocoa' : 'stir_tea', { bus: 'apt', when: late ? 2.0 : 2.4 }); return; }   // H3: the click, the pour, the stir (cocoa after 23:00: longer, scraping)
    if (id === 'phone') { play('her_okay', { bus: 'apt' }); play('bye', { bus: 'apt', when: 1.6 }); return; }   // H3: "okay... okay", then "bye, love you"
    const c = END_CUE[id]; if (c) play(c, { bus: 'apt' });
  },
  plates() { play('plate', { bus: 'apt', jitter: 0.04 }) || tone(2600 + Math.random() * 500, 0.05, 'triangle', 0.07, 0, undefined, 'apt'); },
  hum() { play('hum', { bus: 'apt', lowpass: 2400 }) || tone(440, 0.35, 'sine', 0.05, 0, 449, 'apt'); },
  /** Her voice calling you: 0 "babe?" (the tease), 1 "baaabe.", 2 "babe, towel!", 3 "babe, wine?" (from the bathroom). */
  /** Her question murmur (0.264.0; her-voice.md): 0 "mm?", 1 "hm?", 2 "mm-hm?". Through the speakers like the typing blip, never muffled by the headset (she does not play it then). */
  herMurmur(k: number) { play('her_ask', { bus: 'loud', variant: k }); },
  babe(k: number, _room?: Room) { play('babe', { bus: 'apt', variant: k }) || tone(520, 0.3, 'sine', 0.05, 0, 600, 'apt'); },
  creak() { play('creak', { bus: 'room' }) || tone(140, 0.4, 'sawtooth', 0.04, 0, 210, 'room'); },   // your door
  doorOpen() { play('creak', { bus: 'room', rate: 0.8, vol: 0.8 }) || tone(120, 0.5, 'sawtooth', 0.03, 0, 170, 'room'); },   // the slit opening (H4): the Kenney creak, slower
  bark() { if (!play('bark', { bus: 'room' })) { tone(420, 0.09, 'sawtooth', 0.14, 0, 300, 'room'); tone(380, 0.12, 'sawtooth', 0.14, 0.14, 260, 'room'); } },   // the dog is at your desk
  whine() { play('whine', { bus: 'room', jitter: 0.05 }) || tone(900, 0.5, 'sine', 0.06, 0, 1300, 'room'); },

  // ----- the desk -----
  ring() { for (let i = 0; i < 4; i++) { tone(880, 0.08, 'sine', 0.2, i * 0.16); tone(660, 0.08, 'sine', 0.2, i * 0.16 + 0.08); } },
  ping() { tone(1320, 0.08, 'sine', 0.25); tone(1760, 0.12, 'sine', 0.2, 0.08); },
  chatIn() { tone(1175, 0.04, 'sine', 0.12); tone(1568, 0.06, 'sine', 0.09, 0.04); },   // a bubble lands in Monday's chat (#102): soft, they come fast
  // the smart home (#57): synthesised until they get files
  doorbell() { tone(784, 0.45, 'sine', 0.16, 0, undefined, 'apt'); tone(622, 0.7, 'sine', 0.16, 0.42, undefined, 'apt'); },
  timer() { for (let k = 0; k < 3; k++) tone(2093, 0.07, 'square', 0.05, k * 0.18, undefined, 'apt'); },
  vacuum() { noise(1.6, 0.05, 900, 0, 'apt'); tone(118, 1.6, 'sawtooth', 0.025, 0, 126, 'apt'); },
  vibCall() { if (!play('buzz')) for (let i = 0; i < 14; i++) tone(148 + (i % 2) * 9, 0.05, 'sawtooth', 0.09, i * 0.05); },
  vibMsg() { if (!play('buzzmsg')) for (const w of [0, 0.22]) for (let i = 0; i < 3; i++) tone(162, 0.045, 'sawtooth', 0.09, w + i * 0.045); },
  key() { play('key', { jitter: 0.06 }) || tone(1200 + Math.random() * 200, 0.03, 'square', 0.05); },
  click() { tone(700, 0.03, 'square', 0.08); if (ctx) { heardAt.push(['ui_click', ctx.currentTime]); if (heardAt.length > 300) heardAt.shift(); } },   // #429: logged, so a test can prove the break never ticks
  tick() { tone(1500, 0.02, 'sine', 0.05); },   // T5 (#284): a callout's wrong input nudges its keycap: this soft tick
  nope() { tone(330, 0.05, 'square', 0.05); tone(220, 0.07, 'square', 0.05, 0.06); },   // a click the night's hold refused (#173)
  hiss(_loud: boolean) { play('can') || noise(0.35, 0.12, 2500, 0, 'game', 'highpass'); },
  /** #428 the can opening: Paweł's recording (the pop and the hiss in one); the synthesised pop went with it. */
  canOpen() { play('fuel_can_open') || play('can') || noise(0.45, 0.16, 3000, 0.05, 'game', 'highpass'); },
  fridge() { play('fridge') || tone(180, 0.3, 'sawtooth', 0.06, 0, 120); },
  /** A can hits the bin. p 0..1 = how hard. */
  clank(p: number) { play('tin', { vol: 0.3 + p * 0.8, jitter: 0.08 }) || tone(1900 + Math.random() * 900, 0.05, 'triangle', 0.05 + p * 0.18); },
  binDrop() { play('bin') || noise(0.12, 0.12, 3500, 0.02); },
  /** #401: a can rolling on the floor: one soft tin tick of its rattle (k 0 to 1, how fast it rolls) */
  rattle(k: number) { play('tin', { vol: 0.05 + 0.2 * k, jitter: 0.18, lowpass: 1400 + 2600 * k }) || noise(0.03, 0.03 + 0.06 * k, 1800 + 2000 * k, 0); },
  /** #404 his gulp, one per mouthful: the three takes in turn (k counts his gulps). */
  gulp(k: number) { play('fuel_gulp', { variant: k }) || tone(160, 0.12, 'sine', 0.25, 0, 90); },
  /** #404 the can's glug on a surge: higher as the can empties (left 1 = full, 0 = empty; the five glugs low to high). */
  glug(left: number) { const n = cueVariants('fuel_glug'); if (n) play('fuel_glug', { variant: Math.min(n - 1, Math.floor((1 - left) * n)) }); },
  /** #404 he chokes on it (the overflow): on top of everything. #428: Paweł's recording, one file at a random pitch of plus or minus
   *  FUEL_COUGH_JITTER so repeats don't sound copied. */
  cough() {
    const s = start('fuel_cough', { jitter: T.FUEL_COUGH_JITTER });
    if (!s) { noise(0.2, 0.15, 900); return; }
    coughAt = ctx!.currentTime; coughEnd = coughAt + (s.src.buffer?.duration ?? 0) / (s.src.playbackRate.value || 1);
  },
  /** #428 his satisfied ahh as his mouth closes after a drink of HALF or more: a cough in the last FUEL_AHH_COUGH_SEC makes it wait until
   *  the cough has finished. A plain cue, so the break's step changes never cut it; the break's music dips under it like a stinger. */
  ahh() {
    if (!ctx) return;
    const now = ctx.currentTime, when = now - coughAt < T.FUEL_AHH_COUGH_SEC ? Math.max(0, coughEnd - now) : 0;
    const s = start('fuel_ahh', { when }); if (!s) return;
    const t0 = now + when, dur = s.src.buffer?.duration ?? 0;
    ahhLog = { t0, ended: -1 }; const log = ahhLog, c = ctx; s.src.onended = () => { log.ended = c.currentTime; };
    fuelMusicDip(t0, t0 + dur * T.FUEL_MUS_STING_HOLD, T.FUEL_MUS_STING_DB, T.FUEL_MUS_STING_BACK_SEC);
  },
  // the Goblin Fuel break (#61): drawer runners, the tab's pop, spills
  drawerSlide(v: number) { noise(0.07, 0.03 + v * 0.05, 700 + v * 900); },
  drawerThunk() { tone(90, 0.09, 'sine', 0.3, 0, 55); noise(0.05, 0.08, 900); },
  tabCreak() { tone(2400 + Math.random() * 600, 0.015, 'square', 0.03); },
  splash() { noise(0.09, 0.07, 1600 + Math.random() * 800); },
  /** #428 the can set on the desk: Paweł's recording (the tin tick and the low tone before it, as the fallback). */
  canOnDesk() { if (play('fuel_can_desk')) return; play('tin', { vol: 0.25, jitter: 0.05 }) || tone(1400, 0.04, 'triangle', 0.1); tone(140, 0.06, 'sine', 0.2, 0, 90); },
  monClick() { tone(1900, 0.012, 'square', 0.05); tone(95, 0.12, 'sine', 0.05, 0.01, 60); noise(0.03, 0.03, 2500, 0.005); },
  lick() { noise(0.08, 0.1, 1800); },
  kiss() { tone(1600, 0.05, 'sine', 0.12, 0, undefined, 'loud'); noise(0.05, 0.08, 4000, 0.02, 'loud'); },   // hers, not the PC's: heard as he comes back from the couch (#650)
  plug() { tone(300, 0.04, 'square', 0.15); tone(1200, 0.03, 'square', 0.1, 0.04); },
  buzz() { tone(110, 0.25, 'sawtooth', 0.12, 0); tone(110, 0.25, 'sawtooth', 0.12, 0.35); },
  flip() { noise(0.12, 0.15, 1200); tone(240, 0.06, 'square', 0.08, 0.1); },

  // ----- the RPG (game bus): Age of Judgment's own sounds (#155), console samples (tools/sfx/aoj_sfx.py). The tones
  // only play until the bank has loaded. The party sits left in the stereo field, the enemies right. -----
  /** A blow lands on an enemy: the weapon's own (slash, stab, bolt, smite, bash, backstab, fire, frost); a crit's crunch
   *  over it. 'none': the cast has its own sound (Cataclysm). */
  strike(kind: string, crit: boolean) {
    if (kind === 'none') return;
    if (kind === 'bash' && buffers.rpg_bash?.length) {   // #562: one heavy blow at the picture's contact, a crit's crunch with it, not at the press; several targets are one blow
      const c = T.BASH_FX.contactSec;
      if (ctx && ctx.currentTime - (lastAt.rpg_bash ?? -9) >= 0.045) hitGap(c);
      rpg('rpg_bash', { pan: PAN_FOE, jitter: 0.04, hit: true }, 0.045);
      if (crit) { rpg('rpg_crit', { pan: PAN_FOE, jitter: 0.04, when: c, hit: true }, 0.06); duck('crit'); }
      return;
    }
    if (!rpg('rpg_' + kind, { pan: PAN_FOE, vol: crit ? 1.15 : 1, jitter: 0.05 }, 0.045)) { if (crit) { tone(440, 0.1, 'square', 0.12, 0, 220); noise(0.08, 0.15, 2000); } else tone(220, 0.06, 'square', 0.08, 0, 110); }
    if (crit) { rpg('rpg_crit', { pan: PAN_FOE, jitter: 0.04 }, 0.06); duck('crit'); }
  },
  /** An enemy's blow on a hero: steel on mail, a bite (Ironwings, Cherubs), a hex (the Confessor). */
  /** K2 (#377): a hero starts hanging on (one low heartbeat) / a pip breaks (a quieter beat). The AOJ chain, not looping. */
  hangOn() { rpg('rpg_hang_on', { pan: PAN_PARTY }, 0.2); },
  hangPip() { rpg('rpg_hang_pip', { pan: PAN_PARTY }, 0.08); },
  hurt(kind: 'hurt' | 'bite' | 'hex') { rpg('rpg_' + kind, { pan: PAN_PARTY, jitter: 0.05 }, 0.06) || tone(160, 0.06, 'square', 0.06, 0, 90); },
  /** A miss: Smoke Bomb, a dodge, a drowsy swing. */
  whiff(party = true) { rpg('rpg_whiff', { pan: party ? PAN_PARTY : PAN_FOE }, 0.08); },
  /** A skill or an ultimate: each has its own (taunt, backstab, smoke, mend, ward, laststand, heist, cataclysm, miracle). */
  skill(id: string) { rpg('rpg_' + id, {}, 0.05) || tone(520, 0.12, 'triangle', 0.18, 0, 1040); duck(['laststand', 'heist', 'cataclysm', 'miracle'].includes(id) ? 'ult' : 'skill'); },
  /** A skill pressed and cast (#192): the stone key going down under the skill's own sound, so the press answers. */
  press() { rpg('rpg_press', {}, 0.04); },
  /** Skills that sound in their blows (Bash, Backstab, Fire, Frost) dip the music too. */
  duck(kind: 'skill' | 'crit' | 'ult') { duck(kind); },
  /** The realm's UI, each kind of click its own (#192): a tab or a hero picked, something selected, a card under the
   *  pointer, a floor chosen (the seal), something put away, a switch, a step on a dial. */
  uiTab() { rpg('rpg_tab', {}, 0.03) || tone(700, 0.03, 'square', 0.08); },
  uiSelect() { rpg('rpg_select', { jitter: 0.03 }, 0.03) || tone(700, 0.03, 'square', 0.08); },
  uiHover() { rpg('rpg_hover', { jitter: 0.05 }, 0.05); },
  uiStamp() { rpg('rpg_stamp', {}, 0.1); },
  uiClose() { rpg('rpg_close', {}, 0.05); },
  /** Run picks: the bar filled and a pick waits; taken one after another, each a step higher (placeholder: the select tick, louder). */
  pickReady(step = 0) { rpg('rpg_select', { vol: 1.8, rate: 1 + 0.06 * Math.min(8, step) }, 0.05) || tone(880 * (1 + 0.06 * step), 0.05, 'square', 0.12); },
  uiToggle(on: boolean) { rpg('rpg_toggle', { variant: on ? 0 : 1 }, 0.05); },
  uiTick() { rpg('rpg_tick', { jitter: 0.03 }, 0.03); },
  /** The Priest heals one hero. */
  healOne() { rpg('rpg_heal', { pan: PAN_PARTY }, 0.2) || (tone(660, 0.1, 'sine', 0.15), tone(990, 0.15, 'sine', 0.15, 0.08)); },
  /** A hero back on his feet (the shrine, a feather). */
  revive() { rpg('rpg_revive', {}, 0.3) || (tone(660, 0.1, 'sine', 0.15), tone(990, 0.15, 'sine', 0.15, 0.08)); },
  /** The Confessor mends one of them. */
  darkMend() { rpg('rpg_darkmend', { pan: PAN_FOE }, 0.4); },
  shieldBreak() { rpg('rpg_shieldbreak', { pan: PAN_FOE, when: T.BASH_FX.contactSec, hit: true }) || (tone(440, 0.1, 'square', 0.12, 0, 220), noise(0.08, 0.15, 2000)); },
  /** A mark cashed in (Shatter, Backstab on Stagger, Fire on Stagger). */
  combo() { rpg('rpg_combo', { pan: PAN_FOE }, 0.08) || tone(880, 0.12, 'square', 0.1, 0, 1320); },
  /** A hero levels up (several at once: heard once). */
  levelUp() { rpg('rpg_levelup', {}, 0.4) || [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.12, i * 0.08)); },
  /** Not now (a skill not ready, the wrong slot, locked, too poor): a latch that will not give. */
  refuse() { rpg('rpg_refuse', {}, 0.08) || tone(200, 0.25, 'sawtooth', 0.15, 0, 90); },
  /** The realm's own buttons (the town's tabs, the tree, the heroes, a service). */
  ui() { rpg('rpg_select', { jitter: 0.03 }, 0.03) || tone(700, 0.03, 'square', 0.08); },   // #192: the old soft tick was 40 dB down
  /** A named RPG cue with nothing else to it: swap, page, pickup, equip, unequip, drop, lock, gold, sell, souls, list,
   *  build, tree, respec, curio, pick, chest, groan, curse, sneak, withdraw, floor; loud: through the speakers (a crash,
   *  the potion rack: they make Noise). */
  aoj(cue: string, loud = false) { rpg('rpg_' + cue, loud ? { bus: 'loud' } : {}, 0.05) || tone(700, 0.03, 'square', 0.08); },
  /** A big move winds up (smash, toll, execute: the bosses; hook, shove: the line-breakers): its sound runs for the
   *  wind-up and is cut where the move lands, is stopped or its maker dies. */
  windup(move: string, uid: number) {
    windStop(uid);
    const w = start('rpg_wind_' + move, { bus: BOSS_MOVE.has(move) ? 'loud' : 'game', pan: PAN_FOE });
    if (w) winds.set(uid, w);
    else if (ctx) { tone(110, 1.4, 'sawtooth', 0.12, 0, 330, 'loud'); tone(55, 1.4, 'square', 0.08, 0, 110, 'loud'); }
  },
  /** The move lands. */
  /** A heavy hit landing on the party (#375): a deep thud under Smash's and EXECUTE's own cues, through the game (muted with it in Excel). */
  heavy() { play('rpg_heavy', { variant: 0 }); },
  land(move: string, uid: number) {
    windStop(uid, 0.02);
    if (!play('rpg_' + move, { bus: BOSS_MOVE.has(move) ? 'loud' : 'game', pan: move === 'toll' ? PAN_FOE : 0.1 })) { tone(70, 0.5, 'sawtooth', 0.25, 0, 35, 'loud'); noise(0.4, 0.4, 900, 0, 'loud'); }
  },
  /** Bash stops the SMASH. */
  interrupt(uid: number) { windStop(uid, 0.02, T.BASH_FX.contactSec); play('rpg_interrupt', { pan: PAN_FOE, hit: true }) || sfx.good(); },   // B2 (#493): the wind-up cuts off at once at the contact
  /** An enemy crumbles (#154): its own kind's fall (DIE_CUE), a boss its own; a swarm's bodies one by one. Several at
   *  once (a Fire, a Cataclysm) follow each other a moment apart; the variant follows the corpse (no random draw). */
  die(cue: string, uid: number, boss: boolean, wait = 0) {   // wait: killed by a Bash, it falls at the contact (#558)
    windStop(Math.floor(uid / 8), 0.08);
    if (!ctx) return;
    const now = ctx.currentTime + wait, next = dieNext[cue] ?? 0, when = Math.max(0, next - now);
    if (!boss && when > (cue === 'die_cherub' ? 0.25 : 0.5)) return;   // heard enough of those
    dieNext[cue] = now + when + (cue === 'die_cherub' ? 0.09 : 0.16);
    play(cue, { variant: uid, when: when + wait, pan: PAN_FOE, bus: boss ? 'loud' : 'game' });
  },
  /** Loot falls on the stone from a kill; one rare or better glints as it lands. */
  dropFloor(rare: boolean) { rpg('rpg_floordrop', { pan: PAN_FOE, when: 0.35 }, 0.1); if (rare) rpg('rpg_glint', { pan: PAN_FOE, when: 0.4 }, 0.2); },
  /** An item goes in the bag: its rarity's sound (r 0 to 3); the legendary its own. */
  loot(r: number) { if (r >= 4) sfx.legendary(); else rpg('rpg_loot', { variant: Math.max(0, r) }, 0.12) || lootTone(Math.max(0, r)); },
  /** The Appraiser reads it, then its rarity sounds. */
  identify(r: number) { rpg('rpg_identify', {}, 0.1); if (r >= 4) play('legendary', { when: 0.35 }) || sfx.legendary(); else play('rpg_loot', { variant: r, when: 0.35 }) || lootTone(r); },
  /** Gold in the realm. */
  gold(when = 0) { rpg('rpg_gold', { when }, 0.1) || sfx.coin(); },
  /** A run blessing taken (curios): one each. */
  bless(k: number) { rpg('rpg_bless', { variant: k }, 0.1) || sfx.good(); },
  spotted() { rpg('rpg_spotted', { pan: PAN_FOE }, 0.3) || (tone(620, 0.07, 'square', 0.09, 0, 1240), tone(1240, 0.06, 'square', 0.07, 0.07)); },   // the next pack sees the party: "!" (#118)
  /** Through the portal (to the crypt, back to town). */
  portal() { rpg('rpg_portal', {}, 0.5) || tone(220, 0.6, 'triangle', 0.08, 0, 660); },
  /** The town portal's teleport home (#309), each cue as the game's clock passes it: the tear and the iron groan, the dark
   *  and the rain under it, the portal opening, a hero stepping out (i), the portal closing, a footstep on the way home. */
  tp(cue: 'teleport' | 'dark' | 'open' | 'out' | 'close' | 'step', i = 0) {
    // Tuned to D minor (D, F, A, C) so the cues sound like one family: soft sines and triangles, a bell on top, little hiss.
    const D = [293.66, 349.23, 440, 523.25, 587.33, 698.46, 880, 1046.5, 1174.7];
    if (cue === 'teleport') {
      tpTone(0, D[0], D[4] * 2, 1.0, 0.3, 'sine', 0.5); tpTone(0, D[0] * 1.006, D[4] * 2 * 1.006, 1.0, 0.22, 'triangle', 0.5);   // the rising glide, two voices a hair apart
      tpTone(0, 73.4, 73.4, 1.4, 0.35, 'sine', 0.25);                                                                           // a soft low D under it
      tpNoise(0.05, 0.9, 400, 3200, 1.2, 0.12, 'bandpass', 0.6);                                                                  // a breath of air
      [D[4], D[6], D[8]].forEach((f, k) => tpTone(0.75 + k * 0.06, f, f, 1.1, 0.16, 'sine', 0.01));                                // the bloom at the top: a bright D minor chord
    }
    else if (cue === 'dark') { tpTone(0, 73.4, 73.4, 1.4, 0.3, 'sine', 0.4); tpTone(0, 110, 110, 1.4, 0.18, 'sine', 0.5); tpNoise(0.1, 1.6, 700, 400, 0.6, 0.07, 'lowpass', 0.5); }
    else if (cue === 'open') {
      tpTone(0, D[0], D[0], 2.2, 0.16, 'sine', 0.5); tpTone(0, D[2], D[2], 2.2, 0.12, 'sine', 0.6); tpTone(0, D[4], D[4], 2.2, 0.08, 'triangle', 0.6);   // a pad: D, A, D
      [D[4], D[5], D[6], D[7], D[8]].forEach((f, k) => { tpTone(k * 0.09, f, f, 1.2, 0.2, 'sine', 0.006); tpTone(k * 0.09, f * 2.76, f * 2.76, 0.4, 0.04, 'sine', 0.004); });   // a bell run up the scale
    }
    else if (cue === 'out') {
      const f = [D[4], D[5], D[6], D[7]][i % 4];
      tpTone(0, f, f, 0.9, 0.24, 'sine', 0.005); tpTone(0, f * 2, f * 2, 0.5, 0.08, 'sine', 0.005); tpTone(0, f * 2.76, f * 2.76, 0.25, 0.04, 'sine', 0.004);   // a chime, one note higher each hero
      tpTone(0.04, 110, 55, 0.12, 0.4, 'sine', 0.004); tpNoise(0.04, 0.07, 800, 400, 1.2, 0.1, 'bandpass', 0.004);            // and his boot on wet stone
    }
    else if (cue === 'close') {
      [D[8], D[6], D[4], D[2]].forEach((f, k) => tpTone(k * 0.07, f, f * 0.98, 0.5, 0.16, 'sine', 0.006));                       // a falling glass run
      tpTone(0.2, 73.4, 36.7, 0.6, 0.5, 'sine', 0.01); tpNoise(0.2, 0.5, 1000, 250, 0.8, 0.1, 'bandpass', 0.05);                // the soft deep thump and a breath
    }
    else tpTone(0, 110, 55, 0.07, 0.08, 'sine', 0.003);
  },
  /** A boss or the Abbot slain: after his fall. */
  victory() { play('rpg_victory', { when: 1.2 }) || [523, 659, 784].forEach((f, i) => tone(f, 0.2, 'square', 0.1, 1.2 + i * 0.1)); },
  // Audio-first: each of these must be recognisable with Excel covering the screen.
  legendary() { if (!play('legendary')) [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.2, 'square', 0.14, i * 0.07)); },
  bagFull() { play('bagfull') || tone(330, 0.2, 'square', 0.1, 0, 220); },
  /** An item thrown in the bag's trash can (#148): the item window's Drop, the same sound (#217). */
  trash() { sfx.aoj('drop'); },
  goblin() { play('goblin') || [1200, 1400, 1200, 1500].forEach((f, i) => tone(f, 0.05, 'square', 0.08, i * 0.08)); },
  goblinCatch() { play('goblincatch') || sfx.good(); },
  goblinLost() { play('goblinlost') || tone(600, 0.3, 'triangle', 0.08, 0, 300); },
  /** A hero's death (#235): his own cry (three takes each), his fall and the toll under it. With Excel in front the
   *  game's sound is shut (#164) and the cry with it, unless Paweł's call lets it through (DOWN_CRY_IN_EXCEL): then it
   *  comes past the game's window, low and dull, as from the window behind. */
  cry(id: string, throughExcel: boolean) {
    const cue = `rpg_cry_${id === 'healer' ? 'priest' : id}`;
    if (throughExcel && aojOpen < 0.5) { play(cue, { direct: true, vol: T.DOWN_CRY_EXCEL_VOL, lowpass: T.DOWN_CRY_EXCEL_LOWPASS, pan: PAN_PARTY }); return; }
    play(cue, { pan: PAN_PARTY }) || sfx.down();
  },
  /** A dead hero's skill pressed (#235): a dull knock, no blow in it. */
  downTick() { rpg('rpg_down_tick', {}, 0.05) || tone(140, 0.06, 'sine', 0.12); },
  /** A hero back on his feet (#235): his group lights again; k: the k-th of a few at once, a little later each. */
  relight(k = 0) { play('rpg_relight', { when: k * T.DOWN_FX.riseGap }) || (tone(1568, 0.1, 'sine', 0.08, k * T.DOWN_FX.riseGap), tone(2093, 0.14, 'sine', 0.08, k * T.DOWN_FX.riseGap + 0.07)); },
  /** A hero goes down (once per moment, even when a slam drops three). The old toll: the cries' fallback. */
  down() { const now = ctx?.currentTime ?? 0; if (now - downAt < 0.4) return; downAt = now; play('down', { pan: PAN_PARTY }) || sfx.bad(); },
  /** A boss ENRAGED: one roar each (0 the Gaoler, 1 the Bellringer, 2 the Inquisitor, 3 the Abbot, also when he wakes). */
  enrage(k = 0) { play('enrage', { bus: 'loud', variant: k, pan: PAN_FOE }) || tone(80, 0.8, 'sawtooth', 0.2, 0, 60, 'loud'); },
  /** The party has fallen (#234): the wipe's dirge from FALLEN.dirge, and on its last chord he slams the desk (the Noise echo:
   *  real life, the desk slam). */
  fallen(B: { dirge: number; slam: number } = T.FALLEN) { for (const k of [...winds.keys()]) windStop(k, 0.1); if (!play('wipe', { when: B.dirge })) [233, 220, 208, 196].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.12, B.dirge + i * 0.3)); if (pcOpen) play('slam', { bus: 'loud', when: B.slam, vol: 0.8 }); },   // his fist on the desk: not while he is out of the room (#648)
  /** The Gaoler throws you out (#256): his voice (a growl through his muzzle; far off when he isn't on the floor), his keys,
   *  the turnkeys' boots and the drag, far thunder over the still. */
  gaolerSay(k: number, near: boolean) { play('rpg_gaoler_say', { variant: k, vol: near ? 1 : 0.5, lowpass: near ? undefined : 1400 }) || tone(70, 0.6, 'sawtooth', 0.12, 0, 55); },
  gaolerKeys(near: boolean) { play('rpg_gaoler_keys', { vol: near ? 1 : 0.45, lowpass: near ? undefined : 2200 }); },
  turnkeyStep(k: number) { play('rpg_fallen_step', { variant: k % 3, vol: 0.8 }); },
  turnkeyDrag() { play('rpg_turnkey_drag', {}); },
  thrownThunder() { play('rpg_thrown_thunder', { when: 0.6 }); },
  /** the_fall's thunder (the stills handoff 2): the launch's far thunder, low and pitched down, under the still. */
  stillThunder() { play('thunder_far', { rate: 0.72, lowpass: 900, vol: 0.9 }); },
  /** The rain under the Gaoler's still and a rainy still (#256): on with the still, faded out after. */
  fallenRain(on: boolean) {
    if (on && !fallenRainH) fallenRainH = start('rpg_fallen_rain', {});
    else if (!on && fallenRainH && ctx) { const { src, g } = fallenRainH, t = ctx.currentTime; fallenRainH = null; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.2); src.stop(t + 1.3); } catch { /* done */ } }
  },
  /** A body on the cathedral's steps (#234): stone, water, and each hero's own (0 plate, 1 leather, 2 robe, 3 staff). */
  fallenBody(k: number) { play('rpg_fallen_body', { variant: k }) || tone(90, 0.25, 'sine', 0.2, 0, 50); },
  // ----- shared by the desk and the RPG's old callers -----
  heal() { tone(660, 0.1, 'sine', 0.15); tone(990, 0.15, 'sine', 0.15, 0.08); },
  level() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.12, i * 0.08)); },
  /** The night's results (#205): an earned star's medallion lands, a soft bell a step higher each (k 0..2). */
  look(k = 0) { const f = 523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, k)] / 12); tone(f, 0.3, 'sine', 0.1); tone(f * 2, 0.22, 'sine', 0.035, 0.02); },   // the look's ring filling, a note higher each time (E4, #537)
  stamp() { noise(0.05, 0.2, 700); tone(130, 0.09, 'triangle', 0.22); tone(784, 0.28, 'triangle', 0.08, 0.09); tone(1175, 0.34, 'sine', 0.05, 0.16); },   // the Sweet star stamped (E4)
  star(k = 0) { const f = [784, 880, 988][k] ?? 784; tone(f, 0.2, 'triangle', 0.09); tone(f * 1.5, 0.28, 'sine', 0.05, 0.05); },
  bad() { tone(200, 0.25, 'sawtooth', 0.15, 0, 90); },
  good() { tone(660, 0.08, 'square', 0.12); tone(880, 0.12, 'square', 0.12, 0.07); },
  coin() { play('coins', { variant: 1 }) || (tone(1320, 0.05, 'square', 0.1), tone(1760, 0.12, 'square', 0.1, 0.06)); },
  /** The desk slam (him, in the room). */
  slam() { if (!play('slam', { bus: 'loud' })) { tone(70, 0.5, 'sawtooth', 0.25, 0, 35, 'loud'); noise(0.4, 0.4, 900, 0, 'loud'); } },
  /** Caught: only for her (the boss enrage has its own roar now). */
  eyeCaught() { play('cg_caught', { bus: 'loud' }); },     // the eye slams open, flies, lands in its slot (T.EYE's times are baked in)
  eyeLetOff() { play('cg_letoff', { bus: 'loud' }); },
  eyeSafe() { play('cg_safe', { bus: 'loud' }); },
  monitorOff() { play('cg_monoff', { bus: 'loud' }); },    // her 3rd catch: the button, the backlight dying
  monitorOn() { play('cg_monon', { bus: 'loud' }); },
  plugPull() { play('cg_plug', { bus: 'loud' }); },        // the plug out of the wall, the speakers' pop, the PC's fans running down
  /** Her dress zip (big teases §4): Paweł's clack a step, `at` 0..1 of the way down, `sec` into this frame (so a fast pull stays even); its pitch climbs with the way.
   *  It is a tick, then the clack: a step on its own is the whole of it, the steps of a pull that runs are the clack alone. */
  zipClack(at: number, sec = 0) {
    const now = audioTime(), want = now + sec, whole = want - zipLast > T.ZIP_WHOLE_SEC, cue = whole ? 'zip_step' : 'zip_hit', rate = zipRate(at);
    const t = Math.min(Math.max(want, zipLast + T.ZIP_GAP_SEC), want + 0.08);   // a late frame never lands two on top of each other
    zipLast = t + (whole ? T.ZIP_TICK_SEC / rate : 0); play(cue, { bus: 'loud', when: t - now, rate, vol: 0.85 + 0.15 * at, offset: onsetAt[cue] });
  },
  zipSlip() { play('stepsoft', { bus: 'loud', vol: 0.8, rate: 1.5 }); },   // her strap, the cloth
  zipSnag() { play('zip_snag', { bus: 'loud', offset: onsetAt.zip_snag }); },
  zipEnd() { play('zip_end', { bus: 'loud', offset: onsetAt.zip_end }); },
  /** A desk tease (#602): she is suddenly there, two soft steps right beside him; his mouse tugged by its cable; his hand on her knee. */
  teaseIn() { play('stepsoft', { bus: 'loud', vol: 0.9 }); play('stepsoft', { bus: 'loud', vol: 0.7, when: 0.26 }); },
  teaseTug() { play('mouse', { bus: 'loud', rate: 0.8 }); play('stepsoft', { bus: 'loud', vol: 0.5, when: 0.03 }); },
  teaseCloser() { play('stepsoft', { bus: 'loud', vol: 0.45, rate: 0.85 }); },
  teaseTouch() { play('tap', { bus: 'loud', vol: 0.6, rate: 0.7 }); },
  /** The foot massage (#621): what she and his hand sound like. 'mm' is her own murmur; a stroke a time while he rubs, `v` 0..1 how fast. */
  rub(k: string) { const L = { bus: 'loud' as const }; if (k === 'mm') play('her_ask', { ...L, rate: 0.9 }); else if (k === 'buzz') play('buzz', L); else if (k === 'thump') play('rub_cushion', L); else if (k === 'splash') play('rub_foam', L); else if (k === 'clink') play('rub_glass', L); else play('rub_' + k, L); },
  /** The clasp (#631): the hooks, the band, the lace; her voice is the massage's and the towel's. */
  clasp(k: string) { const L = { bus: 'loud' as const }; if (k === 'hm') play('her_ask', { ...L, rate: 0.98 }); else if (k === 'ow') play('rub_ow', L); else if (k === 'laugh') play('towel_laugh', L); else if (k === 'what') play('towel_what', L); else if (k === 'cloth') play('towel_cloth', L); else play('clasp_' + k, L); },
  /** The towel (#629): her, the cloth and the water. 'hm' and 'mm' are her own murmur. */
  towel(k: string) { const L = { bus: 'loud' as const }; if (k === 'hm' || k === 'mm') play('her_ask', { ...L, rate: k === 'mm' ? 0.9 : 0.98 }); else play('towel_' + k.toLowerCase(), L); },
  /** The bed ladder (#625): her and the sheets. 'hm' and 'mm' are her own murmur. */
  bed(k: string) { const L = { bus: 'loud' as const }; if (k === 'hm' || k === 'mm') play('her_ask', { ...L, rate: k === 'mm' ? 0.88 : 0.95 }); else play('bed_' + k, L); },
  /** She bursts in and he is caught: the door hits the wall. */
  burst() { if (!play('cg_burst', { bus: 'loud' })) sfx.sting(); },
  /** Her picture with no door in it: he turned back to the game while she stood there, or she holds the cables. */
  turn() { if (!play('cg_turn', { bus: 'loud' })) sfx.sting(); },
  sting() { [233, 247, 370, 392].forEach(f => tone(f, 0.6, 'sawtooth', 0.22, 0, undefined, 'loud')); noise(0.5, 0.5, 4000, 0, 'loud'); },
};

/** Debug board (dev panel): play any cue as it would sound next door. */
export function audition(cue: string) {
  initAudio();
  if (cue === 'mus_excel') { deskMusic(desk?.cue === cue ? null : cue); return; }   // the PC's track (#164)
  if (cue.startsWith('mus_')) { music(mus?.cue === cue ? null : cue); return; }   // a track: on, or off again
  if (LOOP_SEC[cue]) { ambience(amb?.cue === cue ? null : cue, 'living'); return; }
  play(cue);
}
