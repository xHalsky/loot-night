// ===========================================================================
// Ravenhold's crowd (#231; docs/design/town-crowd.md, direction B): the figures, the name tags and the chat bubble,
// ported from the reference code (design-archive-0.158:design/crowd/crowd.js): npcB (9 px townsfolk), playerFig 'big' (11 px Age of
// Judgment players in rarity-coloured gear), playerLight, nameTag, chatBubble (style B), MMO_LINES, RAR, PLAYERS. Where
// they stand and walk comes from the town (isotown.js: the walkable mask, the streets, the spots); the frame order,
// the declutter and the chat's runtime scheduler are townCrowd in isoframe.js.
// ===========================================================================
const MMO_LINES = [
  'WTS +7 sword, PM me', 'WTB mana potions', 'LFG crypt, need heals', 'LF1M tank then go', 'lol', 'afk 5 min', 'brb',
  'gg', 'inv pls', 'anyone selling Souls?', 'free buffs at the saint', 'can someone res me', 'where is the merchant?',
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


// ---- the players (names *start*): the first seven run the streets, the next four wait at the gate (two hop), the last
// dances in the square; one more walks up into the great door every 7 s. Where they go is the town's (isotown.js).
const PLAYERS = [
  { name: 'Stabby', cls: 'rogue', rar: 'epic' }, { name: 'Healzilla', cls: 'cleric', rar: 'rare' },
  { name: 'Tankenstein', cls: 'warrior', rar: 'legendary' }, { name: 'xXReaperXx', cls: 'warrior', rar: 'epic' },
  { name: 'Arrowz', cls: 'archer', rar: 'uncommon' }, { name: 'Pyromancer', cls: 'mage', rar: 'legendary' },
  { name: 'Smite', cls: 'paladin', rar: 'rare' },
  { name: 'Vex', cls: 'mage', rar: 'epic', gate: 0 }, { name: 'Bubbles', cls: 'cleric', rar: 'legendary', gate: 1, hop: 1.1 },
  { name: 'Grimm', cls: 'warrior', rar: 'rare', gate: 2 }, { name: 'Lootalot', cls: 'paladin', rar: 'epic', gate: 3, hop: 0.8 },
  { name: 'Lulu', cls: 'rogue', rar: 'rare', dance: true },
];
const PORTAL_RUNNER = { name: 'Sir Pwnsalot', cls: 'warrior', rar: 'legendary' };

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
  // the town's fixed people (#236): a guard of the Church at his post (a steel helm, the wine tabard, a shield on his far
  // arm, a halberd), and a trader behind each stall (his hat or hood, his apron), seen from the chest up over the counter
  warden: { hd: [M_STONE, 0.8], bd: [M_LOOT, 0.34], lg: [M_STONE, 0.42], helm: true, halberd: true, shield: true, tabard: true },
  trader_potions: { hd: [M_MAGIC, 0.4], bd: [M_DUSK, 0.56], lg: [M_UMBER, 0.28], apron: true },
  trader_fish: { hd: [M_UMBER, 0.56], bd: [M_STONE, 0.5], lg: [M_UMBER, 0.28], apron: true, hat: true },
  trader_arms: { hd: [M_UMBER, 0.3], bd: [M_UMBER, 0.36], lg: [M_UMBER, 0.22], apron: true, bare: true },
  trader_cloth: { hd: [M_MOSS, 0.5], bd: [M_DUSK, 0.66], lg: [M_DUSK, 0.3], hat: true },
};
// the build's kinds, as townsfolk: adventurer kinds become players or townsfolk (an NPC never looks like a player)
const NPC_OF = { folkA: 'folkA', folkB: 'folkB', folkC: 'folkC', guard: 'guard', kid: 'kid', bard: 'bard', smith: 'smith', cleric: 'priest', archer: 'folkD', mage: 'folkB', rogue: 'folkA', knight: 'trainer' };

const SKIN = [M_UMBER, 0.62];
let VK = 1;   // a value multiplier for the figure being drawn (the reference's C drew townsfolk brighter)
function npcB(x, y, K, t, walk, face, o) {
  const sm = K.small, h = sm ? 7 : 9, step = walk ? (Math.floor(t * 6 + walk * 7) & 1) : 0, H0 = y - h + 1;
  const sh = (i, v) => clamp(v * (i <= -1 ? 1.22 : i >= 2 ? 0.72 : i === 1 ? 0.9 : 1.08));
  const fx = face > 0 ? x + 1 : x, bx = face > 0 ? x : x + 1;
  // head: the hood's crown, then the face turned the way he walks with the hood behind it, then the chin in shadow
  put(x, H0, sh(0, K.hd[1]), K.helm ? M_STONE : K.hd[0]); put(x + 1, H0, sh(1, K.hd[1]), K.helm ? M_STONE : K.hd[0]);
  if (K.hat) { put(x - 1, H0, sh(-1, K.hd[1] * 0.9), K.hd[0]); put(x + 2, H0, sh(2, K.hd[1] * 0.9), K.hd[0]); put(x, H0 - 1, sh(0, K.hd[1] * 1.1), K.hd[0]); put(x + 1, H0 - 1, sh(1, K.hd[1]), K.hd[0]); }   // a brimmed hat
  if (K.bare) { put(x, H0, SKIN[1] * 1.05, SKIN[0]); put(x + 1, H0, SKIN[1] * 0.8, SKIN[0]); }   // bare-headed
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
  if (K.tabard) { put(fx, H0 + r + 1, 0.42, M_LOOT); put(fx, H0 + r + 2, 0.38, M_LOOT); put(fx, H0 + r + 1, 0.92, M_LOOT, 0); put(fx, H0 + r, 0.78, M_STONE); }   // the Church's tabard, a gilt halo on it; a gorget
  if (!K.helm && !sm && !o.call) put(fx + (face > 0 ? 2 : -2), H0 + r + 2, SKIN[1] * 0.9, SKIN[0]);   // a hand
  if (o.call) { const ax = face > 0 ? x + 2 : x - 1; put(ax, H0 + 1, SKIN[1], SKIN[0]); put(ax, H0 + 2, K.bd[1], K.bd[0]); put(ax, H0 + 3, K.bd[1] * 0.9, K.bd[0]); }   // a hand up: calling his wares
  // legs
  for (let j = H0 + r + bodyRows; j <= y; j++) {
    const a = j === y && step ? -1 : 0, b = j === y && step ? 1 : 0;
    put(x + a, j, K.lg[1] * 1.05, K.lg[0]); put(x + 1 + b, j, K.lg[1] * 0.75, K.lg[0]);
  }
  props(x, y, H0, K, face, o, 10, 4);
}
// C: hierarchy. The townsfolk stay the build's 3 x 6 figure, outlined as in A; the players are drawn at B's size,
// so the heroes stand a head and a half over the town, with an aura ring at their feet and their own light.
function props(x, y, H0, K, face, o, spearH, bodyMid) {
  const hx = face > 0 ? x + 2 + (DIR === 'B' ? 1 : 0) : x - 1 - (DIR === 'B' ? 1 : 0);
  if (K.spear) { for (let j = 0; j < spearH; j++) put(hx, y - 1 - j, 0.42, M_UMBER); put(hx, y - spearH - 1, 0.9, M_STONE); }
  if (K.halberd) {   // the haft taller than him, an axe blade on the side away from him, a spike on top
    for (let j = 0; j < 13; j++) put(hx, y - j, 0.3, M_UMBER);
    const bx = hx + (face > 0 ? 1 : -1); put(bx, y - 12, 0.9, M_STONE); put(bx, y - 11, 0.82, M_STONE); put(bx, y - 10, 0.66, M_STONE); put(hx, y - 13, 0.95, M_STONE); put(hx, y - 14, 0.8, M_STONE);
  }
  if (K.shield) { const sx = face > 0 ? x - 2 : x + 3; for (let j = 0; j < 4; j++) put(sx, H0 + 3 + j, j === 0 ? 0.5 : 0.36, M_STONE); put(sx, H0 + 4, 0.8, M_LOOT, 0); }   // on his far arm, the halo's boss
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
  if (open < 1) return [x, y, w, h + 2];
  // the tail: points down at the speaker's head
  rectI(tx - 1, y + h - 1, 3, 1, S.fill); putI(tx - 2, y + h - 1, S.edge); putI(tx + 2, y + h - 1, S.edge);
  putI(tx - 1, y + h, S.edge); putI(tx, y + h, S.fill); putI(tx + 1, y + h, S.edge); putI(tx, y + h + 1, S.edge);
  let cx = x + 4;
  if (nm) cx += text(nm, cx, y + 3, 'tiny', RAR[p.rar].idx);
  text(line, cx, y + 3, 'tiny', S.ink);
  return [x, y, w, h + 2];
}
/** Where chatBubble would put itself (the declutter needs it before it draws). */
function bubbleRect(ax, ay, line, p) { const w = measure(p.name + ': ' + line, 'tiny') + 7, h = 11; return [Math.max(2, Math.min(W - w - 2, Math.round(ax - w / 2))), Math.max(2, Math.round(ay - h - 3)), w, h + 2]; }
function nameTag(ax, ay, p) {
  const w = measure(p.name, 'tiny'), x = Math.round(ax - w / 2);
  text(p.name, Math.max(1, Math.min(W - w - 1, x)), ay - 7, 'tiny', RAR[p.rar].idx, { outline: P.void });
}

// ===========================================================================
// the frame: aojTown with the people drawn by DIR
// ===========================================================================
let DIR = 'B';   // the reference's direction switch: B here (#231)
