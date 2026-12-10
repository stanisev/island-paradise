// Island Paradise — grid, island shape, coordinates, pathfinding
(function (IP) {
  const N = 72;          // grid size (was 56 before the bigger islands; game.js moves old saves over)
  const C = N / 2;       // island centre
  const TW = 64, TH = 32; // tile size in world px at zoom 1
  IP.N = N; IP.TW = TW; IP.TH = TH;

  // Wobbly coastline: smooth function of angle, fixed so that expansions only grow
  function shape(a) {
    return 1 + 0.11 * Math.sin(3 * a + 1.3) + 0.07 * Math.sin(5 * a + 0.4)
      + 0.05 * Math.sin(2 * a + 2.6) + 0.035 * Math.sin(7 * a + 2.1);
  }
  IP.sandW = (R) => 1.2 + 0.05 * R;
  IP.coastR = function (r, a) { return r * shape(a); };

  // Signed "distance" from the coast at continuous grid point (c, r) (cell centres at +0.5)
  // < 0 inside the land. Also returns grass edge distance.
  IP.field = function (c, r, R) {
    const dx = c - C, dy = r - C;
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const cr = R * shape(a);
    const sandW = IP.sandW(R);
    return { coast: d - cr, grass: d - (cr - sandW) };
  };

  // The starting island, tile for tile, from the person's painting References/island_layout_1.png:
  // a 10×10 square of grass (tiles 23–32) inside a sandy beach. s = sand, G = grass.
  const LAYOUT1 = { c0: C - 13, r0: C - 9, rows: [
    '.........~~~~.............',
    '........~sss~.............',
    '.......~~sss~~~~~~~.......',
    '......~ssssssssssss~......',
    '......~sGGGGGGGGGGs~~.....',
    '......~sGGGGGGGGGGsss~....',
    '......~sGGGGGGGGGGsss~....',
    '.....~~sGGGGGGGGGGsss~....',
    '.....~ssGGGGGGGGGGsss~....',
    '.....~ssGGGGGGGGGGss~.....',
    '.....sssGGGGGGGGGGss~.....',
    '....~sssGGGGGGGGGGsss~....',
    '.....sssGGGGGGGGGGss~.....',
    '.....~~sGGGGGGGGGGss~.....',
    '......~sssssssssssss~.....',
    '.......~~ssssss~~~~~~.....',
    '........~ssssss~..........',
  ] };
  function layoutTile(c, r) {
    const row = LAYOUT1.rows[r - LAYOUT1.r0];
    const ch = row && row[c - LAYOUT1.c0];
    return ch === 'G' ? 3 : ch === 's' ? 2 : 0;
  }

  // land only (0 water, 2 sand, 3 grass) for the first two islands: the painted layout, then a little wider
  function baseLand(R, expand) {
    const g = new Uint8Array(N * N);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let t = layoutTile(c, r);
      if (expand > 0) {
        const f = IP.field(c + 0.5, r + 0.5, R);
        t = Math.max(t, f.grass < 0 ? 3 : f.coast < 0 ? 2 : 0);
      }
      g[r * N + c] = t;
    }
    return g;
  }

  // ---- islands 3 and up, grown from island 2 like References/island_layout_3..6.png ----
  // A blocky grass heart made of tile-aligned patches, a wide beach all round with a wavy coast, and
  // sandy headlands to the left and right of the screen that carry small grass patches of their own.
  // Each island only adds to the one before (grass stays grass, land stays land), so nothing ends up in the sea.
  // [grass, sand] tiles for each island, scaled from the person's plot table (about 1.65 tiles a plot)
  const LEVEL_TILES = [null, null, [127, 121], [162, 137], [209, 151], [276, 184], [334, 252], [401, 309], [484, 371], [591, 467], [632, 579], [769, 731]];
  // headland grass patches: which island adds one, toward which side of the screen (u = c - r), and its size
  const HEADLANDS = { 4: { dir: -1, w: 3, h: 3 }, 6: { dir: 1, w: 4, h: 3 }, 8: { dir: -1, w: 4, h: 4 }, 9: { dir: 1, w: 5, h: 4 }, 11: { dir: 1, w: 5, h: 5 } };
  const MARGIN = 6; // tiles of sea kept between the island and the edge of the map
  const inside = (c, r) => c >= MARGIN && r >= MARGIN && c < N - MARGIN && r < N - MARGIN;
  // a smooth wobble in [-1, 1] for the coast (value noise on a 4-tile lattice)
  const wobble = (c, r) => {
    const S = 4, x = c / S, y = r / S, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const h = (a, b) => IP.hash2(a * 7 + 101, b * 13 + 57) * 2 - 1, sm = (t) => t * t * (3 - 2 * t);
    const a = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * sm(fx), b = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * sm(fx);
    return a + (b - a) * sm(fy);
  };
  // how far a tile is from the island's middle, stretched so islands grow wider across the screen than deep
  const spread = (c, r) => { const u = (c - r) / 1.35, v = c + r - 2 * C + 1; return Math.hypot(u, v) / Math.SQRT2; };
  let LEVELS = null;
  function growLevels() {
    LEVELS = [baseLand(0, 0), baseLand(IP.EXPANSIONS[1].r, 1)];
    const rnd = IP.rng(90210);
    const count = (g, t) => { let n = 0; for (let i = 0; i < g.length; i++) if (g[i] === t) n++; return n; };
    for (let L = 2; L < IP.EXPANSIONS.length; L++) {
      const g = LEVELS[L - 1].slice();
      const [gT, sT] = LEVEL_TILES[L] || LEVEL_TILES[LEVEL_TILES.length - 1];
      const isG = (c, r) => IP.inGrid(c, r) && g[r * N + c] === 3;
      // a grass patch out on a headland, with a sandy neck back to the island
      const hd = HEADLANDS[L];
      if (hd) {
        let c = C, r = C;
        while (isG(c, r) || isG(c + hd.dir, r - hd.dir)) { c += hd.dir; r -= hd.dir; }
        const pc = c + hd.dir * (2 + Math.ceil(hd.w / 2)), pr = r - hd.dir * (2 + Math.ceil(hd.w / 2)) + (L % 2 ? 1 : -1);
        for (let dr = 0; dr < hd.h; dr++) for (let dc = 0; dc < hd.w; dc++) { const x = pc - (hd.w >> 1) + dc, y = pr - (hd.h >> 1) + dr; if (inside(x, y)) g[y * N + x] = 3; }
        for (let k = -1; k <= (2 + Math.ceil(hd.w / 2)); k++) for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]) {
          const x = c + hd.dir * k + ox, y = r - hd.dir * k + oy; if (inside(x, y) && !g[y * N + x]) g[y * N + x] = 2;
        }
      }
      // grow the grass a patch at a time, always the patch that keeps the island most compact
      let grassN = count(g, 3);
      const edge = [];
      for (let guard = 0; grassN < gT && guard < 400; guard++) {
        edge.length = 0;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (isG(c, r)) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!isG(c + dc, r + dr)) edge.push([c + dc, r + dr, dc, dr]);
        let best = null;
        for (let t = 0; t < 40; t++) {
          const [ec, er, dc, dr] = edge[Math.floor(rnd() * edge.length)];
          const w = 2 + Math.floor(rnd() * (2 + L / 5)), h = 2 + Math.floor(rnd() * (2 + L / 5));
          // the patch touches the grass on the side it grows from, slid a little along that side
          const along = Math.floor(rnd() * (dc ? h : w));
          const c0 = dc ? (dc > 0 ? ec : ec - w + 1) : ec - along, r0 = dr ? (dr > 0 ? er : er - h + 1) : er - along;
          let add = 0, sum = 0, ok = true;
          for (let y = r0; y < r0 + h && ok; y++) for (let x = c0; x < c0 + w; x++) { if (!inside(x, y)) { ok = false; break; } if (!isG(x, y)) { add++; sum += spread(x, y); } }
          if (!ok || !add) continue;
          const score = sum / add + (grassN + add > gT + 8 ? 4 : 0) + rnd() * 0.6;
          if (!best || score < best.score) best = { score, c0, r0, w, h };
        }
        if (!best) break;
        for (let y = best.r0; y < best.r0 + best.h; y++) for (let x = best.c0; x < best.c0 + best.w; x++) if (!isG(x, y)) { g[y * N + x] = 3; grassN++; }
      }
      // the beach: everything within a wobbly distance of the grass, widened until it holds the sand it should
      const gl = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (isG(c, r)) gl.push(c, r);
      const dist = new Float32Array(N * N);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        let m = 1e9; for (let i = 0; i < gl.length; i += 2) { const d = (gl[i] - c) * (gl[i] - c) + (gl[i + 1] - r) * (gl[i + 1] - r); if (d < m) m = d; }
        dist[r * N + c] = Math.sqrt(m);
      }
      let out = g;
      for (let rho = 1; rho < 12; rho += 0.25) {
        const t = g.slice();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const i = r * N + c; if (t[i] || !inside(c, r)) continue;
          if (dist[i] <= rho + 1.4 * wobble(c, r)) t[i] = 2;
        }
        out = t;
        if (count(t, 2) >= sT) break;
      }
      LEVELS.push(out);
    }
    // how far each island reaches, for the camera and the terrain caches
    for (let L = 2; L < LEVELS.length; L++) {
      let m = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (LEVELS[L][r * N + c]) m = Math.max(m, Math.hypot(c + 0.5 - C, r + 0.5 - C));
      IP.EXPANSIONS[L].r = Math.max(IP.EXPANSIONS[L - 1].r, m / 1.2);
    }
  }

  // Classify each tile: 0 deep, 1 shallow, 2 sand, 3 grass.
  IP.buildGrid = function (R, expand) {
    let g;
    if (expand <= 1) g = baseLand(R, expand);
    else { if (!LEVELS) growLevels(); g = LEVELS[Math.min(expand, LEVELS.length - 1)].slice(); }
    // shallow water: within two tiles of land
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (g[r * N + c]) continue;
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr++) for (let dc = -2; dc <= 2; dc++) {
        const cc = c + dc, rr = r + dr;
        if (cc >= 0 && rr >= 0 && cc < N && rr < N && g[rr * N + cc] >= 2) { near = true; break; }
      }
      if (near) g[r * N + c] = 1;
    }
    return g;
  };

  IP.inGrid = (c, r) => c >= 0 && r >= 0 && c < N && r < N;
  IP.islandLevels = () => { if (!LEVELS) growLevels(); return LEVELS; };

  // ---- rotation (k quarter turns) ----
  IP.rot = function (c, r, k) {
    switch (k & 3) {
      case 0: return [c, r];
      case 1: return [N - 1 - r, c];
      case 2: return [N - 1 - c, N - 1 - r];
      default: return [r, N - 1 - c];
    }
  };
  IP.unrot = (c, r, k) => IP.rot(c, r, (4 - (k & 3)) & 3);
  // continuous version (for pixel field)
  IP.unrotF = function (c, r, k) {
    switch ((4 - (k & 3)) & 3) {
      case 0: return [c, r];
      case 1: return [N - r, c];
      case 2: return [N - c, N - r];
      default: return [r, N - c];
    }
  };

  // world position of tile centre (x, y) after rotation
  IP.tileToWorld = function (c, r, k) {
    const [a, b] = IP.rot(c, r, k);
    return { x: (a - b) * TW / 2, y: (a + b) * TH / 2 + TH / 2, depth: a + b };
  };
  // continuous (fractional tile coords, centres at +0.5 offsets already)
  IP.posToWorld = function (c, r, k) {
    // c, r are continuous tile-centre coordinates (tile centre = integer)
    const [a, b] = rotF(c, r, k);
    return { x: (a - b) * TW / 2, y: (a + b) * TH / 2 + TH / 2, depth: a + b };
  };
  function rotF(c, r, k) {
    switch (k & 3) {
      case 0: return [c, r];
      case 1: return [N - 1 - r, c];
      case 2: return [N - 1 - c, N - 1 - r];
      default: return [r, N - 1 - c];
    }
  }
  IP.worldToTile = function (x, y, k) {
    const a = Math.floor((y / (TH / 2) + x / (TW / 2)) / 2);
    const b = Math.floor((y / (TH / 2) - x / (TW / 2)) / 2);
    return IP.unrot(a, b, k);
  };

  // ---- seeded random ----
  IP.rng = function (seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return (s % 100000) / 100000;
    };
  };
  IP.hash2 = function (a, b) {
    let h = (a * 374761393 + b * 668265263) >>> 0;
    h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // ---- A* pathfinding on 8-neighbour grid ----
  IP.findPath = function (sc, sr, goals, passable) {
    // goals: Set of "c,r" keys; returns array of [c,r] (excluding start) or null
    const key = (c, r) => r * N + c;
    const goalSet = goals;
    if (goalSet.has(key(sc, sr))) return [];
    const open = [[sc, sr, 0]];
    const came = new Map();
    const cost = new Map([[key(sc, sr), 0]]);
    let gx = 0, gy = 0, gcount = 0;
    goalSet.forEach((k) => { gx += k % N; gy += Math.floor(k / N); gcount++; });
    gx /= gcount; gy /= gcount;
    const h = (c, r) => Math.hypot(c - gx, r - gy) * 0.9;
    let iter = 0;
    while (open.length && iter++ < 6000) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (open[i][2] < open[bi][2]) bi = i;
      const [c, r] = open.splice(bi, 1)[0];
      const kc = key(c, r);
      if (goalSet.has(kc)) {
        const path = [];
        let k = kc;
        while (k !== key(sc, sr)) { path.push([k % N, Math.floor(k / N)]); k = came.get(k); }
        return path.reverse();
      }
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const nc = c + dc, nr = r + dr;
        if (!IP.inGrid(nc, nr)) continue;
        const nk = key(nc, nr);
        if (!passable(nc, nr) && !goalSet.has(nk)) continue;
        if (dc && dr && (!passable(c + dc, r) || !passable(c, r + dr))) continue;
        const ncost = cost.get(kc) + (dc && dr ? 1.414 : 1);
        if (!cost.has(nk) || ncost < cost.get(nk)) {
          cost.set(nk, ncost);
          came.set(nk, kc);
          open.push([nc, nr, ncost + h(nc, nr)]);
        }
      }
    }
    return null;
  };
  growLevels(); // sizes every island now, so the camera knows how far each one reaches
})(window.IP);
