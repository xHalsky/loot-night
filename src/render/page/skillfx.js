// ---- the skills' effects, remade (#193; Paweł: more detailed, fire a real fire with particles, a heal that flashes the
// healed one and fills the air with magic). Every effect is layered: a flash, a body (flames, ice, a shockwave, a
// dome), particles (embers, shards, chips, blood, motes, coins), what lingers (smoke, snow, coals, stun stars), its
// light. Seeded per effect (its seed from the rules, its age in seconds) so a frame is the same every time it is drawn.
// Colours sit on the palette's own steps (FXC) and skip the vignette, so fire stays crisp gold and copper rather than
// dithering between steps. Buffs and heals also show their skill's icon, bigger and more detailed than on the bar,
// rising over the caster with the skill's name (castCallout).

let LIVE_VM = null;   // the battle area's view, for the effects that need the field (who is where)

// the palette steps the effects use: [v, material] on a ramp's exact stop
const FXC = {
  pale: [1, M_LOOT], gold: [0.8, M_LOOT], copper: [0.6, M_LOOT], wine: [0.4, M_LOOT], plum: [0.2, M_LOOT],
  crimson: [1, M_DANGER], moon: [1, M_STONE], ice: [6 / 7, M_STONE], sky: [5 / 7, M_STONE], steel: [4 / 7, M_STONE], night: [2 / 7, M_STONE],
  sage: [6 / 7, M_MOSS], leaf: [5 / 7, M_MOSS], moss: [4 / 7, M_MOSS], arcane: [0.4, M_MAGIC], lilac: [0.6, M_MAGIC],
  ash: [3 / 7, M_DUSK], soot: [2 / 7, M_DUSK], rose: [5 / 7, M_DUSK], bone: [6 / 7, M_UMBER], tan: [5 / 7, M_UMBER], brown: [4 / 7, M_UMBER], dirt: [1 / 7, M_UMBER],
};
const fxp = (x, y, c, emi = 2) => put(x, y, c[0], c[1], emi);
const fxEase = (q) => 1 - (1 - q) * (1 - q);
const fxBay = (x, y) => BAYER8[(((y | 0) & 7) << 3) | ((x | 0) & 7)];

// one seeded particle system: n particles, each born within `spawn` s, living life0 to life1 s
function fxEach(seed, n, age, spawn, life0, life1, fn) {
  for (let i = 0; i < n; i++) {
    const a = age - spawn * hash(i, seed, 1);
    if (a < 0) continue;
    const L = life0 + (life1 - life0) * hash(i, seed, 2);
    if (a >= L) continue;
    fn(i, a, a / L, (s) => hash(i, seed, s));
  }
}
// a solid disc; dith < 1 thins it evenly (a fading puff) in the ordered dither the scene uses
function fxBlob(x, y, r, c, dith = 1, emi = 2) {
  const R = Math.max(0.6, r);
  for (let j = Math.floor(y - R); j <= Math.ceil(y + R); j++) for (let i = Math.floor(x - R); i <= Math.ceil(x + R); i++) {
    if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 > R * R) continue;
    if (dith < 1 && dith <= fxBay(i, j)) continue;
    fxp(i, j, c, emi);
  }
}
// an ellipse's rim, dithered by a (0..1); from..to the arc drawn (radians)
function fxRing(cx, cy, rx, ry, c, a = 1, from = 0, to = 6.2832) {
  const st = 1 / Math.max(rx, ry, 4);
  for (let an = from; an < to; an += st) { const px = cx + Math.cos(an) * rx, py = cy + Math.sin(an) * ry; if (a >= 1 || a > fxBay(px, py)) fxp(px, py, c); }
}
// a four-point twinkle: a core and arms
function fxTwinkle(x, y, arm, core, rim) {
  const X = Math.round(x), Y = Math.round(y);
  fxp(X, Y, core);
  for (let k = 1; k <= arm; k++) { const c = k === 1 ? core : rim; fxp(X + k, Y, c); fxp(X - k, Y, c); fxp(X, Y + k, c); fxp(X, Y - k, c); }
}
// a tongue of flame: a teardrop from its base up to its tip, swaying; pale at its heart, gold, copper, wine at the tip.
// heat (0..1) cools it as it dies: the heart goes first, then the gold
function fxFlame(cx, by, h, w, heat, sway, ph) {
  if (h < 2) return;
  for (let j = 0; j <= h; j++) {
    const u = j / h, hw = w * Math.sqrt(1 - u) * (u < 0.18 ? 0.55 + 2.5 * u : 1), x = cx + Math.sin(u * 2.6 + ph) * sway * u, y = Math.round(by - j);
    for (let i = Math.floor(x - hw); i <= Math.ceil(x + hw); i++) {
      const d = Math.abs(i + 0.5 - x) / Math.max(0.5, hw);
      if (d > 1) continue;
      const core = d < 0.4 && u < 0.45 * heat, inner = d < 0.75 && u < 0.35 + 0.4 * heat;
      fxp(i, y, u > 0.84 ? FXC.wine : core ? FXC.pale : inner ? FXC.gold : heat < 0.3 && u > 0.6 ? FXC.wine : FXC.copper);
    }
  }
}
// a shaft of light from y0 down to y1: a thin white core, its colour thinning out either side (dithered), shimmering
// down its length. behind: it passes behind the heroes (drawn only where no hero stands), lighting round them
function fxShaft(x, y0, y1, w, a, body, t, behind = false) {
  const X = Math.round(x);
  for (let y = Math.max(0, Math.round(y0)); y < y1; y++) {
    const sh = 0.75 + 0.25 * Math.sin(y * 0.35 - t * 14);
    for (let dx = -w - 2; dx <= w + 2; dx++) {
      const px = X + dx;
      if (behind && px >= 0 && px < BW) { const tg = B.T[y * BW + px]; if (tg >= 1 && tg <= 7) continue; }
      const d = Math.abs(dx), al = d <= w ? a * sh * (1.15 - 0.55 * d / Math.max(1, w)) : a * sh * 0.45 * (1 - (d - w) / 3);
      if (d === 0 && a > 0.3) fxp(px, y, FXC.moon);
      else if (al > fxBay(px, y)) fxp(px, y, d <= 1 && a > 0.5 ? FXC.pale : body);
    }
  }
}

// ---- Fire (Hudzor's Hellfire, and Cataclysm's blows): a lance of flame from his hand; on each of them a fireball
// bursting, then a fire: tongues licking up its body, wisps tearing off their tips, embers rising, smoke rolling off
// over its head, coals glowing under it
function fireFx(v, t, lights) {
  const { x, y, x2, y2, age } = v, sd = v.sd, fy = v.fy ?? y + 28, dur = v.dur || 1, q = Math.min(1, age / dur);
  const grow = fxEase(Math.min(1, age / 0.14)), die = age < dur * 0.55 ? 1 : Math.max(0, 1 - (age - dur * 0.55) / (dur * 0.45)), heat = Math.min(1, 0.2 + die);
  if (age < 0.08 && x2 != null) {   // the lance: a hot streak from his hand
    const f = 1 - age / 0.08;
    for (let s = 0; s <= 1; s += 0.012) {
      if (s < 1 - f * 1.4 && s < 0.4) continue;
      const px = lerp(x2, x, s), py = lerp(y2 - 6, y, s) + Math.sin(s * 14 + sd) * 1.5;
      fxp(px, py, FXC.pale); fxp(px, py + 1, FXC.gold); if (s > 0.6) { fxp(px, py - 1, FXC.copper); fxp(px, py + 2, FXC.copper); }
    }
  }
  for (let i = -15; i <= 15; i++) for (let j = -2; j <= 2; j++) {   // coals, glowing in black
    if ((i / 15) ** 2 + (j / 2.6) ** 2 > grow) continue;
    const hh = hash(i + 40, j + sd, 5), on = hh < 0.7 * (0.25 + 0.75 * die);
    fxp(x + i, fy + j, !on ? FXC.dirt : hh < 0.15 ? FXC.gold : hh < 0.4 ? FXC.copper : FXC.wine);
  }
  for (let k = 0; k < 9; k++) {   // the tongues: back row first (shorter, cooler), then the front
    const back = k < 4, ox = back ? (k - 1.5) * 6.5 + (hash(k, sd, 3) - 0.5) * 3 : (k - 6) * 5 + (hash(k, sd, 3) - 0.5) * 3;
    const fl = 0.8 + 0.2 * Math.sin(t * (17 + 6 * hash(k, sd, 4)) + k * 2.1);
    const h = (back ? 20 : 16 + 18 * (1 - Math.abs(k - 6) / 3)) * (0.75 + 0.35 * hash(k, sd, 5)) * grow * die * fl;
    fxFlame(x + ox, fy, h, (back ? 3 : 4) * (0.6 + 0.4 * die), back ? heat * 0.7 : heat, 3 + 2 * hash(k, sd, 6), t * 9 + k * 1.7);
  }
  fxEach(sd + 3, 24, age, dur * 0.7, 0.22, 0.4, (i, a, k, h) => {   // wisps torn off the tips, rising, cooling
    const px = x + (h(3) - 0.5) * 24 + Math.sin(a * 12 + i) * 2, py = fy - 16 - 16 * h(4) - a * 60;
    fxFlame(px, py, Math.round(6 * (1 - k)) + 1, 1.5 * (1 - k) + 0.5, 0.25 * (1 - k), 1, a * 10 + i);
  });
  fxEach(sd + 7, 30, age, dur * 0.8, 0.4, 0.8, (i, a, k, h) => {   // embers rising, drifting, winking
    if (k > 0.5 && ((t * 14 + i) | 0) % 3 === 0) return;
    fxp(x + (h(3) - 0.5) * 34 + Math.sin(a * 5 + i) * 4, fy - 6 - 30 * h(4) - a * (40 + 30 * h(5)), k < 0.4 ? FXC.pale : k < 0.7 ? FXC.gold : FXC.copper);
  });
  fxEach(sd + 11, 10, age, dur * 0.7, 0.5, 0.8, (i, a, k, h) => {   // smoke rolling off over its head
    const px = x + (h(3) - 0.5) * 18 + Math.sin(a * 3 + i) * 3, py = fy - 44 - 6 * h(4) - a * 22;
    fxBlob(px, py, 2.5 + 4.5 * k, k < 0.4 ? FXC.ash : FXC.soot, 0.55 * (1 - k * 0.6));
  });
  if (age < 0.13) {   // the fireball bursting on it: spikes, a gold ball, a white heart
    const e = fxEase(age / 0.13), f = 1 - age / 0.13, r = 5 + 9 * e;
    for (let a = 0; a < 6.283; a += 0.24) { const rr = r * (1 + 0.6 * hash((a * 10) | 0, sd, 8)); line(x, y, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85, ...FXC.copper, 2); }
    fxBlob(x, y, r * 0.8, FXC.gold); fxBlob(x, y, r * 0.55 * (0.4 + 0.6 * f), FXC.pale);
    if (f > 0.4) fxBlob(x, y, r * 0.28, FXC.moon);
  }
  const fl = 0.8 + 0.2 * Math.sin(t * 31 + sd);
  lights.push({ x, y: fy - 14, r: 90, i: (age < 0.13 ? 2.4 : 1.6) * (0.25 + 0.75 * die) * fl * (1 - q * 0.3), c: WARM });
}

// ---- Frost (Hudzor): a cold flash, ice spikes bursting up round its feet and holding it, then shattering into
// shards; snowflakes and a cold mist hang a moment
function frostFx(v, t, lights) {
  const { x, y, x2, y2, age } = v, sd = v.sd, fy = v.fy ?? y + 28, dur = v.dur || 1, q = Math.min(1, age / dur), shatter = dur * 0.58;
  if (age < 0.07 && x2 != null) {   // the cold bolt from his hand
    for (let s = 0; s <= 1; s += 0.012) { if (s < 1 - (1 - age / 0.07) * 1.4 && s < 0.4) continue; const px = lerp(x2, x, s), py = lerp(y2 - 6, y, s); fxp(px, py, FXC.moon); fxp(px, py + 1, FXC.ice); }
  }
  if (age < 0.12) { fxBlob(x, y, 4 + 8 * (age / 0.12), FXC.ice, 1 - age / 0.12); fxBlob(x, y, 4 * (1 - age / 0.12), FXC.moon); }
  fxRing(x, fy, 22 * fxEase(Math.min(1, age / 0.2)), 4, FXC.sky, q < 0.7 ? 0.7 : 0.7 * (1 - q) / 0.3);   // the frost spreading on the floor
  const grow = fxEase(Math.min(1, age / 0.12));
  if (age < shatter) for (let s = 0; s < 9; s++) {   // the spikes: a lit edge, a pale face, a shaded side, leaning out
    const ox = (s - 4) * 3.8 + (hash(s, sd, 3) - 0.5) * 3, big = s >= 3 && s <= 5, h = (12 + 12 * hash(s, sd, 4)) * grow * (big ? 1.35 : 1), lean = (s - 4) * 0.3, w = (big ? 3 : 2) + Math.round(hash(s, sd, 5));
    for (let j = 0; j < h; j++) {
      const k = j / Math.max(1, h), half = Math.max(0, Math.round(w * (1 - k))), cx = Math.round(x + ox + lean * j);
      for (let dx = -half; dx <= half; dx++) fxp(cx + dx, fy - j, dx === -half ? FXC.moon : dx >= half - (half > 1 ? 1 : 0) ? FXC.sky : (j + dx) % 5 === 0 ? FXC.moon : FXC.ice);
    }
  }
  if (age >= shatter && age < shatter + 0.08) fxBlob(x, fy - 12, 14 * (1 - (age - shatter) / 0.08), FXC.ice, 0.5);   // the crack of it breaking
  if (age >= shatter) fxEach(sd + 3, 40, age - shatter, 0.04, 0.3, 0.5, (i, a, k, h) => {   // shards flying, falling
    const an = -Math.PI / 2 + (h(3) - 0.5) * 3, sp = 40 + 70 * h(4), px = x + (h(5) - 0.5) * 30 + Math.cos(an) * sp * a, py = fy - 10 * h(6) + Math.sin(an) * sp * a + 220 * a * a;
    if (py > fy + 3) return;
    fxp(px, py, k < 0.5 ? FXC.moon : FXC.ice); if (h(7) > 0.4) fxp(px + (h(8) > 0.5 ? 1 : -1), py - 1, FXC.sky);
  });
  fxEach(sd + 5, 16, age, dur * 0.5, 0.5, 0.8, (i, a, k, h) => {   // snowflakes drifting down
    const px = x + (h(3) - 0.5) * 40 + Math.sin(a * 2.5 + i) * 3, py = y - 26 + h(4) * 12 + a * 20;
    if (h(5) > 0.55) fxTwinkle(px, py, 1, FXC.moon, FXC.ice); else fxp(px, py, FXC.moon);
  });
  fxEach(sd + 9, 8, age, dur * 0.4, 0.4, 0.6, (i, a, k, h) => fxBlob(x + (h(3) - 0.5) * 36, fy - 3 - a * 6, 2 + 4 * k, FXC.steel, 0.45 * (1 - k)));   // cold mist
  lights.push({ x, y, r: 70, i: 1.3 * (1 - q) ** 1.2, c: COLD });
}

// ---- Bash (Dutch): the shield driven in: a star of impact, a shockwave rolling over the floor, cracks running from
// it, chips of stone flying, dust kicked up; it sees stars
function bashFx(v, t, lights) {
  const { x, y, age } = v, sd = v.sd, fy = v.fy ?? y + 28, q = Math.min(1, age / (v.dur || 1));
  if (age < 0.1) {   // the star
    const f = 1 - age / 0.1, L = 10 + 10 * (age / 0.1);
    for (let a = 0; a < 8; a++) { const an = a * 0.785 + 0.39, r = (a % 2 ? L * 0.6 : L) * 1.4, r0 = 7; line(x + Math.cos(an) * r0, y + Math.sin(an) * r0 * 0.8, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, ...(a % 2 ? FXC.copper : FXC.gold), 2); line(x + 1 + Math.cos(an) * r0, y + Math.sin(an) * r0 * 0.8, x + 1 + Math.cos(an) * r * 0.85, y + Math.sin(an) * r * 0.7, ...FXC.pale, 2); }
    fxBlob(x, y, 5 * f + 2, FXC.pale); if (f > 0.5) fxBlob(x, y, 2.5 * f, FXC.moon);
  }
  if (age < 0.5) {   // the shockwave on the floor: a rolling ring of dust
    const e = fxEase(age / 0.5), f = 1 - age / 0.5, rx = 6 + 42 * e;
    fxRing(x, fy, rx, rx * 0.22, FXC.bone, f * 1.3); fxRing(x, fy - 1, rx - 1, rx * 0.2, FXC.tan, f * 1.1);
  }
  if (age < 0.7) for (let c = 0; c < 6; c++) {   // cracks running out over the floor
    const an = (c / 6) * 6.283 + hash(c, sd, 3), len = (10 + 14 * hash(c, sd, 4)) * Math.min(1, age / 0.08);
    let px = x, py = fy;
    for (let s = 0; s < len; s++) { px += Math.cos(an) + (hash(c * 31 + s, sd, 5) - 0.5) * 0.9; py += Math.sin(an) * 0.25; if (q < 0.7 || (1 - q) / 0.3 > fxBay(px, py)) fxp(px, py, FXC.dirt); }
  }
  fxEach(sd + 3, 18, age, 0.04, 0.4, 0.65, (i, a, k, h) => {   // chips: arcs, falling
    const an = -Math.PI / 2 + (h(3) - 0.5) * 2.6, sp = 50 + 60 * h(4), px = x + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a + 260 * a * a;
    if (py > fy + 2) return;
    const c = h(5) > 0.5 ? FXC.steel : FXC.brown, c2 = h(5) > 0.5 ? FXC.sky : FXC.tan; fxp(px, py, c2); fxp(px + 1, py, c); if (h(6) > 0.5) fxp(px, py + 1, c);
  });
  fxEach(sd + 9, 12, age, 0.1, 0.45, 0.7, (i, a, k, h) => {   // dust rolling out low
    const dir = h(3) > 0.5 ? 1 : -1, px = x + dir * (6 + 30 * fxEase(Math.min(1, a / 0.5)) * (0.5 + 0.5 * h(4))), py = fy - 2 - a * 8;
    fxBlob(px, py, 2 + 4 * k, k < 0.5 ? FXC.tan : FXC.brown, 0.6 * (1 - k));
  });
  if (age > 0.08) for (let s = 0; s < 3; s++) {   // stars over its head
    const an = age * 7 + s * 2.094, px = x + Math.cos(an) * 9, py = y - 28 + Math.sin(an) * 2.5;
    if (q < 0.8 || ((t * 16) | 0) % 2) fxTwinkle(px, py, Math.sin(an) > 0 ? 2 : 1, FXC.pale, FXC.gold);
  }
  lights.push({ x, y, r: 60, i: 1.5 * (1 - q) ** 2, c: WARM });
}

// ---- Backstab (Hixx): a shadow streaking from him round to its back, two cuts crossing in a crimson X, blood thrown
function backstabFx(v, t, lights) {
  const { x, y, x2, y2, age } = v, sd = v.sd, fy = v.fy ?? y + 28, q = Math.min(1, age / (v.dur || 1));
  if (age < 0.16 && x2 != null) {   // the shadow's streak: his dash
    const f = 1 - age / 0.16;
    for (let s = 0; s <= 1; s += 0.012) {
      const px = lerp(x2 + 6, x + 6, s), arc = Math.sin(s * Math.PI) * 8;
      for (let dy = -3; dy <= 3; dy++) { const py = lerp(y2, y, s) - arc + dy, a = f * s * (1 - Math.abs(dy) / 4) * 1.5; if (a > fxBay(px, py)) fxp(px, py, dy === 0 ? FXC.lilac : Math.abs(dy) === 1 ? FXC.arcane : FXC.soot); }
    }
  }
  const cut = (t0, dir) => {   // a cut: drawn along its line in 50 ms, burns crimson round a white edge, fades
    const a = age - t0; if (a < 0 || a > 0.4) return;
    const g = Math.min(1, a / 0.05), f = 1 - Math.max(0, a - 0.12) / 0.28, L = 15;
    for (let s = -L; s <= -L + 2 * L * g; s++) {
      const px = x + s, py = y + s * dir, w = 1 - Math.abs(s) / (L + 1);
      if (f < 1 && f * 1.2 < fxBay(px, py)) continue;
      fxp(px, py, FXC.moon); fxp(px + 1, py, FXC.crimson); fxp(px - 1, py, FXC.crimson);
      if (w > 0.4) { fxp(px, py - 1, FXC.crimson); fxp(px, py + 1, FXC.crimson); }
      if (w > 0.75) { fxp(px + 2, py, FXC.wine); fxp(px - 2, py, FXC.wine); }
    }
  };
  cut(0, 1); cut(0.05, -1);
  if (age < 0.08) fxBlob(x, y, 6 - 50 * age, FXC.pale);
  fxEach(sd + 3, 30, age, 0.08, 0.3, 0.55, (i, a, k, h) => {   // blood: thrown forward, falling, a drop on the floor
    const an = -0.9 + (h(3) - 0.3) * 1.8, sp = 40 + 70 * h(4), px = x + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a + 240 * a * a;
    if (py > fy) { fxp(px, fy + (i % 3), FXC.wine); return; }
    fxp(px, py, h(6) > 0.3 ? FXC.crimson : FXC.wine); if (h(5) > 0.55) fxp(px - 1, py, FXC.wine);
  });
  lights.push({ x, y, r: 46, i: 1.3 * (1 - q) ** 2, c: [1.45, 0.65, 0.6] });
}

// ---- Backstab's own (#228): he stabs from behind (the enemy's right), so the blood comes out of its front (left)
// stab 1, the thrust: a white point driven in, crimson blood thrown out of the front, ember sparks off the blade
function stab1Fx(v, t, lights) {
  const { x, y, age } = v, sd = v.sd, fy = v.fy ?? y + 28, q = Math.min(1, age / (v.dur || 1));
  if (age < 0.07) { const L = Math.round(18 * Math.min(1, age / 0.03)); for (let s = 0; s < L; s++) { fxp(x + 14 - s, y, FXC.moon); fxp(x + 14 - s, y - 1, FXC.crimson); fxp(x + 14 - s, y + 1, FXC.crimson); } }
  if (age < 0.06) fxBlob(x - 2, y, 5 - 60 * age, FXC.pale);
  fxEach(sd + 5, 34, age, 0.06, 0.28, 0.5, (i, a, k, h) => {   // blood out of the front, falling
    const an = Math.PI + (h(3) - 0.5) * 1.1, sp = 50 + 80 * h(4), px = x - 4 + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a + 260 * a * a;
    if (py > fy) { fxp(px, fy + (i % 3), FXC.wine); return; }
    fxp(px, py, h(6) > 0.3 ? FXC.crimson : FXC.wine); if (h(5) > 0.5) fxp(px + 1, py, FXC.wine);
  });
  fxEach(sd + 9, 14, age, 0.03, 0.12, 0.25, (i, a, k, h) => {   // ember sparks off the blade, behind it
    const an = (h(3) - 0.5) * 2.4, sp = 60 + 60 * h(4), px = x + 10 + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a;
    fxp(px, py, k < 0.4 ? FXC.pale : FXC.copper);
  });
  lights.push({ x, y, r: 40, i: 1.2 * (1 - q) ** 2, c: [1.5, 0.6, 0.5] });
}
// stab 2, the reverse slash: a bigger crimson X burnt across it, more blood
function stab2Fx(v, t, lights) {
  const { x, y, age } = v, sd = v.sd, fy = v.fy ?? y + 28, q = Math.min(1, age / (v.dur || 1));
  const cut = (t0, dir) => {
    const a = age - t0; if (a < 0 || a > 0.45) return;
    const g = Math.min(1, a / 0.05), f = 1 - Math.max(0, a - 0.14) / 0.31, L = 22;
    for (let s = -L; s <= -L + 2 * L * g; s++) {
      const px = x + s, py = y + s * dir, w = 1 - Math.abs(s) / (L + 1);
      if (f < 1 && f * 1.2 < fxBay(px, py)) continue;
      fxp(px, py, FXC.moon); fxp(px + 1, py, FXC.crimson); fxp(px - 1, py, FXC.crimson);
      if (w > 0.3) { fxp(px, py - 1, FXC.crimson); fxp(px, py + 1, FXC.crimson); fxp(px + 2, py, FXC.wine); fxp(px - 2, py, FXC.wine); }
      if (w > 0.7) { fxp(px, py - 2, FXC.wine); fxp(px, py + 2, FXC.wine); }
    }
  };
  cut(0, -1); cut(0.04, 1);
  if (age < 0.08) fxBlob(x, y, 8 - 70 * age, FXC.pale);
  fxEach(sd + 3, 44, age, 0.08, 0.3, 0.6, (i, a, k, h) => {
    const an = Math.PI + (h(3) - 0.5) * 1.6, sp = 50 + 90 * h(4), px = x + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a + 240 * a * a;
    if (py > fy) { fxp(px, fy + (i % 3), FXC.wine); return; }
    fxp(px, py, h(6) > 0.3 ? FXC.crimson : FXC.wine); if (h(5) > 0.55) fxp(px - 1, py, FXC.wine);
  });
  lights.push({ x, y, r: 56, i: 1.6 * (1 - q) ** 2, c: [1.6, 0.5, 0.5] });
}
// the execute: a crimson shock opening out from it as it goes void (live.js), then it crumbles
function execFx(v, t, lights) {
  const { x, y, age } = v, q = Math.min(1, age / (v.dur || 1));
  if (q < 0.6) fxRing(x, y + 8, 6 + 40 * fxEase(q / 0.6), 12 * (0.3 + q), FXC.crimson, 1.2 * (1 - q / 0.6));
  lights.push({ x, y, r: 90, i: 2.2 * (1 - q) ** 2, c: [2, 0.25, 0.3] });
}

// ---- Mend and every heal (Arkbishop): a rune ring lights on the floor under the healed, a shaft of light comes down
// on him, motes of green and gold spiral up round him, crosses rise, twinkles wink; he flashes (live.js, the party)
function healFx(v, t, lights) {
  const { x, y, age } = v, sd = v.sd, fy = v.fy ?? y + 26, q = Math.min(1, age / (v.dur || 1)), f = 1 - q;
  const ring = Math.min(1, age / 0.08) * (q < 0.75 ? 1 : (1 - q) / 0.25), rx = 14 + 3 * fxEase(Math.min(1, age / 0.2));
  fxRing(x, fy, rx, 3.4, FXC.leaf, ring * 1.2); fxRing(x, fy, rx - 4, 2.2, FXC.moss, ring);   // the rune ring, turning
  if (ring > 0.25) for (let r = 0; r < 6; r++) { const an = r * 1.047 + age * 2.5, px = Math.round(x + Math.cos(an) * rx), py = Math.round(fy + Math.sin(an) * 3.4); fxp(px, py - 1, FXC.pale); fxp(px, py - 2, FXC.gold); fxp(px, py, FXC.gold); }
  if (q < 0.5) fxShaft(x, y - 50 + 36 * Math.max(0, q - 0.3) / 0.2, fy, q < 0.15 ? 5 : 4, 1 - q / 0.5, FXC.sage, t, true);   // the shaft, drawn up and gone
  fxEach(sd, 36, age, 0.45, 0.45, 0.8, (i, a, k, h) => {   // motes spiralling up
    const an = h(3) * 6.283 + a * (6 + 3 * h(4)), r = (14 - 8 * k) * (0.7 + 0.3 * h(5)), px = x + Math.cos(an) * r, py = fy - 2 - k * (38 + 16 * h(6)) + Math.sin(an) * r * 0.3;
    const c = h(7) > 0.62 ? FXC.gold : h(7) > 0.25 ? FXC.sage : FXC.moon;
    fxp(px, py, c); if (h(8) > 0.5 && k < 0.6) fxp(px, py + 1, h(7) > 0.62 ? FXC.copper : FXC.leaf);
  });
  fxEach(sd + 5, 6, age, 0.4, 0.45, 0.6, (i, a, k, h) => {   // crosses rising
    if (k > 0.7 && ((t * 18) | 0) % 2) return;
    const px = Math.round(x + (h(3) - 0.5) * 28), py = Math.round(y + 4 - a * 44);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, -2]]) fxp(px + dx, py + dy, FXC.sage);
    fxp(px, py, FXC.moon);
  });
  fxEach(sd + 9, 12, age, 0.7, 0.18, 0.3, (i, a, k, h) => fxTwinkle(x + (h(3) - 0.5) * 36, y - 20 + h(4) * 38, k < 0.5 ? 2 : 1, FXC.moon, h(5) > 0.5 ? FXC.gold : FXC.sage));   // twinkles round him
  lights.push({ x, y, r: 54, i: 1.2 * f, c: [0.85, 1.3, 0.9] });
}

// ---- Taunt (Dutch): his roar in crimson rings rolling out over the floor, streaks bursting from his helm, every enemy
// marked by a ring as it turns on him. Last Stand: the same rally in gold (and ultFx's blaze on every hero)
function tauntFx(v, t, lights, gold = false) {
  const { x, y, age } = v, fy = v.fy ?? y + 26, q = Math.min(1, age / (v.dur || 1)), c1 = gold ? FXC.pale : FXC.crimson, c2 = gold ? FXC.gold : FXC.wine;
  for (let w = 0; w < 3; w++) {   // three rings rolling out
    const a = age - w * 0.09; if (a < 0 || a > 0.5) continue;
    const e = fxEase(a / 0.5), rx = 10 + 110 * e, f = 1 - a / 0.5;
    fxRing(x, fy - 8, rx, rx * 0.4, c1, f * 1.4, -1.7, 1.7); fxRing(x - 1, fy - 8, rx - 1, rx * 0.4 - 1, c1, f * 1.1, -1.7, 1.7); fxRing(x - 2, fy - 8, rx - 2.5, rx * 0.4 - 2, c2, f * 0.9, -1.7, 1.7);
  }
  if (age < 0.35) for (let r = 0; r < 12; r++) {   // the roar: streaks from his helm
    const an = -2.6 + (r / 11) * 2.6 + 0.2, d0 = 8 + age * 90, d1 = d0 + 6, hx = x + 4, hy = y - 14, c = r % 2 ? c2 : c1;
    if (q > 0.25 && r % 3 === 0) continue;
    line(hx + Math.cos(an) * d0, hy + Math.sin(an) * d0 * 0.8, hx + Math.cos(an) * d1, hy + Math.sin(an) * d1 * 0.8, c[0], c[1], 2);
  }
  if (!gold && LIVE_VM && age > 0.1 && age < 0.6) for (const e of LIVE_VM.enemies) {   // they turn on him
    if (e.dead || e.ahead) continue;
    const a = (age - 0.1) / 0.5, ey = (e.barY || 120) + 16;
    fxRing(e.x - 2, ey, 5 + 6 * a, 3 + 3 * a, FXC.crimson, (1 - a) * 1.2);
  }
  lights.push({ x, y: y - 8, r: 100, i: 1.4 * (1 - q) ** 1.5, c: gold ? WARM : [1.45, 0.7, 0.7] });
}

// ---- Smoke Bomb (Hixx): the vial bursting in a ring of glass, then smoke billowing in puffs over the enemy lanes,
// swirling, thinning out at the end
function smokeFx(v, t, lights) {
  const { x, y, age } = v, sd = v.sd, dur = v.dur || 4, fade = Math.min(1, age / 0.25) * Math.min(1, (dur - age) / 0.8);
  if (age < 0.25) fxEach(sd + 3, 22, age, 0.01, 0.2, 0.25, (i, a, k, h) => {   // glass
    const an = h(3) * 6.283, sp = 50 + 60 * h(4); fxp(x + Math.cos(an) * sp * a, y + Math.sin(an) * sp * a * 0.7 + 120 * a * a, k < 0.5 ? FXC.moon : FXC.ice);
  });
  if (age < 0.1) { fxBlob(x, y, 4 + 50 * age, FXC.lilac, 1 - age / 0.1); fxBlob(x, y, 3 * (1 - age / 0.1), FXC.moon); }
  if (age < 0.6) fxEach(sd + 5, 10, age, 0.05, 0.5, 0.6, (i, a, k, h) => {   // the burst: a cloud thrown out from the vial
    const an = h(3) * 6.283, d = 24 * fxEase(Math.min(1, a / 0.4)), px = x + Math.cos(an) * d, py = y + 4 + Math.sin(an) * d * 0.6, r = 5 + 8 * fxEase(Math.min(1, a / 0.3)), al = k < 0.5 ? 1 : 1.6 * (1 - k);
    fxBlob(px, py, r, FXC.soot, al); fxBlob(px - r * 0.3, py - r * 0.35, r * 0.6, FXC.ash, al); fxBlob(px - r * 0.45, py - r * 0.5, r * 0.25, FXC.rose, al);
  });
  fxEach(sd, 30, age, 0.35, dur, dur, (i, a, k, h) => {   // the puffs over the lanes: a shaded body, a lit top
    const born = Math.min(1, a / 0.6), bx = 172 + h(3) * 148, by = 148 + h(4) * 52;
    const sx = x + (bx - x) * fxEase(born), sy = y + (by - y) * fxEase(born);
    const px = sx + Math.sin(t * 0.9 + i) * 4, py = sy + Math.cos(t * 0.7 + i * 1.3) * 2 - a * 2, r = (4 + 6 * h(5)) * (0.4 + 0.6 * fxEase(born));
    fxBlob(px, py, r, FXC.soot, 0.8 * fade); fxBlob(px - r * 0.25, py - r * 0.3, r * 0.6, h(7) > 0.7 ? FXC.arcane : FXC.ash, 0.75 * fade);
  });
  if (age < 0.4) lights.push({ x, y, r: 50, i: 0.8 * (1 - age / 0.4), c: COLD });
}

// ---- Ward (Arkbishop): a dome of golden light rising over the party: its ring on the floor, a lattice shimmering
// up, runes lifting off it
function wardFx(v, t, lights) {
  const { age } = v, sd = v.sd, q = Math.min(1, age / (v.dur || 1));
  const xs = LIVE_VM ? LIVE_VM.party.filter((m) => !m.hide).map((m) => m.x) : [21, 126], x0 = Math.min(...xs) - 16, x1 = Math.max(...xs) + 16;
  const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = 62, fy = CHAR_Y + 2, rise = fxEase(Math.min(1, age / 0.3)), f = q < 0.6 ? 1 : (1 - q) / 0.4;
  fxRing(cx, fy, rx, 5, FXC.pale, f * 1.2); fxRing(cx, fy, rx - 2, 4, FXC.gold, f);
  for (let m = -3; m <= 3; m++) {   // meridians
    const ux = m / 3.5;
    for (let s = 0; s <= rise; s += 0.012) { const an = s * Math.PI / 2, px = cx + ux * rx * Math.cos(an), py = fy - ry * Math.sin(an) * (1 - 0.1 * Math.abs(ux)); if (f * (0.55 + 0.45 * Math.sin(an * 8 - age * 12 + m)) > fxBay(px, py)) fxp(px, py, m === 0 ? FXC.pale : FXC.gold); }
  }
  for (const h of [0.3, 0.6, 0.85]) {   // parallels
    if (h > rise) continue;
    const py = fy - ry * Math.sin(h * Math.PI / 2), w = rx * Math.cos(h * Math.PI / 2);
    for (let px = cx - w; px <= cx + w; px++) if (f * 0.8 > fxBay(px, py)) fxp(px, py, FXC.gold);
  }
  if (age < 0.12) fxRing(cx, fy - ry * 0.5, rx * (0.6 + 3 * age), ry * 0.5 * (0.6 + 3 * age), FXC.pale, 1 - age / 0.12);   // its flash as it closes
  fxEach(sd, 16, age, 0.4, 0.4, 0.6, (i, a, k, h) => {   // runes lifting off
    const px = Math.round(cx + (h(3) - 0.5) * rx * 1.8), py = Math.round(fy - 4 - a * 50), g = (h(4) * 3) | 0;
    fxp(px, py, FXC.pale); fxp(px, py + 1, FXC.gold); fxp(px + (g === 0 ? 1 : -1), py + (g === 2 ? 2 : 0), FXC.gold); fxp(px + (g === 1 ? 1 : -1), py + 2, FXC.gold);
  });
  lights.push({ x: cx, y: fy - 30, r: 110, i: 0.9 * f, c: WARM });
}

// the ultimates' own, at the cast (live.js, the caster's flare): Last Stand a gold blaze on every hero; Heist coins
// bursting from him; Cataclysm the sky lit and fire falling on all of them; Miracle light from above on each hero,
// feathers drifting down
function ultFx(c, lights) {
  const age = c.age, sd = Math.floor(c.seed * 100000), vm = LIVE_VM;
  if (!vm) return;
  if (c.id === 'knight') {
    for (const m of vm.party) {
      if (m.hide) continue;
      const a = Math.max(0, age - 0.05), f = Math.max(0, 1 - a / 0.9), X = Math.round(m.x);
      if (f > 0) fxShaft(X, CHAR_Y - 58 * fxEase(Math.min(1, a / 0.12)), CHAR_Y, f > 0.5 ? 6 : 4, f, FXC.gold, age, true);
      if (f > 0.2) for (let k = 0; k < 5; k++) fxFlame(X + (k - 2) * 4.5, CHAR_Y, (10 + 8 * hash(k, X, 3)) * f * (0.8 + 0.2 * Math.sin(age * 20 + k)), 2.4, f, 2, age * 9 + k);   // gold fire at his feet
      fxRing(X, CHAR_Y, 11, 2.5, FXC.gold, f * 1.2);
      fxEach(sd + X, 10, age, 0.5, 0.4, 0.6, (i, aa, k, h) => fxp(X + (h(3) - 0.5) * 18, CHAR_Y - 4 - aa * 60, k < 0.5 ? FXC.pale : FXC.gold));
      lights.push({ x: X, y: CHAR_Y - 24, r: 40, i: 1.2 * f, c: WARM });
    }
  } else if (c.id === 'rogue') {
    const X = c.x;
    if (age < 0.1) { fxBlob(X, CHAR_Y - 30, 6 + 60 * age, FXC.gold, 1 - age / 0.1); fxBlob(X, CHAR_Y - 30, 5 * (1 - age / 0.1), FXC.pale); }   // the flash of it
    fxEach(sd, 46, age, 0.35, 0.65, 1, (i, a, k, h) => {   // coins: a fountain, up and out, spinning, bouncing once on the floor
      const an = -Math.PI / 2 + (h(3) - 0.5) * 2.4, sp = 80 + 70 * h(4), px = Math.round(X + Math.cos(an) * sp * a);
      let py = CHAR_Y - 30 + Math.sin(an) * sp * a + 260 * a * a;
      if (py > CHAR_Y) { const over = py - CHAR_Y; py = CHAR_Y - Math.min(8, over * 0.25); }
      py = Math.round(py);
      const spin = Math.abs(Math.sin(a * 16 + i));
      if (spin > 0.7) { fxp(px - 1, py - 1, FXC.gold); fxp(px, py - 1, FXC.pale); fxp(px + 1, py - 1, FXC.gold); fxp(px - 1, py, FXC.gold); fxp(px, py, FXC.gold); fxp(px + 1, py, FXC.copper); fxp(px - 1, py + 1, FXC.copper); fxp(px, py + 1, FXC.copper); fxp(px + 1, py + 1, FXC.wine); }
      else if (spin > 0.3) { fxp(px, py - 1, FXC.pale); fxp(px, py, FXC.gold); fxp(px + 1, py, FXC.copper); fxp(px, py + 1, FXC.copper); }
      else { fxp(px, py, FXC.pale); fxp(px, py + 1, FXC.copper); }
    });
    fxEach(sd + 3, 12, age, 0.6, 0.2, 0.3, (i, a, k, h) => fxTwinkle(X + (h(3) - 0.5) * 50, CHAR_Y - 30 - h(4) * 40, 1, FXC.pale, FXC.gold));
    if (age < 0.4) lights.push({ x: X, y: CHAR_Y - 30, r: 80, i: 1.4 * (1 - age / 0.4), c: WARM });
  } else if (c.id === 'mage') {
    if (age < 0.08) for (let j = BAND; j < BAR_Y; j++) for (let i = 0; i < W; i++) if ((1 - age / 0.08) * 0.3 > fxBay(i, j)) fxp(i, j, FXC.gold, 1);   // the sky flashes
    for (const e of vm.enemies) {   // fire falling on each: a comet's trail from the sky, just struck
      if (e.dead || e.ahead) continue;
      const tx = e.x - 2, ty = (e.barY || 120) + 30, f = Math.max(0, 1 - age / 0.3);
      for (let s = 0; s <= 1; s += 0.008) {
        const px = lerp(tx - 50, tx, s), py = lerp(BAND, ty, s), a = f * s * 1.4;
        if (a > fxBay(px, py)) { fxp(px, py, s > 0.85 ? FXC.pale : s > 0.6 ? FXC.gold : FXC.copper); if (s > 0.4) fxp(px + 1, py, s > 0.75 ? FXC.gold : FXC.wine); }
      }
      if (age < 0.08) fxBlob(tx, ty, 4, FXC.pale);
    }
  } else {
    for (const m of vm.party) {   // light from above on each
      const X = Math.round(m.x), f = age < 0.1 ? age / 0.1 : Math.max(0, 1 - (age - 0.1) / 0.8);
      if (f > 0) fxShaft(X, BAND, CHAR_Y, f > 0.6 ? 7 : f > 0.3 ? 5 : 3, f, FXC.gold, age, true);
      lights.push({ x: X, y: CHAR_Y - 30, r: 50, i: 1.5 * f, c: WARM });
    }
    fxEach(sd, 16, age, 0.5, 0.9, 1.2, (i, a, k, h) => {   // feathers drifting down
      const px = Math.round(10 + h(3) * 150 + Math.sin(a * 3 + i) * 6), py = Math.round(BAND + 10 + a * 70 + h(4) * 30), d = Math.sin(a * 3 + i) > 0 ? 1 : -1;
      fxp(px, py, FXC.moon); fxp(px + d, py - 1, FXC.moon); fxp(px - d, py + 1, FXC.ice); fxp(px + 2 * d, py - 2, FXC.pale);
    });
  }
}

// ---- the skill's icon over the caster (#193, buffs and heals: who did what): the bar's own picture at twice its size,
// redrawn rather than blown up: Scale2x rounds its diagonals, then every edge facing the light is lit a step and every
// edge facing away shaded a step, so it reads as the same icon with more to it. A glow in his colour behind it; it
// rises with the name and fades out (dithered)
const BIG_ICON_OF = { 'knight:1': 'taunt', 'knight:3': 'shield', 'rogue:2': 'smoke', 'rogue:3': 'pickpocket', 'healer:1': 'mend', 'healer:2': 'ward', 'healer:3': 'judge' };
const IC_LIT = { s1: 's2', s2: 's3', s3: 's4', s4: 's5', s5: 's6', s6: 'moon', d1: 'd2', d2: 'd3', d3: 'd4', d4: 'd5', d5: 'd6', d6: 'pale', u1: 'u2', u2: 'u3', u3: 'u4', u4: 'u5', u5: 'u6', u6: 'pale', g1: 'g2', g2: 'g3', g3: 'g4', g4: 'g5', g5: 'g6', g6: 'moon', wine: 'crimson', crimson: 'd6', copper: 'gold', gold: 'pale', pale: 'moon', arcane: 's6' };
const IC_SHADE = { s2: 's1', s3: 's2', s4: 's3', s5: 's4', s6: 's5', moon: 's6', d2: 'd1', d3: 'd2', d4: 'd3', d5: 'd4', d6: 'd5', u2: 'u1', u3: 'u2', u4: 'u3', u5: 'u4', u6: 'u5', g2: 'g1', g3: 'g2', g4: 'g3', g5: 'g4', g6: 'g5', pale: 'gold', gold: 'copper', copper: 'wine', crimson: 'wine', arcane: 'd2' };
const BIG_ICONS = {};
function bigIconGrid(key) {
  if (BIG_ICONS[key]) return BIG_ICONS[key];
  const rows = SKILL_ICON[key], n = 13, src = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const ch = (rows[j] || '')[i]; src.push(ch && ch !== '.' && ch !== ' ' ? PX[ch] : null); }
  const at = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? null : src[j * n + i]), N = 2 * n, g = new Array(N * N).fill(null);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {   // Scale2x
    const p = at(i, j), A = at(i, j - 1), B = at(i + 1, j), C = at(i - 1, j), D = at(i, j + 1);
    g[(2 * j) * N + 2 * i] = C === A && C !== D && A !== B ? A : p;
    g[(2 * j) * N + 2 * i + 1] = A === B && A !== C && B !== D ? B : p;
    g[(2 * j + 1) * N + 2 * i] = D === C && D !== B && C !== A ? C : p;
    g[(2 * j + 1) * N + 2 * i + 1] = B === D && B !== A && D !== C ? D : p;
  }
  const out = g.slice(), clear = (c) => c == null || c === 'void';
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {   // light from the top left: lit edges, shaded edges
    const c = g[j * N + i]; if (clear(c)) continue;
    const up = j ? g[(j - 1) * N + i] : null, left = i ? g[j * N + i - 1] : null, down = j < N - 1 ? g[(j + 1) * N + i] : null, right = i < N - 1 ? g[j * N + i + 1] : null;
    if ((clear(up) || clear(left)) && IC_LIT[c]) out[j * N + i] = IC_LIT[c];
    else if ((clear(down) || clear(right)) && IC_SHADE[c]) out[j * N + i] = IC_SHADE[c];
  }
  return (BIG_ICONS[key] = { N, g: out });
}
let ICON_A = 1;
function icPx(x, y, idx) { x = Math.round(x); y = Math.round(y); if (ICON_A >= 1 || ICON_A > BAYER8[((y & 7) << 3) | (x & 7)]) putI(x, y, idx); }
function bigIcon(key, cx, cy, glow) {
  const { N, g } = bigIconGrid(key), x0 = Math.round(cx - N / 2), y0 = Math.round(cy - N / 2), A0 = ICON_A;
  for (let y = y0 - 4; y < y0 + N + 4; y++) for (let x = x0 - 4; x < x0 + N + 4; x++) {   // the glow behind it, thinning out
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / (N / 2 + 4);
    if (d < 1 && A0 * 0.55 * (1 - d) > BAYER8[((y & 7) << 3) | (x & 7)]) putI(x, y, glow);
  }
  const on = (i, j) => i >= 0 && j >= 0 && i < N && j < N && g[j * N + i] != null;
  for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) {   // its outline, then it
    if (on(i, j)) icPx(x0 + i, y0 + j, P[g[j * N + i]]);
    else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) icPx(x0 + i, y0 + j, P.void);
  }
}
// the name's line over the caster and, for a buff or a heal, its icon over the name, rising and fading together
function castCallout(c) {
  if (!c.label || c.age > 1.05) return;
  const q = Math.min(1, c.age / 1.05), y = Math.round(100 - 10 * q), col = P[c.idx] ?? P.moon, X = clamp(Math.round(c.x), 30, W - 30);
  const fade = q < 0.62 ? 1 : 1 - (q - 0.62) / 0.38;
  const icon = BIG_ICON_OF[`${c.id}:${c.slot}`];
  if (icon) {
    const pop = c.age < 0.08 ? (1 - c.age / 0.08) * 3 : 0;   // it pops in: a step low, then up
    ICON_A = fade; bigIcon(icon, X, y - 19 - Math.round(4 * q) + Math.round(pop), col); ICON_A = 1;
  }
  if (fade < 1 && Math.floor(c.age * 30) % 2) return;   // the name flickers out
  text(c.label, X, y, 'silkb', c.age < 0.06 ? P.moon : col, { align: 'c', outline: P.void });
}
