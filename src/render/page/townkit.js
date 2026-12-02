// ===========================================================================
// Town kit, 16-bit: uneven coursed masonry, Voronoi cobbles, hip / front-gable / cone roofs with shingle courses,
// framed windows, arched doors, props and plants. Lit from the upper left (the moon). Casters write their shadow
// length into the layer's DX (via DXV) and castShadows() lays the moon shadows and contact shadows down.
// ===========================================================================

// ---------------------------------------------------------------- surface shaders: (x, y) -> value offset
// masonry: courses of uneven height, stones of uneven length; joints dark (partly worn), each stone lit on its
// top and left edge, shaded on its right
function masonry(x0, y0, w, h, sd, o = {}) {
  const hmin = o.hmin ?? 3, hmax = o.hmax ?? 4, lmin = o.lmin ?? 4, lmax = o.lmax ?? 8;
  const J = o.joint ?? 0.2, VAR = o.vary ?? 0.14, HI = o.hi ?? 0.12, BR = o.bridge ?? 0.15, PAD = 10, N = h + 2 * PAD;
  const rowOf = new Int16Array(N), rowK = new Int8Array(N), rows = [];
  for (let y = 0, r = 0; y < N; r++) {
    const rh = hmin + Math.floor(hash(r, 1, sd) * (hmax - hmin + 1)), br = [];
    let x = -Math.floor(hash(r, 2, sd) * lmax) - 2, k = 0;
    while (x <= w + lmax) { br.push(x); x += lmin + Math.floor(hash(r, 10 + k++, sd) * (lmax - lmin + 1)); }
    br.push(x); rows.push({ rh, br });
    for (let k2 = 0; k2 < rh && y < N; k2++, y++) { rowOf[y] = r; rowK[y] = k2; }
  }
  return (x, y) => {
    const ly = Math.max(0, Math.min(N - 1, y - y0 + PAD)), lx = x - x0, r = rowOf[ly], k = rowK[ly], R = rows[r];
    let s = 0; while (s + 2 < R.br.length && R.br[s + 1] <= lx) s++;
    const a = R.br[s], b = R.br[s + 1];
    if (k === 0 || lx === a) return hash(x, y, sd + 7) < BR ? -J * 0.45 : -J;
    let d = (hash(r, s * 7 + 3, sd) - 0.5) * VAR;
    if (k === 1) d += HI; else if (k === R.rh - 1 && R.rh > 2) d -= HI * 0.4;
    if (lx === a + 1) d += HI * 0.45; else if (lx === b - 1) d -= HI * 0.6;
    return d;
  };
}
// slate / wood shingles: courses ch tall, tiles tw wide, staggered; a shadow under each course, odd tiles broken
function shingles(sd, o = {}) {
  const ch = o.ch ?? 3, tw = o.tw ?? 4, S = o.shadow ?? 0.13, VAR = o.vary ?? 0.05;
  return (x, y) => {
    const r = Math.floor(y / ch), k = y - r * ch, off = (r * 2 + Math.floor(hash(r, 0, sd) * 2)) % tw, c = Math.floor((x + off) / tw), lx = x + off - c * tw;
    let d = (hash(c, r, sd + 1) - 0.5) * VAR;
    const t = hash(c, r, sd + 2); if (t < 0.025) d -= 0.14; else if (t > 0.975) d += 0.08;
    if (k === ch - 1) d -= S; else if (k === 0) d += S * 0.45;
    if (lx === 0 && k > 0) d -= S * 0.45;
    return d;
  };
}

// ---------------------------------------------------------------- Voronoi cells (cobbles, rock, flagstones)

// ---------------------------------------------------------------- walls

// ---------------------------------------------------------------- roofs

// ---------------------------------------------------------------- openings

// ---------------------------------------------------------------- props
function sack(x, y, o = {}) {
  const rows = ['.oo.', 'oooo', 'oooo', '.oo.'];
  rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'o') put(x + i, y + j + 1, 0.72 - (i + j) * 0.07, o.mat ?? M_UMBER, 0); }));
  put(x + 1, y, 0.5, M_UMBER, 0); put(x + 2, y, 0.4, M_UMBER, 0);
}

// ---------------------------------------------------------------- plants

// ---------------------------------------------------------------- moon shadows + contact shadows on the ground
