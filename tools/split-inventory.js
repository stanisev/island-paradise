// Cuts References/inventory_assets_v2.png (8 paintings on a transparent background) into UI sprites:
// img/ui_chest, ui_sun (+ ui_sun_face and ui_sun_rays for the spinning loader), ui_x, ui_tiki, ui_hand, ui_yes, ui_no
// Usage: node tools/split-inventory.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const SHEET = 'References/inventory_assets_v2.png', SW = 2172, SH = 724;
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
const A = (x, y) => d[(y * SW + x) * 4 + 3];
// connected pieces (alpha > 24) inside a box
function pieces([x0, x1, y0, y1]) {
  const w = x1 - x0 + 1, h = y1 - y0 + 1, lab = new Int32Array(w * h), out = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (lab[j * w + i] || A(x0 + i, y0 + j) <= 24) continue;
    const id = out.length + 1, st = [j * w + i], px = []; lab[j * w + i] = id;
    while (st.length) {
      const k = st.pop(); px.push(k); const ki = k % w, kj = (k / w) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = ki + di, b = kj + dj; if (a < 0 || b < 0 || a >= w || b >= h) continue;
        const q = b * w + a; if (!lab[q] && A(x0 + a, y0 + b) > 24) { lab[q] = id; st.push(q); }
      }
    }
    out.push({ id, n: px.length, px });
  }
  return { w, h, x0, y0, lab, out };
}
// write a sprite from the chosen pieces of a box (soft alpha edges grown by 2 px so antialiasing is kept)
function save(name, P, keepIds, size, square) {
  const keep = new Set(keepIds);
  let bx0 = P.w, bx1 = 0, by0 = P.h, by1 = 0;
  const m = new Uint8Array(P.w * P.h);
  for (const p of P.out) if (keep.has(p.id)) for (const k of p.px) { m[k] = 1; const i = k % P.w, j = (k / P.w) | 0; bx0 = Math.min(bx0, i); bx1 = Math.max(bx1, i); by0 = Math.min(by0, j); by1 = Math.max(by1, j); }
  if (square) { bx0 = square[0] - P.x0; bx1 = square[1] - P.x0; by0 = square[2] - P.y0; by1 = square[3] - P.y0; }
  const pad = 4; bx0 -= pad; by0 -= pad; bx1 += pad; by1 += pad;
  const w = bx1 - bx0 + 1, h = by1 - by0 + 1, buf = Buffer.alloc(w * h * 4);
  const near = (i, j) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < P.w && y < P.h && m[y * P.w + x]) return true; } return false; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const si = bx0 + i, sj = by0 + j; if (si < 0 || sj < 0 || si >= P.w || sj >= P.h || !near(si, sj)) continue;
    // a pixel next to a piece we dropped stays out
    const l = P.lab[sj * P.w + si]; if (l && !keep.has(l)) continue;
    const s = ((P.y0 + sj) * SW + P.x0 + si) * 4, t = (j * w + i) * 4;
    buf[t] = d[s]; buf[t + 1] = d[s + 1]; buf[t + 2] = d[s + 2]; buf[t + 3] = d[s + 3];
  }
  const raw = 'img/ui_' + name + '.raw', tmp = 'img/ui_' + name + '.tmp.png';
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', raw, '-vf', `scale=${size}:-2:flags=lanczos`, tmp]);
  fs.unlinkSync(raw);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', tmp, '-o', 'img/ui_' + name + '.webp']);
  fs.unlinkSync(tmp);
  console.log('wrote img/ui_' + name + '.webp', fs.statSync('img/ui_' + name + '.webp').size);
}
const big = (P, min = 300) => P.out.filter((p) => p.n >= min).map((p) => p.id);
const BOX = { chest: [20, 357, 236, 560], sun: [357, 662, 206, 545], x: [662, 862, 290, 492], tiki: [862, 1288, 110, 577], hand: [1288, 1548, 282, 526], yes: [1552, 1844, 260, 548], no: [1856, 2156, 258, 550] };
const SIZE = { chest: 220, sun: 220, x: 110, tiki: 280, hand: 140, yes: 160, no: 160 };
for (const [name, box] of Object.entries(BOX)) {
  const P = pieces(box);
  // keep the main painting: the biggest piece and anything sizeable that sits within its box
  const ids = big(P);
  save(name, P, ids, SIZE[name]);
  if (name === 'sun') {
    // the face is the biggest piece; the rays are the rest. Both layers share one square crop centred on the face
    const face = P.out.reduce((a, b) => (b.n > a.n ? b : a));
    let sx = 0, sy = 0; for (const k of face.px) { sx += k % P.w; sy += (k / P.w) | 0; }
    const cx = P.x0 + sx / face.n, cy = P.y0 + sy / face.n;
    let r = 0; for (const p of P.out) if (ids.includes(p.id)) for (const k of p.px) r = Math.max(r, Math.hypot(P.x0 + k % P.w - cx, P.y0 + ((k / P.w) | 0) - cy));
    const sq = [Math.round(cx - r), Math.round(cx + r), Math.round(cy - r), Math.round(cy + r)];
    console.log('sun centre', cx.toFixed(1), cy.toFixed(1), 'radius', r.toFixed(1));
    // some rays touch the face, so split by distance: the face disc ends where the ring stops being fully painted
    let RF = 20;
    for (let rr = 20; rr < r; rr++) {
      let hit = 0; const N = 360;
      for (let a = 0; a < N; a++) { const x = Math.round(cx + Math.cos(a / N * 2 * Math.PI) * rr), y = Math.round(cy + Math.sin(a / N * 2 * Math.PI) * rr); if (A(x, y) > 128) hit++; }
      if (hit / N < 0.97) { RF = rr; break; }
    }
    console.log('face radius', RF);
    const sub = (fn) => { const Q = { ...P, lab: new Int32Array(P.lab), out: [{ id: 1, n: 0, px: [] }] };
      for (let k = 0; k < P.w * P.h; k++) { if (!P.lab[k] || !ids.includes(P.lab[k])) { Q.lab[k] = P.lab[k] ? 2 : 0; continue; } const dd = Math.hypot(P.x0 + k % P.w - cx, P.y0 + ((k / P.w) | 0) - cy); if (fn(dd)) { Q.lab[k] = 1; Q.out[0].px.push(k); } else Q.lab[k] = 2; }
      Q.out[0].n = Q.out[0].px.length; return Q; };
    save('sun_face', sub((dd) => dd <= RF + 1), [1], 220, sq);
    save('sun_rays', sub((dd) => dd > RF - 6), [1], 220, sq); // reaches under the face so the joint never shows
  }
}
