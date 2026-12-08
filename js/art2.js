// Island Paradise — art pass 2: sprites redrawn to follow the reference look more closely.
// Soft same-hue outlines instead of dark ink, rounder shapes, more animation.
// Loaded after art.js; it replaces the plot, crops, chicken, sheep, crop icons and adds the ship and tiki.
(function (IP) {
  const A = IP.ART;
  const { shade } = A;
  const ICON = A.ICON;
  const TAU = Math.PI * 2;

  // ---------- helpers: fill + outline in a darker shade of the fill ----------
  function fo(ctx, fill, lw = 1.1, stroke) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke || shade(fill, -0.42); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  function E(ctx, x, y, rx, ry, fill, lw, stroke, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); fo(ctx, fill, lw, stroke); }
  function C(ctx, x, y, r, fill, lw, stroke) { E(ctx, x, y, r, r, fill, lw, stroke); }
  function P(ctx, pts, fill, lw, stroke) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); fo(ctx, fill, lw, stroke); }
  function L(ctx, pts, col, lw) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function softShadow(ctx, rx, ry, a = 0.18) { ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fillStyle = `rgba(40,60,20,${a})`; ctx.fill(); }
  // a pointed leaf from (x,y) of length len, half-width w, at angle ang
  function leaf(ctx, x, y, len, w, ang, col, vein = true) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -w * 1.25, len * 0.75, -w * 0.9, len, 0);
    ctx.bezierCurveTo(len * 0.75, w * 0.9, len * 0.3, w * 1.25, 0, 0);
    fo(ctx, col, 1);
    if (vein) L(ctx, [len * 0.1, 0, len * 0.8, 0], shade(col, -0.22), 0.8);
    ctx.restore();
  }
  // a blade (grass/onion leaf), curving
  function blade(ctx, x, y, len, ang, bend, w, col) {
    const tx = x + Math.sin(ang) * len, ty = y - Math.cos(ang) * len;
    const mx = x + Math.sin(ang + bend) * len * 0.55, my = y - Math.cos(ang + bend) * len * 0.55;
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(mx - w * 0.6, my, tx, ty); ctx.quadraticCurveTo(mx + w * 0.6, my, x + w, y); ctx.closePath();
    fo(ctx, col, 0.9);
  }
  const tp = A.tp;
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ================= PLOT: plowed soil with wavy furrows and ragged grassy edges =================
  const plotShape = (() => {
    // wobbly diamond outline in tile-local (u,v), same for every plot so the field reads as tidy rows
    const pts = [];
    const edge = (u0, v0, u1, v1, seed) => {
      for (let i = 0; i < 9; i++) {
        const f = i / 9;
        const j = (rnd(seed + i) - 0.5) * 0.06;
        const u = u0 + (u1 - u0) * f, v = v0 + (v1 - v0) * f;
        // push outward/inward perpendicular to the edge
        const nu = (v1 - v0), nv = -(u1 - u0);
        pts.push(u + nu * j, v + nv * j);
      }
    };
    const m = 0.03;
    edge(m, m, 1 - m, m, 1); edge(1 - m, m, 1 - m, 1 - m, 20); edge(1 - m, 1 - m, m, 1 - m, 40); edge(m, 1 - m, m, m, 60);
    return pts;
  })();
  function plotPath(ctx, dy = 0) {
    ctx.beginPath();
    for (let i = 0; i < plotShape.length; i += 2) { const [x, y] = tp(plotShape[i], plotShape[i + 1]); i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy); }
    ctx.closePath();
  }
  const SOIL = {
    plowed: { base: '#b9873f', furrow: '#8d5d22', lip: '#d7a75a', side: '#6e4718' },
    pending: { base: '#c79a55', furrow: '#a87a3a', lip: '#ddb470', side: '#8a6430' },
    fallow: { base: '#c9a466', furrow: '#ae8848', lip: '#dcbd82', side: '#937038' },
  };
  A.plot = function (ctx, state) {
    const S = SOIL[state] || SOIL.plowed;
    // side (gives the soil a little thickness)
    plotPath(ctx, 2.2); ctx.fillStyle = S.side; ctx.fill();
    plotPath(ctx); ctx.fillStyle = S.base; ctx.fill();
    ctx.save(); plotPath(ctx); ctx.clip();
    // wavy furrow bands running along the rows
    for (let k = 0; k < 4; k++) {
      const v = 0.16 + k * 0.23;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const u = i / 12, wv = Math.sin(u * 9 + k * 1.7) * 0.025;
        const [x, y] = tp(u, v + wv); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      for (let i = 12; i >= 0; i--) {
        const u = i / 12, wv = Math.sin(u * 9 + k * 1.7 + 0.8) * 0.025;
        const [x, y] = tp(u, v + 0.095 + wv); ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = S.furrow; ctx.fill();
      // light ridge just above each furrow
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) { const u = i / 12; const [x, y] = tp(u, v - 0.035 + Math.sin(u * 9 + k * 1.7) * 0.025); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = S.lip; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (state === 'fallow') { // a few weeds on old soil
      for (let i = 0; i < 4; i++) { const [x, y] = tp(0.2 + rnd(i + 5) * 0.6, 0.2 + rnd(i + 9) * 0.6); blade(ctx, x, y, 3.5, -0.4, 0.2, 0.9, '#8cc63c'); blade(ctx, x + 1, y, 3, 0.4, -0.2, 0.9, '#7ab832'); }
    }
    ctx.restore();
    // grass tufts nibbling the lower edges
    for (let i = 0; i < 7; i++) {
      const f = 0.1 + i * 0.13;
      const left = i % 2 === 0;
      const [x, y] = left ? tp(0.02, f) : tp(f, 0.98);
      const yy = left ? y : y;
      ctx.beginPath(); ctx.moveTo(x - 2.4, yy + 1.2); ctx.lineTo(x - 0.6, yy - 2.2); ctx.lineTo(x + 0.6, yy + 0.4); ctx.lineTo(x + 1.6, yy - 1.6); ctx.lineTo(x + 2.6, yy + 1.2); ctx.closePath();
      ctx.fillStyle = '#93cf3e'; ctx.fill();
    }
  };

  // ================= CROPS =================
  const SEEDS = Array.from({ length: 12 }, (_, i) => [0.12 + rnd(i * 3 + 1) * 0.76, 0.12 + rnd(i * 3 + 2) * 0.76, rnd(i * 3 + 3) * 3]);
  function seeds(ctx) {
    for (const [u, v, a] of SEEDS) { const [x, y] = tp(u, v); E(ctx, x, y, 2.5, 1.5, '#f6edd2', 0.8, '#a98a52', a * 0.3 - 0.4); }
  }
  function berry(ctx, x, y, r) {
    // raspberry: a cluster of drupelets
    for (const [a, b] of [[0, -0.55], [-0.55, -0.1], [0.55, -0.1], [-0.3, 0.45], [0.3, 0.45], [0, 0.05]]) C(ctx, x + a * r, y + b * r, r * 0.55, '#e02a4f', 0.7, '#9c1233');
    C(ctx, x - r * 0.35, y - r * 0.5, r * 0.18, 'rgba(255,255,255,0.8)', 0);
    P(ctx, [x - r * 0.6, y - r * 0.9, x, y - r * 1.35, x + r * 0.6, y - r * 0.9, x, y - r * 0.7], '#3f9a2b', 0.6);
  }
  function blossom(ctx, x, y, r, col = '#ffffff', mid = '#ffd23f') {
    for (let p = 0; p < 5; p++) { const an = p / 5 * TAU; E(ctx, x + Math.cos(an) * r * 0.75, y + Math.sin(an) * r * 0.6, r * 0.62, r * 0.48, col, 0.6, '#b9a9c9', an); }
    C(ctx, x, y, r * 0.35, mid, 0);
  }
  const GREEN = '#4fae34', GREEN_L = '#6cc847', GREEN_D = '#3a8f27';

  const PLANTS = {
    bush(ctx, st, sw) { // raspberry bush
      const big = st === 2;
      const lv = [[-1.9, 9], [-1.3, 11], [-0.6, 12], [0.1, 12.5], [0.8, 12], [1.5, 11], [2.1, 9]];
      for (const [a, l] of lv) leaf(ctx, 0, -2, l * (big ? 1 : 0.85), 3.6, a - Math.PI / 2 + sw * 0.05, GREEN_D);
      for (const [a, l] of lv.slice(1, 6)) leaf(ctx, 0, -4, l * 0.8 * (big ? 1 : 0.85), 3.3, a * 0.8 - Math.PI / 2 + sw * 0.07, GREEN);
      for (const a of [-0.6, 0, 0.6]) leaf(ctx, 0, -6, 7, 3, a - Math.PI / 2 + sw * 0.09, GREEN_L);
      if (big) for (const [x, y] of [[-6.5, -6], [6, -8.5], [-1, -12.5], [2.5, -3.5]]) berry(ctx, x, y, 3.3);
      else for (const [x, y] of [[-6, -8], [5, -10], [0, -14]]) blossom(ctx, x, y, 1.9);
    },
    bulb(ctx, st, sw) { // onion
      const big = st === 2;
      for (const [a, l] of [[-0.55, 14], [-0.25, 18], [0.05, 20], [0.3, 17], [0.6, 13]]) blade(ctx, 0, big ? -6 : -2, l * (big ? 1 : 0.75), a + sw * 0.05, a * 0.5, 1.6, a > 0 ? GREEN_D : '#3c9a2c');
      if (big) {
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.bezierCurveTo(7, -6, 8, 1, 3, 2); ctx.lineTo(-3, 2); ctx.bezierCurveTo(-8, 1, -7, -6, 0, -9); fo(ctx, '#f3f4dc', 1, '#a9b385');
        L(ctx, [-2.5, -5, -3, 0], 'rgba(150,170,110,0.6)', 0.8); L(ctx, [2, -6, 2.6, 0], 'rgba(150,170,110,0.6)', 0.8);
        E(ctx, 0, -7.5, 2.6, 1.4, '#cfe3a2', 0);
      }
    },
    head(ctx, st, sw) { // cabbage
      const big = st === 2, s = big ? 1 : 0.7;
      ctx.save(); ctx.scale(s, s);
      for (const a of [-2.4, -1.6, -0.8, 0]) leaf(ctx, 0, -3, 11, 5, a - 0.4 + sw * 0.03, '#58b23c');
      for (const a of [-2.2, -1.3, -0.4]) leaf(ctx, 0, -4, 9, 4.5, a - 0.2, '#7cc957');
      C(ctx, 0, -6, big ? 6.5 : 4, '#bfe58c', 1, '#6aa543');
      if (big) { ctx.beginPath(); ctx.arc(-1, -6.5, 4, 3.6, 5.6); fo(ctx, null, 0.9, '#7fb352'); ctx.beginPath(); ctx.arc(1.5, -5.5, 3, 4.6, 6.4); fo(ctx, null, 0.9, '#7fb352'); }
      ctx.restore();
    },
    vine(ctx, st, sw, crop) { // beans or tomatoes
      const big = st === 2, tom = crop.fruit !== '#86d23a';
      const h = big ? 22 : 15;
      L(ctx, [0, 0, sw * 0.4, -h], '#4a8a2a', 1.6);
      for (let k = 0; k < (big ? 5 : 3); k++) leaf(ctx, sw * 0.4 * (k / 5), -4 - k * 4, 8, 3.6, (k % 2 ? -0.5 : -2.6) + sw * 0.04, k % 2 ? GREEN : GREEN_D);
      leaf(ctx, sw * 0.4, -h + 1, 7, 3.2, -Math.PI / 2 + sw * 0.05, GREEN_L);
      if (big) {
        if (!tom) {
          for (const [x, y, a] of [[-6, -9, 0.3], [5, -13, -0.25], [-4, -17, 0.15]]) {
            ctx.save(); ctx.translate(x, y); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(3.4, 0, 0.5, 7); ctx.quadraticCurveTo(-2.4, 1, 0, -6); fo(ctx, '#5cc23a', 0.9);
            C(ctx, 0.6, -2, 0.9, '#8be05e', 0); C(ctx, 1, 1.5, 0.9, '#8be05e', 0);
            ctx.restore();
          }
          blossom(ctx, 4, -6, 1.6);
        } else for (const [x, y] of [[-5, -8], [5, -12], [-3, -16], [4, -5]]) { C(ctx, x, y, 3.1, '#ec3b2a', 0.9); C(ctx, x - 1, y - 1.1, 0.8, 'rgba(255,255,255,0.7)', 0); P(ctx, [x - 1.5, y - 2.8, x, y - 4, x + 1.5, y - 2.8], '#3c8f2b', 0); }
      } else blossom(ctx, -3, -10, 1.5);
    },
    stalk(ctx, st, sw) { // corn
      const big = st === 2, h = big ? 30 : 18;
      ctx.beginPath(); ctx.moveTo(-1.4, 0); ctx.quadraticCurveTo(sw * 0.5, -h * 0.5, sw, -h); ctx.lineTo(sw + 1, -h); ctx.quadraticCurveTo(sw * 0.5 + 1.4, -h * 0.5, 1.4, 0); fo(ctx, '#6bb83c', 0.9);
      for (const [y, s] of [[-5, -1], [-9, 1], [-14, -1], [-19, 1]].slice(0, big ? 4 : 2)) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(s * 8, y - 8, s * 13 + sw, y - 2); ctx.quadraticCurveTo(s * 7, y - 4, 0, y + 2.5); fo(ctx, s > 0 ? GREEN : GREEN_D, 0.9);
      }
      if (big) {
        ctx.save(); ctx.translate(3 + sw * 0.4, -14); ctx.rotate(0.3);
        E(ctx, 0, 0, 2.8, 6, '#ffd33f', 0.9, '#c49012');
        for (let k = -4; k <= 4; k += 2) L(ctx, [-2, k, 2, k], 'rgba(200,140,20,0.55)', 0.6);
        ctx.beginPath(); ctx.moveTo(-3.2, 6); ctx.quadraticCurveTo(-4, -2, -1, -6); ctx.quadraticCurveTo(-1, 2, 0, 6); fo(ctx, '#7cc244', 0.8);
        ctx.restore();
      }
      for (const a of [-0.5, 0, 0.5]) L(ctx, [sw, -h, sw + Math.sin(a) * 4, -h - 4], '#d9c45a', 1.1);
    },
    pine(ctx, st, sw) { // pineapple
      const big = st === 2;
      for (const a of [-1.3, -0.85, -0.4, 0.4, 0.85, 1.3]) blade(ctx, 0, -1, big ? 12 : 9, a + sw * 0.03, a * 0.4, 1.8, Math.abs(a) > 1 ? GREEN_D : '#3f9a35');
      if (big) {
        ctx.beginPath(); ctx.ellipse(0, -10, 5, 6.5, 0, 0, TAU); fo(ctx, '#f6b82c', 1, '#b97810');
        ctx.save(); ctx.beginPath(); ctx.ellipse(0, -10, 5, 6.5, 0, 0, TAU); ctx.clip();
        for (let k = -12; k < 12; k += 3) { L(ctx, [-6, -16 + k, 6, -4 + k], 'rgba(170,100,20,0.55)', 0.7); L(ctx, [6, -16 + k, -6, -4 + k], 'rgba(170,100,20,0.55)', 0.7); }
        ctx.restore();
        for (const a of [-0.55, -0.2, 0.2, 0.55]) blade(ctx, 0, -15.5, 6, a, 0, 1.2, '#3f9a35');
      }
    },
    ground(ctx, st, sw) { // pumpkin
      const big = st === 2;
      for (const [x, a] of [[-6, -2.4], [6, -0.7], [0, -1.6]]) leaf(ctx, x * 0.3, -2, 9, 4.5, a + sw * 0.03, GREEN);
      if (big) {
        for (const [x, rx] of [[-3.5, 4], [3.5, 4], [0, 4.5]]) E(ctx, x, -5, rx, 5, '#f58a1f', 1, '#b45a0c');
        L(ctx, [0, -10, 1, -13], '#6a7a22', 1.8);
      } else C(ctx, 0, -3, 2.4, '#f2c04a', 0.8);
    },
    cane(ctx, st, sw) {
      const big = st === 2;
      for (const [dx, h0] of [[-4, 24], [0, 29], [4, 22]]) {
        const h = h0 * (big ? 1 : 0.6);
        ctx.save(); ctx.translate(dx, 0); ctx.rotate(sw * 0.02 * (h / 25));
        ctx.beginPath(); ctx.rect(-1.5, -h, 3, h); fo(ctx, big ? '#cbe07a' : '#9fd05a', 0.8);
        for (let k = 6; k < h; k += 6) L(ctx, [-1.5, -k, 1.5, -k], '#8aa23a', 0.7);
        leaf(ctx, 0, -h + 3, 8, 1.6, -0.6 - Math.PI / 2 + 1.2, GREEN);
        ctx.restore();
      }
    },
    orchid(ctx, st, sw) {
      const big = st === 2;
      L(ctx, [0, 0, sw * 0.3, -22], '#5b8a2a', 1.4);
      for (const [y, a] of [[-5, -2.6], [-9, -0.5], [-14, -2.5], [-18, -0.6]]) leaf(ctx, 0, y, 7, 3, a, y % 2 ? GREEN : GREEN_D);
      if (big) for (const [x, y] of [[4, -8], [-4, -14], [3, -20]]) blossom(ctx, x, y, 2.4, '#fff4c9', '#f5c542');
    },
  };
  function withered(ctx) {
    for (const [a, l] of [[-0.9, 8], [-0.3, 10], [0.4, 9], [1, 7]]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -l * 0.6, 4, -l * 0.4); fo(ctx, null, 1.4, '#8a6630'); ctx.restore(); }
    E(ctx, -4, -4, 2.4, 1.3, '#b08a48', 0.7, '#7a5a26', 0.6); E(ctx, 4, -5, 2.4, 1.3, '#b08a48', 0.7, '#7a5a26', -0.4);
  }
  A.crop = function (ctx, cropId, stage, t) {
    const crop = IP.CROPS[cropId];
    if (stage === 0) { seeds(ctx); return; }
    const spots = [[0.3, 0.3], [0.72, 0.3], [0.3, 0.72], [0.72, 0.72]];
    for (let i = 0; i < 4; i++) {
      const [x, y] = tp(spots[i][0], spots[i][1]);
      ctx.save(); ctx.translate(x, y + 1);
      softShadow(ctx, 7, 3, 0.16);
      if (stage === 'withered') withered(ctx);
      else {
        const sw = Math.sin(t * 1.5 + i * 1.7) * 1.2;
        const s = 0.82;
        ctx.scale(s, s);
        (PLANTS[crop.look] || PLANTS.bush)(ctx, stage, sw, crop);
      }
      ctx.restore();
    }
  };

  // ================= ANIMALS =================
  const prevAnimal = A.animal;
  function chicken(ctx, t, phase, moving, seed) {
    const OLc = '#a39c90', W = '#ffffff', SH = '#ebe7df';
    const cyc = (t * 0.55 + seed * 1.37) % 7;
    let peck = 0, flap = 0, look = 0;
    if (!moving) {
      if (cyc < 1.2) peck = Math.max(0, Math.sin(cyc / 1.2 * Math.PI * 2)) ** 0.6; // two quick pecks
      else if (cyc > 3 && cyc < 3.8) flap = Math.sin((cyc - 3) / 0.8 * Math.PI * 5) * 0.5 + 0.5;
      else if (cyc > 5 && cyc < 6.2) look = Math.sin((cyc - 5) / 1.2 * Math.PI);
    }
    const bob = moving ? -Math.abs(Math.sin(phase)) * 1.6 : 0;
    const tilt = moving ? Math.sin(phase) * 0.07 : 0;
    softShadow(ctx, 8.5, 3.2, 0.14);
    // feet
    const ph = moving ? phase * 2 : 0;
    for (const [x, o] of [[-1.5, 0], [2.5, Math.PI]]) {
      const lift = moving ? Math.max(0, Math.sin(ph + o)) * 1.6 : 0;
      L(ctx, [x, -4, x - 0.5, -0.4 - lift], '#d39a2e', 1.2);
      L(ctx, [x - 2.4, -0.2 - lift, x - 0.5, -0.4 - lift, x + 1.4, 0 - lift], '#d39a2e', 1);
    }
    ctx.save(); ctx.translate(0, bob); ctx.rotate(tilt);
    // tail feathers (spiky, behind)
    const tw = Math.sin(t * 3 + seed) * 0.05 + (moving ? Math.sin(phase * 2) * 0.08 : 0);
    ctx.save(); ctx.translate(6, -12); ctx.rotate(tw);
    P(ctx, [-2, 4, 2, -7, 3.5, -1, 7, -9, 7, -1, 10.5, -5, 8, 3, 2, 6], W, 1, OLc);
    L(ctx, [1, 1, 3.5, -3], SH, 0.9); L(ctx, [3, 2, 6.5, -2], SH, 0.9);
    ctx.restore();
    // body
    ctx.beginPath(); ctx.ellipse(1.5, -9.5, 9, 7.2, 0, 0, TAU); fo(ctx, W, 1, OLc);
    ctx.save(); ctx.beginPath(); ctx.ellipse(1.5, -9.5, 9, 7.2, 0, 0, TAU); ctx.clip();
    E(ctx, 4, -3.5, 9, 4.5, SH, 0); // belly shade
    ctx.restore();
    // wing with a zig-zag lower edge
    ctx.save(); ctx.translate(-0.5, -12); ctx.rotate(-flap * 0.7);
    P(ctx, [0, 0, 7, -1, 9.5, 2, 8, 3.5, 6.5, 2.4, 5.4, 4.6, 3.6, 3, 2.2, 5.2, 0.6, 3.2], '#f4f1ea', 0.9, OLc);
    ctx.restore();
    // head (pivots at the neck for pecking / looking)
    ctx.save(); ctx.translate(-3, -13); ctx.rotate(-peck * 1.05 + look * 0.25);
    ctx.translate(-2, -4);
    // comb
    ctx.beginPath(); ctx.moveTo(-3.6, -3.4); ctx.lineTo(-5.8, -8.2); ctx.lineTo(-2.2, -6.2); ctx.lineTo(-1.2, -10.4); ctx.lineTo(0.9, -6); ctx.lineTo(4.2, -8.4); ctx.lineTo(3, -2.8); ctx.closePath(); fo(ctx, '#e7261d', 0.9, '#a3170f');
    C(ctx, 0, 0, 5.2, W, 1, OLc);
    E(ctx, 1.6, 1.8, 3, 2.4, SH, 0);
    // beak + wattle
    P(ctx, [-4.3, -0.8, -8.2, 0.9, -4.2, 2.4], '#f6b51b', 0.9, '#c27f0a');
    E(ctx, -4, 3.4, 1.1, 1.5, '#e7261d', 0.7, '#a3170f');
    // eye (big and glossy)
    E(ctx, -1.6, -0.8, 1.35, 1.8, '#2b2420', 0);
    C(ctx, -1.2, -1.5, 0.55, '#ffffff', 0);
    ctx.restore();
    ctx.restore();
  }
  function sheep(ctx, t, phase, moving, seed) {
    const OLs = '#b4a596', W = '#fbf8f1', SH = '#ece4d8', PINK = '#f7b9c3', PINK_D = '#e38c9c';
    const cyc = (t * 0.45 + seed * 1.13) % 8;
    let graze = 0, ear = 0;
    if (!moving) {
      if (cyc < 2.4) graze = Math.min(1, Math.sin(cyc / 2.4 * Math.PI) * 1.6);
      if (cyc > 4 && cyc < 4.5) ear = Math.sin((cyc - 4) / 0.5 * Math.PI * 2);
    }
    const chew = graze > 0.8 ? Math.sin(t * 14) * 0.4 : 0;
    const bob = moving ? -Math.abs(Math.sin(phase)) * 1.8 : Math.sin(t * 2 + seed) * 0.3;
    softShadow(ctx, 12, 4, 0.14);
    // legs
    const ph = moving ? phase * 2 : 0;
    for (const [x, o] of [[-6, 0], [-2.5, Math.PI], [4, Math.PI], [7.5, 0]]) {
      const sw = moving ? Math.sin(ph + o) * 1.4 : 0;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 1.4 + sw * 0.3, -6, 2.8, 6 - Math.max(0, -sw) * 0.6, 1.3) : ctx.rect(x - 1.4, -6, 2.8, 6); fo(ctx, '#f6dfe0', 0.9, OLs);
    }
    ctx.save(); ctx.translate(0, bob);
    // fluffy body
    const puffs = [[-6, -11, 5], [-1, -14, 5.6], [5, -13.5, 5.4], [8.5, -9.5, 4.4], [3, -8, 5.6], [-4, -7.5, 5], [1, -11, 6]];
    const wob = (i) => (moving ? Math.sin(phase * 2 + i) * 0.25 : Math.sin(t * 1.6 + i) * 0.12);
    for (let i = 0; i < puffs.length; i++) { const [x, y, r] = puffs[i]; C(ctx, x, y + wob(i), r + 1, OLs, 0); }
    for (let i = 0; i < puffs.length; i++) { const [x, y, r] = puffs[i]; C(ctx, x, y + wob(i), r, W, 0); }
    ctx.save(); ctx.beginPath(); for (const [x, y, r] of puffs) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.clip();
    for (const [x, y] of [[4, -5], [-2, -4.5], [9, -6.5]]) C(ctx, x, y, 4.2, SH, 0);
    ctx.restore();
    for (const [x, y] of [[-1, -16], [5, -15.5], [-5, -13]]) C(ctx, x, y, 1.6, '#ffffff', 0);
    // tail
    C(ctx, 12.4, -11, 2.2, W, 0.9, OLs);
    // head
    ctx.save(); ctx.translate(-8.5, -12); ctx.rotate(-graze * 0.55); ctx.translate(-2, 0);
    // back ear
    ctx.save(); ctx.translate(3, -2.6); ctx.rotate(0.5 + ear * 0.4); E(ctx, 2.2, 0, 2.8, 1.3, PINK, 0.8, PINK_D); ctx.restore();
    // face
    ctx.beginPath(); ctx.ellipse(-1, 1, 4.4, 5.2, 0.15, 0, TAU); fo(ctx, PINK, 0.9, PINK_D);
    E(ctx, -2.6, 4.2 + chew * 0.5, 2.4, 1.5, '#fac9d1', 0);
    // wool cap
    for (const [x, y, r] of [[-2.6, -3.8, 2.4], [0.4, -4.4, 2.6], [2.8, -2.8, 2.2]]) C(ctx, x, y, r, W, 0.8, OLs);
    // front ear
    ctx.save(); ctx.translate(-4.4, -1.6); ctx.rotate(-0.55 - ear * 0.4); E(ctx, -2.2, 0, 2.8, 1.3, PINK, 0.8, PINK_D); ctx.restore();
    // eyes + nose
    E(ctx, -2.8, 0.6, 0.85, 1.15, '#2b2420', 0); C(ctx, -2.6, 0.2, 0.3, '#fff', 0);
    E(ctx, 0.6, 0.4, 0.75, 1.05, '#2b2420', 0);
    L(ctx, [-3.6, 4.2 + chew, -2.6, 4.7 + chew, -1.6, 4.2 + chew], '#c76a7c', 0.7);
    ctx.restore();
    ctx.restore();
  }
  A.animal = function (ctx, id, t, phase, moving, dir, seed) {
    if (id !== 'chicken' && id !== 'sheep') return prevAnimal(ctx, id, t, phase, moving, dir);
    const sd = seed != null ? seed : (moving ? 0 : phase);
    ctx.save();
    ctx.scale(dir * 1.45, 1.45);
    if (id === 'chicken') chicken(ctx, t, phase, moving, sd); else sheep(ctx, t, phase, moving, sd);
    ctx.restore();
  };

  // ================= SAILING SHIP (ambient) =================
  A.ship = function (ctx, t, dir, wake = true) {
    ctx.save();
    ctx.scale(dir, 1);
    const bob = Math.sin(t * 1.3) * 1.4, roll = Math.sin(t * 1.05) * 0.035;
    if (wake) { // foam wake trailing behind
      for (let i = 0; i < 5; i++) {
        const p = ((t * 0.6 + i / 5) % 1);
        ctx.globalAlpha = 0.55 * (1 - p);
        ctx.beginPath(); ctx.ellipse(40 + p * 60, 6 + p * 4, 8 + p * 14, 2 + p * 2.5, 0, 0, TAU); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(0, 6, 48, 9, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    }
    ctx.translate(0, bob); ctx.rotate(roll);
    // hull
    ctx.beginPath(); ctx.moveTo(-46, -16); ctx.quadraticCurveTo(-40, 4, -20, 6); ctx.lineTo(30, 6); ctx.quadraticCurveTo(42, 2, 44, -14); ctx.quadraticCurveTo(0, -8, -46, -16); fo(ctx, '#9a6234', 1.4, '#5a3416');
    ctx.save(); ctx.clip();
    for (let y = -10; y < 8; y += 4) L(ctx, [-50, y, 50, y + 1], 'rgba(90,52,22,0.45)', 0.9);
    ctx.fillStyle = '#7a4a24'; ctx.fillRect(-50, 1, 100, 6);
    ctx.restore();
    L(ctx, [-44, -14, 42, -12], '#e8b84a', 1.6);
    for (const x of [-20, -6, 8, 22]) C(ctx, x, -6, 1.8, '#3a2412', 0.8, '#2a1a0a');
    // masts
    L(ctx, [-6, -12, -6, -78], '#6a3e1c', 3);
    L(ctx, [18, -11, 18, -58], '#6a3e1c', 2.6);
    L(ctx, [-44, -15, -62, -26], '#6a3e1c', 2); // bowsprit
    // sails billowing
    const bl = Math.sin(t * 2.1) * 2.5;
    const sail = (x0, x1, yt, yb, puff) => {
      ctx.beginPath(); ctx.moveTo(x0, yt); ctx.quadraticCurveTo((x0 + x1) / 2, yt - 4, x1, yt);
      ctx.quadraticCurveTo(x1 - puff - bl, (yt + yb) / 2, x1, yb); ctx.quadraticCurveTo((x0 + x1) / 2, yb + 4, x0, yb);
      ctx.quadraticCurveTo(x0 - puff - bl, (yt + yb) / 2, x0, yt); fo(ctx, '#fbf5e6', 1.2, '#b7a88a');
      L(ctx, [x0 + 3, (yt + yb) / 2, x1 - 3, (yt + yb) / 2 + 1], 'rgba(183,168,138,0.6)', 0.9);
    };
    sail(-22, 10, -72, -48, 6); sail(-24, 12, -44, -18, 7); sail(8, 28, -54, -22, 5);
    P(ctx, [-44, -16, -60, -25, -40, -40], '#f3ead4', 1, '#b7a88a'); // jib
    // flag
    const fl = Math.sin(t * 6) * 2;
    ctx.beginPath(); ctx.moveTo(-6, -78); ctx.quadraticCurveTo(2, -82 + fl, 10, -78 + fl * 0.5); ctx.lineTo(10, -71 + fl * 0.5); ctx.quadraticCurveTo(2, -75 + fl, -6, -71); ctx.closePath(); fo(ctx, '#e8322c', 1, '#9a1a12');
    ctx.restore();
  };
  // the placeable pirate ship decor uses the same lively sails now
  if (A.decor && A.decor.pirate_ship) A.decor.pirate_ship = (ctx, t) => { ctx.scale(0.95, 0.95); A.ship(ctx, t, 1, false); };

  // ================= TIKI MASK (shop header) =================
  A.tiki = function (ctx) {
    // leaf headdress
    const leaves = [[-0.9, '#3f9a2b'], [-0.5, '#e8322c'], [-0.15, '#5cbd3a'], [0.2, '#f28c28'], [0.55, '#3f9a2b'], [0.9, '#5cbd3a']];
    for (const [a, col] of leaves) leaf(ctx, 0, -14, 20, 4.5, a - Math.PI / 2, col);
    // face block
    ctx.beginPath(); ctx.moveTo(-15, -16); ctx.lineTo(15, -16); ctx.lineTo(13, 20); ctx.quadraticCurveTo(0, 26, -13, 20); ctx.closePath(); fo(ctx, '#c9782e', 1.8, '#5a3416');
    ctx.save(); ctx.clip(); ctx.fillStyle = '#a85e22'; ctx.fillRect(4, -20, 14, 50); ctx.restore();
    // brows
    ctx.beginPath(); ctx.moveTo(-13, -6); ctx.quadraticCurveTo(-7, -14, -1, -6); fo(ctx, null, 3.4, '#3fa8e0');
    ctx.beginPath(); ctx.moveTo(1, -6); ctx.quadraticCurveTo(7, -14, 13, -6); fo(ctx, null, 3.4, '#3fa8e0');
    // eyes (smiling arcs)
    ctx.beginPath(); ctx.arc(-7, -2, 3.2, Math.PI, 0); fo(ctx, null, 2, '#3a2010');
    ctx.beginPath(); ctx.arc(7, -2, 3.2, Math.PI, 0); fo(ctx, null, 2, '#3a2010');
    // nose
    P(ctx, [0, -4, -4, 6, 4, 6], '#e8962e', 1.2, '#5a3416');
    // big grin with teeth
    ctx.beginPath(); ctx.moveTo(-11, 9); ctx.quadraticCurveTo(0, 22, 11, 9); ctx.closePath(); fo(ctx, '#3a1a0a', 1.4, '#3a1a0a');
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#fffbea'; ctx.fillRect(-12, 8, 24, 5);
    for (let x = -8; x <= 8; x += 4) L(ctx, [x, 8, x, 13], '#3a1a0a', 0.9);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-15, -16); ctx.lineTo(15, -16); ctx.lineTo(13, 20); ctx.quadraticCurveTo(0, 26, -13, 20); ctx.closePath(); fo(ctx, null, 1.8, '#5a3416');
  };

  // ================= ICONS (shop & inventory pictures), ~32px box =================
  ICON.raspberry = (c) => {
    // detailed raspberry with green calyx, like the shop picture
    c.save(); c.scale(1.15, 1.15);
    const dr = [];
    for (let row = 0; row < 5; row++) {
      const sq = [1, 1, 0.98, 0.92, 0.85][row];
      const n = [4, 5, 5, 4, 3][row];
      for (let k = 0; k < n; k++) dr.push([(k - (n - 1) / 2) * 3.5 * sq, -3.5 + row * 3.3]);
    }
    for (const [x, y] of dr) C(c, x, y + 1, 2.4, '#c8183f', 0);
    for (const [x, y] of dr) { C(c, x, y, 2.15, '#e3294f', 0.7, '#a01232'); C(c, x - 0.7, y - 0.8, 0.6, 'rgba(255,255,255,0.85)', 0); }
    // calyx leaves
    for (const a of [-2.5, -1.9, -1.2, -0.6]) leaf(c, 0, -6, 7, 2.6, a, '#4fae34');
    E(c, 0, -6.5, 2, 1.4, '#3a8f27', 0);
    c.restore();
  };
  ICON.cabbage = (c) => {
    for (const a of [-2.8, -2.0, -1.2, -0.4, 0.4]) leaf(c, 0, 2, 11, 5, a, '#4ea935');
    C(c, 0, 0, 8.5, '#9bd66a', 1, '#5b9a3c');
    ctx_veins(c);
    C(c, 1, -1, 4.6, '#c6ec96', 0.9, '#7fb352');
  };
  function ctx_veins(c) { for (const a of [-2.4, -1.4, -0.4]) L(c, [0, 2, Math.cos(a) * 8, 2 + Math.sin(a) * 8], 'rgba(90,150,60,0.6)', 0.8); }
  ICON.beans = (c) => {
    for (const [x, a] of [[-3, -0.35], [3.5, 0.3]]) {
      c.save(); c.translate(x, 0); c.rotate(a);
      c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(6, -6, 5, 6, 0, 12); c.bezierCurveTo(-4, 6, -4, -6, 0, -12); fo(c, '#43ad2f', 1, '#2a7a1c');
      for (const y of [-6, 0, 6]) C(c, 0.6, y, 2.1, '#5ec944', 0);
      L(c, [-1.2, -9, -1.6, 9], 'rgba(30,100,20,0.4)', 0.8);
      c.restore();
    }
  };
  ICON.corn = (c) => {
    c.save(); c.rotate(-0.35);
    E(c, 0, -1, 5.6, 11.5, '#ffd33f', 1, '#c49012');
    for (let y = -9; y <= 8; y += 2.6) for (let x = -3.6; x <= 3.6; x += 2.4) C(c, x, y, 1.15, '#ffe36a', 0.5, '#d9a821');
    c.beginPath(); c.moveTo(-6, 11); c.quadraticCurveTo(-9, 0, -3, -8); c.quadraticCurveTo(-3, 4, 0, 12); fo(c, '#6cbd3c', 1);
    c.beginPath(); c.moveTo(6, 11); c.quadraticCurveTo(9, 2, 4, -5); c.quadraticCurveTo(3, 5, 0, 12); fo(c, '#58ab31', 1);
    for (const a of [-0.4, 0, 0.4]) L(c, [0, -12, Math.sin(a) * 4, -16], '#d9c45a', 1.1);
    c.restore();
  };
  ICON.onion = (c) => {
    for (const a of [-0.35, 0, 0.35]) blade(c, 0, -6, 9, a, a * 0.4, 1.6, '#4fae34');
    c.beginPath(); c.moveTo(0, -8); c.bezierCurveTo(11, -5, 11, 8, 2, 10); c.lineTo(-2, 10); c.bezierCurveTo(-11, 8, -11, -5, 0, -8); fo(c, '#eef3cf', 1, '#9fae78');
    for (const x of [-4, 0, 4]) L(c, [x * 0.5, -6, x, 9], 'rgba(150,170,110,0.55)', 0.8);
    E(c, -3, -2, 1.6, 3, 'rgba(255,255,255,0.7)', 0);
  };
  ICON.pineapple = (c) => {
    for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) blade(c, 0, -5, 10, a, a * 0.2, 1.8, a ? '#3f9a35' : '#4fae34');
    c.beginPath(); c.ellipse(0, 4, 7, 8.5, 0, 0, TAU); fo(c, '#f6b82c', 1, '#b97810');
    c.save(); c.beginPath(); c.ellipse(0, 4, 7, 8.5, 0, 0, TAU); c.clip();
    for (let k = -16; k < 16; k += 3.4) { L(c, [-8, -6 + k, 8, 10 + k], 'rgba(170,100,20,0.6)', 0.8); L(c, [8, -6 + k, -8, 10 + k], 'rgba(170,100,20,0.6)', 0.8); }
    E(c, -3, 1, 2, 3, 'rgba(255,255,255,0.35)', 0);
    c.restore();
  };
  ICON.tomato = (c) => {
    C(c, 0, 2, 9.5, '#ec3b2a', 1, '#a81a10');
    E(c, -3.5, -1.5, 2.6, 1.8, 'rgba(255,255,255,0.55)', 0, null, -0.5);
    P(c, [0, -7, -6, -9, -2, -5, 0, -10, 2, -5, 6, -9], '#3c9a2b', 0.8);
  };
  ICON.pumpkin = (c) => {
    for (const [x, rx] of [[-5, 6], [5, 6], [0, 6.5]]) E(c, x, 2, rx, 8, '#f58a1f', 1, '#b45a0c');
    E(c, -4, -1, 1.6, 3, 'rgba(255,255,255,0.35)', 0);
    L(c, [0, -6, 2, -11], '#6a7a22', 2.4); leaf(c, 2, -9, 7, 2.5, -0.4, '#4fae34');
  };
  ICON.sugarcane = (c) => {
    for (const [x, a] of [[-5, -0.12], [0, 0], [5, 0.12]]) {
      c.save(); c.translate(x, 0); c.rotate(a);
      c.beginPath(); c.rect(-2, -12, 4, 24); fo(c, '#cbe07a', 0.9, '#8aa23a');
      for (const y of [-5, 2, 8]) L(c, [-2, y, 2, y], '#8aa23a', 0.9);
      c.restore();
    }
    leaf(c, 0, -10, 8, 2, -0.9, '#4fae34');
  };
  ICON.vanilla = (c) => {
    for (const x of [-4, 0, 4]) E(c, x, 3, 1.8, 9.5, '#6a3e1c', 0.8, '#3a2010', x * 0.06);
    blossom(c, 4, -7, 4, '#fff4c9', '#f5c542');
  };
  ICON.egg = (c) => {
    c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(7, -10, 8.5, 2, 8, 4); c.bezierCurveTo(7.5, 10, -7.5, 10, -8, 4); c.bezierCurveTo(-8.5, 2, -7, -10, 0, -10); fo(c, '#fbf3e2', 1, '#b5a582');
    E(c, -3, -3, 2, 3.4, 'rgba(255,255,255,0.95)', 0, null, 0.2);
    E(c, 3, 5, 3, 2.4, 'rgba(210,190,150,0.35)', 0);
  };
  ICON.wool = (c) => {
    for (const [x, y, r] of [[-5, 1, 6], [4, 0, 6.5], [0, -5, 6], [0, 5, 6]]) C(c, x, y, r + 1, '#b4a596', 0);
    for (const [x, y, r] of [[-5, 1, 6], [4, 0, 6.5], [0, -5, 6], [0, 5, 6]]) C(c, x, y, r, '#fbf8f1', 0);
    for (const [x, y] of [[-3, -5], [3, -2]]) C(c, x, y, 1.6, '#ffffff', 0);
  };
  ICON.coin = (c) => { C(c, 0, 1, 9, '#e0a51a', 0); C(c, 0, 0, 9, '#ffd33a', 1.2, '#c88a10'); C(c, 0, 0, 6.2, '#ffe064', 0); E(c, -3, -3.5, 2.4, 1.4, 'rgba(255,255,255,0.75)', 0, null, -0.6); };
})(window.IP);

// ================= HUT, LEVELS 1–2: the person's own painted artwork (img/hut_1.webp, img/hut_2.webp) =================
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  // each picture is 640×640: cx, cy = footprint centre in the picture; s = scale so the whole picture,
  // planks and lean-to included, stays inside the 2×2 footprint
  const HUTS = {
    1: { url: U.hut_1, cx: 302, cy: 431, s: 43 / 233 },
    2: { url: U.hut_2, cx: 307, cy: 409, s: 58 / 329 },
  };
  for (const h of Object.values(HUTS)) if (h.url) { h.img = new Image(); h.img.src = h.url; }
  const prevBarn = A.barn;
  A.barn = function (ctx, lvl, t) {
    const h = HUTS[lvl];
    if (!h || !h.img || !h.img.complete || !h.img.naturalWidth) return prevBarn(ctx, lvl, t);
    ctx.beginPath(); ctx.ellipse(0, 4, 56, 26, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.2)'; ctx.fill();
    ctx.drawImage(h.img, -h.cx * h.s, -h.cy * h.s, 640 * h.s, 640 * h.s);
  };
})(window.IP);

// ================= CHICKEN: the person's painted chicken (img/chicken*.webp), animated in code =================
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  if (!U.chicken || !U.chicken_feet) return;
  const body = new Image(), feet = new Image();
  body.onload = feet.onload = () => A.iconCache && A.iconCache.clear();
  (A.SHOP_HEAD = A.SHOP_HEAD || {}).chicken = { img: body, sx: 8, sy: 14, sw: 158, sh: 192 }; // head close-up for the shop
  body.src = U.chicken; feet.src = U.chicken_feet;
  // images are 320×320; feet touch the ground at (153, 297); feet split at x = 120
  const OX = 153, OY = 297, SPLIT = 120, S = 20 / 300;
  const prev = A.animal;
  A.animal = function (ctx, id, t, phase, moving, dir, seed) {
    if (id !== 'chicken' || !body.complete || !body.naturalWidth || !feet.complete) return prev(ctx, id, t, phase, moving, dir, seed);
    const sd = seed != null ? seed : (moving ? 0 : phase);
    const cyc = (t * 0.55 + sd * 1.37) % 7;
    let peck = 0, fluff = 0, hop = 0;
    if (!moving) {
      if (cyc < 1.2) peck = Math.max(0, Math.sin(cyc / 1.2 * Math.PI * 2)) ** 0.7; // two quick pecks
      else if (cyc > 3 && cyc < 3.6) fluff = Math.sin((cyc - 3) / 0.6 * Math.PI * 3); // ruffles its feathers
      else if (cyc > 5 && cyc < 5.45) hop = Math.sin((cyc - 5) / 0.45 * Math.PI); // little hop
    }
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 8.5 - hop * 2, 3.2 - hop * 0.6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.16)'; ctx.fill();
    ctx.scale(dir * S, S);
    const ph = moving ? phase * 2 : 0;
    const liftL = moving ? Math.max(0, Math.sin(ph)) * 34 : 0, liftR = moving ? Math.max(0, Math.sin(ph + Math.PI)) * 34 : 0;
    const hopY = -hop * 70;
    // feet
    const foot = (x0, x1, lift, dx) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x0 - OX, -OY, x1 - x0, 320); ctx.clip();
      ctx.drawImage(feet, -OX + dx, -OY - lift + hopY, 320, 320); ctx.restore();
    };
    foot(0, SPLIT, liftL, moving ? Math.sin(ph) * 10 : 0);
    foot(SPLIT, 320, liftR, moving ? -Math.sin(ph) * 10 : 0);
    // body: bob, waddle, peck and squash, pivoting just above the feet
    const bob = moving ? -Math.abs(Math.sin(phase)) * 22 : 0;
    const waddle = moving ? Math.sin(phase) * 0.09 : 0;
    const breathe = Math.sin(t * 2.4 + sd) * 0.015;
    ctx.translate(0, -40 + bob + hopY);
    ctx.rotate(waddle - peck * 0.42);
    ctx.scale(1 + fluff * 0.05 - breathe, 1 - fluff * 0.04 + breathe + hop * 0.04);
    ctx.drawImage(body, -OX, -OY + 40, 320, 320);
    ctx.restore();
  };
})(window.IP);

// ================= COCONUT PALM: the person's painted palm in 3 stages (img/palm_1..3.webp) =================
// 1 young (just planted, before its first harvest) · 2 mature (growing coconuts) · 3 harvestable
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  // bx, by = foot of the trunk in each picture; all three share one scale so the palm visibly grows
  const ST = [
    { url: U.palm_1, w: 235, h: 444, bx: 130, by: 432 },
    { url: U.palm_2, w: 340, h: 444, bx: 175.5, by: 432 },
    { url: U.palm_3, w: 312, h: 444, bx: 183, by: 432 },
  ];
  for (const s of ST) if (s.url) { s.img = new Image(); s.img.src = s.url; }
  const S = 95 / 420;
  const prev = A.palm;
  A.palm = function (ctx, ready, t, v, grown) {
    const st = ST[ready ? 2 : grown ? 1 : 0];
    if (!st.img || !st.img.complete || !st.img.naturalWidth) return prev(ctx, ready, t, v);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 1, ready || grown ? 20 : 12, ready || grown ? 9 : 5.5, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.18)'; ctx.fill();
    if (v % 2) ctx.scale(-1, 1); // mirror every other palm for variety
    // gentle sway in the breeze, pivoting at the foot of the trunk
    const sway = Math.sin(t * 0.9 + v * 1.7) * 0.018;
    ctx.transform(1, 0, sway, 1, 0, 0);
    ctx.drawImage(st.img, -st.bx * S, -st.by * S, st.w * S, st.h * S);
    ctx.restore();
  };
})(window.IP);

// ================= the person's painted UI pictures: coconut icon, palm shop picture =================
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  const load = (u) => { if (!u) return null; const i = new Image(); i.onload = () => A.iconCache && A.iconCache.clear(); i.src = u; return i; };
  const coco = load(U.icon_coconut);
  const prevCoco = A.ICON.coconut;
  // used everywhere a coconut icon shows: inventory, the "ready" bubble over a palm, orders, +N popups
  A.ICON.coconut = (c) => { if (coco && coco.complete && coco.naturalWidth) c.drawImage(coco, -16, -16, 32, 32); else prevCoco(c); };
  A.SHOP_PIC = { palm: load(U.shop_palm) };
  // the green Ducat coin from the painted top bar replaces the old pearl icon
  const ducat = load(U.icon_ducat), prevPearl = A.ICON.pearl;
  A.ICON.pearl = (c) => {
    if (!(ducat && ducat.complete && ducat.naturalWidth)) return prevPearl(c);
    c.save(); c.beginPath(); c.arc(0, 0, 9.5, 0, Math.PI * 2); c.clip(); c.drawImage(ducat, -10.6, -10.6, 21.2, 21.2); c.restore();
  };
})(window.IP);

// ================= FARM TILES: the person's painted plot states (img/tile_*.webp) =================
// plowed (after the shovel) · seeded (just planted) · fallow (after harvest; the shovel turns it back to plowed)
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  const T = {};
  const fit = (im) => {
    // measure the painted diamond so every tile lines up with the 64×32 grid cell
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
    for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) if (d[(yy * c.width + xx) * 4 + 3] > 60) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    const s = 56 / (x1 - x0); // a bit narrower than the 64-px cell so neighbouring plots don't overlap
    // the diamond's centre: halfway across, and half its width / 4 below the top (2:1 iso), ignoring the soil's thickness
    return { s, cx: (x0 + x1) / 2, cy: y0 + (x1 - x0) / 4 + 2 };
  };
  for (const k of ['plowed', 'seeded', 'fallow']) {
    const u = U['tile_' + k]; if (!u) continue;
    const im = new Image(); im.onload = () => { T[k] = { im, ...fit(im) }; }; im.src = u;
  }
  const draw = (k) => { const t = T[k]; ctx_.drawImage(t.im, -t.cx * t.s, -t.cy * t.s, t.im.naturalWidth * t.s, t.im.naturalHeight * t.s); };
  let ctx_ = null;
  const prevPlot = A.plot;
  A.plot = function (ctx, state, t) {
    const k = state === 'fallow' ? 'fallow' : 'plowed';
    if (!T[k]) return prevPlot(ctx, state, t);
    ctx_ = ctx; draw(k);
  };
  const prevCrop = A.crop;
  A.crop = function (ctx, cropId, stage, t) {
    if (stage === 0 && T.seeded) { ctx_ = ctx; draw('seeded'); return; }
    prevCrop(ctx, cropId, stage, t);
  };
})(window.IP);

// ================= PIG: the person's painted pig (img/pig.webp + pig_legs.webp), animated in code =================
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  if (!U.pig || !U.pig_legs) return;
  const body = new Image(), legs = new Image();
  const done = () => A.iconCache && A.iconCache.clear();
  body.onload = done; legs.onload = done;
  body.src = U.pig; legs.src = U.pig_legs;
  (A.SHOP_HEAD = A.SHOP_HEAD || {}).pig = { img: body, sx: 52, sy: 40, sw: 126, sh: 172 }; // head close-up for the shop
  // pictures are 351×281; the hooves stand on y = 259, centred on x = 185; three hooves split at x = 162 and 228
  const W = 351, H = 281, OX = 185, OY = 259, SPL = [0, 162, 228, W], S = 30 / 243;
  const prev = A.animal;
  A.animal = function (ctx, id, t, phase, moving, dir, seed) {
    if (id !== 'pig' || !body.complete || !body.naturalWidth || !legs.complete) return prev(ctx, id, t, phase, moving, dir, seed);
    const sd = seed != null ? seed : (moving ? 0 : phase);
    const cyc = (t * 0.5 + sd * 1.21) % 8;
    let sniff = 0, wiggle = 0, hop = 0;
    if (!moving) {
      if (cyc < 1.8) sniff = Math.sin(cyc / 1.8 * Math.PI); // snout down to the ground, rooting about
      else if (cyc > 3.5 && cyc < 4.1) wiggle = Math.sin((cyc - 3.5) / 0.6 * Math.PI * 4); // happy wiggle
      else if (cyc > 6 && cyc < 6.4) hop = Math.sin((cyc - 6) / 0.4 * Math.PI); // little bounce
    }
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 15 - hop * 2, 5 - hop * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.16)'; ctx.fill();
    ctx.scale(dir * S, S);
    const ph = moving ? phase * 2 : 0;
    const hopY = -hop * 60;
    // legs (full length, extended up under the belly) swing smoothly from the hip, behind the body
    const HIPS = [[132, 196], [194, 200], [262, 192]];
    for (let i = 0; i < 3; i++) {
      const o = i === 1 ? Math.PI : 0;
      const sw = moving ? Math.sin(ph + o) * 0.26 : 0;
      const lift = moving ? Math.max(0, -Math.cos(ph + o)) * 5 : 0;
      const [hx, hy] = HIPS[i];
      ctx.save();
      ctx.translate(hx - OX, hy - OY + hopY - lift);
      ctx.rotate(sw);
      ctx.beginPath(); ctx.rect(SPL[i] - hx, -hy - 40, SPL[i + 1] - SPL[i], H + 40); ctx.clip();
      ctx.drawImage(legs, -hx, -hy, W, H);
      ctx.restore();
    }
    // body: trot bob and roll, rooting, wiggles and breathing
    const bob = moving ? -Math.abs(Math.sin(phase)) * 16 : 0;
    const roll = moving ? Math.sin(phase) * 0.05 : 0;
    const breathe = Math.sin(t * 2 + sd) * 0.012;
    ctx.translate(0, -60 + bob + hopY);
    ctx.rotate(roll - sniff * 0.12 + wiggle * 0.03);
    ctx.scale(1 + breathe + wiggle * 0.02, 1 - breathe * 0.5 + hop * 0.03);
    ctx.drawImage(body, -OX, -OY + 60, W, H);
    ctx.restore();
  };
})(window.IP);

// ================= DECOR: the person's painted fern, totem, anthurium, orchid, campfire and wrecked boat =================
// Each sprite is anchored at its ground point (gx, gy in sprite px) and drawn W world px wide.
(function (IP) {
  const A = IP.ART, D = A.decor;
  const U = IP.ASSET_URLS || {};
  const load = (u) => { if (!u) return null; const i = new Image(); i.onload = () => A.iconCache && A.iconCache.clear(); i.src = u; return i; };
  const ok = (im) => im && im.complete && im.naturalWidth;
  const shadow = (ctx, rx, ry) => { ctx.fillStyle = 'rgba(40,50,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const put = (ctx, im, gx, gy, W) => { const s = W / im.naturalWidth; ctx.drawImage(im, -gx * s, -gy * s, im.naturalWidth * s, im.naturalHeight * s); };
  // plants sway from the base: a small skew that grows with height
  const sway = (ctx, t, seed, amt) => { const a = Math.sin(t * 1.3 + seed) * amt + Math.sin(t * 2.9 + seed * 2) * amt * 0.35; ctx.transform(1, 0, a, 1, 0, 0); };

  const S = {
    fern: { im: load(U.deco_fern), gx: 74.7, gy: 90.9, W: 52, sh: [17, 6], sway: 0.05 },
    tiki_statue: { im: load(U.deco_totem), gx: 78.9, gy: 291, W: 54, sh: [20, 8] },
    anthurium: { im: load(U.deco_anthurium), gx: 71.5, gy: 115, W: 37, sh: [12, 4.4], sway: 0.045 },
    orchids: { im: load(U.deco_orchid), gx: 65.7, gy: 130, W: 37, sh: [12, 4.4], sway: 0.05 },
    campfire: { im: load(U.deco_campfire), gx: 84.8, gy: 88, W: 46, sh: [19, 7] },
    boat_shelter: { im: load(U.deco_boat), gx: 137.8, gy: 157.5, W: 74, sh: [29, 10.5] },
  };
  const flame = load(U.deco_flame);
  for (const [id, s] of Object.entries(S)) {
    const prev = D[id];
    D[id] = (ctx, t) => {
      if (!ok(s.im)) return prev && prev(ctx, t);
      shadow(ctx, s.sh[0], s.sh[1]);
      ctx.save();
      if (s.sway) sway(ctx, t || 0, s.gx, s.sway);
      put(ctx, s.im, s.gx, s.gy, s.W);
      ctx.restore();
      if (id === 'campfire') fire(ctx, t || 0, s);
    };
  }
  // campfire: the painted flame flickers (never smaller than the painted one, so it always covers it),
  // with a warm glow and sparks drifting up
  function fire(ctx, t, s) {
    if (!ok(flame)) return;
    const k = s.W / flame.naturalWidth, z = s.W / 58;
    const n = Math.sin(t * 13) * 0.5 + Math.sin(t * 21 + 1.7) * 0.3 + Math.sin(t * 7.3 + 0.4) * 0.2; // -1..1 flicker
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(0, -10 * z, 2, 0, -10 * z, 26 * z);
    gl.addColorStop(0, `rgba(255,170,40,${0.28 + n * 0.06})`); gl.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -10 * z, 26 * z, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const footY = -3; // the flame's foot sits on the logs, just above the ring's ground point
    const sy = 1.06 + 0.1 * n, sx = 1.04 - 0.03 * n, lean = Math.sin(t * 3.1) * 0.06;
    const draw = () => ctx.drawImage(flame, -s.gx * k, -s.gy * k - footY, flame.naturalWidth * k, flame.naturalHeight * k);
    ctx.save();
    ctx.translate(0, footY); ctx.transform(sx, 0, -lean, sy, 0, 0);
    draw();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.12 * Math.max(0, n); // brighter core pulsing
    draw();
    ctx.restore();
    // sparks
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.7 + i / 5) % 1, x = (Math.sin(i * 12.9 + t * 2) * 5 + (i - 2) * 2) * z, y = (-16 - p * 30) * z;
      ctx.fillStyle = `rgba(255,${190 - p * 80 | 0},60,${(1 - p) * 0.9})`;
      ctx.beginPath(); ctx.arc(x, y, 1.1 * (1 - p) + 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
})(window.IP);
