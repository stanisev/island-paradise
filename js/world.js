// Island Paradise — grid, island shape, coordinates, pathfinding
(function (IP) {
  const N = 56;          // grid size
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
  const LAYOUT1 = { c0: 15, r0: 19, rows: [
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

  // Classify each tile: 0 deep, 1 shallow, 2 sand, 3 grass.
  // Expansion 0 is exactly the painted layout; later expansions grow outward from it.
  IP.buildGrid = function (R, expand) {
    const g = new Uint8Array(N * N);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let t = layoutTile(c, r);
      if (expand > 0) {
        const f = IP.field(c + 0.5, r + 0.5, R);
        t = Math.max(t, f.grass < 0 ? 3 : f.coast < 0 ? 2 : 0);
      }
      g[r * N + c] = t;
    }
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
})(window.IP);
