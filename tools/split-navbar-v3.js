// Cuts References/nav-bar-v3.png (transparent) into img/nav_bar.webp and img/nav_star.webp.
// The slot positions in css/style.css (.topbar.navimg ...) are measured from this sheet.
// Usage: node tools/split-navbar-v3.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const inp = 'References/nav-bar-v3.png', W = 2172, H = 724;
const BX0 = 0, BX1 = 2170, BY0 = 297, BY1 = 424;
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
// the painted bar has a bit of green XP at the start of the slot, peeking out from the star: paint it orange
// (the game draws its own fill there). Green and its dark-green shading are swapped for the slot's orange.
for (let y = 326; y <= 400; y++) for (let x = 900; x <= 1000; x++) {
  const i = (y * W + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
  if (g > 90 && g > r + 15 && g > b + 15) { const j = (y * W + 1100) * 4; d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2]; }
}
// stretch the XP slot XP_ADD px into the cream gap before the coin: shift its right cap, then repeat a middle column
{ const XP_ADD = 70, CAP0 = 1290, CAP1 = 1390, MID = 1250, src = Buffer.from(d);
  const cp = (sx, dx) => { for (let y = BY0; y <= BY1; y++) src.copy(d, (y * W + dx) * 4, (y * W + sx) * 4, (y * W + sx) * 4 + 4); };
  for (let x = CAP0; x <= CAP1; x++) cp(x, x + XP_ADD);
  for (let x = CAP0; x < CAP0 + XP_ADD; x++) cp(MID, x); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nav3-'));
const raw = path.join(tmp, 'bar.raw'), png = path.join(tmp, 'bar.png');
fs.writeFileSync(raw, d);
const w = BX1 - BX0 + 1, h = BY1 - BY0 + 1;
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', raw, '-vf', `crop=${w}:${h}:${BX0}:${BY0},scale=1260:-2:flags=lanczos`, png]);
execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', png, '-o', 'img/nav_bar.webp']);
console.log('wrote img/nav_bar.webp');
// the level star as its own layer, so the XP fill slides in underneath it
{
  const SX0 = 822, SY0 = 298, SX1 = 958, SY1 = 424, sw = SX1 - SX0 + 1, sh = SY1 - SY0 + 1;
  const px = (x, y) => { const i = ((SY0 + y) * W + SX0 + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  const yellow = (x, y) => { const [r, g, b] = px(x, y); return r > 170 && g > 120 && b < 90 && r - g < 85; };
  const m = new Uint8Array(sw * sh), st = [[890 - SX0, 365 - SY0]];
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
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${sw}x${sh}`, '-i', sraw, '-vf', `scale=${Math.round(sw * 1260 / 2171)}:-2:flags=lanczos`, spng]);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', spng, '-o', 'img/nav_star.webp']);
  console.log('wrote img/nav_star.webp');
}
fs.rmSync(tmp, { recursive: true });
