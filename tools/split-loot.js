// Cuts References/ocean_loot_1.png (6 paintings on a transparent background) into sprites:
// img/loot_fin (the shark fin in the sea), loot_shipbottle, loot_bottle, loot_gem, loot_boot, loot_can
// Usage: node tools/split-loot.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const SHEET = 'References/ocean_loot_1.png', SW = 2172, SH = 724;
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
  const raw = 'img/loot_' + name + '.raw', tmp = 'img/loot_' + name + '.tmp.png';
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', raw, '-vf', `scale=${size}:-2:flags=lanczos`, tmp]);
  fs.unlinkSync(raw);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', tmp, '-o', 'img/loot_' + name + '.webp']);
  fs.unlinkSync(tmp);
  console.log('wrote img/loot_' + name + '.webp', fs.statSync('img/loot_' + name + '.webp').size);
}
const BOX = { fin: [33, 311, 236, 514], shipbottle: [344, 746, 178, 535], bottle: [802, 1037, 227, 518], gem: [1100, 1365, 255, 507], boot: [1420, 1742, 289, 518], can: [1781, 2136, 255, 513] };
const SIZE = { fin: 120, shipbottle: 130, bottle: 90, gem: 100, boot: 110, can: 120 };
for (const [name, box] of Object.entries(BOX)) {
  const P = pieces(box);
  save(name, P, P.out.filter((p) => p.n >= 300).map((p) => p.id), SIZE[name]);
}
