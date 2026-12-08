// Removes a black background from a painted sprite by flood-filling from the borders
// (so black details inside the drawing, like eyes, stay opaque), with soft edges.
// Usage: node tools/cutout.js in.png out_prefix size [--split-feet]
// Needs ffmpeg and cwebp on PATH. Writes out_prefix.webp (and out_prefix_feet.webp with --split-feet).
const { execFileSync } = require('child_process');
const fs = require('fs');
const [inp, outp, sizeArg, flag, legSpec] = process.argv.slice(2);
// --split-legs '{"ymin":820,"keep":[[cx,cy,rx,ry],...]}': pixels below ymin that are outside every keep-ellipse go to out_prefix_legs
const size = +sizeArg || 320;
const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', inp]).toString().trim().split(',');
const W = +probe[0], H = +probe[1];
const rgb = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
const N = W * H, bg = new Uint8Array(N), mx = new Uint8Array(N);
for (let i = 0; i < N; i++) mx[i] = Math.max(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]);
const TH = 40, stack = [];
const push = (i) => { if (!bg[i] && mx[i] < TH) { bg[i] = 1; stack.push(i); } };
for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
while (stack.length) {
  const i = stack.pop(), x = i % W, y = (i / W) | 0;
  if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (y > 0) push(i - W); if (y < H - 1) push(i + W);
}
const LEGS = flag === '--split-legs' ? JSON.parse(legSpec) : null;
const out = Buffer.alloc(N * 4), feet = flag === '--split-feet' || LEGS ? Buffer.alloc(N * 4) : null;
for (let i = 0; i < N; i++) {
  let r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2], a = 255;
  if (bg[i]) a = 0;
  else {
    const x = i % W, y = (i / W) | 0;
    let edge = false;
    for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && bg[yy * W + xx]) { edge = true; break; } }
    if (edge) { a = Math.min(255, Math.round(mx[i] / 150 * 255)); if (a > 0 && a < 255) { const k = 255 / a; r = Math.min(255, r * k); g = Math.min(255, g * k); b = Math.min(255, b * k); } }
  }
  let dst = out;
  if (feet && !LEGS && (i / W | 0) > H * 0.79 && r > 70 && b < r * 0.55) dst = feet;
  if (LEGS) { const x = i % W, y = (i / W) | 0; if (y > LEGS.ymin && (!LEGS.cols || LEGS.cols.some(([a, b]) => x >= a && x <= b)) && !LEGS.keep.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1)) dst = feet; }
  dst[i * 4] = r; dst[i * 4 + 1] = g; dst[i * 4 + 2] = b; dst[i * 4 + 3] = a;
}
// legs: extend each leg upward (hidden under the body) so it can swing without showing a cut
if (LEGS && LEGS.extend) {
  for (let x = 0; x < W; x++) {
    let y0 = -1; for (let y = 0; y < H; y++) if (feet[(y * W + x) * 4 + 3] > 200) { y0 = y; break; }
    if (y0 < 0) continue;
    const k = (y0 * W + x) * 4;
    for (let y = Math.max(0, y0 - LEGS.extend); y < y0; y++) { const j = (y * W + x) * 4; feet[j] = feet[k]; feet[j + 1] = feet[k + 1]; feet[j + 2] = feet[k + 2]; feet[j + 3] = 255; }
  }
}
const save = (buf, name) => {
  const tmp = name + '.tmp.png', raw = name + '.tmp.raw';
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', raw, '-vf', `scale=${size}:-2:flags=lanczos`, tmp]);
  fs.unlinkSync(raw);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', tmp, '-o', name + '.webp']);
  fs.unlinkSync(tmp);
  console.log('wrote', name + '.webp', fs.statSync(name + '.webp').size, 'bytes');
};
save(out, outp);
if (feet) save(feet, outp + (LEGS ? '_legs' : '_feet'));
