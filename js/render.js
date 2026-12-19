// Island Paradise — camera, terrain caching, scene drawing and picking
(function (IP) {
  const G = IP.G, A = IP.ART;
  const N = IP.N, TW = IP.TW, TH = IP.TH;
  const R = {};
  IP.R = R;

  R.cam = { x: 0, y: N * TH / 2, zoom: 1.25, rot: 0 };
  R.fx = [];
  R.hover = null;       // {c,r}
  const hiCv = document.createElement('canvas'); // scratch canvas for brightening the islander's targets
  R.ghost = null;       // {id, c, r, ok, uid?}
  R.hoverObj = null;

  let cv, ctx, W = 0, H = 0, dpr = 1;

  R.init = function (canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    R.resize();
    G.on('grid', () => { coast = null; grass = null; });
    G.on('fx', (f) => R.fx.push({ ...f, t0: performance.now() }));
    const S = G.state();
    const p = IP.posToWorld(S.player.c, S.player.r, R.cam.rot);
    R.cam.x = p.x * 0.4; R.cam.y = p.y * 0.4 + (N * TH / 2) * 0.6;
  };

  R.resize = function () {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    grass = null;
  };

  // an object's mirrored side; quarter turns of the camera swap the sides too, so it keeps facing the same way on the island
  R.flipped = (o) => !!o.flip !== !!(R.cam.rot & 1);
  R.toScreen = (x, y) => [(x - R.cam.x) * R.cam.zoom + W / 2, (y - R.cam.y) * R.cam.zoom + H / 2];
  R.toWorld = (sx, sy) => [(sx - W / 2) / R.cam.zoom + R.cam.x, (sy - H / 2) / R.cam.zoom + R.cam.y];
  R.tileAt = function (sx, sy) { const [x, y] = R.toWorld(sx, sy); return IP.worldToTile(x, y, R.cam.rot); };

  R.setZoom = function (z, sx = W / 2, sy = H / 2) {
    z = Math.max(0.5, Math.min(2.4, z));
    const [wx, wy] = R.toWorld(sx, sy);
    R.cam.zoom = z;
    const [wx2, wy2] = R.toWorld(sx, sy);
    R.cam.x += wx - wx2; R.cam.y += wy - wy2;
    R.clampCam();
  };
  R.clampCam = function () {
    const rad = (IP.EXPANSIONS[G.state().expand].r + 4) * TW * 0.75;
    const c = IP.posToWorld(N / 2 - 0.5, N / 2 - 0.5, R.cam.rot);
    R.cam.x = Math.max(c.x - rad, Math.min(c.x + rad, R.cam.x));
    R.cam.y = Math.max(c.y - rad * 0.55, Math.min(c.y + rad * 0.55, R.cam.y));
  };
  R.rotate = function (d) {
    // keep the same tile at screen centre
    const [c, r] = R.tileAt(W / 2, H / 2);
    R.cam.rot = (R.cam.rot + d + 4) & 3;
    const p = IP.tileToWorld(c, r, R.cam.rot);
    R.cam.x = p.x; R.cam.y = p.y;
    coast = null; grass = null;
  };
  R.centerOn = function (c, r) { const p = IP.posToWorld(c, r, R.cam.rot); R.cam.x = p.x; R.cam.y = p.y; R.clampCam(); };

  // ======================= TERRAIN CACHES =======================
  const handImg = new Image(); if (IP.ASSET_URLS && IP.ASSET_URLS.ui_hand) handImg.src = IP.ASSET_URLS.ui_hand;
  let coast = null;   // {canvas, x, y, scale}
  let grass = null;   // {canvas, x, y, scale}

  function islandBounds(pad) {
    const R0 = IP.EXPANSIONS[G.state().expand].r;
    const rho = R0 * 1.3 + pad;
    const c = IP.posToWorld(N / 2 - 0.5, N / 2 - 0.5, R.cam.rot);
    const hx = rho * TW / 2 * Math.SQRT2, hy = rho * TH / 2 * Math.SQRT2;
    return { x0: c.x - hx, y0: c.y - hy, x1: c.x + hx, y1: c.y + hy, R0 };
  }

  // ---- coastline field: signed distance (in tiles) from the beach edge, built from the tile grid ----
  // Sand and grass tiles are land. The tile outline is rounded off (blur) so the beach follows the
  // tiles like the painted layout, with soft corners; then a distance transform gives the water bands.
  const SUB = 6; // samples per tile
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s2 = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s2 <= z[k]) { k--; s2 = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s2; z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function edt(bin, M) { // squared distance to nearest cell where bin is 1
    const INF = 1e20, out = new Float64Array(M * M), f = new Float64Array(M), d = new Float64Array(M), v = new Int32Array(M), z = new Float64Array(M + 1);
    for (let i = 0; i < M * M; i++) out[i] = bin[i] ? 0 : INF;
    for (let x = 0; x < M; x++) { for (let y = 0; y < M; y++) f[y] = out[y * M + x]; edt1(f, M, d, v, z); for (let y = 0; y < M; y++) out[y * M + x] = d[y]; }
    for (let y = 0; y < M; y++) { for (let x = 0; x < M; x++) f[x] = out[y * M + x]; edt1(f, M, d, v, z); for (let x = 0; x < M; x++) out[y * M + x] = d[x]; }
    return out;
  }
  function boxBlur(a, M, rad) {
    const t = new Float32Array(M * M), o = new Float32Array(M * M), w = 2 * rad + 1;
    for (let y = 0; y < M; y++) { let acc = 0; for (let x = -rad; x <= rad; x++) acc += a[y * M + Math.min(M - 1, Math.max(0, x))]; for (let x = 0; x < M; x++) { t[y * M + x] = acc / w; acc += a[y * M + Math.min(M - 1, x + rad + 1)] - a[y * M + Math.max(0, x - rad)]; } }
    for (let x = 0; x < M; x++) { let acc = 0; for (let y = -rad; y <= rad; y++) acc += t[Math.min(M - 1, Math.max(0, y)) * M + x]; for (let y = 0; y < M; y++) { o[y * M + x] = acc / w; acc += t[Math.min(M - 1, y + rad + 1) * M + x] - t[Math.max(0, y - rad) * M + x]; } }
    return o;
  }
  function coastField() {
    const grid = G.grid(), M = N * SUB;
    let f = new Float32Array(M * M);
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) f[j * M + i] = grid[((j / SUB) | 0) * N + ((i / SUB) | 0)] >= 2 ? 1 : 0;
    f = boxBlur(boxBlur(f, M, 2), M, 2); // round the tile corners
    const land = new Uint8Array(M * M), sea = new Uint8Array(M * M);
    for (let i = 0; i < M * M; i++) { land[i] = f[i] >= 0.5 ? 1 : 0; sea[i] = 1 - land[i]; }
    const dl = edt(land, M), ds = edt(sea, M);
    let sd = new Float32Array(M * M);
    for (let i = 0; i < M * M; i++) sd[i] = (Math.sqrt(dl[i]) - Math.sqrt(ds[i])) / SUB; // >0 water, <0 land
    sd = boxBlur(sd, M, 1);
    // grass: signed distance to the turf (tiles, >0 outside), from the hard tile outline
    const gin = new Uint8Array(M * M), gout = new Uint8Array(M * M);
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const v = grid[((j / SUB) | 0) * N + ((i / SUB) | 0)] === 3 ? 1 : 0; gin[j * M + i] = v; gout[j * M + i] = 1 - v; }
    const dg = edt(gin, M), dn = edt(gout, M), gd = new Float32Array(M * M);
    for (let i = 0; i < M * M; i++) gd[i] = (Math.sqrt(dg[i]) - Math.sqrt(dn[i])) / SUB;
    return { sd, gd, M };
  }
  function sampleSd(F, uc, ur) {
    const x = uc * SUB - 0.5, y = ur * SUB - 0.5, M = F.M;
    const x0 = Math.max(0, Math.min(M - 2, Math.floor(x))), y0 = Math.max(0, Math.min(M - 2, Math.floor(y)));
    const fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0));
    const a = F.sd[y0 * M + x0], b = F.sd[y0 * M + x0 + 1], c = F.sd[(y0 + 1) * M + x0], d = F.sd[(y0 + 1) * M + x0 + 1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }

  // Beach and shallows painted after References/island_layout_1.png: golden sand with darker spots,
  // a wet-sand band and thin orange rim at the shore, white surf, a pale aqua shelf dotted with foam,
  // and a light outline where it meets the open sea.
  function buildCoast() {
    const b = islandBounds(4);
    const ww = b.x1 - b.x0, hh = b.y1 - b.y0;
    const scale = Math.min(2, Math.sqrt(5e6 / (ww * hh)));
    const w = Math.ceil(ww * scale), h = Math.ceil(hh * scale);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d');
    const img = cx.createImageData(w, h);
    const d = img.data;
    const k = R.cam.rot, grid = G.grid();
    const F = coastField();
    const isGrass = (uc, ur) => { const cc = Math.floor(uc), rr = Math.floor(ur); return IP.inGrid(cc, rr) && grid[rr * N + cc] === 3; };
    for (let py = 0; py < h; py++) {
      const wy = b.y0 + py / scale;
      for (let px = 0; px < w; px++) {
        const wx = b.x0 + px / scale;
        const ra = (wy / (TH / 2) + wx / (TW / 2)) / 2, rb = (wy / (TH / 2) - wx / (TW / 2)) / 2;
        const [uc, ur] = IP.unrotF(ra, rb, k);
        if (uc < 0 || ur < 0 || uc >= N || ur >= N) continue;
        const wob = Math.sin(uc * 5.3 + ur * 1.7) * 0.045 + Math.sin(ur * 4.1 - uc * 2.9 + 1.3) * 0.04 + Math.sin((uc + ur) * 9.7) * 0.015;
        const s = sampleSd(F, uc, ur) + wob;
        if (s > 1.35) continue;
        const i = (py * w + px) * 4;
        let r, g, bl, a = 255;
        if (s > 1.12) { r = 71; g = 219; bl = 238; a = Math.max(0, 1 - (s - 1.12) / 0.23) * 255; // blend into the sea
        } else if (s > 1.04) { r = 128; g = 236; bl = 242; // light outline of the shelf
        } else if (s > 0.27) {
          const t = (s - 0.27) / 0.77; // pale aqua shelf, a touch greener near the surf
          r = 127 + 4 * t; g = 233 + 9 * t; bl = 205 + 37 * t;
          // dotted foam line just outside the surf
          if (s > 0.3 && s < 0.44) {
            const along = (uc - ur) * 3.1 + (uc + ur) * 3.1;
            const dd = Math.abs(along - Math.round(along)) * 1.6 + Math.abs(s - 0.37) * 7;
            if (dd < 0.42) { const m = dd < 0.3 ? 1 : (0.42 - dd) / 0.12; r += (250 - r) * m; g += (254 - g) * m; bl += (250 - bl) * m; }
          }
        } else if (s > 0.02) { r = 254; g = 255; bl = 254; // white surf
          if (s > 0.23) { r = 200; g = 245; bl = 228; }
        } else if (s > -0.035) { r = 186; g = 140; bl = 38; // thin orange rim
        } else if (s > -0.4) {
          const t = Math.min(1, (-s - 0.035) / 0.365); // wet sand fading into dry sand
          const e = t < 0.85 ? 0 : (t - 0.85) / 0.15;
          r = 220 + 33 * e; g = 175 + 54 * e; bl = 65 + 52 * e;
        } else {
          r = 253; g = 229; bl = 117;
          // darker sandy spots
          const sx = uc * 2.6, sy = ur * 2.6, ix = Math.floor(sx), iy = Math.floor(sy);
          const hsh = IP.hash2(ix, iy);
          if (hsh > 0.55) {
            const ox = ix + 0.2 + 0.6 * IP.hash2(iy + 17, ix + 3), oy = iy + 0.2 + 0.6 * IP.hash2(ix + 41, iy + 9);
            const rad = 0.1 + 0.12 * IP.hash2(ix + 5, iy + 77);
            const q = Math.hypot(sx - ox, (sy - oy)) / rad;
            if (q < 1) { const m = q < 0.75 ? 1 : (1 - q) / 0.25; r -= 6 * m; g -= 30 * m; bl -= 37 * m; }
          }
          if (isGrass(uc - 0.3, ur - 0.3) && isGrass(uc + 0.3, ur + 0.3) && isGrass(uc - 0.3, ur + 0.3) && isGrass(uc + 0.3, ur - 0.3)) { r = 150; g = 195; bl = 20; } // under the turf
        }
        d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = a;
      }
    }
    cx.putImageData(img, 0, 0);
    coast = { canvas: c, x: b.x0, y: b.y0, scale };
  }

  // ---- GPU coast: the same beach and shallows, drawn per screen pixel (crisp at any zoom) with moving surf ----
  const COAST_FS = `#version 300 es
precision highp float;
uniform sampler2D uF;
uniform vec2 uCam, uRes;
uniform float uZoom, uDpr, uT, uN;
uniform int uInv;
out vec4 o;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 C(int r, int g, int b) { return vec3(r, g, b) / 255.0; }
float over(float s, float a, float aa) { return smoothstep(a - aa, a + aa, s); } // 1 where s > a
void main() {
  vec2 css = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 w = uCam + (css - uRes * 0.5) / uZoom;
  float ra = (w.y / 16.0 + w.x / 32.0) * 0.5, rb = (w.y / 16.0 - w.x / 32.0) * 0.5;
  vec2 u;
  if (uInv == 0) u = vec2(ra, rb); else if (uInv == 1) u = vec2(uN - rb, ra); else if (uInv == 2) u = vec2(uN - ra, uN - rb); else u = vec2(rb, uN - ra);
  if (u.x < 0.0 || u.y < 0.0 || u.x >= uN || u.y >= uN) { o = vec4(0); return; }
  vec2 F = texture(uF, u / uN).rg;
  float wob = sin(u.x * 5.3 + u.y * 1.7) * 0.045 + sin(u.y * 4.1 - u.x * 2.9 + 1.3) * 0.04 + sin((u.x + u.y) * 9.7) * 0.015;
  float s = F.r + wob;
  if (s > 1.4) { o = vec4(0); return; }
  float aa = max(fwidth(s) * 0.7, 0.0015);
  float ang = atan(u.y - uN * 0.5, u.x - uN * 0.5);
  float t = uT;

  // --- water side, from the open sea inwards ---
  float A = 1.0 - smoothstep(1.12, 1.38, s);
  float ring = 1.06 + 0.025 * sin(t * 0.9 + ang * 4.0) + 0.015 * sin(t * 1.7 - ang * 7.0);
  vec3 col = mix(C(128, 236, 242), C(84, 223, 240), over(s, ring + 0.07, aa));
  float st = clamp((s - 0.27) / 0.77, 0.0, 1.0);
  vec3 shelf = mix(C(127, 233, 205), C(131, 242, 242), st);
  shelf += (vn(u * 2.2 + vec2(t * 0.15, -t * 0.1)) - 0.5) * 0.035; // gentle caustic shimmer
  col = mix(shelf, col, over(s, ring, aa));

  // foam bubbles drifting on the shelf
  {
    vec2 q = (u + vec2(t * 0.035, -t * 0.025)) * 4.4;
    vec2 id = floor(q), fq = fract(q) - 0.5;
    vec2 jit = vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5;
    vec2 cen = (id + 0.5 + jit * 0.5) / 4.4 - vec2(t * 0.035, -t * 0.025);
    float sc = texture(uF, cen / uN).r + sin(cen.x * 5.3 + cen.y * 1.7) * 0.045 + sin(cen.y * 4.1 - cen.x * 2.9 + 1.3) * 0.04 + sin((cen.x + cen.y) * 9.7) * 0.015;
    float bandC = 0.38 + 0.03 * sin(t * 1.1 + ang * 3.0);
    float inBand = 1.0 - smoothstep(0.045, 0.1, abs(sc - bandC));
    float rad = (0.17 + 0.09 * h21(id + 1.3)) * (0.85 + 0.15 * sin(t * 2.0 + h21(id) * 6.3));
    vec2 dq = fq - jit * 0.5;
    float dd = length(dq);
    float px = fwidth(q.x) * 0.8;
    float dot_ = (1.0 - smoothstep(rad - px, rad + px, dd)) * inBand * step(0.12, h21(id + 9.9));
    col = mix(col, C(250, 254, 250), dot_);
  }

  // --- waves washing up the beach ---
  float ph = t / 4.6 + 0.12 * sin(ang * 3.0) + 0.08 * sin(ang * 5.0 + 1.0);
  float f = fract(ph);
  float reach = f < 0.3 ? 1.0 - pow(1.0 - f / 0.3, 2.0) : 1.0 - smoothstep(0.0, 1.0, (f - 0.3) / 0.7);
  float lace = (vn(u * vec2(9.0, 9.0) + vec2(t * 0.6, 0.0)) - 0.5) * 0.05;
  float L = 0.05 - 0.22 * reach + lace;              // inner edge of the surf
  float O = 0.27 + 0.02 * sin(ang * 7.0 + t * 1.3);  // breaker line

  // incoming swell line, rolling in from the shelf to the breakers
  float g = clamp((f - 0.5) / 0.5, 0.0, 1.0);
  float Wl = 0.78 - 0.48 * g;
  float swell = (1.0 - smoothstep(0.015, 0.035 + aa, abs(s - Wl))) * sin(3.14159 * g) * 0.75;
  col = mix(col, C(236, 253, 248), swell);

  // --- land side ---
  vec3 sand = C(253, 229, 117);
  sand *= 1.0 + (vn(u * 14.0) - 0.5) * 0.04 + (vn(u * 3.0) - 0.5) * 0.03;
  {
    vec2 q = u * 2.6, id = floor(q);
    if (h21(id) > 0.5) {
      vec2 c = id + 0.2 + 0.6 * vec2(h21(id + 17.0), h21(id + 41.0));
      float rr = 0.1 + 0.12 * h21(id + 5.0);
      vec2 d = (q - c) / rr;
      float k2 = length(d) + (vn(q * 9.0) - 0.5) * 0.25;
      float px = fwidth(q.x) / rr;
      sand = mix(sand, C(247, 199, 80), 1.0 - smoothstep(1.0 - px, 1.0 + px, k2));
    }
    vec2 q2 = u * 6.0, id2 = floor(q2);
    if (h21(id2 + 2.0) > 0.82) {
      vec2 c = id2 + 0.3 + 0.4 * vec2(h21(id2 + 11.0), h21(id2 + 23.0));
      float rr = 0.12 + 0.06 * h21(id2 + 8.0), k2 = length(q2 - c) / rr, px = fwidth(q2.x) / rr;
      sand = mix(sand, C(246, 205, 95), 1.0 - smoothstep(1.0 - px, 1.0 + px, k2));
    }
  }
  float ao = 1.0 - smoothstep(0.0, 0.35, F.g);
  sand *= 1.0 - 0.06 * ao * step(0.0, F.g);
  sand = mix(sand, C(150, 195, 20), 1.0 - smoothstep(-0.22, -0.18, F.g)); // under the turf
  float wetT = smoothstep(-0.3, -0.04, s);
  vec3 land = mix(sand, C(226, 180, 70), wetT * wetT * 0.9);
  // freshly washed sand: darker and glossy where the last wave reached
  float recede = f >= 0.3 ? 1.0 - (f - 0.3) / 0.7 : 0.0;
  float film = over(s, L, aa) * (1.0 - over(s, 0.0, aa)) * step(-0.25, s);
  land = mix(land, C(208, 160, 56), (1.0 - over(s, L, aa)) * over(s, -0.19, aa) * recede * 0.55);
  land = mix(land, C(186, 140, 38), over(s, -0.035, aa));            // thin orange rim
  land = mix(land, mix(C(160, 236, 214), C(230, 250, 240), 0.35), film * 0.6); // thin water over the sand

  // combine: land below 0.02, water above
  vec3 res = mix(land, col, over(s, 0.02, aa));
  float Aall = mix(1.0, A, over(s, 0.02, aa));
  // white surf from the washing edge out to the breakers, with a softer outer fringe
  float surf = over(s, L, aa) * (1.0 - over(s, O, aa));
  vec3 surfC = mix(C(255, 255, 254), C(200, 245, 228), over(s, O - 0.04, aa));
  float bub = smoothstep(0.62, 0.7, vn(u * 22.0 + vec2(0.0, t * 0.8))) * (1.0 - over(s, L + 0.07, aa));
  res = mix(res, surfC, surf * (1.0 - bub * 0.6));
  Aall = max(Aall, surf);
  o = vec4(res * Aall, Aall);
}`;
  const COAST_VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const GLC = { tried: false, gl: null, cv: null, prog: null, tex: null, loc: {} };
  function glCoastInit() {
    GLC.tried = true;
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, alpha: true });
      if (!gl) return;
      // if the graphics card drops the shader's context, paint the beach the plain way instead of leaving it blank
      c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); GLC.gl = null; coast = null; });
      c.addEventListener('webglcontextrestored', () => { GLC.tried = false; coast = null; });
      const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, COAST_VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, COAST_FS));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      for (const n of ['uF', 'uCam', 'uRes', 'uZoom', 'uDpr', 'uT', 'uN', 'uInv']) GLC.loc[n] = gl.getUniformLocation(p, n);
      GLC.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, GLC.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindVertexArray(gl.createVertexArray());
      GLC.gl = gl; GLC.cv = c; GLC.prog = p;
    } catch (e) { console.warn('coast shader off:', e); GLC.gl = null; }
  }
  function buildCoastGL() {
    const F = coastField(), gl = GLC.gl, M = F.M, data = new Float32Array(M * M * 2);
    for (let i = 0; i < M * M; i++) { data[i * 2] = F.sd[i]; data[i * 2 + 1] = F.gd[i]; }
    gl.bindTexture(gl.TEXTURE_2D, GLC.tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, M, M, 0, gl.RG, gl.FLOAT, data);
    coast = { gl: true };
  }
  function drawCoastGL(t) {
    const gl = GLC.gl, c = GLC.cv;
    if (gl.isContextLost()) { GLC.gl = null; coast = null; return; }
    if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
    gl.viewport(0, 0, c.width, c.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(GLC.prog);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, GLC.tex);
    const L = GLC.loc;
    gl.uniform1i(L.uF, 0); gl.uniform2f(L.uCam, R.cam.x, R.cam.y); gl.uniform2f(L.uRes, c.width / dpr, c.height / dpr);
    gl.uniform1f(L.uZoom, R.cam.zoom); gl.uniform1f(L.uDpr, dpr); gl.uniform1f(L.uT, t % 10000); gl.uniform1f(L.uN, N);
    gl.uniform1i(L.uInv, (4 - (R.cam.rot & 3)) & 3);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
  }

  // grass look taken from the person's painted grass tile (img/tile_grass.webp):
  // its colours fill the whole turf as one seamless surface, and its tufts are cut out as soft-edged decals
  const GRASS = { top: '#94c801', top2: '#94c801', lipL: '#4f8a02', lipR: '#3c7601', lipLine: '#2a6a03', hi: '#a8d603', decals: [] }; // colours sampled from References/island_layout_1.png
  (function loadGrassDecals() {
    const u = IP.ASSET_URLS && IP.ASSET_URLS.tile_grass; if (!u) return;
    const im = new Image();
    im.onload = () => {
      // tuft centres and radii in the 236-px-wide picture
      for (const [x, y, r] of [[132, 52, 17], [88, 77, 14], [142, 82, 13], [50, 64, 12], [95, 37, 12], [190, 64, 12]]) {
        const d = document.createElement('canvas'); d.width = d.height = r * 2;
        const g = d.getContext('2d');
        g.drawImage(im, x - r, y - r, r * 2, r * 2, 0, 0, r * 2, r * 2);
        g.globalCompositeOperation = 'destination-in';
        const rg = g.createRadialGradient(r, r, r * 0.45, r, r, r); rg.addColorStop(0, '#000'); rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(0, 0, r * 2, r * 2);
        GRASS.decals.push(d);
      }
      grass = null; // rebuild the turf with the decals
    };
    im.src = u;
  })();
  function buildGrass() {
    const grid = G.grid();
    const k = R.cam.rot;
    const b = islandBounds(1);
    const ww = b.x1 - b.x0, hh = b.y1 - b.y0 + 12;
    const scale = Math.min(R.cam.zoom * dpr, 4096 / Math.max(ww, hh));
    const c = document.createElement('canvas');
    c.width = Math.ceil(ww * scale); c.height = Math.ceil(hh * scale);
    const g = c.getContext('2d');
    g.scale(scale, scale); g.translate(-b.x0, -b.y0);
    const isG = (cc, rr) => IP.inGrid(cc, rr) && grid[rr * N + cc] === 3;
    const tiles = [];
    for (let r = 0; r < N; r++) for (let cc = 0; cc < N; cc++) if (grid[r * N + cc] === 3) tiles.push([cc, r]);
    // rotated neighbours: screen-down-left = (a, b+1), screen-down-right = (a+1, b)
    const nb = (cc, rr, da, db) => { const [a, bb] = IP.rot(cc, rr, k); const [uc, ur] = IP.unrot(a + da, bb + db, k); return isG(uc, ur); };
    // ---- wavy turf edge, like the painted grass tile ----
    // offsets are 0 at both corners so neighbouring edges join up; they depend on world position so they stay put
    const AMP = 3.2, STEPS = 16;
    const wave = (ax, ay, bx, by, px, py) => {
      let nx = by - ay, ny = -(bx - ax); const l = Math.hypot(nx, ny); nx /= l; ny /= l;
      if ((ax + bx) / 2 - px) { if (nx * ((ax + bx) / 2 - px) + ny * ((ay + by) / 2 - py) < 0) { nx = -nx; ny = -ny; } }
      else if (ny * ((ay + by) / 2 - py) < 0) { nx = -nx; ny = -ny; }
      const h1 = IP.hash2(Math.round(ax + bx), Math.round(ay + by)), h2 = IP.hash2(Math.round(ay * 3 + bx), Math.round(ax - by));
      const pts = [];
      for (let i = 0; i <= STEPS; i++) {
        const f = i / STEPS;
        const o = AMP * (0.55 * Math.sin(Math.PI * f * 3 + 0) * (0.6 + h1 * 0.8) + 0.35 * Math.sin(Math.PI * f * 5) * (h2 - 0.3) + 0.25 * Math.sin(Math.PI * f * 11) * (h1 - 0.5))
          * Math.min(1, f * 6, (1 - f) * 6);
        pts.push([ax + (bx - ax) * f + nx * o, ay + (by - ay) * f + ny * o]);
      }
      return { pts, nx, ny };
    };
    const edgesOf = (cc, r, p) => {
      const L = [p.x - 32.5, p.y], T = [p.x, p.y - 16.5], Rr = [p.x + 32.5, p.y], B = [p.x, p.y + 16.5];
      const e = [];
      if (!nb(cc, r, -1, 0)) e.push({ a: L, b: T, side: 'tl' });
      if (!nb(cc, r, 0, -1)) e.push({ a: T, b: Rr, side: 'tr' });
      if (!nb(cc, r, 0, 1)) e.push({ a: L, b: B, side: 'bl' });
      if (!nb(cc, r, 1, 0)) e.push({ a: B, b: Rr, side: 'br' });
      return e.map((x) => ({ ...x, w: wave(x.a[0], x.a[1], x.b[0], x.b[1], p.x, p.y) }));
    };
    const edgeList = [];
    const circ = (q, rad, dy = 0) => { g.moveTo(q[0] + rad, q[1] + dy); g.arc(q[0], q[1] + dy, rad, 0, Math.PI * 2); };
    // turf tops
    // one path for every tile, filled once: tiles filled one by one leave hairline seams where their edges meet
    g.fillStyle = GRASS.top;
    g.beginPath();
    for (const [cc, r] of tiles) {
      const p = IP.tileToWorld(cc, r, k);
      g.moveTo(p.x, p.y - 16.6); g.lineTo(p.x + 32.8, p.y); g.lineTo(p.x, p.y + 16.6); g.lineTo(p.x - 32.8, p.y); g.closePath();
      for (const e of edgesOf(cc, r, p)) edgeList.push(e);
    }
    g.fill();
    // carve each open edge into its wave: erase a strip inside the straight edge, then refill up to the wavy line
    for (const e of edgeList) {
      const { pts, nx, ny } = e.w, D = AMP + 0.8;
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.moveTo(e.a[0] + 0.01, e.a[1]); g.lineTo(e.b[0], e.b[1]); g.lineTo(e.b[0] - nx * D, e.b[1] - ny * D); g.lineTo(e.a[0] - nx * D, e.a[1] - ny * D); g.closePath(); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.beginPath(); g.moveTo(e.a[0] - nx * D, e.a[1] - ny * D); g.lineTo(e.b[0] - nx * D, e.b[1] - ny * D);
      for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath(); g.fill();
    }
    // soft light and shade patches across the turf
    g.globalCompositeOperation = 'source-atop';
    for (const [cc, r] of tiles) {
      const p = IP.tileToWorld(cc, r, k), h = IP.hash2(cc * 13 + 5, r * 7 + 3);
      if (h < 0.35) continue;
      const [ox, oy] = A.tp(0.2 + IP.hash2(cc, r * 5) * 0.6, 0.2 + IP.hash2(cc * 9, r) * 0.6);
      const x = p.x + ox, y = p.y + oy, rad = 16 + 18 * IP.hash2(cc * 3, r * 3);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      const c0 = h > 0.7 ? 'rgba(178,222,40,0.35)' : 'rgba(110,170,0,0.22)';
      rg.addColorStop(0, c0); rg.addColorStop(1, c0.replace(/[\d.]+\)$/, '0)'));
      g.save(); g.translate(x, y); g.scale(1, 0.5); g.translate(-x, -y);
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // soft lighter band just inside the edges that face up, and a thin slightly darker line on the edge itself
    const strokeWave = (e, off) => { g.beginPath(); e.w.pts.forEach((q, i) => (i ? g.lineTo(q[0] - e.w.nx * off, q[1] - e.w.ny * off) : g.moveTo(q[0] - e.w.nx * off, q[1] - e.w.ny * off))); g.stroke(); };
    g.lineJoin = g.lineCap = 'round';
    for (const e of edgeList) {
      if (e.side !== 'tl' && e.side !== 'tr') continue;
      g.strokeStyle = 'rgba(176,220,30,0.45)'; g.lineWidth = 2.4; strokeWave(e, 2.4);
      g.strokeStyle = 'rgba(112,170,2,0.7)'; g.lineWidth = 0.9; strokeWave(e, 0.35);
    }
    // everything below goes underneath the turf
    g.globalCompositeOperation = 'destination-over';
    // a slim raised edge on the sides that face the viewer, shaded through several greens
    const LIP = 4;
    const SHADES = { bl: ['#86c002', '#6ea802', '#5a9402'], br: ['#7ab402', '#629c02', '#4f8802'] };
    for (const e of edgeList) {
      if (e.side !== 'bl' && e.side !== 'br') continue;
      const pts = e.w.pts;
      let y0 = 1e9, y1 = -1e9; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const gr = g.createLinearGradient(0, y0, 0, y1 + LIP);
      const sh = SHADES[e.side]; gr.addColorStop(0, sh[0]); gr.addColorStop(0.55, sh[1]); gr.addColorStop(1, sh[2]);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1] - 1); for (const q of pts) g.lineTo(q[0], q[1] - 1);
      for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + LIP);
      g.closePath(); g.fill();
    }
    // small soft shadow on the sand just below it
    g.strokeStyle = 'rgba(160,115,25,0.13)'; g.lineWidth = 2.2;
    for (const e of edgeList) if (e.side === 'bl' || e.side === 'br') { g.beginPath(); e.w.pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1] + LIP + 0.8) : g.moveTo(q[0], q[1] + LIP + 0.8))); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    // tufts
    for (const [cc, r] of tiles) {
      const p = IP.tileToWorld(cc, r, k);
      for (let i = 0; i < 3; i++) {
        const u = IP.hash2(cc * 7 + i, r * 3 + 1), v = IP.hash2(cc * 5 + 2, r * 11 + i);
        if (IP.hash2(cc + i * 13, r + 7) > 0.65) continue;
        const [ox, oy] = A.tp(0.15 + u * 0.7, 0.15 + v * 0.7);
        const x = p.x + ox, y = p.y + oy;
        if (GRASS.decals.length) {
          const d = GRASS.decals[Math.floor(IP.hash2(cc * 11 + i, r * 13) * GRASS.decals.length) % GRASS.decals.length];
          const sz = d.width * 0.34; // same scale as the painted tile (236 px ≈ one 64-px cell + rim)
          g.drawImage(d, x - sz / 2, y - sz * 0.6, sz, sz);
        } else {
          g.strokeStyle = 'rgba(70,120,30,0.55)'; g.lineWidth = 1.2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x - 1, y); g.lineTo(x + 1, y - 4); g.lineTo(x + 2, y); g.lineTo(x + 4, y - 2.5); g.stroke();
        }
      }
      if (IP.hash2(cc * 3, r * 17) > 0.94) { // tiny flowers
        const [ox, oy] = A.tp(0.5, 0.4);
        g.fillStyle = '#fff7e0'; for (const [a, bb] of [[0, 0], [3, 1], [-2, 2]]) { g.beginPath(); g.arc(p.x + ox + a, p.y + oy + bb, 1.3, 0, 7); g.fill(); }
      }
    }
    grass = { canvas: c, x: b.x0, y: b.y0, scale, zoom: R.cam.zoom };
  }

  let grassTimer = 0;
  function ensureCaches(nowMs) {
    if (!GLC.tried) glCoastInit();
    if (!coast) { if (GLC.gl) { try { buildCoastGL(); } catch (e) { console.warn(e); GLC.gl = null; } } if (!coast) buildCoast(); }
    if (!grass) buildGrass();
    else if (Math.abs(grass.zoom - R.cam.zoom) > 0.01) {
      if (!grassTimer) grassTimer = nowMs;
      if (nowMs - grassTimer > 180) { grassTimer = 0; buildGrass(); }
    } else grassTimer = 0;
  }

  // ======================= AMBIENT =======================
  const sharks = [0, 1, 2].map((i) => ({ a: i * 2.1, sp: 0.05 + i * 0.015, off: 5 + i * 1.6, dir: i % 2 ? 1 : -1 }));
  const gulls = [0, 1].map((i) => ({ x: -800 + i * 900, y: 200 + i * 220, sp: 40 + i * 12, ph: i }));
  let splash = null;
  const ship = { a: -2.0 };
  const seedOf = (u) => { let h = 0; for (const ch of String(u)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h * 0.37; };
  const glints = Array.from({ length: 70 }, (_, i) => ({ u: Math.random(), v: Math.random(), ph: Math.random() * 6 }));

  // ======================= DRAW =======================
  function itemDepth(o, k) {
    const it = IP.ITEMS[o.id];
    const s = it.size || 1;
    let best = -1e9;
    for (let dr = 0; dr < s; dr++) for (let dc = 0; dc < s; dc++) {
      const [a, b] = IP.rot(o.c + dc, o.r + dr, k); best = Math.max(best, a + b);
    }
    return best;
  }
  function itemOrigin(o, k) {
    const it = IP.ITEMS[o.id];
    if ((it.size || 1) === 2) {
      const p = IP.posToWorld(o.c + 0.5, o.r + 0.5, k);
      return p;
    }
    return IP.tileToWorld(o.c, o.r, k);
  }
  R.itemOrigin = itemOrigin;

  function diamondPath(x, y) { ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 32, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 32, y); ctx.closePath(); }

  R.drawables = [];

  R.frame = function (tMs) {
    const t = tMs / 1000;
    const S = G.state();
    const k = R.cam.rot;
    ensureCaches(tMs);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // ocean
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#4adbf0'); grd.addColorStop(1, '#44d6ed'); // sea colour from the painted layout
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

    ctx.setTransform(dpr * R.cam.zoom, 0, 0, dpr * R.cam.zoom, dpr * (W / 2 - R.cam.x * R.cam.zoom), dpr * (H / 2 - R.cam.y * R.cam.zoom));
    const view = { x0: R.cam.x - W / 2 / R.cam.zoom, y0: R.cam.y - H / 2 / R.cam.zoom, x1: R.cam.x + W / 2 / R.cam.zoom, y1: R.cam.y + H / 2 / R.cam.zoom };

    // water glints
    const R0 = IP.EXPANSIONS[S.expand].r;
    for (const gl of glints) {
      const x = view.x0 + gl.u * (view.x1 - view.x0), y = view.y0 + gl.v * (view.y1 - view.y0);
      const a = Math.sin(t * 0.9 + gl.ph);
      if (a <= 0) continue;
      ctx.strokeStyle = `rgba(255,255,255,${0.45 * a})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x, y - 3, x + 6, y); ctx.stroke();
    }

    // sharks behind the island
    const centre = IP.posToWorld(N / 2 - 0.5, N / 2 - 0.5, k);
    for (const sh of sharks) {
      sh.a += sh.sp * sh.dir * (1 / 60);
      const rad = R0 * 1.3 + sh.off;
      const uc = N / 2 + Math.cos(sh.a) * rad, ur = N / 2 + Math.sin(sh.a) * rad;
      const p = IP.posToWorld(uc - 0.5, ur - 0.5, k);
      const q = IP.posToWorld(N / 2 + Math.cos(sh.a + 0.01 * sh.dir) * rad - 0.5, N / 2 + Math.sin(sh.a + 0.01 * sh.dir) * rad - 0.5, k);
      ctx.save(); ctx.translate(p.x, p.y); A.fin(ctx, t, q.x < p.x ? 1 : -1); ctx.restore();
    }
    void centre;

    // a sailing ship cruising on a wide loop around the island
    {
      ship.a += 0.012 * (1 / 60);
      const rad = R0 * 1.15 + 14; // far enough out for the big ship to clear the beach
      const pos = (a) => IP.posToWorld(N / 2 + Math.cos(a) * rad - 0.5, N / 2 + Math.sin(a) * rad * 0.9 - 0.5, k);
      const p = pos(ship.a), q = pos(ship.a + 0.01);
      if (p.x > view.x0 - 140 && p.x < view.x1 + 140 && p.y > view.y0 - 120 && p.y < view.y1 + 60) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.6, 1.6); A.ship(ctx, t, q.x < p.x ? 1 : -1); ctx.restore();
      }
    }

    // fish splash
    if (!splash && Math.random() < 0.004) {
      const ang = Math.random() * Math.PI * 2, rad = R0 * 1.3 + 3 + Math.random() * 4;
      splash = { c: N / 2 + Math.cos(ang) * rad, r: N / 2 + Math.sin(ang) * rad, t0: t };
    }
    if (splash) {
      const p = (t - splash.t0) / 1.1;
      if (p > 1) splash = null; else { const w = IP.posToWorld(splash.c, splash.r, k); ctx.save(); ctx.translate(w.x, w.y); A.splash(ctx, p); ctx.restore(); }
    }

    // terrain
    if (coast && coast.gl) drawCoastGL(t);
    else if (coast) ctx.drawImage(coast.canvas, coast.x, coast.y, coast.canvas.width / coast.scale, coast.canvas.height / coast.scale);
    if (grass) ctx.drawImage(grass.canvas, grass.x, grass.y, grass.canvas.width / grass.scale, grass.canvas.height / grass.scale);

    // ---- ground layer ----
    const ground = [], sprites = [];
    for (const o of S.objs) {
      const it = IP.ITEMS[o.id];
      if (o === (R.moving && R.moving.o)) continue;
      if (it.cat === 'animal') {
        const pos = o._pos || { c: o.c, r: o.r };
        const w = IP.posToWorld(pos.c, pos.r, k);
        sprites.push({ kind: 'animal', o, x: w.x, y: w.y, depth: w.depth + 0.5 });
        continue;
      }
      const p = itemOrigin(o, k);
      if (o.id === 'plot' || it.flat) ground.push({ o, x: p.x, y: p.y, depth: p.depth });
      if (o.id !== 'plot' && !it.flat) sprites.push({ kind: 'obj', o, x: p.x, y: p.y, depth: itemDepth(o, k) + 0.3 });
      if (o.id === 'plot' && (o.crop || o.pendingCrop)) sprites.push({ kind: 'crop', o, x: p.x, y: p.y, depth: p.depth + 0.1 });
    }
    // things the islander was sent to: brightened toward white, gently pulsing, until the job is done
    const avT = IP.SIM.avatar, actA = avT && avT.action;
    const targetObj = (uid) => !!uid && (!!G.queuedFor(uid) || !!(actA && actA.uid === uid));
    const targetFind = (fid) => G.queue.some((a) => a.fid === fid) || !!(actA && actA.fid === fid);
    const HI = { w: 240, up: 210, down: 60 }; // room around a sprite's ground point for its highlight canvas
    // washes what was just drawn on the scratch canvas toward white, gently pulsing (no canvas filters: they are slow)
    const washA = (0.3 + 0.08 * Math.sin(t * 5)).toFixed(3);
    const hiWash = (hx, w, h) => { hx.save(); hx.setTransform(1, 0, 0, 1, 0, 0); hx.globalCompositeOperation = 'source-atop'; hx.fillStyle = `rgba(255,255,250,${washA})`; hx.fillRect(0, 0, w, h); hx.restore(); };
    ground.sort((a, b) => a.depth - b.depth);
    for (const gi of ground) {
      if (gi.x < view.x0 - 40 || gi.x > view.x1 + 40 || gi.y < view.y0 - 30 || gi.y > view.y1 + 30) continue;
      ctx.save(); ctx.translate(gi.x, gi.y); if (R.flipped(gi.o)) ctx.scale(-1, 1);
      if (gi.o.id === 'plot' && targetObj(gi.o.uid)) {
        // copied back 1:1 at whole pixels, so nothing is resampled and no stray row from the scratch canvas shows as a line
        const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b), w = Math.ceil(80 * sc) + 2, h = Math.ceil(50 * sc) + 2;
        const dx = Math.floor(m.e - 40 * sc), dy = Math.floor(m.f - 25 * sc);
        if (hiCv.width < w) hiCv.width = w; if (hiCv.height < h) hiCv.height = h;
        const hx = hiCv.getContext('2d');
        hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, hiCv.width, hiCv.height); hx.setTransform(m.a, m.b, m.c, m.d, m.e - dx, m.f - dy);
        A.plot(hx, gi.o.state, t); hiWash(hx, w, h);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(hiCv, 0, 0, w, h, dx, dy, w, h);
      } else if (gi.o.id === 'plot') A.plot(ctx, gi.o.state, t); else A.drawItem(ctx, gi.o, t);
      ctx.restore();
    }
    G.pendingPlow.forEach((a) => {
      const p = IP.tileToWorld(a.c, a.r, k);
      ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = 0.55; A.plot(ctx, 'pending', t); ctx.restore();
    });

    // hover / ghost highlight
    if (R.ghost) {
      for (const [c, r] of G.footprint(R.ghost.id, R.ghost.c, R.ghost.r)) {
        const p = IP.tileToWorld(c, r, k);
        ctx.save(); ctx.translate(p.x, p.y); A.tileHighlight(ctx, R.ghost.ok, (Math.sin(t * 6) + 1) / 2); ctx.restore();
      }
      if (R.ghost.id !== 'plot') {
        const real = R.ghost.uid && G.obj(R.ghost.uid); // moving an existing thing keeps its look
        const fake = real ? Object.assign({}, real, { c: R.ghost.c, r: R.ghost.r, _real: real }) : { id: R.ghost.id, c: R.ghost.c, r: R.ghost.r, v: 0, lvl: S.barnLvl };
        const p = itemOrigin(fake, k);
        sprites.push({ kind: 'ghost', o: fake, x: p.x, y: p.y, depth: itemDepth(fake, k) + 0.35, ok: R.ghost.ok });
      }
    } else if (R.hover && R.hoverTileHi) {
      const p = IP.tileToWorld(R.hover.c, R.hover.r, k);
      ctx.save(); ctx.translate(p.x, p.y); A.tileHighlight(ctx, R.hoverTileHi === 'ok', (Math.sin(t * 6) + 1) / 2); ctx.restore();
    }

    // finds
    for (const f of S.finds) { const p = IP.tileToWorld(f.c, f.r, k); sprites.push({ kind: 'find', f, x: p.x, y: p.y, depth: p.depth + 0.2 }); }
    if (IP.FISHING) IP.FISHING.sprites(sprites, k); // fishing pools in the sea
    // avatar
    const av = IP.SIM.avatar;
    const ap = IP.posToWorld(av.c, av.r, k);
    sprites.push({ kind: 'avatar', x: ap.x, y: ap.y, depth: ap.depth + 0.45 });
    if (IP.MONKEY && IP.MONKEY.owned()) { const mm = IP.MONKEY.state, mp = IP.posToWorld(mm.c, mm.r, k); sprites.push({ kind: 'monkey', x: mp.x, y: mp.y, depth: mp.depth + 0.46 }); }
    if (G.raid && G.raid.c != null) { const p = IP.tileToWorld(G.raid.c, G.raid.r, k); sprites.push({ kind: 'raid', x: p.x, y: p.y, depth: p.depth + 0.4 }); }

    sprites.sort((a, b) => a.depth - b.depth || a.y - b.y);
    R.drawables = sprites;
    const bubbles = [];
    for (const s of sprites) {
      if (s.x < view.x0 - 120 || s.x > view.x1 + 120 || s.y < view.y0 - 40 || s.y > view.y1 + 160) continue;
      ctx.save(); ctx.translate(s.x, s.y);
      const tgt = s.kind === 'find' ? targetFind(s.f.id) : s.o && s.kind !== 'ghost' ? targetObj(s.o.uid) : false;
      // a target is drawn on its own small canvas first, then brightened in one step: a canvas filter applied to every
      // line and fill of a drawing is very heavy and, with many jobs queued, could bring the whole page down
      let mainCtx = null, hm = null, hs = 1, hiBox = null;
      if (tgt) {
        hm = ctx.getTransform(); hs = Math.hypot(hm.a, hm.b);
        const w = Math.ceil(HI.w * hs) + 2, h = Math.ceil((HI.up + HI.down) * hs) + 2;
        hiBox = { w, h, dx: Math.floor(hm.e - HI.w / 2 * hs), dy: Math.floor(hm.f - HI.up * hs) };
        if (w <= 2048 && h <= 2048) {
          if (hiCv.width < w) hiCv.width = w; if (hiCv.height < h) hiCv.height = h;
          const hx = hiCv.getContext('2d');
          hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, hiCv.width, hiCv.height);
          hx.setTransform(hm.a, hm.b, hm.c, hm.d, hm.e - hiBox.dx, hm.f - hiBox.dy);
          mainCtx = ctx; ctx = hx; ctx.save();
        } else ctx.globalAlpha = 0.85;
      }
      const hovered = R.hoverObj && s.o === R.hoverObj;
      if (s.kind === 'obj') {
        const o = s.o, it = IP.ITEMS[o.id];
        const ready = G.isReady(o);
        const treeGlow = it.cat === 'tree' && it.produce && ready && !G.queuedFor(o.uid);
        if (hovered) { ctx.shadowColor = 'rgba(255,255,200,0.9)'; ctx.shadowBlur = 12; }
        if (R.flipped(o)) ctx.scale(-1, 1);
        if (o.id === 'pot') A.pot(ctx, o.cook ? (ready ? 'ready' : 'cooking') : 'idle', t);
        else A.drawItem(ctx, o, t, false, { ready, grown: G.treeGrown(o) });
        ctx.shadowBlur = 0;
        if (o.id === 'pot' && ready) bubbles.push({ x: s.x, y: s.y - 48, icon: o.cook.rid, t });
        if (treeGlow) { if (R.flipped(o)) ctx.scale(-1, 1); readyStars(ctx, t, seedOf(o.uid), 34, o.id === 'palm' ? 100 : 84); }
      } else if (s.kind === 'crop') {
        const st = G.cropStatus(s.o);
        if (st) A.crop(ctx, s.o.crop.id, st.stage, t);
        else if (s.o.pendingCrop) { ctx.globalAlpha = 0.5; A.crop(ctx, s.o.pendingCrop, 0, t); }
        if (st && st.stage === 2) { // sparkle
          const sp = (t * 1.3 + s.x * 0.01) % 1;
          ctx.fillStyle = `rgba(255,255,255,${1 - sp})`;
          star4(ctx, 10 - sp * 4, -26 - sp * 8, 3 * (1 - sp));
        }
      } else if (s.kind === 'animal') {
        const o = s.o;
        const animGlow = G.isReady(o) && !G.queuedFor(o.uid);
        if (hovered) { ctx.shadowColor = 'rgba(255,255,200,0.9)'; ctx.shadowBlur = 10; }
        const stg = G.animalStage(o);
        A.animalStage = stg; // animals painted in stages (the llama) draw the matching picture
        if (stg === 'baby' && !(A.STAGED && A.STAGED[o.id])) { ctx.save(); ctx.scale(0.62, 0.62); }
        A.animal(ctx, o.id, t, o._phase || 0, !!o._moving, o._dir || 1, seedOf(o.uid));
        if (stg === 'baby' && !(A.STAGED && A.STAGED[o.id])) ctx.restore();
        A.animalStage = null;
        ctx.shadowBlur = 0;
        if (animGlow) { const h = o.id === 'alpaca' || o.id === 'goat' || o.id === 'cow' || o.id === 'water_buffalo' ? 46 : o.id === 'parrot' ? 36 : o.id === 'cassowary' || o.id === 'moose' ? 50 : o.id === 'deer' || o.id === 'red_pony' || o.id === 'real_alpaca' ? 46 : o.id === 'angora_goat' ? 40 : o.id === 'jin_rabbit' ? 30 : o.id === 'calico_cat' ? 30 : o.id === 'sheep' || o.id === 'black_sheep' ? 38 : o.id === 'pig' ? 32 : o.id === 'duck' ? 26 : 26; readyStars(ctx, t, seedOf(o.uid), Math.max(16, h * 0.55), h); }
      } else if (s.kind === 'find') {
        if (A.findSparkles) { ctx.save(); A.findSparkles(ctx, s.f.kind, t + s.x * 0.01, false); ctx.restore(); }
        A.find(ctx, s.f.kind, t + s.x);
        if (A.findSparkles) { ctx.save(); A.findSparkles(ctx, s.f.kind, t + s.x * 0.01, true); ctx.restore(); }
      } else if (s.kind === 'pool') {
        IP.FISHING.draw(ctx, s.pool, t);
      } else if (s.kind === 'monkey') {
        if (R.hoverMonkey) { ctx.shadowColor = 'rgba(255,255,200,0.9)'; ctx.shadowBlur = 10; }
        IP.MONKEY.draw(ctx, t);
        ctx.shadowBlur = 0;
      } else if (s.kind === 'raid') {
        const left = (G.raid.until - Date.now()) / 1000;
        A.pirateRaid(ctx, t, Math.max(0, Math.min(1, left / 2)));
      } else if (s.kind === 'avatar') {
        const act = av.acting ? av.actT / 0.5 : 0;
        A.avatar(ctx, S.look, av.facing, av.moving ? av.walk : 0, act, t);
      } else if (s.kind === 'ghost') {
        ctx.globalAlpha = 0.72;
        if (!s.ok) { ctx.filter = 'grayscale(0.6) brightness(1.1)'; }
        if (s.o.id === 'monkey') IP.MONKEY.drawGhost(ctx, t);
        else if (IP.ITEMS[s.o.id].cat === 'animal') A.animal(ctx, s.o.id, t, 0, false, 1);
        else if (s.o._real) { if (R.flipped(s.o._real)) ctx.scale(-1, 1); A.drawItem(ctx, s.o, t, false, { ready: G.isReady(s.o._real), grown: G.treeGrown(s.o._real) }); }
        else A.drawItem(ctx, s.o, t, true, { placing: true }); // a tree being placed shows the young tree it will be
        ctx.filter = 'none';
      }
      if (mainCtx) {
        ctx.restore(); hiWash(ctx, hiBox.w, hiBox.h); ctx = mainCtx;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(hiCv, 0, 0, hiBox.w, hiBox.h, hiBox.dx, hiBox.dy, hiBox.w, hiBox.h);
        ctx.restore();
      }
      ctx.restore();
    }

    // painted hand pointing at a ready crop, only while the cursor is over it
    {
      const ready = (o) => o && o.id === 'plot' && o.crop && !G.queuedFor(o.uid) && (G.cropStatus(o) || {}).stage === 2;
      const tgt = ready(R.hoverObj) ? R.hoverObj : null;
      if (tgt && handImg.complete && handImg.naturalWidth) {
        const p = IP.tileToWorld(tgt.c, tgt.r, k), b = (Math.sin(t * 5) + 1) / 2;
        const w = 30, h = w * handImg.naturalHeight / handImg.naturalWidth;
        // the fingertip (right side of the picture) rests just left of the crop and taps toward it
        ctx.drawImage(handImg, p.x - w - 2 + b * 5, p.y - 30 - h / 2 + b * 3, w, h);
      }
    }

    // a shovel on every tile waiting to be plowed: stuck in the ground, then digging while the islander works it
    if (A.shovel) {
      const digging = av.action && av.acting && (av.action.type === 'plow' || av.action.type === 'replow') ? av.action : null;
      const spots = G.queue.filter((a) => a.type === 'plow' || a.type === 'replow');
      if (av.action && (av.action.type === 'plow' || av.action.type === 'replow')) spots.push(av.action);
      for (const a of spots) {
        const p = IP.tileToWorld(a.c, a.r, k);
        ctx.save(); ctx.translate(p.x + 13, p.y + 3); ctx.scale(0.82, 0.82);
        if (a === digging) {
          // dig: push in, lever back, a few clods fly
          const ph = (t * 2.6) % 1, push = Math.sin(ph * Math.PI * 2);
          ctx.translate(0, Math.max(0, push) * 2.5); ctx.rotate(0.35 + push * 0.22);
          A.shovel(ctx);
          ctx.rotate(-(0.35 + push * 0.22));
          for (let i = 0; i < 3; i++) {
            const q = (ph + i / 3) % 1, x = -4 - q * 12 + i * 3, y = -q * 14 + q * q * 16;
            ctx.fillStyle = `rgba(150,95,40,${1 - q})`; ctx.beginPath(); ctx.arc(x, y, 1.8 - q * 0.6, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          ctx.rotate(0.3 + Math.sin(t * 2 + a.c) * 0.04); ctx.translate(0, 3);
          A.shovel(ctx);
        }
        ctx.restore();
      }
    }
    // job order: small numbered badges once two or more jobs are lined up (the one being worked on shows its dial instead)
    {
      const jobs = G.queue.filter((a) => a.type !== 'walk');
      if (av.action && av.action.type !== 'walk') jobs.unshift(av.action);
      if (jobs.length >= 2) jobs.forEach((a, i) => {
        if (a === av.action && av.acting) return;
        const p = IP.tileToWorld(a.c, a.r, k);
        ctx.save(); ctx.translate(p.x, p.y - 4);
        ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, 7); ctx.fillStyle = 'rgba(255,253,244,0.95)'; ctx.fill(); ctx.strokeStyle = '#3b2616'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#3b2616'; ctx.font = 'bold 8px Treatmill, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), 0, 0.5);
        ctx.restore();
      });
    }
    // the progress dial shows only while the islander is actually working on it
    if (av.action && av.action.type !== 'walk' && av.acting) {
      const p = IP.tileToWorld(av.action.c, av.action.r, k);
      ctx.save(); ctx.translate(p.x, p.y - 4);
      ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = '#3b2616'; ctx.lineWidth = 1.4; ctx.stroke();
      { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (av.actT / 0.5)); ctx.fillStyle = '#e8582a'; ctx.fill(); }
      ctx.restore();
    }

    // bubbles
    for (const b of bubbles) {
      const bob = Math.sin(b.t * 3 + b.x) * 2;
      ctx.save(); ctx.translate(b.x, b.y + bob);
      const s = b.small ? 0.8 : 1;
      ctx.scale(s, s);
      ctx.beginPath(); ctx.ellipse(0, -12, 13, 12, 0, 0, 7); ctx.moveTo(-4, -1); ctx.lineTo(0, 5); ctx.lineTo(4, -1);
      ctx.fillStyle = '#fffdf4'; ctx.fill(); ctx.strokeStyle = '#3b2616'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.translate(0, -12); ctx.scale(0.62, 0.62); A.icon(ctx, b.icon);
      ctx.restore();
    }

    // gulls (above everything) with ground shadows
    for (const gu of gulls) {
      gu.x += gu.sp / 60;
      const cx0 = centre.x - 1400, cx1 = centre.x + 1400;
      if (gu.x > cx1) { gu.x = cx0; gu.y = centre.y - 300 + Math.random() * 600; }
      const y = gu.y + Math.sin(t * 0.5 + gu.ph) * 20;
      ctx.save(); ctx.translate(gu.x + 30, y + 60); ctx.scale(1, 0.5); ctx.globalAlpha = 0.12; A.gull(ctx, t + gu.ph); ctx.restore();
      ctx.save(); ctx.translate(gu.x, y); A.gull(ctx, t + gu.ph); ctx.restore();
    }

    // floating effects
    const nowP = performance.now();
    R.fx = R.fx.filter((f) => nowP - f.t0 < 1500);
    for (const f of R.fx) {
      const p = (nowP - f.t0) / 1500;
      const w = IP.tileToWorld(f.c, f.r, k);
      ctx.save(); ctx.translate(w.x, w.y - 40 - p * 34); ctx.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      const sc = 1 / Math.max(0.8, R.cam.zoom) * 1.2; ctx.scale(sc, sc);
      ctx.font = 'bold 15px Treatmill, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(f.text).width;
      const iw = f.icon ? 20 : 0;
      const x0 = -(tw + iw) / 2;
      if (f.icon) { ctx.save(); ctx.translate(x0 + 9, 0); ctx.scale(0.62, 0.62); A.icon(ctx, f.icon); ctx.restore(); }
      ctx.lineWidth = 4; ctx.strokeStyle = '#3b2616'; ctx.strokeText(f.text, x0 + iw, 1);
      ctx.fillStyle = f.color || '#fff6c2'; ctx.fillText(f.text, x0 + iw, 1);
      ctx.restore();
    }
  };

  // ready to collect: stars twinkling over the tree or animal, like the ripe crops (seed is fixed per thing, so walking doesn't change them); w = half width, h = height above the ground point
  function readyStars(c, t, seed, w, h) {
    c.save(); c.shadowBlur = 0;
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.9 + i / 4 + seed * 0.013) % 1, cyc = Math.floor(t * 0.9 + i / 4 + seed * 0.013);
      const r1 = Math.sin((cyc + 1) * 12.9898 + i * 78.233 + seed) * 43758.5453, r2 = Math.sin((cyc + 1) * 39.346 + i * 11.135 + seed) * 24634.6345;
      const x = ((r1 - Math.floor(r1)) * 2 - 1) * w, y = -h * (0.25 + 0.75 * (r2 - Math.floor(r2))) - ph * 6;
      const a = Math.sin(ph * Math.PI);
      c.fillStyle = `rgba(255,248,200,${a})`; star4(c, x, y, 2.6 * a + 0.4);
      c.fillStyle = `rgba(255,255,255,${a})`; star4(c, x, y, 1.2 * a);
    }
    c.restore();
  }

  function star4(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.5, y - s * 0.5); c.lineTo(x + s * 2, y); c.lineTo(x + s * 0.5, y + s * 0.5);
    c.lineTo(x, y + s * 2); c.lineTo(x - s * 0.5, y + s * 0.5); c.lineTo(x - s * 2, y); c.lineTo(x - s * 0.5, y - s * 0.5); c.closePath(); c.fill();
  }

  // ======================= PICKING =======================
  const BOX = { tree: [56, 96], animal: [34, 34], decor: [44, 50], building: [60, 56], farm: [64, 32] };
  R.pick = function (sx, sy) {
    const [wx, wy] = R.toWorld(sx, sy);
    const [tc, tr] = IP.worldToTile(wx, wy, R.cam.rot);
    const tileObj = G.objAt(tc, tr);
    let cand = null;
    for (let i = R.drawables.length - 1; i >= 0; i--) {
      const d = R.drawables[i];
      let w = 0, h = 0;
      if (d.kind === 'obj') {
        const it = IP.ITEMS[d.o.id];
        [w, h] = BOX[it.cat] || [44, 50];
        if (d.o.id === 'barn') { const z = A.BARN_SCALE || 1; w = 100 * z; h = 90 * z; }
        if (d.o.id === 'lighthouse') { w = 64; h = 145; }
        if (d.o.id === 'well') { w = 78; h = 80; }
        if (d.o.id === 'pirate_ship') { w = 90; h = 90; }
        if (d.o.id === 'shipwreck') { w = 122; h = 82; }
        if (d.o.id === 'hammock') { w = 84; h = 56; }
        if (it.cat === 'tree' && (d.o.id === 'banana_tree' || d.o.id === 'sugarcane_grove')) h = 70;
        if (d.o.id === 'mango_tree' || d.o.id === 'cocoa_tree') h = 80;
      } else if (d.kind === 'animal') {
        // idle animals shouldn't steal clicks meant for the plot they wander over
        if (tileObj && !G.isReady(d.o) && R.pickAnimalsAlways !== true && IP.UI.tool === 'hand') continue;
        [w, h] = BOX.animal; w *= 1.3; h *= 1.4; if (d.o.id === 'cow' || d.o.id === 'water_buffalo') h = 58; if (d.o.id === 'alpaca') { w = 46; h = 52; }
      }
      else if (d.kind === 'find') { w = 26; h = 22; }
      else if (d.kind === 'pool') { w = 62; h = 28; }
      else if (d.kind === 'monkey') {
        const bb = IP.MONKEY.bubbleAt; // the banana bubble over his head opens the shop's Boosts page
        if (bb && wx >= d.x + bb[0] && wx <= d.x + bb[0] + bb[2] && wy >= d.y + bb[1] && wy <= d.y + bb[1] + bb[3]) return { type: 'monkeyBubble' };
        w = 30; h = IP.MONKEY.height() + 4;
      }
      else continue;
      if (wx >= d.x - w / 2 && wx <= d.x + w / 2 && wy >= d.y - h && wy <= d.y + 8) { cand = d; break; }
    }
    if (cand) {
      if (tileObj && tileObj !== cand.o && cand.kind !== 'animal' && cand.kind !== 'find' && cand.kind !== 'pool' && cand.kind !== 'monkey') {
        if (itemDepth(tileObj, R.cam.rot) >= cand.depth - 0.3) return { type: 'obj', o: tileObj, c: tc, r: tr };
      }
      if (cand.kind === 'monkey') return { type: 'monkey', c: tc, r: tr };
      if (cand.kind === 'find') return { type: 'find', f: cand.f, c: cand.f.c, r: cand.f.r };
      if (cand.kind === 'pool') return { type: 'pool', pool: cand.pool, c: cand.pool.c, r: cand.pool.r };
      return { type: 'obj', o: cand.o, c: tc, r: tr };
    }
    const f = G.state().finds.find((ff) => ff.c === tc && ff.r === tr);
    if (f) return { type: 'find', f, c: tc, r: tr };
    if (tileObj) return { type: 'obj', o: tileObj, c: tc, r: tr };
    return { type: 'tile', c: tc, r: tr };
  };
})(window.IP);
