// Trims References/seed_bag.png to its painting and writes img/ui_seedbag.webp (the planting cursor's bag).
// Prints where the blank label sits inside the trimmed picture (as fractions) for the CSS.
// Usage: node tools/seed-bag.js
const { execFileSync } = require('child_process');
const SHEET = 'References/seed_bag.png';
const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
let x0 = W, x1 = 0, y0 = H, y1 = 0, lx0 = W, lx1 = 0, ly0 = H, ly1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4; if (d[i + 3] < 100) continue;
  x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  if (d[i] > 225 && d[i + 1] > 215 && d[i + 2] > 195) { lx0 = Math.min(lx0, x); lx1 = Math.max(lx1, x); ly0 = Math.min(ly0, y); ly1 = Math.max(ly1, y); } // the cream label
}
const pad = 6; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
const w = x1 - x0 + 1, h = y1 - y0 + 1;
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', SHEET, '-vf', `crop=${w}:${h}:${x0}:${y0},scale=160:-2:flags=lanczos`, 'img/ui_seedbag.tmp.png']);
execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', 'img/ui_seedbag.tmp.png', '-o', 'img/ui_seedbag.webp']);
require('fs').unlinkSync('img/ui_seedbag.tmp.png');
const f = (v) => (v * 100).toFixed(1) + '%';
console.log('wrote img/ui_seedbag.webp; label left', f((lx0 - x0) / w), 'top', f((ly0 - y0) / h), 'width', f((lx1 - lx0) / w), 'height', f((ly1 - ly0) / h), 'aspect', (w / h).toFixed(3));
