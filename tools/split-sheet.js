// Cuts a sheet of paintings laid out left to right on a transparent background into one sprite each,
// cleaning the neon specks around them. All sprites share one scale so their sizes stay relative.
// Writes img/<name>.webp for each name, in order, and prints each sprite's ground point (bottom centre).
// Usage: node tools/split-sheet.js References/flowers-v2.png deco_bird_paradise,deco_sunflower,deco_marigolds,deco_rose_pot
const { execFileSync } = require('child_process');
const fs = require('fs');
const [SHEET, LIST, SC] = process.argv.slice(2); const SCALE = +SC || 0.18; // optional 3rd argument: output scale
if (!SHEET || !LIST) { console.error('usage: node tools/split-sheet.js <sheet.png> name1,name2,...'); process.exit(1); }
const NAMES = LIST.split(',');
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
if (runs.length !== NAMES.length) { console.error('expected ' + NAMES.length + ' paintings, found ' + runs.length, runs); process.exit(1); }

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
runs.forEach((r, n) => {
  const name = NAMES[n], { buf, w, h } = cut(r);
  const base = 'img/' + name, ow = 2 * Math.round(w * SCALE / 2);
  // ground point: centre of the lowest solid row, in output pixels
  let gy = h - 1; while (gy > 0) { let any = false; for (let i = 0; i < w; i++) if (buf[(gy * w + i) * 4 + 3] > 200) { any = true; break; } if (any) break; gy--; }
  let x0 = w, x1 = 0; for (let j = Math.max(0, gy - 6); j <= gy; j++) for (let i = 0; i < w; i++) if (buf[(j * w + i) * 4 + 3] > 200) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); }
  fs.writeFileSync(base + '.raw', buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', base + '.raw', '-vf', `scale=${ow}:-2:flags=lanczos`, base + '.tmp.png']);
  fs.unlinkSync(base + '.raw');
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', base + '.tmp.png', '-o', base + '.webp']);
  fs.unlinkSync(base + '.tmp.png');
  const k = ow / w;
  console.log(`wrote ${base}.webp ${ow}x${Math.round(h * k)} ground (${((x0 + x1) / 2 * k).toFixed(1)}, ${(gy * k).toFixed(1)})`);
});
