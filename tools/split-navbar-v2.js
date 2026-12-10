// Cuts References/nav-bar-v2.png (transparent) into img/nav_bar.webp and img/nav_star.webp, and widens the
// coins slot so millions fit: the coin moves SHIFT px to the left over the cream band and the dark slot is
// stretched to meet it. Same crop and scale as tools/split-navbar.js, so the CSS slot positions still apply.
// Usage: node tools/split-navbar-v2.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const inp = 'References/nav-bar-v2.png', W = 2172, H = 724;
const BX0 = 36, BX1 = 2135, BY0 = 286, BY1 = 437;
const SHIFT = 80, COIN0 = 1500, COIN1 = 1605, SLOT_COL = 1700, Y0 = 286, Y1 = 437;
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
const src = Buffer.from(d);
const cp = (sx, dx) => { for (let y = Y0; y <= Y1; y++) src.copy(d, (y * W + dx) * 4, (y * W + sx) * 4, (y * W + sx) * 4 + 4); };
for (let x = COIN0; x <= COIN1; x++) cp(x, x - SHIFT);               // the coin, moved left
for (let x = COIN1 - SHIFT + 1; x <= COIN1; x++) cp(SLOT_COL, x);   // the slot, stretched under where it was
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nav2-'));
const raw = path.join(tmp, 'bar.raw'), png = path.join(tmp, 'bar.png');
fs.writeFileSync(raw, d);
const w = BX1 - BX0 + 1, h = BY1 - BY0 + 1;
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', raw, '-vf', `crop=${w}:${h}:${BX0}:${BY0},scale=1260:-2:flags=lanczos`, png]);
execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', png, '-o', 'img/nav_bar.webp']);
console.log('wrote img/nav_bar.webp');
// the level star as its own layer, so the XP fill slides in underneath it
{
  const SX0 = 826, SY0 = 292, SX1 = 970, SY1 = 428, sw = SX1 - SX0 + 1, sh = SY1 - SY0 + 1;
  const px = (x, y) => { const i = ((SY0 + y) * W + SX0 + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  const yellow = (x, y) => { const [r, g, b] = px(x, y); return r > 170 && g > 120 && b < 90 && r - g < 85; };
  const m = new Uint8Array(sw * sh), st = [[897 - SX0, 365 - SY0]];
  while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= sw || y >= sh || m[y * sw + x] || !yellow(x, y)) continue; m[y * sw + x] = 1; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  const grow = (n, test) => { for (let k = 0; k < n; k++) { const add = []; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { if (m[y * sw + x]) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < sw && yy < sh && m[yy * sw + xx]; }) && test(x, y)) add.push(y * sw + x); } add.forEach((i) => (m[i] = 1)); } };
  grow(7, (x, y) => { const [r, g, b, a] = px(x, y); return a > 40 && (Math.max(r, g, b) < 130 || yellow(x, y)); });
  grow(1, (x, y) => px(x, y)[3] > 40);
  { const out = new Uint8Array(sw * sh), q = []; for (let x = 0; x < sw; x++) q.push([x, 0], [x, sh - 1]); for (let y = 0; y < sh; y++) q.push([0, y], [sw - 1, y]);
    while (q.length) { const [x, y] = q.pop(); if (x < 0 || y < 0 || x >= sw || y >= sh) continue; const i = y * sw + x; if (out[i] || m[i]) continue; out[i] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    for (let i = 0; i < sw * sh; i++) if (!out[i]) m[i] = 1; }
  const buf = Buffer.alloc(sw * sh * 4);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const [r, g, b, a] = px(x, y), i = (y * sw + x) * 4; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = m[y * sw + x] ? a : 0; }
  const sraw = path.join(tmp, 'star.raw'), spng = path.join(tmp, 'star.png');
  fs.writeFileSync(sraw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${sw}x${sh}`, '-i', sraw, '-vf', `scale=${Math.round(sw * 0.6)}:-2:flags=lanczos`, spng]);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', spng, '-o', 'img/nav_star.webp']);
  console.log('wrote img/nav_star.webp');
}
fs.rmSync(tmp, { recursive: true });
