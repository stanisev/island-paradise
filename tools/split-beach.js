// Cuts References/beach_assets_1.png (6 paintings on black) into sprites:
// img/deco_stump (axe in a log), deco_umbrella, deco_sunbed, deco_shell, deco_torch (+ deco_torch_flame), deco_daisies
// Usage: node tools/split-beach.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beach-'));
const SHEET = 'References/beach_assets_1.png', SW = 2172, SH = 724;
const sheet = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
function cropTo([x0, x1, y0, y1], pad, name, keep) {
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(SW - 1, x1 + pad); y1 = Math.min(SH - 1, y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, buf = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const si = ((y0 + y) * SW + x0 + x) * 3, di = (y * w + x) * 3, ok = !keep || keep(x0 + x, y0 + y);
    buf[di] = ok ? sheet[si] : 0; buf[di + 1] = ok ? sheet[si + 1] : 0; buf[di + 2] = ok ? sheet[si + 2] : 0;
  }
  const raw = path.join(tmp, name + '.raw'), png = path.join(tmp, name + '.png');
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', raw, png]);
  return { png, x0, y0, w, h };
}
// [x0, x1, y0, y1, output width]
const SPR = { stump: [46, 414, 198, 526, 170], umbrella: [457, 794, 180, 525, 170], sunbed: [829, 1244, 185, 535, 190], shell: [1311, 1519, 293, 469, 110], torch: [1647, 1765, 165, 530, 80], daisies: [1888, 2099, 313, 478, 110] };
for (const [name, [a, b, c, d, size]] of Object.entries(SPR)) {
  const r = cropTo([a, b, c, d], 10, name);
  execFileSync('node', ['tools/cutout.js', r.png, 'img/deco_' + name, String(size)], { stdio: 'inherit' });
  console.log(name, 'crop', r.x0, r.y0, r.w, r.h);
}
// the torch flame on its own layer (bright yellow/orange pixels above the cup), same crop and scale as the torch
{
  const [a, b, c, d, size] = SPR.torch;
  const px = (x, y) => { const i = (y * SW + x) * 3; return [sheet[i], sheet[i + 1], sheet[i + 2]]; };
  const flame = (x, y) => { if (y > 258) return false; const [r, g, bl] = px(x, y); return r > 200 && bl < 140 && r - bl > 100; };
  const r = cropTo([a, b, c, d], 10, 'torch_flame', flame);
  execFileSync('node', ['tools/cutout.js', r.png, 'img/deco_torch_flame', String(size)], { stdio: 'inherit' });
}
fs.rmSync(tmp, { recursive: true });
