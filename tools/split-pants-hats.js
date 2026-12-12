// Cuts the person's pants and hats sheet (References/pants-hats-1.png): 10 pants for him, 10 for her, then
// 6 hats for both. If the sheet comes painted on solid black, the background is flooded away from the edges first.
// Writes img/av_pants_m1..10, av_pants_f1..10, av_hat_1..6 at the islander's part scale and prints their boxes.
const { execFileSync } = require('child_process');
const fs = require('fs');
const SHEET = 'References/pants-hats-1.png', SCALE = 0.6, PAD = 3;
const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
const dark = (k) => Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) <= 16;
// flood the black background in from the border
let opaque = true; for (let k = 3; k < d.length; k += 4) if (d[k] < 250) { opaque = false; break; }
const bg = new Uint8Array(W * H), st = [];
if (opaque) for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
while (st.length) { const k = st.pop(); if (bg[k] || !dark(k)) continue; bg[k] = 1; const x = k % W, y = (k / W) | 0; if (x > 0) st.push(k - 1); if (x < W - 1) st.push(k + 1); if (y > 0) st.push(k - W); if (y < H - 1) st.push(k + W); }
if (opaque) for (let k = 0; k < W * H; k++) {
  if (bg[k]) { d[k * 4 + 3] = 0; continue; }
  const x = k % W, y = (k / W) | 0; // soften the rim: pixels touching the background are half see-through
  if ((x > 0 && bg[k - 1]) || (x < W - 1 && bg[k + 1]) || (y > 0 && bg[k - W]) || (y < H - 1 && bg[k + W])) d[k * 4 + 3] = 150;
}
// the pieces, in reading order
const lab = new Uint8Array(W * H), boxes = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const k = y * W + x; if (lab[k] || d[k * 4 + 3] <= 120) continue;
  const q = [k]; lab[k] = 1; let n = 0, x0 = x, x1 = x, y0 = y, y1 = y;
  while (q.length) { const p = q.pop(); n++; const px = p % W, py = (p / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    for (const r of [p - 1, p + 1, p - W, p + W]) if (r >= 0 && r < W * H && !lab[r] && d[r * 4 + 3] > 120 && Math.abs((r % W) - px) <= 1) { lab[r] = 1; q.push(r); } }
  if (n > 1500) boxes.push([x0, y0, x1, y1]);
}
boxes.sort((a, b) => a[1] - b[1]);
const rows = [], sizes = [5, 5, 5, 5, 6]; let i = 0;
for (const n of sizes) { rows.push(boxes.slice(i, i + n).sort((a, b) => a[0] - b[0])); i += n; }
const list = rows.flat();
if (boxes.length !== 26) { console.error('expected 26 pieces, found ' + boxes.length); process.exit(1); }
const raw = 'pants-hats.raw'; fs.writeFileSync(raw, d);
list.forEach(([x0, y0, x1, y1], j) => {
  const name = j < 10 ? 'av_pants_m' + (j + 1) : j < 20 ? 'av_pants_f' + (j - 9) : 'av_hat_' + (j - 19);
  const bx = x0 - PAD, by = y0 - PAD, bw = x1 - x0 + 1 + 2 * PAD, bh = y1 - y0 + 1 + 2 * PAD;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', raw, '-vf', `crop=${bw}:${bh}:${bx}:${by},scale=${Math.round(bw * SCALE)}:${Math.round(bh * SCALE)}:flags=lanczos`, `${name}.tmp.png`]);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', `${name}.tmp.png`, '-o', `img/${name}.webp`]); fs.unlinkSync(`${name}.tmp.png`);
  console.log(`${name}: [${bx}, ${by}, ${bw}, ${bh}],`);
});
fs.unlinkSync(raw);
