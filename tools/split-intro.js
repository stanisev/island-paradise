// Cuts the person's intro paintings into the layers the intro animates:
//   References/intro-design-1.png -> img/intro_logo.webp (the title)
//   References/intro-design-2.png -> img/intro_sea.webp (sea and island), intro_cloud_l / intro_cloud_r, intro_gulls
// Clouds are told apart from the island by colour: above the horizon, blue-white pixels are cloud, the island is
// green, yellow and brown. The gulls are the only thing in their corner of the sky.
// Usage: node tools/split-intro.js
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'intro-'));
const read = (f) => {
  const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).toString().trim().split(',').map(Number);
  return { W, H, d: execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 }) };
};
const write = (buf, W, H, out, width, crop) => {
  const raw = path.join(tmp, 'x.raw'), png = path.join(tmp, 'x.png');
  fs.writeFileSync(raw, buf);
  const vf = (crop ? `crop=${crop.join(':')},` : '') + `scale=${width}:-2:flags=lanczos`;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', raw, '-vf', vf, png]);
  execFileSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', png, '-o', out]);
  console.log('wrote', out);
};
// the logo: specks below SOLID alpha are dropped
{ const { W, H, d } = read('References/intro-design-1.png');
  for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] < 60) d[i * 4 + 3] = 0;
  write(d, W, H, 'img/intro_logo.webp', 1000); }
{ const { W, H, d } = read('References/intro-design-2.png');
  const HORIZON = 716, GULLS = [1010, 300, 1210, 410];
  const layer = () => Buffer.alloc(W * H * 4);
  const sea = layer(), cl = layer(), cr = layer(), gulls = layer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
    if (a < 40) continue;
    let dst = sea;
    if (x >= GULLS[0] && x <= GULLS[2] && y >= GULLS[1] && y <= GULLS[3]) dst = gulls;
    else if (y < HORIZON && b > r + 15 && b >= g - 12) dst = x < W / 2 ? cl : cr; // blue-white: cloud
    else if (y < HORIZON && (x < 640 || x > 985) && Math.min(r, g, b) > 195 && b >= r - 8) dst = x < W / 2 ? cl : cr; // white cloud highlights
    else if (y < HORIZON && (x < 600 || x > 1015)) dst = x < W / 2 ? cl : cr; // the cloud banks' far ends
    d.copy(dst, i, i, i + 4);
  }
  write(sea, W, H, 'img/intro_sea.webp', 1200);
  write(cl, W, H, 'img/intro_cloud_l.webp', 1200);
  write(cr, W, H, 'img/intro_cloud_r.webp', 1200);
  write(gulls, W, H, 'img/intro_gulls.webp', 240, [GULLS[2] - GULLS[0], GULLS[3] - GULLS[1], GULLS[0], GULLS[1]]); }
fs.rmSync(tmp, { recursive: true });
