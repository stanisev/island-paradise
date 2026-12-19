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
    // References/barn_upgrades.png (tools/split-sheet.js): footprint centre = bottom corner raised by a quarter of the width
    3: { url: U.barn_3, cx: 116, cy: 155, s: 116 / 232 },
    4: { url: U.barn_4, cx: 120, cy: 154, s: 120 / 240 },
    5: { url: U.barn_5, cx: 119, cy: 181, s: 120 / 238 },
  };
  A.BARN_SCALE = 1; // the painting's base exactly covers the barn's 2×2 tiles
  for (const h of Object.values(HUTS)) if (h.url) { h.img = new Image(); h.img.src = h.url; }
  const prevBarn = A.barn;
  A.barn = function (ctx, lvl, t) {
    const h = HUTS[lvl];
    if (!h || !h.img || !h.img.complete || !h.img.naturalWidth) return prevBarn(ctx, lvl, t);
    const z = A.BARN_SCALE, sc = h.s * z;
    ctx.beginPath(); ctx.ellipse(0, 4, 56 * z, 26 * z, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.2)'; ctx.fill();
    ctx.drawImage(h.img, -h.cx * sc, -h.cy * sc, h.img.naturalWidth * sc, h.img.naturalHeight * sc);
  };
  A.barnReady = (lvl) => { const h = HUTS[lvl]; return !!(h && h.img && h.img.complete && h.img.naturalWidth); };
  // barn building materials: the person's painted icons (img/mat_<id>.webp) once they arrive, simple drawn ones until then
  const MAT_IM = {};
  for (const m of ['nails', 'leaf', 'paint', 'rope', 'wood']) if (U['mat_' + m]) { MAT_IM[m] = new Image(); MAT_IM[m].onload = () => A.iconCache && A.iconCache.clear(); MAT_IM[m].src = U['mat_' + m]; }
  const OL = '#3b2616';
  const DRAWN = {
    nails: (c) => { for (const [x, a] of [[-5, -0.25], [0, 0.05], [5, 0.3]]) { c.save(); c.translate(x, 2); c.rotate(a); c.fillStyle = '#b8c2ca'; c.strokeStyle = OL; c.lineWidth = 1.2; c.beginPath(); c.rect(-1.3, -9, 2.6, 15); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -9.5, 4, 1.8, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } },
    leaf: (c) => { c.save(); c.rotate(-0.6); c.fillStyle = '#5cbf2a'; c.strokeStyle = OL; c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 0, 6.5, 13, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 13); c.strokeStyle = '#2f7a1c'; c.stroke(); c.restore(); },
    paint: (c) => { c.fillStyle = '#c9884a'; c.strokeStyle = OL; c.lineWidth = 1.3; c.beginPath(); c.roundRect(-8, -6, 16, 15, 2); c.fill(); c.stroke(); c.fillStyle = '#e8402c'; c.beginPath(); c.ellipse(0, -6, 8, 3, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(-3, 2, 2.2, 0, 7); c.fill(); c.fillStyle = '#3aa0e0'; c.beginPath(); c.arc(3, 3, 2.2, 0, 7); c.fill(); },
    rope: (c) => { c.strokeStyle = OL; c.lineWidth = 4.6; for (const r of [10, 6.5, 3]) { c.beginPath(); c.ellipse(0, 1, r, r * 0.8, 0, 0, 7); c.stroke(); } c.strokeStyle = '#d9a95a'; c.lineWidth = 2.6; for (const r of [10, 6.5, 3]) { c.beginPath(); c.ellipse(0, 1, r, r * 0.8, 0, 0, 7); c.stroke(); } },
    wood: (c) => { c.fillStyle = '#a8692a'; c.strokeStyle = OL; c.lineWidth = 1.3; c.beginPath(); c.roundRect(-11, -5, 20, 10, 4); c.fill(); c.stroke(); c.fillStyle = '#e8c27a'; c.beginPath(); c.ellipse(9, 0, 3.5, 5, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#a8692a'; c.beginPath(); c.ellipse(9, 0, 1.5, 2.5, 0, 0, 7); c.stroke(); },
  };
  for (const m of Object.keys(DRAWN)) {
    A.ICON['mat_' + m] = (c) => {
      const im = MAT_IM[m];
      if (im && im.complete && im.naturalWidth) { const k = 30 / Math.max(im.naturalWidth, im.naturalHeight); c.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); }
      else DRAWN[m](c);
    };
  }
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

// ================= PAINTED CROPS: img/crop_<id>_{grow,ready,dead,icon}.webp, cut by tools/split-crop.js =================
// A crop with these pictures uses them for growing / ready / withered and for its shop and inventory icon;
// the seeded stage stays the shared painted seeded plot. Crops without pictures keep the drawn plants.
(function (IP) {
  const A = IP.ART;
  const U = IP.ASSET_URLS || {};
  const load = (u) => { const i = new Image(); i.onload = () => A.iconCache && A.iconCache.clear(); i.src = u; return i; };
  const ok = (i) => i && i.complete && i.naturalWidth;
  const P = {};
  for (const id of Object.keys(IP.CROPS || {})) {
    if (!U['crop_' + id + '_ready']) continue;
    P[id] = { 1: load(U['crop_' + id + '_grow']), 2: load(U['crop_' + id + '_ready']), withered: load(U['crop_' + id + '_dead']), icon: U['crop_' + id + '_icon'] && load(U['crop_' + id + '_icon']) };
    const prevIcon = A.ICON[id], pc = P[id];
    A.ICON[id] = (c) => {
      if (!ok(pc.icon)) return prevIcon && prevIcon(c);
      const im = pc.icon, k = 30 / Math.max(im.naturalWidth, im.naturalHeight); // a little margin so the edges never touch the box
      c.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
    };
  }
  // where a plant's foot stands below the plot's centre: bushy plants stand nearer the middle so they look centred
  const LIFT = { raspberry: 2, onion: 5, tomato: 3, pineapple: 4, cabbage: 7, pumpkin: 5, vanilla: 4, blueberry: 3, eggplant: 4, cantaloupe: 5, lilikoi: 3, cucumber: 4, leek: 4, wheat: 4, grape: 4, coffee: 4, cauliflower: 5, spinach: 5, beet: 5, honeydew: 5, thyme: 4, potato: 4, yam: 5, carrot: 5, taro: 5, strawberry: 4, passionfruit: 4, pepper: 4, watermelon: 5, babybreath: 4, rice: 5, garlic: 5 };
  // per-crop size: tall, narrow plants would tower over the plot at full width
  const SIZE = { leek: 0.7 };
  const prevCrop = A.crop;
  A.crop = function (ctx, cropId, stage, t) {
    const pc = P[cropId], im = pc && pc[stage];
    if (!ok(im) || !ok(pc[2])) return prevCrop(ctx, cropId, stage, t);
    // all three plants share one scale (the ready plant spans 42 px), standing on the middle of the plot
    const k = 42 * (SIZE[cropId] || 1) / pc[2].naturalWidth, w = im.naturalWidth * k, h = im.naturalHeight * k;
    ctx.save(); ctx.translate(0, LIFT[cropId] != null ? LIFT[cropId] : 9);
    // a gentle sway from the soil up; withered plants hang still
    if (stage !== 'withered') ctx.transform(1, 0, Math.sin(t * 1.6 + cropId.length) * 0.035, 1, 0, 0);
    ctx.drawImage(im, -w / 2, -h + 2, w, h);
    ctx.restore();
  };
})(window.IP);

// ================= SHOVEL: the plow tool's shovel (the person's painted one; a drawn one until it loads) =================
// origin at the blade's tip; the shovel points up from there, about 40 px long
(function (IP) {
  const A = IP.ART;
  const OL = '#3b2616';
  // the person's painted shovel (img/ui_shovel.webp): its blade tip sits at (52,155) and it leans 0.685 rad to the right,
  // so it is turned upright here and callers tilt it as they like
  const U = IP.ASSET_URLS || {};
  const pic = U.ui_shovel ? Object.assign(new Image(), { src: U.ui_shovel }) : null;
  const drawn = (ctx) => {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // handle: a wooden shaft with a light edge
    ctx.lineWidth = 6.4; ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -33); ctx.stroke();
    ctx.lineWidth = 3.6; ctx.strokeStyle = '#c97f2e'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -33); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = '#eaa955'; ctx.beginPath(); ctx.moveTo(-0.8, -14); ctx.lineTo(-0.8, -32); ctx.stroke();
    // D-grip in steel
    ctx.beginPath(); ctx.roundRect(-5.5, -42, 11, 9, 3);
    ctx.fillStyle = '#b9c3cb'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-2.8, -39.6, 5.6, 4, 1.5); ctx.fillStyle = OL; ctx.fill();
    // collar
    ctx.beginPath(); ctx.roundRect(-3.2, -15.5, 6.4, 5, 1.5); ctx.fillStyle = '#8d979f'; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
    // blade: a rounded spade with a pointed tip
    ctx.beginPath(); ctx.moveTo(-7.5, -11); ctx.quadraticCurveTo(0, -13, 7.5, -11); ctx.quadraticCurveTo(8.5, -3, 0, 0); ctx.quadraticCurveTo(-8.5, -3, -7.5, -11); ctx.closePath();
    const g = ctx.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#eef3f6'); g.addColorStop(0.55, '#c3ccd3'); g.addColorStop(1, '#8f9aa3');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(-4.5, -9.5); ctx.quadraticCurveTo(-4.8, -4.5, -1.5, -2.2); ctx.stroke();
    // clods of soil on the blade
    ctx.fillStyle = '#a8692a'; ctx.lineWidth = 1; ctx.strokeStyle = OL;
    for (const [x, y, r] of [[3.2, -3.4, 1.9], [-1.8, -6.5, 1.4], [5, -7.5, 1.2]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  };
  A.shovel = function (ctx) {
    if (!pic || !pic.complete || !pic.naturalWidth) return drawn(ctx);
    const k = 36 / 155; // tip to grip is 155 px in the picture, 36 px in the world
    ctx.save(); ctx.rotate(-0.685);
    ctx.drawImage(pic, -52 * k, -155 * k, pic.naturalWidth * k, pic.naturalHeight * k);
    ctx.restore();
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
    // References/beach_assets_1.png
    chopping_stump: { im: load(U.deco_stump), gx: 82, gy: 128, W: 50, sh: [21, 8] },
    umbrella: { im: load(U.deco_umbrella), gx: 94, gy: 152, W: 60, sh: [0, 0] },
    beach_chair: { im: load(U.deco_sunbed), gx: 96, gy: 116, W: 62, sh: [26, 10] },
    conch_shell: { im: load(U.deco_shell), gx: 55, gy: 71, W: 30, sh: [0, 0] },
    tiki_torch: { im: load(U.deco_torch), gx: 41.5, gy: 213, W: 21, sh: [6, 2.6] },
    chest: { im: load(U.ui_chest), gx: 100, gy: 172, W: 40, sh: [17, 6.5] },
    daisies: { im: load(U.deco_daisies), gx: 52, gy: 78, W: 34, sh: [12, 4.4], sway: 0.04 },
    // References/flowers-v2.png (cut by tools/split-sheet.js)
    bird_paradise: { im: load(U.deco_bird_paradise), gx: 100.7, gy: 233, W: 42, sh: [13, 4.8], sway: 0.045 },
    sunflowers: { im: load(U.deco_sunflower), gx: 58.4, gy: 234, W: 26, sh: [10, 3.8], sway: 0.035 },
    marigolds: { im: load(U.deco_marigolds), gx: 82.7, gy: 134, W: 42, sh: [15, 5.5], sway: 0.04 },
    rose_pot: { im: load(U.deco_rose_pot), gx: 79.6, gy: 238, W: 34, sh: [11, 4.2] },
    // References/decorations-v1.png
    crates: { im: load(U.deco_crate), gx: 59.4, gy: 112, W: 36, sh: [18, 7] },
    barrels: { im: load(U.deco_barrel), gx: 42.6, gy: 106, W: 27, sh: [13, 5] },
    flag: { im: load(U.deco_pirate_flag), gx: 35.8, gy: 130.8, W: 28, sh: [7, 2.8], sway: 0.05 },
    hammock: { im: load(U.deco_hammock), gx: 119.4, gy: 138, W: 84, sh: [34, 12], sway: 0.012 },
    shipwreck: { im: load(U.deco_shipwreck), gx: 147.4, gy: 140, W: 122, sh: [0, 0] },
    // References/decorations-v3.png (tools/split-sheet.js at 0.5)
    well: { im: load(U.deco_well), gx: 95, gy: 189, W: 78, sh: [32, 12] },
    lighthouse: { im: load(U.deco_tiki_lighthouse), gx: 74.6, gy: 259.6, W: 62, sh: [0, 0] },
  };
  const torchFlame = load(U.deco_torch_flame);
  const flame = load(U.deco_flame);
  for (const [id, s] of Object.entries(S)) {
    const prev = D[id];
    D[id] = (ctx, t) => {
      if (!ok(s.im)) return prev && prev(ctx, t);
      if (s.sh[0]) shadow(ctx, s.sh[0], s.sh[1]);
      ctx.save();
      if (s.sway) sway(ctx, t || 0, s.gx, s.sway);
      if (id === 'lighthouse') beacon(ctx, t || 0, s); else put(ctx, s.im, s.gx, s.gy, s.W);
      ctx.restore();
      if (id === 'campfire') fire(ctx, t || 0, s);
      if (id === 'tiki_torch') torch(ctx, t || 0, s);
    };
  }
  // the shipwreck sits on rocks in the shallows: a ring of foam laps around it
  const wreck = D.shipwreck;
  D.shipwreck = (ctx, t) => {
    const p = ((t || 0) * 0.5) % 1;
    for (const q of [p, (p + 0.5) % 1]) { ctx.beginPath(); ctx.ellipse(-13, 1, 53 + q * 16, 15 + q * 5, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - q)})`; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(-13, 1, 53, 15, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill();
    wreck(ctx, t);
  };
  // the Tiki Lighthouse stands on rocks out in the water: the same lapping foam
  const light = D.lighthouse;
  D.lighthouse = (ctx, t) => {
    const p = ((t || 0) * 0.5) % 1;
    for (const q of [p, (p + 0.5) % 1]) { ctx.beginPath(); ctx.ellipse(0, 0, 38 + q * 13, 15 + q * 5, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - q)})`; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 38, 15, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill();
    light(ctx, t);
  };
  // Tiki Lighthouse: the painted flames above the bowl lick and sway row by row (more at the tips), the fire
  // breathes with a warm glow and throws embers, and the glowing stone in the tiki's mouth pulses and twinkles
  function beacon(ctx, t, s) {
    const im = s.im, W = im.naturalWidth, H = im.naturalHeight, k = s.W / W, ox = -s.gx * k, oy = -s.gy * k;
    const rim = Math.round(H * 0.165), cx = W * 0.5;
    const n = Math.sin(t * 11) * 0.5 + Math.sin(t * 17.3 + 1.3) * 0.3 + Math.sin(t * 6.1 + 0.4) * 0.2; // -1..1 flicker
    ctx.drawImage(im, 0, rim, W, H - rim, ox, oy + rim * k, W * k, (H - rim) * k); // the tower under the fire
    // the mouth: a pulsing warm light behind the stone, then a slow twinkle on it
    const mx = ox + W * 0.47 * k, my = oy + H * 0.575 * k, pulse = 0.5 + 0.5 * Math.sin(t * 2.4), mr = 15 * k * (1 + pulse * 0.25);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    let g = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 1.6);
    g.addColorStop(0, `rgba(255,240,150,${0.35 + pulse * 0.35})`); g.addColorStop(0.5, `rgba(255,190,60,${0.18 + pulse * 0.2})`); g.addColorStop(1, 'rgba(255,150,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr * 1.6, 0, Math.PI * 2); ctx.fill();
    const tw = Math.max(0, Math.sin(t * 1.7)); // a star glint that grows and turns now and then
    if (tw > 0.05) {
      ctx.translate(mx + 2 * k, my - 3 * k); ctx.rotate(t * 0.8); ctx.fillStyle = `rgba(255,255,230,${tw * 0.9})`;
      const L = 9 * k * tw, w2 = 1.3 * k;
      ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(w2, -w2); ctx.lineTo(L, 0); ctx.lineTo(w2, w2); ctx.lineTo(0, L); ctx.lineTo(-w2, w2); ctx.lineTo(-L, 0); ctx.lineTo(-w2, -w2); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // the fire's glow
    const fy = oy + rim * 0.55 * k, fx = ox + cx * k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(fx, fy, 2, fx, fy, 40 * k * 2.2);
    g.addColorStop(0, `rgba(255,170,50,${0.3 + n * 0.07})`); g.addColorStop(1, 'rgba(255,110,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, 40 * k * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // the flames, two source rows at a time, anchored at the bowl
    const st = 1.04 + 0.1 * n, sq = 1 - 0.035 * n;
    for (let y = 0; y < rim; y += 2) {
      const h = Math.min(2, rim - y), up = (rim - y) / rim;
      const sway = (Math.sin(t * 8 - y * 0.22) * 1.8 + Math.sin(t * 14.5 - y * 0.41 + 0.6) * 0.8) * up * up;
      const y0 = rim - (rim - y) * st;
      ctx.drawImage(im, 0, y, W, h, ox + (cx * (1 - sq) + sway) * k, oy + y0 * k, W * sq * k, (h * st + 0.6) * k);
    }
    // embers drifting up out of the fire
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.55 + i / 6) % 1, sd = i * 2.39;
      const ex = fx + (Math.sin(sd) * 14 + Math.sin(t * 2 + sd) * 4 * p) * k, ey = fy - (10 + p * 70) * k;
      ctx.fillStyle = `rgba(255,${120 + (i % 2) * 70},30,${(1 - p) * 0.95})`;
      ctx.beginPath(); ctx.arc(ex, ey, (2.2 - p * 1.2) * k * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // tiki torch: the painted flame flickers and leans from the cup, with a soft glow and a few sparks
  function torch(ctx, t, s) {
    if (!ok(torchFlame)) return;
    const k = s.W / torchFlame.naturalWidth, seed = (s.gx * 7) % 3;
    const n = Math.sin(t * 14 + seed) * 0.5 + Math.sin(t * 23 + 1.1 + seed) * 0.3 + Math.sin(t * 8.1 + 0.7) * 0.2;
    const fx = (38 - s.gx) * k, fy = (58 - s.gy) * k; // the flame's foot, in the cup
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(fx, fy - 7, 1, fx, fy - 7, 20);
    gr.addColorStop(0, `rgba(255,170,40,${0.26 + n * 0.06})`); gr.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(fx, fy - 7, 20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const sy = 1.05 + 0.12 * n, sx = 1.03 - 0.04 * n, lean = Math.sin(t * 3.3 + seed) * 0.08;
    const draw = () => ctx.drawImage(torchFlame, -s.gx * k - fx, -s.gy * k - fy, torchFlame.naturalWidth * k, torchFlame.naturalHeight * k);
    ctx.save();
    ctx.translate(fx, fy); ctx.transform(sx, 0, -lean, sy, 0, 0);
    draw();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14 + 0.12 * Math.max(0, n);
    draw();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.8 + i / 3 + seed) % 1, x = fx + Math.sin(i * 9.1 + t * 2.2) * 3, y = fy - 12 - p * 20;
      ctx.fillStyle = `rgba(255,${190 - p * 80 | 0},60,${(1 - p) * 0.85})`;
      ctx.beginPath(); ctx.arc(x, y, 0.9 * (1 - p) + 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // beach finds: the person's paintings (conch shell; References/ocean_loot_1.png), bobbing gently on the sand
  {
    const LOOT = {
      shell: { im: S.conch_shell.im, gx: 55, gy: 71, W: 22 },
      bottle: { im: load(U.loot_bottle), gx: 45, gy: 100, W: 15, rot: -0.15 },
      shipbottle: { im: load(U.loot_shipbottle), gx: 62, gy: 100, W: 26 },
      gem: { im: load(U.loot_gem), gx: 50, gy: 86, W: 18 },
      boot: { im: load(U.loot_boot), gx: 55, gy: 66, W: 22 },
      can: { im: load(U.loot_can), gx: 62, gy: 74, W: 22 },
    };
    // sparkles around a find so it catches the eye: twinkling four-point stars and a soft glow on the sand,
    // brighter and gold-tinted for the rare ones
    const RARE = { gem: [190, 220, 255], shipbottle: [255, 236, 150], chest: [255, 220, 110], mat_nails: [255, 220, 110], mat_leaf: [255, 220, 110], mat_paint: [255, 220, 110], mat_rope: [255, 220, 110], mat_wood: [255, 220, 110] };
    function sparkles(ctx, kind, t, front) {
      const tint = RARE[kind] || [255, 248, 200], rare = !!RARE[kind], seed = kind.length;
      const OUT = kind === 'gem' ? [50, 80, 170] : [190, 115, 25];
      const tt = t; // t already carries the find's own offset (render adds its x)
      if (!front) {
        ctx.save(); ctx.scale(1, 0.5);
        // soft glow plus a ring that swells out of the sand and fades, so a find reads at a glance
        const pulse = 0.5 + 0.5 * Math.sin(tt * 2.4), R0 = rare ? 20 : 15;
        const g = ctx.createRadialGradient(0, -2, 1, 0, -2, R0);
        g.addColorStop(0, `rgba(255,255,255,${0.45 + 0.2 * pulse})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -2, R0, 0, Math.PI * 2); ctx.fill();
        const ph = ((tt * 0.55) % 1 + 1) % 1;
        ctx.strokeStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${0.85 * (1 - ph)})`; ctx.lineWidth = 2.2 * (1 - ph) + 0.6;
        ctx.beginPath(); ctx.arc(0, -2, 8 + ph * (R0 + 6), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        return;
      }
      // twinkles: each one grows and fades on its own beat at a spot around the find
      const n = rare ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const ph = ((tt * 0.9 + i / n + seed * 0.13) % 1 + 1) % 1;
        const k = Math.floor(tt * 0.9 + i / n + seed * 0.13); // a new spot for every twinkle
        const a = k * 2.39996 + i * 1.7, r = 10 + (((k * 7 + i * 3) % 5) + 5) % 5 * 2;
        const x = Math.cos(a) * r, y = -8 + Math.sin(a) * r * 0.6 - ph * 5;
        const v = Math.sin(ph * Math.PI), s = v * (rare ? 5.5 : 4.5);
        if (s < 0.4) continue;
        const star = () => { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); };
        // painted look: a warm outline under a bright fill, like the rest of the art
        ctx.lineJoin = 'round'; ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${OUT[0]},${OUT[1]},${OUT[2]},${0.75 * v})`; star(); ctx.stroke();
        ctx.fillStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${v})`; star(); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${v})`; ctx.beginPath(); ctx.arc(x, y, s * 0.24, 0, Math.PI * 2); ctx.fill();
      }
    }
    A.findSparkles = sparkles;
    const prevFind = A.find;
    A.find = function (ctx, kind, t) {
      if (kind.startsWith('mat_')) { // a barn material on the sand: its icon, bobbing a little
        shadow(ctx, 9, 3.2);
        ctx.save(); ctx.translate(0, -9 + Math.sin(t * 3) * 0.8); ctx.scale(0.62, 0.62); A.icon(ctx, kind); ctx.restore();
        return;
      }
      const L = LOOT[kind];
      if (!L || !ok(L.im)) return prevFind(ctx, kind, t);
      if (kind !== 'shell' && kind !== 'shipbottle') shadow(ctx, L.W * 0.36, L.W * 0.12);
      ctx.save(); ctx.translate(0, Math.sin(t * 3) * 0.8 - 1);
      if (kind === 'gem') { ctx.translate(0, -Math.abs(Math.sin(t * 2.2)) * 1.5); }
      put(ctx, L.im, L.gx, L.gy, L.W);
      if (kind === 'gem') { // a glint sweeping over the gem
        const g = (t * 0.6) % 1;
        if (g < 0.25) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${0.7 * Math.sin(g / 0.25 * Math.PI)})`; ctx.beginPath(); const x = -6 + g * 40; ctx.moveTo(x, -14); ctx.lineTo(x + 2, -8); ctx.lineTo(x, -2); ctx.lineTo(x - 2, -8); ctx.closePath(); ctx.fill(); }
      }
      ctx.restore();
    };
    // shark fin cutting through the water, with its painted ripple
    const fin = load(U.loot_fin), prevFin = A.fin;
    A.fin = function (ctx, t, dir) {
      if (!ok(fin)) return prevFin(ctx, t, dir);
      ctx.save(); ctx.scale(dir, 1); ctx.translate(0, Math.sin(t * 2.4) * 0.8);
      put(ctx, fin, 60, 104, 22);
      ctx.restore();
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

// ================= COOKING POT: the person's painted pot (img/pot_idle.webp, img/pot_cooking.webp), steam animated in code =================
(function (IP) {
  const A = IP.ART, U = IP.ASSET_URLS || {};
  const IM = {};
  for (const n of ['pot_idle', 'pot_cooking']) if (U[n]) { IM[n] = new Image(); IM[n].src = U[n]; }
  const ok = (im) => im && im.complete && im.naturalWidth;
  const K = 0.23; // painting px -> world px (the stone ring is a little smaller than a tile)
  const CX = 86.4, RING = { pot_idle: 124, pot_cooking: 192 }; // centre of the stone ring in each painting
  const SEAM = 86; // the water line in pot_cooking: above it is the painted steam, which sways
  const drawn = A.pot;
  A.pot = function (ctx, state, t) {
    const name = state === 'idle' ? 'pot_idle' : 'pot_cooking', im = IM[name];
    if (!ok(im)) return drawn(ctx, state, t);
    const W = im.naturalWidth, H = im.naturalHeight, cooking = state === 'cooking';
    ctx.save();
    ctx.fillStyle = 'rgba(40,30,10,0.22)'; ctx.beginPath(); ctx.ellipse(0, 2, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(K, K); ctx.translate(-CX, -RING[name] + 2);
    if (state === 'idle') { ctx.drawImage(im, 0, 0); ctx.restore(); return; }
    // pot, water and fire
    ctx.drawImage(im, 0, SEAM, W, H - SEAM, 0, SEAM, W, H - SEAM);
    // the fire flickers: a warm glow pulsing under the pot
    const fl = 0.55 + 0.25 * Math.sin(t * 13) + 0.15 * Math.sin(t * 29 + 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(87, 168, 2, 87, 168, 34);
    g.addColorStop(0, `rgba(255,190,70,${(cooking ? 0.55 : 0.25) * fl})`); g.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(87, 168, 36, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // bubbles popping on the water
    if (cooking) for (let k = 0; k < 5; k++) {
      const p = ((t * 0.9 + k * 0.37) % 1 + 1) % 1, x = 52 + ((k * 37) % 66), y = 96 + ((k * 13) % 18);
      ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - p)})`; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(x, y, 3 + p * 6, 1.8 + p * 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // the painted steam sways and breathes, pinned at the water line
    const sway = Math.sin(t * (cooking ? 2.1 : 1.2)) * (cooking ? 0.16 : 0.08), breathe = 1 + Math.sin(t * 2.7) * (cooking ? 0.06 : 0.03);
    ctx.save(); ctx.translate(0, SEAM); ctx.transform(1, 0, -sway, breathe, 0, 0);
    ctx.globalAlpha = cooking ? 0.88 + 0.12 * Math.sin(t * 3.3) : 0.75;
    ctx.drawImage(im, 0, 0, W, SEAM, 0, -SEAM, W, SEAM);
    ctx.restore();
    // extra puffs drifting up and fading
    if (cooking) for (let k = 0; k < 4; k++) {
      const p = ((t * 0.45 + k / 4) % 1 + 1) % 1, x = 60 + k * 18 + Math.sin(p * 5 + k) * 10, y = 80 - p * 110, r = 7 + p * 13;
      ctx.globalAlpha = Math.min(1, p * 5) * (1 - p) * 0.95;
      ctx.fillStyle = '#fffdf2'; ctx.strokeStyle = 'rgba(70,60,40,0.5)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.8, y + r * 0.3, r * 0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.8, y + r * 0.3, r * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // a ready dish: golden sparkles over the pot
    if (state === 'ready') for (let k = 0; k < 4; k++) {
      const p = ((t * 0.7 + k / 4) % 1 + 1) % 1, x = 50 + k * 24, y = 92 - p * 40, s = 7 * Math.sin(p * Math.PI);
      ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.3, y + s * 0.3); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.3, y + s * 0.3); ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.3, y - s * 0.3); ctx.fill();
    }
    ctx.restore();
  };
})(window.IP);

// ================= HEDGES: the person's painted hedges (References/hedges.png → img/deco_hedge_*.webp) =================
// Like the wooden fence: each piece lies along one grid direction (the Move tool's flip turns it), pens animals in,
// and the islander steps over. A piece is a little longer than a tile, so pieces in a row grow into one hedge.
(function (IP) {
  const A = IP.ART, U = IP.ASSET_URLS || {};
  const HEDGES = { hedge_green: [71.3, 75], hedge_autumn: [70.2, 72], hedge_flower: [72.8, 74] }; // the base's centre in each picture
  const K = 0.42;
  for (const [id, [bx, by]] of Object.entries(HEDGES)) {
    const u = U['deco_' + id]; if (!u) continue;
    const im = new Image(); im.src = u;
    const drawn = A.decor.bamboo_fence;
    A.decor[id] = (ctx, t, dir) => {
      if (!im.complete || !im.naturalWidth) return drawn && drawn(ctx, t);
      ctx.save();
      if (dir < 0) ctx.scale(-1, 1); // the painting runs up-right; the other grid direction is its mirror
      ctx.transform(1, -0.07, 0, 1, 0, 0); // bend the painting's slope to the tile edge's
      ctx.drawImage(im, -bx * K, -by * K, im.naturalWidth * K, im.naturalHeight * K);
      ctx.restore();
    };
  }
  const prev = A.drawItem;
  A.drawItem = function (ctx, o, t, preview, extra) {
    if (!HEDGES[o.id] || !A.decor[o.id] || !IP.R) return prev.call(this, ctx, o, t, preview, extra);
    if (preview) return A.decor[o.id](ctx, t, 1);
    // which way the piece runs on screen: towards the next tile along its axis
    const R = IP.R, rot = R.cam.rot, real = o._real || o, fl = R.flipped(real) ? -1 : 1;
    const p0 = IP.posToWorld(o.c, o.r, rot), p1 = real.flip ? IP.posToWorld(o.c + 1, o.r, rot) : IP.posToWorld(o.c, o.r + 1, rot);
    const vx = (p1.x - p0.x) * fl, vy = p1.y - p0.y;
    A.decor[o.id](ctx, t, vx * vy > 0 ? -1 : 1);
  };
})(window.IP);

// ================= WOODEN FENCE: the person's painted fence (img/wood_fence.webp) =================
// One piece runs along a tile edge direction through the tile's centre, so pieces in a row share their end posts.
// The Move tool's flip turns it to the other direction. Animals can't cross it; the islander steps over.
(function (IP) {
  const A = IP.ART, U = IP.ASSET_URLS || {};
  if (!U.wood_fence) return;
  const im = new Image(); im.src = U.wood_fence;
  const MID = [77, 108], K = 32 / 93; // the middle post's foot; the end posts are 93 px apart = one tile along the edge
  const drawn = A.decor.bamboo_fence;
  A.decor.wood_fence = (ctx, t) => {
    if (!im.complete || !im.naturalWidth) return drawn(ctx, t);
    ctx.transform(1, -0.124, 0, 1, 0, 0); // the painting's slope (0.376) bent to the tile edge's (0.5); posts stay upright
    ctx.drawImage(im, -MID[0] * K, -MID[1] * K + 1, im.naturalWidth * K, im.naturalHeight * K);
  };
  // Each piece runs along one grid direction: the painted one (along r) or, after the Move tool's rotate, the other (along c).
  // Pieces join their neighbours: a piece draws a half towards each neighbour that lines up with it, and corners close
  // where a perpendicular row arrives. A piece with nothing lined up on its own axis is drawn whole.
  const POST = 7; // half a post's width: both halves keep the centre post whole
  const axisOf = (o) => (o.flip ? 'c' : 'r');
  const fenceAt = (c, r, self) => { const n = IP.G.objAt(c, r); return n && n.id === 'wood_fence' && n.uid !== self ? n : null; };
  const prev = A.drawItem;
  A.drawItem = function (ctx, o, t, preview, extra) {
    if (o.id !== 'wood_fence' || preview || !im.complete || !im.naturalWidth || !IP.G || !IP.R) return prev.call(this, ctx, o, t, preview, extra);
    const R = IP.R, rot = R.cam.rot, fl = R.flipped(o._real || o) ? -1 : 1, ax = axisOf(o._real || o);
    const p0 = IP.posToWorld(o.c, o.r, rot), halves = [];
    const toward = (dc, dr) => { const p = IP.posToWorld(o.c + dc, o.r + dr, rot); halves.push([(p.x - p0.x) * fl, p.y - p0.y]); };
    const own = ax === 'r' ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]], cross = ax === 'r' ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]];
    const lined = own.filter(([dc, dr]) => fenceAt(o.c + dc, o.r + dr, o.uid));
    if (lined.length === 1 && !cross.some(([dc, dr]) => { const n = fenceAt(o.c + dc, o.r + dr, o.uid); return n && axisOf(n) !== ax; })) own.forEach(([dc, dr]) => toward(dc, dr)); // the end of a row: whole piece
    else if (lined.length) lined.forEach(([dc, dr]) => toward(dc, dr));
    else own.forEach(([dc, dr]) => toward(dc, dr)); // nothing lined up: whole piece
    // a perpendicular row arriving here: close the corner
    for (const [dc, dr] of cross) { const n = fenceAt(o.c + dc, o.r + dr, o.uid); if (n && axisOf(n) !== ax) toward(dc, dr); }
    halves.sort((p, q) => p[1] - q[1]); // halves going away from the viewer first
    for (const [vx, vy] of halves) {
      ctx.save();
      ctx.beginPath(); if (vx > 0) ctx.rect(-POST, -200, 400, 400); else ctx.rect(-400 + POST, -200, 400, 400); ctx.clip();
      if (vx * vy > 0) ctx.scale(-1, 1); // the painting runs up-right; a down-right run is its mirror
      A.decor.wood_fence(ctx, t);
      ctx.restore();
    }
  };
})(window.IP);

// ================= PAINTED TREES: the person's painted trees in 3 stages (img/tree_<name>_1..3.webp) and their harvest icon =================
// 1 young (first half of its first crop) · 2 grown, no fruit · 3 ready to pick. bx, by = foot of the trunk in each picture.
(function (IP) {
  const A = IP.ART, U = IP.ASSET_URLS || {};
  const load = (u) => { if (!u) return null; const i = new Image(); i.onload = () => A.iconCache && A.iconCache.clear(); i.src = u; return i; };
  const ok = (i) => i && i.complete && i.naturalWidth;
  const TREES = {
    apple_tree: { pic: 'tree_apple', K: 0.52, sh: 26, feet: [[44, 85], [67.9, 136], [68.5, 136]], icon: ['apple', 'icon_apple'] },
    banana_tree: { pic: 'tree_banana', K: 0.5, sh: 20, feet: [[52.2, 113.4], [69, 138.2], [68.9, 138.2]], icon: ['banana', 'icon_banana'] },
    orange_tree: { pic: 'tree_orange', K: 0.48, ks: [0.75], sh: 24, feet: [[44.8, 121.9], [74.4, 165.8], [76.2, 168.8]], icon: ['orange', 'icon_orange'] },
    lemon_tree: { pic: 'tree_lemon', K: 0.5, sh: 24, feet: [[31.4, 87], [63.4, 147.6], [64, 146.4]], icon: ['lemon', 'icon_lemon'] },
    mango_tree: { pic: 'tree_mango', K: 0.5, ks: [0.6], sh: 24, feet: [[59, 140.6], [63.9, 168], [63.1, 167.1]], icon: ['mango', 'icon_mango'] },
    papaya_tree: { pic: 'tree_papaya', K: 0.52, ks: [0.6], sh: 20, feet: [[45.8, 96.7], [86, 142.5], [86.2, 144]], icon: ['papaya', 'icon_papaya'] },
    cocoa_tree: { pic: 'tree_cocoa', K: 0.46, ks: [1.15], sh: 24, feet: [[40.4, 70.5], [76.4, 197.4], [72.2, 191.2]], icon: ['cocoa', 'icon_cocoa'] },
    sugarcane_grove: { pic: 'tree_sugarcane', K: 0.6, sh: 20, feet: [[29.8, 58.7], [40, 89.7], [62.8, 135.1]], icon: ['sugarcane', 'icon_sugarcane'] },
  };
  for (const T of Object.values(TREES)) T.st = T.feet.map(([bx, by], i) => ({ im: load(U[T.pic + '_' + (i + 1)]), bx, by, k: (T.ks && T.ks[i]) || 1 })); // ks: optional per-stage size
  const prevItem = A.drawItem;
  A.drawItem = function (ctx, o, t, preview, extra) {
    const T = TREES[o.id];
    if (!T) return prevItem.call(this, ctx, o, t, preview, extra);
    const placing = !!(extra && extra.placing); // the shop picture is the fruiting tree; placing shows the young one
    const ready = preview && !placing ? true : !!(extra && extra.ready), grown = (preview && !placing) || !!(extra && extra.grown);
    const st = T.st[ready ? 2 : grown ? 1 : 0];
    if (!ok(st.im)) return prevItem.call(this, ctx, o, t, preview, extra);
    ctx.save();
    ctx.fillStyle = 'rgba(40,60,20,0.18)'; ctx.beginPath(); ctx.ellipse(0, 1, ready || grown ? T.sh : 13, ready || grown ? T.sh * 0.42 : 5.5, 0, 0, Math.PI * 2); ctx.fill();
    if ((o.v || 0) % 2) ctx.scale(-1, 1); // every other tree mirrored for variety
    ctx.transform(1, 0, Math.sin(t * 0.8 + (o.v || 0) * 1.9) * 0.012, 1, 0, 0); // a slight breeze
    const K = T.K * st.k;
    ctx.drawImage(st.im, -st.bx * K, -st.by * K + 2, st.im.naturalWidth * K, st.im.naturalHeight * K);
    ctx.restore();
  };
  for (const T of Object.values(TREES)) {
    const [res, url] = T.icon, im = load(U[url]), prevIcon = A.ICON[res];
    A.ICON[res] = (c) => {
      if (!ok(im)) return prevIcon && prevIcon(c);
      const k = 30 / Math.max(im.naturalWidth, im.naturalHeight);
      c.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
    };
  }

  // ================= PIRATES (References/decorations-v3.png, pirates-attack.png) =================
  {
    const U = IP.ASSET_URLS || {};
    const ld = (u) => { if (!u) return null; const i = new Image(); i.src = u; return i; };
    const ok = (i) => i && i.complete && i.naturalWidth;
    const shipIm = ld(U.deco_pirate_ship), scene = ld(U.pirate_scene), sword = ld(U.pirate_sword);
    // the painted pirate ship: it faces right, so it is mirrored when sailing left; it bobs and rolls on the swell
    const prevShip = A.ship;
    A.ship = function (ctx, t, dir, wake = true) {
      if (!ok(shipIm)) return prevShip.call(this, ctx, t, dir, wake);
      ctx.save();
      ctx.scale(dir, 1);
      if (wake) {
        for (let i = 0; i < 5; i++) {
          const p = (t * 0.6 + i / 5) % 1;
          ctx.globalAlpha = 0.55 * (1 - p);
          ctx.beginPath(); ctx.ellipse(46 + p * 60, 4 + p * 4, 8 + p * 14, 2 + p * 2.5, 0, 0, Math.PI * 2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      ctx.translate(0, Math.sin(t * 1.3) * 1.4); ctx.rotate(Math.sin(t * 1.05) * 0.035);
      ctx.scale(-1, 1);
      const k = 122 / shipIm.naturalWidth;
      ctx.drawImage(shipIm, -194.4 * k, -418.3 * k, shipIm.naturalWidth * k, shipIm.naturalHeight * k);
      ctx.restore();
    };
    if (A.decor && A.decor.pirate_ship) A.decor.pirate_ship = (ctx, t) => { ctx.scale(0.95, 0.95); A.ship(ctx, t, 1, false); };
    // the raiders on the beach: the pirate girl swings her cutlass while her mate hauls the loot
    A.pirateRaid = function (ctx, t, fade) {
      if (!ok(scene)) return;
      const K = 0.36; // the scene is stored at a quarter of the painting's size
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.beginPath(); ctx.ellipse(4, 0, 70, 17, 0, 0, Math.PI * 2); ctx.fillStyle = "rgba(40,30,10,0.2)"; ctx.fill();
      ctx.scale(K, K);
      ctx.translate(-241, -200);
      ctx.drawImage(scene, 0, 0);
      if (ok(sword)) {
        // a chop: quick raise, quick strike, short rest
        const ph = (t * 1.6) % 1, a = ph < 0.35 ? -Math.sin(ph / 0.35 * Math.PI / 2) * 0.7 : ph < 0.55 ? -0.7 + (ph - 0.35) / 0.2 * 0.95 : 0.25 * (1 - (ph - 0.55) / 0.45);
        ctx.translate(86.25, 91.25 + 40);
        ctx.rotate(a);
        ctx.drawImage(sword, -86.25, -40);
      }
      ctx.restore();
    };
  }
})(window.IP);

// ================= STAGED ANIMALS: the person's paintings in three stages =================
// References/llama-sprites.png, cow-sprites.png, goat-sprites.png (cut by tools/split-sheet.js):
// baby · grown · ready to collect, plus the product's icon. The pictures face right.
// Each is drawn in two parts so it can move: four leg strips below the hip line swing when it walks, and the
// body above them tips forward from the back hip to graze, which lowers the head with no cut in the picture
// (the front legs simply slide up behind the belly, like bent knees).
(function (IP) {
  const A = IP.ART, U = IP.ASSET_URLS || {};
  const load = (u) => { if (!u) return null; const i = new Image(); i.onload = () => A.iconCache && A.iconCache.clear(); i.src = u; return i; };
  const ok = (i) => i && i.complete && i.naturalWidth;
  // per picture: [image, ground x, ground y, hip line, four leg strips [x0, x1]] in picture pixels
  const DEF = {
    alpaca: { graze: 0.34, pics: {
      baby: ['llama_1', 33.4, 76.1, 60, [[7, 19], [19, 26], [26, 38], [38, 48]]],
      grown: ['llama_2', 48, 113.3, 84, [[8, 27], [27, 38], [38, 56], [56, 70]]],
      ready: ['llama_3', 57.3, 118.7, 100, [[19, 37], [37, 47], [47, 67], [67, 80]]] }, icon: ['llama_fur', 'icon_llama_fur'] },
    cow: { graze: 0.22, big: 1.25, pics: {
      baby: ['cow_1', 22.8, 61, 40, [[3, 16], [16, 30], [30, 31], [31, 45]]],
      grown: ['cow_2', 46.3, 93, 66, [[7, 31], [31, 36], [36, 57], [57, 80]]],
      ready: ['cow_3', 46.3, 94.1, 66, [[7, 31], [31, 36], [36, 57], [57, 80]]] }, icon: ['milk', 'icon_milk'] },
    goat: { graze: 0.28, pics: {
      baby: ['goat_1', 30.4, 74.2, 55, [[5, 18], [18, 24], [24, 36], [36, 46]]],
      grown: ['goat_2', 48.6, 113.4, 80, [[5, 24], [24, 38], [38, 57], [57, 76]]],
      ready: ['goat_3', 49.3, 114.8, 82, [[5, 25], [25, 38], [38, 58], [58, 77]]] }, icon: ['goat_milk', 'icon_goat_milk'] },
    sheep: { graze: 0.2, pics: {
      baby: ['sheep_1', 27.7, 63.7, 52, [[6, 19], [19, 20], [20, 35], [35, 51]]],
      grown: ['sheep_2', 40.6, 82, 67, [[9, 26], [26, 31], [31, 51], [51, 71]]],
      ready: ['sheep_3', 50.9, 91, 79, [[16, 34], [34, 41], [41, 63], [63, 83]]] }, icon: ['wool', 'icon_wool'] },
    black_sheep: { graze: 0.2, pics: {
      baby: ['black_sheep_1', 32.5, 68.1, 56, [[8, 23], [23, 25], [25, 41], [41, 56]]],
      grown: ['black_sheep_2', 45.5, 94.1, 77, [[11, 31], [31, 35], [35, 57], [57, 78]]],
      ready: ['black_sheep_3', 52.6, 102.7, 87, [[17, 37], [37, 42], [42, 63], [63, 90]]] }, icon: ['black_wool', 'icon_black_wool'] },
    // swimmers: [image, ring centre x, ring centre y, waterline, duck body x0, x1]
    duck: { swim: true, pics: {
      baby: ['duck_1', 33, 40, 43, 13, 67],
      grown: ['duck_2', 51, 64, 68, 14, 103],
      ready: ['duck_3', 51, 62, 66, 17, 103] }, icon: ['duck_feather', 'icon_duck_feather'] },
    // birds: [image, feet x, feet y, wing outline, shoulder]
    parrot: { bird: true, pics: {
      baby: ['parrot_1', 25, 63, [[27, 20], [31, 35], [19, 51], [8, 72], [0, 72], [0, 38], [13, 26]], [26, 26]],
      grown: ['parrot_2', 45, 98, [[42, 32], [48, 55], [30, 80], [12, 112], [0, 112], [0, 60], [20, 40]], [40, 40]],
      ready: ['parrot_3', 45, 98, [[42, 32], [48, 55], [30, 80], [12, 112], [0, 112], [0, 60], [20, 40]], [40, 40]] }, icon: ['feather', 'icon_feather'] },
    // painted as frame strips (tools/split-frames.js): [image, frames, draw scale]. Frame 0 is a big portrait for
    // the shop; anim gives the walking frames, the frames it plays now and then while standing (grazing, pecking,
    // washing), and the frame it rests on
    water_buffalo: { strip: true, anim: { walk: [1, 4], act: [5, 7], rest: 8 }, head: [104, 0, 196, 176], pics: {
      baby: ['wbuffalo_baby', 9, 0.25],
      grown: ['wbuffalo_adult', 9, 0.31],
      ready: ['wbuffalo_adult', 9, 0.31] }, icon: ['buffalo_milk', 'icon_buffalo_milk'] },
    calico_cat: { strip: true, anim: { walk: [1, 5], act: [6, 8], rest: 9 }, head: [68, 0, 164, 144], pics: {
      baby: ['calico_baby', 10, 0.16],
      grown: ['calico_adult', 10, 0.2],
      ready: ['calico_adult', 10, 0.2] } },
    angora_goat: { strip: true, left: true, anim: { walk: [1, 5], act: [6, 9], rest: 10 }, head: [0, 0, 148, 144], pics: {
      baby: ['angora_baby', 12, 0.23],
      grown: ['angora_adult', 12, 0.28],
      ready: ['angora_adult', 12, 0.28] }, icon: ['mohair', 'icon_mohair'] },
    // the alpaca has all three stages painted: baby, grown, and grown with a fluffy coat ready to shear
    real_alpaca: { strip: true, left: true, readyOwn: true, anim: { walk: [1, 6], act: [7, 10], rest: 11 }, head: [0, 0, 96, 104], pics: {
      baby: ['alpaca_baby', 14, 0.3],
      grown: ['alpaca_grown', 14, 0.33],
      ready: ['alpaca_ready', 14, 0.33] }, icon: ['alpaca_fur', 'icon_alpaca_fur'] },
    red_pony: { strip: true, left: true, anim: { walk: [1, 5], act: [6, 9], rest: 10 }, head: [0, 0, 144, 152], pics: {
      baby: ['pony_baby', 12, 0.24],
      grown: ['pony_adult', 12, 0.3],
      ready: ['pony_adult', 12, 0.3] }, icon: ['gabilan_feather', 'icon_gabilan_feather'] },
    jin_rabbit: { strip: true, anim: { walk: [1, 5], act: [6, 9], rest: 11 }, head: [88, 0, 144, 156], pics: {
      baby: ['jinrabbit_baby', 12, 0.17],
      grown: ['jinrabbit_adult', 12, 0.21],
      ready: ['jinrabbit_adult', 12, 0.21] } },
    // these two are painted facing left
    moose: { strip: true, left: true, anim: { walk: [1, 5], act: [6, 9], rest: 10 }, head: [0, 0, 148, 156], pics: {
      baby: ['moose_baby', 11, 0.225],
      grown: ['moose_adult', 11, 0.31],
      ready: ['moose_adult', 11, 0.31] } },
    deer: { strip: true, left: true, anim: { walk: [1, 5], act: [6, 12], rest: 11 }, head: [4, 0, 144, 160], pics: {
      baby: ['deer_baby', 13, 0.24],
      grown: ['deer_adult', 14, 0.28],
      ready: ['deer_adult', 14, 0.28] } },
    cassowary: { strip: true, anim: { rate: 1.4, walk: [1, 5], act: [6, 9], rest: 10 }, head: [72, 0, 116, 132], pics: {
      baby: ['cassowary_baby', 11, 0.25],
      grown: ['cassowary_adult', 11, 0.3],
      ready: ['cassowary_adult', 11, 0.3] }, icon: ['cassowary_egg', 'icon_cassowary_egg'] },
  };
  // shop head crops on the grown picture: [x, y, w, h]
  const HEADS = { alpaca: [42, 0, 50, 62], cow: [48, 0, 60, 64], goat: [40, 0, 70, 76], sheep: [22, 0, 78, 64], black_sheep: [26, 0, 82, 74], duck: [46, 0, 52, 45], parrot: [34, 0, 50, 48] };
  const K = 0.4, LEG_PH = [0, Math.PI, Math.PI, 0]; // diagonal pairs step together
  const ease = (x) => x * x * (3 - 2 * x);
  A.STAGED = A.STAGED || {};
  for (const [id, D] of Object.entries(DEF)) {
    if (!U[D.pics.grown[0]]) continue;
    A.STAGED[id] = true;
    for (const k in D.pics) D.pics[k] = [load(U[D.pics[k][0]])].concat(D.pics[k].slice(1));
    if (D.strip) (A.SHOP_HEAD = A.SHOP_HEAD || {})[id] = { img: D.pics.grown[0], sx: D.head[0], sy: D.head[1], sw: D.head[2], sh: D.head[3], flip: !D.left }; // the portrait's head
    const H = HEADS[id]; if (H) (A.SHOP_HEAD = A.SHOP_HEAD || {})[id] = { img: D.pics.grown[0], sx: H[0], sy: H[1], sw: H[2], sh: H[3], flip: true }; // head close-up for the shop, facing left like the chicken and pig
    if (!D.icon) continue;
    const [res, url] = D.icon, im = load(U[url]), prevIcon = A.ICON[res];
    A.ICON[res] = (c) => { if (!ok(im)) return prevIcon && prevIcon(c); const s = 30 / Math.max(im.naturalWidth, im.naturalHeight); c.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); };
  }
  // the duck paddles on its painted ring of water: now and then it dives under (tipping forward, then popping
  // back up) or rises to flap, shaking off drops
  const DUCK_S = 0.72; // ducks are drawn smaller than the farm animals
  function swim(ctx, p, t, moving, dir, sd) {
    const [im, gx, gy, wl, x0, x1] = p, W = im.naturalWidth, H = im.naturalHeight;
    const cyc = (t * 0.9 + sd * 5.1) % 12;
    let dive = 0, flap = 0;
    if (!moving && cyc < 2.4) dive = Math.sin(cyc / 2.4 * Math.PI); // down and back up
    else if (!moving && cyc > 6 && cyc < 7.4) flap = Math.sin((cyc - 6) / 1.4 * Math.PI);
    const bob = Math.sin(t * 2.4 + sd) * 1.2 + (moving ? Math.sin(t * 7) * 0.6 : 0);
    ctx.save();
    ctx.scale(-dir * K * DUCK_S, K * DUCK_S);
    ctx.translate(-gx, -gy);
    // the water ring (everything except the duck above the waterline)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(x1, 0, x0 - x1, wl); ctx.clip('evenodd');
    ctx.drawImage(im, 0, 0);
    ctx.restore();
    // ripples spreading while it swims or dives
    const rp = (t * 0.8 + sd) % 1, rx = (x1 - x0) * 0.55, ry = rx * 0.32;
    if (moving || dive > 0.05) for (const q of [rp, (rp + 0.5) % 1]) { ctx.beginPath(); ctx.ellipse(gx, wl - 2, rx * (0.8 + q * 0.6), ry * (0.8 + q * 0.6), 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - q)})`; ctx.lineWidth = 2.5; ctx.stroke(); }
    // the duck, cut off at the waterline so it sinks out of sight when diving
    ctx.save();
    ctx.beginPath(); ctx.rect(x0 - 4, -40, x1 - x0 + 8, wl + 40); ctx.clip();
    const cx = (x0 + x1) / 2;
    ctx.translate(cx, wl); ctx.rotate(dive * 0.45 + flap * Math.sin(t * 30) * 0.06); ctx.translate(-cx, -wl);
    ctx.translate(0, dive * (wl + 30) - bob - flap * 10);
    ctx.drawImage(im, 0, 0);
    ctx.restore();
    // splash drops while flapping, a ring of foam as it goes under
    if (flap > 0.1) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + t * 2, r = rx * (0.7 + flap * 0.5); ctx.beginPath(); ctx.arc(gx + Math.cos(a) * r, wl - 6 - Math.abs(Math.sin(a + t * 9)) * 14 * flap, 3, 0, Math.PI * 2); ctx.fill(); } }
    if (dive > 0.4) { ctx.beginPath(); ctx.ellipse(gx, wl - 2, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${(dive - 0.4) * 0.8})`; ctx.fill(); }
    ctx.restore();
  }
  // the parrot waddles from foot to foot, and every so often tries to fly: it crouches, flaps hard and lifts off
  // a little, then flutters back down. Its near wing is cut out and raised from the shoulder to flap.
  const BIRD_K = K * 0.72; // the parrot is drawn smaller than the farm animals
  function bird(ctx, p, t, phase, moving, dir, sd) {
    const [im, gx, gy, wing, sh] = p, W = im.naturalWidth, K = BIRD_K;
    const cyc = (t + sd * 4.7) % 9;
    let lift = 0, flapping = 0, crouch = 0;
    if (!moving && cyc < 2.6) {
      if (cyc < 0.3) crouch = Math.sin(cyc / 0.3 * Math.PI);
      else { const u = (cyc - 0.3) / 2.3; lift = Math.sin(u * Math.PI); flapping = 1; }
    }
    const wingA = flapping ? (0.55 + 0.45 * Math.sin(t * 28)) * 1.5 : moving ? Math.abs(Math.sin(phase * 2)) * 0.15 : 0;
    const rock = moving ? Math.sin(phase * 2.2) * 0.12 : 0, hop = moving ? Math.abs(Math.sin(phase * 2.2)) * 3 : 0;
    ctx.save();
    const sz = 1 - lift * 0.35;
    ctx.beginPath(); ctx.ellipse(0, 0, W * K * 0.28 * sz, W * K * 0.09 * sz, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.16)'; ctx.fill();
    ctx.translate(0, -lift * 16);
    ctx.scale(-dir * K, K);
    ctx.translate(-gx, -gy - hop);
    ctx.translate(gx, gy); ctx.rotate(rock); ctx.scale(1 + crouch * 0.06, 1 - crouch * 0.12); ctx.translate(-gx, -gy);
    ctx.drawImage(im, 0, 0);
    if (wingA) { // the near wing, opened up and back from the shoulder over the folded one
      ctx.save();
      ctx.translate(sh[0], sh[1]); ctx.rotate(wingA); ctx.translate(-sh[0], -sh[1]);
      ctx.beginPath(); wing.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
      ctx.drawImage(im, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
  // an animal painted frame by frame: it walks through the walk frames, and now and then stops to graze
  // ready to collect, an animal with no painting of its own for that stage is drawn bigger (big: 1.2)
  function strip(ctx, p, an, t, phase, moving, dir, sd, big) {
    const [im, n, sc0] = p, sc = sc0 * big, cw = im.naturalWidth / n, ch = im.naturalHeight;
    const nw = an.walk[1] - an.walk[0] + 1, na = an.act[1] - an.act[0] + 1;
    let f = an.rest;
    if (moving) f = an.walk[0] + (Math.floor(phase * (an.rate || 0.7)) % nw + nw) % nw; // about half the old pace; the cassowary keeps its quick step
    else { const cyc = (t + sd * 7.3) % 11; if (cyc < 4 && cyc > 0.4 && cyc < 3.6) f = an.act[0] + Math.floor(cyc * 3) % na; }
    const bob = moving ? Math.abs(Math.sin(phase * 2.2)) * 0.8 : 0;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, cw * sc * 0.3, cw * sc * 0.09, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.16)'; ctx.fill();
    ctx.scale(-dir * sc, sc); // painted facing right, the game's dir 1 faces left
    ctx.drawImage(im, f * cw, 0, cw, ch, -cw / 2, -ch + 2.4 - bob * 2, cw, ch);
    ctx.restore();
  }
  // drawn icons for products with no painting: a shed antler and a tuft of lichen
  const OLI = '#6b3f1c';
  A.ICON.shed_antlers = (c) => {
    c.save(); c.rotate(-0.25); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-9, 12); c.quadraticCurveTo(-13, 2, -11, -4); c.quadraticCurveTo(-15, -8, -13, -13); c.quadraticCurveTo(-8, -15, -6, -9);
    c.quadraticCurveTo(-6, -16, -1, -16); c.quadraticCurveTo(3, -15, 2, -9); c.quadraticCurveTo(5, -15, 10, -13); c.quadraticCurveTo(13, -8, 8, -4);
    c.quadraticCurveTo(13, -4, 13, 1); c.quadraticCurveTo(10, 6, 3, 4); c.quadraticCurveTo(-1, 8, -3, 13); c.closePath();
    c.fillStyle = '#f2c99a'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OLI; c.stroke();
    c.beginPath(); c.ellipse(-2, -6, 3.5, 2, -0.4, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fill();
    c.beginPath(); c.ellipse(-6, 13, 4, 2.4, 0, 0, Math.PI * 2); c.fillStyle = '#a87446'; c.fill(); c.lineWidth = 1.8; c.stroke();
    c.restore();
  };
  A.ICON.lichen = (c) => {
    c.save(); c.lineWidth = 1.8; c.strokeStyle = '#4e6b3a';
    c.beginPath(); c.ellipse(0, 8, 14, 5, 0, 0, Math.PI * 2); c.fillStyle = '#8a6a4a'; c.fill(); c.stroke(); // a bit of rock
    const blobs = [[-8, 1, 6, '#a9c98a'], [7, 2, 6, '#9cc07d'], [-2, -4, 7, '#b8d89a'], [5, -8, 5, '#c6e2aa'], [-8, -7, 4.5, '#a9c98a']];
    for (const [x, y, r, col] of blobs) {
      c.beginPath(); for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, rr = r * (k % 2 ? 0.78 : 1); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath();
      c.fillStyle = col; c.fill(); c.stroke();
      c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill();
    }
    c.restore();
  };
  // painted product icons with no animal sheet of their own: References/egg-truffel.png
  const DISHES = ['jam', 'stew', 'egg_toast', 'crab_dip', 'omelette', 'fruit_salad', 'bruschetta', 'colada', 'lemonade', 'pumpkin_pie', 'ice_cream', 'choc_cake'].map((d) => [d, 'dish_' + d]); // References/recipes-v1.png
  for (const [res, url] of [['duck_egg', 'icon_duck_egg'], ['egg', 'icon_egg'], ['truffle', 'icon_truffle']].concat(DISHES)) {
    const im = load(U[url]), prevIcon = A.ICON[res];
    if (!im) continue;
    A.ICON[res] = (c) => { if (!ok(im)) return prevIcon && prevIcon(c); const s = 30 / Math.max(im.naturalWidth, im.naturalHeight); c.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); };
  }
  const prev = A.animal;
  A.animal = function (ctx, id, t, phase, moving, dir, seed) {
    const D = A.STAGED[id] && DEF[id], p = D && D.pics[A.animalStage || 'grown'];
    if (!p || !ok(p[0])) return prev(ctx, id, t, phase, moving, dir, seed);
    const sd = seed != null ? seed : 0;
    if (D.swim) return swim(ctx, p, t, moving, dir, sd);
    if (D.bird) return bird(ctx, p, t, phase, moving, dir, sd);
    if (D.strip) return strip(ctx, p, D.anim, t, phase, moving, D.left ? -dir : dir, sd, 1);
    const [im, gx, gy, hip, legs] = p, W = im.naturalWidth, H = im.naturalHeight;
    const KK = K * (D.big && A.animalStage !== 'baby' ? D.big : 1);
    const ph = moving ? phase * 2.2 : 0;
    const bob = moving ? Math.abs(Math.sin(ph)) * 0.8 : 0;
    const breathe = moving ? 0 : Math.sin(t * 2 + sd) * 0.012;
    // standing: now and then it grazes for a few seconds, nibbling
    const cyc = (t + sd * 7.3) % 11; let graze = 0;
    if (!moving && cyc < 4) graze = cyc < 0.7 ? ease(cyc / 0.7) : cyc > 3.3 ? ease((4 - cyc) / 0.7) : 1;
    const tip = graze * D.graze + (graze > 0.95 ? Math.sin(t * 9) * 0.025 : 0);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, W * KK * 0.32, W * KK * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,60,20,0.16)'; ctx.fill();
    ctx.scale(-dir * KK, KK); // the paintings face right, the game's dir 1 faces left
    ctx.translate(-gx, -gy);
    legs.forEach(([x0, x1], i) => {
      const a = moving ? Math.sin(ph + LEG_PH[i]) * 0.22 : 0, lift = moving ? Math.max(0, -Math.cos(ph + LEG_PH[i])) * 2.5 : 0;
      const cx = (x0 + x1) / 2;
      ctx.save();
      ctx.translate(cx, hip - 6 - lift); ctx.rotate(a); ctx.translate(-cx, -(hip - 6));
      ctx.beginPath(); ctx.rect(x0, hip - 6, x1 - x0, H - hip + 6); ctx.clip();
      ctx.drawImage(im, 0, 0);
      ctx.restore();
    });
    const bx = (legs[0][0] + legs[1][1]) / 2; // the back hip
    ctx.translate(0, -bob);
    ctx.translate(bx, hip); ctx.rotate(tip); ctx.scale(1, 1 + breathe); ctx.translate(-bx, -hip);
    ctx.beginPath(); ctx.rect(0, 0, W, hip + 2); ctx.clip();
    ctx.drawImage(im, 0, 0);
    ctx.restore();
  };
})(window.IP);
