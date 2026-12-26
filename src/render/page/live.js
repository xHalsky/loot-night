// ===========================================================================
// LIVE: the game's own state drawn with the page's pieces (V2, #67). The view model comes from
// src/render/rpgView.ts; out come the battle area (334 x 232) and hit regions in grid px for the game's input.
// The page's screens above stay as they were (the preview and the stills); this file is the game's.
// ===========================================================================
let LIVE_HITS = [];
function liveHit(x, y, w, h, act, arg, tip, mask) { LIVE_HITS.push({ x, y, w, h, act, arg: arg == null ? '' : String(arg), tip: tip || '', ...(mask ? { mask } : {}) }); }   // mask(x, y): only its own pixels (#230)

// ---- the prototype's Px sprites (enemies the page has no rig for, curios) as lit, dithered stand-ins: each colour
// goes to the nearest step of the nearest material ramp, so they take the scene's light like the rigs do
let PX_RAMP_LAB = null;
const PX_MV = new Map();
function pxMatVal(hex) {
  let r = PX_MV.get(hex); if (r) return r;
  if (!PX_RAMP_LAB) { PX_RAMP_LAB = RAMPS.map((R) => { const out = []; for (let k = 0; k < 256; k += 3) out.push([k, oklab(R[k * 3], R[k * 3 + 1], R[k * 3 + 2])]); return out; }); }
  const c = oklab(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
  let best = [0, 0.5], bd = 1e9;
  PX_RAMP_LAB.forEach((steps, m) => { if (m === M_DANGER) return; for (const [k, q] of steps) { const d = (c[0] - q[0]) ** 2 * 1.4 + (c[1] - q[1]) ** 2 + (c[2] - q[2]) ** 2; if (d < bd) { bd = d; best = [m, k / 255]; } } });
  // the lights darken what they don't reach: lift the value so a sprite reads like a rig at the same spot
  r = { mat: best[0], v: clamp(best[1] * 1.25 + 0.05) }; PX_MV.set(hex, r); return r;
}
function pxSprite(rects, x, y, s, flip) {
  const gw = Math.max(...rects.map((q) => q[0] + q[2]));
  for (const [rx, ry, rw, rh, col] of rects) {
    const { mat, v } = pxMatVal(col);
    for (let j = 0; j < rh * s; j++) for (let i = 0; i < rw * s; i++) {
      const gx = flip ? (gw - rx - rw) * s + i : rx * s + i;
      put(x + gx, y + ry * s + j, v, mat);
    }
  }
}
const pxSize = (rects, s) => [Math.max(...rects.map((q) => q[0] + q[2])) * s, Math.max(...rects.map((q) => q[1] + q[3])) * s];

// ---- loot lying on the floor: a pool of its rarity light, the pillar rising from it, motes
const LOOT_MAT = { common: [M_STONE, 0.7], uncommon: [M_MOSS, 0.78], rare: [M_STONE, 0.9], epic: [M_MAGIC, 0.9], legendary: [M_LOOT, 1], ascendant: [M_ASC, 1], map: [M_UMBER, 0.85] };
// every drop stands in a pillar of its rarity light (#174: a common one was lost in a pile of corpses), taller and
// wider the rarer: [height, side columns]; full strength for its first LOOT_PILLAR_FULL px (over a corpse pile), then
// it fades (#175: the top, where it clears the pile, was the faintest); rare and up also cast a soft shaft of light
const LOOT_PILLAR = { common: [56, 1], map: [60, 1], uncommon: [64, 1], rare: [88, 1], epic: [104, 2], legendary: [120, 2], ascendant: [192, 4] };
const LOOT_PILLAR_FULL = 18;
// ---- the floor's door (#178): the corridor ends in a masonry block jutting from the back wall, its front face on the
// curio row, its side face receding to the far wall; a pointed arch in it with iron-bound double doors on a stone sill,
// a candle on each side, the broken halo gilt on the keystone. Open, the leaves swing in onto a dark stair going down
// and a cold breath of light from below. cx: the arch's centre (grid px, moving with the corridor); open 0 to 1.
const DOOR_B = 190, DOOR_SPRING = 148, DOOR_HW = 16, DOOR_R = 32;
// The foreground's pillars (each tileset's front layer lists them, DG.forePillars; the crypt's first is the twisted one
// at x 90) must not stand in front of the door where the floor stops: where one would, the strip is eased aside while
// the door comes up (k 0 to 1). The camera's stop is cam + still, so the shift is the same every frame of the
// approach: no jump.
function forePillarsAt(off) {   // the pillars' centres on the screen for the front layer at offset off (each, and one strip left)
  const w = DG.fore.w, out = [];
  for (const p of DG.forePillars || [90]) { const s = ((p - off) % w + w) % w; out.push(s, s - w); }
  return out;
}
function doorForeOff(cam, d) {
  const nat = Math.round(cam * 1.45) - 40, stop = Math.round((cam + d.still) * 1.45) - 40, a = d.x - d.still - 66, b = W + 4;
  let e = 0;
  for (const c of forePillarsAt(stop)) if (c + 16 > a && c - 16 < b) { const L = c - (a - 18), R = (b + 18) - c; e = L < R ? L : -R; }   // ease it left past the door, or right off the screen
  return nat + Math.round(e * (d.k * d.k * (3 - 2 * d.k)));
}
function doorInside(x, y, cx, hw, R) {   // a pointed arch of half-width hw, its arcs of radius R from the springing points
  const d = x + 0.5 - cx;
  if (Math.abs(d) > hw || y > DOOR_B) return false;
  if (y >= DOOR_SPRING) return true;
  const c = d < 0 ? cx + DOOR_HW : cx - DOOR_HW, q = R * R - (x + 0.5 - c) ** 2;
  return q > 0 && y + 0.5 >= DOOR_SPRING - Math.sqrt(q);
}
function floorDoor(cx, open, t, lights) {
  MAT = M_STONE; EMI = 0; TAG = 0;
  const x0 = cx - 30, tau = 0.05, xs = x0 + (CX - x0) * tau;   // the wall's thickness: its side face, a short return toward the vanishing point
  poly([[x0, 0], [x0, DOOR_B], [xs, DOOR_B + (VPY - DOOR_B) * tau], [xs, VPY * tau]], (x, y) => 0.16 + 0.08 * clamp((x - xs) / Math.max(1, x0 - xs)) - ((y + 3) % 9 === 0 ? 0.06 : 0), M_STONE);
  // the front face: ashlar blocks, staggered, each its own tone; mortar between
  for (let y = 0; y <= DOOR_B; y++) for (let x = x0; x < W + 1; x++) {
    const row = Math.floor((y + 3) / 9), bx = Math.floor((x - x0 + (row % 2) * 8) / 16), jy = (y + 3) % 9 === 0, jx = (x - x0 + (row % 2) * 8) % 16 === 0;
    const lit = 0.06 * clamp(1 - (x - x0) / 60) - 0.1 * clamp(1 - (y - 40) / 80);   // darker up into the vault: the arch holds the eye
    put(x, y, jy || jx ? 0.12 : 0.24 + 0.09 * hash(bx, row, 41) + lit - (hash(x, y, 43) > 0.93 ? 0.05 : 0), M_STONE);
  }
  for (let y = 0; y <= DOOR_B; y++) put(x0, y, 0.56, M_STONE);   // the arris catching the light
  // the archivolt: a ring of voussoirs round the arch, the jambs' blocks below the springing
  for (let y = DOOR_SPRING - DOOR_R - 8; y <= DOOR_B; y++) for (let x = cx - DOOR_HW - 6; x <= cx + DOOR_HW + 6; x++) {
    if (!doorInside(x, y, cx, DOOR_HW + 5, DOOR_R + 5) || doorInside(x, y, cx, DOOR_HW, DOOR_R)) continue;
    let joint;
    if (y >= DOOR_SPRING) joint = (y - DOOR_SPRING) % 10 === 0;
    else { const c = x + 0.5 < cx ? cx + DOOR_HW : cx - DOOR_HW, an = Math.atan2(y + 0.5 - DOOR_SPRING, x + 0.5 - c); joint = Math.abs(((an * 6) % 1 + 1) % 1 - 0.5) > 0.44; }
    const l = clamp(1 - (x - (cx - DOOR_HW - 6)) / 44) * 0.16 + clamp((DOOR_B - y) / 90) * 0.06;
    put(x, y, joint ? 0.2 : 0.46 + l, M_STONE);
  }
  brokenHalo(cx + 0.5, DOOR_SPRING - DOOR_R + 1.5, 4, 0.96, M_UMBER, t, { spark: true });   // the keystone
  // inside (Paweł, #213): only darkness, kept vague (the way on may go up or down, near or far): no shape in it, only
  // a soft glow somewhere deep in the dark, dithered in from the black, breathing like a far flame; its warmth spills
  // out across the sill once the doors open
  const br = 0.88 + 0.08 * Math.sin(t * 2.1) + 0.04 * Math.sin(t * 5.3 + 1.7);
  for (let y = DOOR_SPRING - DOOR_R; y <= DOOR_B; y++) for (let x = cx - DOOR_HW; x <= cx + DOOR_HW; x++) {
    if (!doorInside(x, y, cx, DOOR_HW, DOOR_R)) continue;
    const g = clamp(1 - Math.hypot((x + 0.5 - cx) / 15, (y + 0.5 - (DOOR_B - 28)) / 26)) * open * br;   // broad and soft, no edge, at no telling height
    put(x, y, 0.012 + 0.3 * g * g, mixMat(x, y, M_STONE, M_UMBER, clamp(g * 1.5)), 1);
  }
  if (open > 0) {
    lights.push({ x: cx, y: DOOR_B - 16, r: 44, i: 0.5 * open * br, c: WARM });   // its breath across the sill
    lights.push({ x: cx, y: DOOR_B + 6, r: 30, i: 0.3 * open, c: COLD });
  }
  // the leaves: iron-bound planks, swinging in (narrower and darker as they turn)
  const w = Math.max(2, Math.round(DOOR_HW * (1 - 0.86 * open))), dark = 1 - 0.38 * open;
  for (const side of [-1, 1]) {
    for (let i = 0; i < w; i++) {
      const x = side < 0 ? cx - DOOR_HW + i : cx + DOOR_HW - 1 - i, u = i / Math.max(1, w - 1), plank = Math.floor(u * 4) !== Math.floor(((i + 1) / Math.max(1, w - 1)) * 4) && i < w - 1;
      for (let y = DOOR_SPRING - DOOR_R; y <= DOOR_B; y++) {
        if (!doorInside(x, y, cx, DOOR_HW, DOOR_R)) continue;
        const strap = [DOOR_B - 9, DOOR_B - 24, DOOR_B - 39].some((s) => y >= s && y < s + 3);
        let v = plank ? 0.2 : 0.34 + 0.08 * hash(Math.floor(u * 4), side, 47) - (hash(x, y, 48) > 0.9 ? 0.05 : 0);
        if (strap) v = (y === [DOOR_B - 9, DOOR_B - 24, DOOR_B - 39].find((s) => y >= s && y < s + 3) ? 0.74 : 0.36);
        put(x, y, v * dark, strap ? M_STONE : M_UMBER);
      }
      if (i === w - 1) for (let y = DOOR_SPRING; y <= DOOR_B; y += 7) put(x, y, 0.7 * dark, M_STONE);   // studs at the meeting edge
    }
    if (open < 0.5) { const rx = cx + side * 4 - (side > 0 ? 1 : 0), ry = DOOR_B - 30; put(rx, ry - 1, 0.8, M_STONE); put(rx - 1, ry, 0.6, M_STONE); put(rx + 1, ry, 0.5, M_STONE); put(rx, ry + 1, 0.4, M_STONE); }   // the ring pulls
  }
  // the sill: a stone step in front of it
  for (let x = cx - DOOR_HW - 8; x <= cx + DOOR_HW + 8; x++) { put(x, DOOR_B, 0.66, M_STONE); put(x, DOOR_B + 1, 0.36, M_STONE); put(x, DOOR_B + 2, 0.2, M_STONE); }
  // a candle on an iron bracket each side
  [[cx - DOOR_HW - 13, DOOR_SPRING - 4], [cx + DOOR_HW + 13, DOOR_SPRING - 4]].forEach(([bx, by], n) => {
    line(bx - 2, by + 4, bx + 2, by + 4, 0.62, M_STONE); line(bx, by + 4, bx, by + 7, 0.4, M_STONE); put(bx, by + 8, 0.3, M_STONE);
    rect(bx - 1, by - 2, 3, 6, (x) => (x === bx - 1 ? 0.96 : x === bx ? 0.84 : 0.7), M_UMBER);
    for (const [dx, dy] of [[-2, 4], [2, 4], [2, 5], [-2, 5], [2, 6]]) put(bx + dx, by + dy, 0.86, M_UMBER);   // wax run down the cup
    flame(bx, by - 3, t, 80 + n, M_LOOT, 4);
    lights.push({ x: bx, y: by - 5, r: 58, i: 1.0 * (0.9 + 0.1 * hash(Math.floor(t * 10), n, 49)), c: WARM });
  });
}

// ---- the way in (#210, #211): every floor starts at a door on the left, the mirror of its exit: the wall runs off
// the left edge, its free edge turning toward the vanishing point on the right. Floors from below: the interior door,
// the stair the party came down behind it. Floor 1 from town: the cathedral's great door, taller and wider, the
// rainy night of Ravenhold behind it, cold light spilling in until it booms shut.
const ENTRY_G = { small: { HW: DOOR_HW, SPRING: DOOR_SPRING, R: DOOR_R }, big: { HW: 25, SPRING: 122, R: 50 } };
function archIn(x, y, cx, hw, R, G) {   // inside a pointed arch of half-width hw whose arcs (radius R) spring from G's springing points
  const d = x + 0.5 - cx;
  if (Math.abs(d) > hw || y > DOOR_B) return false;
  if (y >= G.SPRING) return true;
  const c = d < 0 ? cx + G.HW : cx - G.HW, q = R * R - (x + 0.5 - c) ** 2;
  return q > 0 && y + 0.5 >= G.SPRING - Math.sqrt(q);
}
function entryForeOff(cam, e) {   // the foreground's pillars never stand over the way in: eased off it, back as the door goes
  const nat = Math.round(cam * 1.45) - 40, nat0 = Math.round(e.cam0 * 1.45) - 40;
  let D = 0;
  for (const c of forePillarsAt(nat0)) if (c > -30 && c < e.x0 + 90) D = Math.max(D, (e.x0 + 110) - c);
  const k = clamp((e.x - e.gone) / Math.max(1, e.x0 - e.gone));
  return nat - Math.round(D * k * k * (3 - 2 * k));
}
function floorEntry(cx, open, big, t, lights) {
  const G = big ? ENTRY_G.big : ENTRY_G.small, HW = G.HW, R = G.R;
  MAT = M_STONE; EMI = 0; TAG = 0;
  const x1 = cx + HW + (big ? 18 : 14), tau = 0.05, xs = x1 + (CX - x1) * tau;   // the wall's free edge, its side face turning toward the vanishing point
  poly([[x1, 0], [x1, DOOR_B], [xs, DOOR_B + (VPY - DOOR_B) * tau], [xs, VPY * tau]], (x, y) => 0.16 + 0.08 * clamp((xs - x) / Math.max(1, xs - x1)) - ((y + 3) % 9 === 0 ? 0.06 : 0), M_STONE);
  for (let y = 0; y <= DOOR_B; y++) for (let x = -1; x <= x1; x++) {   // the front face: ashlar, staggered, each block its own tone
    const row = Math.floor((y + 3) / 9), bx = Math.floor((x1 - x + (row % 2) * 8) / 16), jy = (y + 3) % 9 === 0, jx = (x1 - x + (row % 2) * 8) % 16 === 0;
    const lit = 0.06 * clamp(1 - (x1 - x) / 60) - 0.1 * clamp(1 - (y - 40) / 80);
    put(x, y, jy || jx ? 0.12 : 0.24 + 0.09 * hash(bx, row, 61) + lit - (hash(x, y, 63) > 0.93 ? 0.05 : 0), M_STONE);
  }
  for (let y = 0; y <= DOOR_B; y++) put(x1, y, 0.56, M_STONE);   // the arris catching the light
  // the archivolt; the great door has a second, outer order of voussoirs
  for (const [w, hw0] of big ? [[5, HW], [6, HW + 5]] : [[5, HW]]) for (let y = G.SPRING - R - w - hw0 + HW - 8; y <= DOOR_B; y++) for (let x = cx - hw0 - w - 1; x <= cx + hw0 + w + 1; x++) {
    if (!archIn(x, y, cx, hw0 + w, R + (hw0 - HW) + w, G) || archIn(x, y, cx, hw0, R + (hw0 - HW), G)) continue;
    let joint;
    if (y >= G.SPRING) joint = (y - G.SPRING) % 10 === 0;
    else { const c = x + 0.5 < cx ? cx + HW : cx - HW, an = Math.atan2(y + 0.5 - G.SPRING, x + 0.5 - c); joint = Math.abs(((an * 6) % 1 + 1) % 1 - 0.5) > 0.44; }
    const l = clamp(1 - (cx + hw0 + w - x) / 44) * 0.16 + clamp((DOOR_B - y) / 90) * 0.06 - (hw0 > HW ? 0.08 : 0);
    put(x, y, joint ? 0.2 : 0.46 + l, M_STONE);
  }
  brokenHalo(cx + 0.5, G.SPRING - R + 1.5 - (big ? 6 : 0), big ? 6 : 4, 0.96, M_UMBER, t, { spark: true });   // the keystone
  // behind it: the stair they came down, or the cathedral's porch in the rain
  if (big) {
    for (let y = G.SPRING - R; y <= DOOR_B; y++) for (let x = cx - HW; x <= cx + HW; x++) {
      if (!archIn(x, y, cx, HW, R, G)) continue;
      let v = 0.12 + 0.2 * clamp((y - (G.SPRING - R)) / 70), m = M_DUSK;   // the night sky, paler toward the roofs
      const roof = 150 + Math.round(6 * Math.sin(x * 0.7) + 4 * hash(x >> 2, 0, 65));
      if (y > roof) { v = 0.06; m = M_STONE; if (hash(x >> 1, y >> 2, 66) > 0.84 && y < 170) { v = 0.8; m = M_LOOT; } }   // the town's roofs, a lit window or two
      if (y > 174) { v = 0.18 + 0.16 * ((x + y) % 5 === 0 ? 1 : 0) + 0.06 * Math.sin(x * 0.9 + t * 2); m = M_STONE; if ((y - 174) % 6 === 0) v = 0.08; }   // the wet steps outside, shining
      put(x, y, v * (0.35 + 0.65 * open), m, y > roof && m === M_LOOT ? 1 : 0);
    }
    for (let k = 0; k < 26; k++) {   // the rain, falling past the door
      const rx = cx - HW + ((hash(k, 1, 67) * 2 * HW + t * 14 * (k % 3 + 1)) % (2 * HW)), ry = (G.SPRING - R) + ((hash(k, 2, 68) * 120 + t * 160) % 120);
      for (let j = 0; j < 4; j++) { const X = Math.round(rx - j * 0.4), Y = Math.round(ry + j); if (archIn(X, Y, cx, HW, R, G)) put(X, Y, 0.62 * open, M_STONE, 0); }
    }
    if (open > 0) lights.push({ x: cx + 8, y: DOOR_B - 30, r: 110, i: 0.9 * open, c: COLD });   // the night's cold light, spilling in
  } else {
    for (let y = G.SPRING - R; y <= DOOR_B; y++) for (let x = cx - HW; x <= cx + HW; x++) if (archIn(x, y, cx, HW, R, G)) put(x, y, 0.02 + 0.12 * open * clamp((y - 150) / 40) ** 2, M_STONE);
    for (let k = 0; k < 6; k++) {   // the stair they came down, going up into the dark
      const y = DOOR_B - 2 - k * 5, xb = cx + HW - 2 - k * 2;
      line(cx - HW + 1, y, xb, y, (0.5 - k * 0.08) * (0.25 + 0.75 * open), M_STONE); line(cx - HW + 1, y + 1, xb, y + 1, 0.06, M_STONE);
    }
    if (open > 0) lights.push({ x: cx, y: DOOR_B - 4, r: 34, i: 0.45 * open, c: COLD });
  }
  // the leaves: iron-bound planks, swung back against the reveals while open (narrower and darker as they turn)
  const w = Math.max(2, Math.round(HW * (1 - 0.86 * open))), dark = 1 - 0.38 * open, straps = big ? [DOOR_B - 10, DOOR_B - 30, DOOR_B - 50, DOOR_B - 70] : [DOOR_B - 9, DOOR_B - 24, DOOR_B - 39];
  for (const side of [-1, 1]) {
    for (let i = 0; i < w; i++) {
      const x = side < 0 ? cx - HW + i : cx + HW - 1 - i, u = i / Math.max(1, w - 1), plank = Math.floor(u * (big ? 5 : 4)) !== Math.floor(((i + 1) / Math.max(1, w - 1)) * (big ? 5 : 4)) && i < w - 1;
      for (let y = G.SPRING - R; y <= DOOR_B; y++) {
        if (!archIn(x, y, cx, HW, R, G)) continue;
        const sOn = straps.find((s0) => y >= s0 && y < s0 + 3);
        let v = plank ? 0.18 : 0.3 + 0.08 * hash(Math.floor(u * 5), side, 69) - (hash(x, y, 70) > 0.9 ? 0.05 : 0);
        if (sOn != null) v = y === sOn ? 0.7 : 0.34;
        put(x, y, v * dark, sOn != null ? M_STONE : M_UMBER);
      }
      if (i === w - 1) for (let y = G.SPRING; y <= DOOR_B; y += 7) put(x, y, 0.7 * dark, M_STONE);
    }
    if (open < 0.5) { const rx = cx + side * (big ? 6 : 4) - (side > 0 ? 1 : 0), ry = DOOR_B - (big ? 40 : 30); put(rx, ry - 1, 0.8, M_STONE); put(rx - 1, ry, 0.6, M_STONE); put(rx + 1, ry, 0.5, M_STONE); put(rx, ry + 1, 0.4, M_STONE); }
  }
  for (let x = cx - HW - 8; x <= cx + HW + 8; x++) { put(x, DOOR_B, 0.66, M_STONE); put(x, DOOR_B + 1, 0.36, M_STONE); put(x, DOOR_B + 2, 0.2, M_STONE); }   // the sill
  // a candle on its bracket on the free side (the other is off the edge)
  const bx = cx + HW + (big ? 11 : 9), by = G.SPRING - 4;
  line(bx - 2, by + 4, bx + 2, by + 4, 0.62, M_STONE); line(bx, by + 4, bx, by + 7, 0.4, M_STONE); put(bx, by + 8, 0.3, M_STONE);
  rect(bx - 1, by - 2, 3, 6, (x) => (x === bx - 1 ? 0.96 : x === bx ? 0.84 : 0.7), M_UMBER);
  flame(bx, by - 3, t, 83, M_LOOT, 4);
  lights.push({ x: bx, y: by - 5, r: 58, i: 1.0 * (0.9 + 0.1 * hash(Math.floor(t * 10), 3, 71)), c: WARM });
}

// The loot goblin (#245): he runs the back lane (y 190), drawn behind the party and dimmed like a back-lane enemy. His gold,
// his eyes, the halo's spark and his candle are emissive, so they stay bright: you spot him by the glint of gold.
function goblinBehind(F, g, t, lights) {
  const gx = Math.round(g.x), gy = LANE.back;
  TAG = 9; lootGoblin(gx, gy, t, { lights, warm: WARM, speed: g.speed, walk: g.walk, caught: g.caught, catchSec: g.catchSec, flee: g.flee, pxs: g.pxs, floor: g.floor }); TAG = 0;
  for (let i = 0; i < W * H; i++) if (F.T[i] === 9) { F.G[i] *= 0.8; if (F.E[i] === 0) F.V[i] *= 0.9; }   // dimmed like a back-lane enemy (V x 0.9), the glow at x 0.8 not 0.62: he must still read in the dark of the far corridor
  if (g.caught != null && g.caught < 0.12) {   // grabbed: two frames of a flash in gold-white, no crimson (a critter, not an enemy)
    for (let i = 0; i < W * H; i++) if (F.T[i] === 9) { F.V[i] = 0.98; F.M[i] = F.E[i] || ((i + ((i / W) | 0)) & 1) ? M_LOOT : M_STONE; F.G[i] = Math.min(1, F.G[i] + 0.4); }
  }
  const fade = g.caught == null ? 0 : clamp((g.caught - (g.catchSec - 0.3)) / 0.3);   // he dithers out over the last 0.3 s, like heroes stepping through the door
  if (fade > 0) for (let i = 0; i < W * H; i++) if (F.T[i] === 9 && fade > BAYER8[(((i / W | 0) & 7) << 3) | ((i % W) & 7)]) { F.V[i] = 0; F.M[i] = 0; F.E[i] = 0; F.T[i] = 0; F.A[i] = 0; }
}
// a drop leaving a goblin's sack (#245): a spark in its rarity's colour, from the tear in an arc to its spot; the pillar comes up as it lands
function spillFly(F, it, t, lights) {
  const k = it.air.k; if (k < 0) return;
  const [mat, kk] = LOOT_MAT[it.r] || LOOT_MAT.common, [tx, ty] = GOBLIN_TEAR, lc = mat === M_LOOT ? WARM : mat === M_MAGIC ? [1.1, 0.85, 1.5] : mat === M_MOSS ? [0.85, 1.2, 0.9] : COLD;
  const at = (q) => [tx + (it.x - tx) * q, ty + (it.y - ty) * q - Math.sin(q * Math.PI) * 24];
  for (let j = 3; j >= 0; j--) { const [x, y] = at(Math.max(0, k - j * 0.07)); if (j === 0) rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, 1, mat, 1); else put(Math.round(x), Math.round(y), 0.9 - j * 0.2, mat, 1); }
  const [lx, ly] = at(k); lights.push({ x: Math.round(lx), y: Math.round(ly), r: 22, i: 0.5 * kk, c: lc });
}

// an Ascendant drop (E1, #534): a beam from the stone to the top of the battle area, white at its core, ice at its sides, thinning out
// upward; glints and motes drift round it; the thing itself is a small sealed box, void in a white rim (the Reliquary).
// Drawn unlit and past the vignette (E 2), or its top would sink into the dark ceiling.
const ICE_L = [0.78, 1.0, 1.3];
function ascOnFloor(F, it, t, lights) {
  const IX = Math.round(it.x), IY = it.y, kd = 1 - (it.dim || 0), grow = clamp((it.age ?? 9) / 0.5), top = Math.round((IY - 3) * (1 - grow)), pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
  for (let y = IY - 4; y <= IY + 4; y++) for (let x = IX - 20; x <= IX + 20; x++) {   // its light on the stone
    const d = ((x - IX) / 20) ** 2 + ((y - IY) / 4) ** 2; if (d >= 1 || x < 0 || x >= W || y < 0 || y >= H) continue;
    const i2 = y * W + x; if (F.T[i2]) continue;
    const a = (1 - d) * (0.85 + 0.15 * pulse) * kd; if (a > BAYER8[((y & 7) << 3) | (x & 7)]) put(x, y, d < 0.25 ? 1 : 0.82, M_ASC, 2);
  }
  for (let y = IY - 3; y >= Math.max(0, top); y--) {
    const h = (IY - 3 - y) / (IY - 3), a = (1 - h * 0.55) * kd, wob = Math.sin(y * 0.22 - t * 4), hw = 4 + (h < 0.12 ? 1 : 0);
    for (let dx = -hw - 2; dx <= hw + 2; dx++) {
      const x = IX + dx, ad = Math.abs(dx + 0.25 * wob), th = BAYER8[((y & 7) << 3) | (x & 7)];
      const dens = ad < 2.2 ? a * 1.5 : ad < 4 ? a * 1.05 : a * 0.5 * (1 - (ad - 4) / 3);
      if (dens > th) put(x, y, ad < 2.2 ? 1 : ad < 3.4 ? (th < 0.5 ? 1 : 0.82) : 0.82, M_ASC, 2);
    }
  }
  for (let k = 0; k < 26; k++) {   // motes rising, a few glints among them
    const sp = 5 + 9 * hash(k, 1, 71), q = ((t * sp / 60 + hash(k, 2, 71)) % 1), x = Math.round(IX + (hash(k, 3, 71) - 0.5) * 70 + 4 * Math.sin(t * 0.8 + k)), y = Math.round(IY - 8 - q * 120);
    if (Math.sin(q * Math.PI) * kd * grow < 0.35 + 0.3 * hash(k, 4, 71)) continue;
    put(x, y, k & 1 ? 1 : 0.82, M_ASC, 2);
    if (k % 6 === 0) { const r = Math.sin(t * 3 + k) > 0.3 ? 2 : 1; for (let j = 1; j <= r; j++) for (const [dx, dy] of [[j, 0], [-j, 0], [0, j], [0, -j]]) put(x + dx, y + dy, j === 1 ? 1 : 0.82, M_ASC, 2); }
  }
  rect(IX - 5, IY - 5, 11, 7, 1, M_ASC, 2); rect(IX - 4, IY - 4, 9, 5, 0, M_ASC, 2); rect(IX - 4, IY - 4, 9, 1, 0.82, M_ASC, 2); put(IX, IY - 2, 0.82 + 0.18 * pulse, M_ASC, 2);
  lights.push({ beam: true, x: IX, y: 0, x1: IX, y1: IY - 3, w: 16, i: (0.24 + 0.06 * pulse) * kd * grow, air: 0.02, c: ICE_L, r: 1 });
  lights.push({ x: IX, y: IY - 4, r: 70, i: (0.55 + 0.15 * pulse) * kd * grow, c: ICE_L });
}
function lootOnFloor(F, it, t, lights) {
  if (it.r === 'ascendant') { ascOnFloor(F, it, t, lights); return; }
  const IX = Math.round(it.x), IY = it.y, [mat, k] = LOOT_MAT[it.r] || LOOT_MAT.common, pulse = 0.5 + 0.5 * Math.sin(t * 3 + IX);
  const big = it.r === 'epic' || it.r === 'legendary' || it.r === 'rare';
  const [ph, pw] = LOOT_PILLAR[it.r] || LOOT_PILLAR.common;
  for (let y = IY - 4; y <= IY + 4; y++) for (let x = IX - 13; x <= IX + 13; x++) {
    const d = ((x - IX) / 13) ** 2 + ((y - IY) / 3.6) ** 2; if (d >= 1 || x < 0 || x >= W || y < 0 || y >= H) continue;
    const i2 = y * W + x; if (F.T[i2]) continue;
    F.X[i2] += 0.28 * k * (1 - d) ** 1.2 * (0.82 + 0.18 * pulse); if (d < 0.8) F.M[i2] = mixMat(x, y, F.M[i2], mat, Math.min(1, (0.8 - d) / 0.5));
  }
  // held at the edge (#189): the pillar flickers, faster as its time drains, and breaks up in the last seconds
  const hd = it.hold, fl = hd ? (Math.sin(t * Math.PI * 2 * (2 + 10 * (1 - hd.k))) > -0.2 ? 1 : 0.55) : 1;
  const brk = hd && hd.left < hd.brk ? 1 - hd.left / hd.brk : 0, bseed = Math.floor(t * 14);
  // the pillar as dense as a rare's for every drop: a common one must read in the debris; held, denser still (it stands
  // in the last hero's legs) and the flicker in its brightness
  const kp = (hd ? 1.25 : Math.max(k, 0.9)) * (1 - (it.dim || 0)), vk = hd ? (fl < 1 ? 0.7 : 1.05) : 1;   // dim: the party has fallen, the pillar fades (#234)
  const gap = (x, y) => brk > 0 && hash(x >> 1, y >> 2, bseed) < brk * 0.6;
  for (let y = IY - 3; y >= IY - 3 - ph; y--) {
    const a = (1 - Math.max(0, IY - 3 - y - LOOT_PILLAR_FULL) / (ph - LOOT_PILLAR_FULL)) ** 1.1, wob = 0.5 + 0.5 * Math.sin(y * 0.35 - t * 5);
    if (a * (1.1 + 0.3 * wob) * kp > BAYER8[((y & 7) << 3) | (IX & 7)] && !gap(IX, y)) put(IX, y, Math.min(1, (0.66 + 0.32 * a) * vk), mat, 1);
    for (let sc = 1; sc <= pw; sc++) for (const sd of [-sc, sc]) if (a * (sc === 1 ? 0.7 : 0.36) * kp > BAYER8[((y & 7) << 3) | ((IX + sd) & 7)] && !gap(IX + sd, y)) put(IX + sd, y, ((sc === 1 ? 0.5 : 0.42) + 0.3 * a) * vk, mat, 1);
  }
  const lc = mat === M_LOOT ? WARM : mat === M_MAGIC ? [1.1, 0.85, 1.5] : mat === M_MOSS ? [0.85, 1.2, 0.9] : COLD;
  if (big && kp > 0) lights.push({ beam: true, x: IX, y: IY - 3 - ph, x1: IX, y1: IY - 3, w: 4 + pw * 2, i: (0.16 + 0.06 * pulse) * k * fl * (1 - 0.6 * brk) * (1 - (it.dim || 0)), air: 0.03, c: lc, r: 1 });
  // the item: a little bundle in its material, a glint on top
  rect(IX - 3, IY - 2, 7, 3, 0.55, mat, 1); rect(IX - 2, IY - 3, 5, 1, 0.8, mat, 1); if (pulse > 0.7) put(IX, IY - 4, 1, mat, 1);
  lights.push({ x: IX, y: IY - 3, r: it.r === 'legendary' ? 46 : it.r === 'epic' ? 40 : big ? 34 : 22, i: (0.35 + 0.15 * pulse) * k * fl * (1 - 0.8 * (it.dim || 0)), c: lc });
}
// a drop gone (#189): a common's pillar gutters out at the edge (no sound); a held one's light dies and the item sinks
// into the stone. g.k: 0 to 1 of it
function lootGoneFx(F, g, t, lights) {
  const IX = Math.round(g.x), IY = g.y, [mat, k] = LOOT_MAT[g.r] || LOOT_MAT.common, [ph] = LOOT_PILLAR[g.r] || LOOT_PILLAR.common, f = 1 - g.k;
  const lc = mat === M_LOOT ? WARM : mat === M_MAGIC ? [1.1, 0.85, 1.5] : mat === M_MOSS ? [0.85, 1.2, 0.9] : COLD;
  if (g.kind === 'gutter') {   // the pillar shrinks down into its pool, sputtering
    const top = Math.round(ph * f * f), on = Math.sin(t * 40 + IX) > 0.3 - f;
    for (let y = IY - 3; y >= IY - 3 - top; y--) if (on && f * 0.9 > BAYER8[((y & 7) << 3) | (IX & 7)]) put(IX, y, 0.5 + 0.3 * f, mat, 1);
    if (f > 0.4) { rect(IX - 3, IY - 2, 7, 3, 0.45 * f, mat, 1); }
    lights.push({ x: IX, y: IY - 3, r: 18, i: 0.3 * f * k, c: lc });
    return;
  }
  // sink: the light snuffs in the first third, the bundle goes down into the stone, a ring of dust
  const lf = clamp(1 - g.k * 3), dy = Math.round(clamp(g.k * 1.6) * 4);
  for (let y = IY - 3; y >= IY - 3 - ph * lf; y--) if (lf * 0.8 > BAYER8[((y & 7) << 3) | (IX & 7)]) put(IX, y, 0.4 + 0.3 * lf, mat, 1);
  for (let j = 0; j < 3 - dy; j++) rect(IX - 3 + (j === 0 ? 1 : 0), IY - 2 + dy + j, j === 0 ? 5 : 7, 1, 0.35 + 0.2 * f, mat, 1);
  if (g.k > 0.25 && g.k < 0.8) for (let a = 0; a < 10; a++) { const r = 4 + (g.k - 0.25) * 22, x = Math.round(IX + Math.cos(a * 0.63) * r), y = Math.round(IY + Math.sin(a * 0.63) * r * 0.25); if (hash(a, 3, 91) > g.k) put(x, y, 0.3, M_STONE, 0); }
  lights.push({ x: IX, y: IY - 3, r: 30, i: 0.5 * lf * k, c: lc });
}
// ---- loot flying to the bag (#189): it lifts with a squash, arcs to the bag's next slot (or the Souls counter) with a
// trail of its rarity's sparks, more the rarer. Drawn by the battle area and by the side panel, each its own part
// (ox: the canvas's left edge in game px). Indexed pixels over everything.
const FLIGHT_COL = { common: ['u6', 'moon'], uncommon: ['g6', 'g5'], rare: ['s6', 's5'], epic: ['arcane', 'pale'], legendary: ['gold', 'copper'], ascendant: ['ascW', 'ascI'] };
const FLIGHT_SPARKS = { common: 3, uncommon: 5, rare: 9, epic: 14, legendary: 22, ascendant: 30 };
const flightTo = (f) => f.to || [BA_W + 8 + measure(f.gold, 'tiny') + measure(' · ', 'tiny') + 3, H - 6];   // the Souls counter
function flightAt(f, u) {   // the arc: from above the drop to the slot, the control point high between them
  const sx = f.x0, sy = f.y0 - 14, [tx, ty] = flightTo(f), cx = (sx + tx) / 2, cy = Math.min(sy, ty) - 46, v = 1 - u;
  return [v * v * sx + 2 * v * u * cx + u * u * tx, v * v * sy + 2 * v * u * cy + u * u * ty];
}
function lootFlights(list, ox, t) {
  for (const f of list || []) {
    const [c1, c2] = (FLIGHT_COL[f.r] || FLIGHT_COL.common).map((k) => P[k]), X = (x) => Math.round(x) - ox;
    if (f.k < f.lift) {   // the lift: squashed on the stone, then stretched as it leaves it
      const q = f.k / f.lift, w = q < 0.4 ? 9 : 5, h = q < 0.4 ? 2 : 5, y = Math.round(f.y0 - 2 - (q < 0.4 ? 0 : (q - 0.4) / 0.6 * 12));
      rectI(X(f.x0 - (w >> 1)), y - h + 1, w, h, c1); rectI(X(f.x0 - (w >> 1)), y - h + 1, w, 1, c2);
      continue;
    }
    const u = (f.k - f.lift) / (1 - f.lift), e = u * u * (3 - 2 * u);   // ease in and out
    const n = FLIGHT_SPARKS[f.r] || 3, big = f.r === 'epic' || f.r === 'legendary' || f.r === 'ascendant';
    for (let i = 1; i <= n; i++) {   // the trail: sparks shed along the arc, jittered, drifting down as they fade
      const ub = e - i * 0.022; if (ub <= 0) break;
      const [px, py] = flightAt(f, ub), j = hash(i, f.seed, Math.floor(t * 20)), age = i / (n + 1);
      const x = Math.round(px + (hash(i, f.seed, 7) - 0.5) * (4 + 8 * age)), y = Math.round(py + (j - 0.5) * 4 + age * 9);
      const col = j > 0.72 ? c2 : c1;
      if (age < 0.35 || (big && age < 0.6)) { putI(X(x), y, col); putI(X(x) + 1, y, col); putI(X(x), y + 1, col); putI(X(x) + 1, y + 1, col); }   // fresh: 2 px
      else if (1 - age > BAYER8[((y & 7) << 3) | (x & 7)] * 0.8) putI(X(x), y, col);
      if (big && i % 3 === 0 && age < 0.7) { putI(X(x) - 1, y - 2, P.pale); putI(X(x) + 2, y + 2, P.pale); }   // a glint
    }
    const [px, py] = flightAt(f, e);
    icon(f.icon, X(px) - 6, Math.round(py) - 6);
    if (f.r !== 'common') { putI(X(px) - 7, Math.round(py), c1); putI(X(px) + 7, Math.round(py), c1); }
  }
}

// ---- gold on the floor (#219; Diablo 1's): a pile of coins where an enemy fell, in three looks by its amount (a few
// coins, a heap, a hoard), bright in the dark with a coin catching the light now and then; taken, its coins jump off
// the stone and fly into the gold counter in a stream, spinning, sparks of light among them.
const GOLD_W = [7, 13, 21], GOLD_H = [2, 5, 8];
function goldPile(F, p, t, lights) {
  const IX = Math.round(p.x), IY = p.y, tier = p.tier, w = GOLD_W[tier], h = GOLD_H[tier], sd = p.id * 7;
  mulEllipse(IX, IY + 1, w / 2 + 2, 2, 0.55);   // its shadow on the stone
  if (tier === 0) {   // a few coins lying flat, one on its edge
    for (const [dx, dy] of [[-3, 0], [0, -1], [2, 0], [-1, 1]]) { put(IX + dx, IY + dy, 0.95, M_LOOT, 1); put(IX + dx + 1, IY + dy, 0.7, M_LOOT, 1); }
    put(IX + 4, IY - 2, 1, M_LOOT, 1); put(IX + 4, IY - 1, 0.7, M_LOOT, 1);
  } else {
    for (let j = 0; j < h; j++) {   // the mound, row by row from the stone up: coins edge on, the light catching their rims
      const half = Math.round((w / 2) * (1 - (j / h) ** 1.6));
      for (let i = -half; i <= half; i++) {
        const r = hash(i + 40, j, sd), edge = (i + j * 2 + sd) % 3 === 0;
        put(IX + i, IY - j, Math.min(1, (edge ? 0.55 : 0.8 + 0.2 * r) * (0.86 + 0.14 * (j / h)) + (i < 0 ? 0.06 : 0)), M_LOOT, 1);
      }
    }
    for (let k = 0; k < tier * 4; k++) { const dx = Math.round((hash(k, 3, sd) - 0.5) * (w + 8)), dy = Math.round(hash(k, 4, sd) * 2); put(IX + dx, IY + dy, 0.92, M_LOOT, 1); put(IX + dx + 1, IY + dy, 0.65, M_LOOT, 1); }   // coins spilled round it
  }
  const tw = Math.floor(t * 2.6 + hash(sd, 1, 5) * 4), on = hash(tw, sd, 9) > 0.55, k = t * 2.6 % 1;   // a coin catching the light
  if (on && k < 0.5) {
    const gx = IX + Math.round((hash(tw, sd, 11) - 0.5) * (w - 2)), gy = IY - Math.round(hash(tw, sd, 13) * (h - 1)) - 1, b = 1 - Math.abs(k - 0.25) * 4;
    put(gx, gy, 1, M_LOOT, 1); if (b > 0.4) { put(gx - 1, gy, 0.9, M_LOOT, 1); put(gx + 1, gy, 0.9, M_LOOT, 1); put(gx, gy - 1, 0.9, M_LOOT, 1); }
  }
  lights.push({ x: IX, y: IY - 2, r: [16, 22, 30][tier], i: [0.32, 0.45, 0.62][tier], c: WARM });
}
// the click areas (generous, as the loot's), each pile's amount on hover; added before the loot's, so a drop's pillar
// over a pile wins
function goldOverlay(vm) {
  for (const p of vm.goldPiles || []) {
    const G = [10, 12, 15][p.tier], y0 = p.y - 20 - GOLD_H[p.tier];
    liveHit(Math.round(p.x - G), y0, 2 * G, BAR_Y - y0, 'goldTake', p.id, '');
  }
}
function goldLabels(vm) {
  for (const p of vm.goldPiles || []) if (vm.goldHov === p.id) {
    const tw = measure(p.name, 'tiny');
    text(p.name, clamp(Math.round(p.x), tw / 2 + 2, W - tw / 2 - 2), p.y - 12 - GOLD_H[p.tier], 'tiny', P.gold, { align: 'c', outline: P.void });
  }
}
const goldTo = (f) => [BA_W + 8 + measure(f.gold, 'tiny') / 2, H - 6];   // the gold counter (footerMoney), in game px
function goldFlightAt(f, u, lane) {   // the arc to the counter; each coin on its own lane a little apart
  const sx = f.x0 + lane * 3, sy = f.y0 - 10, [tx, ty] = goldTo(f), cx = (sx + tx) / 2 + lane * 6, cy = Math.min(sy, ty) - 40 - lane * 4, v = 1 - u;
  return [v * v * sx + 2 * v * u * cx + u * u * tx, v * v * sy + 2 * v * u * cy + u * u * ty];
}
function goldFlights(list, ox, t) {
  const X = (x) => Math.round(x) - ox, coin = (x, y, ph) => {   // a coin spinning: face on, edge on, face on
    const s = Math.floor(ph * 4) % 4, wv = s === 0 || s === 2 ? 3 : s === 1 ? 2 : 1;
    rectI(X(x) - (wv >> 1), y - 1, wv, 3, P.gold); if (wv === 3) { putI(X(x) - 1, y - 1, P.pale); putI(X(x) + 1, y + 1, P.copper); } else putI(X(x), y - 1, P.pale);
  };
  for (const f of list || []) {
    const n = [4, 8, 14][f.tier] || 4;
    for (let i = 0; i < n; i++) {
      const lag = i * (0.4 / n), k = clamp((f.k - lag) / (1 - lag)), lane = (hash(i, f.seed, 3) - 0.5) * 2;   // a stream: each coin a beat after the last
      if (k <= 0) { coin(f.x0 + lane * 4, Math.round(f.y0 - 1), 0); continue; }   // still on the stone
      if (k < f.lift * 1.5) { const q = k / (f.lift * 1.5); coin(f.x0 + lane * 4, Math.round(f.y0 - 2 - q * 10 - hash(i, f.seed, 5) * 4 * q), t * 6 + i); continue; }   // the jump off the stone
      const u = (k - f.lift * 1.5) / (1 - f.lift * 1.5), e = u * u * (3 - 2 * u);
      if (u >= 1) continue;
      const [px, py] = goldFlightAt(f, e, lane);
      coin(px, Math.round(py), t * 7 + i * 0.37);
      if (hash(i, f.seed, Math.floor(t * 18)) > 0.7) { const gx = X(px) + (hash(i, 9, Math.floor(t * 18)) > 0.5 ? 2 : -2), gy = Math.round(py) + 2; putI(gx, gy, P.pale); }   // a spark of light behind it
    }
  }
}

// ---- every action shows (docs/design/dungeon.md): slashes, claws, bolts, fire, frost, heals, rings. k: 0..1 of its life
function liveVfx(v, t, lights) {
  const { kind, x, y, x2, y2 } = v, k = clamp(v.k), f = 1 - k;
  const own = { fire: fireFx, frost: frostFx, bash: bashFx, backstab: backstabFx, stab1: stab1Fx, stab2: stab2Fx, exec: execFx, heal: healFx, taunt: tauntFx, laststand: (v2, t2, l2) => tauntFx(v2, t2, l2, true), smoke: smokeFx, ward: wardFx }[kind];   // the skills' own (#193, skillfx.js)
  if (own) { own(v, t, lights); return; }
  const arc = (r, a0, a1, val, mat) => { for (let a = a0; a <= a1; a += 0.12) put(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.8), val, mat, 1); };
  if (kind === 'chain') { if (k < 0.95) chain(x2, 178, x, 178); return; }   // the Hook: the chain stays on the hooked hero while he is dragged
  if (kind === 'smoke') {   // Smoke Bomb: a grey cloud over the enemy lanes, thinning at the end
    const fade = clamp((1 - k) * 4);
    for (let j = 150; j < 206; j++) for (let i = 176; i < 316; i++) {
      const d = 0.5 + 0.5 * Math.sin(i * 0.11 + j * 0.07 + v.k * 9) * Math.sin(j * 0.13 - i * 0.05);
      if (d * fade * 0.55 > BAYER8[((j & 7) << 3) | (i & 7)]) put(i, j, 0.42 + 0.1 * d, M_DUSK, 1);
    }
    return;
  }
  if (kind === 'slash' || kind === 'bash' || kind === 'smite' || kind === 'claw') {
    const mat = kind === 'claw' ? M_DANGER : kind === 'smite' ? M_LOOT : kind === 'bash' ? M_UMBER : M_STONE;
    if (kind === 'claw') for (let n = -1; n <= 1; n++) line(x - 5 + n * 3, y - 6, x + 3 + n * 3, y + 6 - 12 * k * 0, 0.9 * f + 0.1, mat, 1);
    else { const R = kind === 'bash' ? 16 : 12; arc(R + 7 * k, -2.4 + k * 1.3, -0.3 + k * 1.7, 0.95 * f + 0.1, mat); arc(R + 1 + 7 * k, -2.3 + k * 1.3, -0.4 + k * 1.7, 0.85 * f + 0.1, mat); arc(R - 2 + 7 * k, -2.0 + k * 1.3, -0.6 + k * 1.7, 0.6 * f, mat); }   // #192: a wider, thicker swing
    if (kind === 'bash' && k < 0.6) { arc(26 * k + 5, 0, 6.28, 0.9 * (1 - k), M_UMBER); arc(26 * k + 6, 0, 6.28, 0.6 * (1 - k), M_UMBER); }   // the shockwave
    if (kind === 'smite' && k < 0.5) for (let yy = y - 40; yy < y; yy++) if ((1 - k * 2) * 1.2 > BAYER8[((yy & 7) << 3) | (x & 7)]) { put(x, yy, 0.95, M_LOOT, 1); put(x + 1, yy, 0.7, M_LOOT, 1); }   // a shaft of light
    lights.push({ x, y, r: kind === 'bash' ? 44 : 32, i: 0.8 * f, c: kind === 'smite' ? WARM : COLD });
  } else if (kind === 'bolt') {
    const n = 10; let px = x2, py = y2;
    for (let i = 1; i <= n; i++) { const q = i / n, nx = lerp(x2, x, q) + (i < n ? (hash(i, Math.floor(t * 20), 7) - 0.5) * 8 : 0), ny = lerp(y2, y, q) + (i < n ? (hash(i, Math.floor(t * 20), 8) - 0.5) * 6 : 0); line(px, py, nx, ny, 0.95 * f + 0.05, M_MAGIC, 1); px = nx; py = ny; }
    lights.push({ x, y, r: 40, i: 0.7 * f, c: [1.0, 0.85, 1.5] });
  } else if (kind === 'fire') {
    for (let n = 0; n < 64; n++) { const an = hash(n, 1, 3) * 6.28, d = k * (8 + hash(n, 2, 3) * 24), up = k * k * 22 * hash(n, 3, 3); put(Math.round(x + Math.cos(an) * d), Math.round(y + Math.sin(an) * d * 0.8 - up), 1 - k * 0.5, n % 4 ? M_UMBER : M_LOOT, 1); }   // #192: a bigger burst
    ellipse(x, y, 10 * f + 1, 9 * f + 1, 1, M_UMBER, 1); if (k < 0.3) ellipse(x, y, 5 * (1 - k / 0.3) + 1, 5 * (1 - k / 0.3) + 1, 1, M_LOOT, 1);
    for (let n = 0; n < 6; n++) { const fx = x - 12 + n * 5, h = Math.round((10 + 8 * hash(n, 7, 3)) * f); for (let yy = 0; yy < h; yy++) if ((1 - yy / h) * f * 1.3 > BAYER8[(((y - yy) & 7) << 3) | (fx & 7)]) put(fx + Math.round(Math.sin(yy * 0.5 + t * 14 + n) ), y - yy, 0.95, yy < h / 2 ? M_LOOT : M_UMBER, 1); }   // flames licking up
    lights.push({ x, y, r: 90 * (1 - k * 0.5), i: 1.5 * f, c: WARM });
  } else if (kind === 'frost') {
    for (let a = 0; a < 12; a++) { const an = a * 0.5236 + 0.2, r = 5 + 18 * Math.min(1, k * 2.2), r0 = a % 2 ? 2 : 5; line(x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.85, 0.95 * f + 0.1, M_STONE, 1); }   // #192: ice shards bursting
    if (k < 0.5) { const q = k / 0.5; ellipse(x, y, 7 * (1 - q) + 2, 7 * (1 - q) + 2, 1, M_STONE, 1); }
    for (let n = 0; n < 14; n++) { const an = hash(n, 4, 9) * 6.28, d = 6 + k * 22 * hash(n, 5, 9); put(Math.round(x + Math.cos(an) * d), Math.round(y + Math.sin(an) * d * 0.7 + k * k * 10), 0.95 * f + 0.05, M_STONE, 1); }
    lights.push({ x, y, r: 60, i: 1.0 * f, c: COLD });
  } else if (kind === 'heal') {
    for (let n = 0; n < 18; n++) { if (hash(n, Math.floor(t * 12), 2) < 0.25) continue; const px = Math.round(x - 11 + hash(n, 9, 1) * 22), py = Math.round(y + 10 - k * (18 + hash(n, 8, 1) * 22)); put(px, py, 1, M_MOSS, 1); put(px - 1, py, 0.7, M_MOSS, 1); put(px + 1, py, 0.7, M_MOSS, 1); put(px, py - 1, 0.7, M_MOSS, 1); put(px, py + 1, 0.7, M_MOSS, 1); }   // #192: more, and crosses
    if (k < 0.5) for (let yy = y - 34; yy < y + 14; yy++) for (const dx of [-1, 0, 1]) if ((1 - k * 2) * (dx ? 0.5 : 1) > BAYER8[((yy & 7) << 3) | ((x + dx) & 7)]) put(x + dx, yy, 0.9, M_MOSS, 1);   // a column of light
    lights.push({ x, y, r: 44, i: 0.8 * f, c: [0.85, 1.2, 0.9] });
  } else if (kind === 'ward' || kind === 'taunt') {
    const mat = kind === 'ward' ? M_LOOT : M_DANGER, r = kind === 'ward' ? 70 : 12 + 64 * k;
    for (const dr of kind === 'ward' ? [0] : [0, 3, 6]) for (let a = 0; a < 6.28; a += 0.04) { const px = Math.round(x + Math.cos(a) * (r - dr)), py = Math.round(y + Math.sin(a) * (r - dr) * (kind === 'ward' ? 0.18 : 0.35)); if (f * (dr ? 0.6 : 1) > BAYER8[((py & 7) << 3) | (px & 7)]) put(px, py, 0.9, mat, 1); }   // #192: Taunt a wide red shockwave
    if (kind === 'ward' && k < 0.6) for (let a = 0; a < 6.28; a += 0.09) { const px = Math.round(x + Math.cos(a) * 70), h = Math.round(30 * (1 - k / 0.6) * (0.6 + 0.4 * Math.sin(a * 3 + t * 8))); for (let yy = 0; yy < h; yy++) if ((1 - yy / h) * 0.8 > BAYER8[(((y - yy) & 7) << 3) | (px & 7)]) put(px, y - yy + Math.round(Math.sin(a) * 12), 0.85, M_LOOT, 1); }   // the barrier rising
    lights.push({ x, y, r: kind === 'taunt' ? 90 : 70, i: 0.8 * f, c: kind === 'ward' ? WARM : [1.4, 0.75, 0.75] });
  }
}

// ---- the hit feel (#192): every blow lands with a flash, a burst of rays and sparks and chips flying; a hero hit
// throws iron and blood; a cast flares the hero, rings the floor under him and lifts sparks; an ultimate is a pillar of
// light. Seeded per moment (the rules' count), drawn in the scene's materials and lights.
const JUICE_LC = { s6: [0.8, 1.0, 1.35], copper: [1.35, 0.85, 0.55], arcane: [1.1, 0.8, 1.55], g6: [0.85, 1.25, 0.9], moon: WARM };
const IMPACT_MAT = { slash: M_STONE, bash: M_UMBER, smite: M_LOOT, bolt: M_MAGIC, fire: M_UMBER, frost: M_STONE, claw: M_DANGER, backstab: M_DANGER, stab1: M_DANGER, stab2: M_DANGER };
function impactFx(j, lights) {
  const { x, y, k, power, seed } = j, hurt = j.kind === 'hurt', crit = j.kind === 'crit';
  const mat = hurt ? M_DANGER : IMPACT_MAT[j.fx] ?? M_STONE, core = j.fx === 'fire' ? M_LOOT : mat, X = Math.round(x), Y = Math.round(y);
  const s = 1 + 0.45 * (power - 1), age = j.age;
  if (age < 0.06) { ellipse(X, Y, 3 + 2.5 * s, 3 + 2 * s, 1, core, 1); }   // the flash where it lands
  else if (age < 0.12) ellipse(X, Y, 2 + 1.5 * s, 2 + 1.2 * s, 0.85, core, 1);
  if (k < 0.45) {   // rays bursting out
    const rays = crit ? 10 : hurt ? 5 : 7, q = k / 0.45, len = (5 + 7 * s) * (0.35 + 0.65 * q);
    for (let a = 0; a < rays; a++) {
      const an = (a / rays) * 6.283 + seed * 6.283 + hash(a, Math.floor(seed * 997), 5) * 0.5, r0 = len * 0.35 + 2;
      line(X + Math.cos(an) * r0, Y + Math.sin(an) * r0 * 0.8, X + Math.cos(an) * len, Y + Math.sin(an) * len * 0.8, 0.95 - 0.5 * q, a % 3 ? mat : core, 1);
    }
  }
  const nd = Math.round((hurt ? 6 : 8) * s);   // chips and sparks: thrown out, falling
  for (let i = 0; i < nd; i++) {
    const h1 = hash(i, Math.floor(seed * 1000), 11), h2 = hash(i, Math.floor(seed * 1000), 13), an = -2.6 + h1 * 2.4 + (hurt ? 3.14 : 0) * (h2 > 0.5 ? 0 : 1) * 0.3;
    const sp = (28 + 50 * h2) * s * (hurt ? 0.7 : 1), px = X + Math.cos(an) * sp * age * (hurt ? -1 : 1), py = Y + Math.sin(an) * sp * age + 140 * age * age;
    if (age < 0.12 + 0.3 * h2 && py < 210) { put(Math.round(px), Math.round(py), 1 - k * 0.6, i % 3 ? mat : core, 1); if (i % 2 === 0) put(Math.round(px) + 1, Math.round(py), 0.8 - k * 0.5, mat, 1); }
  }
  lights.push({ x: X, y: Y, r: 26 + 14 * s, i: (crit ? 1.4 : 1.0) * (1 - k) ** 2, c: hurt ? [1.4, 0.7, 0.6] : j.fx === 'fire' ? WARM : j.fx === 'bolt' ? [1.0, 0.85, 1.5] : j.fx === 'frost' ? COLD : [1.15, 1.05, 0.95] });
}
function castFx(c, lights) {
  const X = Math.round(c.x), Y = CHAR_Y, k = c.k, mat = c.idx === 'copper' ? M_UMBER : c.idx === 'arcane' ? M_MAGIC : c.idx === 'g6' ? M_MOSS : c.ult ? M_LOOT : M_STONE, lc = JUICE_LC[c.idx] || WARM;
  if (k < 0.5) {   // a ring on the floor under him, opening out
    const q = k / 0.5, r = 6 + (c.ult ? 34 : 22) * q;
    for (let a = 0; a < 6.283; a += 0.06) { const px = Math.round(X + Math.cos(a) * r), py = Math.round(Y + Math.sin(a) * r * 0.22); if ((1 - q) * 1.1 > BAYER8[((py & 7) << 3) | (px & 7)]) put(px, py, 0.95, mat, 1); }
  }
  const ns = c.ult ? 26 : 12;   // sparks rising round him
  for (let i = 0; i < ns; i++) {
    const h1 = hash(i, Math.floor(c.seed * 1000), 21), h2 = hash(i, Math.floor(c.seed * 1000), 23), a0 = h1 * 0.4;
    const q = (k - a0) / 0.6; if (q <= 0 || q >= 1) continue;
    put(Math.round(X - 12 + h2 * 24 + Math.sin(q * 6 + i) * 2), Math.round(Y - 4 - q * (30 + 30 * h1)), 1 - q * 0.6, mat, 1);
  }
  if (c.ult) ultFx(c, lights);   // an ultimate's own (#193, skillfx.js)
  lights.push({ x: X, y: Y - 10, r: c.ult ? 120 : 60, i: (c.ult ? 1.6 : 1.0) * (1 - k) ** 2, c: lc });
}

// ---- the battle area (dungeon walk, battle, curio, loot) from the game's state
// the "!" over an enemy that has just seen the party (#118, #120): crimson with a wine shade, the void outline, so it
// doesn't shout; over its PACK_ALERT_SEC (k 0 to 1) it hops up 3 px and settles, then is gone. cx its centre, by its foot
const SPOTTED = ['.vvvv.', 'vRRRWv', 'vRRRWv', 'vRRRWv', '.vRWv.', '.vRWv.', '.vRWv.', '..vv..', '.vvvv.', '.vRWv.', '.vRWv.', '.vvvv.'];
function spottedMark(cx, by, k) { sprite(Math.round(cx) - 3, by - SPOTTED.length - (k < 0.5 ? Math.round(Math.sin(k / 0.5 * Math.PI) * 3) : 0), SPOTTED); }
const LIVE_HERO = { knight: 0, rogue: 1, mage: 2, priest: 3 };
const LIVE_SEE = { k: 0, t: null }, SEE_RATE = 7;   // the front layer's see-through, 0 to 1, eased at SEE_RATE per second (#213)
const LIVE_IDX = { crimson: 'crimson', gold: 'gold', moon: 'moon', moss: 'g6', heal: 'g6', bone: 'u6', pale: 'pale', arcane: 'arcane', stone: 's6', dusk: 'd5', ascW: 'ascW', ascI: 'ascI' };
function liveBattleArea(ctx, vm, t) {
  LIVE_HITS = []; LIVE_VM = vm; STATUS_KEEP = []; CELL_T = t;
  setRes(BA_W, GS_H, BAR_Y); CX = 167;
  useTileset(vm.tileset || 'basement');   // the floor's look (#215): the cathedral's nave, its crypt, a boss's vault
  const F = buf('live', BA_W, GS_H); clearFrame(F); bind(F);
  // the front layer goes see-through in a fight, and while the party stands for loot or a curio (#214), smoothly
  const dt = LIVE_SEE.t == null ? 0 : Math.max(0, Math.min(0.1, t - LIVE_SEE.t)); LIVE_SEE.t = t;
  LIVE_SEE.k += ((vm.see ? 1 : 0) - LIVE_SEE.k) * Math.min(1, dt * SEE_RATE);
  // the party in marching order, from the front (right)
  PARTY.length = 0;
  for (const m of vm.party) PARTY.push({ id: m.id, x: m.x, ph: m.ph, hp: m.hp, lunge: m.lunge, swing: m.swing, shield: m.shield, walk: m.walk, dy: m.dy, dx: m.dx, lean: m.lean, b: m.b, hide: m.hide, pose: m.pose, down: m.down });
  const bs = (vm.party.find((m) => m.strike) || {}).strike || null;   // Backstab under way (#228)
  const battle = vm.mode === 'battle';
  const r = drawDungeon(F, t, {
    battle, live: { cam: vm.cam, walking: vm.walking }, cam: vm.cam, dark: vm.dark, foreSee: LIVE_SEE.k, foreOff: vm.door ? doorForeOff(vm.cam, vm.door) : vm.entry ? entryForeOff(vm.cam, vm.entry) : undefined,
    behind(F, t, lights) {
      if (vm.door) floorDoor(vm.door.x, vm.door.open, t, lights);   // the floor's door (#178): the corridor's end, behind everything on the floor
      if (vm.entry) floorEntry(vm.entry.x, vm.entry.open, vm.entry.big, t, lights);   // the way in (#210, #211): the corridor's start
      // the fallen (#154, corpses.js): on the floor, behind the party (they walk over them) and the living; the back
      // lane's dimmer, as the living (in drawCorpse)
      (vm.corpses || []).forEach((c, k) => drawCorpse(F, c, t, lights, 40 + (k % 60)));
      if (bs) bsStreak(bs, t);   // Backstab's shadow along the walk line, under everyone (#228)
      if (vm.curio && vm.curio.id && CURIO_DRAW[vm.curio.id]) {   // the v2 curios, drawn in code (#131, curios.js)
        const cx = vm.curio.x;
        mulEllipse(cx, CART_Y, 24, 3, 0.3);
        TAG = 8; drawCurio(vm.curio, cx, CART_Y, t, lights); TAG = 0;
      } else if (vm.curio && vm.curio.px) {   // the curio stands in the corridor, a row behind the party: ahead, then passed (#99)
        const [w, h] = pxSize(vm.curio.px, 3), cx = vm.curio.x;
        mulEllipse(cx, CART_Y, 20, 3, 0.3);
        TAG = 8; pxSprite(vm.curio.px, Math.round(cx - w / 2), CART_Y - h, 3); TAG = 0;
        lights.push({ x: cx - 10, y: CART_Y - 30, r: 80, i: vm.curio.passed ? 0.3 : 0.8, c: WARM });   // passed, its glow must not wash out the party walking in front of it
      }
      if (vm.goblin) goblinBehind(F, vm.goblin, t, lights);   // the loot goblin (#176, #245): in the back lane, after the corpses and the curio, so the party hides him where they overlap
    },
    enemies(F, t, lights) {
      AOJ.candles = []; AOJ.lamps = [];
      vm.enemies.forEach((e, n) => {
        if (e.dead) return;
        const fy = LANE[e.lane] || CHAR_Y, x = e.x - (e.lunge || 0), tt = t + (e.ph || 0);
        if (e.look ? !FOE_FLY[e.look] && e.look !== 'confessor' : !e.boss) mulEllipse(x, fy, e.boss ? 18 : 11, 3, 0.3);
        TAG = 11 + n;
        if (e.lean) { SHEAR = e.lean; SHEAR_FY = fy; }
        const bk = e.lane === 'back' ? vm.party.findIndex((m) => m.shield) : -1;   // Dutch charging past the back lane stays in front of it
        if (bk >= 0) { PUT_DEP = Uint8Array.from(F.T, (q) => (q === bk + 1 ? 2 : 0)); PUT_D = 1; PUT_FADE = 1; }
        if (e.look) drawFoe(e, x, fy, tt, t, lights);   // the v2 roster (#130): every enemy as its Age of Judgment figure
        else if (e.rig === 'skel') skeletonWarrior(x, fy, tt, { b: Math.sin(tt * 2) > 0.6 ? -1 : 0, ...(e.o || {}) });
        else if (e.rig === 'zomb') zombie(x, fy, tt, e.o || {});
        else if (e.rig === 'necro') necromancer(x, fy, tt, { cast: e.wind ? e.wind.f : 0 });
        else if (e.px) {
          const [w, h] = pxSize(e.px, e.s), bodies = e.bodies || 1, fly = e.fly ? Math.round(-18 + Math.sin(tt * 4) * 3) : 0;
          for (let k = 0; k < bodies; k++) { const ox = bodies > 1 ? (k % 3) * 13 - 13 + (k >= 3 ? 6 : 0) : 0, oy = bodies > 1 ? (k >= 3 ? -6 : 0) : 0; pxSprite(e.px, Math.round(x - w / 2 + ox), fy - h + oy + fly, e.s, true); }
        }
        TAG = 0; SHEAR = 0; PUT_DEP = null;
        if (e.exec) {   // Backstab's execute (#228): two frames of a void silhouette on a crimson flash, then it crumbles
          for (let i = 0; i < W * H; i++) if (F.T[i] === 11 + n) { F.V[i] = 0; F.M[i] = 0; F.E[i] = 1; }
          lights.push({ x, y: fy - 30, r: 150, i: 3, c: [2.4, 0.2, 0.28] });
          return;
        }
        if (e.flash > 0) {   // #192: the instant it lands it goes white, then it stays lit a moment
          const wf = e.flash / 0.15;
          for (let i = 0; i < W * H; i++) if (F.T[i] === 11 + n) { if (wf > 0.6) { F.V[i] = 0.98; F.M[i] = M_STONE; F.G[i] = Math.min(1, F.G[i] + 0.4); } else if (!F.E[i]) F.V[i] = Math.min(1, F.V[i] + 0.55 * wf); }
        }
        if (e.bflash) for (let i = 0; i < W * H; i++) if (F.T[i] === 11 + n) { F.V[i] = 0.98; F.M[i] = M_STONE; F.G[i] = Math.min(1, F.G[i] + 0.4); }   // B2 (#493): Bash lands: moon white through the freeze
        if (e.back) for (let i = 0; i < W * H; i++) if (F.T[i] === 11 + n) { F.G[i] *= 0.62; if (F.E[i] === 0) F.V[i] *= 0.9; }
        if (!e.look && e.rig === 'necro' && EFX.necro) lights.push({ x: EFX.necro[0], y: EFX.necro[1], r: 70, i: 0.55, c: [1.0, 0.8, 1.6] });
      });
      if (vm.ecl) eclRim(F);   // the Eclipse (E2, #535)
      if (vm.fallen && vm.fallen.kind === 'thrown') thrownTurnkeys(vm.fallen, t, lights);   // the Gaoler's turnkeys (#256)
      // downed heroes: dark, out of the light. D1: over his fall (the light going as he goes over), and climbing him from his feet as he is
      // relit on getting up (his own sweep: the bar's clock)
      vm.party.forEach((m, n) => {
        const P = m.pose, dk = P ? P.dark : m.down ? 1 : 0; if (dk <= 0) return;
        const tone = P ? P.tone : 0.3, top = CHAR_Y - 66 * (P ? P.relit : 0), kk = 1 - (1 - tone) * dk;
        for (let i = 0; i < W * H; i++) if (F.T[i] === n + 1) { const f = P && P.relit > 0 && ((i / W) | 0) >= top ? 1 : kk; F.V[i] *= f; F.G[i] *= 1 - (1 - 0.7) * dk * (f < 1 ? 1 : 0); }
      });
      vm.party.forEach((m, n) => { if (m.fade > 0) for (let i = 0; i < W * H; i++) if (F.T[i] === n + 1) { F.V[i] *= 1 - m.fade; F.G[i] *= 1 - 0.6 * m.fade; } });   // stepping into the door's dark (#178)
      vm.party.forEach((m, n) => { if (m.eqFlash) for (let i = 0; i < W * H; i++) if (F.T[i] === n + 1) { F.M[i] = M_LOOT; F.V[i] = Math.max(F.V[i], 0.85); } });   // an upgrade put on (#303): 2 frames of gold
      vm.party.forEach((m, n) => {   // K2 (#377): hanging on, a crimson edge round his figure
        if (m.hang == null || m.down) return;
        const id = n + 1;
        for (let i = W; i < W * H - W; i++) if (F.T[i] === id && (F.T[i - 1] !== id || F.T[i + 1] !== id || F.T[i - W] !== id || F.T[i + W] !== id)) { F.M[i] = M_DANGER; F.V[i] = Math.max(F.V[i], 0.86); }
      });
      vm.party.forEach((m, n) => {   // #192: hit, he flashes crimson; casting, he flares
        if (m.hurt > 0) for (let i = 0; i < W * H; i++) if (F.T[i] === n + 1 && !F.E[i]) { if (m.hurt > 0.75) { F.M[i] = M_DANGER; F.V[i] = Math.max(F.V[i], 0.75); } else F.V[i] = Math.min(1, F.V[i] + 0.3 * m.hurt); }
        if (m.heal > 0) for (let i = 0; i < W * H; i++) if (F.T[i] === n + 1) { if (m.heal > 0.55) { F.M[i] = M_MOSS; F.V[i] = Math.max(F.V[i], 0.92); F.G[i] = Math.min(1, F.G[i] + 0.6); } else F.V[i] = Math.min(1, F.V[i] + 0.4 * m.heal); }   // healed: a flash of green-white (#193)
        if (m.cast > 0) { for (let i = 0; i < W * H; i++) if (F.T[i] === n + 1) { F.V[i] = Math.min(1, F.V[i] + 0.45 * m.cast); F.G[i] = Math.min(1, F.G[i] + 0.5 * m.cast); } lights.push({ x: m.x, y: CHAR_Y - 24, r: 46, i: 1.1 * m.cast, c: JUICE_LC[m.castIdx] || WARM }); }
      });
      if (battle) lights.push({ beam: true, x: 232, y: 0, x1: 206, y1: 204, w: 66, i: 0.5, air: 0.04, c: COLD, r: 1 });
    },
    fx(F, t, lights) {
      for (const b of vm.bashFx || []) bashLight(b, F, lights);   // the room drops dark behind the hit, a cold flash at the contact
      curioFx();   // the curio's flames, smoke, sigils and sparks (#131)
      candleFlames(t);   // the Penitents' candles, the Confessor's ring, the Bellringer's and the Abbot's (#130): a warm light each
      for (const [x, y] of AOJ.candles) lights.push({ x, y, r: 30, i: 0.7, c: WARM });
      for (const [x, y] of AOJ.lamps) lights.push({ x, y, r: 36, i: 0.85, c: WARM });
      for (const p of vm.goldPiles || []) goldPile(F, p, t, lights);   // #219: gold under the loot's pillars
      if (vm.relic) ascOnFloor(F, vm.relic, t, lights);   // the Reliquary (E3, #536)
      for (const it of vm.loot) { if (it.air) spillFly(F, it, t, lights); else lootOnFloor(F, it, t, lights); } for (const g of vm.gone || []) lootGoneFx(F, g, t, lights);
      for (const v of vm.vfx || []) liveVfx(v, t, lights);
      if (bs) bsOver(F, bs, t, lights);   // Backstab (#228): the mark, the vanish, him behind the target, never under the front layer
      for (const m of vm.party) if (m.heavy && !m.hide) heavyFx(m, lights);   // #375: the dust of the hit, the answer's flare
      if (vm.juice) { for (const j of vm.juice.impacts) impactFx(j, lights); for (const c of vm.juice.casts) castFx(c, lights); }   // #192
    },
  });
  bind(F); CLIP = null;
  // over the scene: HP bars, marks, casts, numbers
  heavyMarks(vm, F);   // #375: a heavy move's targets, a ring at each one's feet, under every character
  for (const b of vm.bashFx || []) bashImpact(b, F);   // B2 (#493): Bash's star, ring, sparks and dust, over the scene, under the bars
  (vm.tags || []).forEach(friendTag);   // between fights, who is who (#249)
  vm.party.forEach((m) => { if (!m.fade) hpBar(m.x + (m.shield ? m.lunge || 0 : 0), 120 + (m.shield ? m.dy || 0 : 0), m.down ? 0 : m.hp, false, m.drain); });   // #375: drain, the lost chunk after a heavy hit   // gone through the door: no bar (#178)
  vm.party.forEach((m) => plusRise(m.x, 112, m.plus));   // the save's first upgrade (#303): "+N" over him
  vm.enemies.forEach((e) => {
    if (e.dead) return;
    const by = e.barY;
    if (e.ahead) { if (e.alert != null) spottedMark(e.x - 2, by + 3, e.alert); return; }   // the next pack, coming up: a red "!" as it sees the party (#118, #120)
    if (e.look === 'eclipsed') eclHp(e.x - 2, by, e.hp, e.drain); else hpBar(e.x - 2, by, e.hp, true, e.drain); statusKeep(e.x - 14, by - 1, 25, 6);   // B2 (#493): a Bash's chunk pale, then draining
  });
  vm.enemies.forEach((e) => {   // the words over every bar (#559): a neighbour's bar never cuts a tag
    if (e.dead || e.ahead) return;
    const by = e.barY; let ty = by - 10;
    if (e.look === 'eclipsed') { text('The Eclipsed', e.x - 2, by - 9, 'tiny', P.crimson, { align: 'c', outline: P.void }); ty -= 9; }   // totality's champion (E3, #536)
    for (const [label, idx] of e.tags || []) { markTag(e.x - 2, ty, label, P[LIVE_IDX[idx] || idx]); ty -= 10; }
    if (e.wind) windup(e.x - 2, ty - 2, e.wind.label, e.wind.f, e.wind.broke);
  });
  for (const it of [...(vm.loot || []), ...(vm.relic ? [{ ...vm.relic, r: 'ascendant' }] : [])]) if (it.r === 'ascendant' && (it.age ?? 9) > 0.25) {   // E1: its name flies up out of the beam and hangs there, white, void round it
    const q = clamp(((it.age ?? 9) - 0.25) / 0.6), e = 1 - (1 - q) ** 3, nm = 'ASCENDANT RELIQUARY', nw = measure(nm, 'silkb', 1);
    text(nm, clamp(Math.round(it.x - nw / 2), 4, W - nw - 4), Math.round(lerp(it.y - 20, 74, e)), 'silkb', P.ascW, { outline: P.void, ls: 1 });
  }
  if (vm.relic && vm.relic.ring) relicRing(Math.round(vm.relic.x), vm.relic.y, vm.relic.ring, t);   // E4 (#537)
  for (const f of vm.floaters) floater(f.text, Math.round(f.x), Math.round(f.y), P[LIVE_IDX[f.idx] || 'moon'], f.big);
  if (vm.juice) for (const c of vm.juice.casts) castCallout(c);   // the skill's name over the caster (#192), a buff's or a heal's icon over it (#193)
  for (const f of vm.flies) text(f.text, Math.round(f.x), Math.round(f.y), 'tiny', P[LIVE_IDX[f.idx] || 'moon'], { align: 'c', outline: P.void });
  if (vm.bubble) partyBubble(vm.bubble);   // what the party says (#249): over the speaker, under the HUD
  if (vm.bossSay) partyBubble({ x: vm.bossSay.x, name: 'The Gaoler', idx: 'crimson', lines: wrapWords(vm.bossSay.text, 112), age: vm.bossSay.age });   // his last words (#256, 6.5)
  // the corner and the buffs (#258: no town portal down here: it is on the floor map, between floors)
  cornerOverlay(vm.corner, t, true);
  fleePlate(vm.fleePlate, vm.corner.stake ? 46 : 38);   // Flee (#454): under the corner
  if (vm.ecl && !(vm.curio && vm.curio.card)) { eclBand(vm.ecl, t); statusKeep(...ECL_BAND); liveHit(...ECL_BAND, '', '', vm.ecl.tip); }   // the Eclipse's band (E2, #535); the curio card takes its place
  if (vm.relic) statusKeep(vm.relic.x - 7, 0, 15, 60);
  // the status row (#430): never under the curio card (drawn after it) or its close box
  if (vm.curio && vm.curio.card) statusKeep(82, 0, 84 + 188 + 10 - 82, 90);
  const stSlots = buffs(vm.buffs, t, { curio: !!(vm.curio && vm.curio.card), cornerH: vm.corner.stake ? 36 : 28 });
  for (const s of stSlots) liveHit(s.x, s.y, 13, 13, '', `status:${s.group}`, s.tip);   // the hover in step with the icon
  // the curio card in the band
  if (vm.curio && vm.curio.card) {
    const cby = curioWindow(vm.curio.card, t);   // the choices' row moves down when the description takes two lines (#125)
    vm.curio.card.choices.forEach((c, k) => { if (c.act) liveHit(84 + 7 + k * 89, cby, 85, 20, c.act, c.arg, c.tip); });
    liveHit(84 + 188 - 10, 0, 12, 10, 'curioLeave', '', 'Close (Esc)\nWalk past: leave it alone and walk on. Nothing happens.');
  }
  // the party: press on a hero (or his portrait) and drag onto another to swap (grid doc §5d)
  vm.party.forEach((m, i) => { if (!m.hide) liveHit(m.x - 12, 150, 24, 48, 'hero', i, ''); });
  if (vm.relic) liveHit(vm.relic.x - 16, 0, 32, vm.relic.y + 6, 'relicTake', '', vm.relic.tip);   // the whole beam is the Reliquary's
  lootOverlay(vm, t);   // after the heroes: a click on a drop's pillar takes it, even with a hero standing in it (#189)
  if (vm.goblin && vm.goblin.caught == null) liveHit(vm.goblin.x - 20, LANE.back - 50, 44, 52, 'goblin', '', 'Loot goblin\nClick him before he runs off: his sack holds rare loot.');   // the goblin and his sack (#177), over the loot
  if (vm.drag) for (const rx of vm.drag.rings) floorRing(rx, t);
  // the skill bar: groups in marching order, keys with the hero; auras on the pilasters, x0.7 when out of position
  const bar = vm.bar;
  skillBar({ ...bar, order: bar.order.map((id) => LIVE_HERO[id]) }, t);
  for (const p of bar.press || []) {   // #192: the slot you pressed flashes, pops and throws a ring
    const n = bar.heroIdx.indexOf(p.hero); if (n < 0 || !p.slot) continue;
    const sx = [6, 88, 170, 252][n] + 28 + (p.slot - 1) * 16, sy = BAR_Y + 6, q = p.k;
    if (q < 0.35) { const a = 1 - q / 0.35; for (let j = 0; j < 18; j++) for (let i = 0; i < 15; i++) if (a * 1.1 > BAYER8[((j & 7) << 3) | (i & 7)]) putI(sx + i, sy + j, a > 0.7 ? P.moon : P.pale); }
    const r = Math.round(1 + 6 * q), col = p.ult ? P.gold : q < 0.5 ? P.moon : P.pale;
    if (q < 0.9) for (let i = -r; i < 15 + r; i++) for (const yy of [sy - r, sy + 17 + r]) if (((i + yy) & 1) || q < 0.4) putI(sx + i, yy, col);
    if (q < 0.9) for (let j = -r; j < 18 + r; j++) for (const xx of [sx - r, sx + 14 + r]) if (((j + xx) & 1) || q < 0.4) putI(xx, sy + j, col);
  }
  const gx = [6, 88, 170, 252];
  bar.order.forEach((id, n) => {
    const x = gx[n];
    liveHit(x, BAR_Y + 3, 22, 24, 'heroTab', bar.heroIdx[n], '');
    for (let k = 0; k < 3; k++) if (!(bar.sockets && bar.sockets[id] && bar.sockets[id][k])) liveHit(x + 28 + k * 16, BAR_Y + 6, 15, 18, 'ability', `${bar.heroIdx[n]},${k + 1}`, `skill:${bar.heroIdx[n]}:${k + 1}`);
  });
  if (bar.downTip) downCard(bar.downTip.n, bar.downTip.lines);   // a dead hero's key pressed (#235)
  runTwistDots(bar); runBar(vm.runBar, t);   // run picks (picks.js): a twisted skill's moss dot; the run bar over the skill bar
  // the hovered hero's card over his head; the portrait lifted under the pointer while dragging
  if (vm.heroCard) tipCard(clamp(Math.round(vm.heroCard.x - 75), 2, W - 152), 34, 150, vm.heroCard.lines.map(([k, s]) => [k, s, null]));
  if (vm.tip) liveTip(vm.tip);
  if (vm.drag) ghostPortrait(vm.drag.id, Math.round(vm.drag.x - 11), Math.round(vm.drag.y - 12));
  if (vm.discard) LIVE_HITS = [];   // while dragging the field ignores everything else: no pillar names, no goblin, no skill tips
  if (vm.fallen) fallenHold(F, r, vm.fallen);   // the party has fallen (#234): the HUD out, the light dimming, the vignette closing in
  if (vm.fallen && vm.fallen.kind === 'thrown') thrownBubble(vm.fallen);   // the Gaoler throws you out (#256): his voice, over the dark
  if (vm.cards) runCards(vm.cards, t);   // run picks: the three cards over the held RPG
  fleeDither(vm.fleeK);   // Flee's run-off (#454)
  if (vm.fleeWin) fleeWindow(vm.fleeWin, t);   // Flee's window over the held RPG
  composeInto(ctx, F, r, 0);
  return LIVE_HITS;
}

// the drops over the scene (#189): the whole pillar takes a click, the name over it on hover in its rarity colour, a
// held one's bar under it draining in its rarity colour; then the flights
function lootOverlay(vm, t) {
  goldOverlay(vm);   // #219: the piles' click areas first, so a drop's pillar over a pile wins
  // the click areas (#190: generous, it's about clicking, not precision): each drop's reaches vm.grab px each side, split
  // at the midpoint with a neighbour, from its pillar's top to the skill bar; added after the heroes, so they win
  const byX = vm.loot.filter((it) => !it.air).sort((a, b) => a.x - b.x), G = vm.grab || 18;
  byX.forEach((it, k) => {
    const [ph] = LOOT_PILLAR[it.r] || LOOT_PILLAR.common, x = it.x;
    const x0 = Math.round(Math.max(x - G, k > 0 ? (byX[k - 1].x + x) / 2 : -1e9)), x1 = Math.round(Math.min(x + G, k < byX.length - 1 ? (byX[k + 1].x + x) / 2 : 1e9));
    const y0 = Math.max(BAND + 2, it.y - ph - 16);   // under the band (the corner, the portal, a curio's card)
    liveHit(x0, y0, Math.max(1, x1 - x0), BAR_Y - y0, 'lootTake', it.id, '');
  });
  for (const it of vm.loot) {
    if (it.air) continue;
    const IX = Math.round(it.x), IY = it.y, [ph] = LOOT_PILLAR[it.r] || LOOT_PILLAR.common, col = P[(FLIGHT_COL[it.r === 'map' ? 'rare' : it.r] || FLIGHT_COL.common)[0]];
    if (it.hold) {
      const bw = 24, bx = clamp(IX - bw / 2, 1, W - bw - 1), by = IY + 5, fill = Math.round((bw - 2) * it.hold.k), late = it.hold.left < it.hold.brk;
      rectI(bx, by, bw, 4, P.void); rectI(bx + 1, by + 1, bw - 2, 2, P.s2);
      if (!late || Math.sin(t * 22) > -0.4) rectI(bx + 1, by + 1, fill, 2, col);
      if (it.hold.lit) frameI(bx, by, bw, 4, P.gold);   // A2 (0.248.0): it holds the walk, waiting on you
    }
    if (vm.lootHov === it.id || it.hold) {
      const ty = Math.max(30, IY - 12 - ph), tw = measure(it.name, 'tiny');
      text(it.name, clamp(IX, tw / 2 + 2, W - tw / 2 - 2), ty, 'tiny', col, { align: 'c', outline: P.void });
    }
  }
  if (vm.bagFly) {   // #477: "Bag full" flies up in crimson from where the drop's name stands, then fades by dithering out
    const it = vm.loot.find((q) => q.id === vm.bagFly.id), ph = it ? (LOOT_PILLAR[it.r] || LOOT_PILLAR.common)[0] : 0, base = Math.max(30, (it ? it.y : 0) - 12 - ph), f = vm.bagFly;
    const tw = measure('Bag full', 'tiny'), ty = Math.max(30, Math.round(base - 7 - 8 * f.k));   // one row above the name, rising; never up into the band
    if (f.k < 0.7 || Math.sin(t * 30) > -0.2) text('Bag full', clamp(Math.round(f.x), tw / 2 + 2, W - tw / 2 - 2), ty, 'tiny', P.crimson, { align: 'c', outline: P.void });
  }
  goldLabels(vm);
  lootFlights(vm.lootFlights, 0, t);
  goldFlights(vm.goldFlights, 0, t);   // #219
}

// ---- the floor map as the route choice (#52, 1.5; grid doc §5b), from the game's path cards
const LIVE_PATH_LAYERS = new Map();
function livePathsLayer(st) {
  const key = st.hist.join(',') + '|' + st.cards.map((c) => (c.map ? 'm' : 'p')).join('') + '|' + st.sub;
  let L = LIVE_PATH_LAYERS.get(key); if (L) return L;
  if (LIVE_PATH_LAYERS.size > 8) LIVE_PATH_LAYERS.clear();
  L = buildMapLayer({ title: st.title, sub: st.sub, holes: [[311, 150, 2.6], [25, 64, 2.2]], draw: (P_) => {
    const H0 = MAP_HIST_XY.slice(4 - st.hist.length).map(([x, y]) => ({ x, y })), here = H0[H0.length - 1];
    for (let k = 0; k < H0.length - 1; k++) stairRoad(H0[k], H0[k + 1], k % 2 ? -1 : 1, P_);
    H0.forEach((n, k) => roundel(n.x, n.y, String(st.hist[k]), st.hist[k] % 5 === 0 ? M_DANGER : M_DUSK));
    const F = MAP_FORK_XY[st.cards.length];
    F.forEach(([x, y], k) => { if (!st.cards[k].map) stairRoad(here, { x, y }, forkBend(F.length, k), P_); });
    compassRose(34, 146);
  } });
  LIVE_PATH_LAYERS.set(key, L); return L;
}
function livePaths(ctx, st, t) {
  LIVE_HITS = [];
  for (const [k, m] of Object.entries(st.mapInfo || {})) MAPITEM[k] = m;
  if (st.texts) { Object.assign(FEAT, st.texts.feat); Object.assign(COND, st.texts.cond); }   // the game's texts and numbers
  setRes(BA_W, GS_H); CX = 167;
  const L = livePathsLayer(st);
  const F = buf('ba', BA_W, GS_H); bind(F); CLIP = null;
  F.V.set(L.V); F.M.set(L.M); F.E.set(L.E); F.A.set(L.A); F.T.fill(0); F.DX.fill(0); F.I.set(L.I); F.G.fill(1); F.X.fill(0);
  MAT = M_UMBER; EMI = 0;
  const n = Math.min(3, st.cards.length), FK = MAP_FORK_XY[n], here = MAP_HIST_XY[3] ? { x: MAP_HIST_XY[3][0], y: MAP_HIST_XY[3][1] } : { x: 80, y: 106 }, off = Math.floor(t * 6);
  const hov = st.hov, qd = hov >= 0 ? clamp((t - (st.hovT || 0)) / 0.5) : 0;
  for (const [r, sd] of [[13.5, 0], [12.6, 2]]) { const from = ((off * 0.02) + sd * 0.1) % 1; inkRing(here.x, here.y, r, 0.95, M_DANGER, from, from + 0.88, 0.6, sd); }
  text('you are here', 64, 121, 'tiny', P.wine, { align: 'c' });
  if (hov >= 0 && hov < n) {
    const [bx, by] = FK[hov], c = st.cards[hov], { A, Bp, C, L: Ln } = forkPts(here, { x: bx, y: by }, forkBend(n, hov)), N = Math.ceil(Ln * 2);
    for (let k = 0; k <= N * qd; k++) {
      if (((k >> 2) + off) & 1) continue; const q = k / N;
      const px = Math.round(qb(A[0], C[0], Bp[0], q)), py = Math.round(qb(A[1], C[1], Bp[1], q));
      inkP(px, py, 0.95, M_DANGER); if (c.map) inkP(px + 1, py, 0.8, M_DANGER);
    }
  }
  st.cards.slice(0, n).forEach((c, k) => {
    const [x, y] = FK[k], on = k === hov && qd >= 0.5;
    if (on) roundel(x, y, String(st.floor), c.boss ? M_DANGER : c.map ? M_MAGIC : c.cond ? M_DANGER : c.feat ? M_STONE : M_DUSK);
    else { roundel(x, y, '', M_DUSK, true); text('?', x, y - 2, 'tiny', P.u2, { align: 'c' }); }
    let ix = x + 13;
    const icons = c.map ? [ITEM.map.slice(0, 11).map((r) => r.slice(0, 11))] : [c.feat && PICON[c.feat], c.cond && PICON[c.cond]].filter(Boolean);
    if (c.boss) icons.unshift(INK.skull.map((r) => r.replace(/M/g, 'v')));
    for (const ic of icons) { inkIcon(ic, ix, y - 5, k !== hov); ix += 13; }
  });
  const nx = 202, ny = 42;
  if (hov >= 0 && hov < n) pathNote(st, st.cards[hov], nx, ny, 114, hov === st.safest);
  else { text('FLOOR ' + st.floor, nx, ny, 'silkb', NOTE_INK); wrapInk('Hover a path to read it.', nx, ny + 12, 114, NOTE_INK); }
  if (!st.noFlow) {   // O3 (#459): Flow is Thursday's
    const fw = text('Flow x' + st.flow, 20, 20, 'tiny', P.u1);
    flowBar(20 + fw + 4, 21, 30, 4, st.flowBar, false); liveHit(18, 18, fw + 40, 9, '', '', st.flowTip || '');
  }
  if (st.bagFull) {   // #477: the bag is full, in crimson under the Flow line (the portal plate holds the unbanked words on the right)
    const by = st.noFlow ? 20 : 29, bw = text('Bag full', 20, by, 'tiny', P.crimson, { shadow: P.void });
    liveHit(18, by - 2, bw + 4, 9, '', '', st.bagTip || '');
  }
  const [px, pw] = portalPlate(W - 18, 15, st.portalLabel, st.portalOk, { right: true });
  liveHit(px, 15, pw, PORTAL_H, st.portalOk ? 'toTown' : '', '', st.portalTip || '');
  const awayF = st.away / MAP_AWAY_SEC;
  st.cards.slice(0, n).forEach((c, k) => { pathCard2(MAP_CARD_X[n][k], CARD_Y, c, st, k === hov, k === st.safest, awayF); liveHit(MAP_CARD_X[n][k], CARD_Y - 2, CARD_W, CARD_H + 2, 'path', k, ''); });
  if (st.lit) st.cards.slice(0, n).forEach((c, k) => frameI(MAP_CARD_X[n][k], k === hov ? CARD_Y - 2 : CARD_Y, CARD_W, CARD_H, P.gold));   // A2 (0.248.0): the party waits for your pick
  const left = Math.max(0, Math.ceil(MAP_AWAY_SEC - st.away));
  const f1 = 'Look away 5 s in all and the', f2 = st.away > 0 ? 'path is taken. ' + left + ' s left.' : 'path is taken.';
  const w1 = measure(f1, 'tiny'), w2 = measure(f2, 'tiny'), x0 = Math.round(167 - (w1 + w2 + 12) / 2);
  text(f1, x0, 211, 'tiny', P.u1); hourglass(x0 + w1 + 3, 210, awayF, P.u1, P.u3); text(f2, x0 + w1 + 11, 211, 'tiny', P.u1);
  const fl = 0.96 + 0.04 * Math.sin(t * 7) * Math.sin(t * 2.3);
  if (st.relic) runCards(st.relic, t);   // run picks (RP4): a boss's relic choice over the map, the map held
  composeInto(ctx, F, { lights: [{ x: -30, y: -40, r: 820, i: 0.66 * fl, c: [1.1, 1.0, 0.86] }, { x: 380, y: 300, r: 330, i: 0.2, c: [0.72, 0.85, 1.3] }], ambient: [0.5, 0.49, 0.55], tint: 0.1, vig: 0 }, 0);
  return LIVE_HITS;
}


// ---- the skill tree (#53; grid doc §6c): the constellation over the battle area and the Skill Tree tab, from the game
const TREE_PAGE_HERO = { knight: 'knight', rogue: 'rogue', mage: 'mage', healer: 'priest' };
function liveTreeSetup(st) {
  TREE_HERO = TREE_PAGE_HERO[st.hero];
  const T = TREES[TREE_HERO];
  T.bought = st.bought.slice(); TREE_SOULS = st.souls;
  if (st.texts) { T.r1 = st.texts.r1; T.r2 = st.texts.r2; Object.assign(T.st, st.texts.st); T.lf = st.texts.lf; }
  if (st.costs) Object.assign(NODE_COST, st.costs);
  return T;
}
const TREE_HIT_R = { skill: 11, unlock: 11, ult: 15, rule: 8, stat: 6, auto: 7, root: 8 };
function liveTree(ctx, st, t) {
  LIVE_HITS = [];
  liveTreeSetup(st);
  TREE_LIVE = true; TREE_LIVE_HOV = st.hov;
  screenTree(ctx, t);
  TREE_LIVE = false;
  for (const id of Object.keys(TN)) { const n = TN[id]; if (n.kind === 'fork' || !inTreeP(id)) continue; const r = TREE_HIT_R[n.kind]; liveHit(n.x - r, n.y - r, 2 * r, 2 * r, 'treeNode', id, ''); }
  return LIVE_HITS;
}
// The equip payoff (#303): the ◆ counting up with the bag's green ▲ to its left; "+N" rising and going dark down the green ramp
function powerUp(x, y, v, idx, up) {
  const w = power(x, y, v, idx, 'r');
  if (up) sprite(x - w - 6, y + 1, ['..g..', '.ggg.', 'ggggg'], { g: 'g6' });
}
const PLUS_RAMP = ['g6', 'g6', 'g5', 'g4'];
function plusRise(x, y, p) {
  if (!p) return;
  text('+' + p.n, x, Math.round(y - p.rise * p.k), 'tiny', P[PLUS_RAMP[Math.min(3, Math.floor(p.k * 4))]], { align: 'c', outline: P.void });
}
// a party card from the game (hud.js partyCard reads the page's own heroes)
const SEL_GLOW = 0.55;   // B2: the selected card's glow at its bottom (a look, not a rule: the renderer's)
function livePartyCard(x, y, c, sel) {
  const w = 33, h = 40;
  shadowU(x, y, w, h, { k: 0.55, r: 3, dx: 1, dy: 2 });
  plateU(x, y, w, h, sel ? { top: 0.4, bot: 0.2, hi: 0.9, lo: 0.08 } : { top: 0.26, bot: 0.13, hi: 0.56, lo: 0.05 });
  if (sel) {
    // B2 (#352, Paweł picked A): the selected card lit like a rare item's slot, a bronze glow pooling up from its bottom (Moonwell's
    // loot ramp); the level and power go light on it so no dark text sits on the dither
    for (let j = y + 2; j < y + h - 2; j++) for (let i = x + 2; i < x + w - 2; i++) {
      const q = (j - y) / h, cxd = Math.abs(i + 0.5 - x - w / 2) / (w / 2), g = SEL_GLOW * clamp(q * q * 1.5 - cxd * cxd * 0.25);
      if (g > 0.03) putU(i, j, g, M_LOOT);
    }
    frameI(x, y, w, h, P.gold);
  }
  if (c.down) portraitDown(c.id, x + 5, y + 3, Infinity, c.tomb); else portrait(c.id, x + 5, y + 3, { selected: false });   // down (#235): Paweł's call (b), greyscale and a tombstone
  rectI(x + 5, y + 27, 22, 1, P.void); rectI(x + 5, y + 27, Math.round(22 * clamp(c.xp)), 1, P.pale);
  text(c.short, x + 1 + (w >> 1), y + 28, 'tiny', sel ? P.moon : P.u6, { align: 'c', shadow: P.void });
  const lvS = 'L' + c.lv, lvFits = x + 2 + measure(lvS, 'tiny') + 3 <= x + w - 2 - 6 - measure(String(c.pow), 'tiny');   // #305: "L", and the level steps aside when the ◆ would touch it (a 3-digit power with a 2-digit level)
  if (!c.powUp && lvFits) text(lvS, x + 2, y + 34, 'tiny', sel ? P.moon : P.u5, { shadow: P.void });   // the ◆ counting (#303): his level steps aside for the ▲ (a 33 px card has no room for both)
  powerUp(x + w - 2, y + 34, c.pow, sel ? P.moon : P.u6, c.powUp);
  if (c.flash) frameI(x + 5, y + 3, 22, 24, P.gold);   // the payoff in town (#303): no sprite, his portrait framed gold
  plusRise(x + (w >> 1), y - 2, c.plus);
}
let LIVE_PANEL_HITS = [], LIVE_PANEL_NOPE = [];   // NOPE (P1): buttons drawn dim that refuse a click now, for the pointer's "not now" only (no hit, no action)
function panelHit(x, y, w, h, act, arg, tip) { LIVE_PANEL_HITS.push({ x, y, w, h, act, arg: String(arg ?? ''), tip: tip || '' }); }
function liveTreePanel(st, t) {
  const T = liveTreeSetup(st), X0 = 4, PW = W - 4;
  leatherU(0, 0, W, H, { v: 0.16, vig: 0.45 });
  for (let j = 0; j < H; j++) { putU(0, j, 0.02); putU(1, j, 0.78 + 0.06 * (GR(1, j) - 0.5)); putU(2, j, 0.3); putU(3, j, 0.05); }
  st.party.forEach((c, n) => { livePartyCard(X0 + n * 34, 15, c, c.hero === st.hero); panelHit(X0 + n * 34, 15, 33, 40, 'treeHero', c.hero, ''); });
  for (let j = 0; j < 10; j++) for (let i = X0; i < X0 + PW; i++) putU(i, 57 + j, j === 0 ? 0.56 : j === 9 ? 0 : lerp(0.3, 0.14, j / 8) + 0.05 * (GR(i, 57 + j) - 0.5));
  const tw = text(st.short.toUpperCase(), X0 + 4, 60, 'silkb', P.u6, { shadow: P.void });
  if (st.cls) text(st.cls, X0 + 8 + tw, 60, 'tiny', P.u4, { shadow: P.void });   // the class after the name (cast of 2026-11-27)
  const sw = text(String(st.souls), X0 + PW - 4, 60, 'tiny', P.moon, { align: 'r', shadow: P.void }); soulGlyph(X0 + PW - 12 - sw, 59);
  const N0 = st.node;
  let y = 71;
  text(N0.name, X0 + 4, y, 'tiny', P.moon, { shadow: P.void }); y += 8;
  text(N0.kind, X0 + 4, y, 'tiny', P.u4, { shadow: P.void }); y += 10;
  for (const ln of wrapTiny(N0.fx, PW - 10)) { text(ln, X0 + 4, y, 'tiny', P.u6, { shadow: P.void }); y += 7; }
  y += 3;
  const note = (kind, str) => {
    const col = kind === '+' ? P.g5 : P.crimson;
    if (kind === '+') { putI(X0 + 5, y + 1, col); putI(X0 + 4, y + 2, col); putI(X0 + 5, y + 2, col); putI(X0 + 6, y + 2, col); putI(X0 + 5, y + 3, col); } else { putI(X0 + 4, y + 2, col); putI(X0 + 5, y + 2, col); putI(X0 + 6, y + 2, col); }
    for (const ln of wrapTiny(str, PW - 16)) { text(ln, X0 + 10, y, 'tiny', P.u6, { shadow: P.void }); y += 7; }
    y += 1;
  };
  for (const [k, s] of N0.notes) if (y < 140) note(k, s);
  { const yy = 148, got = st.bought.length;
    for (let i = X0 + 2; i < X0 + PW - 2; i++) { putU(i, yy - 4, 0.04); putU(i, yy - 3, 0.32); }
    text(got + ' bought in this tree', X0 + 4, yy, 'tiny', P.u5, { shadow: P.void });
    const uw = text(st.ultName + ':', X0 + 4, yy + 9, 'tiny', P.u5, { shadow: P.void });
    for (let k = 0; k < 6; k++) { const px = X0 + 8 + uw + k * 6; rectI(px, yy + 9, 5, 5, P.void); rectI(px + 1, yy + 10, 3, 3, k < got ? P.gold : P.u2); if (k < got) putI(px + 1, yy + 10, P.pale); }
    text(got >= 6 ? 'open' : got + '/6', X0 + 46 + uw, yy + 9, 'tiny', got >= 6 ? P.gold : P.u4, { shadow: P.void }); }
  const by = 172;
  if (N0.state !== 'owned') {
    const s = N0.state, lbl = s === 'buy' || s === 'poor' ? 'Buy · ' + N0.cost : s === 'shut' ? 'Shut by its pair' : N0.isUlt ? 'Needs 6 nodes' : 'Locked';
    flatButton(X0 + 4, by, PW - 8, lbl, s === 'buy', s === 'buy' || s === 'poor');
    if (s === 'buy') panelHit(X0 + 4, by, PW - 8, 15, 'treeBuy', N0.id, '');
    else LIVE_PANEL_NOPE.push({ x: X0 + 4, y: by, w: PW - 8, h: 15 });   // dim: Buy you can't afford, Locked, Shut, Needs 6 (P1)
  }
  if (N0.state === 'poor') text('Not enough Souls: ' + st.souls + ' of ' + N0.cost + '.', X0 + 4, by + 18, 'tiny', P.crimson, { shadow: P.void });
  else text('Each buy in this tree costs +15%.', X0 + 4, by + 18, 'tiny', P.u4, { shadow: P.void });
  const ry = 200;
  shadowU(X0 + 4, ry, PW - 8, 13, { k: 0.5, r: 2, dx: 1, dy: 2 }); plateU(X0 + 4, ry, PW - 8, 13, { top: 0.4, bot: 0.22, hi: 0.72 });
  text('Respec · free while testing', X0 + PW / 2, ry + 4, 'tiny', P.u6, { align: 'c', shadow: P.void });
  panelHit(X0 + 4, ry, PW - 8, 13, 'treeRespec', st.hero, 'Respec\nUnlearn every skill in this tree and get all its Souls back, to choose again. Free.');
  footerMoney(X0, PW, { gold: st.gold, souls: st.souls, record: st.record }, true);
}

// ---- the whole side panel from the game (V2 with #53; grid doc §5, §6b): party, gear, stats, bag; in town the tabs
// an item cell from the game: rarity, power, lock, NEW, plus the unbanked dashes, the upgrade arrow and the selection
// lifted: the item is in your hand (its square stays empty till it lands); shake: it won't go on, x offset of its icon;
// bad: class gear the selected hero can't wear, under the pointer: a crimson ring round the square (#113)
function liveCell(x, y, c, o = {}) {
  if (c && c.locked) { itemCell(x, y, null, { locked: true }); return; }
  if (c && c.lifted) { itemCell(x, y, null, { ghost: o.ghost }); return; }
  const under = c && c.crumble > 0 ? cellSnap(x, y) : null;   // the party has fallen (#234): the empty square under it
  itemCell(x, y, c && c.empty ? null : c, { isNew: c && c.isNew, ghost: o.ghost, dx: c && c.shake });
  if (!c || c.empty) return;
  if (c.run) { const rc = c.here ? P.crimson : P.u5; for (let k = 0; k < 17; k++) if ((k >> 1) & 1) { putI(x + 2 + k, y + 2, rc); putI(x + 2 + k, y + 18, rc); putI(x + 2, y + 2 + k, rc); putI(x + 18, y + 2 + k, rc); } }   // Flee (#454): this floor's finds in crimson
  if (c.up) sprite(x + 2, y + 2, ['..g..', '.ggg.', 'ggggg'], { g: 'g6' });
  if (c.sel) { frameI(x - 1, y - 1, 23, 23, P.pale); frameI(x, y, 21, 21, P.gold); }
  if (c.bad) frameI(x - 1, y - 1, 23, 23, P.crimson);
  if (c.crumble > 0) crumbleCell(x, y, c.crumble, under);   // the party has fallen (#234): the crypt keeps it
}
// the slot a picked-up item goes in (#114): a thin ring round the square with its corners left out (softer than the
// selection's double frame); gold, or crimson when the selected hero can't wear it
// a portrait's class outline glowing (#121): a second ring of his class colour just outside it, and a checkered halo
// beyond that breathing in and out, so it reads as a glow and not as the gold selection frame. x, y: the portrait's ring (B1: 20 x 22)
function classGlow(x, y, kind, t) {
  const col = P[CLASS_COL[kind]], w = 20, h = 22, ring = (d, on) => {
    for (let i = -d + 1; i < w + d - 1; i++) { if (on(i, -d)) putI(x + i, y - d, col); if (on(i, h - 1 + d)) putI(x + i, y + h - 1 + d, col); }
    for (let j = -d + 1; j < h + d - 1; j++) { if (on(-d, j)) putI(x - d, y + j, col); if (on(w - 1 + d, j)) putI(x + w - 1 + d, y + j, col); }
  };
  ring(1, () => true);
  if (Math.sin(t * 5) > -0.3) ring(2, (i, j) => ((i + j) & 1) === 0);
}
function aimRing(x, y, bad) {
  const col = bad ? P.crimson : P.gold;
  for (let i = 0; i < 21; i++) { putI(x + i, y - 1, col); putI(x + i, y + 21, col); putI(x - 1, y + i, col); putI(x + 21, y + i, col); }
}
function panelFrame() {
  leatherU(0, 0, W, H, { v: 0.16, vig: 0.45 });
  for (let j = 0; j < H; j++) { putU(0, j, 0.02); putU(1, j, 0.78 + 0.06 * (GR(1, j) - 0.5)); putU(2, j, 0.3); putU(3, j, 0.05); }
}
function liveBag(st, X0, PW, y0) {
  headerBar(X0, y0, PW, 'BAG', '');
  const full = st.bagCount >= st.bagSize, cnt = st.bagCount + '/' + st.bagSize;
  text(cnt, X0 + 34, y0 + 3, 'tiny', full ? P.crimson : P.u6, { shadow: P.void });
  const ax = X0 + PW - 34;
  wellU(ax, y0 + 1, 31, 8, { v: 0.08 });
  if (st.autoSalvage) for (let j = y0 + 2; j < y0 + 8; j++) for (let i = ax + 1; i < ax + 30; i++) putU(i, j, lerp(0.42, 0.2, (j - y0 - 2) / 5), M_MOSS);
  sprite(ax + 2, y0 + 3, ['.qqq.', 'qssss', '.qq..', '.q.q.']);
  text(st.autoSalvage ? 'AUTO' : 'off', ax + 9, y0 + 3, 'tiny', st.autoSalvage ? P.g6 : P.u4, { shadow: P.void });
  panelHit(ax, y0, 31, 10, 'autoSalvage', '', 'autosalvage');
  const by = y0 + 13, rows = Math.ceil(st.bag.length / 6);
  panelHit(X0, by - 2, PW, rows * 22 + 2, 'bagArea', '', '');
  st.bag.forEach((c, k) => {
    const x = X0 + 2 + (k % 6) * 22, y = by + Math.floor(k / 6) * 22;
    liveCell(x, y, c);
    if (c && !c.locked && !c.empty) panelHit(x, y, 21, 21, 'bagCell', c.id, 'bag:' + c.id);
  });
}
// the bag's trash can (#148, loot.md): a bin standing in the footer's right corner, one tan tin, lid and body alike
// (#150: Paweł, the lid was crimson). open: an item in your hand (the lid lifts off, the dark mouth shows); hot: the item is over it (a crimson
// glow round it, wide enough to show past the item in hand, the lid higher and jumping); bad: the item over it is locked
// (the lid stays down, no glow: the item in hand gets the refusal ring and shakes); clap: the lid slamming shut after an item went in (0..1)
const BIN_LID = ['....utr....', '.vuuttttrv.', 'vuuttttttrv', 'vqqqqqqqqqv'];   // the body's tan tin, all of it one colour (#150)
const BIN_BODY = [   // 11 wide, 9 tall: tan tin, dark ribs, a little narrower at the foot
  '.vvvvvvvvv.',
  '.vuqtqtqrv.',
  '.vuqtqtqrv.',
  '.vuqtqtqrv.',
  '.vuqtqtqrv.',
  '.vuqtqtqrv.',
  '..vuqtqrv..',
  '..vuqtqrv..',
  '..vvvvvvv..',
];
function trashCan(st, X0, PW, t) {
  const b = st.trash; if (!b) return;
  const x = X0 + PW - 13, y = H - 9;   // the body's top row (the bin stands on the panel's bottom edge); the lid sits on it
  if (b.hot && !b.bad) {   // a dithered crimson glow, breathing, wide enough to show past the item in your hand
    const br = 0.08 * Math.sin(t * 9);
    for (let j = -16; j <= 8; j++) for (let i = -9; i <= 19; i++) {
      const dx = (i - 5) / 14, dy = (j - 1) / 13, d = dx * dx + dy * dy + br, X = x + i, Y = y + j;
      if (d > 1) continue;
      if (d < 0.45 || (d < 0.75 && ((X + Y) & 1) === 0) || (((X + Y) & 1) === 0 && (Y & 1) === 0)) putI(X, Y, d < 0.3 ? P.crimson : P.wine);
    }
  }
  sprite(x, y, BIN_BODY);
  if (b.open) {
    rectI(x + 2, y + 1, 7, 1, P.void);
    const lift = b.hot ? 6 + (Math.sin(t * 18) > 0 ? 1 : 0) : 4;
    sprite(x, y - 4 - lift, BIN_LID);
  } else {
    const k = b.clap >= 0 ? b.clap : 1, hop = k < 0.35 ? -3 : k < 0.6 ? -1 : 0;   // the lid claps down: a hop, then still
    sprite(x, y - 4 + hop, BIN_LID);
  }
  panelHit(x - 3, H - 15, 17, 15, 'trash', '', 'trash');
}
function livePartyPanel(st, t) {
  const X0 = 4, PW = W - 4, top = st.tabs ? 12 : 0;
  panelFrame();
  if (!st.tabs) headerBar(X0, 0, PW, 'PARTY', '');
  st.party.forEach((c, n) => {
    const x = X0 + n * 34, y = 12;
    livePartyCard(x, y, c, n === st.sel);
    if (c.glow) classGlow(x + 6, y + 4, c.id, t);   // the hero this wrong-class item is for (#121)
    if (c.alert) {
      for (let j = -2; j <= 7; j++) for (let i = -2; i <= 7; i++) { const dx = (i - 2.5) / 4.6, dy = (j - 2.5) / 4.6, d = dx * dx + dy * dy; if (d <= 1) putU(x + 33 - 6 + i, y - 2 + j, d > 0.66 ? 0 : clamp(1 - 0.4 * (dx + dy)), M_DANGER); }
      rectI(x + 33 - 4, y, 1, 4, P.moon); putI(x + 33 - 4, y + 5, P.moon);
    }
    panelHit(x, y, 33, 40, 'heroTab', n, 'hero:' + n);
  });
  for (let j = 0; j < 10; j++) for (let i = X0; i < X0 + PW; i++) putU(i, 54 + j, j === 0 ? 0.56 : j === 9 ? 0 : lerp(0.3, 0.14, j / 8) + 0.05 * (GR(i, 54 + j) - 0.5));
  const nw = text(st.hero.name.toUpperCase(), X0 + 4, 57, 'silkb', P.u6, { shadow: P.void });
  text(st.hero.cls, X0 + 8 + nw, 57, 'tiny', P.u4, { shadow: P.void });
  powerUp(X0 + PW - 4, 57, st.hero.pow, P.moon, st.hero.powUp);
  ['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'].forEach((slot, k) => {
    const gx = X0 + 2 + (k % 3) * 22, gy = 67 + Math.floor(k / 3) * 22, c = st.gear[slot];
    liveCell(gx, gy, c, { ghost: (st.ghosts && st.ghosts[slot]) || { weapon: 'sword', helm: 'helm', armor: 'armor', boots: 'boots', ring: 'ring', trinket: 'amulet' }[slot] });   // an empty slot shows his class's own shape (#113)
    panelHit(gx, gy, 21, 21, 'gearCell', slot, c ? 'gear:' + st.sel + ':' + slot : '');
    if (st.aim && st.aim.slot === slot) aimRing(gx, gy, st.aim.bad);
  });
  const sx = X0 + 71;
  wellU(sx - 2, 66, PW - 71, 44, { v: 0.1 });
  st.stats.forEach(([k, v, d], i) => {
    const y = 69 + i * 7;
    text(k, sx + 1, y, 'tiny', P.u4);
    text(String(v), sx + 42, y, 'tiny', P.moon, { align: 'r' });
    if (d) text(d, sx + 44, y, 'tiny', d[0] === '+' ? P.g6 : P.crimson);
  });
  liveBag(st, X0, PW, 113);
  if (st.nope > 0) { const sh = Math.round(Math.sin(st.nope * 40) * 2 * st.nope); frameI(X0 + 1 + sh, 124, PW - 2, Math.ceil(st.bag.length / 6) * 22 + 3, P.crimson); }   // bag full: nuh-uh (#189)
  for (let j = H - 11; j < H; j++) for (let i = X0; i < X0 + PW; i++) putU(i, j, j === H - 11 ? 0.02 : j === H - 10 ? 0.62 : lerp(0.34, 0.18, (j - H + 9) / 8) + 0.05 * (GR(i, j) - 0.5));
  footerMoney(X0, PW, st, true);
  trashCan(st, X0, PW, t);
  lootFlights(st.flights, BA_W, t);   // a drop flying in from the floor (#189)
  goldFlights(st.goldFlights, BA_W, t);   // gold flying into the counter (#219)
  void top;
}
function liveTownPanel(st, t) {
  const X0 = 4, PW = W - 4;
  panelFrame();
  st.builds.forEach((b, k) => {
    const y = 14 + k * 19, hot = b.hot;
    panelHit(X0, y, PW - 46, 18, '', '', b.tip);
    if (hot) { for (let j = y; j < y + 18; j++) for (let i = X0; i < X0 + PW; i++) putU(i, j, 0.3 - 0.1 * ((j - y) / 18) + 0.03 * (GR(i, j) - 0.5)); rectI(X0, y, 1, 18, P.gold); }
    for (let i = X0 + 2; i < X0 + PW - 2; i++) { putU(i, y + 18, 0.04); putU(i, y + 19, 0.32); }
    const nw = text(b.name, X0 + 4, y + 3, 'tiny', hot ? P.moon : P.u6, { shadow: P.void });
    for (let p = 0; p < 3; p++) sprite(X0 + 7 + nw + p * 6, y + 3, p < b.lv ? PIP_ON : PIP_OFF, { O: 'gold', Y: 'pale' });
    text(b.fx, X0 + 4, y + 11, 'tiny', P.u5, { shadow: P.void });
    const bw = 40, bx = X0 + PW - bw - 3, by = y + 2;
    if (b.lv >= 3) { text('MAX LEVEL', bx + bw / 2, by + 5, 'tiny', P.u4, { align: 'c' }); return; }
    shadowU(bx, by, bw, 15, { k: 0.5, r: 2, dx: 1, dy: 2 });
    plateU(bx, by, bw, 15, b.ok ? { top: 0.5, bot: 0.26, hi: 0.82 } : { top: 0.26, bot: 0.16, hi: 0.4, lo: 0.08 });
    text(b.lv ? 'Upgrade' : 'Build', bx + bw / 2, by + 2, 'tiny', b.ok ? P.moon : P.u4, { align: 'c', shadow: b.ok ? P.void : undefined });
    const cs = `${b.gold}g ${b.souls}`, cw = measure(cs, 'tiny') + 7, cx0 = Math.round(bx + bw / 2 - cw / 2);
    text(cs, cx0, by + 9, 'tiny', b.ok ? P.gold : P.u4, { shadow: b.ok ? P.void : undefined }); soulGlyph(cx0 + cw - 5, by + 8, !b.ok);
    panelHit(bx, by, bw, 15, 'build', b.id, b.tip);
  });
  const fy = 92, F0 = st.floor;
  wellU(X0 + 2, fy, PW - 4, 12, { v: 0.08 });
  arrowBtn(X0 + 3, fy + 1, -1, st.canDown); arrowBtn(X0 + PW - 13, fy + 1, 1, st.canUp);
  if (st.canDown) panelHit(X0 + 3, fy + 1, 9, 10, 'pickFloor', -1, st.floorTip);
  if (st.canUp) panelHit(X0 + PW - 13, fy + 1, 9, 10, 'pickFloor', 1, st.floorTip);
  panelHit(X0 + 14, fy, PW - 30, 12, '', '', st.floorTip);
  text('floor ' + F0, X0 + PW / 2 - 4, fy + 4, 'tiny', P.moon, { align: 'r', shadow: P.void }); text(F0 === 1 ? 'the start' : 'checkpoint', X0 + PW / 2, fy + 4, 'tiny', P.u4);
  const bx = X0 + 2, by = fy + 13, bw = PW - 4, bh = 15;   // 1 px up, and the bag 3 (#148): its last row clears the taller footer
  shadowU(bx, by, bw, bh, { k: 0.6, r: 3, dx: 1, dy: 2 });
  plateU(bx, by, bw, bh, { mat: M_MAGIC, top: 0.4, bot: 0.3, hi: 0.86, hiMat: M_DUSK, lo: 0.2, grain: 0.03 });
  text(`Enter the dungeon · floor ${F0}`, bx + bw / 2, by + 5, 'tiny', P.moon, { align: 'c', shadow: P.void });
  panelHit(bx, by, bw, bh, 'portal', '', st.descendTip);
  liveBag(st, X0, PW, 121);
  footerMoney(X0, PW, st, true);
  trashCan(st, X0, PW, t);
}
// the panel's dispatcher (replaces the Skill-Tree-only one above)
function livePanelAll(ctx, st, t) {
  LIVE_PANEL_HITS = []; LIVE_PANEL_NOPE = [];
  setRes(SP_W, GS_H);
  const S = buf('lsp', SP_W, GS_H); clearFrame(S); bind(S); CLIP = null;
  if (st.tab === 'tree') liveTreePanel(st, t);
  else if (st.tab === 'town' && st.svc) liveServicePanel(st, t);
  else if (st.tab === 'town') liveTownPanel(st, t);
  else livePartyPanel(st, t);
  if (st.tabs) { TREE_OFF = !!st.noTree; tabStrip(st.tab); let x = 4; for (const [id, , w] of tabsNow()) { panelHit(x, 0, w, 11, 'townTab', id, ''); x += w; } }
  if (st.pop && !st.svc && st.tab !== 'tree') livePop(st.pop, st.tabs ? 12 : 1, st.tab === 'town' ? 121 : 113, t);
  if (st.tip) liveTip(st.tip);
  composeInto(ctx, S, { lights: [], ambient: [0.1, 0.1, 0.2], tint: 0, vig: 0 }, 0);
  return LIVE_PANEL_HITS;
}


// ---- the town (V2, #53; grid doc §6): Ravenhold drawn by the renderer, its buildings hit regions; the services open
// in the side panel's Town tab
function liveTown(ctx, st, t) {
  LIVE_HITS = [];
  for (const [id, b] of Object.entries(st.build)) BUILD[id] = { ...BUILD[id], fx: (l) => b.fx[l] ?? '', cost: b.cost };
  screenTown(ctx, t, { live: { moon: st.moon, locked: st.locked, dark: st.dark, levels: st.levels, build: st.build, mins: st.mins, gold: st.gold, souls: st.souls, ecl: st.ecl, gate: st.gate, gateOpen: st.gateOpen, bagFull: st.bagFull, glint: st.glint, party: st.party, chat: st.chat, tp: st.tp }, hover: st.gate != null ? 'portal' : st.hover, noTip: st.noTip || st.gate != null || !!st.relic, runCard: st.runCard, relic: st.relic });
  // #230: each building by its own pixels (the layer's tag map, props included; the cathedral its whole mass), then
  // the trade signs and the cathedral's plaque over them
  const L = ISO_LAYER;
  if (L) for (const sp of C_SPOTS) {
    if (!st.locked && st.dark && st.dark.includes(sp.id)) continue;   // O3 (#459): not lit yet, nothing to hover or click
    const k = isoTag(sp.id), b = L.box[k]; if (!b) continue;
    liveHit(b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1, 'townSpot', sp.id, '', (x, y) => L.BT[(y | 0) * BA_W + (x | 0)] === k);
  }
  for (const [id, x, y, w, h] of ISO_SIGNS) if (!(st.dark && st.dark.includes(id))) liveHit(x, y, w, h, 'townSpot', id, '');
  if (st.ecl) { const q = isoP(ECL_ALTAR[0], ECL_ALTAR[1], 0); liveHit(q[0] - 10, q[1] - 19, 20, 25, st.ecl.altar ? 'relicOpen' : '', st.ecl.altar ? '' : 'altar', st.ecl.altar ? 'The Reliquary\'s altar\nYour Reliquary opens here: one Ascendant weapon of the four.' : 'The Reliquary\'s altar\nA banked Reliquary opens here.'); if (st.ecl.altar) liveHit(q[0] - 36, q[1] + 6, 72, 10, 'relicOpen', '', ''); }   // E5 (#538)
  if (st.relic) for (const q of RELIC_HITS) liveHit(...q);   // the Reliquary's window over the town (E3, #536)
  if (RUN_CARD_AT) liveHit(...RUN_CARD_AT, 'runCardOk', '');   // the run end card: a click anywhere on it closes it (#225)
  return LIVE_HITS;
}
// a service page in the Town tab: the bag grid with values, picked items, the total and the flat gold button
function liveServicePanel(st, t) {
  const X0 = 4, PW = W - 4, S0 = st.svc;
  panelFrame();
  serviceHead(X0, PW, 14, S0.name, S0.mark, S0.modes ? '' : S0.line);
  panelHit(X0, 14, 40, 10, 'svcClose', '', 'Close (Esc)\nBack to the list of buildings.');
  if (S0.modes) svcModes(X0, PW, 25, S0.modes);   // Sell | Gamble, Salvage | Reroll (#221)
  if (S0.gamble) { gamblePage(X0, PW, 39, S0.gamble, t); footerMoney(X0, PW, st, true); return; }
  const y0 = S0.modes ? 39 : 36;
  S0.cells.forEach((c, k) => {
    const x = X0 + 2 + (k % 6) * 22, y = y0 + Math.floor(k / 6) * 22;
    liveCell(x, y, c && c.locked ? null : c);
    if (!c || c.empty || c.locked) return;
    if (!c.applies) { for (let j = y + 1; j < y + 20; j++) for (let i = x + 1; i < x + 20; i++) if ((i + j) & 1) putI(i, j, P.void); panelHit(x, y, 21, 21, '', '', 'bag:' + c.id); return; }
    if (c.picked) { frameI(x - 1, y - 1, 23, 23, P.gold); frameI(x, y, 21, 21, P.gold); sprite(x + 14, y + 1, ['....O', '...OO', 'O.OO.', 'OOO..', '.O...'], null); }
    if (c.badge) zl9(c.badge, x + 2, y + 2, 'tiny', P[c.badgeCol] || P.u6, { outline: P.void });
    panelHit(x, y, 21, 21, 'svcPick', c.id, 'bag:' + c.id);
  });
  let y = y0 + Math.ceil(S0.cells.length / 6) * 22 + 4;
  if (S0.mode === 'reroll') { rerollPage(X0, PW, y, S0); footerMoney(X0, PW, st, true); return; }
  if (S0.reveal) revealCard(X0, PW, y, S0.reveal);
  else {
    const w0 = zl9(S0.summary, X0 + 4, y, 'tiny', P.u6, { shadow: P.void });
    if (S0.soul) soulGlyph(X0 + 6 + w0, y - 1);
    for (const [k, ln] of wrapTiny(S0.why, PW - 8).entries()) text(ln, X0 + 4, y + 8 + k * 7, 'tiny', P.u4, { shadow: P.void });
    flatButton(X0 + 4, y + 25, PW - 8, S0.button, S0.ok, S0.soul);
    if (S0.ok) panelHit(X0 + 4, y + 25, PW - 8, 15, 'svcRun', '', S0.tip || '');
    for (const [k, ln] of wrapTiny(S0.note || '', PW - 8).entries()) text(ln, X0 + 4, y + 46 + k * 7, 'tiny', P.u4, { shadow: P.void });
  }
  footerMoney(X0, PW, st, true);
}
// the reveal card (the Appraiser's IDENTIFIED, a gamble's GAMBLED): sparks while looking, a flash, the item's lines
function revealCard(X0, PW, y, R) {
  {
    const q = R.t;
    if (q < 1.4) {
      const pulse = q > 0.9 ? (q - 0.9) / 0.5 : 0;
      wellU(X0 + 2, y, PW - 4, 70, { v: 0.08 });
      text('Looking closely...', X0 + PW / 2, y + 30, 'tiny', P.u5, { align: 'c', shadow: P.void });
      if (pulse > 0) for (let k = 0; k < 18; k++) { const an = k / 18 * 6.283 + q * 3, r = 6 + pulse * 26; putI(Math.round(X0 + PW / 2 + Math.cos(an) * r), Math.round(y + 32 + Math.sin(an) * r * 0.6), k & 1 ? P.arcane : P.pale); }
    } else {
      const flash = q < 1.6, rc = P[RARITY_TEXT[R.cell.r]];
      // lay the lines out first so the card grows with them (a special or a legend rule wraps)
      const rows = [];
      for (const [a, kind, fx] of R.lines) {
        if (!fx) { rows.push([a, P[kind] || P.g6, null, 8]); continue; }
        rows.push([a, P.u6, kind, 7]);
        for (const ln of wrapTiny(fx, PW - 20)) rows.push([ln, P.u5, null, 7]);
      }
      const wy = R.who ? 8 : 0;   // whose legendary or set piece it is: its own row, "For Hixx (Rogue)" (cast of 2026-11-27)
      const H = Math.min(222 - y, Math.max(80, 46 + wy + rows.reduce((s, r) => s + r[3], 0)));
      shadowU(X0 + 2, y, PW - 4, H, { k: 0.6, r: 4, dx: 2, dy: 3 });
      leatherU(X0 + 3, y + 1, PW - 6, H - 2, { v: 0.13, vig: 0.25 });
      mouldU(X0 + 2, y, PW - 4, H, { mat: M_MAGIC, k: 1, bosses: false });
      text(R.title || 'IDENTIFIED', X0 + 8, y + 6, 'silkb', P.arcane, { shadow: P.void });
      liveCell(X0 + 8, y + 15, R.cell);
      for (const [k, ln] of wrapTiny(R.name, PW - 40).slice(0, 2).entries()) text(ln, X0 + 33, y + 17 + k * 7, 'tiny', rc, { shadow: P.void });
      text(R.sub, X0 + 33, y + 31, 'tiny', P.u5, { shadow: P.void });
      if (R.who) text(R.who, X0 + 33, y + 38, 'tiny', P.u5, { shadow: P.void });
      let ly = y + 42 + wy;
      for (const [a, col, tag, h] of rows) {
        if (ly > y + H - 10) break;
        text(a, X0 + 8, ly, 'tiny', col, { shadow: P.void });
        if (tag) text(tag, X0 + PW - 9, ly, 'tiny', P.d5, { align: 'r', shadow: P.void });
        ly += h;
      }
      if (flash) for (let j = y; j < y + H; j++) for (let i = X0 + 2; i < X0 + PW - 2; i++) if (((i + j) & 1) === 0) putI(i, j, P.moon);
    }
  }
}
// a service's two pages (#221): two tabs under its name, the one open lit like the panel's own tabs
function svcModes(X0, PW, y, modes) {
  const w = Math.floor((PW - 6) / modes.length);
  modes.forEach((m, k) => {
    const x = X0 + 3 + k * w;
    plateU(x, y, w - 2, 11, m.on ? { top: 0.5, bot: 0.26, hi: 0.82 } : { top: 0.24, bot: 0.14, hi: 0.36, lo: 0.06 });
    if (m.on) rectI(x + 2, y + 10, w - 6, 1, P.gold);
    text(m.label, x + (w - 2) / 2, y + 3, 'tiny', m.on ? P.moon : P.u4, { align: 'c', shadow: P.void });
    panelHit(x, y, w - 2, 11, m.on ? '' : 'svcMode', m.id, m.tip);
  });
}
// the Merchant's Gamble page (#221): whose class gear (four chips), six slots with the price, the odds; a gamble's reveal
function gamblePage(X0, PW, y, G, t) {
  const cw = Math.floor((PW - 4) / G.heroes.length);
  G.heroes.forEach((h, k) => {
    const x = X0 + 2 + k * cw;
    plateU(x, y, cw - 2, 10, h.on ? { top: 0.46, bot: 0.24, hi: 0.8 } : { top: 0.2, bot: 0.12, hi: 0.32, lo: 0.06 });
    if (h.on) frameI(x, y, cw - 2, 10, P[CLASS_COL[h.id === 'healer' ? 'priest' : h.id]] ?? P.gold);
    text(h.label, x + (cw - 2) / 2, y + 2, 'tiny', h.on ? P.moon : P.u4, { align: 'c', shadow: P.void });
    panelHit(x, y, cw - 2, 10, 'gambleFor', h.id, h.tip);
  });
  const sw = Math.floor((PW - 6) / 2), y1 = y + 13;
  G.slots.forEach((sl, k) => {
    const x = X0 + 2 + (k % 2) * (sw + 2), yy = y1 + Math.floor(k / 2) * 25;
    plateU(x, yy, sw, 23, G.ok ? { top: 0.34, bot: 0.18, hi: 0.6 } : { top: 0.2, bot: 0.12, hi: 0.3, lo: 0.06 });
    itemCell(x + 1, yy + 1, { icon: sl.icon, r: 'common' }, {});
    if (sl.cls) rectI(x + 2, yy + 2, 1, 19, P[CLASS_COL[sl.cls === 'healer' ? 'priest' : sl.cls]] ?? P.u6);
    text(sl.label, x + 25, yy + 4, 'tiny', G.ok ? P.moon : P.u4, { shadow: P.void });
    text(G.price + ' g', x + 25, yy + 13, 'tiny', G.ok ? P.gold : P.u4, { shadow: P.void });
    panelHit(x, yy, sw, 23, G.ok ? 'gamble' : '', sl.slot, sl.tip);
  });
  const y2 = y1 + 3 * 25 + 2;
  if (G.reveal) { revealCard(X0, PW, y2, G.reveal); return; }
  let ly = y2;
  for (const ln of wrapTiny(`${G.min} min each. Floor ${G.level} items. ${G.odds}`, PW - 8)) { text(ln, X0 + 4, ly, 'tiny', P.u5, { shadow: P.void }); ly += 7; }
  if (G.why) text(G.why, X0 + 4, ly + 2, 'tiny', P.crimson, { shadow: P.void });
}
// the Forge's Reroll page (#221): under the bag, the picked item's stats as buttons with the price; paid, the old stat
// and two new rolls to pick from
function rerollPage(X0, PW, y, S0) {
  const R = S0.reroll;
  if (!R) { for (const [k, ln] of wrapTiny(S0.why, PW - 8).entries()) text(ln, X0 + 4, y + k * 7, 'tiny', P.u4, { shadow: P.void }); return; }
  const name = wrapTiny(R.name, PW - 8)[0];
  text(name, X0 + 4, y, 'tiny', P[RARITY_TEXT[R.rarity]] || P.u6, { shadow: P.void });
  const rows = R.options || R.lines;
  const ask = `Reroll a stat: ${R.cost} g, ${R.min} min`, more = R.times ? ` (rerolled ${R.times}x)` : '', fits = measure(ask + more, 'tiny') <= PW - 8;   // a dear one: the count alone
  text(R.options ? 'Keep one:' : ask + (fits ? more : ` (${R.times}x)`), X0 + 4, y + 8, 'tiny', R.options || R.ok ? P.u6 : P.u4, { shadow: P.void });
  rows.forEach((r, k) => {
    const yy = y + 17 + k * 13, ok = R.options ? true : R.ok;
    plateU(X0 + 3, yy, PW - 6, 12, ok ? { top: 0.34, bot: 0.18, hi: 0.6 } : { top: 0.2, bot: 0.12, hi: 0.3, lo: 0.06 });
    if (R.options) text(r.old ? 'old' : 'new', X0 + PW - 7, yy + 3, 'tiny', r.old ? P.u4 : P.gold, { align: 'r', shadow: P.void });
    else if (k === R.line) rectI(X0 + 3, yy, 1, 12, P.gold);
    text(r.text, X0 + 7, yy + 3, 'tiny', r.bad ? P.crimson : P.g6, { shadow: P.void });
    panelHit(X0 + 3, yy, PW - 6, 12, R.options ? 'rerollKeep' : ok ? 'rerollLine' : '', k, r.tip);
  });
}

// ---- the item window over the panel's top block (#49, #206; grid doc 5c): the item clicked (its cell, its name in
// its rarity's colour, what it is and does, one Equip plate per hero who can wear it with his power change, Use now
// for a feather, Drop, the close box), or a new drop when the bag is full (a crimson kicker and moulding, the swap line,
// its timer and Leave it). The bag below stays clickable; what it covers doesn't answer.
const UP5 = ['..x..', '.xxx.', 'xxxxx'], DOWN5 = ['xxxxx', '.xxx.', '..x..'];
function livePop(pop, top, bagY, t) {
  const X0 = 3, PW = W - 6, y0 = top + 1, maxH = Math.max(40, bagY - y0 - 2), tw = PW - 12;
  const kick = pop.lines.find(([k]) => tipKind(k) === 'k'), name = pop.lines.find(([k]) => tipKind(k) === 'h');
  const subs = pop.lines.filter(([k]) => k === 'n').slice(0, 2), rest = pop.lines.filter((l) => l !== kick && l !== name && !subs.includes(l));
  const grid = pop.buttons.filter((b) => b.kind !== 'plain'), others = pop.buttons.filter((b) => b.kind === 'plain');   // Equip per hero, Use now, Drop: two to a row; Leave it across
  const nx = X0 + (pop.cell ? 30 : 6), nw = PW - (nx - X0) - (pop.close ? 16 : 6);
  const nameL = name ? wrapTiny(name[1], nw).slice(0, 2) : [], subL = subs.flatMap(([, s]) => wrapTiny(s, PW - (nx - X0) - 6).slice(0, 1));
  const headH = Math.max(pop.cell ? 23 : 0, (nameL.length + subL.length) * 7 + 1) + (kick ? 9 : 0);
  // affixes two to a row when they're short; everything else across
  const rows = [];
  for (let i = 0; i < rest.length; i++) {
    const [k, s] = rest[i], nx2 = rest[i + 1];
    if (/^b:(g6|crimson)$/.test(k) && measure(s, 'tiny') < tw / 2 - 4 && nx2 && /^b:(g6|crimson)$/.test(nx2[0]) && measure(nx2[1], 'tiny') < tw / 2 - 4) { rows.push([[k, s], nx2]); i++; }
    else rows.push([[k, s]]);
  }
  const rowH = (r) => (r.length > 1 ? 8 : tipLineH(r[0][0], r[0][1], PW));
  const noteL = pop.note ? wrapTiny(pop.note, tw) : [];
  const btnH = (grid.length ? Math.ceil(grid.length / 2) * 12 : 0) + (others.length ? 14 : 0) + (pop.timer != null ? 7 : 0) + (noteL.length ? noteL.length * 7 + 1 : 0);
  let bodyH = 0; const shown = [];
  for (const r of rows) { const h = rowH(r); if (5 + headH + 3 + bodyH + h + btnH + 4 > maxH) break; shown.push(r); bodyH += h; }
  const h = Math.min(maxH, 5 + headH + 3 + bodyH + btnH + 4);
  panelHit(X0, y0, PW, h, '', '', '');   // it covers what's under it
  shadowU(X0, y0, PW, h, { k: 0.7, r: 4, dx: 2, dy: 3 });
  leatherU(X0 + 3, y0 + 3, PW - 6, h - 6, { v: 0.13, vig: 0.25 });
  mouldU(X0, y0, PW, h, { k: 0.9, bosses: false, mat: pop.full ? M_DANGER : M_UMBER });
  let y = y0 + 5;
  if (kick) { text(kick[1].toUpperCase(), X0 + 6, y, 'tiny', tipCol(kick[0], P.crimson), { shadow: P.void }); y += 9; }
  if (pop.cell) liveCell(X0 + 5, y, pop.cell);
  nameL.forEach((ln, k) => text(ln, nx, y + 1 + k * 7, 'tiny', tipCol(name[0], P.moon), { shadow: P.void }));
  subL.forEach((ln, k) => text(ln, nx, y + 1 + nameL.length * 7 + k * 7, 'tiny', P.u4, { shadow: P.void }));
  y += headH - (kick ? 9 : 0) + 3;
  for (const r of shown) {
    if (r.length > 1) { r.forEach(([k, s], c) => text(s, X0 + 6 + c * Math.floor(tw / 2 + 2), y, 'tiny', tipCol(k, P.u6), { shadow: P.void })); y += 8; continue; }
    const [k, s] = r[0], b = tipKind(k), tx = b === '+' || b === '-' ? X0 + 11 : X0 + 6, col = b === '+' ? P.g5 : P.crimson;
    if (b === '+') { putI(X0 + 7, y + 1, col); putI(X0 + 6, y + 2, col); putI(X0 + 7, y + 2, col); putI(X0 + 8, y + 2, col); putI(X0 + 7, y + 3, col); }
    if (b === '-') { putI(X0 + 6, y + 2, col); putI(X0 + 7, y + 2, col); putI(X0 + 8, y + 2, col); }
    for (const ln of wrapTiny(s, PW - (b === '+' || b === '-' ? 17 : 12))) { text(ln, tx, y, 'tiny', tipCol(k, b === 'n' ? P.u4 : P.u6), { shadow: P.void }); y += 7; }
    y += 1;
  }
  let by = y0 + h - 4 - btnH;
  if (noteL.length) { noteL.forEach((ln) => { text(ln, X0 + 6, by, 'tiny', P.u4, { shadow: P.void }); by += 7; }); by += 1; }
  // Equip, one plate for each hero who can wear it (his class colour down its left edge, the power change at the
  // right), Use now (moss) for a feather, Drop (crimson): two to a row
  const bw = Math.floor((PW - 14) / 2);
  grid.forEach((b, i) => {
    const bx = X0 + 5 + (i % 2) * (bw + 4), yy = by + Math.floor(i / 2) * 12;
    if (b.kind !== 'equip') {
      plateU(bx, yy, bw, 11, { mat: b.kind === 'drop' ? M_DANGER : M_MOSS, top: 0.4, bot: 0.22, hi: 0.78 });
      text(b.label, bx + bw / 2, yy + 3, 'tiny', P.moon, { align: 'c', shadow: P.void });
      panelHit(bx, yy, bw, 11, b.act, b.arg, b.tip || ''); return;
    }
    plateU(bx, yy, bw, 11, { top: 0.5, bot: 0.26, hi: 0.82 });
    rectI(bx + 1, yy + 1, 1, 9, P[CLASS_COL[b.cls]] ?? P.u6);
    text(b.label, bx + 5, yy + 3, 'tiny', P.moon, { shadow: P.void });
    const d = b.delta || 0, ds = d ? String(Math.abs(d)) : '=', dw = measure(ds, 'tiny');
    text(ds, bx + bw - 4, yy + 3, 'tiny', d > 0 ? P.g6 : d < 0 ? P.crimson : P.u4, { align: 'r', shadow: P.void });
    if (d) sprite(bx + bw - 10 - dw, yy + 4, d > 0 ? UP5 : DOWN5, { x: d > 0 ? 'g6' : 'crimson' });
    panelHit(bx, yy, bw, 11, b.act, b.arg, '');   // no tooltip (#260): "Dutch +4" says it all
  });
  if (grid.length) by += Math.ceil(grid.length / 2) * 12;
  if (pop.timer != null) {   // a new drop waits on the floor: its time runs out of a groove
    wellU(X0 + 5, by + 1, PW - 10, 4, { v: 0.06 });
    rectI(X0 + 6, by + 2, Math.round((PW - 12) * pop.timer), 2, pop.timer < 0.34 ? P.crimson : P.gold);
    by += 7;
  }
  others.forEach((b, i) => {   // Leave it (a new drop)
    const ow = Math.floor((PW - 10 - (others.length - 1) * 4) / others.length), bx = X0 + 5 + i * (ow + 4);
    plateU(bx, by, ow, 12, { top: 0.42, bot: 0.22, hi: 0.78 });
    text(b.label, bx + ow / 2, by + 3, 'tiny', P.moon, { align: 'c', shadow: P.void });
    panelHit(bx, by, ow, 12, b.act, b.arg, b.tip || '');
  });
  if (pop.close) {   // the close box: bronze, a cross
    const cx = X0 + PW - 13, cy = y0 + 4;
    plateU(cx, cy, 9, 9, { top: 0.44, bot: 0.24, hi: 0.8 });
    for (let k = 0; k < 5; k++) { putI(cx + 2 + k, cy + 2 + k, P.u6); putI(cx + 6 - k, cy + 2 + k, P.u6); }
    panelHit(cx - 2, cy - 2, 13, 13, 'closeSel', '', 'Close (Esc)');
  }
}

// the RPG's tooltip card next to the pointer (V11, #76; grid doc 5c, 7k): tip { x, y, w, lines [kind, text] }, kinds
// h (the head), c (a hero's class, under his name), + and - (bullets), b (a plain line), n (a note); below the pointer, or above it near the bottom.
// dock 'band' (a skill's tip, #259): at the top of the battle area, over the band, centred on the hovered skill's column, so it
// never covers the fight (going below the bar would leave the monitor: screen.md, everything RPG is on the monitor)
/** Where a card tooltip sits in an area of Wa x Ha (#475: one function for the drawing and for the dim's hole): as built, unless
 *  it would cover a rectangle in tip.avoid (the step's box and arrow, area px), then the first of its mirrored places that does not. */
function tipPlace(tip, Wa, Ha) {
  const w = Math.min(tip.w || 132, Wa - 4);
  let h = 8; for (const [k, s] of tip.lines) h += tipLineH(k, s, w);
  if (tip.dock === 'band') return { x: clamp(Math.round(tip.x - w / 2), 2, Wa - w - 2), y: 2, w, h };
  const cx = (x) => clamp(Math.round(x), 2, Wa - w - 2), cy = (y) => clamp(Math.round(y), 2, Ha - h - 2);
  const first = { x: cx(tip.x + 8), y: tip.y + 14 + h > Ha - 2 ? Math.max(2, Math.round(tip.y - h - 6)) : Math.round(tip.y + 14) };
  const av = tip.avoid;
  if (!av || !av.length) return { ...first, w, h };
  const hit = (x, y) => av.some(([ax, ay, aw, ah]) => x < ax + aw + 1 && ax - 1 < x + w + 3 && y < ay + ah + 1 && ay - 1 < y + h + 4);   // the card's shadow is 2 to 3 px
  for (const [x, y] of [[first.x, first.y], [cx(tip.x + 8), cy(tip.y - h - 6)], [cx(tip.x - w - 8), cy(tip.y + 14)], [cx(tip.x - w - 8), cy(tip.y - h - 6)]]) if (!hit(x, y)) return { x, y, w, h };
  return { ...first, w, h };
}
function liveTip(tip) {
  const p = tipPlace(tip, W, H);
  tipCard(p.x, p.y, p.w, tip.lines.map(([k, s]) => [k, s, null]));
}


// ---- Backstab (#228): Hixx out of the line. The game's view (rpgView strikeView) says where he is; this draws it.
// He is drawn into a buffer of his own (facing right, as in the line), then copied onto the frame mirrored to face back
// at the target, through a Bayer threshold (dithering in and out), with the void outline the party gets; the afterimage
// is the same shape in one flat plum.
let BS_BUF = null;
function bsFigure(x, fy, t, pose, q) {
  if (!BS_BUF || BS_BUF.w !== W || BS_BUF.h !== H) BS_BUF = mkBuf(W, H);
  const L = BS_BUF, keep = B; L.V.fill(0); L.M.fill(0); L.E.fill(0); L.T.fill(0); L.A.fill(0); L.DX.fill(0);
  bind(L); TAG = 1; rogue(x, fy, 0, 0, t, false, null, pose ? q : null, pose); TAG = 0; MAT = M_STONE; bind(keep);
  return L;
}
function bsBlit(F, L, x, mirror, k, flat) {
  const fig = [];
  for (let y = 1; y < H - 1; y++) for (let lx = 0; lx < W; lx++) {
    const li = y * W + lx; if (!L.T[li]) continue;
    const fx = mirror ? 2 * x - lx : lx; if (fx < 1 || fx >= W - 1) continue;
    if (k < 1 && BAYER8[((y & 7) << 3) | (fx & 7)] >= k) continue;
    const i = y * W + fx;
    if (flat) { F.V[i] = flat[0]; F.M[i] = flat[1]; F.E[i] = 2; F.A[i] = 1; F.T[i] = 0; continue; }
    F.V[i] = Math.min(1, L.E[li] ? L.V[li] : L.V[li] * ACTOR.lift); F.M[i] = L.M[li]; F.E[i] = L.E[li]; F.A[i] = 1; F.T[i] = 0; F.X[i] = 0;
    fig.push(i);
  }
  if (flat) return;
  const on = new Set(fig);
  for (const i of fig) for (const j of [i - 1, i + 1, i - W, i + W]) if (!on.has(j)) { F.V[j] = 0; F.M[j] = 0; F.E[j] = 1; F.A[j] = 1; }
}
// the shadow streaking along the walk line, under everyone: a dark band, densest at its head, a few ember sparks
// #375, a heavy move's wind-up: a crimson ring at each target's feet (the Ward's gold if it will soften the hit), pulsing; Smash's targets
// joined by a thin line along the floor. A floor decal, drawn after the compose on floor pixels only (no character's tag), so every
// character stands over it in every frame; the heroes' own floor shadows would swallow it in the scene.
function heavyMarks(vm, F) {
  const at = (x, y, idx) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || F.T[y * W + x]) return; putI(x, y, idx); };
  for (const m of vm.party) {
    const k = m.mark; if (!k || m.hide) continue;
    const hi = k.ward ? P.gold : P.crimson, lo = k.ward ? P.copper : P.wine, c = k.b > 0.5 ? hi : lo, cy = CHAR_Y + 1, sz = 1 - (k.shrink || 0);   // shrink (B2): a broken Smash's rings collapse
    for (let a = 0; a < 120; a++) { const an = a / 120 * 6.283; at(m.x + Math.cos(an) * 13 * sz, cy + Math.sin(an) * Math.max(1, 3.6 * sz), c); }
    if (sz > 0.5) for (let a = 0; a < 80; a++) { const an = a / 80 * 6.283; if (a & 1) continue; at(m.x + Math.cos(an) * 9 * sz, cy + Math.sin(an) * 2.4 * sz, lo); }
  }
  const Ln = vm.markLine;
  if (Ln) for (let x = Math.round(Ln.x0); x <= Math.round(Ln.x1); x++) if (vm.party.every((m) => !m.mark || Math.abs(x - m.x) > 13)) at(x, CHAR_Y + 1, Ln.b > 0.5 ? P.crimson : P.wine);
}
// Bash's juice, at the game's own figure size (they stand about 65 px): the charge's streaks and after-images, a burst at the shield's
// face with a void rim so it reads against a white target, a ring in the air and one on the floor, sparks with tails, chips of stone that
// bounce, the flagstones cracked, dust, the skid. Steel, moon and umber, never gold. Under the HP bars, the tags and the numbers.
function bashLight(b, F, lights) {
  if (b.frozen && b.dim < 1) for (let i = 0; i < W * H; i++) if (!F.T[i]) F.V[i] *= b.dim;
  if (!b.pre && (b.frozen || b.tb < 0.25)) lights.push({ x: b.x - b.edge, y: CHAR_Y - 30 - b.lift, r: b.boss ? 170 : 130, i: b.frozen ? 2.2 : 2.2 * (1 - b.tb / 0.25) ** 2, c: COLD });
}
function bashImpact(b, F) {
  const at = (x, y, idx, behind) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= BAR_Y || (behind && F.T[y * W + x])) return; putI(x, y, idx); };
  const bay = (x, y) => BAYER8[((Math.round(y) & 7) << 3) | (Math.round(x) & 7)], R = (k) => hash(k, Math.floor(b.seed * 1e6), 4931);
  const px = Math.round(b.x - b.edge), py = CHAR_Y - 28 - b.lift, tb = b.tb, big = b.boss ? 1.4 : 1, fy = CHAR_Y + 3;
  const dn = LIVE_VM.party.findIndex((m) => m.shield), me = LIVE_VM.party[dn];
  if (me && (b.dash || b.frozen || (!b.pre && tb < 0.05))) {   // the charge: two after-images, then streaks from where he stood
    const X = me.x + (me.lunge || 0), Y0 = CHAR_Y + (me.dy || 0), len = Math.max(0, X - b.home), g = Math.max(6, Math.round(len / 3)), dn1 = (o) => Math.round((CHAR_Y - Y0) * Math.min(1, o / Math.max(1, len)));   // dn1: a leap's trail comes up from the floor
    for (const [o, c, d] of [[2 * g, P.s3, 0.45], [g, P.s4, 0.7]]) for (let y = Y0 - 68; y <= Y0; y++) for (let x = X - 22; x < X + 45; x++) if (x >= 0 && x < W && F.T[y * W + x] === dn + 1 && bay(x - o, y) < d) at(x - o, y + dn1(o), c, true);
    for (let k = 0; k < 13; k++) { const y = Y0 - 62 + Math.round(k * 4.7 + R(k + 700) * 3), L = (len + 14) * (0.55 + 0.45 * R(k + 720)), x1 = X - 8; for (let q = 0; q < L; q++) if (bay(x1 - q, y) > q / L - 0.1) at(x1 - q, y + dn1(q), q < L * 0.3 ? P.moon : q < L * 0.6 ? P.s6 : P.s5, true); }
  }
  if (b.pre) return;
  // the floor first, always under the figures: the flagstones cracked from the target's feet, the skid
  if (!b.frozen && !b.lift) {   // (a flyer took it in the air: the floor is whole)
    const life = 1.5, f = tb / life;
    if (f < 1) for (let c = 0; c < (b.boss ? 9 : 7); c++) {
      const an = c / (b.boss ? 9 : 7) * 6.283 + R(c + 400) * 0.7, L = (16 + 20 * R(c + 420)) * big * Math.min(1, tb / 0.06); let x = b.x, y = b.fy;
      for (let s = 0; s < L; s++) { x += Math.cos(an) + (hash(c * 41 + s, 7, 5) - 0.5) * 1.2; y += Math.sin(an) * 0.28; if (f > 0.6 && bay(x, y) < (f - 0.6) / 0.4) continue; at(x, y, P.void, true); at(x, y + 1, s < L * 0.5 ? P.s5 : P.s4, true); }
    }
    if (tb < 0.9) for (const o of [-5, 4]) for (let q = 0; q < b.knock + 4; q++) if (bay(b.x + o + q, b.fy) > tb / 0.9) { at(b.x + o + q, b.fy + (o > 0 ? 1 : 0), P.u6, true); at(b.x + o + q, b.fy + 1 + (o > 0 ? 1 : 0), P.u4, true); }
    if (tb < 0.4) { const k = tb / 0.4, r = (14 + 62 * (1 - (1 - k) ** 2)) * big; for (let a = 0; a < 420; a++) { const an = a / 420 * 6.283; for (let w = 0; w < 3; w++) { const x = px + Math.cos(an) * (r - w), y = fy + Math.sin(an) * (r - w) * 0.2; if (bay(x, y) > k * 1.05) at(x, y, w ? P.u4 : P.u6, true); } } }
  }
  // the burst: a ragged star thrown forward, moon in pale steel, void round it; after the freeze it tears apart from the middle
  if (b.frozen || tb < b.starSec) {
    const S = b.starPx * (b.frozen ? 1 : 1.2), n = b.boss ? 11 : 9, tear = b.frozen ? 0 : 0.35 + 0.65 * tb / b.starSec;
    const rad = (an) => { const u = ((an / 6.283 + 1 + b.seed) % 1) * n, i = Math.floor(u), q = Math.abs(u - i - 0.5) * 2, o = i % 2 ? 0.45 + 0.25 * R(i + 500) : 0.8 + 0.3 * R(i + 500); return S * (0.3 + o * (1 - q) ** 1.35) * (1 + 0.25 * Math.cos(an)); };
    for (let j = -S * 1.5; j <= S * 1.5; j++) for (let i = -S * 1.8; i <= S * 1.8; i++) {
      const I = Math.round(i), J = Math.round(j), d = Math.hypot(I, J * 1.15), r = rad(Math.atan2(J * 1.15, I));
      if (d > r + 1.3 || (tear && (bay(px + I, py + J) < tear * 1.1 || d < r * tear * 0.8))) continue;
      at(px + I, py + J, d > r ? P.void : d > r * 0.74 ? P.s6 : tear ? P.s6 : P.moon);
    }
  }
  if (b.frozen) return;
  if (tb < b.ringSec) {   // the shock driven through him: a bow of force running on past, thick in its middle
    const k = tb / b.ringSec, r = (22 + 58 * (1 - (1 - k) ** 2)) * big;
    for (let a = -150; a <= 150; a++) { const u = a / 150, an = u * 1.15, th = Math.round(5 * (1 - u * u) * (1 - k * 0.6)); for (let w = 0; w <= th; w++) { const x = px + (r - w) * Math.cos(an), y = py + (r - w) * 0.8 * Math.sin(an); if (bay(x, y) > k * 1.05 - (w < 2 ? 0.15 : 0)) at(x, y, w < 2 && k < 0.6 ? P.moon : k < 0.5 ? P.s6 : P.s5); } }
  }
  for (let k = 0; k < b.sparks; k++) {   // sparks: off the steel, up and past him, each with a tail
    const back = k % 4 === 0, a = back ? Math.PI + (R(k) - 0.3) * 1.2 : -0.35 + (R(k) - 0.6) * 1.9, sp = (90 + R(k + 90) * 190) * (b.boss ? 1.2 : 1), life = 0.22 + R(k + 130) * 0.34; if (tb > life) continue;
    const f = tb / life, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp - 20, tail = 0.032 * (1 - f * 0.6);
    for (let q = 0; q <= 6; q++) { const s = Math.max(0, tb - tail * q / 6), y = py + vy * s + 260 * s * s; if (y < fy + 4) at(px + vx * s, y, q < 2 && f < 0.5 ? P.moon : f < 0.6 ? P.s6 : P.s5); }
  }
  for (let k = 0; k < b.chips; k++) {   // chips of stone: thrown, one bounce, then they lie there a moment
    const vx = (R(k + 160) - 0.3) * 150, v0 = -70 - R(k + 180) * 110, G = 520, y0 = -8 - R(k + 190) * 22 - b.lift, land = (-v0 + Math.sqrt(v0 * v0 - 2 * G * y0)) / G, gy = fy - 3 + Math.floor(R(k + 210) * 8), life = 1.0 + R(k + 220) * 0.4; if (tb > life) continue;
    const u = tb - land, bn = 0.18, x = b.x + vx * Math.min(tb, land) + (u > 0 ? vx * 0.4 * Math.min(u, bn) : 0), y = u < 0 ? gy + y0 + v0 * tb + G / 2 * tb * tb : u < bn ? gy - 26 * (u / bn) * (1 - u / bn) * 4 * 0.3 : gy, sz = R(k + 230) > 0.6 ? 3 : 2;
    if (tb > life - 0.2 && k % 2) continue;
    for (let j = 0; j < sz; j++) for (let i = 0; i < sz; i++) at(x + i, y - j, j === sz - 1 ? P.s6 : i ? P.s3 : P.s4);
  }
  if (!b.lift) for (let k = 0; k < b.dust; k++) {   // dust rolling out low, both ways
    const life = 0.4 + R(k + 200) * 0.45; if (tb > life) continue;
    const f = tb / life, dir = k % 3 ? 1 : -1, x = b.x + dir * (4 + 46 * R(k + 240) * (1 - (1 - f) ** 2)), y = b.fy - 1 - f * (4 + 9 * R(k + 260)), r = (2 + 4.5 * f) * (0.7 + 0.5 * R(k + 270));
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 1.6 <= r * r && bay(x + i, y + j) > 0.25 + f * 0.8) at(x + i, y + j, j < -r * 0.3 ? P.u6 : f < 0.5 ? P.u5 : P.u4);
  }
}
// #375, on a heavy hit: dust kicked along the floor at his feet; an answered hit flares its answer (the Ward's gold ring, Dutch's shield glint)
function heavyFx(m, lights) {
  const h = m.heavy, a = h.age;
  if (a < 0.45) for (let k = 0; k < 12; k++) {
    const r1 = hash(k, 7, 31), r2 = hash(k, 9, 37), q = a / 0.45;
    const px = Math.round(m.x + (r1 - 0.5) * 30 * (0.35 + q)), py = Math.round(CHAR_Y - 1 - q * (3 + 8 * r2));
    if (q < 0.9 - 0.3 * r2) put(px, py, 0.42 * (1 - q) + 0.12, M_STONE, 0);
  }
  if (h.answered && a < 0.3) {
    const q = a / 0.3, r = 10 + 12 * q, mat = h.answered === 'ward' ? M_LOOT : M_STONE;
    for (let s = 0; s < 72; s++) { const an = s / 72 * 6.283; if ((s & 1) && q > 0.5) continue; put(Math.round(m.x + Math.cos(an) * r), Math.round(CHAR_Y - 24 + Math.sin(an) * r * 1.2), 0.95 * (1 - q) + 0.1, mat, 1); }
    lights.push({ x: m.x, y: CHAR_Y - 24, r: 40, i: 0.9 * (1 - q), c: h.answered === 'ward' ? WARM : COLD });
  }
}
function bsStreak(bs, t) {
  let x0, x1, y0, y1, u;
  if (bs.mode === 'away') { [x0, y0] = bs.from; [x1, y1] = bs.spot; u = bs.u; }
  else if (bs.mode === 'back') { [x0, y0] = bs.spot; [x1, y1] = bs.home; u = bs.u; }
  else return;
  const hx = x0 + (x1 - x0) * u, hy = y0 + (y1 - y0) * u, len = Math.abs(hx - x0), dir = Math.sign(x1 - x0) || 1;
  for (let d = 0; d <= len; d++) {
    const x = Math.round(hx - dir * d), f = 1 - d / (len + 1), y = Math.round(hy + (y0 - hy) * (d / (len + 1)));
    for (let dy = -24; dy <= -6; dy++) {
      const w = 1 - Math.abs(dy + 15) / 10; if (w <= 0) continue;
      if (f * w * 1.4 < fxBay(x, y + dy)) continue;
      put(x, y + dy, 0.12 + 0.1 * w * f, M_DUSK, 2);
    }
    if (d % 9 === 3 && f > 0.4) fxp(x, y - 8 - (d % 5), FXC.copper);
  }
}
// over everything: the ember bracket on the target, the eyes, the vanish (smoke, dither-out, the afterimage), him
// behind the target, the dither back in at home
function bsOver(F, bs, t, lights) {
  const [hx, hy] = bs.home, a = bs.t;
  if (bs.tell) {   // the mark: four ember corners round the target, closing in
    const { x, y, boss } = bs.tell, w = boss ? 20 : 13, h = boss ? 62 : 44, c = Math.max(0, 3 - a * 30) | 0, top = y - h;
    for (const [cx, cy, dx, dy] of [[x - w - c, top - c, 1, 1], [x + w + c, top - c, -1, 1], [x - w - c, y + 2 + c, 1, -1], [x + w + c, y + 2 + c, -1, -1]])
      for (let k = 0; k < 4; k++) { fxp(cx + dx * k, cy, FXC.copper); fxp(cx, cy + dy * k, FXC.copper); }
  }
  if (bs.mode === 'tell' && FX.eyes) lights.push({ x: FX.eyes[0], y: FX.eyes[1], r: 16, i: 1.6, c: [1.8, 0.7, 0.3] });   // his eyes flare
  if (a >= bs.vanish && a < bs.vanish + 0.3) {   // the vanish: the afterimage fading, the smoke puff, him dithering out
    const q = (a - bs.vanish) / 0.3;
    if (bs.mode !== 'tell') {
      bsBlit(F, bsFigure(hx, hy, t), hx, false, 1 - q, [3 / 7, M_DUSK]);
      if (q < 0.15) bsBlit(F, bsFigure(hx, hy, t), hx, false, 1 - q / 0.15);
    }
    fxEach(228, 22, a - bs.vanish, 0.05, 0.25, 0.4, (i, ag, k, r) => {
      const x = hx - 4 + (r(3) - 0.5) * 26 * (0.4 + k), y = hy - 6 - r(4) * 34 - k * 8;
      const sz = 1 + Math.round(2 * (1 - k)); if ((1 - k) * 1.2 < fxBay(x, y)) return;
      for (let dx = 0; dx < sz; dx++) for (let dy = 0; dy < sz; dy++) put(x + dx, y + dy, 0.28 + 0.2 * r(5), M_STONE, 2);
    });
  }
  if (bs.mode === 'behind') {
    const [sx, sy] = bs.spot, k = Math.min(1, bs.since / 0.04);
    bsBlit(F, bsFigure(sx, sy, t, bs.pose, bs.q), sx, true, k);
    if (FX.eyes) lights.push({ x: 2 * sx - FX.eyes[0], y: FX.eyes[1], r: 10, i: 0.8, c: [1.6, 0.7, 0.35] });
    lights.push({ x: sx - 6, y: sy - 30, r: 46, i: 0.5, c: [1.4, 0.75, 0.45] });   // the ember round him, so he reads in the back lane
  }
  if (bs.mode === 'back' && bs.u > 0.7) bsBlit(F, bsFigure(hx, hy, t), hx, false, (bs.u - 0.7) / 0.3);   // home: dithering back in
}
