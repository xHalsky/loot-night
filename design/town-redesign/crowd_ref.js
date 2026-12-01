// ===========================================================================
// RAVENHOLD'S CROWD: townsfolk you can see, Age of Judgment players among them, MMO chat bubbles.
// Three directions on the same town (aojTown): A outlined, B bigger, C lit. 'now' is the approved town.
// The people are drawn after the rain (streaks no longer cut through a 6 px figure), sorted by their feet.
// ===========================================================================

// ---- the chat: short, stereotypical MMO lines (no real game named, no em dashes). One speaker at a time.
const MMO_LINES = [
  'WTS +7 sword, PM me', 'WTB mana potions', 'LFG crypt, need heals', 'LF1M tank then go', 'lol', 'afk 5 min', 'brb',
  'gg', 'inv pls', 'anyone selling Souls?', 'free buffs at fountain', 'can someone res me', 'where is the merchant?',
  'lag!!!', 'is the server lagging?', 'who wants to duel', 'u noob', 'trade?', 'need 3 more for Judgment',
  'Judgment at 11, be on time', 'omg epic drop!!!', 'ninja looter!!', 'rolling need on that', 'ty for party', 'o/', '\\o/',
  'k', 'stop spamming', 'price check: rare helm?', 'follow me', 'whisper me', '/dance', 'server restart when?',
  'nerf rogues', 'learn to heal', 'omw', 'wife aggro, brb', 'gf says bed. 5 more min', 'mom says dinner',
  'selling acc cheap', 'plz donate 1g', 'guild recruiting, lvl 20+', 'anyone got a spare key?', 'my pet is stuck',
  'how do i open bag', 'first!!', 'back', 'dont trust that guy', 'bot at the portal', 'dance party at the inn',
];

// ---- rarity: the build's rarity colours (gear frames), here worn. Emissive values land on the exact palette slot.
const RAR = {
  legendary: { mat: M_LOOT, v: 0.6, idx: P.copper, light: [1.6, 0.75, 0.35] },   // copper
  epic: { mat: M_MAGIC, v: 0.4, idx: P.arcane, light: [0.9, 0.55, 1.6] },        // arcane
  rare: { mat: M_STONE, v: 0.72, idx: P.s5, light: [0.55, 0.95, 1.5] },          // stone blue
  uncommon: { mat: M_MOSS, v: 0.72, idx: P.g5, light: [0.7, 1.4, 0.75] },       // moss
};

// ---- the players. cls: warrior, mage, rogue, cleric, archer, paladin.
// route: walks a loop (players run: 3x the townsfolk's pace, and bunny-hop now and then); idle: stands, hops or dances.
const P_ROUTES = [
  [[0, 75], [334, 75]],                                   // the top street, west to east
  [[334, 137], [218, 137], [218, 84], [120, 84], [120, 137], [0, 137]],   // across, round the plaza
  [[167, 232], [167, 133]],                               // up the avenue
  [[270, 18], [270, 232]],                                // the east street, south
  [[334, 197], [0, 197]],                                 // the bottom street
  [[73, 232], [73, 75], [150, 75], [150, 66]],            // up the west street to the court
  [[214, 128], [120, 128], [120, 88], [214, 88]],         // a lap of the plaza
];
const PLAYERS = [
  { name: 'Stabby', cls: 'rogue', rar: 'epic', route: 0, off: 0.1, sp: 0.045 },
  { name: 'Healzilla', cls: 'cleric', rar: 'rare', route: 1, off: 0.35, sp: 0.03 },
  { name: 'Tankenstein', cls: 'warrior', rar: 'legendary', route: 2, off: 0.2, sp: 0.06 },
  { name: 'xXReaperXx', cls: 'warrior', rar: 'epic', route: 3, off: 0.55, sp: 0.05 },
  { name: 'Arrowz', cls: 'archer', rar: 'uncommon', route: 4, off: 0.7, sp: 0.042 },
  { name: 'Pyromancer', cls: 'mage', rar: 'legendary', route: 5, off: 0.05, sp: 0.04 },
  { name: 'Smite', cls: 'paladin', rar: 'rare', route: 6, off: 0.6, sp: 0.05 },
  // the court: the party gathering for the portal
  { name: 'Vex', cls: 'mage', rar: 'epic', idle: [146, 63, 1] },
  { name: 'Bubbles', cls: 'cleric', rar: 'legendary', idle: [156, 66, 1], hop: 1.1 },
  { name: 'Grimm', cls: 'warrior', rar: 'rare', idle: [178, 64, -1] },
  { name: 'Lootalot', cls: 'paladin', rar: 'epic', idle: [190, 62, -1], hop: 0.8 },
  // by the fountain: one dancing
  { name: 'Lulu', cls: 'rogue', rar: 'rare', idle: [190, 112, -1], dance: true },
];
// the one walking up the steps into the portal (replaces the build's knight there)
const PORTAL_RUNNER = { name: 'Sir Pwnsalot', cls: 'warrior', rar: 'legendary' };

function playerPos(p, t) {
  if (p.idle) {
    let [x, y, f] = p.idle, dy = 0;
    if (p.hop) { const q = (t * p.hop + p.name.length * 0.13) % 1; if (q < 0.16) dy = -Math.round(Math.sin(q / 0.16 * Math.PI) * 3); }
    if (p.dance) f = Math.floor(t * 2.5) % 2 ? 1 : -1;
    return { x, y: y + dy, face: f, walk: 0, foot: y };
  }
  const [x, y, f] = routePos(P_ROUTES[p.route], t * p.sp + p.off);
  let dy = 0; const q = (t * 0.27 + p.off * 3.7) % 1; if (q < 0.07) dy = -Math.round(Math.sin(q / 0.07 * Math.PI) * 3);
  return { x, y: y + dy, face: f, walk: 1 + p.off * 9, foot: y };
}

// ---- the chat schedule: a bubble, a pause, the next. Never the same player twice in a row, no line again until the
// deck is used up. In the build this runs on Math.random at runtime; here it is seeded so the mockups repeat.
function chatSchedule(n, seed = 7) {
  const out = []; let tt = 1.0, last = -1, deck = [], d = 0;
  for (let k = 0; tt < 1200; k++) {
    if (!deck.length) { deck = MMO_LINES.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(hash(i, d, seed + 3) * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } d++; }
    let p = Math.floor(hash(k, 1, seed) * n); if (p === last) p = (p + 1 + Math.floor(hash(k, 2, seed) * (n - 1))) % n; last = p;
    const line = MMO_LINES[deck.pop()], dur = clamp(2.2 + line.length * 0.08, 2.6, 4.4), gap = 1.2 + hash(k, 3, seed) * 2.2;
    out.push({ s: tt, e: tt + dur, p, line }); tt += dur + gap;
  }
  return out;
}
const CHAT = chatSchedule(PLAYERS.length);
const chatAt = (t) => CHAT.find((c) => t >= c.s && t < c.e) || null;

// ===========================================================================
// townsfolk
// ===========================================================================
// colours: hood/hair, clothes, legs as [material, value]. Rain: most wear hoods and cloaks.
const NPC = {
  folkA: { hd: [M_DUSK, 0.34], bd: [M_UMBER, 0.52], lg: [M_UMBER, 0.28] },
  folkB: { hd: [M_UMBER, 0.34], bd: [M_DUSK, 0.56], lg: [M_DUSK, 0.28] },
  folkC: { hd: [M_UMBER, 0.3], bd: [M_MOSS, 0.5], lg: [M_UMBER, 0.28] },
  folkD: { hd: [M_DUSK, 0.3], bd: [M_STONE, 0.5], lg: [M_UMBER, 0.28] },
  guard: { hd: [M_STONE, 0.78], bd: [M_LOOT, 0.4], lg: [M_STONE, 0.35], spear: true, helm: true },
  priest: { hd: [M_UMBER, 0.72], bd: [M_UMBER, 0.78], lg: [M_UMBER, 0.6], robe: true },
  kid: { hd: [M_UMBER, 0.5], bd: [M_DUSK, 0.6], lg: [M_UMBER, 0.3], small: true },
  bard: { hd: [M_DUSK, 0.5], bd: [M_DUSK, 0.7], lg: [M_DUSK, 0.3], lute: true },
  smith: { hd: [M_UMBER, 0.4], bd: [M_UMBER, 0.32], lg: [M_UMBER, 0.22], apron: true },
  trainer: { hd: [M_STONE, 0.75], bd: [M_STONE, 0.6], lg: [M_STONE, 0.35], helm: true },
};
// the build's kinds, as townsfolk: adventurer kinds become players or townsfolk (an NPC never looks like a player)
const NPC_OF = { folkA: 'folkA', folkB: 'folkB', folkC: 'folkC', guard: 'guard', kid: 'kid', bard: 'bard', smith: 'smith', cleric: 'priest', archer: 'folkD', mage: 'folkB', rogue: 'folkA', knight: 'trainer' };

const SKIN = [M_UMBER, 0.62];
let VK = 1;   // a value multiplier for the figure being drawn (C draws townsfolk brighter)
// A: the build's 3 x 6 figure, a value step brighter; tagged, so the actor pass outlines and rims it
function npcA(x, y, K, t, walk, face, o) {
  const pv = (px, py, v, m, e) => put(px, py, clamp(v * VK), m, e);
  const s = K.small ? 1 : 0, step = walk ? (Math.floor(t * 6 + walk * 7) & 1) : 0, H0 = y - 6 + s * 2;
  pv(x, H0, K.hd[1], K.hd[0]); pv(x + 1, H0, K.hd[1] * 0.85, K.hd[0]);
  if (K.helm) { pv(x, H0, 0.85, M_STONE); pv(x + 1, H0, 0.7, M_STONE); }
  pv(x + (face > 0 ? 1 : 0), H0 + 1, SKIN[1], SKIN[0]); pv(x + (face > 0 ? 0 : 1), H0 + 1, K.hd[1] * 0.85, K.hd[0]);
  for (let j = 2; j <= 3 - s; j++) for (let i = -1 + s; i <= 2 - s; i++) pv(x + i, H0 + j, clamp(K.bd[1] * (i === -1 + s ? 1.2 : i === 2 - s ? 0.78 : 1)), K.bd[0]);
  pv(x, y - 1, K.lg[1], K.lg[0]); pv(x + 1, y - 1, K.lg[1] * 0.8, K.lg[0]);
  pv(x + (step ? -1 : 0), y, K.lg[1] * 0.85, K.lg[0]); pv(x + (step ? 2 : 1), y, K.lg[1] * 0.7, K.lg[0]);
  props(x, y, H0, K, face, o, 7, 3);
}
// B: 9 tall: a 2-wide head (hood, face, chin) over 4-wide shoulders, a cloak that flares at the hem, legs that step
function npcB(x, y, K, t, walk, face, o) {
  const sm = K.small, h = sm ? 7 : 9, step = walk ? (Math.floor(t * 6 + walk * 7) & 1) : 0, H0 = y - h + 1;
  const sh = (i, v) => clamp(v * (i <= -1 ? 1.22 : i >= 2 ? 0.72 : i === 1 ? 0.9 : 1.08));
  const fx = face > 0 ? x + 1 : x, bx = face > 0 ? x : x + 1;
  // head: the hood's crown, then the face turned the way he walks with the hood behind it, then the chin in shadow
  put(x, H0, sh(0, K.hd[1]), K.helm ? M_STONE : K.hd[0]); put(x + 1, H0, sh(1, K.hd[1]), K.helm ? M_STONE : K.hd[0]);
  if (K.helm) { put(x, H0, 0.92, M_STONE); put(x + 1, H0, 0.75, M_STONE); put(x - 1, H0 + 1, 0.6, M_STONE); put(x + 2, H0 + 1, 0.45, M_STONE); }
  put(fx, H0 + 1, SKIN[1], SKIN[0]); put(bx, H0 + 1, sh(bx - x, K.hd[1] * (K.helm ? 1 : 0.92)), K.helm ? M_STONE : K.hd[0]);
  let r = 2;
  if (!sm) { put(fx, H0 + 2, SKIN[1] * 0.78, SKIN[0]); put(bx, H0 + 2, K.hd[1] * 0.7, K.helm ? M_STONE : K.hd[0]); r = 3; }
  // body: shoulders and a cloak, a pixel wider at the hem
  const bodyRows = sm ? 3 : 4;
  for (let j = 0; j < bodyRows; j++) {
    const hem = j === bodyRows - 1 && !sm, w0 = -1, w1 = 2;
    for (let i = w0; i <= w1; i++) put(x + i, H0 + r + j, sh(i, K.bd[1] * (hem ? 0.84 : j === 0 ? 1.08 : 1)), K.bd[0]);
  }
  if (K.apron) for (let j = 1; j < bodyRows; j++) put(fx, H0 + r + j, 0.5, M_UMBER);
  if (!K.helm && !sm) put(fx + (face > 0 ? 2 : -2), H0 + r + 2, SKIN[1] * 0.9, SKIN[0]);   // a hand
  // legs
  for (let j = H0 + r + bodyRows; j <= y; j++) {
    const a = j === y && step ? -1 : 0, b = j === y && step ? 1 : 0;
    put(x + a, j, K.lg[1] * 1.05, K.lg[0]); put(x + 1 + b, j, K.lg[1] * 0.75, K.lg[0]);
  }
  props(x, y, H0, K, face, o, 10, 4);
}
// C: hierarchy. The townsfolk stay the build's 3 x 6 figure, outlined as in A; the players are drawn at B's size,
// so the heroes stand a head and a half over the town, with an aura ring at their feet and their own light.
const npcC = npcA;
// spears, lutes, lanterns, crates, the forge's raised hammer
function props(x, y, H0, K, face, o, spearH, bodyMid) {
  const hx = face > 0 ? x + 2 + (DIR === 'B' ? 1 : 0) : x - 1 - (DIR === 'B' ? 1 : 0);
  if (K.spear) { for (let j = 0; j < spearH; j++) put(hx, y - 1 - j, 0.42, M_UMBER); put(hx, y - spearH - 1, 0.9, M_STONE); }
  if (K.lute) { put(hx, H0 + bodyMid, 0.7, M_UMBER); put(hx + face, H0 + bodyMid - 1, 0.55, M_UMBER); }
  if (o.lantern) { put(hx, H0 + bodyMid, 1, M_LOOT, 1); put(hx, H0 + bodyMid - 1, 0.35, M_STONE); o.lights && o.lights.push({ x: hx, y: H0 + bodyMid, r: DIR === 'C' ? 18 : 14, i: DIR === 'C' ? 0.6 : 0.45, c: WARMC }); }
  if (o.crate) rect(hx - (face > 0 ? 0 : 1), H0 + bodyMid - 1, 2, 2, 0.5, M_UMBER);
  if (o.raise) { put(x + 2, H0 - 1, 0.62, M_UMBER); put(x + 2, H0 - 2, 0.9, o.raise, 1); }
}

// ===========================================================================
// players: high-end gear, worn in the rarity colours, lit from inside where it is enchanted
// ===========================================================================
const CLS = {
  warrior: { helm: [M_STONE, 0.7], body: [M_STONE, 0.52], legs: [M_STONE, 0.36], cape: [M_LOOT, 0.4], wpn: 'sword' },
  paladin: { helm: [M_UMBER, 0.78], body: [M_UMBER, 0.66], legs: [M_STONE, 0.4], cape: [M_STONE, 0.45], wpn: 'hammer' },
  mage: { helm: 'rar', body: 'rar', legs: 'rar', robe: true, wpn: 'staff', hat: true },
  rogue: { helm: [M_DUSK, 0.32], body: [M_DUSK, 0.38], legs: [M_DUSK, 0.28], wpn: 'daggers', hood: true },
  cleric: { helm: [M_UMBER, 0.82], body: [M_UMBER, 0.78], legs: [M_UMBER, 0.55], robe: true, wpn: 'mace', hood: true },
  archer: { helm: [M_MOSS, 0.5], body: [M_MOSS, 0.55], legs: [M_UMBER, 0.38], cape: [M_MOSS, 0.4], wpn: 'bow', hood: true },
};
const em = (R, k = 1) => [R.mat, clamp(R.v * k)];

// one parametric figure: S 'small' (7 tall, 5 wide: A and C) or 'big' (11 tall, 7 wide: B)
function playerFig(px, py, p, t, walk, face, size) {
  const C = CLS[p.cls], R = RAR[p.rar], big = size === 'big';
  const col = (c, k = 1) => (c === 'rar' ? [R.mat, clamp((R.mat === M_MAGIC ? 0.42 : R.v * 0.85) * k)] : [c[0], clamp(c[1] * k)]);
  const step = walk ? (Math.floor(t * 9 + walk * 7) & 1) : 0;
  const x = Math.round(px), y = Math.round(py), f = face > 0 ? 1 : -1;
  const h = big ? 11 : 7, H0 = y - h + 1;
  const pp = (i, j, c, emi = 0) => put(x + i, H0 + j, c[1], c[0], emi);
  const shade = (i, c) => col(c, i <= -1 ? 1.12 : i >= 2 ? 0.8 : 1);
  const trim = (i, j) => pp(i, j, em(R), 1);
  if (!big) {
    // cape behind, on the side away from where he faces
    if (C.cape) for (let j = 2; j <= 5; j++) pp(f > 0 ? -2 : 3, j, col(C.cape, j === 5 ? 0.8 : 1));
    // head: helm / hood / hat, with a plume or crest in the rarity colour
    if (C.hat) { pp(f > 0 ? 0 : 1, -1, col('rar', 1.1)); }
    pp(0, 0, shade(0, C.helm === 'rar' ? 'rar' : C.helm)); pp(1, 0, shade(1, C.helm === 'rar' ? 'rar' : C.helm));
    if (!C.hood && !C.hat) trim(f > 0 ? 0 : 1, -1);
    pp(0, 1, C.hood || C.hat ? col(C.helm === 'rar' ? 'rar' : C.helm, 0.7) : [M_STONE, 0.3]); pp(1, 1, C.hood || C.hat ? col(C.helm === 'rar' ? 'rar' : C.helm, 0.7) : [M_STONE, 0.3]);
    if (C.hood || C.hat) pp(f > 0 ? 1 : 0, 1, SKIN);
    else pp(f > 0 ? 1 : 0, 1, [M_STONE, 0.15]);   // the visor slit
    // shoulders: pauldrons in the rarity colour, lit
    trim(-1, 2); trim(2, 2); pp(0, 2, shade(0, C.body)); pp(1, 2, shade(1, C.body));
    // chest and belt
    for (let i = -1; i <= 2; i++) pp(i, 3, shade(i, C.body));
    pp(0, 3, em(R, 1.1), 1);   // the enchanted chest piece
    for (let i = (C.robe ? -1 : 0); i <= (C.robe ? 2 : 1); i++) pp(i, 4, C.robe ? shade(i, C.body) : col(C.legs, 0.9));
    // legs
    if (C.robe) { for (let i = -1; i <= 2; i++) pp(i, 5, shade(i, C.body)); pp(step ? -1 : 0, 6, col(C.legs, 0.8)); pp(step ? 2 : 1, 6, col(C.legs, 0.6)); }
    else { pp(0, 5, col(C.legs)); pp(1, 5, col(C.legs, 0.8)); pp(step ? -1 : 0, 6, col(C.legs, 0.9)); pp(step ? 2 : 1, 6, col(C.legs, 0.7)); }
    weapon(x, H0, f, C.wpn, R, t, false, p);
  } else {
    // 11 tall, a 2-wide head over 6-wide pauldrons: a hero's proportions, slimmer than a townsman's cloak
    const fr = f > 0 ? 1 : 0, bk = f > 0 ? 0 : 1, back = f > 0 ? -1 : 2;
    const hcol = C.helm === 'rar' ? 'rar' : C.helm;
    // cape behind, flapping when he runs
    if (C.cape) for (let j = 3; j <= 9; j++) { pp(f > 0 ? -2 : 3, j, col(C.cape, j > 7 ? 0.75 : 0.9)); if (j > 5) pp(f > 0 ? -3 - (walk ? (Math.floor(t * 8 + j) & 1) : 0) : 4 + (walk ? (Math.floor(t * 8 + j) & 1) : 0), j, col(C.cape, 0.7)); }
    // head
    if (C.hat) {
      pp(fr, -3, col('rar', 1.15)); pp(0, -2, col('rar', 1.05)); pp(1, -2, col('rar', 0.85));
      pp(-1, -1, col('rar', 1.05)); pp(0, -1, col('rar')); pp(1, -1, col('rar', 0.85)); pp(2, -1, col('rar', 0.7));
      for (let i = -2; i <= 3; i++) pp(i, 0, col('rar', i < 0 ? 1.1 : i > 1 ? 0.7 : 0.9));     // the brim
      pp(fr, 1, SKIN); pp(bk, 1, [M_UMBER, 0.3]); pp(fr, 2, [M_STONE, 0.8]); pp(bk, 2, [M_STONE, 0.6]);   // the face, a white beard
    } else if (C.hood) {
      pp(0, 0, col(hcol, 1.1)); pp(1, 0, col(hcol, 0.9)); pp(back, 0, col(hcol, 0.7));
      pp(fr, 1, SKIN); pp(bk, 1, col(hcol, 0.95)); pp(back, 1, col(hcol, 0.6));
      pp(fr, 2, [SKIN[0], SKIN[1] * 0.75]); pp(bk, 2, col(hcol, 0.7));
    } else {
      trim(fr, -2); trim(bk, -1); pp(fr, -1, col(hcol, 1.1));                                   // the crest
      pp(0, 0, col(hcol, 1.15)); pp(1, 0, col(hcol, 0.85));
      pp(0, 1, [M_STONE, 0.1]); pp(1, 1, [M_STONE, 0.1]); pp(fr, 1, em(R, 1.2), 1);            // the visor, an eye-glint in the slit
      pp(0, 2, col(hcol, 0.75)); pp(1, 2, col(hcol, 0.6));
    }
    // pauldrons: enchanted at the tips
    trim(-2, 3); trim(3, 3); pp(-1, 3, col(C.body, 1.15)); pp(0, 3, col(C.body, 1.05)); pp(1, 3, col(C.body, 0.9)); pp(2, 3, col(C.body, 0.7));
    // chest and arms
    for (let j = 4; j <= 6; j++) { pp(-1, j, col(C.body, 0.78)); pp(0, j, col(C.body, 1.0)); pp(1, j, col(C.body, 0.82)); pp(2, j, col(C.body, 0.55)); }
    trim(0, 4); pp(0, 5, em(R, 0.8), 1);                                                         // the breastplate's glyph
    pp(f > 0 ? 2 : -1, 7, SKIN);                                                                // the weapon hand
    // belt, then legs or the robe
    if (C.robe) {
      for (let j = 7; j <= 9; j++) for (let i = -1; i <= 2; i++) pp(i, j, col(C.body, (i < 1 ? 0.95 : 0.7) * (j === 9 ? 0.8 : 1)));
      trim(0, 7); trim(1, 7);
      pp(step ? -1 : 0, 10, col(C.legs, 0.5)); pp(step ? 2 : 1, 10, col(C.legs, 0.4));
    } else {
      pp(0, 7, [M_UMBER, 0.3]); pp(1, 7, [M_UMBER, 0.25]); trim(fr, 7);
      pp(0, 8, col(C.legs, 1.05)); pp(1, 8, col(C.legs, 0.8)); pp(0, 9, col(C.legs, 1.0)); pp(1, 9, col(C.legs, 0.75));
      pp(step ? -1 : 0, 10, col(C.legs, 0.55)); pp(step ? 2 : 1, 10, col(C.legs, 0.45));
    }
    weapon(x, H0, f, C.wpn, R, t, true, p);
  }
}
function weapon(x, H0, f, w, R, t, big, p) {
  const hx = f > 0 ? x + (big ? 4 : 3) : x - (big ? 3 : 2), glint = Math.floor(t * 1.3 + p.name.length) % 5 === 0 && ((t * 1.3) % 1) < 0.25;
  const E = (j, k = 1) => put(hx, H0 + j, clamp(R.v * k), R.mat, 1);
  if (w === 'sword') { const top = big ? -1 : 0, bot = big ? 6 : 3; for (let j = top; j <= bot; j++) E(j, j === top ? 1.3 : 1.05); put(hx, H0 + bot + 1, 0.5, M_UMBER); if (big) { put(hx - 1, H0 + bot, 0.7, M_STONE); put(hx + 1, H0 + bot, 0.7, M_STONE); } if (glint) put(hx, H0 + top - 1, 1, M_STONE, 1); }
  else if (w === 'hammer') { const bot = big ? 8 : 5; for (let j = 1; j <= bot; j++) put(hx, H0 + j, 0.45, M_UMBER); put(hx - 1, H0, R.v, R.mat, 1); put(hx, H0, R.v * 1.2, R.mat, 1); put(hx + 1, H0, R.v, R.mat, 1); if (big) { put(hx - 1, H0 - 1, R.v * 0.8, R.mat, 1); put(hx, H0 - 1, R.v, R.mat, 1); put(hx + 1, H0 - 1, R.v * 0.8, R.mat, 1); } }
  else if (w === 'staff') { const top = big ? -3 : -2, bot = big ? 10 : 6; for (let j = top + 1; j <= bot; j++) put(hx, H0 + j, 0.42, M_UMBER); put(hx, H0 + top, 1, R.mat === M_MAGIC ? M_MAGIC : R.mat, 1); put(hx - 1, H0 + top, R.v, R.mat, 1); put(hx + 1, H0 + top, R.v, R.mat, 1); put(hx, H0 + top - 1, R.v, R.mat, 1); }
  else if (w === 'daggers') { E(3); E(4, 0.9); const ox = f > 0 ? x - 2 : x + 3; put(ox, H0 + (big ? 5 : 3), R.v, R.mat, 1); put(ox, H0 + (big ? 6 : 4), R.v * 0.9, R.mat, 1); }
  else if (w === 'mace') { const bot = big ? 7 : 4; for (let j = 2; j <= bot; j++) put(hx, H0 + j, 0.45, M_UMBER); E(1, 1.2); put(hx - 1, H0 + 1, R.v, R.mat, 1); put(hx + 1, H0 + 1, R.v, R.mat, 1); E(0); }
  else if (w === 'bow') { const n = big ? 8 : 5; for (let j = 0; j < n; j++) put(hx + (j === 0 || j === n - 1 ? -f : 0), H0 + 1 + j, j === 0 || j === n - 1 ? R.v : 0.5, j === 0 || j === n - 1 ? R.mat : M_UMBER, j === 0 || j === n - 1 ? 1 : 0); }
}
// where the weapon's enchantment lights the stones (C), and what A's glow outline is coloured by
function playerLight(x, y, p, big, k) { const R = RAR[p.rar]; return { x: x + 1, y: y + 1, sy: 1.8, r: (big ? 22 : 16) * (k > 1 ? 1.3 : 1), i: 0.42 * k, c: R.light }; }

// ===========================================================================
// UI: the bubble, the name tag
// ===========================================================================
// A white MMO bubble; B a dark plate with the name; C parchment. Palette-exact, never dithered, over everything.
const BUBBLE = {
  A: { fill: P.moon, edge: P.void, ink: P.void },
  B: { fill: P.s1, edge: P.s3, ink: P.moon, name: true },
  C: { fill: P.u6, edge: P.u2, ink: P.void },
};
function chatBubble(ax, ay, line, st, p, age) {
  const S = BUBBLE[st], nm = S.name ? p.name + ': ' : '', tw = measure(nm + line, 'tiny'), w = tw + 7, h = 11;
  let x = Math.round(ax - w / 2), y = Math.round(ay - h - 3);
  x = Math.max(2, Math.min(W - w - 2, x)); if (y < 2) y = 2;
  // pop: the first 0.1 s it opens from its middle row
  const open = clamp(age / 0.1), hh = Math.max(3, Math.round(h * open)), y0 = y + Math.round((h - hh) / 2);
  const tx = clamp(Math.round(ax), x + 3, x + w - 4);
  // a dark drop shadow under the bubble so it lifts off the rain
  shadowU(x, y0, w, hh, { k: 0.55, r: 2, dx: 1, dy: 2 });
  rectI(x + 1, y0, w - 2, hh, S.edge); rectI(x, y0 + 1, w, hh - 2, S.edge);
  rectI(x + 1, y0 + 1, w - 2, hh - 2, S.fill);
  if (open < 1) return;
  // the tail: points down at the speaker's head
  rectI(tx - 1, y + h - 1, 3, 1, S.fill); putI(tx - 2, y + h - 1, S.edge); putI(tx + 2, y + h - 1, S.edge);
  putI(tx - 1, y + h, S.edge); putI(tx, y + h, S.fill); putI(tx + 1, y + h, S.edge); putI(tx, y + h + 1, S.edge);
  let cx = x + 4;
  if (nm) cx += text(nm, cx, y + 3, 'tiny', RAR[p.rar].idx);
  text(line, cx, y + 3, 'tiny', S.ink);
}
function nameTag(ax, ay, p) {
  const w = measure(p.name, 'tiny'), x = Math.round(ax - w / 2);
  text(p.name, Math.max(1, Math.min(W - w - 1, x)), ay - 7, 'tiny', RAR[p.rar].idx, { outline: P.void });
}

// ===========================================================================
// the frame: aojTown with the people drawn by DIR
// ===========================================================================
let DIR = 'A';
const folkBuild = folk;
let FOLK_REC = null;
folk = function (x, y, kind, t, walk = 0, face = 1, o = {}) { if (FOLK_REC) { FOLK_REC.push({ x, y, kind, walk, face, o }); return; } folkBuild(x, y, kind, t, walk, face, o); };

function townCrowd(ctx, t, dir, o = {}) {
  if (dir === 'now') return aojTown(ctx, t);
  DIR = dir;
  if (!AOJ.townL) { const orig = TOWN_LAYER || buildTownLayer(); const L = buildTownLayer(); ravenholdIron(L); AOJ.townL = L; TOWN_LAYER = orig; AOJ.townOrig = orig; }
  const saveL = TOWN_LAYER, saveA = TOWN_AMB; TOWN_LAYER = AOJ.townL; TOWN_AMB = [0.56, 0.6, 0.84];
  setRes(BA_W, GS_H); CX = 167;
  const L = TOWN_LAYER, F = buf('ba', BA_W, GS_H); bind(F); CLIP = null;
  F.V.set(L.V); F.M.set(L.M); F.E.set(L.E); F.A.set(L.A); F.T.fill(0); F.DX.fill(0); F.I.set(L.I); F.G.fill(1); F.X.fill(0); F.LM = L.LM;
  MAT = M_STONE; EMI = 0; TAG = 0;
  const lights = [];
  FOLK_REC = []; townLife(F, t, lights, {}); const rec = FOLK_REC; FOLK_REC = null;
  townRain(F, t, lights);

  // --- who is on the map
  const people = [];
  for (const r of rec) {
    const court = ['knight', 'mage', 'archer', 'cleric', 'rogue'].includes(r.kind) && r.y < 70 && r.x > 130 && r.x < 202;
    if (court) continue;                                              // the court's adventurers are players now
    if (r.kind === 'knight' && r.x === 167 && r.walk === 1) continue;  // the build's portal walker: a player now
    const K = NPC[NPC_OF[r.kind] || 'folkA'];
    const lantern = r.o.lantern || (dir === 'C' && r.walk && Math.round(r.walk * 100) % 3 === 0);
    people.push({ y: r.y, draw: () => (dir === 'A' ? npcA : dir === 'B' ? npcB : npcC)(Math.round(r.x), Math.round(r.y), K, t, r.walk, r.face, { ...r.o, lantern, lights }) , tag: 40, foot: [Math.round(r.x), Math.round(r.y)] });
  }
  const big = dir === 'B' || dir === 'C', size = big ? 'big' : 'small', at = [];
  PLAYERS.forEach((p, k) => {
    const q = playerPos(p, t); at[k] = q;
    people.push({ y: q.foot, draw: () => playerFig(q.x, q.y, p, t, q.walk, q.face, size), tag: 50 + k, foot: [Math.round(q.x), q.foot], player: p, q });
  });
  // the portal runner: up the steps every 7 s, gone in a violet flash
  { const qq = (t % 7) / 7; if (qq < 0.7) { const y = Math.round(58 - qq / 0.7 * 12); people.push({ y, draw: () => playerFig(167, y, PORTAL_RUNNER, t, 1, 1, size), tag: 50 + PLAYERS.length, foot: [167, y], player: PORTAL_RUNNER, q: { x: 167, y, foot: y } }); } }
  people.sort((a, b) => a.y - b.y);

  // --- contact shadows on the wet stones, then the figures
  for (const pe of people) mulEllipse(pe.foot[0] + 0.5, pe.foot[1] + 0.8, pe.player ? (big ? 4 : 3) : (dir === 'B' ? 3 : 2.5), 1.3, pe.player && dir === 'C' ? 0.7 : 0.55);
  if (dir === 'C') for (const pe of people) if (pe.player) aura(pe.foot[0], pe.foot[1], pe.player, t);
  for (const pe of people) { TAG = pe.tag; pe.draw(); TAG = 0; }
  // --- the actor pass: void outline, rim, halo
  outline(F);
  if (dir === 'A') glowOutline(F, people);
  // --- the players' light: their enchanted gear lights the ground (C strongest)
  for (const pe of people) if (pe.player) {
    const k = dir === 'C' ? 1.1 : dir === 'B' ? 0.5 : 0.6; lights.push(playerLight(pe.foot[0], pe.foot[1], pe.player, big, k));
    if (dir === 'C') reflect(F, pe.foot[0], pe.foot[1], pe.player, t);
  }

  // --- the map's UI, as built
  for (const id of Object.keys(MARK_AT)) markSign(id, false);
  { const w = measure('Dungeon Portal', 'tiny') + 6, x = Math.round(167 - w / 2); shadowU(x, 0, w, 8, { k: 0.5, r: 2, dx: 1, dy: 2 }); rectI(x, 0, w, 8, P.void); rectI(x + 1, 0, w - 2, 7, P.u2); rectI(x + 1, 0, w - 2, 1, P.u3); text('Dungeon Portal', x + 3, 1, 'tiny', P.u6); }
  for (const sp of SPOTS) nameSign(sp, false);
  smokeU(0, 0, 92, 18, 0.62);
  text('Ravenhold · town', 4, 4, 'tiny', P.u6, { shadow: P.void });
  // --- names (B), then the one bubble
  const head = (k) => { const q = at[k]; return [q.x + 1, q.y - (big ? 11 : 7) - (PLAYERS[k].cls === 'mage' ? 2 : 0)]; };
  // names declutter like an MMO client's: nearest the viewer first, a name that would overlap one already drawn waits
  if (dir === 'B' && !o.noNames) { const taken = [], spk = (o.chatForce || chatAt(t) || {}).p;
    PLAYERS.map((p, k) => k).sort((a, b) => at[b].foot - at[a].foot).forEach((k) => { if (k === spk) return; const [hx, hy] = head(k), w = measure(PLAYERS[k].name, 'tiny') + 2, r = [hx - w / 2, hy - 7, w, 8];
      if (taken.some((q) => r[0] < q[0] + q[2] && q[0] < r[0] + r[2] && r[1] < q[1] + q[3] && q[1] < r[1] + r[3])) return; taken.push(r); nameTag(hx, hy + 1, PLAYERS[k]); }); }
  const c = o.chat === false ? null : (o.chatForce || chatAt(t));
  if (c) { const p = PLAYERS[c.p], [hx, hy] = head(c.p); chatBubble(hx, hy - (dir === 'B' ? 6 : 0), c.line, dir, p, t - c.s); }

  const ds = VIEW.strength; VIEW.strength = TOWN_DITHER;
  composeInto(ctx, F, { lights, ambient: TOWN_AMB, tint: 0.26, vig: 0 }, 0);
  VIEW.strength = ds; TOWN_LAYER = saveL; TOWN_AMB = saveA;
}
// A: the players' outline is their enchantment's colour, not void (the glow every MMO gives high-end gear)
function glowOutline(F, people) {
  const T = F.T, byTag = {}; for (const pe of people) if (pe.player) byTag[pe.tag] = RAR[pe.player.rar];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (T[i]) continue;
    const n = [T[i - 1], T[i + 1], T[i - W], T[i + W]].find((v) => v >= 50);
    if (n) { const R = byTag[n]; if (!R) continue; F.V[i] = R.v; F.M[i] = R.mat; F.E[i] = 1; }
  }
}
// C: an MMO aura ring at the feet, turning, in the rarity colour
function aura(x, y, p, t) {
  const R = RAR[p.rar];
  for (let a = 0; a < 28; a++) { const an = a / 28 * 6.283 + t * 1.6; if (a % 7 > 4) continue; put(Math.round(x + 0.5 + Math.cos(an) * 4.5), Math.round(y + 0.6 + Math.sin(an) * 1.7), clamp(R.v * (Math.sin(an) > 0 ? 1.05 : 0.75)), R.mat, 1); }
}
// C: the player's light mirrored down the wet stones, like the lanterns'
function reflect(F, x, y, p, t) {
  const R = RAR[p.rar];
  for (let j = 2; j < 7; j++) { const yy = y + j, xx = x + Math.round(Math.sin(t * 3 + j * 0.9 + x) * 0.7) + 1, i = yy * W + xx; if (yy >= H || F.T[i]) continue; if (BAYER8[((yy & 7) << 3) | (xx & 7)] < (1 - j / 7) * 0.7) put(xx, yy, clamp(R.v * (1 - j * 0.07)), R.mat, 1); }
}
