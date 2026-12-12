// Cuts the person's shirt sheet (References/shirts-1.png: first 10 for him, last 10 for her) into
// img/av_shirt_m1..m10 and av_shirt_f1..f10, at the same scale as the islander parts (tools/split-avatar.js).
// Prints each shirt's box on the sheet for js/avatar.js.
const { execFileSync } = require('child_process');
const fs = require('fs');
const SHEET = 'References/shirts-1.png', SCALE = 0.6, PAD = 3;
const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
// trace the big painted pieces
const lab = new Int32Array(W * H), boxes = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const k = y * W + x; if (lab[k] || d[k * 4 + 3] <= 120) continue;
  const st = [k]; lab[k] = 1; let n = 0, x0 = x, x1 = x, y0 = y, y1 = y;
  while (st.length) { const q = st.pop(); n++; const qx = q % W, qy = (q / W) | 0; if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + a, ny = qy + b; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const r = ny * W + nx; if (!lab[r] && d[r * 4 + 3] > 120) { lab[r] = 1; st.push(r); } } }
  if (n > 2000) boxes.push([x0, y0, x1, y1]);
}
// reading order: four rows of five
boxes.sort((a, b) => a[1] - b[1]);
const rows = []; for (let i = 0; i < boxes.length; i += 5) rows.push(boxes.slice(i, i + 5).sort((a, b) => a[0] - b[0]));
const list = rows.flat();
if (list.length !== 20) { console.error('expected 20 shirts, found ' + list.length); process.exit(1); }
list.forEach(([x0, y0, x1, y1], i) => {
  const name = i < 10 ? 'av_shirt_m' + (i + 1) : 'av_shirt_f' + (i - 9);
  const bx = x0 - PAD, by = y0 - PAD, bw = x1 - x0 + 1 + 2 * PAD, bh = y1 - y0 + 1 + 2 * PAD;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', SHEET, '-vf', `crop=${bw}:${bh}:${bx}:${by},scale=${Math.round(bw * SCALE)}:${Math.round(bh * SCALE)}:flags=lanczos`, `${name}.tmp.png`]);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', `${name}.tmp.png`, '-o', `img/${name}.webp`]); fs.unlinkSync(`${name}.tmp.png`);
  console.log(`${name}: [${bx}, ${by}, ${bw}, ${bh}],`);
});
