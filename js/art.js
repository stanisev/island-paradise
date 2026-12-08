// Island Paradise — hand-coded vector art (cartoon style: flat fills, dark outlines, soft highlights)
(function (IP) {
  const OL = '#3b2616';
  const A = {};
  IP.ART = A;

  // ---------- helpers ----------
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const f = (v) => Math.round(v + (t - v) * p);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  A.shade = shade;

  function fs(ctx, fill, lw = 1.6, stroke = OL) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  function ell(ctx, x, y, rx, ry, fill, lw = 1.6, rot = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); fs(ctx, fill, lw);
  }
  function circ(ctx, x, y, r, fill, lw = 1.6) { ell(ctx, x, y, r, r, fill, lw); }
  function poly(ctx, pts, fill, lw = 1.6, close = true) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    if (close) ctx.closePath();
    fs(ctx, fill, lw);
  }
  function rrect(ctx, x, y, w, h, r, fill, lw = 1.6) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fs(ctx, fill, lw);
  }
  function shadow(ctx, rx, ry = rx * 0.5, a = 0.22) {
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(30,40,10,${a})`; ctx.fill();
  }
  function line(ctx, pts, color = OL, lw = 1.6) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  A.h = { fs, ell, circ, poly, rrect, shadow, line, OL };

  // local tile point (u,v in 0..1) → offset from tile centre
  const tp = (u, v, s = 1) => [(32 * u - 32 * v) * s, (-16 + 16 * u + 16 * v) * s];
  A.tp = tp;

  // ================= GROUND =================
  A.plot = function (ctx, state, t) {
    const s = 0.9;
    const pts = [0, -16 * s, 32 * s, 0, 0, 16 * s, -32 * s, 0];
    // thickness
    poly(ctx, [-32 * s, 0, 0, 16 * s, 32 * s, 0, 32 * s, 3, 0, 16 * s + 3, -32 * s, 3], state === 'fallow' ? '#b99357' : '#6b3c18', 0);
    const base = state === 'fallow' ? '#dcbc80' : state === 'pending' ? '#c99a5c' : '#a9672f';
    poly(ctx, pts, base, 1.3, true);
    // furrows
    ctx.save();
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < 8; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.clip();
    for (let i = 1; i <= 4; i++) {
      const v = i / 5;
      const [x1, y1] = tp(0.02, v, s), [x2, y2] = tp(0.98, v, s);
      if (state === 'fallow') {
        line(ctx, [x1, y1, x2, y2], 'rgba(150,110,50,0.35)', 1.2);
      } else {
        line(ctx, [x1, y1 + 1.5, x2, y2 + 1.5], 'rgba(255,200,140,0.25)', 2.2);
        line(ctx, [x1, y1, x2, y2], '#7c4319', 2.2);
      }
    }
    ctx.restore();
  };

  A.tileHighlight = function (ctx, ok, pulse) {
    const pts = [0, -16, 32, 0, 0, 16, -32, 0];
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < 8; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath();
    ctx.fillStyle = ok ? `rgba(190,255,120,${0.25 + 0.15 * pulse})` : 'rgba(255,80,60,0.3)';
    ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = ok ? '#e9ffb0' : '#ff7a5c'; ctx.stroke();
  };

  // ================= CROPS =================
  function sprout(ctx, x, y, c) {
    line(ctx, [x, y, x, y - 4], '#3d6b1d', 1.4);
    ell(ctx, x - 3, y - 5, 3.2, 1.8, c, 1.1, -0.4);
    ell(ctx, x + 3, y - 5, 3.2, 1.8, c, 1.1, 0.4);
  }
  function plant(ctx, crop, stage, x, y, t, i) {
    const L = crop.leaf, F = crop.fruit;
    if (stage === 'withered') {
      line(ctx, [x, y, x - 2, y - 7, x - 6, y - 9], '#6b4a22', 1.6);
      line(ctx, [x, y, x + 3, y - 6, x + 6, y - 6], '#6b4a22', 1.6);
      ell(ctx, x - 6, y - 9, 2.8, 1.6, '#8a6a32', 1, 0.5);
      ell(ctx, x + 6, y - 6, 2.8, 1.6, '#8a6a32', 1, -0.3);
      return;
    }
    if (stage === 0) { sprout(ctx, x, y, L); return; }
    const g = stage === 1 ? 0.62 : 1;
    const sway = Math.sin(t * 1.6 + i * 1.3) * 0.6;
    ctx.save(); ctx.translate(x, y); ctx.scale(g, g);
    switch (crop.look) {
      case 'bush':
        ell(ctx, 0, -6, 8, 6.5, shade(L, -0.15));
        ell(ctx, -4, -9, 5.5, 5, L); ell(ctx, 4, -10, 5.5, 5, L); ell(ctx, 0, -13, 5, 4.5, shade(L, 0.12));
        if (stage === 2) for (const [a, b] of [[-5, -7], [3, -6], [5, -12], [-2, -12], [0, -4], [-6, -12]]) circ(ctx, a, b, 1.9, F, 1);
        break;
      case 'bulb':
        for (const a of [-0.5, -0.15, 0.2, 0.5]) line(ctx, [0, -4, Math.sin(a + sway * 0.1) * 13, -16 + Math.abs(a) * 6], shade(L, -0.1), 2.6);
        for (const a of [-0.5, -0.15, 0.2, 0.5]) line(ctx, [0, -4, Math.sin(a + sway * 0.1) * 13, -16 + Math.abs(a) * 6], L, 1.4);
        if (stage === 2) { ell(ctx, 0, -3, 5.5, 4.6, F, 1.3); line(ctx, [-2, -5, -1, -1], 'rgba(150,110,60,0.5)', 1); }
        break;
      case 'head':
        ell(ctx, 0, -5, 9, 6.5, shade(L, -0.18));
        ell(ctx, 0, -6, 7, 5.5, stage === 2 ? F : L);
        if (stage === 2) { ctx.beginPath(); ctx.arc(0, -6, 4, 3.6, 5.9); fs(ctx, null, 1.1, shade(L, -0.35)); ell(ctx, -6, -4, 4, 3, L, 1.2, -0.5); ell(ctx, 6, -4, 4, 3, L, 1.2, 0.5); }
        break;
      case 'vine':
        line(ctx, [0, 0, 0, -22], '#8a5a2b', 2);
        for (let k = 0; k < 4; k++) ell(ctx, (k % 2 ? 4 : -4) + sway, -6 - k * 5, 4.5, 2.6, k % 2 ? L : shade(L, 0.1), 1.1, k % 2 ? 0.5 : -0.5);
        if (stage === 2) {
          if (crop.fruit === '#86d23a') { for (const [a, b] of [[-5, -8], [5, -14], [-4, -18]]) ell(ctx, a, b, 1.6, 4.5, F, 1, 0.2); }
          else for (const [a, b] of [[-5, -9], [5, -13], [-3, -17], [4, -6]]) circ(ctx, a, b, 2.8, F, 1.1);
        }
        break;
      case 'stalk':
        ell(ctx, sway, -14, 2.2, 15, '#6bb33b', 1.3);
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(s * 9, -16, s * 11 + sway, -7); fs(ctx, null, 2.8, OL); ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(s * 9, -16, s * 11 + sway, -7); fs(ctx, null, 1.6, L); }
        if (stage === 2) { ell(ctx, 3 + sway, -17, 2.6, 6, F, 1.2, 0.25); line(ctx, [3, -23, 5, -26], '#b98a2a', 1); }
        line(ctx, [sway, -28, sway - 3, -32], '#d8c060', 1.2); line(ctx, [sway, -28, sway + 3, -32], '#d8c060', 1.2);
        break;
      case 'pine':
        for (const a of [-1.1, -0.6, -0.15, 0.3, 0.8, 1.2]) { ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(Math.sin(a) * 7, -8, Math.sin(a) * 13, -12 + Math.abs(a) * 6); fs(ctx, null, 3, OL); ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(Math.sin(a) * 7, -8, Math.sin(a) * 13, -12 + Math.abs(a) * 6); fs(ctx, null, 1.8, L); }
        if (stage === 2) {
          ell(ctx, 0, -11, 4.6, 6.2, F, 1.3);
          line(ctx, [-3, -14, 2, -7], 'rgba(150,80,20,0.6)', 0.9); line(ctx, [3, -14, -2, -7], 'rgba(150,80,20,0.6)', 0.9);
          for (const a of [-0.5, 0, 0.5]) line(ctx, [0, -16, a * 6, -22], '#2f7a35', 1.8);
        }
        break;
      case 'ground':
        ell(ctx, -7, -3, 5, 3, L, 1.1, -0.3); ell(ctx, 7, -4, 5, 3, shade(L, 0.1), 1.1, 0.3); ell(ctx, 0, -8, 4.5, 3, L, 1.1);
        if (stage === 2) {
          ell(ctx, 0, -5, 9, 6.5, F, 1.4);
          ctx.beginPath(); ctx.ellipse(0, -5, 4, 6.3, 0, 0, Math.PI * 2); fs(ctx, null, 1, shade(F, -0.25));
          line(ctx, [0, -11, 1, -14], '#5b7a22', 2);
        }
        break;
      case 'cane':
        for (const [dx, h] of [[-4, 26], [0, 30], [4, 24]]) {
          rrect(ctx, dx - 1.6 + sway * (h / 30), -h, 3.2, h, 1.5, F, 1);
          for (let k = 6; k < h; k += 6) line(ctx, [dx - 1.6 + sway * (h / 30), -k, dx + 1.6 + sway * (h / 30), -k], shade(F, -0.3), 0.8);
          ell(ctx, dx + 3 + sway, -h + 3, 4, 1.4, L, 1, -0.6);
        }
        break;
      case 'orchid':
        line(ctx, [0, 0, 0, -24], '#8a5a2b', 1.8);
        ctx.beginPath(); ctx.moveTo(0, -2); ctx.bezierCurveTo(-7, -8, 7, -14, -2, -22); fs(ctx, null, 1.8, L);
        for (const [a, b] of [[-5, -8], [4, -13], [-3, -19]]) ell(ctx, a, b, 4, 2.2, L, 1, 0.4);
        if (stage === 2) for (const [a, b] of [[4, -7], [-4, -14], [3, -20]]) { for (let p = 0; p < 5; p++) { const an = p / 5 * Math.PI * 2; ell(ctx, a + Math.cos(an) * 2.2, b + Math.sin(an) * 2.2, 1.8, 1.4, F, 0.8, an); } circ(ctx, a, b, 1, '#f5c542', 0.6); }
        break;
    }
    ctx.restore();
  }
  A.crop = function (ctx, cropId, stage, t) {
    const crop = IP.CROPS[cropId];
    const spots = [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73], [0.5, 0.5]];
    const order = [0, 1, 2, 4, 3];
    for (const i of order) {
      const [x, y] = tp(spots[i][0], spots[i][1], 0.9);
      plant(ctx, crop, stage, x, y + 1, t, i);
    }
  };

  // ================= TREES =================
  function trunk(ctx, x0, y0, x1, y1, w, col = '#9b6a3a') {
    ctx.beginPath();
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    ctx.moveTo(x0 + nx * w, y0 + ny * w);
    ctx.quadraticCurveTo((x0 + x1) / 2 + nx * w * 0.6 + w, (y0 + y1) / 2, x1 + nx * w * 0.55, y1 + ny * w * 0.55);
    ctx.lineTo(x1 - nx * w * 0.55, y1 - ny * w * 0.55);
    ctx.quadraticCurveTo((x0 + x1) / 2 - nx * w * 0.6 + w, (y0 + y1) / 2, x0 - nx * w, y0 - ny * w);
    ctx.closePath(); fs(ctx, col, 1.6);
  }
  function frond(ctx, x, y, ang, len, droop, col) {
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len * 0.6 + droop;
    const mx = x + Math.cos(ang) * len * 0.5, my = y + Math.sin(ang) * len * 0.3 - 6;
    const nx = -Math.sin(ang) * 6, ny = Math.cos(ang) * 3;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx + nx, my + ny, ex, ey);
    ctx.quadraticCurveTo(mx - nx, my - ny + 4, x, y);
    fs(ctx, col, 1.5);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my + 1, ex, ey); fs(ctx, null, 0.9, shade(col, -0.35));
  }
  A.palm = function (ctx, ready, t, v) {
    shadow(ctx, 18, 8);
    const lean = v ? 10 : -10;
    const tx = lean, ty = -62;
    trunk(ctx, 0, 0, tx, ty, 5, '#a3713c');
    for (let k = 1; k < 7; k++) {
      const p = k / 7, x = tx * p * p, y = ty * p;
      line(ctx, [x - 4.5 + p, y, x + 4.5 - p, y + 1.5], '#6e4520', 1.2);
    }
    const sw = Math.sin(t * 1.2 + v) * 0.05;
    const angs = [-2.9, -2.3, -1.6, -0.9, -0.25, 0.4, 3.5];
    for (const a of angs.slice(0, 3)) frond(ctx, tx, ty, a + sw, 32, 10, '#3f9a2f');
    if (ready) for (const [a, b] of [[-4, 4], [3, 5], [0, 8], [-1, 3]]) circ(ctx, tx + a, ty + b, 4, '#7a4a1f', 1.4);
    for (const a of angs.slice(3)) frond(ctx, tx, ty, a + sw, 32, 12, '#4fb33a');
    frond(ctx, tx, ty, -1.57 + sw, 18, 2, '#5cc040');
    circ(ctx, tx, ty, 3, '#7a4a1f', 1.2);
  };
  function canopy(ctx, col, blobs) {
    for (const [x, y, r] of blobs) circ(ctx, x, y, r + 1.2, OL, 0);
    for (const [x, y, r] of blobs) circ(ctx, x, y, r, col, 0);
    for (const [x, y, r] of blobs) { ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.55, 0, Math.PI * 2); ctx.fillStyle = shade(col, 0.16); ctx.fill(); }
  }
  A.fruitTree = function (ctx, id, ready, t, v) {
    const looks = {
      orange_tree: { leaf: '#3f9e37', fruit: '#ff8c1a' },
      lemon_tree: { leaf: '#4ba43a', fruit: '#ffe14a' },
      apple_tree: { leaf: '#3c9a35', fruit: '#e8322c' },
      mango_tree: { leaf: '#2f8a3a', fruit: '#ffb627', oval: true },
      cocoa_tree: { leaf: '#2e7b32', fruit: '#b0602a', pods: true },
      jungle_tree: { leaf: '#3a9136' },
    };
    const L = looks[id] || looks.jungle_tree;
    shadow(ctx, 22, 10);
    trunk(ctx, 0, 0, v ? 2 : -2, -30, 4.5, '#8f5f32');
    line(ctx, [0, -24, -9, -34], '#8f5f32', 3);
    const sway = Math.sin(t + v * 2) * 0.7;
    const blobs = [[-12 + sway, -40, 11], [11 + sway, -42, 12], [0 + sway, -52, 13], [-3 + sway, -36, 11], [7 + sway, -33, 9]];
    canopy(ctx, L.leaf, blobs);
    if (ready && L.fruit) {
      if (L.pods) { for (const [a, b] of [[-3, -12], [3, -18], [-2, -22]]) ell(ctx, a, b, 2.4, 4, L.fruit, 1.1); }
      const spots = [[-12, -42], [10, -46], [1, -54], [-4, -34], [9, -34], [-15, -36], [14, -40], [-6, -48]];
      if (!L.pods) for (const [a, b] of spots) L.oval ? ell(ctx, a + sway, b, 2.8, 3.6, L.fruit, 1.1) : circ(ctx, a + sway, b, 3, L.fruit, 1.1);
    }
  };
  A.banana_tree = function (ctx, ready, t, v) {
    shadow(ctx, 18, 8);
    trunk(ctx, 0, 0, v ? 3 : -3, -38, 4, '#9f8a4a');
    const sw = Math.sin(t * 1.3 + v) * 0.06;
    const top = [v ? 3 : -3, -38];
    for (const a of [-2.8, -0.3, -2.0, -1.1]) {
      const len = 30;
      ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(a + sw);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -9, len, 6); ctx.quadraticCurveTo(len * 0.5, 7, 0, 0);
      fs(ctx, a < -1.5 ? '#4aa63a' : '#5fbf44', 1.5);
      line(ctx, [0, 0, len * 0.5, -2, len, 6], '#3b7d2a', 0.9);
      ctx.restore();
    }
    if (ready) {
      for (let k = 0; k < 6; k++) ell(ctx, top[0] - 4 + (k % 3) * 4, top[1] + 8 + Math.floor(k / 3) * 5, 2, 5, '#ffd83a', 1.1, 0.3);
    } else line(ctx, [top[0], top[1], top[0] + 2, top[1] + 10], '#6a8a2a', 2);
  };
  A.papaya_tree = function (ctx, ready, t, v) {
    shadow(ctx, 14, 7);
    trunk(ctx, 0, 0, 0, -44, 3.5, '#a3966a');
    for (let k = 1; k < 6; k++) line(ctx, [-3, -k * 7, 3, -k * 7], '#7f7350', 1);
    const sw = Math.sin(t * 1.1 + v) * 0.06;
    for (const a of [-2.9, -2.2, -1.57, -0.9, -0.25]) {
      ctx.save(); ctx.translate(0, -46); ctx.rotate(a + sw);
      line(ctx, [0, 0, 20, 2], '#6aa34a', 1.6);
      ell(ctx, 22, 3, 8, 5, '#4fa83a', 1.4);
      ctx.restore();
    }
    if (ready) for (const [a, b] of [[-4, -38], [3, -37], [0, -33]]) ell(ctx, a, b, 3, 4.5, '#f39a2f', 1.2);
  };
  A.bamboo = function (ctx, ready, t, v) {
    shadow(ctx, 16, 7);
    for (const [dx, h, dy] of [[-8, 44, -2], [8, 40, -1], [-2, 52, 0], [4, 36, 3], [-5, 30, 4]]) {
      const sw = Math.sin(t + dx) * 1.2;
      rrect(ctx, dx - 2 + sw * 0.5, dy - h, 4, h, 2, '#9fd43c', 1.2);
      for (let k = 8; k < h; k += 9) line(ctx, [dx - 2 + sw * 0.5, dy - k, dx + 2 + sw * 0.5, dy - k], '#5d8f1e', 1);
      ell(ctx, dx + 5 + sw, dy - h + 4, 5, 1.8, '#6fbf2e', 1, -0.5);
      ell(ctx, dx - 4 + sw, dy - h + 10, 4.5, 1.6, '#6fbf2e', 1, 0.6);
    }
  };

  // ================= ANIMALS =================
  // all drawn facing left at origin (feet at 0), dir flips
  function legs(ctx, xs, y, h, col, phase) {
    xs.forEach((x, i) => {
      const off = Math.sin(phase + i * Math.PI) * 1.5;
      line(ctx, [x, y, x + off, y + h], OL, 3.2);
      line(ctx, [x, y, x + off, y + h], col, 1.8);
    });
  }
  A.animal = function (ctx, id, t, phase, moving, dir) {
    ctx.save();
    ctx.scale(dir * 1.45, 1.45);
    const bob = moving ? Math.abs(Math.sin(phase)) * -1.5 : Math.sin(t * 2) * 0.4;
    const ph = moving ? phase * 2 : 0;
    switch (id) {
      case 'chicken': {
        shadow(ctx, 7, 3);
        ctx.translate(0, bob);
        legs(ctx, [-1, 2], -4, 4, '#f2a01c', ph);
        ell(ctx, 1, -9, 7, 5.5, '#ffffff');
        ell(ctx, 6, -10, 3.5, 3, '#f1f1f1', 1.2, 0.6); // tail
        circ(ctx, -4, -15, 4, '#ffffff');
        poly(ctx, [-8, -15, -11, -14, -8, -13], '#f6a21a', 1);
        ell(ctx, -4, -19.5, 2, 1.6, '#e8322c', 1);
        circ(ctx, -5, -16, 0.8, OL, 0);
        ell(ctx, 1, -9, 3.5, 2.2, '#ececec', 0.9, -0.3);
        break;
      }
      case 'duck': {
        shadow(ctx, 8, 3.5);
        ctx.translate(0, bob);
        legs(ctx, [-1, 2], -3, 3, '#f28a1c', ph);
        ell(ctx, 1, -8, 8, 5, '#fff8e6');
        poly(ctx, [7, -10, 11, -13, 9, -7], '#fff8e6', 1.3);
        circ(ctx, -5, -15, 4, '#fff8e6');
        ell(ctx, -10, -14, 3.2, 1.4, '#f2901c', 1.1);
        circ(ctx, -6, -16, 0.8, OL, 0);
        ell(ctx, 2, -9, 4, 2.2, '#f0e6cc', 0.9, -0.2);
        break;
      }
      case 'pig': {
        shadow(ctx, 11, 4.5);
        ctx.translate(0, bob);
        legs(ctx, [-6, -2, 3, 7], -4, 4, '#f3a5b0', ph);
        ell(ctx, 0, -10, 11, 7, '#f7b6c0');
        circ(ctx, -10, -13, 6, '#f7b6c0');
        ell(ctx, -15, -12, 2.6, 3, '#f09aa8', 1.2);
        circ(ctx, -15.5, -13, 0.6, OL, 0); circ(ctx, -15.5, -11, 0.6, OL, 0);
        poly(ctx, [-11, -18, -8, -22, -6, -17], '#f09aa8', 1.2);
        circ(ctx, -11, -15, 0.9, OL, 0);
        ctx.beginPath(); ctx.arc(12, -12, 2.2, 0, 4.5); fs(ctx, null, 1.3);
        ell(ctx, -1, -13, 5, 2.5, 'rgba(255,255,255,0.35)', 0);
        break;
      }
      case 'cow': {
        shadow(ctx, 14, 5);
        ctx.translate(0, bob);
        legs(ctx, [-8, -4, 5, 9], -5, 5, '#ffffff', ph);
        ell(ctx, 1, -13, 13, 8, '#ffffff');
        ell(ctx, 4, -15, 4.5, 3.5, '#2b2b2b', 0, 0.4); ell(ctx, -4, -10, 3, 2.5, '#2b2b2b', 0); ell(ctx, 9, -10, 2.5, 3, '#2b2b2b', 0);
        line(ctx, [14, -14, 16, -8], OL, 1.2);
        circ(ctx, -12, -17, 6.5, '#ffffff');
        ell(ctx, -15, -13.5, 4.5, 3.2, '#f7b6c0', 1.3);
        circ(ctx, -16, -14, 0.6, OL, 0); circ(ctx, -14, -13.5, 0.6, OL, 0);
        ell(ctx, -10, -19, 2.5, 2, '#2b2b2b', 0);
        circ(ctx, -13, -18.5, 1, OL, 0);
        line(ctx, [-9, -23, -7, -26], '#e8dcc0', 2.2); line(ctx, [-14, -23, -15, -26], '#e8dcc0', 2.2);
        ell(ctx, -6, -21, 2.6, 1.4, '#ffffff', 1.1, 0.5);
        break;
      }
      case 'sheep': {
        shadow(ctx, 12, 4.5);
        ctx.translate(0, bob);
        legs(ctx, [-6, -2, 3, 7], -5, 5, '#3a3a3a', ph);
        for (const [a, b, r] of [[-6, -12, 5.5], [0, -15, 6], [6, -12, 5.5], [0, -9, 6], [6, -8, 4.5], [-6, -8, 4.5]]) circ(ctx, a, b, r + 1.2, OL, 0);
        for (const [a, b, r] of [[-6, -12, 5.5], [0, -15, 6], [6, -12, 5.5], [0, -9, 6], [6, -8, 4.5], [-6, -8, 4.5]]) circ(ctx, a, b, r, '#fbfbf5', 0);
        ell(ctx, -11, -14, 4, 4.8, '#3a3a3a', 1.2);
        circ(ctx, -12, -15, 0.9, '#fff', 0);
        ell(ctx, -8, -17, 2.5, 1.2, '#3a3a3a', 1, -0.4);
        break;
      }
      case 'goat': {
        shadow(ctx, 11, 4.5);
        ctx.translate(0, bob);
        legs(ctx, [-6, -2, 3, 7], -5, 6, '#d9c3a0', ph);
        ell(ctx, 1, -12, 10, 6.5, '#efe3cf');
        ell(ctx, 4, -14, 4, 2.5, '#c9a57a', 0);
        poly(ctx, [-7, -14, -11, -22, -16, -20, -14, -14], '#efe3cf', 1.5);
        poly(ctx, [-15, -15, -14, -11, -12, -15], '#d9c3a0', 1);
        circ(ctx, -12, -19, 0.9, OL, 0);
        line(ctx, [-11, -22, -8, -27, -6, -26], '#8a7a6a', 2);
        line(ctx, [11, -15, 13, -18], OL, 1.4);
        break;
      }
      case 'parrot': {
        shadow(ctx, 6, 3);
        ctx.translate(0, bob);
        legs(ctx, [-1, 2], -3, 3, '#7a7a7a', ph);
        poly(ctx, [2, -6, 8, 2, 4, 2, -1, -5], '#2f6fd8', 1.3);
        ell(ctx, 0, -11, 5, 8, '#e8322c');
        ell(ctx, 2, -9, 3, 5.5, '#2fbf4a', 1.1, 0.2);
        circ(ctx, -1, -20, 4.5, '#e8322c');
        ctx.beginPath(); ctx.moveTo(-5, -22); ctx.quadraticCurveTo(-9, -21, -7, -17); ctx.lineTo(-4, -18); ctx.closePath(); fs(ctx, '#f2e0b0', 1.1);
        circ(ctx, -2, -21, 1.5, '#fff', 0.8); circ(ctx, -2.2, -21, 0.7, OL, 0);
        break;
      }
      case 'alpaca': {
        shadow(ctx, 12, 4.5);
        ctx.translate(0, bob);
        legs(ctx, [-6, -2, 3, 7], -6, 6, '#e9d8b4', ph);
        for (const [a, b, r] of [[-4, -13, 6], [3, -14, 6.5], [7, -11, 4.5], [-5, -9, 5], [1, -9, 5.5]]) circ(ctx, a, b, r + 1.2, OL, 0);
        for (const [a, b, r] of [[-4, -13, 6], [3, -14, 6.5], [7, -11, 4.5], [-5, -9, 5], [1, -9, 5.5]]) circ(ctx, a, b, r, '#f7ecd2', 0);
        rrect(ctx, -12, -30, 6, 18, 3, '#f7ecd2', 1.5);
        ell(ctx, -11, -30, 5, 4, '#f7ecd2', 1.5);
        ell(ctx, -15, -28.5, 2.6, 2.2, '#e0c9a0', 1.1);
        poly(ctx, [-11, -34, -10, -38, -8, -33], '#f7ecd2', 1.1);
        circ(ctx, -12, -31, 0.9, OL, 0);
        break;
      }
    }
    ctx.restore();
  };

  // ================= BUILDINGS =================
  A.barn = function (ctx, lvl, t) {
    // drawn centred on a 2x2 footprint; origin = footprint centre
    shadow(ctx, 50, 24, 0.18);
    const wallCols = ['#b98a52', '#b4844c', '#9a6436', '#c4442e', '#c63d2b'];
    const roofCols = ['#d8b45a', '#4aa63a', '#6e4224', '#7a3a22', '#4a3a3a'];
    const W = wallCols[lvl - 1], R = roofCols[lvl - 1];
    const s = lvl >= 4 ? 1.12 : lvl >= 3 ? 1.05 : 1;
    ctx.save(); ctx.scale(s, s);
    const w = 34, d = 18, h = lvl >= 3 ? 28 : 26;
    const L = [-w, -4], F = [0, d + 2], Rr = [w, -4], B = [0, -8 - d - 2];
    const up = (p, k = h) => [p[0], p[1] - k];
    const Lt = up(L), Ft = up(F), Rt = up(Rr), Bt = up(B);
    const P = (...pts) => pts.flat();
    poly(ctx, P(L, F, Ft, Lt), shade(W, -0.12), 1.8);
    poly(ctx, P(F, Rr, Rt, Ft), W, 1.8);
    for (let k = 1; k < 4; k++) {
      const y = k * h / 4;
      line(ctx, [L[0], L[1] - y, F[0], F[1] - y], 'rgba(60,30,10,0.3)', 1);
      line(ctx, [F[0], F[1] - y, Rr[0], Rr[1] - y], 'rgba(60,30,10,0.3)', 1);
    }
    if (lvl >= 4) for (const p of [L, F, Rr]) line(ctx, [p[0], p[1], p[0], p[1] - h], '#fff6e6', 2.4);
    // door on right face, window on left face
    const onR = (u, v) => [F[0] + (Rr[0] - F[0]) * u, F[1] + (Rr[1] - F[1]) * u - v];
    const onL = (u, v) => [L[0] + (F[0] - L[0]) * u, L[1] + (F[1] - L[1]) * u - v];
    const dc = lvl >= 4 ? '#f6ead2' : '#5a3418';
    poly(ctx, P(onR(0.3, 0), onR(0.7, 0), onR(0.7, 19), onR(0.3, 19)), dc, 1.5);
    if (lvl >= 3) {
      const xc = lvl >= 4 ? '#c4442e' : '#8a5a2b';
      line(ctx, P(onR(0.3, 0), onR(0.7, 19)), xc, 1.8); line(ctx, P(onR(0.3, 19), onR(0.7, 0)), xc, 1.8);
      line(ctx, P(onR(0.5, 0), onR(0.5, 19)), xc, 1.2);
    }
    poly(ctx, P(onL(0.3, 10), onL(0.65, 10), onL(0.65, 19), onL(0.3, 19)), '#ffe9a8', 1.3);
    line(ctx, P(onL(0.475, 10), onL(0.475, 19)), OL, 1);
    if (lvl <= 2) {
      // hip roof: thatch or palm leaves
      const rh = lvl === 1 ? 22 : 26;
      const apex = [0, (Ft[1] + Bt[1]) / 2 - rh];
      const ov = (p) => [p[0] + (p[0] - apex[0]) * 0.16, p[1] + (p[1] - apex[1]) * 0.16];
      const Lo = ov(Lt), Fo = ov(Ft), Ro = ov(Rt);
      poly(ctx, P(Lo, Fo, apex), R, 1.8);
      poly(ctx, P(Fo, Ro, apex), shade(R, 0.1), 1.8);
      for (let k = 1; k < 5; k++) {
        const q = k / 5;
        const a = [Lo[0] + (Fo[0] - Lo[0]) * q, Lo[1] + (Fo[1] - Lo[1]) * q];
        const b = [Fo[0] + (Ro[0] - Fo[0]) * q, Fo[1] + (Ro[1] - Fo[1]) * q];
        line(ctx, P(a, apex), shade(R, -0.22), 1);
        line(ctx, P(b, apex), shade(R, -0.12), 1);
      }
      if (lvl === 2) {
        for (let k = 0; k <= 6; k++) { const q = k / 6; const p = q < 0.5 ? [Lo[0] + (Fo[0] - Lo[0]) * q * 2, Lo[1] + (Fo[1] - Lo[1]) * q * 2] : [Fo[0] + (Ro[0] - Fo[0]) * (q - 0.5) * 2, Fo[1] + (Ro[1] - Fo[1]) * (q - 0.5) * 2]; ell(ctx, p[0], p[1] - 2, 6, 3, '#5cc040', 1.1, q < 0.5 ? 0.5 : -0.5); }
        ell(ctx, apex[0], apex[1] + 2, 5, 3, '#5cc040', 1.1);
      } else {
        line(ctx, P(Lo, Fo, Ro), '#b8923a', 2.2);
      }
    } else {
      // gable roof, ridge runs front-to-back, gable end over the door
      const rh = 24;
      const mF = [(Ft[0] + Rt[0]) / 2, (Ft[1] + Rt[1]) / 2], mB = [(Lt[0] + Bt[0]) / 2, (Lt[1] + Bt[1]) / 2];
      let aF = [mF[0], mF[1] - rh], aB = [mB[0], mB[1] - rh];
      const ext = (p, from, k) => [p[0] + (p[0] - from[0]) * k, p[1] + (p[1] - from[1]) * k];
      const aF2 = ext(aF, aB, 0.1), aB2 = ext(aB, aF, 0.06);
      const Ft2 = ext(ext(Ft, aF, 0.18), Lt, 0.1), Lt2 = ext(ext(Lt, aB, 0.18), Ft, 0.06);
      const Rt2 = ext(ext(Rt, aF, 0.18), Bt, 0.1), Bt2 = ext(ext(Bt, aB, 0.18), Rt, 0.06);
      poly(ctx, P(Rt2, aF2, aB2, Bt2), shade(R, -0.22), 1.8);       // back slope
      poly(ctx, P(Ft, Rt, aF), shade(W, 0.06), 1.6);                 // gable end
      if (lvl >= 4) { line(ctx, P(Ft, aF, Rt), '#fff6e6', 2.4); circ(ctx, aF[0], aF[1] + 12, 3.6, '#fff6e6', 1.2); }
      else circ(ctx, aF[0], aF[1] + 12, 3.2, '#ffe9a8', 1.2);
      poly(ctx, P(Lt2, Ft2, aF2, aB2), R, 1.8);                      // front slope
      for (let k = 1; k < 4; k++) {
        const q = k / 4;
        line(ctx, [Lt2[0] + (aB2[0] - Lt2[0]) * q, Lt2[1] + (aB2[1] - Lt2[1]) * q, Ft2[0] + (aF2[0] - Ft2[0]) * q, Ft2[1] + (aF2[1] - Ft2[1]) * q], shade(R, -0.25), 1.1);
      }
      line(ctx, P(aF2, aB2), shade(R, 0.25), 2);
      if (lvl === 5) {
        const m = [(aF[0] + aB[0]) / 2, (aF[1] + aB[1]) / 2];
        line(ctx, [m[0], m[1], m[0], m[1] - 16], OL, 1.6);
        poly(ctx, [m[0] - 6, m[1] - 15, m[0] + 4, m[1] - 15, m[0] + 6, m[1] - 12, m[0] - 4, m[1] - 12], '#e8b23a', 1.1);
        circ(ctx, m[0], m[1] - 17, 1.6, '#e8b23a', 1);
      }
    }
    if (lvl === 1) { line(ctx, [-w - 4, 0, -w - 10, -4], '#a07a4a', 2.4); line(ctx, [w + 2, 2, w + 8, -2], '#a07a4a', 2.4); }
    ctx.restore();
  };

  A.pot = function (ctx, state, t) {
    shadow(ctx, 16, 7);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ell(ctx, Math.cos(a) * 12, Math.sin(a) * 5 - 1, 4, 3, '#a4a49c', 1.2); }
    // fire
    if (state !== 'idle') {
      const f = Math.sin(t * 14) * 1.2;
      poly(ctx, [-6, -2, -3, -10 + f, 0, -4, 3, -11 - f, 6, -2], '#ff8a1c', 1.1);
      poly(ctx, [-3, -2, 0, -7 - f, 3, -2], '#ffe14a', 0);
    } else { line(ctx, [-6, -2, 6, -4], '#6a4020', 2.4); line(ctx, [-5, -4, 5, -1], '#7a4a24', 2.4); }
    // cauldron
    ctx.beginPath(); ctx.moveTo(-13, -16); ctx.quadraticCurveTo(-14, -2, 0, -2); ctx.quadraticCurveTo(14, -2, 13, -16); ctx.closePath(); fs(ctx, '#33302e', 1.8);
    ell(ctx, -6, -9, 2.5, 4, 'rgba(255,255,255,0.15)', 0);
    ell(ctx, 0, -16, 13.5, 4.5, '#4a4644', 1.8);
    ell(ctx, 0, -16, 11, 3.2, state === 'idle' ? '#2a2826' : state === 'ready' ? '#f0b84a' : '#7fc8e8', 1.1);
    if (state === 'cooking') for (let k = 0; k < 3; k++) {
      const p = (t * 0.6 + k / 3) % 1;
      circ(ctx, -4 + k * 4 + Math.sin(p * 6 + k) * 2, -20 - p * 18, 2 + p * 3, `rgba(255,255,255,${0.8 * (1 - p)})`, 0);
    }
    if (state === 'ready') for (let k = 0; k < 2; k++) { const p = (t * 0.8 + k / 2) % 1; circ(ctx, -3 + k * 6, -17 - p * 3, 1.6, '#ffd36a', 0.8); }
  };

  // ================= DECOR =================
  const D = {};
  A.decor = D;
  function flowerHead(ctx, x, y, r, col, center = '#ffd43a', petals = 5) {
    for (let p = 0; p < petals; p++) { const a = p / petals * Math.PI * 2; ell(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, r * 0.85, r * 0.6, col, 0.9, a); }
    circ(ctx, x, y, r * 0.5, center, 0.8);
  }
  D.hibiscus = (ctx, t) => {
    ctx.scale(1.35, 1.35);
    shadow(ctx, 12, 5);
    ell(ctx, 0, -7, 12, 7, '#3f9a33'); ell(ctx, -5, -10, 6, 5, '#4fb33a'); ell(ctx, 5, -11, 6, 5, '#4fb33a');
    for (const [a, b] of [[-6, -9], [5, -12], [0, -6], [7, -6], [-2, -14]]) flowerHead(ctx, a, b, 2.4, '#e8322c', '#ffd43a');
  };
  D.sunflowers = (ctx, t) => {
    ctx.scale(1.35, 1.35);
    shadow(ctx, 10, 4);
    for (const [x, h] of [[-5, 22], [3, 28], [7, 18]]) {
      const s = Math.sin(t + x) * 0.8;
      line(ctx, [x, 0, x + s, -h], '#4f9e2c', 2);
      ell(ctx, x - 3, -h * 0.5, 3.5, 1.6, '#5cb33a', 1, -0.5);
      flowerHead(ctx, x + s, -h, 3.2, '#ffcf1f', '#7a4a1f', 8);
    }
  };
  D.orchids = (ctx, t) => {
    ctx.scale(1.35, 1.35);
    shadow(ctx, 10, 4);
    ell(ctx, -4, -3, 6, 2.5, '#3f8f3a', 1.1, -0.2); ell(ctx, 4, -3, 6, 2.5, '#3f8f3a', 1.1, 0.2);
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-2, -16, 6, -20); fs(ctx, null, 1.5, '#4f7a2a');
    for (const [a, b] of [[-1, -10], [2, -15], [6, -19]]) flowerHead(ctx, a, b, 2.6, '#f07ab8', '#fff2a0');
  };
  D.fern = (ctx, t) => {
    ctx.scale(1.35, 1.35);
    shadow(ctx, 12, 5);
    for (const [k, a] of [-2.7, -2.2, -1.7, -1.3, -0.9, -0.4].entries()) {
      const ex = Math.cos(a) * 15, ey = Math.sin(a) * 12 - 2;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.quadraticCurveTo(ex * 0.5, ey - 4, ex, ey + 3); ctx.quadraticCurveTo(ex * 0.4, ey + 2, 0, -1);
      fs(ctx, k % 2 ? '#5cb83f' : '#4aa83a', 1.3);
    }
  };
  D.bird_paradise = (ctx, t) => {
    ctx.scale(1.35, 1.35);
    shadow(ctx, 10, 4);
    for (const s of [-1, 1]) ell(ctx, s * 5, -10, 3, 9, '#3f8f3a', 1.3, s * 0.3);
    for (const [x, h] of [[-2, 22], [4, 18]]) {
      line(ctx, [x, 0, x, -h], '#4f7a2a', 1.8);
      poly(ctx, [x, -h, x - 8, -h - 2, x - 2, -h + 2], '#3a6fb0', 1);
      poly(ctx, [x - 1, -h, x + 1, -h - 9, x + 4, -h - 7, x + 3, -h - 1], '#ff8a1c', 1.1);
      poly(ctx, [x + 2, -h, x + 7, -h - 6, x + 6, -h], '#ffb21c', 1);
    }
  };
  D.bamboo_fence = (ctx) => {
    for (const [x, y] of [[-14, 1], [0, 6], [14, 1]]) { rrect(ctx, x - 2, y - 18, 4, 18, 1.5, '#c9a45a', 1.2); line(ctx, [x - 2, y - 10, x + 2, y - 10], '#8a6a2a', 1); }
    line(ctx, [-16, -10, 16, -6 + 0, 0, 0], null, 0);
    line(ctx, [-14, -13, 0, -8, 14, -13], OL, 3.4); line(ctx, [-14, -13, 0, -8, 14, -13], '#d9b56a', 2);
    line(ctx, [-14, -6, 0, -1, 14, -6], OL, 3.4); line(ctx, [-14, -6, 0, -1, 14, -6], '#d9b56a', 2);
  };
  D.stone_path = (ctx) => {
    for (const [x, y, r] of [[-12, -1, 6], [6, -6, 6.5], [10, 6, 5.5], [-4, 7, 5], [0, -2, 4]]) ell(ctx, x, y, r, r * 0.55, '#c9c4b4', 1.2);
  };
  D.umbrella = (ctx, t) => {
    shadow(ctx, 22, 10, 0.15);
    line(ctx, [0, 0, -2, -40], OL, 3.5); line(ctx, [0, 0, -2, -40], '#f4f0e6', 2);
    const cols = ['#ff5a4e', '#ffffff'];
    const cx = -2, top = -52, rx = 26, ry = 8, rimY = -36;
    // back half of the rim first, then panels as dome slices
    for (let k = 0; k < 8; k++) {
      const a0 = k / 8 * Math.PI * 2, a1 = (k + 1) / 8 * Math.PI * 2;
      if (Math.sin((a0 + a1) / 2) > 0) continue;
      ctx.beginPath(); ctx.moveTo(cx, top);
      ctx.lineTo(cx + Math.cos(a0) * rx, rimY + Math.sin(a0) * ry);
      ctx.quadraticCurveTo(cx + Math.cos((a0 + a1) / 2) * rx * 1.08, rimY + Math.sin((a0 + a1) / 2) * ry * 1.08 + 3, cx + Math.cos(a1) * rx, rimY + Math.sin(a1) * ry);
      ctx.closePath(); fs(ctx, shade(cols[k % 2], -0.12), 1.4);
    }
    for (let k = 0; k < 8; k++) {
      const a0 = k / 8 * Math.PI * 2, a1 = (k + 1) / 8 * Math.PI * 2;
      if (Math.sin((a0 + a1) / 2) <= 0) continue;
      ctx.beginPath(); ctx.moveTo(cx, top);
      ctx.lineTo(cx + Math.cos(a0) * rx, rimY + Math.sin(a0) * ry);
      ctx.quadraticCurveTo(cx + Math.cos((a0 + a1) / 2) * rx * 1.08, rimY + Math.sin((a0 + a1) / 2) * ry * 1.08 + 3, cx + Math.cos(a1) * rx, rimY + Math.sin(a1) * ry);
      ctx.closePath(); fs(ctx, cols[k % 2], 1.4);
    }
    circ(ctx, cx, top, 2.2, '#ff5a4e', 1);
  };
  D.beach_chair = (ctx) => {
    shadow(ctx, 14, 6, 0.15);
    line(ctx, [-12, 0, -6, -10], OL, 2.4); line(ctx, [10, -2, 12, 4], OL, 2.4); line(ctx, [-4, 4, -2, -2], OL, 2.4);
    poly(ctx, [-14, -4, 8, -10, 14, 0, -6, 6], '#3fb5e8', 1.5);
    poly(ctx, [-14, -4, -18, -20, 2, -26, 8, -10], '#58c8f0', 1.5);
    for (let k = 1; k < 4; k++) line(ctx, [-14 - k, -4 - k * 4, 8 - k * 1.5, -10 - k * 4], '#ffffff', 1.4);
  };
  D.tiki_torch = (ctx, t) => {
    shadow(ctx, 6, 3);
    rrect(ctx, -2, -34, 4, 34, 1.5, '#9b6a3a', 1.3);
    line(ctx, [-2, -14, 2, -16], '#5a3418', 1.2); line(ctx, [-2, -22, 2, -24], '#5a3418', 1.2);
    ell(ctx, 0, -36, 5, 4, '#7a4a24', 1.3);
    const f = Math.sin(t * 13) * 1.5, g = Math.cos(t * 9) * 1;
    poly(ctx, [-4, -38, -2 + g, -46, 0 + f, -52, 2, -46, 4, -38], '#ff8a1c', 1.2);
    poly(ctx, [-2, -38, 0 + g, -45, 2, -38], '#ffe14a', 0);
  };
  D.campfire = (ctx, t) => {
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; ell(ctx, Math.cos(a) * 11, Math.sin(a) * 5, 4, 3, '#9c9a92', 1.2); }
    line(ctx, [-7, 1, 7, -3], '#6a4020', 3); line(ctx, [-6, -3, 6, 1], '#7a4a24', 3);
    const f = Math.sin(t * 12) * 1.5, g = Math.cos(t * 8) * 1.2;
    poly(ctx, [-7, -1, -4 + g, -12, -1, -6, 1 + f, -18, 4, -7, 6 - g, -11, 7, -1], '#ff7a1c', 1.3);
    poly(ctx, [-3, -1, 0 + f * 0.5, -10, 3, -1], '#ffe14a', 0);
    const p = (t * 0.7) % 1;
    circ(ctx, 2 + p * 3, -20 - p * 16, 2 + p * 2, `rgba(200,200,200,${0.5 * (1 - p)})`, 0);
  };
  function crate(ctx, x, y, s) {
    poly(ctx, [x - s, y - s * 0.5, x, y, x, y - s, x - s, y - s * 1.5], '#b0743a', 1.4);
    poly(ctx, [x, y, x + s, y - s * 0.5, x + s, y - s * 1.5, x, y - s], '#c98a48', 1.4);
    poly(ctx, [x - s, y - s * 1.5, x, y - s, x + s, y - s * 1.5, x, y - s * 2], '#dba25e', 1.4);
    line(ctx, [x - s, y - s * 0.5, x, y - s], 'rgba(70,35,10,0.5)', 1); line(ctx, [x, y, x + s, y - s * 1.5], 'rgba(70,35,10,0.5)', 1);
  }
  D.crates = (ctx) => { shadow(ctx, 18, 8, 0.15); crate(ctx, -6, -2, 10); crate(ctx, 8, 4, 9); crate(ctx, -4, -21, 8); };
  function barrel(ctx, x, y) {
    rrect(ctx, x - 7, y - 18, 14, 18, 5, '#a8692f', 1.4);
    line(ctx, [x - 7, y - 5, x + 7, y - 5], '#555', 1.6); line(ctx, [x - 7, y - 13, x + 7, y - 13], '#555', 1.6);
    ell(ctx, x, y - 18, 7, 2.6, '#c98a48', 1.3);
  }
  D.barrels = (ctx) => { shadow(ctx, 16, 7, 0.15); barrel(ctx, -7, -2); barrel(ctx, 7, 0); barrel(ctx, 0, 6); };
  D.teddy = (ctx, t) => {
    ctx.scale(1.35, 1.35);
    shadow(ctx, 9, 4);
    ell(ctx, 0, -7, 7, 7, '#a8743a');
    ell(ctx, -6, -2, 3, 2.5, '#a8743a', 1.2); ell(ctx, 6, -2, 3, 2.5, '#a8743a', 1.2);
    ell(ctx, 0, -6, 4, 4, '#e0b07a', 0.8);
    circ(ctx, 0, -17, 6, '#a8743a');
    circ(ctx, -5, -21, 2.4, '#a8743a', 1.2); circ(ctx, 5, -21, 2.4, '#a8743a', 1.2);
    ell(ctx, 0, -15, 2.6, 2, '#e0b07a', 0.8);
    circ(ctx, -2, -18, 0.9, OL, 0); circ(ctx, 2, -18, 0.9, OL, 0); circ(ctx, 0, -15.6, 0.9, OL, 0);
  };
  D.sandcastle = (ctx) => {
    shadow(ctx, 14, 6, 0.12);
    rrect(ctx, -12, -12, 24, 12, 2, '#efcf7a', 1.4);
    for (const x of [-12, 4]) { rrect(ctx, x, -22, 8, 22, 1.5, '#f3d886', 1.4); poly(ctx, [x, -22, x + 4, -30, x + 8, -22], '#e8c46a', 1.2); }
    rrect(ctx, -3, -8, 6, 8, 3, '#b98a3a', 1.1);
    line(ctx, [8, -30, 8, -38], OL, 1); poly(ctx, [8, -38, 14, -36, 8, -34], '#ff5a4e', 0.9);
  };
  D.boat_shelter = (ctx) => {
    shadow(ctx, 26, 11, 0.15);
    // upturned hull, open towards viewer
    ctx.beginPath(); ctx.moveTo(-26, 4); ctx.quadraticCurveTo(-20, -30, 10, -32); ctx.quadraticCurveTo(26, -28, 26, -6); ctx.lineTo(18, 8); ctx.closePath(); fs(ctx, '#c4893a', 1.8);
    for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-26 + k * 3, 4 + k * 0.5); ctx.quadraticCurveTo(-18 + k * 4, -30 + k * 6, 10, -32 + k * 7); ctx.quadraticCurveTo(20, -26 + k * 6, 24 - k, -6 + k * 3); fs(ctx, null, 1, 'rgba(80,40,10,0.45)'); }
    ctx.beginPath(); ctx.moveTo(-14, 6); ctx.quadraticCurveTo(-6, -16, 8, -12); ctx.quadraticCurveTo(14, -6, 10, 8); ctx.closePath(); fs(ctx, '#3b2410', 1.6);
    circ(ctx, -3, -4, 1.4, '#fff', 0); circ(ctx, 3, -5, 1.4, '#fff', 0);
    line(ctx, [-30, 2, -38, -6], '#a07a4a', 2.6); line(ctx, [-28, 6, -34, -2], '#a07a4a', 2.6);
  };
  D.hammock = (ctx, t) => {
    shadow(ctx, 22, 8, 0.15);
    rrect(ctx, -24, -32, 4, 34, 1.5, '#9b6a3a', 1.3); rrect(ctx, 20, -36, 4, 34, 1.5, '#9b6a3a', 1.3);
    const sw = Math.sin(t * 1.5) * 2;
    ctx.beginPath(); ctx.moveTo(-21, -26); ctx.quadraticCurveTo(0, -6 + sw, 22, -30); ctx.quadraticCurveTo(0, -12 + sw, -21, -26); fs(ctx, '#ff8a3a', 1.4);
    for (let k = -14; k < 16; k += 6) line(ctx, [k, -18 + sw * 0.6 - Math.abs(k) * 0.1, k + 2, -14 + sw * 0.6], '#ffd86a', 1.2);
  };
  D.water_urn = (ctx) => {
    shadow(ctx, 12, 5);
    ctx.beginPath(); ctx.moveTo(-8, -22); ctx.quadraticCurveTo(-16, -10, -8, 0); ctx.lineTo(8, 0); ctx.quadraticCurveTo(16, -10, 8, -22); ctx.closePath(); fs(ctx, '#e88a1c', 1.6);
    line(ctx, [-12, -12, 12, -12], '#2e9a3a', 2.4); line(ctx, [-12, -8, 12, -8], '#c4381c', 1.6);
    ell(ctx, 0, -22, 9, 3, '#d06a14', 1.4); ell(ctx, 0, -22, 6.5, 1.8, '#5ec8e8', 0.8);
  };
  D.stove = (ctx, t) => {
    shadow(ctx, 12, 5);
    for (const x of [-7, 6]) line(ctx, [x, -4, x - 1, 1], OL, 2.2);
    ell(ctx, 0, -12, 11, 9, '#7d838a', 1.6);
    rrect(ctx, -9, -26, 18, 8, 2, '#8d939a', 1.5);
    rrect(ctx, -4, -14, 8, 6, 1.5, '#ff8a1c', 1.1);
    rrect(ctx, 3, -40, 4, 16, 1, '#6d737a', 1.3);
    const p = (t * 0.5) % 1; circ(ctx, 5 + p * 4, -42 - p * 14, 2 + p * 3, `rgba(220,220,220,${0.6 * (1 - p)})`, 0);
  };
  D.tiki_statue = (ctx) => {
    shadow(ctx, 12, 5);
    rrect(ctx, -9, -44, 18, 44, 4, '#9a6a3a', 1.7);
    ell(ctx, 0, -44, 11, 4, '#7a4a24', 1.5);
    poly(ctx, [-11, -46, 0, -56, 11, -46], '#3fa83a', 1.4);
    rrect(ctx, -7, -38, 5, 4, 1, '#fff2c0', 1); rrect(ctx, 2, -38, 5, 4, 1, '#fff2c0', 1);
    circ(ctx, -4.5, -36, 1, OL, 0); circ(ctx, 4.5, -36, 1, OL, 0);
    rrect(ctx, -2, -33, 4, 8, 1.5, '#7a4a24', 1);
    rrect(ctx, -6, -22, 12, 4, 1.5, '#e8322c', 1.1);
    line(ctx, [-6, -20, 6, -20], '#fff', 0.8);
    line(ctx, [-9, -12, 9, -12], '#5ec8c8', 2.4);
  };
  D.flag = (ctx, t) => {
    shadow(ctx, 8, 3);
    line(ctx, [0, 0, 0, -46], OL, 3.4); line(ctx, [0, 0, 0, -46], '#d9d9d9', 2);
    const w = Math.sin(t * 4) * 2;
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(10, -48 + w, 22, -44); ctx.lineTo(22, -32); ctx.quadraticCurveTo(10, -36 - w, 0, -34); ctx.closePath(); fs(ctx, '#2fb5c8', 1.4);
    circ(ctx, 11, -40, 3.5, '#ffd43a', 1);
    ell(ctx, 13, -38, 4, 1.6, '#3fa83a', 0.8, -0.4);
  };
  D.well = (ctx) => {
    shadow(ctx, 18, 8, 0.18);
    ell(ctx, 0, -6, 15, 7, '#a4a49c', 1.6);
    rrect(ctx, -15, -14, 30, 8, 2, '#b4b4ac', 1.6);
    for (let x = -10; x <= 10; x += 10) line(ctx, [x, -14, x, -6], '#7d7d76', 1);
    ell(ctx, 0, -14, 15, 6, '#c4c4bc', 1.6); ell(ctx, 0, -14, 11, 4, '#3a7aa8', 1.2);
    rrect(ctx, -15, -38, 3, 26, 1, '#8a5a2b', 1.2); rrect(ctx, 12, -38, 3, 26, 1, '#8a5a2b', 1.2);
    poly(ctx, [-19, -36, 0, -46, 19, -36, 16, -34, 0, -42, -16, -34], '#c4442e', 1.4);
    line(ctx, [0, -36, 0, -22], '#6a4a2a', 1); rrect(ctx, -3, -24, 6, 5, 1, '#8a5a2b', 1);
  };
  D.chest = (ctx) => {
    shadow(ctx, 14, 6, 0.18);
    poly(ctx, [-14, -2, 2, 6, 2, -8, -14, -16], '#8a4f22', 1.5);
    poly(ctx, [2, 6, 14, 0, 14, -14, 2, -8], '#a8692f', 1.5);
    ctx.beginPath(); ctx.moveTo(-14, -16); ctx.quadraticCurveTo(-8, -28, 2, -22); ctx.lineTo(14, -28); ctx.quadraticCurveTo(16, -20, 14, -14); ctx.lineTo(2, -8); ctx.closePath(); fs(ctx, '#b87838', 1.5);
    line(ctx, [-8, -22, -8, -2 + 1], '#e8b23a', 2); line(ctx, [8, -25, 8, 3], '#e8b23a', 2);
    rrect(ctx, 0, -12, 5, 6, 1, '#ffd43a', 1);
    circ(ctx, 4, -25, 2, '#ffe680', 0); circ(ctx, -2, -23, 1.6, '#ffd43a', 0);
  };
  D.rowboat = (ctx, t) => {
    const b = Math.sin(t * 1.5) * 1.5;
    ctx.translate(0, b);
    ell(ctx, 0, 4, 30, 9, 'rgba(255,255,255,0.35)', 0);
    ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(-20, 8, 0, 8); ctx.quadraticCurveTo(22, 8, 28, -10); ctx.quadraticCurveTo(0, -2, -26, -6); fs(ctx, '#e8a03a', 1.7);
    ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(0, -14, 28, -10); ctx.quadraticCurveTo(0, -2, -26, -6); fs(ctx, '#8a5a2b', 1.5);
    line(ctx, [-20, 2, 20, 0], '#fff4d0', 2);
    line(ctx, [-6, -8, -3, -4], '#6a4020', 2.4); line(ctx, [8, -10, 10, -5], '#6a4020', 2.4);
    line(ctx, [-2, -6, -26, 6], '#a07a4a', 2);
  };
  D.lighthouse = (ctx, t) => {
    shadow(ctx, 18, 8, 0.18);
    ell(ctx, 0, -2, 16, 7, '#9c9a92', 1.6);
    ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-7, -70); ctx.lineTo(7, -70); ctx.lineTo(12, -4); ctx.closePath(); fs(ctx, '#ffffff', 1.7);
    for (const y of [-18, -42]) { ctx.beginPath(); ctx.moveTo(-11.2 + (y + 4) / -66 * -5, y); ctx.lineTo(-10 + (y) / -66 * 3, y - 10); ctx.lineTo(10 - (y) / -66 * 3, y - 10); ctx.lineTo(11.2 - (y + 4) / -66 * -5, y); ctx.closePath(); fs(ctx, '#e8322c', 1.2); }
    rrect(ctx, -9, -76, 18, 6, 1, '#4a4a4a', 1.4);
    rrect(ctx, -6, -88, 12, 12, 2, '#ffe680', 1.4);
    poly(ctx, [-8, -88, 0, -96, 8, -88], '#e8322c', 1.4);
    const a = (Math.sin(t * 1.4) + 1) / 2;
    ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(60, -92 + a * 20); ctx.lineTo(60, -72 + a * 20); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,150,0.25)'; ctx.fill();
  };
  D.pirate_ship = (ctx, t) => {
    const b = Math.sin(t * 1.1) * 1.8, r = Math.sin(t * 0.9) * 0.02;
    ctx.translate(0, b); ctx.rotate(r);
    ell(ctx, 0, 6, 46, 12, 'rgba(255,255,255,0.3)', 0);
    ctx.beginPath(); ctx.moveTo(-42, -16); ctx.lineTo(-36, 4); ctx.quadraticCurveTo(0, 12, 36, 4); ctx.lineTo(46, -20); ctx.quadraticCurveTo(0, -8, -42, -16); fs(ctx, '#7a4a24', 1.8);
    line(ctx, [-38, -6, 40, -6], '#e8b23a', 1.6);
    for (let x = -24; x <= 24; x += 12) circ(ctx, x, -1, 2.2, '#2a1a0a', 1);
    line(ctx, [-6, -12, -6, -78], OL, 3.4); line(ctx, [16, -10, 16, -58], OL, 3);
    ctx.beginPath(); ctx.moveTo(-26, -70); ctx.quadraticCurveTo(-4, -60, 14, -72); ctx.lineTo(16, -30); ctx.quadraticCurveTo(-4, -22, -28, -30); ctx.closePath(); fs(ctx, '#f6efe0', 1.6);
    ctx.beginPath(); ctx.moveTo(4, -52); ctx.quadraticCurveTo(18, -46, 30, -54); ctx.lineTo(30, -24); ctx.quadraticCurveTo(16, -20, 4, -24); ctx.closePath(); fs(ctx, '#f6efe0', 1.6);
    circ(ctx, -7, -50, 6, '#2a2a2a', 1); circ(ctx, -9, -51, 1.2, '#fff', 0); circ(ctx, -5, -51, 1.2, '#fff', 0);
    poly(ctx, [-6, -78, 10, -84 + Math.sin(t * 5) * 2, -6, -88], '#2a2a2a', 1.2);
  };
  D.chest_find = D.chest;

  // ================= AVATAR =================
  A.avatar = function (ctx, look, facing, walk, act, t) {
    // facing: 0 front-left,1 front-right,2 back-left,3 back-right
    const back = facing >= 2;
    const flip = facing % 2 === 1 ? -1 : 1;
    const skin = look.skin, hair = look.hair, shirt = look.shirt, pants = look.pants;
    ctx.save(); ctx.scale(1.12, 1.12);
    shadow(ctx, 9, 4, 0.25);
    ctx.save(); ctx.scale(flip, 1);
    const bob = walk ? Math.abs(Math.sin(walk)) * -2 : Math.sin(t * 2.2) * 0.4;
    const ls = walk ? Math.sin(walk) * 3 : 0;
    // legs
    rrect(ctx, -4 + ls * 0.5, -13, 3.6, 13, 1.6, pants, 1.3);
    rrect(ctx, 0.6 - ls * 0.5, -13, 3.6, 13, 1.6, pants, 1.3);
    ell(ctx, -2.6 + ls * 0.5, -0.5, 3, 1.6, '#3b2a20', 1);
    ell(ctx, 2.6 - ls * 0.5, -0.5, 3, 1.6, '#3b2a20', 1);
    ctx.translate(0, bob);
    // tool arm swing
    const swing = act ? Math.sin(act * Math.PI * 2) : 0;
    // body
    rrect(ctx, -6, -26, 12, 14, 4, shirt, 1.5);
    if (!back) line(ctx, [-2, -25, 0, -22, 2, -25], shade(shirt, -0.25), 1);
    // arms
    const armA = act ? -0.6 - swing * 0.9 : (walk ? Math.sin(walk) * 0.5 : 0.1);
    ctx.save(); ctx.translate(-5.5, -24); ctx.rotate(armA);
    rrect(ctx, -2, 0, 4, 11, 2, shirt, 1.3); circ(ctx, 0, 11.5, 2, skin, 1.1);
    if (act) { line(ctx, [0, 11, 0, 22], '#8a5a2b', 1.8); poly(ctx, [-3, 21, 3, 21, 2, 26, -2, 26], '#b0b6bc', 1.1); }
    ctx.restore();
    ctx.save(); ctx.translate(5.5, -24); ctx.rotate(walk ? -Math.sin(walk) * 0.5 : -0.1);
    rrect(ctx, -2, 0, 4, 11, 2, shirt, 1.3); circ(ctx, 0, 11.5, 2, skin, 1.1);
    ctx.restore();
    // head
    circ(ctx, 0, -35, 9.5, skin, 1.6);
    if (!back) {
      // face
      ell(ctx, -3.4, -34, 1.3, 1.9, OL, 0); ell(ctx, 2.6, -34, 1.3, 1.9, OL, 0);
      circ(ctx, -3.1, -34.6, 0.5, '#fff', 0); circ(ctx, 2.9, -34.6, 0.5, '#fff', 0);
      ctx.beginPath(); ctx.arc(-0.4, -30.8, 2.4, 0.2, Math.PI - 0.2); fs(ctx, null, 1.1);
      ell(ctx, -6.4, -31.5, 1.6, 1, 'rgba(255,120,120,0.35)', 0); ell(ctx, 5.6, -31.5, 1.6, 1, 'rgba(255,120,120,0.35)', 0);
      ell(ctx, -9.2, -34, 1.8, 2.4, skin, 1.1);
    }
    // hair (spiky)
    ctx.beginPath();
    if (back) {
      ctx.moveTo(-10, -32); ctx.quadraticCurveTo(-12, -46, 0, -46.5); ctx.quadraticCurveTo(12, -46, 10, -32);
      ctx.quadraticCurveTo(6, -28, 0, -28); ctx.quadraticCurveTo(-6, -28, -10, -32);
    } else {
      ctx.moveTo(-10.5, -33); ctx.lineTo(-12, -38); ctx.lineTo(-9, -39); ctx.lineTo(-11, -44); ctx.lineTo(-6, -43);
      ctx.lineTo(-6, -48); ctx.lineTo(-1, -45); ctx.lineTo(2, -49); ctx.lineTo(4, -45); ctx.lineTo(9, -46); ctx.lineTo(8, -42);
      ctx.lineTo(11.5, -40); ctx.lineTo(9.5, -37); ctx.quadraticCurveTo(4, -41, -4, -38.5); ctx.lineTo(-7, -36); ctx.lineTo(-8.5, -38); ctx.closePath();
    }
    fs(ctx, hair, 1.6);
    ell(ctx, -2, -44, 3, 1.2, 'rgba(255,255,255,0.25)', 0, -0.3);
    ctx.restore();
    ctx.restore();
  };

  // ================= FINDS & AMBIENT =================
  A.find = function (ctx, kind, t) {
    const b = Math.sin(t * 3) * 1;
    shadow(ctx, 7, 3, 0.18);
    ctx.save(); ctx.translate(0, b - 2);
    if (kind === 'shell') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); fs(ctx, '#ffc2b0', 1.4);
      for (let k = 0; k < 5; k++) { const a = Math.PI * (1.15 + k * 0.17); line(ctx, [0, 0, Math.cos(a) * 7, Math.sin(a) * 7], '#e08a7a', 1); }
      ell(ctx, 0, 0, 2.6, 1.6, '#ffc2b0', 1.1);
    } else if (kind === 'star') {
      ctx.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.2 : 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7 - 2); }
      ctx.closePath(); fs(ctx, '#ff8a4a', 1.4);
      circ(ctx, 0, -2, 1, '#ffd0a0', 0);
    } else if (kind === 'bottle') {
      ctx.rotate(-0.9);
      rrect(ctx, -4, -10, 8, 15, 3, 'rgba(120,200,150,0.85)', 1.4);
      rrect(ctx, -2, -15, 4, 6, 1, 'rgba(120,200,150,0.85)', 1.2);
      rrect(ctx, -2, -17, 4, 3, 1, '#a8743a', 1);
      rrect(ctx, -2.5, -6, 5, 8, 1, '#fff4d0', 0.8);
    } else {
      ctx.scale(0.7, 0.7); D.chest(ctx);
      const g = (Math.sin(t * 4) + 1) / 2;
      circ(ctx, 10, -30, 2 + g * 2, 'rgba(255,240,160,0.8)', 0);
    }
    ctx.restore();
  };

  A.fin = function (ctx, t, dir) {
    ctx.save(); ctx.scale(dir, 1);
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 4, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-4, -10, 4, -16); ctx.quadraticCurveTo(3, -6, 8, 0); ctx.closePath(); fs(ctx, '#4b5b6e', 1.5);
    ctx.beginPath(); ctx.moveTo(-3, -4); ctx.quadraticCurveTo(0, -10, 3, -13); fs(ctx, null, 1, 'rgba(255,255,255,0.35)');
    ctx.restore();
  };
  A.gull = function (ctx, t) {
    const f = Math.sin(t * 8) * 4;
    line(ctx, [-9, -f, -4, 0, 0, 2, 4, 0, 9, -f], '#ffffff', 2.4);
    line(ctx, [-9, -f, -4, 0, 0, 2, 4, 0, 9, -f], 'rgba(60,60,60,0.5)', 0.8);
  };
  A.splash = function (ctx, p) {
    // fish jumping arc, p 0..1
    const x = -14 + p * 28, y = -Math.sin(p * Math.PI) * 18;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.cos(p * Math.PI) * 0.9);
    ell(ctx, 0, 0, 5, 2.4, '#ff9a3a', 1.1); poly(ctx, [4, 0, 8, -3, 8, 3], '#ff9a3a', 1);
    ctx.restore();
    for (const s of [0, 1]) { const q = s ? p : 1 - p; ctx.beginPath(); ctx.ellipse(s ? 14 : -14, 0, 4 + q * 5, 1.6 + q * 2, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${0.7 * q})`; ctx.lineWidth = 1.5; ctx.stroke(); }
  };

  // ================= ICONS (for UI and bubbles), drawn in a ~32px box centred at 0,0 =================
  const ICON = A.ICON = {};
  A.icon = function (ctx, id) {
    const f = ICON[id];
    if (f) { f(ctx); return; }
    // fallback: crops look → mini plant, items → their sprite scaled
    circ(ctx, 0, 0, 9, '#ccc');
  };
  ICON.raspberry = (c) => { for (const [x, y] of [[0, -4], [-4, 1], [4, 1], [0, 5], [-2, -1], [2, 2]]) circ(c, x, y, 3.6, '#e0245e', 1.2); ell(c, 0, -9, 4, 2, '#4f9e2c', 1); };
  ICON.onion = (c) => { ctx_onion(c); };
  function ctx_onion(c) { c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(10, -2, 7, 6); c.quadraticCurveTo(0, 11, -7, 6); c.quadraticCurveTo(-10, -2, 0, -11); fs(c, '#f4e3b5', 1.5); line(c, [0, -10, 0, 6], 'rgba(160,120,60,0.6)', 1); line(c, [-1, -11, -4, -15], '#6fbf3a', 2); line(c, [1, -11, 3, -15], '#6fbf3a', 2); }
  ICON.cabbage = (c) => { circ(c, 0, 1, 10, '#8fd14f', 1.5); circ(c, 0, 1, 6, '#b9ea7a', 1.1); ctx_arc(c); };
  function ctx_arc(c) { c.beginPath(); c.arc(0, 1, 3, 0, Math.PI); fs(c, null, 1, '#5a8f2a'); }
  ICON.beans = (c) => { for (const x of [-5, 0, 5]) ell(c, x, 0, 2.6, 10, '#86d23a', 1.3, x * 0.04); };
  ICON.corn = (c) => { ell(c, 0, 0, 5.5, 11, '#ffd23f', 1.4, 0.3); for (let k = -6; k < 8; k += 3) line(c, [-4 + k * 0.3, k, 4 + k * 0.3, k - 2], 'rgba(200,130,20,0.6)', 0.8); poly(c, [-2, 10, -8, 0, -6, -6, 0, 8], '#6bb33b', 1.2); };
  ICON.tomato = (c) => { circ(c, 0, 2, 9, '#ec3b2a', 1.5); ell(c, -3, -1, 3, 2, 'rgba(255,255,255,0.4)', 0); poly(c, [0, -7, -5, -8, -2, -5, 0, -9, 2, -5, 5, -8], '#3c8f2b', 1); };
  ICON.pineapple = (c) => { ell(c, 0, 4, 7, 9, '#f5b82e', 1.5); line(c, [-5, 0, 3, 10], 'rgba(150,80,20,0.6)', 1); line(c, [5, 0, -3, 10], 'rgba(150,80,20,0.6)', 1); for (const a of [-0.6, 0, 0.6]) line(c, [0, -4, a * 9, -13], '#2f7a35', 2.4); };
  ICON.pumpkin = (c) => { ell(c, 0, 2, 11, 8, '#f58a1f', 1.5); c.beginPath(); c.ellipse(0, 2, 4, 7.8, 0, 0, Math.PI * 2); fs(c, null, 1, '#c45a10'); line(c, [0, -6, 2, -10], '#5b7a22', 2.4); };
  ICON.sugarcane = (c) => { for (const x of [-5, 0, 5]) { rrect(c, x - 2, -11, 4, 22, 1.5, '#c9e27a', 1.1); line(c, [x - 2, -3, x + 2, -3], '#7a9a2a', 0.8); line(c, [x - 2, 5, x + 2, 5], '#7a9a2a', 0.8); } };
  ICON.vanilla = (c) => { for (const x of [-4, 0, 4]) ell(c, x, 2, 1.8, 10, '#5a3418', 1.1, x * 0.08); flowerHead(c, 5, -7, 3, '#fff4c9', '#f5c542'); };
  ICON.coconut = (c) => { circ(c, 0, 0, 10, '#7a4a1f', 1.5); circ(c, -3, -3, 1.4, '#3b2410', 0); circ(c, 2, -4, 1.4, '#3b2410', 0); circ(c, -1, 0, 1.4, '#3b2410', 0); };
  ICON.banana = (c) => { for (const d of [-4, 0, 4]) { c.beginPath(); c.moveTo(-8 + d * 0.3, -6 + d); c.quadraticCurveTo(0, 10 + d * 0.5, 10, -4 + d * 0.6); c.quadraticCurveTo(0, 4 + d * 0.5, -8 + d * 0.3, -6 + d); fs(c, '#ffd83a', 1.2); } };
  ICON.orange = (c) => { circ(c, 0, 1, 9.5, '#ff8c1a', 1.5); ell(c, -3, -2, 2.6, 1.6, 'rgba(255,255,255,0.4)', 0); ell(c, 3, -9, 3.5, 1.6, '#3f9e37', 1, -0.4); };
  ICON.lemon = (c) => { ell(c, 0, 0, 10, 7, '#ffe14a', 1.5, -0.3); ell(c, -3, -2, 2.6, 1.4, 'rgba(255,255,255,0.5)', 0); };
  ICON.apple = (c) => { circ(c, -3, 2, 7.5, '#e8322c', 0); circ(c, 3, 2, 7.5, '#e8322c', 0); c.beginPath(); c.moveTo(0, -5); c.bezierCurveTo(-12, -9, -12, 12, 0, 10); c.bezierCurveTo(12, 12, 12, -9, 0, -5); fs(c, '#e8322c', 1.5); line(c, [0, -5, 1, -10], '#6a4020', 1.6); ell(c, 4, -8, 3, 1.4, '#3c9a35', 0.9, -0.3); };
  ICON.mango = (c) => { ell(c, 0, 1, 8, 10, '#ffb627', 1.5, 0.5); ell(c, 3, 4, 4, 5, '#ff7a2a', 0, 0.5); ell(c, -3, -8, 3.5, 1.6, '#2f8a3a', 1, -0.5); };
  ICON.papaya = (c) => { ell(c, 0, 0, 7, 11, '#f39a2f', 1.5); ell(c, 0, 1, 3.5, 7, '#e8622a', 0.8); for (let k = -3; k < 6; k += 3) circ(c, 0, k, 0.9, OL, 0); };
  ICON.cocoa = (c) => { ell(c, 0, 0, 6.5, 11, '#b0602a', 1.5); for (const x of [-3, 0, 3]) line(c, [x, -9, x, 9], 'rgba(80,30,10,0.5)', 0.9); };
  ICON.egg = (c) => { ell(c, 0, 1, 7.5, 9.5, '#fff6e6', 1.5); ell(c, -2.5, -2, 2, 3, 'rgba(255,255,255,0.9)', 0); };
  ICON.duck_egg = (c) => { ell(c, 0, 1, 7.5, 9.5, '#d8f0e8', 1.5); circ(c, 2, 3, 1, '#9ac8b8', 0); circ(c, -2, -2, 0.8, '#9ac8b8', 0); };
  ICON.truffle = (c) => { for (const [x, y, r] of [[-3, 2, 6], [3, 1, 6], [0, -3, 5.5]]) circ(c, x, y, r, '#5a3a24', 1.3); circ(c, -1, -4, 1, 'rgba(255,255,255,0.3)', 0); };
  ICON.milk = (c) => { poly(c, [-6, -4, -4, -9, 4, -9, 6, -4, 6, 11, -6, 11], '#ffffff', 1.5); rrect(c, -6, 0, 12, 6, 0, '#5ec8e8', 1); rrect(c, -3, -12, 6, 3, 1, '#5ec8e8', 1); };
  ICON.goat_milk = (c) => { poly(c, [-6, -4, -4, -9, 4, -9, 6, -4, 6, 11, -6, 11], '#fffdf2', 1.5); rrect(c, -6, 0, 12, 6, 0, '#e8b23a', 1); rrect(c, -3, -12, 6, 3, 1, '#e8b23a', 1); };
  ICON.wool = (c) => { circ(c, 0, 0, 10, '#f3efe4', 1.5); c.beginPath(); c.arc(0, 0, 6, 0.5, 4); fs(c, null, 1, '#c9c2b0'); c.beginPath(); c.arc(0, 0, 3, 2, 5.5); fs(c, null, 1, '#c9c2b0'); };
  ICON.feather = (c) => { c.save(); c.rotate(0.6); ell(c, 0, 0, 4.5, 12, '#2fbf4a', 1.3); ell(c, 0, -4, 3.5, 6, '#e8322c', 0); ell(c, 0, -8, 2, 3, '#2f6fd8', 0); line(c, [0, -12, 0, 14], OL, 1); c.restore(); };
  ICON.jam = (c) => { rrect(c, -7, -5, 14, 15, 3, '#c41a4a', 1.5); rrect(c, -8, -10, 16, 6, 2, '#f3efe4', 1.3); line(c, [-8, -7, 8, -7], '#e05a8a', 1); rrect(c, -4, 0, 8, 5, 1, '#fff4d0', 0.9); };
  function bowl(c, soup) { c.beginPath(); c.moveTo(-11, -2); c.quadraticCurveTo(-10, 10, 0, 10); c.quadraticCurveTo(10, 10, 11, -2); c.closePath(); fs(c, '#f3efe4', 1.5); ell(c, 0, -2, 11, 3.5, soup, 1.3); }
  ICON.onion_soup = (c) => { bowl(c, '#d9a24a'); circ(c, -3, -2, 1.4, '#fff4c9', 0.6); circ(c, 3, -3, 1.2, '#fff4c9', 0.6); };
  ICON.stew = (c) => { bowl(c, '#a0c85a'); circ(c, 2, -2, 1.6, '#f4e3b5', 0.6); };
  ICON.omelette = (c) => { ell(c, 0, 3, 12, 5, '#f3efe4', 1.4); ell(c, 0, 0, 9, 4.5, '#ffd84a', 1.3); circ(c, -2, 0, 1.4, '#5a3a24', 0); circ(c, 3, -1, 1.2, '#5a3a24', 0); };
  ICON.baked_egg = (c) => { ell(c, 0, 3, 12, 6, '#5a5a5a', 1.4); ell(c, 0, 1, 9, 4.5, '#ec3b2a', 1.1); ell(c, -3, 0, 3, 2, '#fff', 0.8); circ(c, -3, 0, 1.2, '#ffc21a', 0); ell(c, 4, 1, 3, 2, '#fff', 0.8); circ(c, 4, 1, 1.2, '#ffc21a', 0); };
  ICON.fruit_salad = (c) => { bowl(c, '#ffe9b0'); circ(c, -4, -3, 2.2, '#ff8c1a', 0.8); circ(c, 0, -4, 2.2, '#ffd83a', 0.8); circ(c, 4, -3, 2.2, '#ffb627', 0.8); };
  ICON.corn_bread = (c) => { rrect(c, -10, -4, 20, 12, 3, '#e8b23a', 1.5); rrect(c, -10, -6, 20, 5, 2.5, '#f5cc5a', 1.3); line(c, [-3, -4, -3, 7], 'rgba(150,90,20,0.5)', 1); line(c, [4, -4, 4, 7], 'rgba(150,90,20,0.5)', 1); };
  ICON.colada = (c) => { poly(c, [-7, -10, 7, -10, 4, 6, -4, 6], '#fff8e6', 1.5); line(c, [0, 6, 0, 10], OL, 1.5); line(c, [-5, 10, 5, 10], OL, 1.8); ell(c, 6, -10, 3, 3, '#ffd23f', 1); line(c, [-3, -10, -6, -16], '#ff5a8a', 1.6); };
  ICON.lemonade = (c) => { rrect(c, -6, -10, 12, 20, 2, '#fff7a8', 1.5); ell(c, 5, -9, 4, 4, '#ffe14a', 1); line(c, [-2, -10, -4, -15], '#5ec8e8', 1.6); };
  ICON.pumpkin_pie = (c) => { poly(c, [-11, 4, 0, -9, 11, 4], '#f5c27a', 1.5); poly(c, [-9, 2, 0, -7, 9, 2], '#e8862a', 1); rrect(c, -11, 3, 22, 4, 2, '#d99a4a', 1.2); };
  ICON.ice_cream = (c) => { poly(c, [-6, -1, 6, -1, 0, 12], '#e8b06a', 1.4); line(c, [-3, 2, 2, 7], '#b07a3a', 0.8); circ(c, -3, -4, 5, '#fff4c9', 1.3); circ(c, 3, -5, 5, '#fff4c9', 1.3); circ(c, 0, -9, 4.5, '#fff8dc', 1.3); circ(c, 0, -14, 1.8, '#e8322c', 1); };
  ICON.choc_cake = (c) => { rrect(c, -10, -4, 20, 13, 2, '#6a3a1a', 1.5); rrect(c, -10, -7, 20, 5, 2, '#a85a2a', 1.3); line(c, [-10, 2, 10, 2], '#f3efe4', 1.5); circ(c, 0, -10, 2.4, '#e8322c', 1); };
  ICON.coin = (c) => { circ(c, 0, 0, 9, '#ffcc33', 1.5); circ(c, 0, 0, 6, '#ffdd66', 1); c.font = 'bold 9px Treatmill, sans-serif'; c.fillStyle = '#b07a10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 0.5); };
  ICON.pearl = (c) => { circ(c, 0, 0, 8.5, '#e6f4ff', 1.5); circ(c, -2.5, -3, 2.5, '#ffffff', 0); c.beginPath(); c.arc(0, 0, 6, 0.3, 1.8); fs(c, null, 1, '#a8c8e8'); };
  ICON.xp = (c) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4.5 : 10; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fs(c, '#ffd23f', 1.5); };
  ICON.shell = (c) => A.find(c, 'shell', 0);
  ICON.star = (c) => A.find(c, 'star', 0);

  // ---------- Render any sprite into a small canvas (for UI) ----------
  const iconCache = A.iconCache = new Map();
  A.iconCanvas = function (kind, id, size = 48) {
    const key = kind + ':' + id + ':' + size;
    if (iconCache.has(key)) return iconCache.get(key);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement('canvas');
    cv.width = cv.height = size * dpr;
    cv.style.width = cv.style.height = size + 'px';
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    c.translate(size / 2, size / 2);
    if (kind === 'res') { c.scale(size / 32, size / 32); A.icon(c, id); }
    else if (kind === 'crop') {
      c.scale(size / 52, size / 52); c.translate(0, 8);
      A.plot(c, 'plowed'); A.crop(c, id, 2, 0);
    } else if (kind === 'item' && A.SHOP_PIC && A.SHOP_PIC[id] && A.SHOP_PIC[id].complete && A.SHOP_PIC[id].naturalWidth) {
      const im = A.SHOP_PIC[id], k = size * 0.96 / Math.max(im.naturalWidth, im.naturalHeight);
      c.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
    } else if (kind === 'item') {
      const it = IP.ITEMS[id];
      let sc = size / 64, dy = 22;
      if (it.cat === 'tree') { sc = size / 92; dy = 34; }
      if (id === 'barn') { sc = size / 120; dy = 22; }
      if (id === 'lighthouse') { sc = size / 110; dy = 44; }
      if (id === 'pirate_ship') { sc = size / 110; dy = 30; }
      if (it.cat === 'animal') { sc = size / 44; dy = 12; }
      c.scale(sc, sc); c.translate(0, dy);
      A.drawItem(c, { id, v: 0, lvl: 1 }, 0, true);
    }
    iconCache.set(key, cv);
    return cv;
  };

  // Generic item drawer (no ground plot)
  A.drawItem = function (ctx, o, t, preview, extra) {
    const it = IP.ITEMS[o.id];
    if (!it) return;
    if (it.cat === 'tree') {
      const ready = preview ? true : extra && extra.ready;
      if (o.id === 'palm') { if (preview) A.palm(ctx, false, t, o.v || 0, false); else A.palm(ctx, ready, t, o.v || 0, extra && extra.grown); } // placing a new palm shows the young sapling
      else if (o.id === 'banana_tree') A.banana_tree(ctx, ready, t, o.v || 0);
      else if (o.id === 'papaya_tree') A.papaya_tree(ctx, ready, t, o.v || 0);
      else if (o.id === 'bamboo') A.bamboo(ctx, ready, t, o.v || 0);
      else A.fruitTree(ctx, o.id, ready, t, o.v || 0);
    } else if (it.cat === 'animal') {
      A.animal(ctx, o.id, t, 0, false, 1);
    } else if (o.id === 'barn') {
      A.barn(ctx, o.lvl || 1, t);
    } else if (o.id === 'pot') {
      A.pot(ctx, extra ? extra.state : 'idle', t);
    } else if (o.id === 'plot') {
      A.plot(ctx, 'plowed');
    } else if (D[o.id]) {
      ctx.save(); D[o.id](ctx, t); ctx.restore();
    }
  };
})(window.IP);
