// Cuts a crop sheet (4 paintings left to right on a transparent background) into sprites:
//   growing plant, ready-to-harvest plant, withered plant, and the crop's icon for the shop and inventory.
// Writes img/crop_<id>_grow.webp, crop_<id>_ready.webp, crop_<id>_dead.webp, crop_<id>_icon.webp
// Usage: node tools/split-crop.js References/bean_plant.png beans
const { execFileSync } = require('child_process');
const fs = require('fs');
const [SHEET, ID] = process.argv.slice(2);
if (!SHEET || !ID) { console.error('usage: node tools/split-crop.js <sheet.png> <cropId>'); process.exit(1); }
const [SW, SH] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
const A = (x, y) => d[(y * SW + x) * 4 + 3];
const SOLID = 120; // the painting itself; the sheet has faint coloured specks around it that we leave behind

// the four paintings: runs of columns that hold solid pixels
const runs = []; let on = false, s0 = 0;
for (let x = 0; x < SW; x++) {
  let n = 0; for (let y = 0; y < SH; y++) if (A(x, y) > SOLID) n++;
  if (n > 3 && !on) { s0 = x; on = true; } else if (n <= 3 && on) { runs.push([s0, x - 1]); on = false; }
}
if (on) runs.push([s0, SW - 1]);
// two paintings that touch: split the widest run at its emptiest column (away from its edges)
while (runs.length > 0 && runs.length < 4) {
  let wi = 0; runs.forEach(([a, b], i) => { if (b - a > runs[wi][1] - runs[wi][0]) wi = i; });
  const [a, b] = runs[wi], col = (x) => { let n = 0; for (let y = 0; y < SH; y++) if (A(x, y) > SOLID) n++; return n; };
  let best = a, bv = 1e9; for (let x = a + Math.round((b - a) * 0.25); x <= b - Math.round((b - a) * 0.25); x++) { const v = col(x); if (v < bv) { bv = v; best = x; } }
  runs.splice(wi, 1, [a, best], [best + 1, b]);
}
if (runs.length !== 4) { console.error('expected 4 paintings, found ' + runs.length, runs); process.exit(1); }

// the big solid pieces of a column range, then the soft edge around them (2 px) so antialiasing is kept
function cut([x0, x1]) {
  const w = x1 - x0 + 1, h = SH, lab = new Int32Array(w * h), sizes = [0];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (lab[j * w + i] || A(x0 + i, j) <= SOLID) continue;
    const id = sizes.length, st = [j * w + i]; let n = 0; lab[j * w + i] = id;
    while (st.length) {
      const k = st.pop(); n++; const ki = k % w, kj = (k / w) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = ki + di, b = kj + dj; if (a < 0 || b < 0 || a >= w || b >= h) continue;
        const q = b * w + a; if (!lab[q] && A(x0 + a, b) > SOLID) { lab[q] = id; st.push(q); }
      }
    }
    sizes.push(n);
  }
  const m = new Uint8Array(w * h);
  let bx0 = w, bx1 = 0, by0 = h, by1 = 0;
  for (let k = 0; k < w * h; k++) if (lab[k] && sizes[lab[k]] >= 400) { m[k] = 1; const i = k % w, j = (k / w) | 0; bx0 = Math.min(bx0, i); bx1 = Math.max(bx1, i); by0 = Math.min(by0, j); by1 = Math.max(by1, j); }
  const pad = 3; bx0 -= pad; by0 -= pad; bx1 += pad; by1 += pad;
  const ow = bx1 - bx0 + 1, oh = by1 - by0 + 1, buf = Buffer.alloc(ow * oh * 4);
  const near = (i, j) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < w && y < h && m[y * w + x]) return true; } return false; };
  for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
    const si = bx0 + i, sj = by0 + j; if (si < 0 || sj < 0 || si >= w || sj >= h) continue;
    const s = (sj * SW + x0 + si) * 4, t = (j * ow + i) * 4;
    if (m[sj * w + si]) { buf[t] = d[s]; buf[t + 1] = d[s + 1]; buf[t + 2] = d[s + 2]; buf[t + 3] = d[s + 3]; continue; }
    if (!near(si, sj)) continue;
    // edge pixel: keep its softness but take the colour of the nearest solid pixel, which removes the neon fringe
    let best = null, bd = 99;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = si + a, y = sj + b; if (x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] && a * a + b * b < bd) { bd = a * a + b * b; best = (y * SW + x0 + x) * 4; } }
    buf[t] = d[best]; buf[t + 1] = d[best + 1]; buf[t + 2] = d[best + 2]; buf[t + 3] = Math.min(d[s + 3], 200);
  }
  return { buf, w: ow, h: oh };
}
// the three plants keep their painted sizes relative to each other; the icon is sized on its own
const NAMES = ['grow', 'ready', 'dead', 'icon'], SCALE = (name, w) => (name === 'icon' ? `scale=96:-2` : `scale=${2 * Math.round(w * 0.18)}:-2`);
runs.forEach((r, n) => {
  const name = NAMES[n], { buf, w, h } = cut(r);
  const base = `img/crop_${ID}_${name}`;
  fs.writeFileSync(base + '.raw', buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', base + '.raw', '-vf', SCALE(name, w) + ':flags=lanczos', base + '.tmp.png']);
  fs.unlinkSync(base + '.raw');
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', base + '.tmp.png', '-o', base + '.webp']);
  fs.unlinkSync(base + '.tmp.png');
  console.log('wrote ' + base + '.webp', fs.statSync(base + '.webp').size);
});
