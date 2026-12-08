// Cuts References/nav-bar.png (the top bar painted on a black band inside white) into
// img/nav_bar.webp (the whole bar, background removed) and img/icon_ducat.webp (the green D coin).
// Usage: node tools/split-navbar.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const inp = 'References/nav-bar.png', W = 2172, Y0 = 293, Y1 = 430;
const BX0 = 36, BX1 = 2135, BY0 = 286, BY1 = 437; // crop of the bar, in source pixels
const rgb = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nav-'));
const crop = (x0, y0, x1, y1, name, blackOut) => {
  const w = x1 - x0 + 1, h = y1 - y0 + 1, buf = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sy = y0 + y, si = (sy * W + x0 + x) * 3, di = (y * w + x) * 3;
    let r = rgb[si], g = rgb[si + 1], b = rgb[si + 2];
    if (blackOut) {
      const grey = Math.max(r, g, b) - Math.min(r, g, b) < 25;
      if ((sy < Y0 || sy > Y1) && Math.min(r, g, b) > 200) r = g = b = 0; // white outside the band
      else if ((sy < Y0 + 3 || sy > Y1 - 3) && grey) r = g = b = 0;      // the band's soft border
    }
    buf[di] = r; buf[di + 1] = g; buf[di + 2] = b;
  }
  const raw = path.join(tmp, name + '.raw'), png = path.join(tmp, name + '.png');
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', raw, png]);
  return png;
};
execFileSync('node', ['tools/cutout.js', crop(BX0, BY0, BX1, BY1, 'bar', true), 'img/nav_bar', '1260'], { stdio: 'inherit' });
// the Ducat coin: a square around it, used with a round mask in CSS
const coin = crop(1810, 316, 1896, 402, 'ducat', false);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', coin, '-vf', 'scale=64:64:flags=lanczos', path.join(tmp, 'ducat64.png')]);
execFileSync('cwebp', ['-quiet', '-q', '92', path.join(tmp, 'ducat64.png'), '-o', 'img/icon_ducat.webp']);
console.log('wrote img/icon_ducat.webp');
// the level star as its own layer (so the XP fill can slide in underneath it):
// flood-fill the yellow star from its centre, then grow into its dark outline
{
  const SX0 = 826, SY0 = 292, SX1 = 970, SY1 = 428, w = SX1 - SX0 + 1, h = SY1 - SY0 + 1;
  const px = (x, y) => { const i = ((SY0 + y) * W + SX0 + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const yellow = (x, y) => { const [r, g, b] = px(x, y); return r > 170 && g > 120 && b < 90 && r - g < 85; };
  const m = new Uint8Array(w * h), st = [[897 - SX0, 365 - SY0]];
  while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= w || y >= h || m[y * w + x] || !yellow(x, y)) continue; m[y * w + x] = 1; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  // grow 7 px into dark outline pixels, 2 px into anything (anti-aliasing)
  const grow = (n, test) => { for (let k = 0; k < n; k++) { const add = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (m[y * w + x]) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]; }) && test(x, y)) add.push(y * w + x); } add.forEach((i) => (m[i] = 1)); } };
  grow(7, (x, y) => Math.max(...px(x, y)) < 130 || yellow(x, y));
  grow(1, () => true);
  // fill holes (light highlights inside the star): anything not reachable from the border is star
  { const out = new Uint8Array(w * h), q = []; for (let x = 0; x < w; x++) q.push([x, 0], [x, h - 1]); for (let y = 0; y < h; y++) q.push([0, y], [w - 1, y]);
    while (q.length) { const [x, y] = q.pop(); if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x; if (out[i] || m[i]) continue; out[i] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    for (let i = 0; i < w * h; i++) if (!out[i]) m[i] = 1; }
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = px(x, y), i = (y * w + x) * 4; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = m[y * w + x] ? 255 : 0; }
  const raw = path.join(tmp, 'star.raw'), png = path.join(tmp, 'star.png');
  fs.writeFileSync(raw, buf);
  // same scale as the bar (1260 / 2100)
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', raw, '-vf', `scale=${Math.round(w * 0.6)}:-2:flags=lanczos`, png]);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', png, '-o', 'img/nav_star.webp']);
  console.log('wrote img/nav_star.webp');
}
fs.rmSync(tmp, { recursive: true });
