// Splits References/tool-bar.png (8 buttons on a black band) into separate cutout sprites.
// Usage: node tools/split-toolbar.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const inp = 'References/tool-bar.png', W = 2172, H = 724, Y0 = 242, Y1 = 502;
const NAMES = ['select', 'plow', 'move', 'remove', 'shop', 'inv', 'look', 'barn'];
const SEGS = [[17, 269], [283, 533], [549, 803], [817, 1070], [1086, 1338], [1352, 1605], [1620, 1874], [1890, 2145]];
const rgb = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
const tmpDir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'tb-'));
SEGS.forEach(([a, b], n) => {
  const x0 = a - 8, x1 = b + 8, y0 = Y0 - 8, y1 = Y1 + 1, w = x1 - x0 + 1, h = y1 - y0 + 1;
  const buf = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sy = y0 + y, sx = x0 + x, si = (sy * W + sx) * 3, di = (y * w + x) * 3;
    let r = rgb[si], g = rgb[si + 1], bl = rgb[si + 2];
    // the band's outside is white: turn near-white pixels outside the band black so the cutout removes them
    const nearEdge = sy < Y0 + 3 || sy > Y1 - 3, grey = Math.max(r, g, bl) - Math.min(r, g, bl) < 25;
    if ((sy < Y0 || sy > Y1) && Math.min(r, g, bl) > 215) r = g = bl = 0;
    else if (nearEdge && grey && !(sy >= Y0 && sy <= Y1 && Math.min(r, g, bl) > 200)) r = g = bl = 0; // the band's soft grey border line
    buf[di] = r; buf[di + 1] = g; buf[di + 2] = bl;
  }
  const raw = path.join(tmpDir, n + '.raw'), png = path.join(tmpDir, NAMES[n] + '.png');
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', raw, png]);
  execFileSync('node', ['tools/cutout.js', png, 'img/tool_' + NAMES[n], '128'], { stdio: 'inherit' });
});
fs.rmSync(tmpDir, { recursive: true });
