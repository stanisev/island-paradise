// Cuts the person's decor paintings into sprites (black background removed):
//  References/"fern_totem_flower1_flower2_campfire.png .png" → img/deco_fern, deco_totem, deco_anthurium, deco_orchid, deco_campfire (+ deco_flame)
//  References/wrecked_boat.png → img/deco_boat
// Usage: node tools/split-decor.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'deco-'));
const SHEET = 'References/fern_totem_flower1_flower2_campfire.png .png', SW = 2172, SH = 724;
const read = (f) => execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
function cropTo(rgb, W, H, [x0, x1, y0, y1], pad, name, keep) {
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, buf = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const si = ((y0 + y) * W + x0 + x) * 3, di = (y * w + x) * 3;
    const ok = !keep || keep(x0 + x, y0 + y);
    buf[di] = ok ? rgb[si] : 0; buf[di + 1] = ok ? rgb[si + 1] : 0; buf[di + 2] = ok ? rgb[si + 2] : 0;
  }
  const raw = path.join(tmp, name + '.raw'), png = path.join(tmp, name + '.png');
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', raw, png]);
  return { png, x0, y0, w, h };
}
const sheet = read(SHEET);
const SPR = { fern: [17, 436, 263, 528, 150], totem: [497, 860, 8, 690, 170], anthurium: [920, 1271, 270, 576, 140], orchid: [1331, 1692, 254, 608, 140], campfire: [1749, 2155, 319, 619, 170] };
for (const [name, [a, b, c, d, size]] of Object.entries(SPR)) {
  const r = cropTo(sheet, SW, SH, [a, b, c, d], 12, name);
  execFileSync('node', ['tools/cutout.js', r.png, 'img/deco_' + name, String(size)], { stdio: 'inherit' });
  console.log(name, 'crop', r.x0, r.y0, r.w, r.h);
}
// the campfire's flame on its own layer (bright yellow/orange pixels above the logs), same crop and scale as the campfire
{
  const [a, b, c, d, size] = SPR.campfire;
  const px = (x, y) => { const i = (y * SW + x) * 3; return [sheet[i], sheet[i + 1], sheet[i + 2]]; };
  const flame = (x, y) => { if (x < 1860 || x > 2060 || y > 545) return false; const [r, g, bl] = px(x, y); return r > 225 && g > 90 && bl < 150 && r - bl > 110; };
  const r = cropTo(sheet, SW, SH, [a, b, c, d], 12, 'flame', flame);
  execFileSync('node', ['tools/cutout.js', r.png, 'img/deco_flame', String(size)], { stdio: 'inherit' });
}
const boat = read('References/wrecked_boat.png');
const rb = cropTo(boat, 1568, 1003, [212, 1319, 86, 865], 14, 'boat');
execFileSync('node', ['tools/cutout.js', rb.png, 'img/deco_boat', '260'], { stdio: 'inherit' });
console.log('boat crop', rb.x0, rb.y0, rb.w, rb.h);
fs.rmSync(tmp, { recursive: true });
